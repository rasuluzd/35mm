# A perfume bottle in the rain on black rock, lit from behind, for the 3D page and the reel.
#   python perfume_maps.py                                        draws the engraved plate
#   blender -b --factory-startup -P perfume.py -- <out.blend>     builds the scene; render.py renders it
# The glass has an outside and an inside, the liquid a surface that climbs the walls, and every boundary bends the light by
# the difference between the two things that meet there. Everything is modelled here. One unit is a centimetre.
import math
import os
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from studio import (CLOSE, HALF, TAU, Shader, add, bloom, camera, droplets, ease, glow_plane, lathe, layers, orbit, room,  # noqa: E402
                    setup, softbox, stone, surface, sway, wet_stone)

bpy.ops.wm.read_factory_settings(use_empty=True)
s = setup(bpy.context.scene, bounces=28)
s.name = "perfume"
s.cycles.sample_clamp_indirect, s.cycles.blur_glossy = 2, 1  # rare hits on a lamp through the drops would crawl
s.cycles.caustics_refractive, s.cycles.caustics_reflective = True, False  # the amber light on the stone is the bottle's own
W, D, SHOULDER, FILL = 6.2, 3.1, 8.3, 6.35
GLASS, JUICE = 1.52, 1.36


# ---------------------------------------------------------------------------------------------- the bottle's shape
def ring(w, d, r, n=36, m=26):
    """A rectangle with round corners, anticlockwise from the middle of the front, as points and how far round each is."""
    r = min(r, w / 2 - 1e-3, d / 2 - 1e-3)
    out = []
    for k, (cx, cy) in enumerate(((1, -1), (1, 1), (-1, 1), (-1, -1))):
        a = np.linspace(-math.pi / 2 + k * math.pi / 2, k * math.pi / 2, n)
        out.append(np.stack([cx * (w / 2 - r) + r * np.cos(a), cy * (d / 2 - r) + r * np.sin(a)], 1))
        nxt = ((1, 1), (-1, 1), (-1, -1), (1, -1))[k]
        end = np.array([nxt[0] * (w / 2 - r) + r * math.cos(k * math.pi / 2), nxt[1] * (d / 2 - r) + r * math.sin(k * math.pi / 2)])
        out.append(out[-1][-1] + (end - out[-1][-1]) * np.linspace(0, 1, m + 2)[1:-1, None])
    return np.concatenate(out)


def shell(rows, wobble=0.0, seed=1):
    """rows: (z, inset, how round 0-1, radius when round). Glass is never quite even: `wobble` is by how much, in cm."""
    out = []
    for z, inset, round_, radius in rows:
        p = ring(W - 2 * inset, D - 2 * inset, max(CORNER - inset, .05))
        if round_:
            a = np.arctan2(p[:, 1], p[:, 0])
            p = p * (1 - round_) + radius * round_ * np.stack([np.cos(a), np.sin(a)], 1)
        out.append(np.concatenate([p, np.full((len(p), 1), z)], 1))
    pts = np.stack(out)
    if wobble:
        length = np.linalg.norm(pts[..., :2], axis=-1, keepdims=True)
        around = np.arctan2(pts[..., 1], pts[..., 0])
        dent = layers(np.cos(around) * 2.2 + pts[..., 2] * .13, np.sin(around) * 2.2 + pts[..., 2] * .55, 1.0, 3, .45, seed)
        pts[..., :2] += pts[..., :2] / np.maximum(length, 1e-6) * (dent * wobble)[..., None]
    return pts


def arc(z0, i0, z1, i1, n, outward=True):
    """A quarter circle between two (z, inset) points."""
    t = np.linspace(0, math.pi / 2, n)
    a, b = (np.sin(t), 1 - np.cos(t)) if outward else (1 - np.cos(t), np.sin(t))
    return [(z0 + (z1 - z0) * v, i0 + (i1 - i0) * u, 0, 0) for u, v in zip(a, b)]


