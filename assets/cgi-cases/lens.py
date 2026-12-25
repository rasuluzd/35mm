# A 35 mm lens on wet stone at night, for the 3D page, the front page card and the reel.
#   python lens_maps.py                                        draws the engravings
#   blender -b --factory-startup -P lens.py -- <out.blend>     builds the scene; render.py renders it
# Five real glass elements with their coatings, eleven iris blades, cut knurling, threads and worn edges. Everything is
# modelled here. One unit is a centimetre; the lens stands along +Z while it is built and is laid down at the end.
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from studio import (CLOSE, HALF, TAU, Shader, add, aim, bloom, bokeh, camera, droplets, ease, glow_plane, lathe, layers, orbit, room,  # noqa: E402
                    setup, softbox, stone, surface, sway, wet_stone)

bpy.ops.wm.read_factory_settings(use_empty=True)
s = setup(bpy.context.scene, bounces=26)
s.name = "lens"
lens = add(bpy.data.objects.new("lens", None))


# ------------------------------------------------------------------------------------------------- materials
def anodised(name, strip=None, low=0.0, high=1.0, turn=0.0, face=False, bare=False, rough=0.40, wear=1.0):
    """Black anodised aluminium (or satin chrome), engraved with a strip from lens_maps.py between `low` and `high`:
    heights along the barrel, or radii on a ring that faces forward."""
    ground = (0.56, 0.565, 0.57) if bare else (0.0105, 0.0108, 0.0115)
    m = Shader(name, IOR=1.62)
    fine, wide = m.noise(130, 3, 0.7), m.noise(1.1, 6, 0.6)
    colour, metal = ground, 1.0 if bare else 0.0
    roughness = m.ramp(wide, 0.3, 0.72, rough * 0.82, rough * 1.22)
    m.bump(fine, 0.30, 0.0011)                                                        # blasted before it was dyed
    # Turned on a lathe: rings too fine to count, which draw the light out along the barrel.
    m.bump(m.noise(1.0, 2, 0.6, m.at((0.02, 0.02, 160))), 0.10, 0.0010)
    if strip:
        xyz = m("SeparateXYZ", m("TexCoord", out="Object")).node.outputs
        angle = m.math("ARCTAN2", xyz[1], xyz[0])
        away = m.math("DIVIDE", m.math("SUBTRACT", angle, math.radians(turn)), TAU)
        across = m.math("FRACT", m.math("ADD", m.math("MULTIPLY", away, -1.0 if face else 1.0), 1.5))
        up = m.math("SQRT", m.math("ADD", m.math("MULTIPLY", xyz[0], xyz[0]), m.math("MULTIPLY", xyz[1], xyz[1]))) if face else xyz[2]
        tex = m.nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(os.path.join(HERE, "textures", f"lens-{strip}.png"), check_existing=True)
        tex.image.colorspace_settings.name = "Non-Color"
        tex.extension, tex.interpolation = "CLIP", "Cubic"
        m.put(tex.inputs[0], m("CombineXYZ", across, m.math("DIVIDE", m.math("SUBTRACT", up, low), high - low)))
        cut = m("SeparateColor", tex.outputs[0]).node.outputs
        kept = m.ramp(m.noise(26, 5, 0.75), 0.66, 0.74, 1.0, 0.25)                     # a little paint has come loose
        dirt = m.ramp(m.noise(5, 5, 0.6), 0.3, 0.8, 1.0, 0.72)
        if bare:
            colour = m.mix(m.math("MULTIPLY", cut[0], kept), colour, (0.012, 0.012, 0.012))
        else:
            colour = m.mix(m.math("MULTIPLY", cut[0], m.math("MULTIPLY", kept, dirt)), colour, (0.74, 0.735, 0.70))
        colour = m.mix(m.math("MULTIPLY", cut[1], kept), colour, (0.80, 0.33, 0.055))
        ink = m.math("MAXIMUM", cut[0], cut[1])
        roughness = m.mix(ink, m("CombineXYZ", roughness, roughness, roughness), (0.5, 0.5, 0.5))
        roughness = m("SeparateXYZ", roughness)
        if bare:
            metal = m.math("SUBTRACT", 1.0, ink)
        m.bump(cut[2], -1.0, 0.012)
    # Where hands and bags rub, the dye goes first from the edges, and then the metal shows.
    rubbed = m.math("MULTIPLY", m.ramp(m.attr("edge"), 0.45, 1.0), m.ramp(m.noise(3.2, 8, 0.72), 0.50 - 0.06 * wear, 0.66 - 0.06 * wear))
    nick = m.ramp(m.noise(2.4, 2, 0.5, m.at((1.0, 9, 1.4), (0.4, 0.2, 0.9))), 0.735, 0.75)
    rubbed = m.math("MULTIPLY", m.math("MAXIMUM", rubbed, m.math("MULTIPLY", nick, 0.35)), wear)
    if not bare:
        colour = m.mix(rubbed, colour, (0.60, 0.50, 0.36))
        metal = rubbed
    m.set(Base_Color=colour, Metallic=metal, Roughness=roughness)
    # Dust lies where nothing touches it.
    return m


