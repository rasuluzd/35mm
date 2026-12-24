# The studio the 3D studies share: a short way to write materials, revolved parts, softboxes and camera moves.
# Imported by grillz.py, lens.py and perfume.py inside Blender 5.2.
import math

import bpy
import numpy as np
from mathutils import Matrix, Vector

TAU = math.tau
HALF = 97  # The loops swing out and back, so frames 1-97 are rendered and package.py plays them both ways: 8 s.


def sway(frame):
    """1 at frame 1, -1 at frame 97, resting at both ends."""
    return math.cos(math.pi * (frame - 1) / (HALF - 1))


def ease(x, a=0.0, b=1.0):
    """0 before a, 1 after b, and a soft start and stop between them."""
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * t * (t * (t * 6 - 15) + 10)


CLOSE = 101  # the close shot of each study plays on frames 101-196 of the same scene


def setup(s, bounces=16):
    s.render.engine = "CYCLES"
    s.render.fps, s.frame_start, s.frame_end = 24, 1, CLOSE + 95
    c = s.cycles
    c.max_bounces, c.transmission_bounces, c.glossy_bounces, c.diffuse_bounces = bounces, bounces, 8, 4
    c.transparent_max_bounces = 16
    c.sample_clamp_indirect, c.blur_glossy = 12, 0.3
    s.view_settings.view_transform, s.view_settings.look = "AgX", "AgX - Medium High Contrast"
    return s


def add(ob, parent=None):
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    return ob


# ------------------------------------------------------------------------------------------------- materials
class Shader:
    """A material. m("TexNoise", Scale=4) adds a node and returns its output; capitalised names are inputs, others settings."""

    def __init__(self, name, tree=None, **inputs):
        if tree is None:
            self.mat = bpy.data.materials.new(name)
            self.mat.use_nodes = True
            tree = self.mat.node_tree
        self.nt = tree
        self.bsdf = tree.nodes.get("Principled BSDF")
        self.normal = None
        self.set(**inputs)

    def put(self, socket, value):
        if isinstance(value, bpy.types.NodeSocket):
            self.nt.links.new(value, socket)
        else:
            socket.default_value = (*value, 1) if socket.type == "RGBA" and len(value) == 3 else value

    def set(self, **inputs):
        for key, value in inputs.items():
            self.put(self.bsdf.inputs[key.replace("_", " ")], value)
        return self

    def __call__(self, kind, *args, out=0, **kw):
        n = self.nt.nodes.new("ShaderNode" + kind)
        for key, value in kw.items():
            if key[0].islower():
                setattr(n, key, value)
        for key, value in kw.items():
            if key[0].isupper():
                self.put(n.inputs[key.replace("_", " ")], value)
        for i, value in enumerate(args):
            if value is not None:
                self.put(n.inputs[i], value)
        return n.outputs[out]

    def math(self, op, a, b=None, c=None, clamp=False):
        return self("Math", a, b, c, operation=op, use_clamp=clamp)

    def ramp(self, x, a, b, lo=0.0, hi=1.0, smooth=True):
        return self("MapRange", x, a, b, lo, hi, interpolation_type="SMOOTHSTEP" if smooth else "LINEAR")

    def mix(self, f, a, b):
        n = self.nt.nodes.new("ShaderNodeMix")
        n.data_type = "RGBA"
        for i, v in ((0, f), (6, a), (7, b)):
            self.put(n.inputs[i], v)
        return n.outputs[2]

    def at(self, scale=(1, 1, 1), turn=(0, 0, 0), move=(0, 0, 0), space="Object"):
        return self("Mapping", self("TexCoord", out=space), Scale=scale, Rotation=turn, Location=move)

    def noise(self, scale, detail=6, rough=0.55, vec=None, distort=0.0):
        return self("TexNoise", Vector=vec or self.at(), Scale=scale, Detail=detail, Roughness=rough, Distortion=distort)

    def attr(self, name):
        return self("Attribute", out=2, attribute_name=name)

    def bump(self, height, strength, distance):
        """Laid on top of the bumps before it."""
        self.normal = self("Bump", Strength=strength, Distance=distance, Height=height, **({"Normal": self.normal} if self.normal else {}))
        self.set(Normal=self.normal)
        return self

    def dust(self, scale, amount, vec=None):
        """Specks: 1 in the middle of a few Voronoi cells, 0 elsewhere."""
        n = self.nt.nodes.new("ShaderNodeTexVoronoi")
        self.put(n.inputs["Vector"], vec or self.at())
        n.inputs["Scale"].default_value = scale
        pick = self.ramp(self("SeparateColor", n.outputs["Color"]), 1 - amount, 1, 0.0, 0.16, smooth=False)
        return self.ramp(self.math("SUBTRACT", pick, n.outputs["Distance"]), 0.0, 0.03)