CORNER = .62
walls = lambda a, b, n, inset=0.0, bulge=.022: [(z, inset - bulge * math.sin(math.pi * (z - a) / (b - a)), 0, 0) for z in np.linspace(a, b, n)[1:-1]]
outside = [(.10, 1.50, 0, 0), (.10, .95, 0, 0), (.07, .70, 0, 0), (.015, .50, 0, 0), (0, .38, 0, 0)] + arc(0, .30, .30, 0, 12)
outside += walls(.30, SHOULDER - .62, 26) + arc(SHOULDER - .62, 0, SHOULDER, .62, 16, outward=False)
outside += [(SHOULDER + .02, .80, .15, 1.0), (SHOULDER + .05, 1.0, .5, .98), (SHOULDER + .09, 1.1, .9, .92), (SHOULDER + .14, 1.2, 1, .86), (SHOULDER + .20, 1.2, 1, .82), (SHOULDER + .95, 1.2, 1, .80)]
FLOOR, WALL = 1.32, .46
hollow = [(FLOOR + .03, 1.45, 0, 0), (FLOOR + .015, 1.2, 0, 0), (FLOOR, 1.0, 0, 0)] + arc(FLOOR, WALL + .50, FLOOR + .50, WALL, 14)
hollow += walls(FLOOR + .50, SHOULDER - 1.05, 40, WALL, -.012) + arc(SHOULDER - 1.05, WALL, SHOULDER - .52, WALL + .53, 14, outward=False)
hollow += [(SHOULDER - .50, 1.2, .4, .75), (SHOULDER - .46, 1.2, .9, .60), (SHOULDER - .38, 1.2, 1, .52), (SHOULDER + .95, 1.2, 1, .50)]

glass = Shader("glass", Base_Color=(.985, .995, .99), Roughness=0.0, IOR=GLASS, Transmission_Weight=1.0)
smear = glass.ramp(glass.noise(.55, 5, .6, glass.at((1, 1, .35), (.2, 0, .5)), 1.4), .54, .82, 0.0, .035)  # where it has been held
glass.set(Roughness=smear)
clear = Shader("inner glass", Base_Color=(1, 1, 1), Roughness=0.0, IOR=GLASS, Transmission_Weight=1.0)
soaked = Shader("glass to juice", Base_Color=(1, 1, 1), Roughness=0.0, IOR=GLASS / JUICE, Transmission_Weight=1.0)
top = Shader("juice top", Base_Color=(1, 1, 1), Roughness=0.0, IOR=JUICE, Transmission_Weight=1.0)
stain = Shader("stain")  # the colour itself: light fades to amber on its way through
stain.nt.links.new(stain("BsdfTransparent", Color=(1, 1, 1)), stain.nt.nodes["Material Output"].inputs["Surface"])
stain.nt.links.new(stain("VolumeAbsorption", Color=(.975, .70, .03), Density=1.25), stain.nt.nodes["Material Output"].inputs["Volume"])

surface("bottle", shell(outside, .006, 3), glass)
rows = shell(hollow, .020, 8)
low = [i for i, h in enumerate(hollow) if h[0] <= FILL]
wet, dry = rows[:low[-1] + 1].copy(), rows[low[-1]:].copy()
climb = FILL + .10  # where the liquid's edge ends up the wall
wet[-1, :, 2] = dry[0, :, 2] = climb
surface("inside, wet", wet, soaked, flip=True)
surface("inside, dry", dry, clear, flip=True)
edge = wet[-1]
middle = np.array([0, 0, 0])
inwards = [1 - t for t in (0, .008, .018, .032, .05, .075, .11, .16, .25, .45, .7, .995)]
skin = np.stack([np.concatenate([edge[:, :2] * k, np.full((len(edge), 1), FILL + .10 * math.exp(-(1 - k) * 2.6 / .10))], 1) for k in inwards])
surface("juice top", skin, top)
body = np.concatenate([wet[:-1] * [.996, .994, 1] + [0, 0, .004], skin * [.996, .994, 1] - [0, 0, .006]])
surface("stain", body, stain)