black = anodised("black")
grip = anodised("grip", rough=0.34, wear=1.25)
chrome = anodised("chrome", bare=True, rough=0.24)
accent = Shader("accent", Base_Color=(0.82, 0.40, 0.10), Metallic=1.0, Roughness=0.23)
inside = Shader("inside", Base_Color=(0.006, 0.006, 0.0065), Roughness=0.62, IOR=1.45)
inside.bump(inside.noise(60, 3, 0.7), 0.3, 0.002)
steel = Shader("blade", Base_Color=(0.40, 0.41, 0.43), Metallic=0.85, Roughness=0.50, Anisotropic=0.6)
steel.bump(steel.noise(14, 5, 0.6, steel.at((0.3, 1, 1))), 0.12, 0.004)


def coated(name, ior, film, tint=(1, 1, 1), dirty=False):
    """Glass with a coating `film` nanometres thick. The colour of its reflections comes from the film, as on a real lens."""
    m = Shader(name, Base_Color=tint, Roughness=0.0, IOR=ior, Transmission_Weight=1.0, Thin_Film_IOR=1.38, Thin_Film_Thickness=film)
    if dirty:  # what a cloth leaves behind, and the dust since
        smear = m.ramp(m.noise(1.3, 4, 0.55, m.at((1, 2.6, 1), (0, 0, 0.6)), 1.2), 0.56, 0.80, 0.0, 0.050)
        m.set(Roughness=m.math("ADD", smear, m.math("MULTIPLY", m.dust(9, 0.10), 0.5)))
    return m


def element(name, mat, r, front, bow_front, back, bow_back, steps=56, edge=None):
    """A lens element between its front and back crowns; `bow` is how far each surface rises from edge to middle, + forwards."""
    x = np.linspace(0.002, r, steps)
    def sag(bow):
        if abs(bow) < 1e-6:
            return np.zeros(steps)
        big = (r * r + bow * bow) / (2 * abs(bow))
        return math.copysign(1, bow) * (np.sqrt(big * big - x * x) - (big - abs(bow)) - abs(bow))
    rows = np.concatenate([np.stack([x, back + sag(bow_back)], 1), np.stack([x, front + sag(bow_front)], 1)[::-1]])
    th = np.arange(256) / 256 * TAU
    pts = np.stack([rows[:, :1] * np.cos(th), rows[:, :1] * np.sin(th), np.repeat(rows[:, 1:], 256, 1)], -1)
    ob = surface(name, pts, mat, lens, sharp=50)
    ob.visible_shadow = False  # light has to reach the blades behind it
    return ob


