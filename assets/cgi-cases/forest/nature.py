# The forest: ground, moss, needles, ferns, fallen wood and trees. The plants are photographed CC0 models from Poly Haven; where they
# grow, how the ground lies and what lies on it is made here. Metres; the set stands round the origin and the camera comes from -Y.
import glob
import math
import os

import bpy
import numpy as np
from studio import Shader, layers, surface
from tv import texture

rng = np.random.default_rng(5219)
# Where the trees, stones and plants stand: found by chance once and kept, so the light between the trunks stays where it was good.
PLAN = os.path.join(os.path.dirname(os.path.abspath(__file__)), "layout.npz"); PLAN = {k: v for k, v in np.load(PLAN).items() if not k.startswith(("moss", "needles"))} if os.path.exists(PLAN) else {}  # moss and needles follow the ground


def soft(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


PADS = []  # what the ground has settled round: x, y, z of the front's middle, width, depth, turn, the underside's upright
WATER = -0.062  # level of the puddle in front of the table


def hollow(x, y):
    """The puddle's bed: an uneven dip in the lane the camera follows."""
    a, b = (x - 0.10 - 0.17 * np.sin(y * 1.7 + 1.1)) / 0.98, (y + 2.60) / 1.28
    r = np.sqrt(a * a + b * b) * (1 + 0.27 * layers(x, y, 1.15, 3, 0.5, 71))
    return 1 - soft(r, 0.45, 1.25)


def ground(x, y):
    """Height of the forest floor. Nearly level where the table stands, rising slowly into the trees behind it."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    h = 0.17 * layers(x, y, 0.21, 3, 0.5, 5) + 0.050 * layers(x, y, 0.9, 3, 0.5, 9) + 0.014 * layers(x, y, 3.7, 3, 0.55, 13)
    away = soft(np.maximum(np.abs(x) / 2.9, np.abs(y - 0.1) / 1.9), 0.62, 1.5)
    lane = 1 - 0.65 * np.exp(-(x / 1.1) ** 2) * soft(-y, 0.6, 1.6)
    out = -0.125 * hollow(x, y) + h * (0.10 + 0.90 * away) * lane + 0.085 * np.maximum(0, y - 3.2) ** 1.08 + 0.03 * np.maximum(0, np.abs(x) - 3.5) ** 1.2
    for pad in PADS:  # under a heavy thing the floor gives way and takes its shape
        x0, y0, z0, w, d, turn, (nx, ny, nz) = pad; c, s = math.cos(turn), math.sin(turn)
        u, v = (x - x0) * c + (y - y0) * s, -(x - x0) * s + (y - y0) * c
        off = np.hypot(np.maximum(0, np.abs(u) - w / 2), np.maximum(0, np.abs(v - d / 2) - d / 2)); k = 1 - soft(off, 0.0, 0.20)
        out = out * (1 - k) + (z0 - (nx * (x - x0) + ny * (y - y0)) / nz + 0.012) * k
    return float(out) if np.ndim(out) == 0 else out


def mossy(x, y):
    """Where moss has taken over from the brown needles, 0 to 1."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    a, b = (x - 0.10 - 0.17 * np.sin(y * 1.7 + 1.1)) / 0.98, (y + 2.60) / 1.28; bank = np.exp(-((np.sqrt(a * a + b * b) - 1.35) / 0.42) ** 2)
    front = soft(-y, 3.35, 3.95) * np.exp(-(x / 2.3) ** 2)  # the upright picture looks down at the floor on the near side of the puddle
    return soft(layers(x, y, 0.42, 4, 0.55, 31) + 0.10 + 0.30 * bank + 0.36 * front, -0.30, 0.28)


def terrain(ph):
    near, far, n = 7.5, 48, 900
    t = np.linspace(-1, 1, n); s = near * t + (far - near) * np.sign(t) * np.abs(t) ** 6
    x, y = np.meshgrid(s, s + 1.5)
    m = Shader("forest floor", IOR=1.45, Specular_IOR_Level=0.28)
    where = m.at(space="Object"); mask = m.attr("moss")
    layer = {}
    for name, folder, size, turn in (("needles", "forrest_ground_03", 1.7, 0.4), ("moss", "forrest_ground_01", 2.1, 1.1)):
        v = m.at(scale=(1 / size,) * 3, turn=(0, 0, turn))
        layer[name] = {k: texture(m, f"{ph}/{folder}", k, v, box=False) for k in ("diff", "nor_gl", "rough", "disp")}
    edge = m.ramp(m.math("ADD", mask, m.math("MULTIPLY", m.math("SUBTRACT", layer["moss"]["disp"], layer["needles"]["disp"]), 0.7)), 0.38, 0.62)
    dark = m("MixRGB", 1.0, layer["needles"]["diff"], (0.215, 0.186, 0.158, 1), blend_type="MULTIPLY"); green = m("MixRGB", 1.0, layer["moss"]["diff"], (0.40, 0.46, 0.24, 1), blend_type="MULTIPLY")
    blot = m.ramp(m.noise(0.9, 6, 0.6, vec=where), 0.3, 0.75, 0.55, 1.15)
    m.set(Base_Color=m("MixRGB", 1.0, m.mix(edge, dark, green), m("CombineXYZ", blot, blot, blot), blend_type="MULTIPLY"),
          Roughness=m.math("MULTIPLY", m("Mix", edge, layer["needles"]["rough"], layer["moss"]["rough"]), 0.74), Normal=m("NormalMap", 1.0, m.mix(edge, layer["needles"]["nor_gl"], layer["moss"]["nor_gl"])))
    # Round the puddle the floor is soaked: darker and shining.
    z = ground(x, y); wet = 1 - soft(z - WATER + 0.012 * layers(x, y, 5.0, 2, 0.5, 77), 0.004, 0.060); wet = wet * soft(-np.abs(y + 2.6), -2.6, -1.9)
    k = m.attr("wet"); b = m.bsdf; base, rough = b.inputs["Base Color"].links[0].from_socket, b.inputs["Roughness"].links[0].from_socket
    m.set(Base_Color=m("MixRGB", k, base, (0.30, 0.29, 0.28, 1), blend_type="MULTIPLY"), Roughness=m.math("MULTIPLY", rough, m.math("SUBTRACT", 1.0, m.math("MULTIPLY", k, 0.72))))
    w = Shader("puddle", Base_Color=(0.16, 0.15, 0.10), Roughness=0.0, IOR=1.52, Transmission_Weight=1.0)  # mirrors a little more than water does, over a black bed
    ripple = w.noise(2.6, 1, 0.4, vec=w.at(space="Object")); w.bump(ripple, 0.05, 0.003)
    n = 80; u, v = np.meshgrid(np.linspace(-1.75, 1.95, n), np.linspace(-4.45, -0.85, n)); surface("puddle", np.stack([u, v, np.full_like(u, WATER)], -1), w, closed=False, uv=False)
    return surface("ground", np.stack([x, y, z], -1), m, closed=False, uv=False, moss=mossy(x, y) * (1 - wet), wet=wet)


# ------------------------------------------------------------------------------------------------- models
def fetch(ph, asset, keep, link=False):
    """Objects of a downloaded model whose names pass keep(name), at the origin and out of sight."""
    path = glob.glob(f"{ph}/{asset}/*.blend")[0]
    with bpy.data.libraries.load(path, link=link) as (src, dst):
        dst.objects = sorted(n for n in src.objects if keep(n))
    out = [o for o in dst.objects if o]
    if not link:
        for o in out:
            o.parent = None; o.location = (0, 0, 0); o.rotation_euler = (0, 0, 0)
    return out


def store(name, objects):
    """A collection the scatterers pick from; the numbers keep its order."""
    c = bpy.data.collections.new(name)
    for i, o in enumerate(objects):
        k = o if o.library is None else bpy.data.objects.new(f"{name} {i:03d}", o.data)
        k.name = f"{name} {i:03d}"; c.objects.link(k)
    return c


def arrays(ob):
    me = ob.data
    v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", v)
    loop = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", loop)
    start = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get("loop_start", start)
    uv = np.empty(len(me.loops) * 2, np.float32)
    if me.uv_layers:
        me.uv_layers[0].data.foreach_get("uv", uv)
    return v.reshape(-1, 3), loop, start, uv.reshape(-1, 2)


def turns(yaw, lean, way):
    """Turned `yaw` about the upright and then leaned `lean` towards `way`, [n, 3, 3]."""
    cy, sy, cl, sl, cw, sw = np.cos(yaw), np.sin(yaw), np.cos(lean), np.sin(lean), np.cos(way), np.sin(way); o, i = np.zeros_like(cy), np.ones_like(cy)
    z = np.stack([cy, -sy, o, sy, cy, o, o, o, i], -1).reshape(-1, 3, 3)
    ax, ay = -sw, cw
    k = np.stack([o, o, ay, o, o, -ax, -ay, ax, o], -1).reshape(-1, 3, 3)
    e = np.eye(3)[None]
    return (e + sl[:, None, None] * k + (1 - cl)[:, None, None] * (k @ k)) @ z


def merge(name, sources, pick, at, turn, size):
    """Many small plants as one mesh: far lighter for the renderer than an instance each."""
    V, L, P, U, T, nv, nl = [], [], [], [], [], 0, 0
    parts = [arrays(o) for o in sources]
    for s, (v, loop, start, uv) in enumerate(parts):
        k = np.flatnonzero(pick == s)
        if not len(k):
            continue
        w = np.einsum("nij,vj->nvi", turn[k], v) * size[k, None, None] + at[k, None]
        V.append(w.reshape(-1, 3)); shift = np.arange(len(k))[:, None]
        L.append((loop[None] + shift * len(v) + nv).reshape(-1)); P.append((start[None] + shift * len(loop) + nl).reshape(-1)); U.append(np.tile(uv, (len(k), 1))); T.append(np.repeat(rng.random(len(k)), len(v)))
        nv += len(k) * len(v); nl += len(k) * len(loop)
    V, L, P, U, T = map(np.concatenate, (V, L, P, U, T))
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(V)); me.vertices.foreach_set("co", V.astype(np.float32).reshape(-1)); me.loops.add(len(L)); me.loops.foreach_set("vertex_index", L.astype(np.int32))
    me.polygons.add(len(P)); me.polygons.foreach_set("loop_start", P.astype(np.int32)); me.polygons.foreach_set("use_smooth", np.ones(len(P), bool))
    me.uv_layers.new(name="UVMap").data.foreach_set("uv", U.astype(np.float32).reshape(-1)); me.attributes.new("tone", "FLOAT", "POINT").data.foreach_set("value", T.astype(np.float32))
    me.update(calc_edges=True)
    for mat in sources[0].data.materials:
        me.materials.append(mat)
    return bpy.data.objects.new(name, me)


