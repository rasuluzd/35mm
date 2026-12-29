# The forest as a grey model, for the seconds in which the film on the 3D page fades over to it.
# Every picture is the film's own: the same camera on the same frame, framed as the owner's slow move in shows it there, so the
# model lies exactly under the film. Leaves and needles keep their own shapes, and the distance goes into the page's colour.
# blender -b --factory-startup --disable-autoexec forest.blend -P model.py -- <out> <samples> <pictures of the film: 25-111, or 25,111,26-110>
# An r in front of the pictures is the upright film. Pictures that are there already are left alone.
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor

import bpy
import numpy as np
import OpenImageIO as oiio
from mathutils import Vector
from mathutils.kdtree import KDTree

out, samples, want = sys.argv[sys.argv.index("--") + 1:][:3]
out = os.path.abspath(out)
reel, want = want.startswith("r"), want.lstrip("r")
pictures = [n for part in want.split(",") for n in range(int(part.split("-")[0]), int(part.split("-")[-1]) + 1)]
FIRST = 401  # the film's picture 0 is this frame of the scene
# The owner's two edits: size, how close the camera is on picture 0 and how much closer it comes per picture, and the point it goes in on.
W, H, START, STEP, AX, AY = (1080, 1920, .99986, .0013645, .5, .5) if reel else (2560, 1080, .99992, .0011724, .5, .2886)
FINE = .85  # how large it is rendered, against the owner's edit; the site shows both films smaller still
CLAY, HAZE = (.36, .385, .385, 1), (.0125, .0225, .0255, 1)
NEAR, FADES = 4.6, 8.5  # metres: from here the model goes into the haze, and how fast
os.makedirs(out, exist_ok=True)

scene = bpy.context.scene
render, cycles, camera = scene.render, scene.cycles, scene.objects["standing reel" if reel else "standing"]
scene.camera = camera
for o in scene.objects:  # the lamps, the mist and the smoke are what finishes it
    if o.type == "LIGHT" or o.name.split(".")[0] in ("air", "flag", "smoke"):
        o.hide_render = True


def link(tree, a, b):
    tree.links.new(a, b)
    return b.node


def surface(name, colour, rough):
    """Clay that goes into the haze with the distance to the camera, with nothing where Alpha is 0."""
    group = bpy.data.node_groups.new(name, "ShaderNodeTree")
    group.interface.new_socket("Alpha", in_out="INPUT", socket_type="NodeSocketFloat").default_value = 1
    group.interface.new_socket("Normal", in_out="INPUT", socket_type="NodeSocketVector")
    group.interface.new_socket("Shader", in_out="OUTPUT", socket_type="NodeSocketShader")
    new = group.nodes.new
    clay, ray, haze, hazed, cut = (new("ShaderNode" + kind) for kind in ("BsdfPrincipled", "LightPath", "Emission", "MixShader", "MixShader"))
    clay.inputs["Base Color"].default_value, clay.inputs["Roughness"].default_value, clay.inputs["Specular IOR Level"].default_value = colour, rough, .35
    haze.inputs["Color"].default_value = HAZE
    value = ray.outputs["Ray Length"]
    for operation, number in (("SUBTRACT", NEAR), ("MAXIMUM", 0), ("MULTIPLY", -1 / FADES), ("EXPONENT", None), ("MULTIPLY_ADD", -1)):
        node = new("ShaderNodeMath")
        node.operation = operation
        if number is not None:
            node.inputs[1].default_value = number
        if operation == "MULTIPLY_ADD":
            node.inputs[2].default_value = 1
        value = link(group, value, node.inputs[0]).outputs[0]
    seen = new("ShaderNodeMath")
    seen.operation = "MULTIPLY"  # only for the camera, or the haze would light the scene
    link(group, value, seen.inputs[0])
    link(group, ray.outputs["Is Camera Ray"], seen.inputs[1])
    given = new("NodeGroupInput").outputs
    for a, b in ((seen.outputs[0], hazed.inputs[0]), (given["Normal"], clay.inputs["Normal"]), (clay.outputs[0], hazed.inputs[1]), (haze.outputs[0], hazed.inputs[2]),
                 (given["Alpha"], cut.inputs[0]), (new("ShaderNodeBsdfTransparent").outputs[0], cut.inputs[1]),
                 (hazed.outputs[0], cut.inputs[2]), (cut.outputs[0], new("NodeGroupOutput").inputs["Shader"])):
        link(group, a, b)
    return group