# -------------------------------------------------------------------------------------------------- geometry
def surface(name, points, mat, parent=None, closed=True, sharp=None, uv=True, flip=False, **attributes):
    """A grid of points [rows, columns, 3] as a smooth mesh; `closed` joins the last column to the first. Rows that climb a
    shape anticlockwise face outwards; `flip` turns them in, which is how the glass round a hollow has to face."""
    if flip:
        points = points[:, ::-1]
    rows, cols = points.shape[:2]
    a = np.arange(rows * cols).reshape(rows, cols)
    right = np.roll(a, -1, 1) if closed else a[:, 1:]
    left = a if closed else a[:, :-1]
    quads = np.stack([left[:-1], right[:-1], right[1:], left[1:]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name)
    me.vertices.add(rows * cols)
    me.vertices.foreach_set("co", points.reshape(-1).astype(np.float32))
    me.loops.add(quads.size)
    me.loops.foreach_set("vertex_index", quads.reshape(-1).astype(np.int32))
    me.polygons.add(len(quads))
    me.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4, dtype=np.int32))
    me.polygons.foreach_set("use_smooth", np.ones(len(quads), bool))
    if uv:
        n = cols if closed else cols - 1
        i, j = np.meshgrid(np.arange(rows - 1), np.arange(n), indexing="ij")
        u = np.stack([j, j + 1, j + 1, j], -1) / n
        v = np.stack([i, i, i + 1, i + 1], -1) / (rows - 1)
        me.uv_layers.new(name="UVMap").data.foreach_set("uv", np.stack([u, v], -1).reshape(-1).astype(np.float32))
    for key, value in attributes.items():
        me.attributes.new(key, "FLOAT", "POINT").data.foreach_set("value", np.broadcast_to(value, (rows, cols)).reshape(-1).astype(np.float32))
    me.update(calc_edges=True)
    me.validate()
    if sharp:
        me.set_sharp_from_angle(angle=math.radians(sharp))
    me.materials.append(mat.mat if isinstance(mat, Shader) else mat)
    return add(bpy.data.objects.new(name, me), parent)


def rounded(corners, steps=5):
    """Corner points (r, z, radius) as a profile with every edge broken, and how sharp the metal stands out at each point."""
    out, edge = [], []
    for i, (r, z, b) in enumerate(corners):
        p = np.array((r, z), float)
        if i in (0, len(corners) - 1) or b <= 0:
            out.append(p); edge.append(0.0)
            continue
        before, after = (np.array(corners[k][:2], float) - p for k in (i - 1, i + 1))
        d0, d1 = before / np.linalg.norm(before), after / np.linalg.norm(after)
        half = math.acos(float(np.clip(d0 @ d1, -1, 1))) / 2
        reach = min(b / math.tan(half), 0.30 * np.linalg.norm(before), 0.30 * np.linalg.norm(after))
        radius = reach * math.tan(half)
        middle = p + (d0 + d1) / np.linalg.norm(d0 + d1) * (radius / math.sin(half))
        a, c = p + d0 * reach - middle, p + d1 * reach - middle
        out_of = float((p - middle)[0] > 0) if abs((p - middle)[0]) > 1e-6 else 0.0
        out.append(p + d0 * reach * 1.6); edge.append(0.0)  # the wear stops a hair's breadth from the edge
        for k in range(steps + 1):
            t = k / steps
            w = math.pi - 2 * half
            q = (math.sin((1 - t) * w) * a + math.sin(t * w) * c) / math.sin(w) if w > 1e-3 else a
            out.append(middle + q); edge.append(out_of)
        out.append(p + d1 * reach * 1.6); edge.append(0.0)
    return np.array(out), np.array(edge)


