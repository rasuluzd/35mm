# What stands round the television sets: a plank table on trestles, a director's chair, film cans, a reel, a slate, tapes, cables.
import math

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from studio import Shader
from tv import Parts, outline, plastic, texture, weather

rng = np.random.default_rng(35)


def empty(name, at=(0, 0, 0), turn=(0, 0, 0), parent=None):
    ob = bpy.data.objects.new(name, None); ob.empty_display_size = 0.05; ob.location = at; ob.rotation_euler = [math.radians(a) for a in turn]; ob.parent = parent
    bpy.context.scene.collection.objects.link(ob)
    return ob


def mesh(name, verts, faces, mat, uv=None, parent=None, sharp=40, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(verts, float).tolist(), [], [tuple(map(int, f)) for f in faces])
    if smooth:
        me.polygons.foreach_set("use_smooth", np.ones(len(faces), bool))
    if uv is not None:
        me.uv_layers.new(name="UVMap").data.foreach_set("uv", np.asarray(uv, np.float32)[np.concatenate([np.asarray(f) for f in faces]).astype(int)].reshape(-1))
    me.update(); me.set_sharp_from_angle(angle=math.radians(sharp)); me.materials.append(mat.mat if isinstance(mat, Shader) else mat)
    ob = bpy.data.objects.new(name, me); ob.parent = parent; bpy.context.scene.collection.objects.link(ob)
    return ob


def decal(name, path, w, h, parent, at, turn=(0, 0, 0), tint=None, rough=0.6, bend=0.0, worn=0.0):
    """A printed label or a mark. It faces -Y before it is turned; `tint` prints it in one colour through its alpha."""
    n = 9
    u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, n))
    p = np.stack([(u - 0.5) * w, bend * ((u - 0.5) * 2) ** 2, (v - 0.5) * h], -1).reshape(-1, 3)
    g = np.arange(n * n).reshape(n, n); q = np.stack([g[:-1, :-1], g[:-1, 1:], g[1:, 1:], g[1:, :-1]], -1).reshape(-1, 4)
    m = Shader(name, Roughness=rough)
    tex = m.nt.nodes.new("ShaderNodeTexImage"); tex.image, tex.extension = bpy.data.images.load(path, check_existing=True), "CLIP"
    alpha = tex.outputs[1]
    if worn:
        alpha = m.math("MULTIPLY", alpha, m.ramp(m.noise(60, 7, 0.75), worn - 0.12, worn + 0.10))
    m.set(Base_Color=tint or tex.outputs[0], Alpha=alpha)
    ob = mesh(name, p, q, m, np.stack([u, v], -1).reshape(-1, 2), parent); ob.location = at; ob.rotation_euler = [math.radians(a) for a in turn]; ob.visible_shadow = False
    return ob


# ------------------------------------------------------------------------------------------------- the table
COLS = np.array([25, 70, 117, 164, 210, 256, 302, 350, 396]) / 416  # where the planks lie in the photographed planks


def planks(ph, tint=(1.35, 1.0, 0.74), damp=1.0):
    m = Shader("planks", IOR=1.5)
    uv = m("UVMap", uv_map="UVMap")
    col, bump, ru = (texture(m, f"{ph}/weathered_planks", k, uv, box=False) for k in ("diff", "nor_gl", "rough"))
    warm = m("MixRGB", 1.0, col, (*tint, 1), blend_type="MULTIPLY")
    colour, gloss = weather(m, warm, m.ramp(ru, 0.2, 0.95, 0.16 * damp, 0.62 * damp), top=0.10, moss=0.30, dirt=0.25)
    m.set(Base_Color=colour, Roughness=gloss, Normal=m("NormalMap", 0.9, bump), Coat_Weight=0.30, Coat_Roughness=0.22)  # dew on old varnish
    return m