def shape(tree, end):
    """What cuts a leaf or a spray of needles out of its card, if this surface is one."""
    if not end.inputs["Surface"].is_linked:
        return None
    node = end.inputs["Surface"].links[0].from_node
    if node.type == "MIX_SHADER" and node.inputs[1].is_linked and node.inputs[1].links[0].from_node.type == "BSDF_TRANSPARENT":
        return node.inputs[0].links[0].from_socket
    for n in [node, *tree.nodes]:
        if n.type in ("GROUP", "BSDF_PRINCIPLED") and "Alpha" in n.inputs and n.inputs["Alpha"].is_linked:
            return n.inputs["Alpha"].links[0].from_socket
    return None


def relief(m):
    """The photographed relief of bark, stone and earth. What we made ourselves has shape enough, and its wear and dust are left out."""
    for n in m.node_tree.nodes:
        if n.type == "BSDF_PRINCIPLED" and n.inputs["Normal"].is_linked:
            source = n.inputs["Normal"].links[0]
            while source.from_node.type == "REROUTE":
                source = source.from_node.inputs[0].links[0]
            if source.from_node.type == "NORMAL_MAP" or m.name.endswith("skin"):
                return source.from_socket
    return m.node_tree.nodes.new("ShaderNodeNewGeometry").outputs["Normal"]


grey, water = surface("model", CLAY, .55), surface("model water", (.034, .038, .039, 1), .05)
shaped = []
for m in bpy.data.materials:
    end = m.node_tree and m.node_tree.get_output_node("CYCLES")
    if not end:
        continue
    alpha = None if m.name.endswith("_glass") else shape(m.node_tree, end)
    node = m.node_tree.nodes.new("ShaderNodeGroup")
    node.node_tree = water if m.name.startswith("puddle") else grey
    if alpha:
        link(m.node_tree, alpha, node.inputs["Alpha"])
        shaped.append(m.name)
    link(m.node_tree, relief(m), node.inputs["Normal"])
    link(m.node_tree, node.outputs[0], end.inputs["Surface"])
    for bend in end.inputs["Displacement"].links:
        m.node_tree.links.remove(bend)
print("SHAPED", len(shaped), shaped, flush=True)

