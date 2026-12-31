# What calm.py must know from the scene: how far away everything is, which parts move by themselves, and where the camera and the hanging set are in every picture.
# blender -b --factory-startup --disable-autoexec forest.blend -P calm_scene.py -- <folder>          the scene is not saved
import json
import os
import sys

import bpy

out = os.path.abspath(sys.argv[sys.argv.index("--") + 1])
os.makedirs(out, exist_ok=True)
scene = bpy.context.scene
render, cycles = scene.render, scene.cycles
CAMERAS = {"": ("standing", 1920, 810), "r": ("standing reel", 1080, 1920)}
screens = [i for i in bpy.data.images if i.name.startswith("screens")]


def shows(material):
    return bool(material and material.node_tree and any(n.type == "TEX_IMAGE" and n.image in screens for n in material.node_tree.nodes))


def line(o):
    while o:
        yield o.name
        o = o.parent


for o in scene.objects:  # 1: a picture on a set, 2: the set in the rope, with the rope
    o.pass_index = 0
    if o.type == "MESH":
        o.pass_index = 2 if "swing" in line(o) else 1 if any(shows(s.material) for s in o.material_slots) else 0
        if any(s.material and s.material.name == "air" for s in o.material_slots):
            o.hide_render = True
path = {"camera": {}, "camera r": {}, "swing": {}}
for frame in range(400, 762):
    scene.frame_set(frame)
    for key, name in (("camera", "standing"), ("camera r", "standing reel"), ("swing", "swing")):
        path[key][frame] = [list(row) for row in bpy.data.objects[name].matrix_world]
lens = bpy.data.objects["standing"].data
path["lens"] = [getattr(lens, f"fisheye_polynomial_k{i}") for i in range(5)]
json.dump(path, open(os.path.join(out, "scene.json"), "w"))

# Distance in red and the part's number in green, one ray a pixel, without mist, blur or light.
m = bpy.data.materials.new("map")
m.use_nodes = True
t = m.node_tree
t.nodes.clear()
camera, info, both, glow, end = (t.nodes.new(f"ShaderNode{n}") for n in ("CameraData", "ObjectInfo", "CombineXYZ", "Emission", "OutputMaterial"))
for a, b in ((camera.outputs["View Distance"], both.inputs[0]), (info.outputs["Object Index"], both.inputs[1]), (both.outputs[0], glow.inputs[0]), (glow.outputs[0], end.inputs[0])):
    t.links.new(a, b)
scene.view_layers[0].material_override = m
sky = scene.world.node_tree
for n in sky.nodes:
    if n.type == "BACKGROUND":
        for wire in [*n.inputs[0].links, *n.inputs[1].links]:
            sky.links.remove(wire)
        n.inputs[1].default_value = 0
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "OPTIX"
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == "OPTIX"
cycles.device, cycles.samples, cycles.use_denoising, cycles.use_adaptive_sampling = "GPU", 1, False, False
cycles.pixel_filter_type, cycles.filter_width, cycles.sample_clamp_direct, cycles.sample_clamp_indirect, cycles.transparent_max_bounces = "BOX", .01, 0, 0, 2
render.use_motion_blur, render.resolution_percentage = False, 100
render.image_settings.file_format, render.image_settings.color_depth, render.image_settings.exr_codec = "OPEN_EXR", "32", "ZIP"
for way, (name, render.resolution_x, render.resolution_y) in CAMERAS.items():
    scene.camera = bpy.data.objects[name]
    scene.camera.data.dof.use_dof = False
    for frame in (401, 520, 640):
        scene.frame_set(frame)
        render.filepath = os.path.join(out, f"{way}{frame:04d}.exr")
        bpy.ops.render.render(write_still=True)
