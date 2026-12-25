# A diamond grill on its plaster cast, for the 3D page and the reel.
#   blender -b --factory-startup -P grillz.py -- <set.blend> <out.blend>
# The set (the scanned cast, the caps and 564 brilliants in their seats, and beside it <set>.exr, the room that lights them)
# is our model for Lalux and is kept with their own files, not here; neither is out.blend. This file gives it 35MM's materials, light and camera. One unit is a millimetre.
import math
import os
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from studio import CLOSE, HALF, Shader, add, bloom, camera, orbit, motes, room, setup, softbox, sway  # noqa: E402

source, target_file = sys.argv[sys.argv.index("--") + 1:][:2]
bpy.ops.wm.open_mainfile(filepath=source)
s = setup(bpy.context.scene, bounces=22)
s.name = "grillz"
FLOOR = s["table"]
CENTRE = Vector((-0.6, -14, 47.5))

# ------------------------------------------------------------------------------------------------- materials
# Diamond bends each colour by its own amount. Every ray that leaves a stone gets a place in the spectrum by chance, red to
# blue, and is bent by that much. The tints add up to white, so only light that has parted shows colour. (Three pure
# colours instead of a spectrum need nine times the rays to settle.) FIRE is how far they part: 1 is nature's own.
FIRE = 2.2
diamond = Shader("diamond")
d = diamond
inside = d("NewGeometry", out="Backfacing")
hue = d("TexWhiteNoise", d("VectorMath", d("NewGeometry", out="Position"), operation="SCALE", Scale=7919.0), noise_dimensions="3D")
left = d.math("SUBTRACT", 1.0, hue)
tint = d("CombineXYZ", d.math("MULTIPLY", left, 2.0), d.math("MULTIPLY", d.math("MULTIPLY", hue, left), 6.0), d.math("MULTIPLY", hue, 2.0))
ior = d.math("ADD", 2.4185, d.math("MULTIPLY", inside, d.math("ADD", d.math("MULTIPLY", hue, 0.056 * FIRE), -0.0185 * FIRE)))
through = d("BsdfRefraction", Color=d.mix(inside, (1, 1, 1), tint), Roughness=0.0, IOR=ior)
mirror = d("BsdfAnisotropic", Color=(1, 1, 1), Roughness=0.0)
d.nt.links.new(d("MixShader", d("Fresnel", IOR=ior), through, mirror), d.nt.nodes["Material Output"].inputs["Surface"])


def metal(name, rough, facets=False):
    m = Shader(name, Base_Color=(0.80, 0.80, 0.795), Metallic=1.0)
    wander = m.noise(1.4, 7, 0.6)
    # Fine lines from the polishing wheel, going both ways, and the haze a thumb leaves.
    lines = m.math("MAXIMUM", m.noise(9, 3, 0.7, m.at((0.6, 1, 9), (0.3, 0.2, 0.5))), m.noise(9, 3, 0.7, m.at((8, 1, 0.7), (0.1, 0.6, 0.2))))
    thumb = m.ramp(m.noise(0.35, 3, 0.5, m.at(move=(4, 1, 2))), 0.52, 0.66)
    m.set(Roughness=m.math("ADD", m.ramp(wander, 0.3, 0.7, rough * 0.55, rough * 1.5), m.math("MULTIPLY", thumb, 0.07)))
    m.bump(wander, 0.10, 0.05).bump(m.ramp(lines, 0.55, 0.8), 0.10, 0.006)
    if facets:  # Diamond dust: thousands of small cuts, each tilted its own way.
        cell = m.nt.nodes.new("ShaderNodeTexVoronoi")
        m.put(cell.inputs["Vector"], m.at())
        cell.inputs["Scale"].default_value = 5.4
        tilt = m("VectorMath", m("VectorMath", cell.outputs["Color"], (0.5, 0.5, 0.5), operation="SUBTRACT"), operation="SCALE", Scale=m.math("MULTIPLY", m.attr("dust"), 0.95))
        m.set(Normal=m("VectorMath", m("VectorMath", m("NewGeometry", out="Normal"), tilt, operation="ADD"), operation="NORMALIZE"), Roughness=0.07)
    return m


