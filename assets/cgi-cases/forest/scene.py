# The whole shot: eleven old sets piled round a table in a pine forest at night, filmed with a 10 mm lens in one take that ends
# inside a screen. blender -b --factory-startup --disable-autoexec --python scene.py -- <models> <out.blend> [quick]
import math, os, sys
import bpy, numpy as np
from mathutils import Euler, Matrix, Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.dirname(HERE)]
import crossing, kit, nature, props as P, real, screens, studio, tv
from studio import Shader

FPS, CALM, INSIDE, LAST = 24, 84, 101, screens.LAST
R = math.radians

TABLE = (.13, .02, 2.86, .86, .772)  # middle x, middle y, length, width, height of the top
# One heap. Every set names what it stands on, and its height follows from that, so nothing can hang in the air:
# name: kind, (width, height, depth), stands on, x, y of its front, turn, strength, colour
SETS = {
    "hero": ("sort", (.86, .70, .56), "table", -.42, -.070, 2, 2.6, None),
    "a0": ("liten", (.40, .33, .34), "table", -1.056, -.030, 11, 3.0, "orange"),
    "a2": ("monitor", (.512, .479, .50), "table", .273, -.035, -4, 3.0, "no handles"),
    "a3": ("tre", (.82, .57, .48), "table", .954, -.050, -9, 2.4, None),
    "b1": ("solv", (.74, .58, .50), "hero", -.358, -.035, 5, 3.4, None),
    "b2": ("sort", (.52, .44, .41), "a2", .281, .015, -2, 2.6, None),
    "b3": ("monitor", (.47, .44, .46), "a3", .812, -.010, -13, 2.6, None),
    "c1": ("tre", (.68, .49, .42), "b1", -.325, .000, 8, 3.0, None),
    "c2": ("tre", (.57, .42, .38), "b2", .232, .030, -7, 3.0, None),
    "r1": ("sort", (.68, .56, .49), "crate", 2.065, -.050, -13, 2.6, None),
    "h1": ("monitor", (.46, .43, .44), "rope", 2.170, .060, -27, 2.8, None),
}
SIDE = {"c2"}  # lies on its side, with an upright film on it
LEAN = {"h1": (3.5, -4)}  # tipped back and rolled, in degrees
HANG = 1.70  # how high the one in the rope hangs
CRATE = (2.07, .20, -11, .826, .408, .342)  # x, y, turn, length, width, height
CASE = (-1.86, .17, 13, .68, .43, .262)  # the crew's metal case, left of the table: the same, for its middle


def footprint(x, y, w, d, turn):
    """Corners of a box seen from above; y is its front."""
    c, s = math.cos(R(turn)), math.sin(R(turn))
    return np.array([(x + a * c - b * s, y + a * s + b * c) for a, b in ((-w / 2, 0), (w / 2, 0), (w / 2, d), (-w / 2, d))])


def floor_under(corners):
    """The ground a thing comes to rest on: a little into the moss, never above it."""
    g = np.linspace(0, 1, 7); u, v = np.meshgrid(g, g); a = corners[0] + (corners[1] - corners[0]) * u[..., None] + (corners[3] - corners[0]) * v[..., None]
    return float(np.percentile(nature.ground(a[..., 0], a[..., 1]), 80)) - .012


def stack():
    """Where every set stands, worked out from the bottom up. Returns name -> (x, y, z, turn)."""
    foot = {"sort": .010}; SIZE = {k: ((v[1][1], v[1][0], v[1][2]) if k in SIDE else v[1]) for k, v in SETS.items()}; top, out = {"table": TABLE[4]}, {}
    box = footprint(CRATE[0], CRATE[1] - CRATE[4] / 2, CRATE[3], CRATE[4], CRATE[2]); top["crate"] = floor_under(box) + CRATE[5]
    for name, (kind, _, on, x, y, turn, _, _) in SETS.items():
        w, h, d = SIZE[name]
        if on in ("moss", "rope"):
            continue
        base = floor_under(footprint(x, y, w, d, turn)) if on == "ground" else top[on]
        z = base + foot.get(kind, 0); top[name] = z + h; out[name] = (x, y, z, turn)
    nature.PADS[:] = []
    for name, (kind, (w, h, d), on, x, y, turn, _, _) in SETS.items():
        if on == "moss":  # one corner has sunk in, the others follow the set's own weight
            z = floor_under(footprint(x, y, w, d, turn)) - .020; out[name] = (x, y, z, turn)
        if on == "rope":
            out[name] = (x, y, HANG, turn); top[name] = HANG + h
        if on in ("moss", "ground"):
            nature.PADS.append((x, y, out[name][2] - foot.get(kind, 0), w, d, R(turn), tuple(tilt_of(name, turn) @ np.array((0, 0, 1.0)))))
    for x, y, turn, w, d in (CASE[:5],):  # what else is heavy enough to press the moss down
        x, y = x + d / 2 * math.sin(R(turn)), y - d / 2 * math.cos(R(turn)); nature.PADS.append((x, y, floor_under(footprint(x, y, w, d, turn)), w, d, R(turn), (0, 0, 1.0)))
    return out, top