def lathe(name, corners, mat, segs=256, parent=None, sharp=40, steps=5):
    """Corner points (r, z, edge radius) turned round Z."""
    profile, edge = rounded(corners, steps)
    th = np.arange(segs) / segs * TAU
    r, z = profile[:, :1], np.repeat(profile[:, 1:], segs, 1)
    return surface(name, np.stack([r * np.cos(th), r * np.sin(th), z], -1), mat, parent, sharp=sharp, edge=edge[:, None])


# ----------------------------------------------------------------------------------------------------- light
def aim(ob, target):
    ob.rotation_euler = (Vector(target) - ob.location).to_track_quat("-Z", "Y").to_euler()
    return ob


def softbox(name, at, target, size, watts, colour=(1, 1, 1), edge=0.34, spread=180, only=None, shot=None):
    """A lamp behind cloth: full in the middle and fading to its edges (`edge` 0 is an even panel). The camera never sees it."""
    d = bpy.data.lights.new(name, "AREA")
    d.shape, d.energy, d.color, d.spread = "RECTANGLE", watts, colour, math.radians(spread)
    d.size, d.size_y = size
    if edge:
        d.use_nodes = True
        m = Shader(name, tree=d.node_tree)
        glow = next(n for n in d.node_tree.nodes if n.type == "EMISSION")
        uv = m("SeparateXYZ", m("NewGeometry", out="Parametric")).node
        fall = [m("MapRange", m.math("PINGPONG", uv.outputs[k], 0.5), 0.0, edge, 0.0, 1.0, interpolation_type="SMOOTHERSTEP") for k in (0, 1)]
        m.put(glow.inputs["Strength"], m.math("MULTIPLY", *fall))
    ob = add(bpy.data.objects.new(name, d))
    ob.location = at
    ob.visible_camera = False
    if only:
        ob.light_linking.receiver_collection = only
    if shot:
        ob["shot"] = shot
    return aim(ob, target)


def room(path, strength, turn=0.0):
    """A photographed studio, seen only as light and in reflections."""
    s = bpy.context.scene
    s.world = s.world or bpy.data.worlds.new("room")
    s.world.use_nodes = True
    m = Shader("room", tree=s.world.node_tree)
    bg = next(n for n in m.nt.nodes if n.type == "BACKGROUND")
    env = m.nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(path)
    m.put(env.inputs[0], m.at(turn=(0, 0, turn), space="Generated"))
    m.put(bg.inputs[0], env.outputs[0])
    bg.inputs[1].default_value = strength
    s.world.cycles_visibility.camera = False


# ---------------------------------------------------------------------------------------------------- camera
def camera(name, pose, frames, lens=100, fstop=8.0, unit=0.01, blades=9, first=1):
    """pose(1..frames) gives (eye, target, focus point), played from frame `first`. `unit` is one Blender unit in metres, so
    the f-number is a real one."""
    d = bpy.data.cameras.new(name)
    d.lens, d.sensor_width, d.sensor_fit = lens, 36, "VERTICAL"
    d.sensor_height, d.clip_start, d.clip_end = 45, 0.001 / unit, 60 / unit
    d.dof.use_dof, d.dof.aperture_blades, d.dof.aperture_rotation = True, blades, 0.3
    d.dof.aperture_fstop = fstop * unit
    ob = add(bpy.data.objects.new(name, d))
    for f in range(1, frames + 1):
        eye, target, focus = (Vector(v) for v in pose(f))
        ob.location = eye
        aim(ob, target)
        ob.keyframe_insert("location", frame=first + f - 1)
        ob.keyframe_insert("rotation_euler", frame=first + f - 1)
        way = (target - eye).normalized()
        d.dof.focus_distance = (focus - eye).dot(way)
        d.dof.keyframe_insert("focus_distance", frame=first + f - 1)
    return ob


def orbit(centre, distance, azimuth, elevation):
    """Where the camera stands: azimuth 0 looks along +Y, positive goes to the right."""
    a, e = math.radians(azimuth), math.radians(elevation)
    return Vector(centre) + distance * Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))