# The scanned trunks and boulders are open or hollow underneath, and stand a little over the ground. The film's dark hides it;
# here the ground comes up to meet them.
ground = scene.objects["ground"]
points = np.empty(3 * len(ground.data.vertices), np.float32)
ground.data.vertices.foreach_get("co", points)
points = points.reshape(-1, 3)
assert ground.matrix_world.is_identity
risen, rims = points[:, 2].copy(), []
scene.frame_set(FIRST)
eye = camera.matrix_world.translation.copy()
for item in bpy.context.evaluated_depsgraph_get().object_instances:
    if not (item.is_instance and item.parent and item.parent.original.name in ("trees", "boulders")):
        continue
    here = item.matrix_world.copy()
    if (here.translation - eye).length > 13:
        continue
    back, thing = here.inverted(), item.object
    mesh = thing.data
    sides, ends, corners = np.empty(len(mesh.loops), np.int32), np.empty(2 * len(mesh.edges), np.int32), np.empty(3 * len(mesh.vertices), np.float32)
    mesh.loops.foreach_get("edge_index", sides)
    mesh.edges.foreach_get("vertices", ends)
    mesh.vertices.foreach_get("co", corners)
    rim = ends.reshape(-1, 2)[np.bincount(sides, minlength=len(mesh.edges)) == 1]
    rim = corners.reshape(-1, 3)[rim] @ np.array(here.to_3x3()).T + np.array(here.translation)
    rims.append(rim[rim[..., 2].max(1) < here.translation.z + .7])  # the needles are open cards too, but high up
    up = (back.to_3x3() @ Vector((0, 0, 1)))
    near = np.where(np.hypot(points[:, 0] - here.translation.x, points[:, 1] - here.translation.y) < 2.6)[0]
    lift = np.zeros(len(near), np.float32)
    for k, (x, y, z) in enumerate(points[near].tolist()):
        hit, at, _, _ = thing.ray_cast(back @ Vector((x, y, z - .02)), up, distance=.62 * up.length)
        if hit:
            lift[k] = max(0, (here @ at).z - z - .004)
    over = lift > .004
    under, beside = near[over], near[~over]
    if not len(under):
        continue
    flat = lambda a, b: np.hypot(*(points[a, None, axis] - points[b, axis] for axis in (0, 1)))
    split = lambda a: np.array_split(a, max(1, len(a) // 2000))
    beside = np.concatenate([part[flat(part, under).min(1) < .4] for part in split(beside)])
    # Only the edge is met, a hand's breadth in and never higher than what hangs lowest there. Outside it the earth falls off again.
    lift = np.concatenate([np.where(flat(part, under) < .10, lift[over], 9).min(1) for part in split(under)])
    edge = np.concatenate([flat(part, beside).min(1) < .16 for part in split(under)]) & (lift < .5)
    if edge.any():
        edge, lift = under[edge], lift[edge]
        risen[edge] = np.maximum(risen[edge], points[edge, 2] + lift)
        risen[beside] = np.maximum(risen[beside], points[beside, 2] + np.maximum((lift - 1.5 * flat(beside, edge)).max(1), 0))
        print("RAISED under", thing.name, [round(v, 1) for v in here.translation], len(edge), "points, at most", round(float(lift.max()), 2), "m", flush=True)
points[:, 2] = risen
ground.data.vertices.foreach_set("co", points.ravel())
ground.data.update()
# What is still open between a scan's rim and the earth is closed with a strip of clay that hangs from the rim.
rims = np.concatenate(rims)
earth = KDTree(len(points))
for k, (x, y) in enumerate(points[:, :2].tolist()):
    earth.insert((x, y, 0), k)
earth.balance()
gap = np.array([[z - risen[earth.find((x, y, 0))[1]] for x, y, z in ends] for ends in rims.tolist()])
open_ = (gap.max(1) > 0) & (gap.max(1) < .2)
top, gap = rims[open_], gap[open_]
foot = top.copy()
foot[..., 2] -= np.maximum(gap, 0) + .03
skirt = bpy.data.meshes.new("skirt")
skirt.from_pydata(np.concatenate([top, foot[:, ::-1]], 1).reshape(-1, 3).tolist(), [], np.arange(4 * len(top)).reshape(-1, 4).tolist())
clay = bpy.data.materials.new("skirt")
clay.use_nodes = True
node = clay.node_tree.nodes.new("ShaderNodeGroup")
node.node_tree = grey
link(clay.node_tree, clay.node_tree.nodes.new("ShaderNodeNewGeometry").outputs["Normal"], node.inputs["Normal"])
link(clay.node_tree, node.outputs[0], clay.node_tree.get_output_node("CYCLES").inputs["Surface"])
skirt.materials.append(clay)
scene.collection.objects.link(bpy.data.objects.new("skirt", skirt))
print("SKIRT", len(top), "of", len(rims), "rim edges, at most", round(float(gap.max()), 3), "m", flush=True)

world = scene.world = bpy.data.worlds.new("page")
world.use_nodes = True
tree = world.node_tree
sky, mix = tree.nodes["Background"], tree.nodes.new("ShaderNodeMixShader")
sky.inputs[0].default_value, sky.inputs[1].default_value = (.50, .62, .66, 1), .07
page = tree.nodes.new("ShaderNodeBackground")
page.inputs[0].default_value = HAZE
for a, b in ((tree.nodes.new("ShaderNodeLightPath").outputs["Is Camera Ray"], mix.inputs[0]), (sky.outputs[0], mix.inputs[1]), (page.outputs[0], mix.inputs[2]), (mix.outputs[0], tree.nodes["World Output"].inputs[0])):
    link(tree, a, b)
lit = bpy.data.collections.new("lit")  # all but the water, where the two lamps behind the trees would lie as white spots
lit.objects.link(scene.objects["puddle"])
lit.collection_objects[0].light_linking.link_state = "EXCLUDE"
for name, at, to, size, watts, colour in (("key", (-5.5, -5.0, 6.0), (.2, .3, 1.0), (4.0, 4.0), 700, (1.0, .985, .965)),
                                          ("rim", (6.0, 5.5, 5.0), (.4, .2, 1.2), (2.5, 6.0), 620, (.74, .92, 1.0)),
                                          ("back", (-5.0, 9.0, 6.5), (0, 0, 1), (5, 5), 520, (.86, .95, 1.0)),
                                          ("above", (0, 1.0, 9.0), (0, 1.0, 0), (9, 7), 190, (.90, .96, 1.0))):
    lamp = bpy.data.lights.new(name, "AREA")
    lamp.shape, lamp.size, lamp.size_y, lamp.energy, lamp.color = "RECTANGLE", *size, watts, colour
    o = bpy.data.objects.new(name, lamp)
    scene.collection.objects.link(o)
    if name in ("rim", "back"):
        o.light_linking.receiver_collection = lit
    o.location, o.rotation_euler, o.visible_camera = at, (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler(), False

preferences = bpy.context.preferences.addons["cycles"].preferences
preferences.compute_device_type = "OPTIX"
preferences.get_devices()
for device in preferences.devices:
    device.use = device.type == "OPTIX"
cycles.device = "GPU"
cycles.samples, cycles.use_adaptive_sampling, cycles.adaptive_threshold, cycles.use_denoising, cycles.denoising_use_gpu = int(samples), True, .02, True, True
cycles.max_bounces, cycles.diffuse_bounces, cycles.glossy_bounces, cycles.transparent_max_bounces = 3, 2, 1, 24
render.use_persistent_data, render.use_compositing, render.use_sequencer, render.resolution_percentage = True, False, False, 100
render.use_border = render.use_crop_to_border = True
image = render.image_settings
image.file_format, image.color_depth, image.exr_codec = "OPEN_EXR", "16", "ZIP"

def finish(path, near, w, h, a, b, c, d, left, top):
    x = oiio.ImageBuf(path + ".exr").get_pixels(oiio.FLOAT)[..., :3]
    assert x.shape[:2] == (d - c, b - a), (path, x.shape, (d - c, b - a))
    # As dark towards the edges as the film, and a little lower in all, so nothing flashes when the one fades into the other.
    across, down = np.meshgrid((np.arange(a, b) + .5 - left) / (w / near) * 2 - 1, ((np.arange(c, d) + .5 - top) / (h / near) * 2 - 1) * H / W)
    x = np.maximum(x, 0) * (.80 * (1 - .20 * np.clip((across ** 2 + down ** 2) / (1 + (H / W) ** 2), 0, 1) ** 1.2))[..., None]
    x = np.clip(x / (1 + np.maximum(x - .55, 0) * .8), 0, 1)  # soft in the lightest parts
    x = np.where(x <= .0031308, 12.92 * x, 1.055 * np.maximum(x, 1e-6) ** (1 / 2.4) - .055).astype(np.float32)
    sx, sy = W * near / w, H * near / h
    placed = oiio.ImageBufAlgo.warp(oiio.ImageBuf(np.ascontiguousarray(x)), (sx, 0, 0, 0, sy, 0, a * sx + AX * W * (1 - near), c * sy + AY * H * (1 - near), 1),
                                    filtername="cubic", roi=oiio.ROI(0, W, 0, H, 0, 1, 0, 3))
    placed = oiio.ImageBufAlgo.clamp(placed, 0, 1)
    placed.set_write_format("uint16")
    assert placed.write(path + ".tmp.png"), placed.geterror()
    os.replace(path + ".tmp.png", path + ".png")
    os.remove(path + ".exr")


beside, done = ThreadPoolExecutor(2), []  # a picture is finished on the processor while the card renders the next one
for n in pictures:
    path = f"{out}/{n:04d}"
    if os.path.exists(path + ".png"):
        continue
    began, near = time.time(), START + STEP * n
    render.resolution_x, render.resolution_y = w, h = round(W * near * FINE), round(H * near * FINE)
    # The part the owner's camera sees there, and a few pixels round it.
    left, top = AX * w * (1 - 1 / near), AY * h * (1 - 1 / near)
    a, b, c, d = max(0, int(left) - 6), min(w, int(left + w / near) + 7), max(0, int(top) - 6), min(h, int(top + h / near) + 7)
    render.border_min_x, render.border_max_x, render.border_min_y, render.border_max_y = (a + .01) / w, (b + .01) / w, (h - d + .01) / h, (h - c + .01) / h
    scene.frame_set(FIRST + n)
    render.filepath = path + ".exr"
    bpy.ops.render.render(write_still=True)
    done.append(beside.submit(finish, path, near, w, h, a, b, c, d, left, top))
    print("MODEL", "r" * reel + str(n), round(time.time() - began, 1), "s", flush=True)
for each in done:
    each.result()