def plank(name, long, wide, thick, col, mat, parent, at=(0, 0, 0), turn=(0, 0, 0), off=0.0, warp=0.004, r=0.004, n=48):
    """Along X, its top at z = 0. The edges are knocked about, as they are after years of use."""
    ring = outline(wide, thick, r, 0, -thick / 2)
    k, xs = len(ring), np.linspace(-long / 2, long / 2, n)
    seed = rng.random(3) * 60
    knocks = sum(a * np.sin(xs[:, None] * f + ring[None, :, 0] * 45 * i + seed[i % 3]) for i, (a, f) in enumerate(((0.0007, 23), (0.0006, 47), (0.0005, 91))))
    y = ring[None, :, 0] * (1 + knocks / wide * 2); z = ring[None, :, 1] + warp * np.sin(xs[:, None] / long * math.pi * 1.7 + seed[0]) + knocks * 0.7
    p = np.stack([np.repeat(xs[:, None], k, 1), np.broadcast_to(y, (n, k)), np.broadcast_to(z, (n, k))], -1).reshape(-1, 3)
    g = np.arange(n * k).reshape(n, k); r2 = np.roll(g, -1, 1)
    q = [tuple(f) for f in np.stack([g[:-1], r2[:-1], r2[1:], g[1:]], -1).reshape(-1, 4)] + [tuple(g[0][::-1]), tuple(g[-1])]
    c0, c1 = COLS[col % 8] + 0.006, COLS[col % 8 + 1] - 0.006
    down = np.clip(-(p[:, 2] - p.reshape(n, k, 3)[..., 2].max(1).repeat(k)) / thick, 0, 1)  # the sides carry the grain on, so it does not smear down them
    u = np.clip(p[:, 1] / wide, -0.5, 0.5) * 0.72 + np.sign(p[:, 1]) * down * 0.14
    uv = np.stack([c0 + (u + 0.5) * (c1 - c0), (p[:, 0] + off) / 1.4], 1)
    ob = mesh(name, p, q, mat, uv, parent, 50); ob.location = at; ob.rotation_euler = [math.radians(a) for a in turn]
    return ob


def table(ph, long=2.5, wide=0.84, high=0.77):
    root, m = empty("table"), planks(ph)
    each = wide / 5
    for i in range(5):
        plank(f"top {i}", long + rng.uniform(-0.03, 0.03), each - 0.006, 0.040, i * 3 + 1, m, root, (rng.uniform(-0.012, 0.012), (i - 2) * each, high + rng.uniform(-0.0012, 0.0012)), (rng.uniform(-0.25, 0.25), 0, 0), off=i * 0.37)
    for s in (-1, 1):
        x = s * long * 0.355
        plank("beam", wide * 0.96, 0.070, 0.085, 2, m, root, (x, 0, high - 0.041), (0, 0, 90), 0.2, 0.001)
        for a in (-1, 1):
            for b in (-1, 1):
                foot, head = Vector((x + b * 0.17, a * (wide * 0.36 + 0.06), 0)), Vector((x + b * 0.025, a * wide * 0.36, high - 0.07))
                leg = plank("leg", (head - foot).length, 0.065, 0.036, 5 + a, m, root, (0, 0, 0), off=0.5 * b, warp=0.001)
                leg.rotation_euler = (head - foot).to_track_quat("X", "Z").to_euler(); leg.location = (head + foot) / 2
        plank("brace", wide * 0.80, 0.060, 0.022, 4, m, root, (x + 0.09, 0, 0.27), (0, 0, 90), 0.1, 0.001)
    return root


# ------------------------------------------------------------------------------------------------- the chair
def canvas(name, colour):
    m = Shader(name, Roughness=0.85, Sheen_Weight=0.05)
    weave = m.math("MULTIPLY", m("TexWave", Vector=m.at(), Scale=520, bands_direction="X", out=1), m("TexWave", Vector=m.at(), Scale=520, bands_direction="Z", out=1))
    m.set(Base_Color=m.mix(m.ramp(m.noise(9, 7, 0.65), 0.35, 0.72), colour, [c * 0.55 for c in colour]))
    m.bump(weave, 0.25, 0.0004).bump(m.noise(16, 4), 0.5, 0.004)
    return m