# ------------------------------------------------------------------------------------- pump, tube, collar and cap
tube_air = Shader("tube", Base_Color=(.93, .95, .94), Roughness=.14, IOR=1.49, Transmission_Weight=.92)
tube_wet = Shader("tube in juice", Base_Color=(.96, .97, .96), Roughness=.10, IOR=1.49 / JUICE, Transmission_Weight=.95)
bend = lambda z: np.array([.10 + 1.75 * max(0, (7.6 - z) / 6.2) ** 1.7, .12 + .22 * math.sin((7.6 - z) * .42), z])
for name, mat, a, b in (("tube", tube_air, FILL + .02, 7.9), ("tube in juice", tube_wet, FLOOR + .10, FILL)):
    zs = np.linspace(a, b, 60)
    th = np.arange(28) / 28 * TAU
    for part, r, flip in (("", .115, False), (" bore", .075, True)):
        surface(name + part, np.stack([bend(z) + np.stack([r * np.cos(th), r * np.sin(th), 0 * th], 1) for z in zs]), mat, flip=flip)
plastic = Shader("pump", Base_Color=(.62, .62, .60), Roughness=.32, IOR=1.5, Subsurface_Weight=.2, Subsurface_Scale=.1)
lathe("pump", [(.001, 7.55, 0), (.16, 7.55, .02), (.17, 7.80, .01), (.30, 7.84, .02), (.32, 8.35, .02), (.46, 8.42, .02), (.46, 9.20, 0)], plastic, 64)


def brushed(name, colour, rough, strip=False):
    """Metal brushed round (or along) with a fine belt, with the marks of being picked up."""
    m = Shader(name, Metallic=1.0, Anisotropic=.72)
    m.set(Tangent=m("Tangent", direction_type="RADIAL", axis="Z") if not strip else m("CombineXYZ", 1.0, 0.0, 0.0))
    lines = m.noise(1, 5, .72, m.at((1.2, 1.2, 190) if not strip else (1.4, 1, 210)))
    thumb = m.ramp(m.noise(.9, 4, .6, m.at(move=(3, 1, 7)), .8), .55, .70)
    m.set(Roughness=m.math("ADD", m.ramp(lines, .25, .75, rough * .7, rough * 1.35), m.math("MULTIPLY", thumb, .10)))
    m.set(Base_Color=m.mix(m.ramp(lines, .3, .7), tuple(c * .80 for c in colour), colour))
    m.bump(lines, .16, .0016)
    return m


bronze = brushed("bronze", (.46, .315, .185), .26)
gold = Shader("collar", Base_Color=(.83, .58, .30), Metallic=1.0, Roughness=.13)
gold.bump(gold.noise(40, 4, .7), .06, .002)
lathe("collar", [(.80, 8.40, 0), (1.02, 8.41, .03), (1.05, 8.62, .03), (.99, 8.66, .02), (.99, 8.74, .02), (1.05, 8.78, .03), (1.05, 9.02, .04), (.4, 9.03, 0)], gold, 192)
cap = lathe("cap", [(1.18, 9.06, 0), (1.46, 9.06, .035), (1.50, 9.10, .02), (1.50, 11.98, .10), (1.34, 12.08, .04), (.001, 12.08, 0)], bronze, 384)
lathe("cap foot", [(1.44, 9.075, 0), (1.512, 9.085, .008), (1.512, 9.16, .008), (1.49, 9.165, 0)], gold, 384)

