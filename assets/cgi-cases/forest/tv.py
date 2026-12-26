# Old television sets and film-set monitors, modelled from scratch: five kinds, each with its own size, tube and picture.
# Every set faces -Y, stands on z = 0 with the middle of its front at y = 0. Metres.
import math

import bpy
import numpy as np
from mathutils import Matrix, Vector
from studio import Shader

ARC, HOR, VER = 8, 12, 10
FONT = {}


def outline(w, h, r, cx=0.0, cz=0.0, swell=0.0):
    """A rounded rectangle, anticlockwise from the front, [n, 2] in x and z. `swell` bows its sides, as a tube's are."""
    a, b, out = w / 2, h / 2, []

    def side(p, q, n, way):
        t = np.arange(n)[:, None] / n
        out.append(np.array(p) + (np.array(q) - np.array(p)) * t + np.array(way) * swell * (1 - (2 * t - 1) ** 2))

    def corner(x, z, start):
        t = start + np.arange(ARC) / ARC * math.pi / 2
        out.append(np.stack([x + r * np.cos(t), z + r * np.sin(t)], 1))

    side((a, -b + r), (a, b - r), VER, (1, 0)); corner(a - r, b - r, 0)
    side((a - r, b), (-a + r, b), HOR, (0, 1)); corner(-a + r, b - r, math.pi / 2)
    side((-a, b - r), (-a, -b + r), VER, (-1, 0)); corner(-a + r, -b + r, math.pi)
    side((-a + r, -b), (a - r, -b), HOR, (0, -1)); corner(a - r, -b + r, 1.5 * math.pi)
    return np.concatenate(out) + (cx, cz)


def at_depth(ring, y):
    return np.stack([ring[:, 0], np.broadcast_to(y, len(ring)), ring[:, 1]], 1)


