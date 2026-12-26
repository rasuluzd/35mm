# The forest before it is finished. "lines" measures every point of the picture, and drawing.py draws from that; "clay" renders
# the same picture as a grey model. The camera stands where the finished film begins and sees a little more round it (WIDE), so
# that the owner's slow move in can start sooner and go on into the film without a jump.
# blender -b --factory-startup --disable-autoexec forest.blend -P stages.py -- <lines|clay> <out> <pixels against the film> <samples> <frames> [cpu threads]
# An r in front of the frames is the upright camera, as in render.py.
import os
import sys
import time

import bpy
import numpy as np
import OpenImageIO as oiio
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
mode, out, scale, samples, want = args[0], args[1], float(args[2]), int(args[3]), args[4]
WIDE = 1.125
scene = bpy.context.scene
render, cycles = scene.render, scene.cycles
os.makedirs(out, exist_ok=True)
reel, want = want.startswith("r"), want.lstrip("r")
frames = [f for part in want.split(",") for f in (range(int(part.split("-")[0]), int(part.split("-")[1]) + 1) if "-" in part else [int(part)])]

camera = scene.objects["standing reel" if reel else "standing"]
scene.camera = camera
camera.data.sensor_width *= WIDE
camera.data.sensor_height *= WIDE
render.resolution_x, render.resolution_y = (round(side * WIDE * scale / 2) * 2 for side in ((1080, 1920) if reel else (2560, 1080)))
render.resolution_percentage = 100

# The lamps, the mist and the smoke are what finishes it. What is strewn on the ground is too small to draw.
STREWN = ("moss", "needles", "floating", "bark", "sorrel", "grass", "ferns", "leaves", "cones", "twigs", "stones")
GROWN = ("trees", "saplings", "branches", "boulders", "rocks", "roots")
nodes = lambda o: bool(o.modifiers) and o.modifiers[0].type == "NODES"
for o in scene.objects:
    base = o.name.split(".")[0]
    small = nodes(o) and base.startswith(STREWN) or base.startswith(("stray leaf", "fallen needles", "bulb"))
    if o.type == "LIGHT" or base in ("air", "flag", "smoke") or mode == "lines" and small:
        o.hide_render = True

if len(args) > 5:
    cycles.device, render.threads_mode, render.threads, cycles.denoising_use_gpu = "CPU", "FIXED", int(args[5]), False
else:
    preferences = bpy.context.preferences.addons["cycles"].preferences
    preferences.compute_device_type = "OPTIX"
    preferences.get_devices()
    for device in preferences.devices:
        device.use = device.type == "OPTIX"
    cycles.device = "GPU"
render.use_persistent_data, render.use_compositing, render.use_sequencer = True, False, False
layer = scene.view_layers[0]
material = bpy.data.materials.new("stage")
material.use_nodes = True
tree = material.node_tree
layer.material_override = material
world = bpy.data.worlds.new("page")
world.use_nodes = True
scene.world = world
sky = world.node_tree.nodes["Background"].inputs

# What each point belongs to: 0 what has grown, 1 the ground, 2 the water, 3 bark, 100- what is made, 1000- cords, 2000- glass that lights up.
for o in scene.objects:
    o.pass_index = 3 if o.type == "MESH" and not o.modifiers and o.name.startswith(("bark ", "dead_tree")) else 0
made = [o for o in scene.objects if o.type == "MESH" and not o.hide_render and not (nodes(o) and o.name.split(".")[0] in GROWN) and not o.name.startswith(("ground", "bark ", "dead_tree", "puddle"))]
for i, o in enumerate(made):
    glass = o.name.endswith((" tube", " globe", " lens")) or o.name == "Lantern_01_glass"
    o.pass_index = i + (2000 if glass else 1000 if o.name.startswith(("lead", "rope", "film strip")) else 100)
scene.objects["ground"].pass_index, scene.objects["puddle"].pass_index = 1, 2