plate = brushed("plate", (.74, .60, .42), .24, strip=True)
tex = plate.nt.nodes.new("ShaderNodeTexImage")
tex.image = bpy.data.images.load(os.path.join(HERE, "textures", "perfume-plate.png"))
tex.image.colorspace_settings.name, tex.extension, tex.interpolation = "Non-Color", "CLIP", "Cubic"
PW, PH, PZ = 2.5, 3.1, 4.05
xyz = plate("SeparateXYZ", plate("TexCoord", out="Object")).node.outputs
plate.put(tex.inputs[0], plate("CombineXYZ", plate.math("ADD", plate.math("DIVIDE", xyz[0], PW), .5), plate.math("ADD", plate.math("DIVIDE", xyz[2], PH), .5)))
cut = plate("SeparateColor", tex.outputs[0]).node.outputs
bsdf = plate.bsdf
plate.set(Base_Color=plate.mix(cut[0], bsdf.inputs["Base Color"].links[0].from_socket, (.012, .010, .009)), Metallic=plate.math("SUBTRACT", 1.0, cut[0]),
          Roughness=plate.math("ADD", bsdf.inputs["Roughness"].links[0].from_socket, plate.math("MULTIPLY", cut[0], .25)))
plate.bump(cut[2], -1.0, .012)
bm = bmesh.new()
bmesh.ops.create_cube(bm, size=1)
bmesh.ops.scale(bm, vec=(PW, .055, PH), verts=bm.verts)
bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs((e.verts[0].co - e.verts[1].co).normalized().y) > .9], offset=.14, segments=10, profile=.5, affect="EDGES")
bmesh.ops.bevel(bm, geom=[e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle() > .8], offset=.012, segments=3, profile=.5, affect="EDGES")
me = bpy.data.meshes.new("plate"); bm.to_mesh(me); bm.free()
me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(30)); me.materials.append(plate.mat)
badge = add(bpy.data.objects.new("plate", me))
badge.location = (0, -D / 2 - .022 - .024, PZ)

# ------------------------------------------------------------------------------------------------- rock and water
slate = stone("rock", (.010, .011, .012), (.060, .056, .052), 1.0)
foot = lambda x, y: np.clip((np.hypot(np.maximum(abs(x) - 3.3, 0), np.maximum(abs(y) - 1.8, 0))) / 2.2, 0, 1)
soft = lambda t: t * t * (3 - 2 * t)
bed = lambda x, y: soft(foot(x, y)) * (.42 * layers(x, y, .10, 7, .50, 4) + .16 * layers(x, y, .33, 6, .55, 31, ridged=True) - .13) - .012 + .010 * layers(x, y, 1.6, 4, .5, 12)
wet_stone("ground", slate, bed, -.055, near=24, far=300, n=1700)


def rock(name, at, size, seed, cuts=16):
    """A boulder: a ball split along flat planes, then weathered."""
    rng = np.random.default_rng(seed)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=7, radius=1)
    v = np.array([p.co for p in bm.verts])
    for _ in range(cuts):
        n = rng.normal(size=3); n /= np.linalg.norm(n)
        d = rng.uniform(.55, .88)
        v -= (np.logaddexp(0, (v @ n - d) / .035) * .035)[:, None] * n * .94  # split flat, then worn round at the edges
    v *= size
    off = Vector(rng.random(3) * 50)
    for i, p in enumerate(bm.verts):
        q = Vector(v[i])
        out = q.normalized()
        big = noise.fractal(q * .42 + off, .9, 2.1, 7)
        crack = noise.ridged_multi_fractal(q * .55 + off, 1.0, 2.2, 5, 1.0, 2.0)
        p.co = q + out * (.16 * big - .10 * max(0, 1.1 - crack)) * (min(size) / 2.2)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    me.shade_smooth()
    me.materials.append(slate.mat)
    n = np.empty(len(me.vertices) * 3, np.float32); me.vertex_normals.foreach_get("vector", n)
    c = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", c)
    c = c.reshape(-1, 3)
    film = np.clip(n.reshape(-1, 3)[:, 2] * .55 + .45 * layers(c[:, 0], c[:, 1] + c[:, 2], .5, 4, .5, seed), 0, .55)
    me.attributes.new("wet", "FLOAT", "POINT").data.foreach_set("value", film.astype(np.float32))
    ob = add(bpy.data.objects.new(name, me))
    ob.location, ob.rotation_euler = at, rng.random(3) * TAU
    return ob