def chair(tex, wood, cloth):
    root = empty("chair"); p = Parts(); w, d = 0.56, 0.42
    bar = lambda a, b, r=0.0125: p.tube([a, (np.array(a) + b) / 2, b], r, wood, 16)
    for s in (-1, 1):
        x = s * w / 2
        p.box(x - 0.018, x + 0.018, -d / 2 - 0.03, d / 2 + 0.03, 0.0, 0.032, wood, 0.004)
        p.box(x - 0.018, x + 0.018, -d / 2 - 0.02, d / 2 + 0.02, 0.42, 0.45, wood, 0.004)
        p.box(x - 0.028, x + 0.028, -d / 2 - 0.045, d / 2 + 0.035, 0.655, 0.677, wood, 0.007)
        for y in (-d / 2 + 0.01, d / 2 - 0.01):
            bar((x, y, 0.43), (x, y, 0.665), 0.0135)
        bar((x, -d / 2 + 0.01, 0.66), (x * 1.01, -d / 2 - 0.035, 0.955), 0.0125)
    for y in (-d / 2 + 0.05, d / 2 - 0.05):
        for s in (-1, 1):
            a, b = np.array((-s * (w / 2 - 0.01), y + s * 0.012, 0.022)), np.array((s * (w / 2 - 0.01), y + s * 0.012, 0.43))
            bar(a, b, 0.0115)
    p.object("chair frame", root)
    n = 28; u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n)); g = np.arange(n * n).reshape(n, n)
    q = np.stack([g[:-1, :-1], g[:-1, 1:], g[1:, 1:], g[1:, :-1]], -1).reshape(-1, 4)
    seat = np.stack([u * w / 2, v * d / 2, 0.452 - 0.030 * (1 - u ** 2) * (1 - 0.35 * v ** 2)], -1).reshape(-1, 3)
    back = np.stack([u * (w / 2 + 0.004), -d / 2 - 0.029 - 0.030 * (1 - u ** 2) - 0.007 * v + 0.0, 0.845 + v * 0.092 + 0.006 * (1 - u ** 2) * v], -1).reshape(-1, 3)
    for name, pts in (("seat", seat), ("back", back)):
        ob = mesh("chair " + name, pts, q, cloth, None, root); ob.modifiers.new("thick", "SOLIDIFY").thickness = 0.0022
    # The mark is printed on the outside of the back, which is what the camera passes.
    m = decal("chair mark", f"{tex}/mark.png", 0.345, 0.148, root, (0, 0, 0), (0, 0, 0), (0.62, 0.62, 0.58), 0.8, worn=0.30)
    for q in m.data.vertices:  # laid on the cloth, so it follows its sag
        a, b = q.co.x / (w / 2 + 0.004), q.co.z / 0.092; q.co = (q.co.x, -d / 2 - 0.0325 - 0.030 * (1 - a * a) - 0.007 * b, 0.845 + b * 0.092 + 0.006 * (1 - a * a) * b)
    return root


# ------------------------------------------------------------------------------------------------- film
def metal(name, base=(0.50, 0.50, 0.49), rough=0.34):
    m = Shader(name, Metallic=1.0)
    scratch = m.noise(1.0, 5, 0.7, vec=m.at(scale=(260, 6, 6))); blot = m.noise(14, 7, 0.65)
    m.set(Base_Color=m.mix(m.ramp(blot, 0.45, 0.75), base, (0.16, 0.12, 0.085)), Roughness=m.math("ADD", m.ramp(scratch, 0.35, 0.75, rough - 0.10, rough + 0.14), m.ramp(blot, 0.5, 0.8, 0, 0.3)), Anisotropic=0.3)
    m.bump(blot, 0.2, 0.0012)
    return m


def turned(name, profile, mat, parent=None, segs=128, at=(0, 0, 0), turn=(0, 0, 0)):
    """(radius, z) points turned round Z."""
    t = np.arange(segs) / segs * math.tau; prof = np.asarray(profile, float)
    p = np.stack([prof[:, :1] * np.cos(t), prof[:, :1] * np.sin(t), np.repeat(prof[:, 1:], segs, 1)], -1).reshape(-1, 3)
    g = np.arange(len(prof) * segs).reshape(len(prof), segs); r = np.roll(g, -1, 1)
    ob = mesh(name, p, np.stack([g[:-1], r[:-1], r[1:], g[1:]], -1).reshape(-1, 4), mat, None, parent, 35); ob.location = at; ob.rotation_euler = [math.radians(a) for a in turn]
    return ob