def moss_cushion(name, strands, wide=0.17, n=2600):
    """A cushion of moss: strands leaning out from its middle, standing on a low dome."""
    r = wide * np.sqrt(rng.random(n)) * (0.80 + 0.20 * rng.random(n)); a = rng.random(n) * math.tau; k = r / wide
    lump = 0.030 * (1 - k ** 2) + 0.010 * np.sin(a * 3 + rng.random() * 6) * k * (1 - k)
    at = np.stack([r * np.cos(a), r * np.sin(a), lump - 0.006], 1)
    return merge(name, strands, rng.integers(0, len(strands), n), at, turns(rng.random(n) * math.tau, 0.10 + 0.75 * k ** 2 + 0.2 * rng.random(n), a), rng.uniform(0.85, 1.55, n) * (1 - 0.3 * k))


def needle(name, mat):
    """Two dry pine needles held together at the root."""
    v, f = [], []
    for s in (-1, 1):
        t = np.linspace(0, 1, 4); b = len(v)
        for q in t:
            x, y, w = 0.052 * q, s * 0.0045 * q ** 1.4, 0.00055 * (1 - 0.5 * q)
            v += [(x, y - w, 0.0006 + 0.002 * q * (1 - q)), (x, y + w, 0.0006 + 0.002 * q * (1 - q))]
        f += [(b + 2 * i, b + 2 * i + 2, b + 2 * i + 3, b + 2 * i + 1) for i in range(3)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(mat.mat)
    return bpy.data.objects.new(name, me)


def litter(name, sources, wide, n, lift=0.012, size=(0.6, 1.25), lean=0.28):
    r = wide * np.sqrt(rng.random(n)); a = rng.random(n) * math.tau
    at = np.stack([r * np.cos(a), r * np.sin(a), rng.random(n) ** 2 * lift], 1)
    return merge(name, sources, rng.integers(0, len(sources), n), at, turns(rng.random(n) * math.tau, rng.random(n) ** 2 * lean, rng.random(n) * math.tau), rng.uniform(*size, n))


def dry_needles():
    m = Shader("dry needles", Roughness=0.55)
    t = m.attr("tone")
    m.set(Base_Color=m.mix(t, (0.046, 0.026, 0.014), (0.165, 0.098, 0.052)), Transmission_Weight=0.0)
    return m


def tilt(x, y, e=0.06):
    """The ground's slope as Euler turns about X and Y."""
    return np.arctan((ground(x, y + e) - ground(x, y - e)) / (2 * e)), -np.arctan((ground(x + e, y) - ground(x - e, y)) / (2 * e))


def scatter(name, collection, at, turn, size, pick, sway=0.0):
    """Instances of a collection's objects on points; `sway` lets a light wind move them, in radians."""
    me = bpy.data.meshes.new(name); me.vertices.add(len(at)); me.vertices.foreach_set("co", np.asarray(at, np.float32).reshape(-1))
    for key, kind, data in (("turn", "FLOAT_VECTOR", turn), ("size", "FLOAT", size), ("pick", "INT", pick), ("phase", "FLOAT", rng.random(len(at)) * 40)):
        me.attributes.new(key, kind, "POINT").data.foreach_set("vector" if kind == "FLOAT_VECTOR" else "value", np.asarray(data, np.int32 if kind == "INT" else np.float32).reshape(-1))
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    ng = bpy.data.node_groups.new(name, "GeometryNodeTree"); ng.is_modifier = True
    for way in ("INPUT", "OUTPUT"):
        ng.interface.new_socket("Geometry", in_out=way, socket_type="NodeSocketGeometry")
    new = ng.nodes.new; join = ng.links.new
    a, b, put, col = new("NodeGroupInput"), new("NodeGroupOutput"), new("GeometryNodeInstanceOnPoints"), new("GeometryNodeCollectionInfo")
    col.inputs["Collection"].default_value = collection; col.inputs["Separate Children"].default_value = True; col.inputs["Reset Children"].default_value = True

    def named(key, kind):
        n = new("GeometryNodeInputNamedAttribute"); n.data_type = kind; n.inputs["Name"].default_value = key
        return next(o for o in n.outputs if o.name == "Attribute" and o.enabled)

    put.inputs["Pick Instance"].default_value = True
    join(a.outputs[0], put.inputs["Points"]); join(col.outputs[0], put.inputs["Instance"]); join(named("pick", "INT"), put.inputs["Instance Index"]); join(named("size", "FLOAT"), put.inputs["Scale"])
    spin = named("turn", "FLOAT_VECTOR")
    if sway:
        clock, wave = new("GeometryNodeInputSceneTime"), new("ShaderNodeVectorMath"); wave.operation = "ADD"; both = new("ShaderNodeCombineXYZ")
        for k, speed in ((0, math.tau / 5), (1, math.tau / 2.5)):  # five seconds round, which is also how long the loop lasts
            m1, m2, m3 = (new("ShaderNodeMath") for _ in range(3)); m1.operation, m2.operation, m3.operation = "MULTIPLY_ADD", "SINE", "MULTIPLY"
            m1.inputs[1].default_value = speed; m3.inputs[1].default_value = sway * (1.0 if k else 0.7)
            join(clock.outputs["Seconds"], m1.inputs[0]); join(named("phase", "FLOAT"), m1.inputs[2]); join(m1.outputs[0], m2.inputs[0]); join(m2.outputs[0], m3.inputs[0]); join(m3.outputs[0], both.inputs[k])
        join(spin, wave.inputs[0]); join(both.outputs[0], wave.inputs[1]); spin = wave.outputs[0]
    join(spin, put.inputs["Rotation"]); join(put.outputs[0], b.inputs[0])
    ob.modifiers.new("scatter", "NODES").node_group = ng
    return ob


def grid(x0, x1, y0, y1, step):
    x, y = np.meshgrid(np.arange(x0, x1, step), np.arange(y0, y1, step)); x, y = x.ravel(), y.ravel()
    return x + rng.uniform(-0.5, 0.5, len(x)) * step, y + rng.uniform(-0.5, 0.5, len(y)) * step


def spread(n, x0, x1, y0, y1, apart, keep=lambda x, y: True, taken=()):
    """Places at least `apart` from each other."""
    out = list(taken); k = len(out)
    for _ in range(n * 40):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        if keep(x, y) and all((x - a) ** 2 + (y - b) ** 2 > apart ** 2 for a, b in out):
            out.append((x, y))
        if len(out) - k >= n:
            break
    return np.array(out[k:])


MOVED = {("branches", -1.506, -2.140): (-.06, -.14), ("ferns", 1.380, -.420): (.05, -.17), ("ferns", -.980, -.450): (-.03, -.02)}  # out of the way of the chair and of the leg of the table


def lay(name, col, xy, size, sway=0.0, sink=0.0, follow=1.0, pick=None, yaw=None, keep=None):
    dry_land = ground(xy[:, 0], xy[:, 1]) > WATER + 0.018; xy = xy[dry_land]; pick = None if pick is None else pick[dry_land]
    x, y = xy[:, 0], xy[:, 1]; n = len(x); a, b = tilt(x, y); yaw = rng.random(n) * math.tau if yaw is None else yaw
    if f"{name}|at" in PLAN:
        at, turn, own, which = (PLAN[f"{name}|{k}"] for k in ("at", "turn", "size", "pick")); at = at.copy()
        for (what, *spot), way in MOVED.items():
            if what == name: k = np.hypot(*(at[:, :2] - spot).T).argmin(); assert np.hypot(*(at[k, :2] - spot)) < .02; at[k, :2] += way
        x, y = at[:, 0], at[:, 1]; ok = ground(x, y) > WATER + 0.018
        if keep is not None: ok &= np.array([bool(keep(*q)) for q in at[:, :2]])
        return scatter(name, col, np.stack([x, y, ground(x, y) - sink], 1)[ok], turn[ok], own[ok], which[ok], sway)
    # The slope is given in the world's axes, so it is turned into the plant's own before the yaw is added.
    c, s = np.cos(yaw), np.sin(yaw)
    return scatter(name, col, np.stack([x, y, ground(x, y) - sink], 1), np.stack([(a * c + b * s) * follow, (b * c - a * s) * follow, yaw], 1), rng.uniform(*size, n), rng.integers(0, len(col.objects), n) if pick is None else pick, sway)


def aged_green(mats, lo=.65, hi=1.05, brown=.62, scale=1.0):
    """Growth is never one green: it is darker in the hollows, yellow where it is dry and brown where it has died."""
    for mat in mats:
        for n in [n for n in mat.node_tree.nodes if n.type == "TEX_IMAGE" and n.image and "diff" in n.image.name]:
            src = n.outputs[0]; ends = [l.to_socket for l in src.links]; k = Shader(mat.name, tree=mat.node_tree); f = k.math; at = k("NewGeometry", out="Position"); big, mid, small = k.noise(.75 * scale, 5, .62, vec=at), k.noise(2.9 * scale, 6, .66, vec=at), k.noise(17 * scale, 5, .7, vec=at)
            out = k("HueSaturation", Color=src, Hue=k.ramp(big, .32, .68, .468, .510), Saturation=k.ramp(mid, .30, .70, .98, .66), Value=f("MULTIPLY", k.ramp(mid, .28, .72, lo, hi), k.ramp(small, .30, .70, .72, 1.18)))
            dead = f("MULTIPLY", k.ramp(f("ADD", f("MULTIPLY", big, .55), f("MULTIPLY", mid, .45)), .50, .62), k.ramp(small, .32, .60)); grey = k("HueSaturation", Color=src, Hue=.430, Saturation=.62, Value=.80); new = k.mix(f("MULTIPLY", dead, brown), out, grey)
            for e in ends: k.nt.links.new(new, e)


def forest(ph, full=True, pines=True):
    """Everything that grows. `full` False leaves out the small things, for quick looks."""
    terrain(ph)
    shore = lambda x, y: not (abs(x - 0.12) < 1.42 and -4.25 < y < -0.75)  # nothing big lies in the puddle or hides what it mirrors
    clear = lambda x, y: not (abs(x) < 3.0 and -0.7 < y < 1.3) and not (abs(x - 0.2) < 1.30 and y < -0.5)
    if full:
        strands = fetch(ph, "moss_01", lambda n: n.startswith("moss_01_") and n.endswith("LOD0")); aged_green({m for o in strands for m in o.data.materials}, .84, 1.32, .55); cushions = store("moss", [moss_cushion(f"m{i}", strands) for i in range(6)])
        x, y = grid(-6.2, 6.2, -5.2, 6.0, 0.175); ok = rng.random(len(x)) < mossy(x, y) * 1.05
        lay("moss near", cushions, np.stack([x, y], 1)[ok], (0.75, 1.35))
        x, y = grid(-2.3, 2.5, -5.0, -3.3, 0.105); ok = rng.random(len(x)) < 0.80 * mossy(x, y) * soft(-y, 3.3, 3.8); lay("moss in front", cushions, np.stack([x, y], 1)[ok], (0.38, 0.95))  # a carpet, not single cushions
        x, y = grid(-15, 15, 6.0, 19, 0.52); ok = rng.random(len(x)) < mossy(x, y); lay("moss far", cushions, np.stack([x, y], 1)[ok], (2.2, 3.4))
        dry = needle("needle", dry_needles()); twigs = fetch(ph, "dry_branches_medium_01", lambda n: True)
        floor = store("litter", [litter(f"l{i}", [dry], 0.24, 1500) for i in range(5)]); x, y = grid(-6.2, 6.2, -5.2, 6.5, 0.24); ok = rng.random(len(x)) < 1.0 - 0.55 * mossy(x, y)
        lay("needles", floor, np.stack([x, y], 1)[ok], (0.8, 1.3))
        x, y = grid(-1.7, 1.9, -4.3, -0.9, 0.30); ok = (ground(x, y) < WATER - 0.012) & (rng.random(len(x)) < .55); x, y = x[ok], y[ok]; n = len(x)  # a few needles lie on the water
        scatter("floating", store("afloat", [litter(f"a{i}", [dry], 0.42, 26, 0.0, (0.6, 1.1), 0.0) for i in range(3)]), np.stack([x, y, np.full(n, WATER + 0.0006)], 1), np.stack([np.zeros(n), np.zeros(n), rng.random(n) * math.tau], 1), rng.uniform(.8, 1.2, n), rng.integers(0, 3, n))
        bits = store("twigs", [litter(f"t{i}", twigs, 0.45, 16, 0.02, (0.10, 0.34), 0.12) for i in range(4)]); lay("twigs", bits, spread(300, -6, 6, -5, 7, 0.22, shore), (0.8, 1.4), keep=shore)
        loose = fetch(ph, "bark_debris_01", lambda n: n.endswith("LOD0"))
        for mat in {m for o in loose for m in o.data.materials}:  # wet and old, not freshly split
            k = Shader(mat.name, tree=mat.node_tree); c = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Base Color"]; k.put(c, k("HueSaturation", Color=c.links[0].from_socket, Saturation=.55, Value=.38))
        chips = store("bark", [litter(f"b{i}", loose, 0.40, 9, 0.014, (0.35, 0.95), 0.25) for i in range(4)]); lay("bark", chips, spread(170, -6, 6, -5, 7, 0.28, shore), (0.5, 1.0), keep=lambda x, y: shore(x, y) and not (abs(x) < 1.8 and y < -3.2))
        kept = rng.bit_generator.state  # so everything after this lands where it did before
        x, y = grid(-5.0, 5.2, -5.0, 4.8, 0.235); ok = (mossy(x, y) > .25) & (rng.random(len(x)) < .78); x, y = x[ok], y[ok]; dry_land = ground(x, y) > WATER + .02; x, y = x[dry_land], y[dry_land]; n = len(x); a, b = tilt(x, y)  # what falls on the moss stays on top of it
        scatter("needles on the moss", store("sprinkle", [litter(f"k{i}", [dry], .20, 46, .010, (.7, 1.2), .30) for i in range(6)]), np.stack([x, y, ground(x, y) + .032], 1), np.stack([a, b, np.zeros(n)], 1), rng.uniform(.8, 1.25, n), rng.integers(0, 6, n)); rng.bit_generator.state = kept
        sorrel = fetch(ph, "shrub_sorrel_01", lambda n: True); aged_green({m for o in sorrel for m in o.data.materials}, .74, 1.10, .40); beds = store("sorrel", [litter(f"s{i}", sorrel, 0.26, 95, 0.004, (0.9, 1.7), 0.35) for i in range(4)])
        lay("sorrel", beds, spread(95, -5, 5, -4.6, 4.5, 0.30, lambda x, y: mossy(x, y) > 0.35), (0.8, 1.3), 0.03)
        lay("sorrel by the water", beds, np.array([(1.30, -2.10), (1.42, -2.55), (1.36, -3.05), (1.18, -3.75), (.78, -4.05), (1.72, -3.62), (-1.18, -2.55), (-1.22, -3.35), (-.92, -3.95), (-.35, -4.22), (.30, -4.30), (1.95, -2.35), (-.70, -4.42), (.02, -4.05), (.98, -4.42), (-1.35, -4.05)]), (0.75, 1.15), 0.03)
        blades = fetch(ph, "grass_medium_01", lambda n: n.endswith("LOD0") and "geonodes" not in n and any(k in n for k in ("large", "mid", "tall"))); aged_green({m for o in blades for m in o.data.materials}, .74, 1.12, .80); tufts = store("grass", blades); lay("grass", tufts, spread(420, -7, 7, -5, 9, 0.12, lambda x, y: mossy(x, y) > 0.2), (0.7, 1.5), 0.05)
    fronds = fetch(ph, "fern_02", lambda n: True); aged_green({m for o in fronds for m in o.data.materials}, .76, 1.10, .50, .8); ferns = store("ferns", fronds)
    hero = np.array([(-1.42, -0.78), (-2.25, -0.95), (1.62, -0.72), (2.35, -0.82), (-0.15, 1.75), (2.45, -1.55), (-2.75, -0.35), (0.62, 1.55), (3.05, 0.85), (-2.95, 0.85), (-0.98, -0.45), (1.38, -0.42), (-1.75, -1.55)])
    lay("ferns", ferns, np.concatenate([hero, spread(130, -8, 8, -5, 13, 0.62, clear, hero), spread(150, -17, 17, 4, 26, 0.9)]), (0.62, 1.35), 0.035)
    bank = np.array([(-1.66, -3.0), (1.74, -2.85), (-1.10, -4.30), (1.52, -4.16), (-1.86, -2.35), (1.46, -3.42)]); lay("ferns by the water", ferns, bank, (0.70, 1.05), 0.035)
    young = store("saplings", fetch(ph, "fir_sapling", lambda n: "LOD" not in n or n.endswith("LOD0")) + fetch(ph, "pine_sapling_small", lambda n: "LOD" not in n or n.endswith("LOD0")))
    first = np.array([(-3.3, 1.0), (3.25, 1.35), (-2.7, 2.5), (2.2, 2.9)]); lay("saplings", young, np.concatenate([first, spread(46, -12, 12, -2.5, 17, 1.15, lambda x, y: abs(x) > 3.4 or y > 2.6, first), spread(150, -20, 20, 4.5, 30, 1.0)]), (0.8, 1.7), 0.012, 0.02, 0.2)
    wood = store("branches", fetch(ph, "dry_branches_medium_01", lambda n: True)); lay("branches", wood, spread(58, -7, 7, -4.8, 10, 0.55, lambda x, y: shore(x, y) and (clear(x, y) or y < -1.4)), (0.6, 1.5), 0, -0.012, keep=lambda x, y: shore(x, y) and not (abs(x) < 1.9 and y < -3.4))
    logs = fetch(ph, "dead_tree_trunk_02", lambda n: n.endswith("LOD0")) + fetch(ph, "dead_tree_trunk", lambda n: True)
    for ob, (x, y, up), (tip, roll, turn), k in ((logs[0], (2.9, 3.3, .42), (3, -11, 24), 1.55), (logs[1], (-3.3, -1.75, .05), (2, 1, 62), 1.05)):
        bpy.context.scene.collection.objects.link(ob); ob.location = (x, y, ground(x, y) + up); ob.rotation_euler = [math.radians(v) for v in (tip, roll, turn)]; ob.scale = (k,) * 3
    big = fetch(ph, "rock_moss_set_01", lambda n: True) + fetch(ph, "rock_moss_set_02", lambda n: True); print("rocks", [(o.name, tuple(round(v, 1) for v in o.dimensions)) for o in big])
    for mat in {m for o in big for m in o.data.materials}:
        k = Shader(mat.name, tree=mat.node_tree); c = next(q for q in mat.node_tree.nodes if q.type == "BSDF_PRINCIPLED").inputs["Base Color"]; k.put(c, k("HueSaturation", Color=c.links[0].from_socket, Hue=.525, Saturation=.42, Value=.50))
    rocks = store("rocks", big); n = len(big); first = np.array([(-3.55, 2.15), (4.05, 1.75), (-1.35, 4.1), (5.4, -0.9), (-5.2, -0.9), (1.55, 4.9), (-5.9, 3.6), (6.6, 3.4)])
    lay("boulders", rocks, first, (0.75, 1.15), 0, 0.22, 1.0, np.arange(len(first)) % n); lay("rocks", rocks, spread(26, -15, 15, 2.4, 22, 1.9, lambda x, y: abs(x) > 2.6 or y > 3.4, first), (0.22, 0.8), 0, 0.12)
    edge = np.array([(-0.78, -2.13), (-0.98, -3.05), (1.02, -1.72), (1.16, -2.45), (1.20, -2.62), (0.92, -3.42), (-0.66, -1.42), (-0.80, -3.55)]); n = len(edge); z = np.array([ground(*e) for e in edge])  # stones in the edge of the water
    scatter("stones", rocks, np.stack([edge[:, 0], edge[:, 1], z - .015], 1), np.stack([rng.uniform(-.3, .3, n), rng.uniform(-.3, .3, n), rng.random(n) * math.tau], 1), np.array([.105, .085, .095, .12, .06, .09, .07, .10]) * 1.0, np.arange(n) % len(big))
    foot = store("roots", fetch(ph, "pine_roots", lambda n: True)); lay("roots", foot, np.array([(-2.95, 1.15), (2.72, 1.55), (-4.3, -1.75), (4.6, -2.25)]), (0.9, 1.3), 0, 0.05)
    kinds = fetch(ph, "fir_tree_01", lambda n: n in ("fir_tree_01_a_LOD1", "fir_tree_01_b_LOD1", "fir_tree_01_c_LOD0"), True)
    if pines and os.path.getsize(f"{ph}/pine_tree_01/pine_tree_01_1k.blend") == 570739325:
        kinds += fetch(ph, "pine_tree_01", lambda n: n.startswith("pine_tree_01_") and n.endswith("LOD1") and n.split("_")[3] in "abc", True)
    print("trees", [k.name for k in kinds]); trees = store("trees", kinds)
    near = np.array([(-2.95, 1.05), (2.75, 1.45), (-4.35, -1.7), (4.65, -2.2), (0.55, 5.9), (-1.9, 6.6), (5.3, 3.9), (-5.6, 2.4), (3.6, 7.4), (-7.0, 0.4), (7.4, 1.2)])
    rest = spread(105, -32, 32, -3.5, 48, 2.5, lambda x, y: (abs(x) > 3.6 or y > 5) and abs(x) < 7 + y * 1.6, near); xy = np.concatenate([near, rest])
    bare = [i for i, k in enumerate(kinds) if "_c_" in k.name or "pine" in k.name]  # tall stems without low branches stand closest
    pick = np.where(np.arange(len(xy)) < len(near) + 26, rng.choice(bare, len(xy)), rng.integers(0, len(kinds), len(xy)))
    lay("trees", trees, xy, (0.80, 1.42), 0.0, 0.06, 0.12, pick)
    return near