shell, star, claw = metal("shell", 0.10), metal("star", 0.06, facets=True), metal("claw", 0.07)

plaster = Shader("plaster", Specular_IOR_Level=0.32, Subsurface_Weight=0.12, Subsurface_Radius=(0.9, 0.7, 0.5), Subsurface_Scale=0.35)
p = plaster
tone = p("VectorMath", p("Attribute", out="Color", attribute_name="Col"), (1.12, 1.20, 1.31), operation="MULTIPLY")
chalk = p.ramp(p.noise(1.3, 10, 0.68), 0.3, 0.7, 0.86, 1.08, smooth=False)
p.set(Base_Color=p("VectorMath", tone, operation="SCALE", Scale=chalk), Roughness=p.ramp(p.noise(0.5, 6), 0.3, 0.7, 0.58, 0.92))
p.bump(p.noise(0.9, 7, 0.62), 0.45, 0.16)                                                  # poured by hand
p.bump(p.noise(1.6, 6, 0.6, p.at((0.25, 1, 2.6), (0.2, 0.9, 0.35))), 0.35, 0.09)            # the knife's drag
p.bump(p.noise(7, 8, 0.74), 0.8, 0.055).bump(p.noise(24, 5, 0.75), 0.7, 0.016)              # chalk and grain
p.bump(p.dust(0.55, 0.26), -0.8, 0.14).bump(p.dust(1.7, 0.22, p.at(move=(3, 7, 1))), -0.8, 0.06)  # air bubbles

for ob in s.objects:
    kind = ob.name.split("_")[0]
    if ob.type == "MESH" and kind in ("iced", "star", "cast"):
        ob.data.materials.clear()
        ob.data.materials.append({"iced": shell, "star": star, "cast": plaster}[kind].mat)
for name, m in (("brilliant", diamond), ("bead", claw)):
    bpy.data.meshes[name].materials.clear()
    bpy.data.meshes[name].materials.append(m.mat)

# The scan is a shell: nothing may shine through it.
core = add(bpy.data.objects.new("core", bpy.data.meshes.new("core")))
core.data.from_pydata([(x, y, z) for x in (-12, 12) for y in (-8, 10) for z in (34, 62)], [],
                      [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
core.data.materials.append(Shader("core", Base_Color=(0.01, 0.01, 0.01), Roughness=1.0).mat)

# --------------------------------------------------------------------------------------------------- the room
def plane(name, at, size, turn, mat):
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0)], [], [(0, 1, 2, 3)])
    me.materials.append(mat.mat)
    ob = add(bpy.data.objects.new(name, me))
    ob.location, ob.scale, ob.rotation_euler = at, (*size, 1), turn
    return ob


# Black glass that has been wiped, not polished: faint swirls, and the dust that settled since.
glass = Shader("table", Base_Color=(0.004, 0.006, 0.007), IOR=1.55)
wipe = glass.ramp(glass.noise(0.03, 5, 0.6, glass.at((1, 3, 1), space="Object"), 1.5), 0.42, 0.72)
specks = glass.math("MAXIMUM", glass.dust(0.9, 0.05), glass.dust(2.3, 0.04))
glass.set(Roughness=glass.math("ADD", glass.math("MULTIPLY", wipe, 0.045), 0.02), Base_Color=glass.mix(specks, (0.004, 0.006, 0.007), (0.20, 0.20, 0.19)))
glass.nt.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.5
table = plane("table", (0, 200, FLOOR), (3000, 1600), (0, 0, 0), glass)
# Object coordinates run 0-1 over a scaled plane, so the table's textures are given its size back.
for n in glass.nt.nodes:
    if n.type == "MAPPING":
        n.inputs["Scale"].default_value = [a * b for a, b in zip(n.inputs["Scale"].default_value, (3000, 1600, 1))]