def can(name, tex, mat, r, at, turn, label=True, parent=None):
    h = 0.041
    root = empty(name, at, turn, parent)
    turned(name + " body", [(0, 0), (r - 0.004, 0), (r - 0.001, 0.002), (r - 0.001, 0.020), (r + 0.0012, 0.0205), (r + 0.0012, h - 0.004), (r - 0.0005, h - 0.001), (r - 0.006, h), (r - 0.012, h - 0.0022), (r * 0.62, h - 0.0022), (r * 0.60, h - 0.0012), (0, h - 0.0012)], mat, root)
    if label:
        decal(name + " label", f"{tex}/can.png", r * 1.02, r * 0.52, root, (0, -r * 0.02, h - 0.0006), (-90, 0, 0), None, 0.7)
    return root


def reel(name, mat, film, r=0.178, at=(0, 0, 0), turn=(0, 0, 0), full=0.72, parent=None):
    """Two flanges with openings round a core, and the film wound between them. It stands on its rim, facing -Y."""
    root = empty(name, at, turn, parent)
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions, cu.fill_mode, cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = "2D", "BOTH", 0.0008, 0.0006, 2, 24

    def ring(cx, cy, rad):
        sp = cu.splines.new("BEZIER"); sp.bezier_points.add(3); sp.use_cyclic_u = True
        for i, b in enumerate(sp.bezier_points):
            a = i * math.pi / 2; k = 0.5523 * rad
            b.co = (cx + rad * math.cos(a), cy + rad * math.sin(a), 0)
            b.handle_left = b.co + Vector((math.sin(a), -math.cos(a), 0)) * k; b.handle_right = b.co - Vector((math.sin(a), -math.cos(a), 0)) * k

    ring(0, 0, r); ring(0, 0, 0.012)
    for i in range(5):
        a = i / 5 * math.tau + 0.3; ring(0.60 * r * math.cos(a), 0.60 * r * math.sin(a), 0.255 * r)
    cu.materials.append(mat.mat)
    for y in (-0.0205, 0.0205):  # 35 mm film goes in between them
        ob = bpy.data.objects.new(name + " flange", cu); ob.location, ob.rotation_euler, ob.parent = (0, y, r), (math.pi / 2, 0, 0), root
        bpy.context.scene.collection.objects.link(ob)
    turned(name + " core", [(0.026, -0.0205), (0.026, 0.0205)], mat, root, 64, (0, 0, r), (90, 0, 0))
    turned(name + " film", [(0.026, -0.0172), (r * full, -0.0172), (r * full + 0.0002, -0.0165), (r * full + 0.0002, 0.0165), (r * full, 0.0172), (0.026, 0.0172)], film, root, 160, (0, 0, r), (90, 0, 0))
    return root


def wound(name="wound film"):
    m = Shader(name, Roughness=0.30, IOR=1.5)
    ring = m.math("SQRT", m("VectorMath", m.at(), m.at(), operation="DOT_PRODUCT", out=1))
    m.set(Base_Color=m.mix(m.ramp(m("TexNoise", W=m.math("MULTIPLY", ring, 900), noise_dimensions="1D", Scale=1.0), 0.3, 0.7), (0.010, 0.007, 0.005), (0.035, 0.022, 0.014)), Coat_Weight=0.4, Coat_Roughness=0.2)
    return m