image = render.image_settings
image.media_type = "MULTI_LAYER_IMAGE"
if mode == "lines":
    # One sample through the middle of each pixel, and nothing blurred: a black surface that lights nothing counts as no surface, so it is matte.
    tree.nodes.clear()
    tree.links.new(tree.nodes.new("ShaderNodeBsdfDiffuse").outputs[0], tree.nodes.new("ShaderNodeOutputMaterial").inputs[0])
    aov = layer.aovs.add()
    aov.name, aov.type = "local", "COLOR"
    local = tree.nodes.new("ShaderNodeOutputAOV")
    local.aov_name = "local"
    tree.links.new(tree.nodes.new("ShaderNodeTexCoord").outputs["Object"], local.inputs["Color"])
    sky[1].default_value = 0
    cycles.samples, cycles.use_adaptive_sampling, cycles.use_denoising, cycles.max_bounces = 1, False, False, 0
    cycles.pixel_filter_type, cycles.filter_width = "BOX", .01
    render.use_motion_blur = camera.data.dof.use_dof = False
    layer.use_pass_position = layer.use_pass_normal = layer.use_pass_z = layer.use_pass_object_index = True
    image.color_depth, image.exr_codec = "32", "NONE"
    PASSES = (("Position", "XYZ"), ("Normal", "XYZ"), ("Depth", "ZV"), ("Object Index", "XV"), ("local", "RGB"))
else:
    clay = tree.nodes["Principled BSDF"].inputs
    clay["Base Color"].default_value, clay["Roughness"].default_value, clay["Specular IOR Level"].default_value = (.36, .385, .385, 1), .55, .35
    sky[0].default_value, sky[1].default_value = (.50, .62, .66, 1), .07
    for name, at, to, size, watts, colour in (("key", (-5.5, -5.0, 6.0), (.2, .3, 1.0), (4.0, 4.0), 700, (1.0, .985, .965)),
                                              ("rim", (6.0, 5.5, 5.0), (.4, .2, 1.2), (2.5, 6.0), 620, (.74, .92, 1.0)),
                                              ("back", (-5.0, 9.0, 6.5), (0, 0, 1), (5, 5), 520, (.86, .95, 1.0)),
                                              ("above", (0, 1.0, 9.0), (0, 1.0, 0), (9, 7), 190, (.90, .96, 1.0))):
        lamp = bpy.data.lights.new(name, "AREA")
        lamp.shape, lamp.size, lamp.size_y, lamp.energy, lamp.color = "RECTANGLE", *size, watts, colour
        o = bpy.data.objects.new(name, lamp)
        scene.collection.objects.link(o)
        o.location, o.rotation_euler, o.visible_camera = at, (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler(), False
    cycles.samples, cycles.use_adaptive_sampling, cycles.adaptive_threshold, cycles.use_denoising = samples, True, .02, True
    cycles.max_bounces, cycles.diffuse_bounces, cycles.glossy_bounces = 3, 2, 1
    layer.use_pass_z = True
    image.color_depth, image.exr_codec = "16", "DWAA"
    PASSES = (("Combined", "RGB"), ("Depth", "ZV"))


def read(path):
    """The passes in PASSES, side by side. Every pass is a part of its own in the file."""
    file, names, parts, i = oiio.ImageInput.open(path), [], [], 0
    while file.seek_subimage(i, 0):
        spec = file.spec()
        names += list(spec.channelnames)
        parts.append(np.asarray(file.read_image("float32")).reshape(spec.height, spec.width, -1))
        i += 1
    file.close()
    pick = [names.index(name) for wanted, channels in PASSES for channel in channels for name in names if name.split(".")[-2:] == [wanted, channel]]
    assert len(pick) == {"lines": 11, "clay": 4}[mode], names
    return np.concatenate(parts, 2)[..., pick]


for f in frames:
    path = f"{out}/{f:04d}"
    if os.path.exists(path + ".npy"):
        continue
    began = time.time()
    scene.frame_set(f)
    render.filepath = path + ".exr"
    bpy.ops.render.render(write_still=True)
    np.save(path + ".tmp.npy", read(path + ".exr"))
    os.replace(path + ".tmp.npy", path + ".npy")
    os.remove(path + ".exr")
    print("STAGE", mode, f, round(time.time() - began, 1), "s", flush=True)