rock("rock left", (-7.6, 3.6, .2), (4.0, 3.3, 3.0), 3)
rock("rock right", (7.4, 5.2, .6), (4.4, 3.6, 4.1), 12)
rock("rock behind", (-1.6, 10.5, .1), (5.4, 3.4, 2.7), 21)
rock("rock small", (4.7, -2.7, -.30), (1.15, .95, .75), 34, 12)
rock("rock small 2", (-5.1, -1.7, -.25), (.95, .80, .55), 45, 12)
rock("pebble", (3.2, -4.0, -.12), (.50, .42, .30), 51, 10)
rock("pebble 2", (-3.4, -3.7, -.14), (.36, .42, .24), 52, 10)

water = Shader("water", Base_Color=(1, 1, 1), Roughness=0.0, IOR=1.333, Transmission_Weight=1.0)
lanes = lambda p: np.any([(abs(p[:, 0] - x) < .20) & (p[:, 2] > lo) & (p[:, 2] < hi) & (p[:, 1] < -D / 2 + .1) for x, hi, lo in ((2.02, 7.0, 3.0), (-2.35, 6.4, 1.8), (1.62, 5.2, 1.25), (-1.50, 2.35, .65), (-1.62, 7.4, 2.9))], axis=0)
off_plate = lambda p: ~lanes(p) & ~((p[:, 1] < -D / 2 + .1) & (abs(p[:, 0]) < PW / 2 + .06) & (abs(p[:, 2] - PZ) < PH / 2 + .06))
droplets("drops", [bpy.data.objects["bottle"]], water, 1500, .012, .155, keep=lambda p, n: off_plate(p) & (p[:, 2] > .5) & (p[:, 2] < SHOULDER + .05), seed=4, few=3.2)
droplets("drops on cap", [cap], water, 420, .010, .115, keep=lambda p, n: p[:, 2] > 9.3, seed=6, few=3.2)

def run(name, x, high, low, thin=.040, drop=.125, seed=1):
    """Water that has found its way down the front: a thin thread that ends in the drop that made it."""
    rng = np.random.default_rng(seed)
    n = round((high - low) / .02)
    z = np.linspace(low, high, n)
    up = z - low
    wide = thin * (.8 + .35 * np.sin(up * 3.1 + seed) * np.sin(up * 1.3)) * np.clip((high - z) / .5, 0, 1) ** .6
    bead = drop * np.sqrt(np.clip(1 - ((up - drop * 1.25) / (drop * 1.25)) ** 2, 0, 1)) * np.where(up > drop * 1.25, np.clip(1 - (up - drop * 1.25) / (drop * 3.2), 0, 1) ** 1.4, 1)
    tail = drop * np.clip(1 - (up - drop * 1.25) / (drop * 3.4), 0, 1) ** 2 * (up > drop * 1.25)
    a = np.maximum(np.maximum(bead, tail), wide * (up > drop * 1.25)) + 1e-4
    mid = x + .035 * np.sin(up * 1.9 + seed) * np.clip(up / .6, 0, 1) + .012 * np.sin(up * 6.1 + 2 * seed) * np.clip(up / .6, 0, 1)
    phi = np.linspace(math.pi, 0, 17)
    wall = -D / 2 - .022 * np.sin(np.clip((z - .30) / (SHOULDER - .92), 0, 1) * math.pi)
    pts = np.stack([mid[:, None] + a[:, None] * np.cos(phi), wall[:, None] + .006 - a[:, None] * .52 * np.sin(phi) ** .8, np.repeat(z[:, None], 17, 1)], -1)
    ob = surface(name, pts, water, closed=False, uv=False)
    ob.visible_shadow = False
    return ob


for i, (x, high, low, drop) in enumerate(((2.02, 7.0, 3.1, .13), (-2.35, 6.4, 1.9, .11), (1.62, 5.2, 1.35, .12), (-1.50, 2.35, .75, .10))):
    run(f"run {i}", x, high, low, drop=drop, seed=i + 2)
