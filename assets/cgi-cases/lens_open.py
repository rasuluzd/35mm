# The lens from lens.py taken apart, for the 3D page: every part slides out along the axis and back in again.
#   blender -b <lens.blend> --python-exit-code 1 -P lens_open.py -- <out.blend>
# The parts are the ones lens.py builds. They get walls here, since each can now be seen from behind, and the brass thread that
# moves the focus, which is hidden while the lens is whole. One unit is a centimetre; the lens lies along +X.
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from studio import HALF, Shader, add, camera, ease, glow_plane, lathe, orbit, softbox, sway  # noqa: E402

s = bpy.context.scene
s.name = "lens-open"
lens = s.objects["lens"]
for ob in set(s.objects) - {lens, *lens.children_recursive}:  # the stone, the rain, the night and its lamps
    bpy.data.objects.remove(ob)
for im in bpy.data.images:  # a scene that has been moved has lost the way to its engravings
    if im.name.startswith("lens-"):
        im.filepath = os.path.join(HERE, "textures", im.name)
for name in ("baffle", "rear tube"):  # black tubes that would hide what is between them
    bpy.data.objects.remove(s.objects[name])

brass = Shader("brass", Base_Color=(.80, .56, .25), Metallic=1.0, Roughness=.21)
brass.bump(brass.noise(1, 3, .6, brass.at((.02, .02, 120))), .12, .001)
crest = [(3.30, 2.92, 0), (3.42, 2.92, .02)]
for k in range(17):  # square threads, cut wide so they can be seen
    z = 2.99 + .13 * k
    crest += [(3.42, z, .008), (3.50, z + .012, .012), (3.50, z + .062, .012), (3.42, z + .075, .008)]
lathe("thread", crest + [(3.42, 5.26, .02), (3.30, 5.26, 0)], brass, 512, lens)
s.objects["cell 5.42"].data.materials[0] = brass.mat
lathe("iris ring", [(2.26, 4.42, 0), (2.42, 4.42, .02), (2.42, 4.90, .02), (1.86, 4.90, .015), (1.80, 4.84, 0)], bpy.data.materials["chrome"], 384, lens)  # the blades' house

# From the mount to the name ring, in the order they come off.
PARTS = (("mount",), ("glass 5", "cell 0.86"), ("rear", "stop grip", "stop ring"), ("glass 4", "cell 3.2"), ("index ring", "scale ring"), ("thread",),
         ("iris", "iris plate", "iris back", "iris ring"), ("glass 3", "cell 5.42"), ("grip 0", "grip groove", "grip 1", "grip end"), ("glass 2", "cell 6.62"),
         ("front barrel", "accent ring", "front rim"), ("glass 1",), ("name ring", "glass ring"))
AFTER = (1.1, 2.5, 1.1, 2.5, 1.0, 1.3, 2.3, 2.5, 1.1, 2.5, 1.5, 2.1, 0)  # the small ones need room, or the next ring hides them
wall = bpy.data.materials["inside"]
top, places = 0.0, []
for names, gap in zip(PARTS, AFTER):
    obs = [s.objects[n] for n in names]
    z = [v.co.z for ob in obs if ob.type == "MESH" for v in ob.data.vertices]
    places.append((obs, top - min(z), (min(z) + max(z)) / 2))
    top += max(z) - min(z) + gap
    for ob in obs:
        if ob.type == "MESH" and "glass " not in ob.name or ob.name == "glass ring":
            ob.data.materials.append(wall if ob.name != "thread" else brass.mat)
            m = ob.modifiers.new("wall", "SOLIDIFY")
            m.thickness, m.offset, m.material_offset = .07 if ob.name in ("front rim", "name ring", "glass ring") or ob.name.startswith("cell") else .13, -1, 1
print("taken apart:", round(top, 1), "cm")
middle = top / 2
closed = 3.0  # the whole lens stands in the middle of the picture too
for i, (obs, out, _) in enumerate(places):
    late = .22 * abs(i - (len(places) - 1) / 2) / ((len(places) - 1) / 2)  # the ends leave first and come home last
    for ob in obs:
        home = ob.location.z
        for f in range(1, HALF + 1):
            k = ease(.5 + .5 * sway(f), .22 - late, .80 - late)
            ob.location.z = home + (out - middle) * k - closed * (1 - k)
            ob.keyframe_insert("location", index=2, frame=f)