def tilt_of(name, turn):
    """How a set is turned in space: rolled, tipped back, then turned."""
    tip, roll = (R(v) for v in LEAN.get(name, (0, 0))); t = R(turn)
    rx = np.array(((1, 0, 0), (0, math.cos(tip), -math.sin(tip)), (0, math.sin(tip), math.cos(tip)))); ry = np.array(((math.cos(roll), 0, math.sin(roll)), (0, 1, 0), (-math.sin(roll), 0, math.cos(roll)))); rz = np.array(((math.cos(t), -math.sin(t), 0), (math.sin(t), math.cos(t), 0), (0, 0, 1)))
    return rz @ ry @ rx


def apart(a, b, slack=.002):
    """Two convex outlines that do not meet (separating axes)."""
    for p in (a, b):
        for i in range(len(p)):
            e = p[(i + 1) % len(p)] - p[i]; n = np.array((-e[1], e[0])) / np.hypot(*e); u, v = a @ n, b @ n
            if u.max() < v.min() + slack or v.max() < u.min() + slack:
                return True
    return False


def check_heap(put, top):
    """Every set has its weight over what carries it, and no two share the same space."""
    level = {"sort": .60, "solv": .60, "tre": .62, "monitor": 1.0, "liten": .55}; bad = []
    size = {k: ((v[1][1], v[1][0], v[1][2]) if k in SIDE else v[1]) for k, v in SETS.items()}
    for name, (kind, _, on, *_) in SETS.items():
        w, h, d = size[name]; x, y, z, turn = put[name]; me = footprint(x, y, w, d, turn)
        if on in SETS:
            k = SETS[on][0]; W, _, D = size[on]; X, Y, _, T = put[on]; c, s = math.cos(R(T)), math.sin(R(T))
            local = [((q[0] - X) * c + (q[1] - Y) * s, -(q[0] - X) * s + (q[1] - Y) * c) for q in me]; heavy = footprint(x, y, 0.001, d * .42, turn)[2]  # the tube's glass makes a set front-heavy
            hx, hy = (heavy[0] - X) * c + (heavy[1] - Y) * s, -(heavy[0] - X) * s + (heavy[1] - Y) * c; u = np.array(local)
            held = max(0, min(u[:, 0].max(), W / 2) - max(u[:, 0].min(), -W / 2)) / np.ptp(u[:, 0])
            if k == "liten" or abs(hx) > W / 2 - .06 or not .02 < hy < D * level[k] - .01 or held < .82:
                bad.append(f"{name} on {on}: weight at {hx:.2f},{hy:.2f}, held {held:.2f}")
        for other in SETS:
            if other > name:
                kk = SETS[other][0]; W, H, D = size[other]; X, Y, Z, T = put[other]; ew, eW = (.032 * (SETS[q][0] == "monitor" and SETS[q][7] != "no handles") for q in (name, other))
                if min(z + h, Z + H) - max(z, Z) > .004 and not apart(footprint(x, y, w + 2 * ew, d, turn), footprint(X, Y, W + 2 * eW, D, T)):
                    bad.append(f"{name} runs into {other}")
        if name == "h1" and min(top[k] for k in ("r1",)) > z - .05:
            bad.append("the hanging set touches the one below")
        if on == "table":
            if abs(x - TABLE[0]) > TABLE[2] / 2 - w * .3 or y < TABLE[1] - TABLE[3] / 2:
                bad.append(f"{name} off the table")
    print("HEAP", "every set stands" if not bad else bad)
    return not bad


def lens(d, width=1920, height=1350, centre=13.2, bend=0.5):
    """A 10 mm lens on a 36 mm wide picture: 122 degrees across, straight in the middle and bowed towards the edges like the real ones."""
    # Blender measures this lens over the picture's wider side, so an upright picture is given its true size on the film: 20.25 by 36 mm.
    wide = 36 if width >= height else 36 * width / height
    d.type, d.panorama_type, d.sensor_fit, d.sensor_width, d.sensor_height = "PANO", "FISHEYE_LENS_POLYNOMIAL", "HORIZONTAL" if width >= height else "VERTICAL", wide, wide * height / width
    r = np.linspace(0, 24, 200); angle = (1 - bend) * np.arctan(r / centre) + bend * 2 * np.arctan(r / (2 * centre))
    k = np.linalg.lstsq(np.stack([r, r ** 2, r ** 3, r ** 4], 1), angle, rcond=None)[0]
    d.fisheye_fov = math.radians(200); d.fisheye_polynomial_k0 = 0
    for i, v in enumerate(k):
        setattr(d, f"fisheye_polynomial_k{i + 1}", -float(v))
    print("lens: across", round(math.degrees(2 * np.interp(18, r, angle)), 1), "fit off by", float(np.abs(np.stack([r, r ** 2, r ** 3, r ** 4], 1) @ k - angle).max()))