# ---------------------------------------------------------------------------------------------------- barrel
def knurl(name, r, low, high, pitch, depth, mat):
    """Two sets of cuts crossing at an angle leave rows of small pyramids with worn tips."""
    n = round(TAU * r / pitch)
    fine = 10
    u = np.arange(n * fine) / fine
    v = np.arange(round((high - low) / pitch) * fine + 1) / fine
    U, V = np.meshgrid(u, v)
    a, b = (U + V) % 1.0, (U - V) % 1.0
    tip = 2 * np.minimum(np.minimum(a, 1 - a), np.minimum(b, 1 - b))
    tip = np.minimum(tip, 0.80)
    end = np.clip(np.minimum(V, V[-1, 0] - V) / 0.6, 0, 1)
    R = r + depth * (tip * end - 0.8)
    th = U / n * TAU
    Z = low + V * (high - low) / V[-1, 0]
    return surface(name, np.stack([R * np.cos(th), R * np.sin(th), Z], -1), mat, lens, sharp=28, edge=np.clip((tip * end - 0.62) / 0.18, 0, 1) * 0.85)


def scallops(name, r, low, high, n, depth, mat, segs=1440):
    th = np.arange(segs) / segs * TAU
    wave = 0.5 + 0.5 * np.cos(n * th)
    dip = np.clip((wave - 0.35) / 0.45, 0, 1) ** 1.0
    dip = dip * dip * (3 - 2 * dip)
    z = np.array([low, low + .02, low + .05, low + .10, low + .16, high - .16, high - .10, high - .05, high - .02, high])
    inset = np.array([.05, .02, .004, 0, 0, 0, 0, .004, .02, .05])
    fade = np.array([1, 1, 1, 1, 1, 1, .92, .55, .2, 0])
    R = r - inset[:, None] - depth * dip * fade[:, None]
    lip = np.clip(1 - abs(dip - 0.5) * 2, 0, 1)
    return surface(name, np.stack([R * np.cos(th), R * np.sin(th), np.repeat(z[:, None], segs, 1)], -1), mat, lens, sharp=35, edge=np.maximum(lip * 0.9, (inset > 0)[:, None] * 0.8))


lathe("mount", [(1.95, -.62, 0), (2.42, -.62, .02), (2.42, -.40, .01), (2.80, -.40, .02), (2.80, -.22, .01), (3.10, -.22, .02), (3.10, .0, .01), (2.2, 0, 0)], chrome, 256, lens)
lathe("rear", [(2.6, 0, 0), (3.18, 0, .03), (3.28, .16, .04), (3.28, .80, .02), (3.20, .82, 0), (3.20, .88, 0)], black, 256, lens)
scallops("stop grip", 3.50, .88, 1.52, 36, .10, grip)
lathe("stop ring", [(3.30, 1.50, 0), (3.42, 1.52, .015), (3.42, 2.16, .025), (3.32, 2.17, 0), (3.32, 2.21, 0)], anodised("stops", "stops", 1.53, 2.15, 24), 384, lens)
lathe("index ring", [(3.30, 2.20, 0), (3.47, 2.21, .02), (3.47, 2.83, .02), (3.36, 2.84, 0), (3.36, 2.89, 0)], anodised("index", "index", 2.22, 2.82, 24, bare=True, rough=0.22), 384, lens)
lathe("scale ring", [(3.34, 2.88, 0), (3.56, 2.89, .025), (3.56, 3.86, .02), (3.80, 4.06, .03), (3.84, 4.10, .02), (3.84, 4.15, 0), (3.74, 4.17, 0)], anodised("scale", "scale", 2.90, 3.85, 24), 384, lens)
for i, (a, b) in enumerate(((4.18, 5.18), (5.30, 6.30))):
    knurl(f"grip {i}", 3.86, a, b, .100, .046, grip)
    if i == 0:
        lathe("grip groove", [(3.80, 5.16, 0), (3.72, 5.18, .01), (3.72, 5.30, .01), (3.80, 5.32, 0)], black, 256, lens)