motes("dust", 900, (-46, 46, -62, 30), FLOOR, 0.022, 0.12, seed=3)
plane("wall", (0, 700, 200), (4000, 2400), (math.radians(90), 0, 0), Shader("wall", Base_Color=(0.030, 0.062, 0.068), Roughness=0.95, Specular_IOR_Level=0.1))

# ------------------------------------------------------------------------------------------------------ light
stones = bpy.data.collections.new("grill")
s.collection.children.link(stones)
for part in ("gems", "claws"):
    stones.children.link(bpy.data.collections[part])
for ob in s.objects:
    if ob.name.startswith(("iced_", "star_")):
        stones.objects.link(ob)

s.cycles.sample_clamp_indirect = 8  # a rare hit on a small lamp would crawl from frame to frame
s.render.use_motion_blur, s.render.motion_blur_shutter = True, 0.5  # a film camera's shutter: the flashes run into each other
room(os.path.splitext(source)[0] + ".exr", 0.28)
at = lambda x, y, z: CENTRE + Vector((x, y, z))
softbox("key", at(-230, -120, 190), CENTRE, (110, 80), 850000, (1, 0.95, 0.89))
softbox("top", at(10, 20, 240), CENTRE, (260, 70), 170000, (1, 0.98, 0.96))
softbox("fill", at(210, -230, 20), CENTRE, (90, 160), 70000, (0.86, 0.95, 1))
softbox("strip l", at(-270, -50, 20), CENTRE, (16, 260), 130000)
softbox("strip r", at(270, -80, 30), CENTRE, (16, 260), 110000)
softbox("rim cool", at(-190, 170, 60), CENTRE, (80, 200), 2300000, (0.42, 0.86, 1.0))
softbox("rim warm", at(200, 150, 70), CENTRE, (70, 200), 2100000, (1.0, 0.58, 0.24))
softbox("wall glow", at(-20, 420, -25), at(-10, 700, -20), (90, 90), 2300000, (0.50, 0.90, 1.0), edge=0.45, spread=110)
# Lamps round the camera: what the stones throw back and break into colours. From a distance they must be few and large, or
# the pave fizzes from frame to frame instead of flashing. Up close small ones give each stone its hard blacks and whites.
for i in range(26):
    t, r = i * 2.39996, 45 * math.sqrt(i + 0.5)
    tint = ((1, 0.90, 0.78), (1, 1, 1), (0.80, 0.90, 1), (1, 1, 1), (1, 0.82, 0.6))[i % 5]
    where = at(r * math.cos(t) * 1.4 - 30, -330 + 0.35 * r, 40 + r * math.sin(t))
    softbox(f"small{i}", where, CENTRE, (13, 13), 31000, tint, edge=0, only=stones, shot="grillz-macro")
    if i < 9:
        softbox(f"large{i}", where, CENTRE, (40, 40), 40000, tint, edge=0, only=stones, shot="grillz-hero")

# ----------------------------------------------------------------------------------------------------- camera
def hero(f):
    k = sway(f)
    aim_at = Vector((-0.8, 0, 43.6))
    return orbit(aim_at, 300 - 18 * (1 - k * k), -13 - 19 * k, 5.0 + 1.8 * k), aim_at, CENTRE + Vector((0, -5, 1))


def macro(f):
    k = 0.5 - 0.5 * math.cos(math.pi * (f - 1) / 95)
    # Across one front tooth, close enough to see how each stone is cut and held.
    on = Vector((-7.0 + 4.5 * k, -21.8 - 0.3 * k, 53.4 - 0.6 * k))
    eye = orbit(on, 120, -24 + 14 * k, 8 - 3 * k)
    return eye, on, on + (eye - on).normalized() * 0.4  # where the stones stand, measured with rays through the picture


camera("grillz-hero", hero, HALF, lens=182, fstop=22, unit=0.001)
camera("grillz-macro", macro, 96, lens=520, fstop=56, unit=0.001, first=CLOSE)
s.camera = s.objects["grillz-hero"]
bloom(s, 0.22, 1.2, 0.45)
bpy.ops.wm.save_as_mainfile(filepath=target_file)
print("saved", target_file)