class Parts:
    """Collects the pieces of one object, each with its material."""

    def __init__(self):
        self.v, self.f, self.m, self.mats, self.n = [], [], [], [], 0

    def slot(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def raw(self, verts, faces, mat):
        self.v.append(np.asarray(verts, float)); self.f += [tuple(int(i) + self.n for i in f) for f in faces]
        self.m += [self.slot(mat)] * len(faces); self.n += len(verts)

    def loft(self, rings, mat, front=False, back=False, flip=False):
        """Rings from the back to the front face outwards."""
        n, faces = len(rings[0]), []
        for i in range(len(rings) - 1):
            for k in range(n):
                q = (i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k)
                faces.append(q[::-1] if flip else q)
        first, last = tuple(range(n)), tuple(range((len(rings) - 1) * n, len(rings) * n))
        if back:
            faces.append((last if flip else first)[::-1])
        if front:
            faces.append(first if flip else last)
        self.raw(np.concatenate(rings), faces, mat)

    def block(self, ring, y0, y1, mat, edge=0.002, steps=3, back=True):
        """A plate cut to `ring`, from y1 at the back to its softened front at y0."""
        mid = ring.mean(0)
        size = np.maximum(np.abs(ring - mid).max(0), 1e-6)
        rings = [at_depth(ring, y1), at_depth(ring, y0 + edge)]
        for i in range(1, steps + 1):
            t = i / steps * math.pi / 2
            rings.append(at_depth(mid + (ring - mid) * (1 - edge * (1 - math.cos(t)) / size), y0 + edge * (1 - math.sin(t))))
        self.loft(rings, mat, front=True, back=back)

    def cabinet(self, w, h, z0, wall, y1, mat, edge=0.004, r=0.008, deep=0.03):
        """A box open at the front: outer sides, softened edge, then the rim turns in and goes back `deep`."""
        out, inn = outline(w, h, r, 0, z0 + h / 2), outline(w - 2 * wall, h - 2 * wall, max(r - wall, 0.002), 0, z0 + h / 2)
        rings = [at_depth(out, y1), at_depth(out, edge)]
        for i in range(1, 4):
            t = i / 3 * math.pi / 2
            rings.append(at_depth(out + (inn - out) * edge * (1 - math.cos(t)) / wall, edge * (1 - math.sin(t))))
        k = min(0.45, edge / wall)
        rings += [at_depth(inn + (out - inn) * k, 0.0), at_depth(inn, edge * 0.6), at_depth(inn, deep)]
        self.loft(rings, mat)

    def box(self, x0, x1, y0, y1, z0, z1, mat, edge=0.002, r=None):
        r = edge if r is None else r
        self.block(outline(x1 - x0, z1 - z0, max(r, 1e-4), (x0 + x1) / 2, (z0 + z1) / 2), y0, y1, mat, edge)

    def knob(self, x, z, profile, mat, segs=40, ridges=0, depth=0.0):
        """(radius, y) points turned round an axis along Y. `ridges` cut grips into the sides."""
        t = np.arange(segs) / segs * math.tau
        rings = []
        for r, y in profile:
            rr = r - (depth * (np.cos(t * ridges) > 0) if ridges and r > profile[0][0] * 0.8 else 0)
            rings.append(np.stack([x + rr * np.cos(t), np.full(segs, y), z + rr * np.sin(t)], 1))
        self.loft(rings, mat, front=True)

    def tube(self, points, radius, mat, segs=12):
        points = np.asarray(points, float)
        way = np.gradient(points, axis=0); way /= np.linalg.norm(way, axis=1, keepdims=True)
        side = np.cross(way, (0.0, 0.3, 1.0)); side /= np.linalg.norm(side, axis=1, keepdims=True); up = np.cross(side, way)
        t = np.arange(segs) / segs * math.tau; radius = np.broadcast_to(radius, len(points))
        rings = [p + r * (np.cos(t)[:, None] * s + np.sin(t)[:, None] * u) for p, r, s, u in zip(points, radius, side, up)]
        self.loft(rings, mat, front=True, back=True)

    def text(self, body, size, x, z, y, mat, font="bahnschrift.ttf", align="CENTER", spacing=1.0):
        path = rf"C:\Windows\Fonts\{font}"
        if path not in FONT:
            FONT[path] = bpy.data.fonts.load(path)
        cu = bpy.data.curves.new("t", "FONT")
        cu.body, cu.font, cu.size, cu.align_x, cu.align_y, cu.space_character, cu.resolution_u = body, FONT[path], size, align, "CENTER", spacing, 4
        ob = bpy.data.objects.new("t", cu); bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        v = np.array([(x + p.co.x, y, z + p.co.y) for p in me.vertices])
        self.raw(v, [tuple(p.vertices) for p in me.polygons], mat)
        bpy.data.objects.remove(ob); bpy.data.curves.remove(cu); bpy.data.meshes.remove(me)

    def object(self, name, parent=None, sharp=38, turn=None):
        me = bpy.data.meshes.new(name)
        v = np.concatenate(self.v)
        me.from_pydata(v.tolist(), [], self.f)
        me.polygons.foreach_set("material_index", np.array(self.m, np.int32))
        me.polygons.foreach_set("use_smooth", np.ones(len(self.f), bool))
        me.update(); me.validate()
        me.set_sharp_from_angle(angle=math.radians(sharp))
        for m in self.mats:
            me.materials.append(m.mat if isinstance(m, Shader) else m)
        if turn:
            me.transform(turn)
        ob = bpy.data.objects.new(name, me); ob.parent = parent
        bpy.context.scene.collection.objects.link(ob)
        return ob


# ------------------------------------------------------------------------------------------------- materials
CAST = 3.6  # how much stronger the screens light their surroundings than they look


def picture(atlas, gain=1.0):
    """The tube: its picture glows behind a dark, curved, dusty glass that still mirrors the forest."""
    m = Shader("tube", Base_Color=(0.012, 0.014, 0.013), Roughness=0.30, IOR=1.5, Coat_Weight=1.0, Coat_IOR=1.52)
    uv = m("UVMap", uv_map="picture")
    xy = m("SeparateXYZ", uv).node
    tile = m.nt.nodes.new("ShaderNodeTexImage"); tile.image, tile.interpolation, tile.extension = atlas, "Cubic", "CLIP"; tile.name = "ATLAS"
    m.put(tile.inputs[0], m("UVMap", uv_map="tile"))
    # Rounded corners and the falloff of an old tube, both in the picture's own measure.
    dx, dy = (m.math("ABSOLUTE", m.math("SUBTRACT", xy.outputs[k], 0.5)) for k in (0, 1))
    r, tall = 0.055, 0.75  # the corner's radius in picture widths, and the picture's height in them
    qx, qy = m.math("MAXIMUM", m.math("SUBTRACT", dx, 0.5 - r), 0.0), m.math("MAXIMUM", m.math("SUBTRACT", m.math("MULTIPLY", dy, tall), tall / 2 - r), 0.0)
    mask = m.ramp(m.math("SQRT", m.math("ADD", m.math("MULTIPLY", qx, qx), m.math("MULTIPLY", qy, qy))), r * 0.80, r * 0.98, 1.0, 0.0)
    rim = m.math("MULTIPLY", m.ramp(dx, .478, .496, 1, 0), m.ramp(dy, .474, .495, 1, 0)); mask = m.math("MULTIPLY", mask, rim)
    fall = m.ramp(m.math("SQRT", m.math("ADD", m.math("MULTIPLY", dx, dx), m.math("MULTIPLY", dy, dy))), 0.12, 0.72, 1.0, 0.60)
    # Lines and the phosphor stripes; from a distance they melt together, close up they are what the picture is made of.
    lines = m.math("ADD", m.math("MULTIPLY", m.math("SINE", m.math("MULTIPLY", xy.outputs[1], math.tau * 288)), 0.24), 0.80)
    stripe = m.math("FRACT", m.math("MULTIPLY", xy.outputs[0], 300.0))
    rgb = m("CombineXYZ", *[m.ramp(m.math("ABSOLUTE", m.math("SUBTRACT", stripe, c)), 0.10, 0.30, 1.75, 0.45) for c in (0.17, 0.5, 0.83)])
    light = m("VectorMath", tile.outputs[0], rgb, operation="MULTIPLY")
    glow = m("VectorMath", light, (0.0052, 0.0068, 0.0085), operation="ADD")
    power = m.math("MULTIPLY", m.math("MULTIPLY", mask, fall), m.math("MULTIPLY", lines, m.math("MULTIPLY", m("Attribute", out=2, attribute_type="OBJECT", attribute_name="gain"), gain)))
    ray = m("LightPath").node; seen = m.math("MAXIMUM", ray.outputs["Is Camera Ray"], m.math("MAXIMUM", ray.outputs["Is Glossy Ray"], ray.outputs["Is Transmission Ray"]))
    m.set(Emission_Color=glow, Emission_Strength=m.math("MULTIPLY", power, m.math("SUBTRACT", CAST, m.math("MULTIPLY", seen, CAST - 1))))
    f, on = m.math, m("Mapping", uv, Scale=(.62, .47, 1)); dust, finger, spot = found(m, "SurfaceImperfections014", 1, vec=on), found(m, "Fingerprints002", 1, "Opacity", vec=m("Mapping", uv, Scale=(1.1, .85, 1), Rotation=(0, 0, .5))), found(m, "SurfaceImperfections012", 1, vec=m("Mapping", uv, Scale=(.9, .7, 1)))
    low = m.ramp(xy.outputs[1], .55, 0, 0, 1); film = f("MULTIPLY", m.ramp(dust, .15, .80), f("ADD", .45, f("MULTIPLY", low, .55)))
    m.set(Coat_Roughness=f("ADD", .022, f("ADD", f("MULTIPLY", film, .13), f("MULTIPLY", m.ramp(finger, .10, .7), .16))), Base_Color=m.mix(f("ADD", f("MULTIPLY", film, .16), f("MULTIPLY", m.ramp(spot, .4, .95), .30), clamp=True), (0.012, 0.014, 0.013), (0.105, 0.095, 0.076)))
    return m


PHOTOS = None  # the folder with photographed dust, scratches, runs and fingerprints (ambientCG); the scene sets it


def found(m, name, size, kind="Color", turn=(0, 0, 0), vec=None):
    """A photographed fault laid round the thing, a different part of it on every object. size: metres the picture covers."""
    import glob
    own = m("ObjectInfo", out="Random"); jump = m("CombineXYZ", *[m.math("MULTIPLY", own, k) for k in (7.31, 13.7, 4.93)])
    n = m.nt.nodes.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(glob.glob(f"{PHOTOS}/{name}/*_{kind}.jpg")[0].replace("\\", "/"), check_existing=True); n.image.colorspace_settings.name = "Non-Color"
    if vec is None:
        n.projection, n.projection_blend = "BOX", 0.2
    m.put(n.inputs[0], m("VectorMath", vec or m.at(scale=(1 / size,) * 3, turn=turn), jump, operation="ADD"))
    return n.outputs[0]


def weather(m, base, rough, top=0.75, moss=0.35, dirt=0.5, bare=(0.34, 0.32, 0.29)):
    """Years of use and months outdoors: scratches, rubbed edges, water marks, runs of dirt down the sides, dust and green growth on what faces up."""
    f = m.math; way = m("NewGeometry", out="Normal"); up = m("SeparateXYZ", way, out=2); where = m.at(space="Object")
    blot = m.noise(6.5, 7, 0.62, vec=where); lying = f("MULTIPLY", m.ramp(up, 0.45, 0.92), m.ramp(blot, 0.30, 0.62, 0.45, 1.0))
    film, spots, lines, fine, smear, leak = (found(m, n, s, k, t) for n, s, k, t in (("SurfaceImperfections014", .55, "Color", (0, 0, 0)), ("SurfaceImperfections012", .50, "Color", (.2, 0, .4)), ("Scratches003", .42, "Color", (0, 0, 0)), ("Scratches005", .28, "Color", (.3, .5, .9)), ("SurfaceImperfections008", .38, "Color", (0, .4, 0)), ("Leaking004", .60, "Opacity", (0, 0, 0))))
    edge = m.ramp(m("VectorMath", m("Bevel", samples=4, Radius=.0045), way, operation="DOT_PRODUCT", out=1), .82, .995, 1, 0); upright = m.ramp(f("ABSOLUTE", up), .25, .75, 1, 0)
    worn = m.ramp(f("ADD", f("MULTIPLY", edge, .86), f("MULTIPLY", f("SUBTRACT", m.noise(28, 7, .68, vec=where), .5), 1.5)), .50, .68); streak = f("MULTIPLY", f("MULTIPLY", m.ramp(leak, .12, .75), upright), min(1, dirt * 1.5)); line = m.ramp(lines, .10, .55)
    colour = m.mix(f("MULTIPLY", line, .55), base, m.mix(.30, base, bare)); colour = m.mix(f("MULTIPLY", worn, .85), colour, m.mix(.50, base, bare)); colour = m.mix(streak, colour, (0.026, 0.021, 0.014))
    colour = m.mix(m.ramp(film, .18, .85, .05, .34), colour, (0.108, 0.094, 0.073)); colour = m.mix(m.ramp(spots, .35, .95, 0, .42), colour, (0.165, 0.150, 0.125))
    colour = m.mix(f("MULTIPLY", f("MULTIPLY", lying, m.ramp(film, .05, .55, .62, 1)), top), colour, (0.085, 0.074, 0.052))
    green = f("MULTIPLY", f("MULTIPLY", m.ramp(up, 0.05, 0.85), m.ramp(m.noise(11, 8, 0.7, vec=where), 0.52, 0.70)), moss); colour = m.mix(green, colour, (0.020, 0.030, 0.008))
    gloss = f("ADD", f("ADD", rough, f("MULTIPLY", lying, 0.35)), f("ADD", f("MULTIPLY", streak, 0.25), f("ADD", f("MULTIPLY", f("SUBTRACT", smear, 0.45), 0.42), f("ADD", f("MULTIPLY", film, .20), f("MULTIPLY", worn, -.10)))), clamp=True)
    m.marks = f("ADD", line, f("MULTIPLY", fine, .8))
    return colour, gloss


def plastic(name, base, rough=0.42, grain=1.0, metal=0.0, **age):
    m = Shader(name, IOR=1.5, Metallic=metal)
    colour, gloss = weather(m, m.mix(m.ramp(m.noise(24, 4), 0.3, 0.7), [c * 0.88 for c in base], [min(1, c * 1.1) for c in base]), rough, **age)
    m.set(Base_Color=colour, Roughness=gloss)
    m.bump(m.noise(1500, 2), 0.14 * grain, 0.0001).bump(m.noise(17, 3), 0.25, 0.0008).bump(m.marks, -.35, .0004)
    return m


def picture_wood(name, folder, scale=1.4, tint=(1, 1, 1), rough=(0.25, 0.6), turn=(0, 0, 0), **age):
    """Photographed wood wrapped round a box."""
    m = Shader(name, IOR=1.5, Coat_Weight=.25, Coat_Roughness=.22)
    vec = m.at(scale=(scale,) * 3, turn=turn)
    col, bump, ru = (texture(m, folder, k, vec) for k in ("diff", "nor_gl", "rough"))
    colour, gloss = weather(m, m("MixRGB", 1.0, col, (*tint, 1), blend_type="MULTIPLY"), m.ramp(ru, 0.1, 0.9, *rough), bare=(.36, .27, .18), **age)
    m.set(Base_Color=colour, Roughness=gloss); m.normal = m("NormalMap", 0.8, bump); m.set(Normal=m.normal); m.bump(m.marks, -.4, .0005)
    return m


def texture(m, folder, kind, vec, box=True):
    import glob
    path = next(p for p in sorted(glob.glob(folder + "/*")) if f"_{kind}_" in p)
    n = m.nt.nodes.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(path, check_existing=True)
    if kind not in ("diff", "diffuse", "col"):
        n.image.colorspace_settings.name = "Non-Color"
    if box:
        n.projection, n.projection_blend = "BOX", 0.25
    m.put(n.inputs[0], vec)
    return n.outputs[0]


def lamp(name, colour, strength):
    return Shader(name, Base_Color=(0.02, 0.02, 0.02), Emission_Color=(*colour, 1), Emission_Strength=strength, Roughness=0.3)


# ------------------------------------------------------------------------------------------------- the front and the tube
def front(p, w, h, z0, hole, r_out, r_in, mat, lip, edge=0.012, face=0.0, sink=0.020, bow=(1.1, 1.9), depth=0.06, swell=0.004, plain=0.72):
    """The frame round a tube: side, rounded edge, flat face, then a funnel down to the glass. hole = (cx, cz, w, h)."""
    cx, cz, hw, hh = hole
    outer, inner = outline(w, h, r_out, 0, z0 + h / 2), outline(hw, hh, r_in, cx, cz, swell)
    thin = min(cx - hw / 2 + w / 2, w / 2 - cx - hw / 2, z0 + h - cz - hh / 2, cz - hh / 2 - z0)
    glass = lambda xz: sink + (xz[:, 0] - cx) ** 2 / (2 * bow[0]) + (xz[:, 1] - cz) ** 2 / (2 * bow[1])
    ring = lambda s, y: at_depth(outer * (1 - s) + inner * s, y)
    rings = [ring(0, depth), ring(0, face + edge)]
    for i in range(1, 6):
        t = i / 5 * math.pi / 2
        rings.append(ring(edge * (1 - math.cos(t)) / thin * 0.6, face + edge * (1 - math.sin(t))))
    for s in np.linspace(rings and edge / thin * 0.6, plain, 5)[1:]:
        rings.append(ring(s, face))
    rings.append(ring(plain + 0.02, face + 0.0012))
    p.loft(rings, mat)
    down = [rings[-1]]
    for t in np.linspace(0, 1, 7)[1:]:
        xz = outer * (1 - (plain + 0.02)) * (1 - t) + inner * (plain + 0.02) * (1 - t) + inner * t
        down.append(at_depth(xz, face + 0.0012 + (glass(xz) - 0.001 - face - 0.0012) * t ** 0.85))
    p.loft(down, lip)
    mid = np.array((cx, cz))
    p.loft([down[-1], at_depth(mid + (inner - mid) * 0.985, glass(mid + (inner - mid) * 0.985) + 0.004)], lip)
    return cx, cz, hw, hh, sink, bow


def tube(name, hole, mat, tile, parent, gain=1.0, n=40, turn=None):
    """The picture's surface: bowed like the glass, with one UV map for its place in the atlas and one for the picture itself."""
    cx, cz, w, h, sink, bow = hole
    u, v = np.meshgrid(np.linspace(-0.02, 1.02, n), np.linspace(-0.02, 1.02, n))
    x, z = (u - 0.5) * w * 1.01, (v - 0.5) * h * 1.01
    y = sink + x ** 2 / (2 * bow[0]) + z ** 2 / (2 * bow[1])
    pts = np.stack([x + cx, y, z + cz], -1)
    grid = np.arange(n * n).reshape(n, n)
    q = np.stack([grid[:-1, :-1], grid[:-1, 1:], grid[1:, 1:], grid[1:, :-1]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name); me.from_pydata(pts.reshape(-1, 3).tolist(), [], q.tolist())
    me.polygons.foreach_set("use_smooth", np.ones(len(q), bool))
    uv = np.stack([u, v], -1).reshape(-1, 2)[q.reshape(-1)]
    x0, y0, x1, y1 = tile
    me.uv_layers.new(name="picture").data.foreach_set("uv", uv.reshape(-1).astype(np.float32))
    me.uv_layers.new(name="tile").data.foreach_set("uv", (np.clip(uv, 0.002, 0.998) * (x1 - x0, y1 - y0) + (x0, y0)).reshape(-1).astype(np.float32))
    me.materials.append(mat.mat); me.update()
    if turn:
        me.transform(turn)
    ob = bpy.data.objects.new(name, me); ob.parent = parent; ob["gain"] = float(gain)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def shell(p, w, h, z0, depth, start, mat, vent, r=0.02, slim=0.62, drop=0.72):
    """The back of the set, which narrows round the neck of the tube."""
    rings = []
    for t in np.linspace(0, 1, 12):
        k = 1 - (1 - slim) * max(0, (t - 0.35) / 0.65) ** 1.6
        top = z0 + h * (1 - (1 - drop) * max(0, (t - 0.58) / 0.42) ** 1.6); low = z0 + 0.05 * max(0, (t - 0.66) / 0.34) ** 2
        rings.append(at_depth(outline(w * 0.985 * k, top - low, r + 0.02 * t, 0, (top + low) / 2), start + (depth - start) * t))
    p.loft(rings, mat, back=True, flip=True)
    for i in range(16):  # slits for the heat
        for side in (-1, 1):
            x = side * (0.05 + i * 0.011)
            if abs(x) < w * 0.36:
                y = start + (depth - start) * 0.42
                p.box(x - 0.002, x + 0.002, y, y + 0.09, z0 + h * 0.90, z0 + h * 0.9955, vent, 0.0005)


# ------------------------------------------------------------------------------------------------- five kinds of set
def trim(p, w, h, r, cx, cz, y, mat, wide=.0032, high=.0026):
    """A thin strip of metal let into the front."""
    ring = lambda k: outline(w - 2 * k, h - 2 * k, max(r - k, .002), cx, cz)
    p.loft([at_depth(ring(0), y + .001), at_depth(ring(0), y - high * .6), at_depth(ring(wide * .25), y - high), at_depth(ring(wide * .75), y - high), at_depth(ring(wide), y - high * .6), at_depth(ring(wide), y + .001)], mat)


def sort(p, M, w, h, d):
    """Black, large, from the nineties: a deep chin with buttons and a loudspeaker on each side of the name."""
    chin = h * 0.155
    hole = front(p, w, h, 0.0, (0, chin + (h - chin - 0.042) / 2, w - 0.090, h - chin - 0.042), 0.022, 0.020, M["black"], M["lip"])
    shell(p, w, h, 0.0, d, 0.06, M["black"], M["hole"])
    for side in (-1, 1):
        for i in range(9):
            for j in range(3):
                x = side * (w * 0.235 + i * 0.0125)
                p.box(x - 0.0042, x + 0.0042, -0.0004, 0.004, chin * 0.26 + j * 0.017, chin * 0.26 + j * 0.017 + 0.0075, M["hole"], 0.0003, 0.003)
    p.box(-w * 0.16, w * 0.16, -0.0022, 0.006, chin * 0.18, chin * 0.60, M["panel"], 0.0015, 0.004)
    for i in range(5):
        p.box(-w * 0.075 + i * 0.030, -w * 0.075 + i * 0.030 + 0.021, -0.0052, 0.002, chin * 0.27, chin * 0.27 + 0.0085, M["button"], 0.0012, 0.0025)
    p.knob(-w * 0.125, chin * 0.33, [(0.0062, 0.0), (0.0062, -0.0052), (0.0052, -0.0064)], M["button"], 28)
    p.knob(w * 0.13, chin * 0.33, [(0.0021, 0.0), (0.0021, -0.0030), (0.0012, -0.0036)], M["red"], 16)
    p.text("35MM", 0.0185, 0, chin * 0.80, -0.0006, M["print"], spacing=1.08)
    for x in (-w * 0.36, w * 0.36):
        for y in (0.03, d * 0.52):
            p.box(x * (1 if y < 0.1 else 0.8) - 0.03, x * (1 if y < 0.1 else 0.8) + 0.03, y, y + 0.06, -0.010, 0.004, M["hole"], 0.002)
    return hole


def solv(p, M, w, h, d):
    """Grey-silver, from about 2000: a loudspeaker down each side of the tube."""
    side = w * 0.105
    hole = front(p, w, h, 0.0, (0, h * 0.545, w - 2 * side, h * 0.80), 0.030, 0.022, M["silver"], M["lip"], edge=0.016)
    shell(p, w, h, 0.0, d, 0.06, M["darkgrey"], M["hole"])
    for s in (-1, 1):
        for j in range(26):
            z = h * 0.20 + j * h * 0.0265
            p.box(s * (w / 2 - side * 0.50) - side * 0.17, s * (w / 2 - side * 0.50) + side * 0.17, -0.0005, 0.004, z, z + 0.0055, M["hole"], 0.0003, 0.002)
    for i in range(4):
        p.box(w * 0.10 + i * 0.034, w * 0.10 + i * 0.034 + 0.024, -0.0045, 0.002, 0.020, 0.030, M["darkgrey"], 0.001, 0.003)
    p.knob(w * 0.36, 0.026, [(0.010, 0.0), (0.010, -0.005), (0.008, -0.0065)], M["darkgrey"], 32)
    p.knob(w * 0.31, 0.026, [(0.002, 0.0), (0.002, -0.002), (0.001, -0.0026)], M["green"], 14)
    p.text("35MM", 0.0165, 0, 0.0265, -0.0006, M["ink"], spacing=1.1)
    return hole


def tre(p, M, w, h, d):
    """Wood veneer, from the seventies: tube to the left, two big dials and a slatted loudspeaker to the right."""
    e, side = 0.016, w * 0.235
    p.cabinet(w, h, 0.0, e, d * 0.62, M["wood"], 0.004, 0.010)
    shell(p, w * 0.94, h * 0.93, h * 0.03, d, d * 0.60, M["darkgrey"], M["hole"], slim=0.7, drop=0.8)
    face = 0.004
    hole = front(p, w - 2 * e - side, h - 2 * e, e, (0, h / 2, w - side - 2 * e - 0.070, h - 2 * e - 0.066), 0.012, 0.030, M["frame"], M["lip"], edge=0.005, face=face, sink=0.024, depth=0.028, bow=(0.8, 1.3), swell=0.007, plain=0.60)
    shift = -side / 2
    k = len(p.v)  # the frame and the tube sit to the left of the middle
    for i in range(k - 3, k):
        p.v[i] = p.v[i] + (shift, 0, 0)
    hole = (hole[0] + shift, *hole[1:])
    trim(p, hole[2] + .046, hole[3] + .044, .040, hole[0], hole[1], face, M["chrome"])
    x0, x1 = w / 2 - e - side + 0.004, w / 2 - e
    p.box(x0, x1, 0.002, 0.026, e, h - e, M["steel"], 0.0012, 0.003)
    mx = (x0 + x1) / 2
    mark = len(p.v)
    for z, r in ((h * 0.80, side * 0.27), (h * 0.55, side * 0.27)):
        p.knob(mx, z, [(r * 1.32, -0.005), (r * 1.32, -0.0085), (r * 1.26, -0.0095)], M["frame"], 48)
        p.knob(mx, z, [(r, -0.009), (r, -0.026), (r * 0.92, -0.029), (r * 0.80, -0.029), (r * 0.72, -0.0265)], M["chrome"], 72, 36, 0.0008)
        for a in range(12):
            t = a / 12 * math.tau
            p.box(mx + r * 1.16 * math.cos(t) - 0.0007, mx + r * 1.16 * math.cos(t) + 0.0007, -0.0099, -0.009, z + r * 1.16 * math.sin(t) - 0.0018, z + r * 1.16 * math.sin(t) + 0.0018, M["print"], 0.0001, 0.0002)
    for i in range(3):
        p.knob(mx - side * 0.24 + i * side * 0.24, h * 0.37, [(0.0062, -0.005), (0.0062, -0.017), (0.005, -0.0185)], M["chrome"], 28)
    for j in range(12):
        z = e + 0.022 + j * h * 0.020
        p.box(x0 + 0.012, x1 - 0.012, -0.0072, -0.004, z, z + h * 0.010, M["hole"], 0.0003, 0.001)
    p.text("35MM", 0.0135, mx, h * 0.932 - 0.004, -0.0058, M["ink"], spacing=1.12)
    for i in range(mark, len(p.v)):
        p.v[i] = p.v[i] + (0, 0.0075, 0)
    return hole


def liten(p, M, w, h, d, colour="cream"):
    """A small portable in coloured plastic, with a carrying handle and rabbit ears."""
    side = w * 0.215
    hole = front(p, w, h, 0.0, (-side / 2, h * 0.5, w - side - 0.058, h - 0.066), 0.034, 0.026, M[colour], M["lip"], edge=0.018, sink=0.018, bow=(0.55, 0.85), swell=0.005, plain=0.66)
    shell(p, w, h, 0.0, d, 0.06, M[colour], M["hole"], r=0.034, slim=0.72, drop=0.84)
    mx = w / 2 - side / 2 - 0.007
    for z, r in ((h * 0.80, side * 0.24), (h * 0.60, side * 0.24)):
        p.knob(mx, z, [(r * 1.18, 0.001), (r * 1.18, -0.0015)], M["lip"], 40)
        p.knob(mx, z, [(r, 0.0), (r, -0.014), (r * 0.88, -0.0165)], M["black"], 48, 24, 0.0008)
        p.box(mx - 0.0009, mx + 0.0009, -0.0170, -0.015, z, z + r * 0.8, M["print"], 0.0002, 0.0004)
    for j in range(9):
        p.box(mx - side * 0.33, mx + side * 0.33, -0.0004, 0.004, h * 0.13 + j * 0.0115, h * 0.13 + j * 0.0115 + 0.005, M["hole"], 0.0003, 0.002)
    p.text("35MM", 0.0095, mx, h * 0.475, -0.0006, M["ink"], spacing=1.1)
    t = np.linspace(0, math.pi, 25)
    p.tube(np.stack([-np.cos(t) * w * 0.30, np.full(25, d * 0.30), h - 0.006 + 0.040 * np.sin(t) ** 0.45], 1), 0.0062, M["black"])
    for a, long in ((-0.62, 0.50), (0.48, 0.56)):
        foot = np.array((0.02 * np.sign(a), d * 0.62, h * 0.93)); way = np.array((math.sin(a), 0.12, math.cos(a)))
        for i, r in enumerate((0.0030, 0.0024, 0.0018, 0.0013)):
            p.tube([foot + way * long * (i / 4 - 0.01), foot + way * long * (i + 1) / 4], r, M["chrome"], 10)
        p.knob(*(foot + way * long)[[0, 2]], [(0.0001, foot[1] + way[1] * long + 0.004), (0.0036, foot[1] + way[1] * long + 0.002), (0.0036, foot[1] + way[1] * long - 0.002), (0.0001, foot[1] + way[1] * long - 0.004)], M["black"], 14)
    return hole


def monitor(p, M, w, h, d, colour=None):
    """A studio monitor in painted steel: carrying handles, a row of trim knobs and lit buttons under the tube, a tally lamp on top."""
    chin = h * 0.215
    p.cabinet(w, h, 0.0, 0.006, d, M["steelblue"], 0.0028, 0.007)
    p.box(-w / 2 + 0.002, w / 2 - 0.002, d - 0.004, d, 0.002, h - 0.002, M["steelblue"], 0.002)
    hole = front(p, w - 0.012, h - chin - 0.006, chin, (0, chin + (h - chin) / 2 - 0.002, w - 0.066, h - chin - 0.056), 0.006, 0.018, M["frame"], M["lip"], edge=0.003, face=0.0015, sink=0.022, depth=0.028, bow=(0.9, 1.5), swell=0.004, plain=0.55)
    p.box(-w / 2 + 0.0065, w / 2 - 0.0065, 0.0005, 0.028, 0.0065, chin - 0.001, M["panelgrey"], 0.001, 0.002)
    mark = len(p.v)
    for i in range(5):
        x = -w * 0.385 + i * w * 0.098
        p.knob(x, chin * 0.42, [(0.0088, -0.005), (0.0088, -0.019), (0.0078, -0.0205)], M["black"], 40, 20, 0.0007)
        p.box(x - 0.0007, x + 0.0007, -0.0209, -0.019, chin * 0.42, chin * 0.42 + 0.008, M["print"], 0.0001, 0.0003)
        p.box(x - 0.009, x + 0.009, -0.0058, -0.005, chin * 0.74, chin * 0.74 + 0.0022, M["ink"], 0.0001, 0.0003)
    for i in range(6):
        x = w * 0.105 + i * w * 0.056
        p.box(x, x + w * 0.044, -0.0095, -0.004, chin * 0.26, chin * 0.52, M["amber" if i == 1 else "green" if i == 4 else "button"], 0.0008, 0.0015)
        p.box(x + 0.002, x + w * 0.036, -0.0058, -0.005, chin * 0.66, chin * 0.66 + 0.0018, M["ink"], 0.0001, 0.0003)
    p.text("35MM", 0.0115, w * 0.385, chin * 0.84, -0.0058, M["ink"], spacing=1.1)
    for i in range(mark, len(p.v)):
        p.v[i] = p.v[i] + (0, 0.006, 0)
    p.box(-0.022, 0.022, 0.004, 0.030, h - 0.001, h + 0.012, M["tally"], 0.002, 0.003)
    for s in () if colour == "no handles" else (-1, 1):
        t = np.linspace(0, 1, 21); reach = np.minimum(1, np.minimum(t, 1 - t) * 9) ** 0.5
        p.tube(np.stack([np.full(21, s * (w / 2 - 0.004)) + s * 0.030 * reach, np.full(21, 0.045), h * 0.30 + h * 0.42 * t], 1), 0.0048, M["chrome"])
    return hole


KINDS = {"sort": sort, "solv": solv, "tre": tre, "liten": liten, "monitor": monitor}


def materials(atlas, textures):
    dark = dict(top=0.8, moss=0.30, dirt=0.45)
    return {
        "tube": picture(atlas), "black": plastic("black", (0.017, 0.017, 0.018), 0.40, **dark), "panel": plastic("panel", (0.008, 0.008, 0.009), 0.24, 0.3, **dark),
        "silver": plastic("silver", (0.235, 0.24, 0.245), 0.36, 0.5, 0.35, **dark), "darkgrey": plastic("darkgrey", (0.045, 0.046, 0.048), 0.46, **dark),
        "cream": plastic("cream", (0.52, 0.44, 0.30), 0.38, 0.5, **dark), "orange": plastic("orange", (0.42, 0.080, 0.018), 0.33, 0.4, **dark), "green tv": plastic("green tv", (0.055, 0.12, 0.085), 0.35, 0.4, **dark),
        "steelblue": plastic("steelblue", (0.135, 0.155, 0.165), 0.44, 0.7, **dark), "panelgrey": plastic("panelgrey", (0.10, 0.11, 0.115), 0.46, 0.7, **dark),
        "frame": plastic("frame", (0.012, 0.012, 0.013), 0.45, 0.8, **dark), "lip": plastic("lip", (0.008, 0.008, 0.008), 0.50, top=0.4, moss=0.1, dirt=0.2),
        "steel": plastic("steel", (0.42, 0.41, 0.39), 0.34, 0.3, 1.0, **dark), "chrome": plastic("chrome", (0.60, 0.60, 0.60), 0.17, 0.1, 1.0, top=0.35, moss=0.05, dirt=0.35),
        "wood": picture_wood("wood", f"{textures}/teak_veneer", 1.0, (0.62, 0.47, 0.38), (0.16, 0.42), top=0.55, moss=0.35, dirt=0.35),
        "hole": Shader("hole", Base_Color=(0.003, 0.003, 0.003), Roughness=0.9), "button": plastic("button", (0.045, 0.045, 0.047), 0.35, 0.4, top=0.3, moss=0.1, dirt=0.3),
        "print": Shader("print", Base_Color=(0.55, 0.55, 0.52), Roughness=0.5), "ink": Shader("ink", Base_Color=(0.02, 0.02, 0.02), Roughness=0.5),
        "red": lamp("red", (1.0, 0.03, 0.01), 8), "green": lamp("green", (0.03, 1.0, 0.16), 2.6), "amber": lamp("amber", (1.0, 0.30, 0.02), 2.0), "tally": lamp("tally", (1.0, 0.012, 0.004), 2.6),
    }


def build(name, kind, size, tile, M, gain=1.0, colour=None):
    """One set under an empty of its own. Returns the empty, the body and the tube."""
    root = bpy.data.objects.new(name, None); root.empty_display_size = 0.1; bpy.context.scene.collection.objects.link(root)
    p = Parts(); w, h, d = size
    hole = KINDS[kind](p, M, w, h, d, **({"colour": colour} if colour else {}))
    return root, p.object(name + " body", root), tube(name + " tube", hole, M["tube"], tile, root, gain)