lathe("grip end", [(3.74, 6.31, 0), (3.84, 6.33, 0), (3.84, 6.40, .025), (3.60, 6.50, .02), (3.50, 6.50, 0), (3.50, 6.56, 0)], black, 384, lens)
lathe("front barrel", [(3.45, 6.55, 0), (3.62, 6.56, .025), (3.62, 6.80, .012), (3.585, 6.815, 0), (3.585, 6.90, 0)], black, 384, lens)
lathe("accent ring", [(3.56, 6.88, 0), (3.605, 6.885, .012), (3.605, 6.965, .012), (3.56, 6.97, 0)], accent, 384, lens)
threads = [(3.44 + (.030 if k % 2 else 0), 9.13 - k * .034, 0) for k in range(15)]
lathe("front rim", [(3.585, 6.955, 0), (3.62, 6.97, .012), (3.62, 9.10, .05), (3.54, 9.20, .02), (3.47, 9.20, .015)] + threads + [(3.40, 8.60, .01)], anodised("barrel", "barrel", 7.35, 8.45, -84), 512, lens)
# The name ring falls away towards the glass, and a second ring with two slots for the tool holds the glass in.
lathe("name ring", [(3.42, 8.62, 0), (3.40, 8.605, .01), (2.74, 8.44, .012), (2.735, 8.40, 0)], anodised("name", "name", 2.76, 3.38, 90, face=True, rough=0.46), 512, lens)
ring = lathe("glass ring", [(2.76, 8.40, 0), (2.755, 8.475, .015), (2.62, 8.475, .015), (2.58, 8.43, .01), (2.58, 8.30, 0)], anodised("retaining", rough=0.36), 720, lens)
co = np.array([v.co for v in ring.data.vertices])
slot = (abs((np.degrees(np.arctan2(co[:, 1], co[:, 0])) % 180) - 60) < 2.2) & (co[:, 2] > 8.44)
co[slot, 2] -= .055
ring.data.vertices.foreach_set("co", co.reshape(-1))

# --------------------------------------------------------------------------------------- inside: baffles and glass
steps = [(2.60, 8.32, 0)]
for k in range(34):
    r, z = 2.56 - .0235 * k, 8.26 - .098 * k
    steps += [(r, z, 0), (r - .055, z - .012, 0)]
lathe("baffle", steps + [(1.74, 4.90, 0), (1.70, 4.80, 0)], inside, 256, lens, sharp=15)
lathe("rear tube", [(1.70, 4.40, 0), (1.80, 4.20, 0), (1.85, 1.2, 0), (1.95, -.55, 0)], inside, 192, lens)
for z, r in ((6.62, 2.02), (5.42, 1.70), (3.20, 1.60), (.86, 1.60)):  # the rims that hold the inner glass
    lathe(f"cell {z}", [(r + .34, z - .05, 0), (r + .02, z, .012), (r - .05, z + .03, .012), (r - .05, z + .11, .015), (r + .34, z + .16, 0)], inside, 256, lens)

element("glass 1", coated("coat purple", 1.62, 104, dirty=True), 2.60, 8.93, .50, 8.02, .12)
element("glass 2", coated("coat green", 1.72, 272), 2.03, 7.02, .34, 6.72, -.10)
element("glass 3", coated("coat amber", 1.66, 82), 1.74, 5.78, .30, 5.55, -.28)
element("glass 4", coated("coat blue", 1.70, 128), 1.62, 3.60, .16, 3.20, -.34)
element("glass 5", coated("coat rose", 1.62, 245), 1.62, 1.22, .30, .80, -.12)