def strip(name, tex, path, parent=None, wide=0.035, curl=0.10):
    """A length of exposed film along `path`: points of (x, y, z, and the way its width points: x, y, z)."""
    pts = np.asarray(path, float); t = np.linspace(0, len(pts) - 1, len(pts) * 22); i = np.clip(t.astype(int), 0, len(pts) - 2); f = (t - i)[:, None]
    g = lambda k: pts[np.clip(i + k, 0, len(pts) - 1)]
    c = 0.5 * (2 * g(0) + (g(1) - g(-1)) * f + (2 * g(-1) - 5 * g(0) + 4 * g(1) - g(2)) * f ** 2 + (3 * g(0) - g(-1) - 3 * g(1) + g(2)) * f ** 3)
    mid, across = c[:, :3], c[:, 3:6]
    way = np.gradient(mid, axis=0); way /= np.linalg.norm(way, axis=1, keepdims=True)
    across = across - way * (across * way).sum(1, keepdims=True); across /= np.linalg.norm(across, axis=1, keepdims=True); over = np.cross(across, way)
    n = 7; u = np.linspace(-1, 1, n); long = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(mid, axis=0), axis=1))])
    p = mid[:, None] + across[:, None] * u[None, :, None] * wide / 2 + over[:, None] * (u[None, :, None] ** 2 - 0.5) * wide * curl
    uv = np.stack([np.broadcast_to((u + 1) / 2, (len(mid), n)), np.broadcast_to(long[:, None] / (0.019 * 12), (len(mid), n))], -1).reshape(-1, 2)
    a = np.arange(len(mid) * n).reshape(-1, n); q = np.stack([a[:-1, :-1], a[:-1, 1:], a[1:, 1:], a[1:, :-1]], -1).reshape(-1, 4)
    m = Shader(name, Roughness=0.18, IOR=1.5, Coat_Weight=0.5, Coat_Roughness=0.06)
    im = m.nt.nodes.new("ShaderNodeTexImage"); im.image = bpy.data.images.load(f"{tex}/strip.png", check_existing=True)
    m.set(Base_Color=m("HueSaturation", Color=im.outputs[0], Saturation=.62, Value=.42), Alpha=im.outputs[1], Transmission_Weight=0.35)  # a print is dark until light goes through it
    return mesh(name, p.reshape(-1, 3), q, m, uv, parent, 180)


def slate(tex, wood, parent=None, at=(0, 0, 0), turn=(0, 0, 0), open_=17):
    root = empty("slate", at, turn, parent); w, h = 0.285, 0.222
    m = Shader("stripes", Roughness=0.42); xz = m("SeparateXYZ", m.at()).node
    m.set(Base_Color=m.mix(m.math("GREATER_THAN", m.math("FRACT", m.math("MULTIPLY", m.math("ADD", xz.outputs[0], m.math("MULTIPLY", xz.outputs[2], 0.9)), 14.0)), 0.5), (0.62, 0.62, 0.58), (0.015, 0.015, 0.016)))
    p = Parts(); p.box(-w / 2, w / 2, 0.0, 0.007, 0, h, wood, 0.0012, 0.004); p.object("slate board", root)
    decal("slate face", f"{tex}/slate.png", w - 0.006, h - 0.006, root, (0, -0.0004, h / 2), rough=0.55)
    for i, a in enumerate((0, open_)):
        q = Parts(); q.box(0, w, -0.004, 0.009, 0, 0.032, m, 0.0012, 0.002); ob = q.object("slate stick", root); ob.location = (-w / 2, 0, h + 0.001 + i * 0.0335); ob.rotation_euler = (0, -math.radians(a), 0)
    q = Parts(); q.knob(-w / 2 + 0.012, h + 0.030, [(0.007, 0.0), (0.007, -0.0065), (0.005, -0.0075)], metal("hinge"), 28); q.object("slate hinge", root)
    return root


def tapes(tex, shell, n=6, at=(0, 0, 0), turn=(0, 0, 0), parent=None):
    """Tapes in a pile, their hand-written spines towards the camera."""
    root = empty("tapes", at, turn, parent)
    m = Shader("spines", Roughness=0.65); im = m.nt.nodes.new("ShaderNodeTexImage"); im.image = bpy.data.images.load(f"{tex}/spines.png", check_existing=True); m.set(Base_Color=im.outputs[0])
    for i in range(n):
        e = empty(f"tape {i}", (rng.uniform(-0.006, 0.006), rng.uniform(-0.005, 0.005), i * 0.0256), (0, 0, rng.uniform(-5, 5)), root)
        p = Parts(); p.box(-0.0935, 0.0935, -0.052, 0.052, 0.0, 0.0250, shell, 0.0012, 0.0012); p.object(f"tape body {i}", e)
        k = (i * 3 + 1) % 8
        mesh(f"tape spine {i}", [(-0.073, -0.0524, 0.0035), (0.073, -0.0524, 0.0035), (0.073, -0.0524, 0.0215), (-0.073, -0.0524, 0.0215)], [(0, 1, 2, 3)], m, [(0, 1 - (k + 1) / 8), (1, 1 - (k + 1) / 8), (1, 1 - k / 8), (0, 1 - k / 8)], e)
    return root