def bloom(s, strength=0.25, threshold=1.0, size=0.5, fringe=0.004):
    """What a real lens adds: light that spills round the brightest points, and a hair of colour at the picture's edge."""
    ng = bpy.data.node_groups.new("lens", "CompositorNodeTree")
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    layer, glare, warp, out = (ng.nodes.new(k) for k in ("CompositorNodeRLayers", "CompositorNodeGlare", "CompositorNodeLensdist", "NodeGroupOutput"))
    layer.scene = s
    glare.inputs["Type"].default_value = "Bloom"
    for key, value in (("Threshold", threshold), ("Strength", strength), ("Size", size)):
        glare.inputs[key].default_value = value
    warp.inputs["Dispersion"].default_value = fringe
    ng.links.new(layer.outputs["Image"], glare.inputs["Image"])
    ng.links.new(glare.outputs["Image"], warp.inputs["Image"])
    ng.links.new(warp.outputs["Image"], out.inputs["Image"])
    s.compositing_node_group = ng


# ---------------------------------------------------------------------------------------- stone, water and lights
def waves(x, y, seed):
    """Gradient noise at any points, about -1 to 1."""
    rng = np.random.default_rng(seed)
    angle = rng.random((256, 256)) * TAU
    gx, gy = np.cos(angle), np.sin(angle)
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    u, v = x - i, y - j
    fade = lambda t: t * t * t * (t * (t * 6 - 15) + 10)
    corner = lambda a, b: gx[(i + a) & 255, (j + b) & 255] * (u - a) + gy[(i + a) & 255, (j + b) & 255] * (v - b)
    fu, fv = fade(u), fade(v)
    return 1.5 * ((corner(0, 0) * (1 - fu) + corner(1, 0) * fu) * (1 - fv) + (corner(0, 1) * (1 - fu) + corner(1, 1) * fu) * fv)


def layers(x, y, scale, octaves, gain=0.5, seed=1, ridged=False):
    out, high = 0.0, 1.0
    for k in range(octaves):
        n = waves(x * scale + 17.3 * k, y * scale - 9.1 * k, seed + k)
        out, high, scale = out + high * ((0.5 - abs(n)) * 2 if ridged else n), high * gain, scale * 2.03
    return out


def wet_stone(name, mat, height, water, near=26, far=400, n=1500, middle=(0, 0)):
    """A stone top with water standing in its hollows: height(x, y) in cm, filled level up to `water`. Fine where it is close."""
    t = np.linspace(-1, 1, n)
    spread = near * t + (far - near) * np.sign(t) * abs(t) ** 7
    x, y = np.meshgrid(spread + middle[0], spread + middle[1])
    h = height(x, y)
    soft = 0.012  # how far the water climbs the stone
    level = water + soft * np.logaddexp(0, (h - water) / soft)
    under = np.clip((level - h) / 0.03, 0, 1)
    ob = surface(name, np.stack([x, y, np.where(h > water + 6 * soft, h, level)], -1), mat, closed=False, uv=False, wet=under)
    return ob


def stone(name, dark, light, scale=1.0):
    """Wet slate for wet_stone(): the stone itself is rough and drinks the light, the water on it is a clear film."""
    m = Shader(name)
    wet = m.attr("wet")
    vein = m.ramp(m.noise(0.55 * scale, 9, 0.62, distort=0.6), 0.35, 0.72)
    grit = m.noise(9 * scale, 6, 0.7)
    m.set(Base_Color=m.mix(m.math("MULTIPLY", vein, m.ramp(grit, 0.3, 0.75, 0.55, 1.0)), dark, light), IOR=1.5,
          Roughness=m.ramp(m.math("ADD", grit, m.math("MULTIPLY", vein, 0.3)), 0.35, 0.95, 0.30, 0.62),
          Coat_Weight=m.ramp(wet, 0.0, 0.5, 0.35, 1.0), Coat_Roughness=m.ramp(wet, 0.1, 0.7, 0.16, 0.012), Coat_IOR=1.33)
    dry = m.ramp(wet, 0.0, 0.6, 1.0, 0.0)
    m.bump(m.math("MULTIPLY", grit, dry), 0.55, 0.035 / scale).bump(m.math("MULTIPLY", m.noise(38 * scale, 4, 0.7), dry), 0.5, 0.007 / scale)
    m.set(Coat_Normal=m("Bump", Strength=0.35, Distance=0.02, Height=m.math("MULTIPLY", grit, dry)))
    return m