# The iris: every blade is an arc that turns on a pin near the rim, and they climb over each other like a spiral stair.
BLADES, OPEN, PIN = 11, 1.44, 1.74
iris = add(bpy.data.objects.new("iris", None), lens)
iris.location.z = 4.62
lathe("iris plate", [(1.46, 4.76, 0), (1.47, 4.80, .01), (1.80, 4.80, 0)], inside, 256, lens)
lathe("iris back", [(1.47, 4.50, 0), (1.80, 4.50, 0)], inside, 256, lens)
span = math.radians(165)
arc = np.linspace(0, span, 72)
row = [OPEN, OPEN + .008, OPEN + .30, OPEN + .50]
blade = np.stack([np.stack([r * np.cos(arc), r * np.sin(arc), .040 * arc - .058 + (.0 if k else -.004)], -1) for k, r in enumerate(row)])
blade -= np.array([PIN, 0, 0])
for i in range(BLADES):
    spoke = add(bpy.data.objects.new(f"spoke {i}", None), iris)
    spoke.rotation_euler.z = TAU * i / BLADES
    pin = add(bpy.data.objects.new(f"pin {i}", None), spoke)
    pin.location = (PIN, 0, 0)
    ob = surface(f"blade {i}", blade, steel, pin, closed=False)
    ob.modifiers.new("sheet", "SOLIDIFY").thickness = .006
    pin["iris"] = 1


def stop_down(opening, frame):
    """Turns every pin so the hole's radius is `opening`."""
    turn = 2 * math.asin((OPEN - opening) / (2 * PIN))
    for ob in s.objects:
        if ob.get("iris"):
            ob.rotation_euler.z = turn
            ob.keyframe_insert("rotation_euler", index=2, frame=frame)


for f in range(1, HALF + 1):
    stop_down(1.03 + .40 * sway(f), f)
for f in range(1, 97):  # and in the close shot, once the focus has found it
    stop_down(1.42 - .95 * ease(f, 44, 92), CLOSE + f - 1)

# ------------------------------------------------------------------------------------ laid on its side on the stone
YAW, UP = math.radians(27), math.radians(6.5)
way = Vector((-math.sin(YAW) * math.cos(UP), -math.cos(YAW) * math.cos(UP), math.sin(UP)))
top = (Vector((0, 0, 1)) - way * way.z).normalized()
turned = Matrix((top.cross(way), top, way)).transposed().to_4x4()
bpy.context.view_layer.update()
lowest = min((turned @ v.co).z for ob in bpy.data.objects if ob.type == "MESH" and ob.name.startswith(("grip", "mount")) for v in ob.data.vertices)
middle = turned @ Vector((0, 0, 6.6))
lens.matrix_world = Matrix.Translation((-middle.x, -middle.y, -lowest - .02)) @ turned
bpy.context.view_layer.update()
FRONT = lens.matrix_world @ Vector((0, 0, 8.6))
HEART = lens.matrix_world @ Vector((0, 0, 5.4))

slate = stone("slate", (0.012, 0.014, 0.016), (0.050, 0.054, 0.056))
bed = lambda x, y: .10 * layers(x, y, .16, 6, .52, 3) + .035 * layers(x, y, .9, 5, .55, 21, ridged=True) - .10
wet_stone("ground", slate, bed, -.075)

water = Shader("water", Base_Color=(1, 1, 1), Roughness=0.0, IOR=1.333, Transmission_Weight=1.0)
smooth = [ob for ob in lens.children if ob.name.startswith(("front rim", "scale ring", "stop ring", "index ring", "front barrel", "rear"))]
face = lens.matrix_world.to_3x3() @ Vector((0, 0, 1))
rim_at = lambda p: (p - np.array(FRONT)) @ np.array(face)
droplets("rain", smooth, water, 520, .018, .17, keep=lambda p, n: (n[:, 2] > -.25) & (rim_at(p) < .62), seed=5)
glass_1 = bpy.data.objects["glass 1"]
droplets("rain on glass", [glass_1], water, 26, .012, .075, keep=lambda p, n: (n @ np.array(face)) > .2, seed=9, few=1.8)