def ease(t, a, b):
    t = min(1, max(0, (t - a) / (b - a)))
    return t * t * t * (t * (t * 6 - 15) + 10)


def flight(f, eye, middle, far=3.70, high=1.00):
    """Where the camera is and what it looks at on frame f: a calm push for three and a half seconds, then the plunge."""
    near = 1.74 if far < 4 else 2.40; slow = (far - near) / (CALM - 1); left = max(0, f - CALM); n = INSIDE - CALM
    way = near - slow * left - (near + 0.10 - slow * n) * (left / n) ** 2.7 if f > CALM else far - slow * (f - 1)
    start = Vector((0.36 if far < 4 else 0.24, eye.y - far, high)); at = eye + (start - eye) * (way / far)
    t = f / FPS; k = 1 + 1.6 * ease(f, CALM, INSIDE)
    hand = Vector((math.sin(t * 2.9) * .5 + math.sin(t * 5.3 + 1), 0, math.sin(t * 3.7 + 2) * .6 + math.sin(t * 6.1) * .5)) * 0.0028 * k
    look = middle.lerp(eye, ease(f, 46, 95)) + Vector((math.sin(t * 2.3 + 1) + .5 * math.sin(t * 7.1), 0, math.sin(t * 3.1) + .5 * math.sin(t * 8.3 + 2))) * 0.0045 * k
    ahead = (look - at); ahead = ahead if ahead.y > 0.35 else Vector((look.x - at.x, 0.35 + max(0, ahead.y), look.z - at.z))
    return at + hand, at + ahead, 0.35 * math.sin(t * 1.9 + .4) * k