def droplets(name, hosts, mat, count, small, large, keep=None, seed=1, tall=(0.32, 0.52), crowd=0.92, few=2.6):
    """Drops of water on the hosts' surfaces, none of them touching another. Sizes are radii; keep(points, normals) says where."""
    rng = np.random.default_rng(seed)
    P, T, N = [], [], []
    bpy.context.view_layer.update()
    for ob in hosts:
        me = ob.data
        me.calc_loop_triangles()
        v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", v)
        n = np.empty(len(me.vertices) * 3, np.float32); me.vertex_normals.foreach_get("vector", n)
        t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", t)
        m = np.array(ob.matrix_world)
        T.append(t.reshape(-1, 3) + sum(map(len, P)))
        P.append(v.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3])
        N.append(n.reshape(-1, 3) @ np.linalg.inv(m[:3, :3]))
    P, T, N = map(np.concatenate, (P, T, N))
    a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    area = np.linalg.norm(np.cross(b - a, c - a), axis=1)
    pick = rng.choice(len(T), count * 3, p=area / area.sum())
    w = rng.random((len(pick), 2)); flip = w.sum(1) > 1; w[flip] = 1 - w[flip]
    w = np.stack([1 - w.sum(1), w[:, 0], w[:, 1]], 1)[..., None]
    at = (P[T[pick]] * w).sum(1)
    up = (N[T[pick]] * w).sum(1); up /= np.linalg.norm(up, axis=1, keepdims=True)
    if keep:
        ok = keep(at, up); at, up = at[ok], up[ok]
    r = np.sort(small * (large / small) ** (rng.random(len(at)) ** few))[::-1]
    taken = np.zeros(len(at), bool)
    for i in range(len(at)):
        if taken.sum() >= count:
            break
        near = np.linalg.norm(at[:i][taken[:i]] - at[i], axis=1) if i else np.array([])
        taken[i] = not (near < (r[:i][taken[:i]] + r[i]) * crowd).any()
    at, up, r = at[taken], up[taken], r[taken]
    k = len(at)
    # One drop: rings from its foot to its crown, a little out of round and heavier towards the ground.
    segs, rings = 28, 9
    th = np.arange(segs) / segs * TAU
    lean = np.linspace(0, 1, rings)[:, None]
    down = np.array([0, 0, -1.0]) - (up @ [0, 0, -1.0])[:, None] * up
    steep = np.linalg.norm(down, axis=1, keepdims=True)
    side = np.where(steep > 1e-3, down / np.maximum(steep, 1e-6), np.cross(up, [1.0, 0.3, 0.1]))
    side /= np.linalg.norm(side, axis=1, keepdims=True)
    other = np.cross(up, side)
    high = rng.uniform(*tall, k)
    wob = sum(rng.uniform(0, amp, (k, 1)) * np.cos(q * th + rng.random((k, 1)) * TAU) for q, amp in ((2, 0.09), (3, 0.05), (5, 0.02)))
    cap = np.arccos(np.clip(1 - lean, 0, 1)) / (math.pi / 2)            # 0 at the foot, 1 at the crown
    out = np.cos(cap * math.pi / 2) ** 0.8                               # rounded sides, as surface tension makes them
    lift = np.sin(cap * math.pi / 2)
    big = np.clip(r / large, 0, 1)[:, None, None]
    ring = (r[:, None, None] * (1 + wob[:, None, :])) * out[None]
    fall = steep[:, :, None] * big * 0.28 * r[:, None, None] * lift[None]
    X = ring * np.cos(th) + fall + steep[:, :, None] * big * 0.10 * ring * np.cos(th)
    Y = ring * np.sin(th)
    Z = r[:, None, None] * (high[:, None, None] * lift[None] - 0.04)
    pts = at[:, None, None] + X[..., None] * side[:, None, None] + Y[..., None] * other[:, None, None] + np.broadcast_to(Z, X.shape)[..., None] * up[:, None, None]
    grid = np.arange(k * rings * segs).reshape(k, rings, segs)
    right = np.roll(grid, -1, 2)
    quads = np.stack([grid[:, :-1], right[:, :-1], right[:, 1:], grid[:, 1:]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name)
    me.vertices.add(grid.size); me.vertices.foreach_set("co", pts.reshape(-1).astype(np.float32))
    me.loops.add(quads.size); me.loops.foreach_set("vertex_index", quads.reshape(-1).astype(np.int32))
    me.polygons.add(len(quads)); me.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4, dtype=np.int32))
    me.polygons.foreach_set("use_smooth", np.ones(len(quads), bool))
    me.update(calc_edges=True)
    me.materials.append(mat.mat)
    ob = add(bpy.data.objects.new(name, me))
    ob.visible_shadow = False  # a drop is a lens: it gathers light instead of stopping it
    print(name, k, "drops")
    return ob