# The one that slides in the close shot: it hangs, lets go, stops, and lets go again.
slide = run("slide", -1.62, 7.35, 5.75, thin=.034, drop=.15, seed=9)
for f in range(1, 97):
    slide.location.z = -1.15 * ease(f, 20, 48) - 1.55 * ease(f, 56, 90)
    slide.keyframe_insert("location", index=2, frame=CLOSE + f - 1)
slide.location.z = 0
slide.keyframe_insert("location", index=2, frame=HALF)

# ------------------------------------------------------------------------------------------------------ light
def mist(n=900):
    y, x = np.mgrid[0:n, 0:n] / n
    cloud = .5 + .5 * np.clip(layers(x * 5, y * 9, 1.0, 6, .55, 7) + .25, -1, 1)
    heart = np.exp(-(((x - .46) / .20) ** 2 + ((y - .36) / .17) ** 2))
    veil = np.exp(-((y - .27) / .10) ** 2) * (.35 + .65 * cloud)
    out = np.ones((n, n, 4), np.float32)
    out[..., :3] = (.0025, .0030, .0034)
    out[..., :3] += (heart * (.55 + .45 * cloud))[..., None] * np.array((1.0, .43, .15)) * .27 + (veil * np.exp(-((x - .48) / .30) ** 2))[..., None] * np.array((1.0, .56, .26)) * .07
    im = bpy.data.images.new("mist", n, n, float_buffer=True)
    im.pixels.foreach_set(out.reshape(-1)); im.pack()
    return im


glow_plane("dusk", mist(), (0, 62, 13), (110, 110), 1.0)
room(os.path.join(bpy.utils.resource_path("LOCAL"), "datafiles", "studiolights", "world", "night.exr"), .05)
HEART = (0, 0, 5)
softbox("sun", (-5, 34, 13), HEART, (18, 14), 8000, (1.0, .60, .27))                # low behind it: through the juice, onto the rock
softbox("edge l", (-24, 7, 9), HEART, (5, 24), 3800, (1.0, .86, .70))
softbox("edge r", (25, 5, 9), HEART, (5, 24), 4200, (.58, .86, 1.0))
softbox("cool", (26, 22, 16), (3, 3, 1), (14, 14), 5200, (.40, .82, 1.0))
softbox("top", (2, 5, 30), (0, 0, 9), (16, 9), 2600, (.90, .95, 1.0))
softbox("front", (-15, -27, 19), (0, 0, 5), (14, 18), 2400, (1.0, .95, .88))
shiny = bpy.data.collections.new("shiny")  # a wide cloth over the camera, for the plate and the cap to look at
s.collection.children.link(shiny)
for ob in (badge, cap):
    shiny.objects.link(ob)
softbox("cloth", (3, -23, 4.6), (0, -1.6, 3.4), (32, 17), 1750, (1.0, .95, .88), edge=.5, only=shiny)
# The oldest trick on a perfume set: a card cut a little smaller than the bottle and hidden behind it, which only the
# glass sees, so the liquid glows and nothing gives the card away.
card = softbox("card", (0, 3.4, 4.0), (0, -10, 4.0), (5.6, 8.0), 92, (1.0, .82, .58), edge=.5)
card.visible_glossy = card.visible_diffuse = False


# ----------------------------------------------------------------------------------------------------- camera
def hero(f):
    k = sway(f)
    at = Vector((0, 0, 5.75))
    return orbit(at, 37.5 - 2 * (1 - k * k), 2 + 15 * k, 5.0 + 1.8 * k), at, Vector((0, -1.75, 5))


def macro(f):
    k = ease(f, -10, 106)
    at = Vector((-1.50 + .35 * k, -1.62, 5.9 - .9 * k))
    return orbit(at, 21, -26 + 17 * k, 7 - 4 * k), at, at


camera("perfume-hero", hero, HALF, lens=100, fstop=11)
camera("perfume-macro", macro, 96, lens=185, fstop=13, first=CLOSE)
s.camera = s.objects["perfume-hero"]
bloom(s, .30, 1.1, .5)
out = sys.argv[-1]
bpy.ops.wm.save_as_mainfile(filepath=out)
print("saved", out)