def build(ph, out, quick=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; studio.setup(s, 8); s.render.fps, s.frame_start, s.frame_end = FPS, 1, LAST
    tex = f"{HERE}/tex"; link = s.collection.objects.link
    atlas = bpy.data.images.load(f"{HERE}/screens/0001.jpg"); atlas.name = "screens"
    tv.PHOTOS = f"{ph}/acg"; M = tv.materials(atlas, ph)
    # ---- the pile
    tubes = {}
    put, top = stack(); check_heap(put, top)
    for name, (kind, size, on, _, _, _, gain, colour) in SETS.items():
        root, body, tube = tv.build(name, kind, size, screens.tile(name), M, gain, colour); x, y, z, turn = put[name]
        tip, roll = LEAN.get(name, (0, 0)); root.location, root.rotation_euler = (x, y, z), (R(tip), R(roll), R(turn))
        if name in SIDE:  # its right side down, its top to the right
            c = Matrix.Rotation(R(turn), 3, "Z") @ Vector((-size[1] / 2, 0, size[0] / 2)); root.location = Vector((x, y, z)) + c; root.rotation_euler = (0, R(90), R(turn))
        tubes[name] = (root, tube, size)
        s["high " + name] = size[1]
    x, y, z, turn = put["hero"]; eye = Vector((x, y + .02, z + .70 * .155 + (.70 * .845 - .042) / 2))
    # ---- the table and what lies on it
    wood = tv.picture_wood("set wood", f"{ph}/wood_table_worn", 2.2, (.52, .46, .41), top=.3, moss=.1, dirt=.3); black, chrome = M["black"], M["chrome"]
    table = P.table(ph, 2.86, .86, .77); table.location = (.13, .02, -.0035)  # its boards are not quite even: the sets stand on the highest of them
    steel, top_ = real.aged(ph, "can steel", (.47, .465, .45), (.30, .165, .080), .24, .60, .55, .20), .772
    down, sets = (0, 0, -1), [t[0] for t in tubes.values()]; put_down = lambda ob, *on: (crossing.settle(ob, on or [table], down, .012, .04), ob)[1]  # nothing hangs over the table or stands in it
    a = put_down(P.can("can a", tex, steel, .178, (-.98, -.27, top_), (0, 0, 14), False)); put_down(P.can("can b", tex, steel, .178, (-.97, -.262, top_ + .041), (0, 0, -24)), a); put_down(P.can("can c", tex, steel, .135, (.02, -.30, top_), (0, 0, 18)))
    reel, slate = kit.film_reel(ph, .150, (1.385, -.27, top_ + .006), (-13, 0, -4)), P.slate(tex, black, None, (.575, -.20, top_ + .002), (-15, 0, 9))
    for ob in (reel, slate): put_down(ob); crossing.settle(ob, sets, (0, 1, 0), 0, .20); put_down(ob)  # both lean back against the set behind them
    btn, red = tv.plastic("btn", (.10, .10, .10), .4), tv.plastic("red key", (.4, .02, .01), .4)
    for ob in (P.tapes(tex, black, 5, (.312, -.24, top_), (0, 0, 8)), P.remote(black, btn, red, (-.26, -.29, top_), (0, 0, 24)), P.remote(black, btn, red, (.90, -.31, top_), (0, 0, -38)), P.mug(P.enamel(), Shader("coffee", Base_Color=(.012, .006, .003), Roughness=.05), (-.70, -.30, top_), (0, 0, 200))): put_down(ob)
    # The loose end of the film: off the roll between the flanges, on its edge round a bend as loose film lies, over the edge of the table and down into the moss.
    m, wide = reel.matrix_world.copy(), .150 * .72 + .0006; axis = tuple(m.to_3x3() @ Vector((0, 1, 0))); on_roll = [(*(m @ Vector((wide * math.cos(R(q)), 0, .150 + wide * math.sin(R(q))))), *axis) for q in (350, 330, 310, 296, 285)]; off = [(*(m @ Vector((x, 0, z))), *axis) for x, z in ((-.030, .0302), (-.085, .0158))]
    low = lambda x, y, up: (x, y, nature.ground(x, y) + .036 * nature.mossy(x, y) + up)
    P.strip("film strip", tex, on_roll + off + [(1.225, -.198, top_ + .0165, 0, .72, .69), (1.165, -.212, top_ + .0200, -.05, .05, 1), (1.116, -.254, top_ + .0200, -.05, 0, 1), (1.092, -.312, top_ + .0195, -.30, 0, .95), (1.085, -.368, top_ + .0145, -.86, 0, .50), (1.083, -.408, top_ + .0070, -1, 0, .05), (1.082, -.4285, top_ - .010, -1, 0, 0), (1.081, -.4345, top_ - .045, -1, 0, 0), (1.077, -.437, top_ - .15, -1, .05, 0), (1.066, -.442, top_ - .32, -1, .22, 0), (1.046, -.458, top_ - .52, -.9, .5, 0),
        (*low(1.012, -.492, .055), -.6, .6, .5), (*low(.955, -.540, .024), -.2, .5, .8), (*low(.885, -.560, .022), 0, .3, .95), (*low(.822, -.528, .021), .3, .3, .9)])
    # ---- models that stand about
    for asset, keep, at, turn, k in (("Lantern_01", None, (-1.215, -.315, top_), 25, 1.12), ("wooden_crate_01", None, (CRATE[0], CRATE[1], top["crate"] - CRATE[5]), CRATE[2], 1.0),
                                     ("portable_generator", lambda n: n == "portable_generator", (3.05, -.10, nature.ground(3.05, -.10) - .015), -38, 1.0), ("metal_jerrycan", None, (2.72, .53, nature.ground(2.72, .53) - .01), 20, 1.0)):
        root = P.empty(asset, at, (0, 0, turn)); root.scale = (k,) * 3
        for o in nature.fetch(ph, asset, keep or (lambda n: "LOD" not in n or n.endswith("LOD0"))):
            link(o); o.parent = root
            if asset in ("portable_generator", "metal_jerrycan"):  # worn and in the dark, so it does not shout
                for m in o.data.materials:
                    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); c = b.inputs["Base Color"]
                    if c.links:
                        w = Shader(m.name, tree=m.node_tree); src = c.links[0].from_socket; grey = w("HueSaturation", Color=src, Saturation=.42, Value=.34); w.put(c, grey)
        if asset == "Lantern_01": put_down(root)
    # What the crew has set down beside the table: a metal case, an old suitcase on it, and on that a film lamp, turned far down.
    x, y, turn, w, d, h = CASE; case, flat = kit.case(ph, w, d, h), kit.suitcase(ph, 1, .78, (2.25, 1.12, .56)); case.location, case.rotation_euler = (x, y, nature.PADS[-1][2]), (0, 0, R(turn)); _, thick, high = flat["size"]
    flat.location, flat.rotation_euler = Vector((x + .01, y + .015, case.location.z + h + thick / 2 + .02)) + Matrix.Rotation(R(21), 3, "Z") @ Vector((0, high / 2, 0)), (R(-90), 0, R(201)); crossing.settle(flat, [case], down, .012, .06)
    film_lamp = kit.spotlight(ph); film_lamp.location, film_lamp.rotation_euler = (x - .085, y + .03, case.location.z + h + thick + .02), (0, 0, R(48)); crossing.settle(film_lamp, [flat], down, .03, .10)
    # The chair and the cine camera stand in the dark in front of the pile and pass close by the lens.
    chair = real.chair(ph, tex); chair.location = (-1.22, -2.02, nature.ground(-1.22, -2.02)); chair.rotation_euler.z = R(-20)
    at, low, turn = (1.72, -1.98), nature.ground(1.72, -1.98) - .02, R(24); cine = real.cine(ph, tex, lambda x, y: nature.ground(at[0] + x * math.cos(turn) - y * math.sin(turn), at[1] + x * math.sin(turn) + y * math.cos(turn)) - low); cine.location = (*at, low); cine.rotation_euler.z = turn
    plug = Matrix.Translation(cine.location) @ Matrix.Rotation(turn, 4, "Z") @ Vector(cine["plug"]); back = Matrix.Rotation(turn, 3, "Z") @ Vector((0, -1, 0)); hang = [tuple(plug + back * k + Vector((0, 0, z))) for k, z in ((.200, -1.06), (.150, -.72), (.118, -.38), (.095, -.13), (.058, -.022), (.020, -.001), (-.004, 0))]
    # ---- leads: down behind the pile, over the moss and past the lens
    m = film_lamp.matrix_world; gland, off = m @ Vector(film_lamp["plug"]), (m.to_3x3() @ Vector(film_lamp["back"])).normalized(); feed = [tuple(gland + off * a + Vector((0, 0, b))) for a, b in ((-.02, .002), (.02, -.002), (.065, -.022), (.105, -.085), (.125, -.20))] + [(-2.165, .515, .16), (-2.13, .61, None), (-1.90, .71, None)]
    g = lambda x, y: nature.ground(x, y) + .036 * nature.mossy(x, y) + .004; leads = [
        ([(-.5, .5, .95), (-.55, .62, .4), (-.6, .55, None), (-.45, -.35, None), (-.85, -.95, None), (-1.12, -1.55, None), (-1.30, -2.35, None), (-1.28, -3.1, None), (-1.02, -3.85, None), (-.62, -4.6, None)], .0085), ([(.4, .55, .9), (.45, .66, .3), (.5, .5, None), (.75, -.6, None), (1.12, -1.05, None), (1.30, -1.9, None), (1.28, -2.8, None), (1.10, -3.5, None), (.78, -4.1, None), (.5, -4.7, None)], .0060),
        ([(1.0, .5, .9), (1.1, .62, .2), (1.1, .4, None), (1.25, -.75, None), (1.42, -1.5, None), (1.355, -2.38, None), (1.34, -3.2, None), (1.12, -3.95, None), (.9, -4.7, None)], .0060), ([(-1.118, .29, .860), (-1.125, .36, .848), (-1.130, .43, .802), (-1.136, .478, .745), (-1.15, .50, .40), (-1.19, .50, .06), (-1.27, .40, None), (-1.33, .20, None), (-1.30, -.45, None), (-.95, -.75, None), (-1.02, -1.35, None), (-1.22, -2.2, None), (-1.36, -3.2, None)], .0045),
        ([(2.17, .47, .66), (2.20, .57, .34), (2.32, .60, None), (2.55, .30, None), (2.75, .10, None), (2.86, .02, .18)], .0060), ([(.62, .54, .92), (.66, .64, .45), (.9, .75, None), (1.7, .92, None), (2.34, .66, None), (2.50, .34, None), (2.80, .20, None), (2.92, .10, .20)], .0085),
        ([*feed, (-1.55, .76, None), (-.8, .80, None), (.2, .82, None), (1.2, .98, None), (2.26, .84, None), (2.44, .46, None), (2.66, .32, None), (2.86, .28, .15)], .0060), ([(2.86, -.42, .15), (2.60, -.72, None), (2.05, -1.10, None), (1.88, -1.55, None), (2.02, -1.95, None), (2.03, -2.28, None), *hang], .0050)]
    gum = real.rubber(ph, "lead rubber", (.0125, .0125, .0130))
    for i, (pts, r) in enumerate(leads):
        real.lead(f"lead {i}", pts, r, gum, g, i, list(real.ROUTES.values()))
    # One set hangs in a rope slung round it, from a branch far up among the crowns, and turns a little in the wind.
    rope = Shader("rope", Base_Color=(.17, .125, .075), Roughness=.9); rope.bump(rope("TexWave", Vector=rope.at(turn=(0, .8, 0)), Scale=95, out=1), .9, .0025)
    x, y, z, turn = put["h1"]; w, h, d = SETS["h1"][1]; hung = tubes["h1"][0]; mid = Vector((x, y, z)) + hung.rotation_euler.to_matrix() @ Vector((0, d * .42, h)); knot = Vector((mid.x + .01, mid.y + .02, mid.z + .62)); far = 8.6
    swing = P.empty("swing", (knot.x, knot.y, far)); bpy.context.view_layer.update(); m = Matrix.LocRotScale(Vector((x, y, z)), hung.rotation_euler, None); hung.parent = swing; hung.matrix_basis = swing.matrix_world.inverted() @ m
    p = tv.Parts(); lift = lambda q: hung.matrix_basis @ Vector(q); up = Vector((0, 0, knot.z - far)); e = .008
    for v in (.10, .30):  # twice round the cabinet and up to the knot
        ring = [(-w / 2 - e, v, h + e), (-w / 2 - e, v, -e), (w / 2 + e, v, -e), (w / 2 + e, v, h + e)]; pts = [up]; pts += [up.lerp(lift(ring[0]), k) for k in (.35, .7, .97)]
        for a, b in zip(ring, ring[1:]):
            pts += [lift(Vector(a).lerp(Vector(b), k)) for k in (.02, .06, .5, .94, .98)]
        pts += [lift(ring[3]).lerp(up, k) for k in (.03, .3, .65, 1)]; p.tube([tuple(q) for q in pts], .0062, rope, 10)
    p.tube([(0, 0, 0), tuple(up * .5 + Vector((.012, 0, 0))), tuple(up)], .0078, rope, 10); p.tube([tuple(up + Vector(q)) for q in ((-.016, 0, -.03), (.014, .012, -.012), (-.010, -.012, .010), (.006, .004, .034))], .0135, rope, 10); p.object("rope", swing)
    lead = tv.Parts(); lead.tube([tuple(q) for q in P.smooth_path([lift((.12, d, h * .5)), lift((.16, d + .10, h * .75)), up + Vector((.03, .05, .02)), Vector((.05, .06, up.z * .7)), Vector((.02, .03, up.z * .35)), Vector((0, 0, 0))])], .0045, black, 10); lead.object("lead up", swing)
    for a, b, k in ((196, 330, 1.0), (396, 772, .72)):  # the shots that go round: a whole swing in five seconds, which is what a rope of this length takes
        for f in range(a, b, 4):
            q = (f - 201) / 120 * math.tau; swing.rotation_euler = (R(.42 * k) * math.sin(q), R(.80 * k) * math.sin(q + .6), R(5.5 * k) * math.sin(q + 1.3)); swing.keyframe_insert("rotation_euler", frame=f)
    for f in range(-4, LAST + 6, 5):
        q = f / FPS; swing.rotation_euler = (R(.28) * math.sin(q * 1.15), R(.42) * math.sin(q * 1.02 + .6), R(2.2) * math.sin(q * .8)); swing.keyframe_insert("rotation_euler", frame=f)
    # ---- the forest
    near = nature.forest(ph, not quick); real.bark(ph); real.forest_floor(ph, nature.ground, nature.mossy, nature.WATER)
    still = [o for o in s.objects if o.type == "MESH" and (o.name.endswith(" body") and not o.name.startswith("h1 ") or o.parent is table or o.parent is chair and o.name in ("chair seat", "chair frame") or o.parent in (case, flat))]; real.fallen(ph, still)
    # ---- light: the moon behind the trees on the left, a film lamp deep in the wood, the lantern
    d = bpy.data.lights.new("moon", "SUN"); d.energy, d.angle, d.color = 1.1, R(1.2), (.42, .70, .92); moon = bpy.data.objects.new("moon", d); link(moon); moon.location = (-9, 16, 14); studio.aim(moon, (0, 0, 0))
    for name, at, to, watts, colour, size, cone in (("lamp left", (-9.5, 17, 5.2), (.6, -.5, .7), 7600, (1.0, .60, .27), .22, 66), ("lamp right", (12, 20, 3.4), (-.5, 0, 1.0), 2600, (.30, .58, .74), .30, 60)):
        d = bpy.data.lights.new(name, "SPOT"); d.energy, d.color, d.shadow_soft_size, d.spot_size, d.spot_blend = watts, colour, size, R(cone), .5; ob = bpy.data.objects.new(name, d); link(ob); ob.location = at; studio.aim(ob, to)
    # A silk high over the lane and two kickers behind the sets. They light things, not the mist, so nobody sees where they hang.
    solid = bpy.data.collections.new("all but the air")
    # A black flag, as on a real set: through the needles the warm lamp just reaches one patch of ground behind the left trestle, and there it glints at random from frame to frame. Just wide enough: the path to the left of it and the bare earth to the right keep their light.
    spot = Vector((-2.62, 2.45, -.02)); away = (Vector((-9.5, 17, 5.2)) - spot).normalized(); me = bpy.data.meshes.new("flag"); me.from_pydata([(-.78, -.55, 0), (.22, -.55, 0), (.22, .62, 0), (-.78, .62, 0)], [], [(0, 1, 2, 3)]); me.materials.append(Shader("flag", Base_Color=(0, 0, 0), Roughness=1.0).mat)
    flag = bpy.data.objects.new("flag", me); s.collection.objects.link(flag); flag.location = spot + away * 1.9; flag.rotation_mode = "QUATERNION"; flag.rotation_quaternion = away.to_track_quat("Z", "Y"); flag.visible_camera = False
    for name, at, to, watts, colour, wide, deep, spread in (("silk", (.1, -2.3, 5.4), (.1, -1.0, 0), 80, (.46, .70, .96), 5.0, 3.2, 110), ("kick left", (-4.6, 3.1, 4.3), (-.7, .2, 1.4), 120, (1.0, .74, .50), 1.0, 1.0, 70), ("kick right", (4.9, 3.4, 3.9), (.9, .2, 1.3), 170, (.40, .66, .95), 1.0, 1.0, 70)):
        d = bpy.data.lights.new(name, "AREA"); d.shape, d.size, d.size_y, d.energy, d.color, d.spread = "RECTANGLE", wide, deep, watts, colour, R(spread); ob = bpy.data.objects.new(name, d); link(ob); ob.location = at; studio.aim(ob, to); ob.visible_camera = ob.visible_glossy = False; ob.light_linking.receiver_collection = solid
    d = bpy.data.lights.new("flame", "POINT"); d.energy, d.color, d.shadow_soft_size = 3.2, (1.0, .46, .13), .012; flame = bpy.data.objects.new("flame", d); link(flame); flame.location = (-1.215, -.315, top_ + .152)
    for f in range(399, 763, 2):
        q = (f - 401) / 360 * math.tau; d.energy = 3.2 * (1 + .08 * math.sin(13 * q) + .06 * math.sin(34 * q + 1) + .04 * math.sin(55 * q)); d.keyframe_insert("energy", frame=f)
    for f in range(1, LAST + 1, 2):
        d.energy = 3.2 * (1 + .10 * math.sin(f * .9) + .07 * math.sin(f * 2.3 + 1)); d.keyframe_insert("energy", frame=f)
    wick = Shader("flame", Base_Color=(0, 0, 0), Emission_Color=(1.0, .50, .16, 1), Emission_Strength=60); p = tv.Parts(); p.tube([(0, 0, .128), (0, 0, .140), (0, 0, .158), (0, 0, .172)], [.004, .0075, .005, .0008], wick, 16); ob = p.object("wick", None); ob.location = (-1.215, -.315, top_)
    s.world = bpy.data.worlds.new("night"); s.world.use_nodes = True; w = Shader("night", tree=s.world.node_tree); bg = next(n for n in w.nt.nodes if n.type == "BACKGROUND")
    up = w("SeparateXYZ", w("TexCoord", out="Generated"), out=2); dark = w.mix(w.ramp(up, -.05, .55), (.0125, .0235, .030), (.0030, .0062, .0125)); bg.inputs[1].default_value = 1.0
    # Glass and metal mirror what is behind the one who looks: a pale sky between black stems and crowns. Nothing else sees it.
    way = w("SeparateXYZ", w("TexCoord", out="Generated")).node; f = w.math; round_ = f("ARCTAN2", way.outputs[0], f("MULTIPLY", way.outputs[1], -1.0)); stems = w.ramp(w.noise(1.0, 2, .5, vec=w("CombineXYZ", f("MULTIPLY", round_, 8.5), f("MULTIPLY", up, .5), 3.3)), .46, .53); crowns = w.ramp(f("ADD", w.noise(5.5, 9, .74, vec=w("TexCoord", out="Generated")), f("MULTIPLY", up, .22)), .47, .60)
    sky = w.mix(w.ramp(up, .02, .60), (1.15, 1.34, 1.45), (.38, .60, .94)); open_ = f("MULTIPLY", f("MULTIPLY", stems, crowns), w.ramp(up, .015, .16)); seen = f("MULTIPLY", w("LightPath", out="Is Glossy Ray"), w.ramp(way.outputs[1], -.10, -.40, 0, 1)); w.put(bg.inputs[0], w.mix(f("MULTIPLY", seen, open_), dark, sky))
    # ---- mist
    me = bpy.data.meshes.new("air"); x, y0, y1, z = 34, -7, 52, 24
    me.from_pydata([(-x, y0, -2), (x, y0, -2), (x, y1, -2), (-x, y1, -2), (-x, y0, z), (x, y0, z), (x, y1, z), (-x, y1, z)], [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    m = bpy.data.materials.new("air"); m.use_nodes = True; m.node_tree.nodes.clear(); o, v = m.node_tree.nodes.new("ShaderNodeOutputMaterial"), m.node_tree.nodes.new("ShaderNodeVolumeScatter"); v.inputs["Density"].default_value, v.inputs["Anisotropy"].default_value, v.inputs["Color"].default_value = .024, .52, (.93, .97, 1, 1); m.node_tree.links.new(v.outputs[0], o.inputs["Volume"])
    me.materials.append(m); air = bpy.data.objects.new("air", me); link(air)
    for ob in s.objects:
        if ob.type == "MESH" and ob is not air:
            solid.objects.link(ob)
    # ---- the camera
    from_side = {"one take": ((1920, 810), 3.70, 1.00, Vector((.14, 0, .97)), 0), "one take reel": ((1080, 1920), 4.62, 1.10, Vector((.10, 0, 1.06)), 0)}
    for name, (shape, far, high, middle, _) in from_side.items():  # the reel stands further back, so the whole set is in the picture
        d = bpy.data.cameras.new(name); lens(d, *shape); d.clip_start, d.clip_end = .004, 200; cam = bpy.data.objects.new(name, d); link(cam); s.camera = s.camera or cam; last = None
        d.lens = 10; d.dof.aperture_fstop = 2.8; d.dof.use_dof, d.dof.aperture_blades = True, 9
        for f in range(0, LAST + 2):
            at, look, roll = flight(f, eye, middle, far, high); q = (look - at).to_track_quat("-Z", "Y"); cam.location = at
            cam.rotation_euler = (q.to_matrix() @ Matrix.Rotation(R(roll), 3, "Z")).to_euler("XYZ", last) if last else (q.to_matrix() @ Matrix.Rotation(R(roll), 3, "Z")).to_euler("XYZ"); last = cam.rotation_euler.copy()
            cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f); d.dof.focus_distance = max(.25, (eye - at).length); d.dof.keyframe_insert("focus_distance", frame=f)
    s.render.resolution_x, s.render.resolution_y = 1920, 810
    # The second shot: 50 mm, close to the set in the rope.
    d = bpy.data.cameras.new("hanging set"); d.sensor_fit, d.sensor_width, d.lens, d.clip_start, d.clip_end = "HORIZONTAL", 28.8, 50, .05, 200; near_cam = bpy.data.objects.new("hanging set", d); link(near_cam)
    aim_at = Vector((put["h1"][0] - .02, put["h1"][1] + .12, HANG + .30)); d.dof.use_dof, d.dof.aperture_fstop, d.dof.aperture_blades = True, 2.0, 9
    for f in range(196, 330, 4):
        q = (f - 201) / 120 * math.tau; near_cam.location = aim_at + Vector((-.50 + .022 * math.sin(q), -2.15 + .010 * math.sin(q + 2), -.22 + .010 * math.sin(q + 1))); near_cam.rotation_euler = (aim_at + Vector((.07, 0, .02)) - near_cam.location).to_track_quat("-Z", "Y").to_euler()
        near_cam.keyframe_insert("location", frame=f); near_cam.keyframe_insert("rotation_euler", frame=f); d.dof.focus_distance = (Vector(put["h1"][:3]) + Vector((0, 0, .2)) - near_cam.location).length; d.dof.keyframe_insert("focus_distance", frame=f)
    # The same view as somebody standing there sees it, frames 401 to 760: fifteen seconds that end where they start. The body is never
    # still: the weight goes from foot to foot, the chest lifts sixteen times a minute, the eyes rest on one set and then another, and over it
    # all lies the small unrest of a head on a neck. Each is a sum of waves with a whole number of turns in the fifteen seconds.
    dice = np.random.default_rng(35)
    def unrest(*bands):  # (first wave, last wave, how fast they fade, root mean square)
        n, amp = [], []
        for lo, hi, fade, rms in bands:
            k = np.arange(lo, hi + 1); w = k ** -float(fade); n.append(k); amp.append(w * rms * math.sqrt(2 / (w ** 2).sum()))
        n, amp = np.concatenate(n), np.concatenate(amp); at = dice.random(len(n)) * math.tau; return lambda q: float((amp * np.sin(n * q + at)).sum())
    yaw, pitch, roll = unrest((1, 6, .8, .80), (8, 34, 1.1, .13), (35, 95, .6, .012)), unrest((1, 6, .8, .40), (8, 34, 1.1, .12), (35, 95, .6, .012)), unrest((1, 6, .8, .18), (8, 34, 1.1, .05), (35, 95, .6, .004))
    side, ahead, lift = unrest((1, 6, .9, .012), (8, 30, 1.2, .0012)), unrest((1, 6, .9, .007), (8, 30, 1.2, .0008)), unrest((1, 3, .5, .0022), (8, 30, 1.2, .0009)); breath = lambda q: .0050 * math.sin(4 * q)
    for name, shape, spot, gaze in (("standing", (1920, 810), Vector((.34, eye.y - 3.82, 1.13)), Vector((.12, 0, .93))), ("standing reel", (1080, 1920), Vector((.24, eye.y - 4.55, 1.18)), Vector((.10, 0, 1.08)))):
        d = bpy.data.cameras.new(name); lens(d, *shape); d.lens, d.clip_start, d.clip_end = 10, .004, 200; d.dof.use_dof, d.dof.aperture_fstop, d.dof.aperture_blades, d.dof.focus_distance = True, 4.0, 9, (eye - spot).length; stand = bpy.data.objects.new(name, d); link(stand)
        base = (gaze - spot).to_track_quat("-Z", "Y").to_matrix()
        for f in range(399, 763):
            q = (f - 401 + 262) / 360 * math.tau  # 262: the round starts, and ends, in its calmest moment
            stand.location = spot + Vector((side(q), ahead(q), lift(q) + breath(q)))
            stand.rotation_euler = (base @ Euler((R(pitch(q) - .12 * math.sin(4 * q)), R(yaw(q)), R(roll(q))), "XYZ").to_matrix()).to_euler("XYZ"); stand.keyframe_insert("location", frame=f); stand.keyframe_insert("rotation_euler", frame=f)
    s.render.use_motion_blur, s.render.motion_blur_shutter = True, .5
    bpy.ops.wm.save_as_mainfile(filepath=out, compress=True); print("SCENE", out, os.path.getsize(out) // 1048576, "MB", len(s.objects), "objects")


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]; build(a[0], a[1], "quick" in a)