def bokeh(name, lights, size=1800, ground=(0.004, 0.009, 0.010), blades=9):
    """Night lights far out of focus, drawn as a camera draws them. lights: (x, y, radius, colour, strength), 0-1 across."""
    y, x = np.mgrid[0:size, 0:size] / size
    out = np.empty((size, size, 4), np.float32); out[..., :3], out[..., 3] = ground, 1
    out[..., :3] += np.array((0.010, 0.020, 0.022)) * np.exp(-((y - 0.42) / 0.16) ** 2)[..., None]
    for cx, cy, r, colour, strength in lights:
        dx, dy = x - cx, y - cy
        turn = (np.arctan2(dy, dx) + 0.3) % (TAU / blades) - math.pi / blades
        rim = math.cos(math.pi / blades) / np.cos(turn)
        d = np.hypot(dx, dy) / (r * (0.62 + 0.38 * rim))
        disc = 1 / (1 + np.exp(np.clip((d - 1) * r * size * 0.55, -30, 30)))
        out[..., :3] += (disc * (0.82 + 0.30 * np.clip(d, 0, 1) ** 6) * strength)[..., None] * np.array(colour)
        out[..., :3] += (np.exp(-(d / 1.9) ** 2) * strength * 0.05)[..., None] * np.array(colour)
    im = bpy.data.images.new(name, size, size, float_buffer=True)
    im.pixels.foreach_set(out.reshape(-1))
    im.pack()
    return im


def glow_plane(name, image, at, size, strength=1.0):
    """A picture that gives off light, standing upright behind the set and facing -Y."""
    me = bpy.data.meshes.new(name)
    w, h = size[0] / 2, size[1] / 2
    me.from_pydata([(-w, 0, -h), (w, 0, -h), (w, 0, h), (-w, 0, h)], [], [(0, 1, 2, 3)])
    me.uv_layers.new(name="UVMap").data.foreach_set("uv", [0, 0, 1, 0, 1, 1, 0, 1])
    m = Shader(name)
    tex = m.nt.nodes.new("ShaderNodeTexImage"); tex.image = image
    glow = m("Emission", tex.outputs[0], strength)
    m.nt.links.new(glow, next(n for n in m.nt.nodes if n.type == "OUTPUT_MATERIAL").inputs[0])
    me.materials.append(m.mat)
    ob = add(bpy.data.objects.new(name, me)); ob.location = at
    return ob


def motes(name, count, area, z, small, large, seed=1, colour=(.42, .41, .39)):
    """Dust that has settled on a polished top: flecks, and a few bent fibres. area is (x0, x1, y0, y1)."""
    rng = np.random.default_rng(seed)
    v, f = [], []
    for i in range(count):
        x, y = rng.uniform(area[0], area[1]), rng.uniform(area[2], area[3])
        r = small * (large / small) ** (rng.random() ** 3)
        n = len(v)
        if i % 9:  # a fleck: a dented eight-sided grain
            grain = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]) * rng.uniform(.5, 1, (6, 1)) * (1, rng.uniform(.4, 1), .7)
            t = rng.random() * TAU
            grain = grain @ np.array([[math.cos(t), math.sin(t), 0], [-math.sin(t), math.cos(t), 0], [0, 0, 1]])
            v += [tuple(p) for p in grain * r + (x, y, z + r * .5)]
            f += [(n + a, n + b, n + c) for a, b, c in ((0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5))]
        else:      # a fibre, thin as a hair and standing a little off the top
            t, bend, long = rng.random() * TAU, rng.uniform(-2, 2), r * rng.uniform(9, 22)
            for k in range(7):
                a = t + bend * k / 6
                x, y = x + math.cos(a) * long / 6, y + math.sin(a) * long / 6
                up = z + small * .3 + long * .10 * math.sin(math.pi * k / 6)
                v += [(x, y, up), (x, y, up + small * .45)]
                if k:
                    f.append((n + 2 * k - 2, n + 2 * k, n + 2 * k + 1, n + 2 * k - 1))
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.materials.append(Shader(name, Base_Color=colour, Roughness=.9).mat)
    return add(bpy.data.objects.new(name, me))