# ------------------------------------------------------------------------------------------------------ night
rng = np.random.default_rng(11)
colours = ((1, .42, .12), (1, .50, .18), (1, .66, .34), (1, .86, .70), (.16, .66, .80), (.28, .78, .88), (1, .14, .07))
lights = []
for i in range(64):
    x, near = rng.random(), rng.random()
    y = .50 + rng.normal(0, .035) + near * near * rng.uniform(-.02, .34)
    lights.append((x, y, .010 + .036 * near ** 2 + .004 * rng.random(), colours[rng.choice(7, p=(.24, .2, .16, .12, .12, .1, .06))], (.22 + 1.5 * rng.random() ** 3) * (1.1 - .62 * near)))
night = bokeh("night", lights)
glow_plane("city", night, (0, 170, 9), (190, 190), 1.6)

room(os.path.join(bpy.utils.resource_path("LOCAL"), "datafiles", "studiolights", "world", "night.exr"), .10)
softbox("window", (-34, -30, 40), FRONT, (24, 34), 26000, (.93, .97, 1.0))
softbox("top", (4, 14, 46), HEART, (46, 16), 30000, (1.0, .97, .93))
softbox("edge", (44, -6, 20), HEART, (6, 46), 19000, (.80, .94, 1.0))
softbox("back amber", (26, 52, 20), HEART, (12, 26), 19000, (1.0, .60, .28))
softbox("back cool", (-42, 40, 16), HEART, (16, 30), 30000, (.45, .85, 1.0))
softbox("throat", FRONT + face * 40 + Vector((7, 0, 8)), FRONT, (8, 8), 480, (1, .95, .88), spread=40)
softbox("low", (16, -44, 7), FRONT, (30, 7), 2600, (1.0, .82, .62))
torch = bpy.data.lights.new("torch", "SPOT")  # finds the blades down in the barrel
torch.energy, torch.spot_size, torch.spot_blend, torch.shadow_soft_size, torch.color = 11000, math.radians(9), .8, .5, (1, .93, .84)
torch = add(bpy.data.objects.new("torch", torch))
torch.location = FRONT + face * 44 + Vector((-4, 0, 1))
aim(torch, lens.matrix_world @ Vector((0, 0, 4.7)))
torch.visible_camera = torch.visible_transmission = False
deep = bpy.data.collections.new("deep")  # only the blades and the walls round them see it, so the glass does not mirror it
s.collection.children.link(deep)
for ob in s.objects:
    if ob.name.startswith(("blade", "iris", "cell")) and ob.type == "MESH":
        deep.objects.link(ob)
torch.light_linking.receiver_collection = deep


# ----------------------------------------------------------------------------------------------------- camera
def hero(f):
    k = sway(f)
    at = Vector((.55, -.6, 3.75))
    return orbit(at, 36.5 - 1.6 * (1 - k * k), 1 + 12 * k, 5.6 + 1.6 * k), at, FRONT + Vector((.3, .3, .2))


def macro(f):
    k = ease(f, -8, 104)
    at = lens.matrix_world @ Vector((.55 - 1.0 * k, .25, 8.3))
    eye = at + face * 19 + Vector((-7.0 + 9.5 * k, 0, 4.2 - 1.2 * k))
    # The focus goes from the engraving in front to the blades, whose picture lies 9 cm deeper through the glass.
    front = lens.matrix_world @ Vector((0, 0, 8.7))
    return eye, at, front + (at - eye).normalized() * 9.2 * ease(f, 22, 66)


camera("lens-hero", hero, HALF, lens=100, fstop=13)
camera("lens-macro", macro, 96, lens=100, fstop=11, first=CLOSE)
s.camera = s.objects["lens-hero"]
bloom(s, .30, 1.1, .5)
out = sys.argv[-1]
bpy.ops.wm.save_as_mainfile(filepath=out)
print("saved", out)