def remote(shell, buttons, red, at, turn, parent=None):
    root = empty("remote", at, turn, parent); p = Parts()
    lie = Matrix.Rotation(-math.pi / 2, 4, "X")
    p.box(-0.026, 0.026, -0.020, 0.0, -0.095, 0.095, shell, 0.004, 0.008)
    for j in range(8):
        for i in range(3):
            p.box(-0.0165 + i * 0.0125, -0.0165 + i * 0.0125 + 0.0085, -0.0218, -0.018, 0.064 - j * 0.0165, 0.064 - j * 0.0165 + 0.0075, red if (i, j) == (0, 0) else buttons, 0.0008, 0.0022)
    p.object("remote body", root, turn=lie)
    return root


def mug(enamel, coffee, at, turn=(0, 0, 0), parent=None):
    root = empty("mug", at, turn, parent); r, h = 0.042, 0.082
    turned("mug body", [(0, 0.0012), (r - 0.006, 0.0012), (r - 0.002, 0.003), (r, 0.008), (r, h - 0.003), (r + 0.0014, h - 0.001), (r + 0.0012, h + 0.0008), (r - 0.0008, h + 0.0006), (r - 0.0016, h - 0.003), (r - 0.0016, 0.004), (0, 0.004)], enamel, root, 96)
    turned("coffee", [(r - 0.0015, h - 0.020), (0, h - 0.020)][::-1], coffee, root, 64)
    a = np.linspace(-1.15, 1.15, 21); p = Parts(); p.tube(np.stack([r - 0.012 + 0.036 * np.cos(a) ** 0.7, np.zeros(21), h * 0.52 + 0.028 * np.sin(a) / math.sin(1.15)], 1), 0.0042, enamel, 12); p.object("mug handle", root)
    return root


def enamel():
    m = Shader("enamel", Roughness=0.16, Coat_Weight=0.6, Coat_Roughness=0.05)
    z = m("SeparateXYZ", m.at(), out=2); chip = m.ramp(m.noise(34, 5, 0.7), 0.66, 0.70)
    m.set(Base_Color=m.mix(chip, m.mix(m.math("GREATER_THAN", z, 0.0785), (0.62, 0.61, 0.56), (0.012, 0.035, 0.10)), (0.020, 0.013, 0.010)))
    return m


def smooth_path(pts, step=0.03):
    """A curve through the points, evenly walked."""
    pts = np.asarray(pts, float); t = np.linspace(0, len(pts) - 1, len(pts) * 24); i = np.clip(t.astype(int), 0, len(pts) - 2); f = (t - i)[:, None]
    g = lambda k: pts[np.clip(i + k, 0, len(pts) - 1)]
    c = 0.5 * (2 * g(0) + (g(1) - g(-1)) * f + (2 * g(-1) - 5 * g(0) + 4 * g(1) - g(2)) * f ** 2 + (3 * g(0) - g(-1) - 3 * g(1) + g(2)) * f ** 3)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]); s = np.arange(0, d[-1], step)
    return np.stack([np.interp(s, d, c[:, k]) for k in range(3)], 1)


def cable(name, pts, r, mat, ground=None, segs=10, parent=None):
    """A lead through the points. With `ground` it lies on it wherever a point has z = None."""
    pts = [(x, y, (ground(x, y) + r * 0.7) if z is None else z) for x, y, z in pts]; c = smooth_path(pts)
    if ground:
        low = np.array([ground(x, y) for x, y in c[:, :2]]) + r * 0.6; c[:, 2] = np.maximum(c[:, 2], low)
    p = Parts(); p.tube(c, r, mat, segs)
    return p.object(name, parent, 180)