for ob in s.objects:  # the blades stand half shut while they can be seen on their own
    if ob.get("iris"):
        ob.animation_data_clear()
        for f in (1, HALF):
            ob.rotation_euler.z = 2 * math.asin((1.44 - (.62 if f == 1 else 1.20)) / (2 * 1.74))  # OPEN and PIN in lens.py
            ob.keyframe_insert("rotation_euler", index=2, frame=f)

way, up = Vector((1, 0, 0)), Vector((0, 0, 1))
lie = Matrix((up.cross(way), up, way)).transposed().to_4x4()
for f in range(1, HALF + 1):  # and it turns a little about its own axis, so the light runs over the cuts
    lens.matrix_world = lie @ Matrix.Rotation(math.radians(-16 + 20 * sway(f)), 4, "Z")
    lens.keyframe_insert("rotation_euler", frame=f)
    lens.keyframe_insert("location", frame=f)


def dusk(n=1400):
    """A dark wall with a soft pool of light on it."""
    y, x = np.mgrid[0:n, 0:n] / n
    pool = np.exp(-(((x - .53) / .20) ** 2 + ((y - .50) / .13) ** 2))
    out = np.ones((n, n, 4), np.float32)
    out[..., :3] = np.array((.0030, .0052, .0058)) + pool[..., None] * np.array((.016, .030, .033))
    im = bpy.data.images.new("dusk", n, n, float_buffer=True)
    im.pixels.foreach_set(out.reshape(-1)); im.pack()
    return im


VIEW = 33  # degrees round towards the front of the lens
turn = math.radians(VIEW)
far = Vector((-math.sin(turn), math.cos(turn), 0))
wallpaper = glow_plane("dusk", dusk(), far * 90, (330, 330), 1.0)
wallpaper.rotation_euler.z = turn
s.world.node_tree.nodes["Background"].inputs[1].default_value = .05
softbox("long", (0, -15, 25), (0, 0, 0), (64, 5), 8200, (.94, .98, 1.0), edge=.2)            # a line of light along every ring
softbox("long low", (0, -24, -17), (0, 0, 0), (60, 4), 1500, (.55, .86, 1.0))
softbox("behind", tuple(far * 34 + Vector((6, 0, 13))), (0, 0, 0), (60, 9), 11500, (.60, .90, 1.0))  # the edges glow
softbox("behind low", tuple(far * 30 + Vector((-4, 0, -17))), (0, 0, 0), (54, 7), 7000, (1.0, .60, .28))
# What the front of every glass mirrors, so its coating shows: straight across the axis from the camera.
softbox("coatings", (44 * math.cos(turn), 44 * math.sin(turn), 9), (4, 0, 0), (20, 26), 9000, (1.0, .97, .92), edge=.16)
softbox("fill", (6, -48, 8), (0, 0, 0), (50, 24), 5200, (.90, .96, 1.0))


out_at = lambda f: ease(.5 + .5 * sway(f), 0, .62)  # how far the camera has backed off to hold them all


def wide(f):
    at = Vector((1.6 + .5 * out_at(f), 0, -.3))
    return orbit(at, 52 + 15 * out_at(f), VIEW - 5 + 5 * sway(f), 9 + 2 * sway(f)), at, Vector((4, 0, 1.5))


def tall(f):
    at = Vector((1.6 + 2.2 * out_at(f), 0, 0))
    return orbit(at, 46 + 17 * out_at(f), 40 + 4 * sway(f), 10 + 2 * sway(f)), at, Vector((5, 0, 1.5))


eye = camera("lens-open", wide, HALF, lens=63, fstop=32)
eye.data.sensor_fit, eye["size"] = "HORIZONTAL", (1920, 810)
eye = camera("lens-open-tall", tall, HALF, lens=82, fstop=32)
eye["size"] = (720, 900)
for f in range(1, HALF + 1):  # held aslant, so the row of parts runs from corner to corner
    s.frame_set(f)
    eye.rotation_euler = (eye.rotation_euler.to_quaternion() @ Quaternion((0, 0, 1), math.radians(-62))).to_euler("XYZ", eye.rotation_euler)
    eye.keyframe_insert("rotation_euler", frame=f)
s.camera = s.objects["lens-open"]
s.frame_set(1)
reach = max(math.hypot(*(ob.matrix_world @ v.co - lens.matrix_world.translation).yz) for ob in s.objects if ob.name.startswith("blade") for v in ob.data.vertices)
assert reach < 2.42, f"the blades reach {reach:.2f} cm, outside their ring"
bpy.ops.wm.save_as_mainfile(filepath=sys.argv[-1])
