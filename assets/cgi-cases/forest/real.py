# What makes the set look used and photographed: wood, cloth, leather, paint, scratches, dust and leaves from photographs (CC0, Poly Haven
# and ambientCG), and the two things that stand closest to the lens, the director's chair and the cine camera. Metres.
import glob
import math
import os

import bmesh
import bpy
import numpy as np

import props as P
import tv
from studio import Shader, layers, rounded

rng = np.random.default_rng(3511)
X, Y, Z = np.eye(3)
unit = lambda v: np.asarray(v, float) / np.linalg.norm(v)
soft = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


# ------------------------------------------------------------------------------------------------- photographs
def acg(ph, name, kind="Color"):
    return glob.glob(f"{ph}/acg/{name}/*_{kind}.jpg")[0].replace("\\", "/")


def haven(ph, name, kind):
    for folder in (f"{ph}/{name}/4k", f"{ph}/{name}"):
        for f in sorted(glob.glob(folder + "/*")):
            if f"_{kind}_" in os.path.basename(f) or kind == "diff" and "_albedo_" in f:
                return f.replace("\\", "/")
    raise FileNotFoundError(f"{name} {kind}")


def photo(m, path, vec, colour=False, box=True, extension="REPEAT", out=0):
    n = m.nt.nodes.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(path, check_existing=True); n.extension = extension
    if not colour:
        n.image.colorspace_settings.name = "Non-Color"
    if box:
        n.projection, n.projection_blend = "BOX", 0.2
    m.put(n.inputs[0], vec)
    return n.outputs[out]


def used(m, ph, size=0.30, edge=0.0032, nook=0.016):
    """Photographed scratches, smears and spots laid round the thing; where its edges stick out and where dirt collects. size: metres a picture covers."""
    k = {"scratch": photo(m, acg(ph, "Scratches003"), m.at(scale=(1 / size,) * 3)), "fine": photo(m, acg(ph, "Scratches005"), m.at(scale=(1.7 / size,) * 3, turn=(.3, .5, .9))),
         "smear": photo(m, acg(ph, "SurfaceImperfections008"), m.at(scale=(1 / size,) * 3, move=(.31, .17, .43))), "spots": photo(m, acg(ph, "SurfaceImperfections012"), m.at(scale=(.75 / size,) * 3, turn=(.2, 0, .4)))}
    way = m("NewGeometry", out="Normal"); k["up"] = m("SeparateXYZ", way, out=2)
    if edge:
        k["edge"] = m.ramp(m("VectorMath", m("Bevel", samples=4, Radius=edge), way, operation="DOT_PRODUCT", out=1), .84, .996, 1, 0)
    if nook:
        k["nook"] = m.ramp(m("AmbientOcclusion", samples=4, Distance=nook, out=1), .30, .82, 1, 0)
    return k


def crinkle(ph, name="crinkle paint", base=(.0165, .0172, .0180), bare=(.40, .39, .37), wear=1.0, wrinkle=1.0, size=.30):
    """The black wrinkle finish of old cameras: broken gloss, polished grey where hands have been, bare metal on the corners."""
    m = Shader(name, IOR=1.5); k = used(m, ph, size); f = m.math
    blot, low = m.noise(26, 7, .68), m.noise(5.5, 5, .6)
    out = f("ADD", f("MULTIPLY", k["edge"], .80 * wear), f("MULTIPLY", f("SUBTRACT", blot, .5), 1.55)); chip = m.ramp(out, .56, .66); thin = m.ramp(f("ADD", out, f("MULTIPLY", f("SUBTRACT", low, .5), .8)), .10, .62)
    dust = f("MULTIPLY", m.ramp(k["up"], .30, .95, .05, 1), m.ramp(k["smear"], .22, .62)); line = f("MULTIPLY", m.ramp(k["scratch"], .10, .55), .85)
    c = m.mix(f("MULTIPLY", thin, .75), base, [v * 2.9 for v in base]); c = m.mix(line, c, (.150, .146, .140)); c = m.mix(chip, c, bare)
    c = m.mix(f("MULTIPLY", k["nook"], .75), c, (.0085, .0072, .0056)); c = m.mix(f("MULTIPLY", dust, .55), c, (.105, .094, .076)); c = m.mix(m.ramp(k["spots"], .35, .9, 0, .30), c, (.12, .11, .095))
    r = f("ADD", f("ADD", .38, f("MULTIPLY", k["smear"], .34)), f("MULTIPLY", thin, -.14)); r = f("ADD", r, f("MULTIPLY", dust, .30)); r = m("Mix", chip, r, f("ADD", .26, f("MULTIPLY", k["smear"], .3)))
    m.set(Base_Color=c, Roughness=r, Metallic=f("MULTIPLY", chip, f("SUBTRACT", 1.0, dust)))
    m.bump(m("TexVoronoi", Vector=m.at(), Scale=560, feature="SMOOTH_F1"), .42 * wrinkle, .0006).bump(m.noise(190, 3, .6), .30 * wrinkle, .0007).bump(f("MULTIPLY", f("ADD", chip, f("MULTIPLY", k["scratch"], .6)), -1.0), .5, .0004)
    return m


def aged(ph, name, base=(.56, .54, .50), under=(.60, .42, .20), rough=.20, brass=.7, dull=.55, size=.17):
    """Plated metal after a long life: brushed, smeared by fingers, brass on the edges, dirt in the corners."""
    m = Shader(name, Metallic=1.0); k = used(m, ph, size, .0022, .010); f = m.math; blot = m.noise(34, 7, .66)
    worn = m.ramp(f("ADD", k["edge"], f("MULTIPLY", f("SUBTRACT", blot, .5), 1.5)), .50, .80)
    c = m.mix(f("MULTIPLY", m.ramp(blot, .42, .72), dull), base, [v * .34 for v in base]); c = m.mix(f("MULTIPLY", worn, brass), c, under); c = m.mix(f("MULTIPLY", k["nook"], .88), c, (.030, .022, .014))
    dust = f("MULTIPLY", m.ramp(k["up"], .5, .97), m.ramp(k["smear"], .3, .65)); c = m.mix(f("MULTIPLY", dust, .45), c, (.12, .105, .085))
    r = f("ADD", f("ADD", rough, f("MULTIPLY", k["smear"], .30)), f("ADD", f("MULTIPLY", k["fine"], .45), f("MULTIPLY", dust, .35)))
    m.set(Base_Color=c, Roughness=r, Metallic=f("SUBTRACT", 1.0, f("MULTIPLY", f("ADD", dust, k["nook"], clamp=True), .6)))
    m.bump(k["fine"], .35, .0002).bump(k["scratch"], .30, .0003).bump(blot, .16, .0008)
    return m


def varnished(ph, name, asset, tint, size=.62, gloss=(.16, .50), wear=1.0, dirt=1.0, raw=(1.9, 1.75, 1.55)):
    """Wood whose grain follows every single piece (the uv map "grain", in metres), under old varnish that has gone from its edges."""
    m = Shader(name, IOR=1.5); f = m.math; uv = m("Mapping", m("UVMap", uv_map="grain"), Scale=(1 / size, 1 / size, 1)); k = used(m, ph, .26, .0042, .018)
    col, nor, ru = (photo(m, haven(ph, asset, q), uv, q == "diff", False) for q in ("diff", "nor_gl", "rough"))
    own = f("ADD", .66, f("MULTIPLY", m.attr("piece"), .62)); blot = m.noise(13, 7, .66); deep = m("RGBCurve", 1.0, col).node  # more of the grain's own contrast
    cur = deep.mapping.curves[3]; cur.points[0].location, cur.points[1].location = (.10, 0), (.86, 1); deep.mapping.update()
    c = m("MixRGB", 1.0, m("MixRGB", 1.0, deep.outputs[0], (*tint, 1), blend_type="MULTIPLY"), m("CombineXYZ", own, own, own), blend_type="MULTIPLY")
    c = m("MixRGB", f("MULTIPLY", m.ramp(blot, .46, .74), .55), c, (.42, .36, .31, 1), blend_type="MULTIPLY")  # where the varnish has darkened
    worn = m.ramp(f("ADD", f("MULTIPLY", k["edge"], .72 * wear), f("MULTIPLY", f("SUBTRACT", blot, .5), 1.35)), .46, .66); bare = m("MixRGB", 1.0, m("MixRGB", 1.0, deep.outputs[0], (*[a * b for a, b in zip(tint, raw)], 1), blend_type="MULTIPLY"), (.92, .96, 1.0, 1), blend_type="MULTIPLY")
    c = m.mix(f("MULTIPLY", worn, .82), c, bare); c = m.mix(f("MULTIPLY", m.ramp(k["scratch"], .12, .6), .55), c, bare)
    c = m.mix(m.attr("end"), c, m("MixRGB", 1.0, c, (.30, .27, .24, 1), blend_type="MULTIPLY")); c = m.mix(f("MULTIPLY", k["nook"], .80 * dirt), c, (.0095, .0072, .0050))
    dust = f("MULTIPLY", m.ramp(k["up"], .45, .97), m.ramp(k["smear"], .30, .66)); c = m.mix(f("MULTIPLY", dust, .34 * dirt), c, (.100, .086, .064)); c = m.mix(m.ramp(k["spots"], .40, .95, 0, .28), c, (.13, .115, .09))
    r = f("ADD", m.ramp(ru, .15, .85, *gloss), f("ADD", f("MULTIPLY", worn, .26), f("MULTIPLY", dust, .30)))
    m.set(Base_Color=c, Roughness=r, Coat_Weight=f("MULTIPLY", .62, f("SUBTRACT", 1.0, f("ADD", worn, dust, clamp=True))), Coat_Roughness=f("ADD", .10, f("MULTIPLY", k["smear"], .30)))
    m.normal = m("NormalMap", .85, nor); m.set(Normal=m.normal); m.bump(f("MULTIPLY", m("SeparateColor", col), 1.0), .30, .0006).bump(f("MULTIPLY", k["scratch"], -1.0), .35, .0005).bump(blot, .10, .0015)
    return m


def duck(ph, mark=None, name="canvas", base=(.0215, .0225, .0235), faded=(.074, .073, .069)):
    """Heavy cotton: woven, sun-bleached where it stands up, stained by rain, and printed. uv "cloth" is in metres, "print" lies over the mark."""
    m = Shader(name, IOR=1.45, Roughness=.92, Sheen_Weight=.22, Sheen_Roughness=.45, Specular_IOR_Level=.30); f = m.math; at = m("UVMap", uv_map="cloth")
    near = m("Mapping", at, Scale=(4.6, 4.6, 1)); weave, nor = photo(m, haven(ph, "rough_linen", "disp"), near, box=False), photo(m, haven(ph, "rough_linen", "nor_gl"), near, box=False)
    slub = photo(m, haven(ph, "rough_linen", "diff"), m("Mapping", at, Scale=(1.55, 1.55, 1)), box=False)  # thicker and thinner threads
    stain, spots = photo(m, acg(ph, "SurfaceImperfections008"), m("Mapping", at, Scale=(2.1, 2.1, 1), Location=(.37, .22, 0)), box=False), photo(m, acg(ph, "SurfaceImperfections013"), m("Mapping", at, Scale=(2.6, 2.6, 1), Location=(.1, .6, 0)), box=False)
    up = m("SeparateXYZ", m("NewGeometry", out="Normal"), out=2); fold = m.attr("fold"); blot = m.noise(7, 7, .66)
    fade = m.ramp(f("ADD", f("ADD", f("MULTIPLY", fold, .42), f("MULTIPLY", stain, .85)), f("MULTIPLY", f("SUBTRACT", blot, .5), .9)), .22, 1.0)
    c = m.mix(fade, base, faded); c = m("MixRGB", 1.0, c, m("CombineXYZ", *[m.ramp(slub, .25, .75, .62, 1.38)] * 3), blend_type="MULTIPLY"); c = m("MixRGB", 1.0, c, m("CombineXYZ", *[m.ramp(weave, .25, .75, .66, 1.26)] * 3), blend_type="MULTIPLY")
    if mark:
        a = photo(m, mark, m("UVMap", uv_map="print"), True, False, "CLIP", 1); crack = m.ramp(f("ADD", f("ADD", m.noise(70, 7, .72), f("MULTIPLY", weave, .42)), f("MULTIPLY", stain, .35)), .40, .62, .56, 1)
        ink = f("MULTIPLY", a, f("MULTIPLY", crack, f("SUBTRACT", 1.0, f("MULTIPLY", m.attr("hem"), .25)))); c = m.mix(f("MULTIPLY", ink, .97), c, m.mix(stain, (.72, .71, .66), (.52, .505, .45))); m.set(Roughness=f("SUBTRACT", .92, f("MULTIPLY", ink, .26)))
    dust = f("MULTIPLY", m.ramp(up, .35, .95), m.ramp(stain, .30, .66)); c = m.mix(f("MULTIPLY", dust, .42), c, (.115, .100, .076)); c = m.mix(m.ramp(spots, .22, .75, 0, .35), c, (.15, .135, .105)); c = m.mix(f("MULTIPLY", m.attr("hem"), .35), c, base)
    nook = m.ramp(m("AmbientOcclusion", samples=4, Distance=.014, out=1), .30, .85, 1, 0); m.set(Base_Color=m.mix(f("MULTIPLY", nook, .55), c, (.008, .007, .006)))
    m.normal = m("NormalMap", 1.0, nor); m.set(Normal=m.normal); m.bump(slub, .40, .0009).bump(m.noise(36, 5, .6), .30, .0022)
    return m


def leather(ph, name="leather", tint=(.42, .34, .30)):
    m = Shader(name, IOR=1.5); v = m.at(scale=(6, 6, 6)); k = used(m, ph, .12, .003, .010); f = m.math
    c = m("MixRGB", 1.0, photo(m, haven(ph, "brown_leather", "diff"), v, True), (*tint, 1), blend_type="MULTIPLY"); c = m.mix(f("MULTIPLY", k["edge"], .5), c, (.17, .105, .06)); c = m.mix(f("MULTIPLY", k["nook"], .7), c, (.010, .007, .005))
    m.set(Base_Color=c, Roughness=f("ADD", .34, f("MULTIPLY", k["smear"], .35)), Coat_Weight=.15, Coat_Roughness=.3); m.normal = m("NormalMap", .9, photo(m, haven(ph, "brown_leather", "nor_gl"), v)); m.set(Normal=m.normal)
    return m


def rubber(ph, name="rubber", base=(.013, .013, .014)):
    m = Shader(name, IOR=1.5); k = used(m, ph, .22, 0, .012); f = m.math; dust = f("MULTIPLY", m.ramp(k["up"], -.2, .9, .15, 1), m.ramp(k["smear"], .25, .65))
    c = m.mix(f("MULTIPLY", dust, .55), base, (.085, .075, .058)); m.set(Base_Color=m.mix(f("MULTIPLY", k["nook"], .6), c, (.007, .006, .005)), Roughness=f("ADD", .46, f("MULTIPLY", k["smear"], .4))); m.bump(m.noise(260, 3), .25, .0003)
    return m


# ------------------------------------------------------------------------------------------------- shapes
def facing(at, out, up=(0, 0, 1)):
    """A frame at `at` whose Z points `out` and whose Y points as near `up` as it can."""
    z = unit(out); x = np.cross(up, z); x = unit(x if np.linalg.norm(x) > 1e-4 else np.cross((0, 1, 0), z)); m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, np.cross(z, x), z, at
    return m


class Made:
    """Collects the pieces of one thing. Every piece keeps a number of its own, and where the grain lies on it."""

    def __init__(self):
        self.V, self.L, self.S, self.M, self.U, self.A, self.E, self.mats, self.n, self.frame = [], [], [], [], [], [], [], [], 0, None

    def raw(self, v, loops, sizes, mat, uv=None, end=0.0):
        v = np.asarray(v, float).reshape(-1, 3); loops, sizes = np.asarray(loops, np.int64).ravel(), np.asarray(sizes, np.int64).ravel()
        if self.frame is not None:
            v = v @ self.frame[:3, :3].T + self.frame[:3, 3]
        if mat not in self.mats:
            self.mats.append(mat)
        self.V.append(v); self.L.append(loops + self.n); self.S.append(sizes); self.M.append(np.full(len(sizes), self.mats.index(mat))); self.U.append(np.zeros((len(loops), 2)) if uv is None else np.asarray(uv, float).reshape(-1, 2))
        self.A.append(np.full(len(v), rng.random())); self.E.append(np.broadcast_to(np.asarray(end, float).ravel(), len(v)).copy()); self.n += len(v)

    def grid(self, p, mat, closed=True, first=False, last=False, u=None, w=None, end=0.0):
        """Rows of points along the piece; u per row and w per column (one more than there are when closed) are metres of grain."""
        p = np.asarray(p, float); rows, cols = p.shape[:2]; a = np.arange(rows * cols).reshape(rows, cols); on, to = (a, np.roll(a, -1, 1)) if closed else (a[:, :-1], a[:, 1:]); quads = np.stack([on[:-1], to[:-1], to[1:], on[1:]], -1).reshape(-1, 4); uv = None
        if u is not None:
            k = on.shape[1]; i, j = np.meshgrid(np.arange(rows - 1), np.arange(k), indexing="ij"); u, w = np.asarray(u, float), np.asarray(w, float); uv = np.stack([np.stack([u[i], u[i], u[i + 1], u[i + 1]], -1), np.stack([w[j], w[j + 1], w[j + 1], w[j]], -1)], -1).reshape(-1, 2)
        loops, sizes = [quads.ravel()], [np.full(len(quads), 4)]
        for ring, yes in ((a[0][::-1], first), (a[-1], last)):
            if yes:
                loops.append(ring); sizes.append([cols]); uv = uv if uv is None else np.concatenate([uv, np.stack([np.full(cols, u[0]), w[:cols]], 1)])
        self.raw(p, np.concatenate(loops), np.concatenate(sizes), mat, uv, end if np.ndim(end) == 0 else np.repeat(np.asarray(end, float), cols))

    def timber(self, a, b, wide, thick, side, mat, r=.0045, nose=.003, plan=0.0, step=.012, wob=.0005):
        """A length of wood from a to b, its width along `side`. The corners are rounded by r, the ends by `nose`; `plan` cuts the ends round, seen from above."""
        a, b = np.asarray(a, float), np.asarray(b, float); long = np.linalg.norm(b - a); way = (b - a) / long; s = np.asarray(side, float); s = unit(s - way * (s @ way)); t = np.cross(way, s); ring = tv.outline(wide, thick, min(r, thick * .49, wide * .49))
        e = np.concatenate([nose * (1 - np.cos(np.linspace(0, math.pi / 2, 5))), plan * (1 - np.cos(np.linspace(.12, math.pi / 2, 16))) + nose if plan else [], np.linspace(max(plan, nose) + nose, long / 2, max(3, int(long / 2 / step)))]); e = np.unique(np.round(e, 6)); x = np.concatenate([e, (long - e)[::-1][1:]]); off = np.minimum(x, long - x)
        tight = np.where(off < nose, nose - np.sqrt(np.maximum(0, nose ** 2 - (nose - off) ** 2)), 0) if nose else np.zeros_like(x); k = wide / 2 * np.ones_like(x)
        if plan:
            k = np.where(off < plan, np.sqrt(np.maximum(1e-9, 1 - ((plan - off) / plan) ** 2)) * wide / 2, wide / 2); k = np.maximum(k, wide * .05)
        fs, ft = np.maximum((k - tight) / (wide / 2), .02), np.maximum((thick / 2 - tight) / (thick / 2), .02); seed = rng.random(4) * 40
        bend = wob * (np.sin(x * 9 + seed[0]) + .5 * np.sin(x * 23 + seed[1])); bend2 = wob * (np.sin(x * 7 + seed[2]) + .5 * np.sin(x * 19 + seed[3])); mid = a + x[:, None] * way
        p = mid[:, None] + (ring[None, :, :1] * fs[:, None, None] + bend[:, None, None]) * s + (ring[None, :, 1:] * ft[:, None, None] + bend2[:, None, None]) * t
        round_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.vstack([ring, ring[:1]]), axis=0), axis=1))]); o = rng.random(2) * 3
        self.grid(p, mat, True, True, True, x + o[0], round_ + o[1], end=np.where(off < nose * .6 + 1e-5, 1.0, 0.0))

    def slab(self, lo, hi, r, mat, seg=3):
        """A box with all its edges rounded."""
        lo, hi = np.minimum(lo, hi).astype(float), np.maximum(lo, hi).astype(float); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            v.co = (np.array(v.co) + .5) * (hi - lo) + lo
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(r, (hi - lo).min() * .48), segments=seg, profile=.5, affect="EDGES", clamp_overlap=True); bm.verts.index_update()
        self.raw([v.co[:] for v in bm.verts], [v.index for f in bm.faces for v in f.verts], [len(f.verts) for f in bm.faces], mat); bm.free()

    def plate(self, ring, deep, mat, edge=.001, steps=3, base=0.0):
        """Cut to `ring` in the frame's plane and standing `deep` out of it, its front edge softened."""
        ring = np.asarray(ring, float); mid = ring.mean(0); half = np.abs(ring - mid).max(0); rows = [(1, 1, base), (1, 1, base + deep - edge)]
        for i in range(1, steps + 1):
            t = i / steps * math.pi / 2; k = 1 - edge * (1 - math.cos(t)) / half; rows.append((k[0], k[1], base + deep - edge * (1 - math.sin(t))))
        self.grid(np.stack([np.column_stack([mid + (ring - mid) * (kx, ky), np.full(len(ring), h)]) for kx, ky, h in rows]), mat, True, False, True)

    def lathe(self, corners, mat, segs=64, grip=None, first=False, last=False):
        """Corner points (radius, height, rounding) turned round the frame's Z. grip = (how many, how deep, from height, to height) cuts notches."""
        prof, _ = rounded([(*c, 0) if len(c) == 2 else c for c in corners], 3); t = np.arange(segs) / segs * math.tau; r = np.repeat(np.maximum(prof[:, :1], 0), segs, 1)
        if grip:
            n, deep, a, b = grip; r = r - deep * ((prof[:, 1:] >= a - 1e-9) & (prof[:, 1:] <= b + 1e-9)) * soft(np.cos(t * n), -.35, .35)
        self.grid(np.stack([r * np.cos(t), r * np.sin(t), np.repeat(prof[:, 1:], segs, 1)], -1), mat, True, first, last)

    def rod(self, pts, r, mat, segs=16, closed_ends=True):
        pts = np.asarray(pts, float); way = np.gradient(pts, axis=0); way /= np.linalg.norm(way, axis=1, keepdims=True); s = np.cross(way, (.12, .33, 1.0)); s /= np.linalg.norm(s, axis=1, keepdims=True); t = np.cross(way, s); a = np.arange(segs) / segs * math.tau; r = np.broadcast_to(r, len(pts))
        self.grid(pts[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * s[:, None] + np.sin(a)[None, :, None] * t[:, None]), mat, True, closed_ends, closed_ends)

    def bolt(self, at, out, r, mat, dark, washer=0.0, dome=.45, slot=True):
        """A screw head standing out of a surface, with its slot turned as it happened to stop."""
        keep = self.frame; self.frame = facing(at, out, unit(rng.normal(size=3))) if keep is None else keep @ facing(at, out, unit(rng.normal(size=3))); h = r * dome
        if washer:
            self.lathe([(washer * .99, -.0004), (washer, .0011, .0004), (r, .0012)], mat, 32); self.frame = self.frame @ np.array([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, .0010], [0, 0, 0, 1.0]])
        self.lathe([(r, -.0003), (r, h * .45, r * .12), (r * .72, h * .92, r * .2), (0, h)], mat, 28)
        if slot:
            self.slab((-r * .80, -r * .13, h * .60), (r * .80, r * .13, h * 1.03), r * .03, dark, 1)
        self.frame = keep

    def text(self, body, size, mat, at=(0, 0), h=.0002, font="bahnschrift.ttf", spacing=1.05):
        path = rf"C:\Windows\Fonts\{font}"; cu = bpy.data.curves.new("t", "FONT"); cu.body, cu.font, cu.size, cu.align_x, cu.align_y, cu.space_character, cu.resolution_u = body, bpy.data.fonts.load(path, check_existing=True), size, "CENTER", "CENTER", spacing, 3
        ob = bpy.data.objects.new("t", cu); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        self.raw([(v.co.x + at[0], v.co.y + at[1], h) for v in me.vertices], [i for p in me.polygons for i in p.vertices], [len(p.vertices) for p in me.polygons], mat); bpy.data.objects.remove(ob); bpy.data.curves.remove(cu); bpy.data.meshes.remove(me)

    def object(self, name, parent=None, sharp=36):
        V, L, S, M, U, A, E = map(np.concatenate, (self.V, self.L, self.S, self.M, self.U, self.A, self.E)); me = bpy.data.meshes.new(name)
        me.vertices.add(len(V)); me.vertices.foreach_set("co", V.astype(np.float32).ravel()); me.loops.add(len(L)); me.loops.foreach_set("vertex_index", L.astype(np.int32)); me.polygons.add(len(S)); me.polygons.foreach_set("loop_start", np.concatenate([[0], np.cumsum(S)[:-1]]).astype(np.int32))
        me.polygons.foreach_set("material_index", M.astype(np.int32)); me.polygons.foreach_set("use_smooth", np.ones(len(S), bool)); me.uv_layers.new(name="grain").data.foreach_set("uv", U.astype(np.float32).ravel())
        for key, data in (("piece", A), ("end", E)):
            me.attributes.new(key, "FLOAT", "POINT").data.foreach_set("value", data.astype(np.float32))
        me.update(calc_edges=True); me.validate(); me.set_sharp_from_angle(angle=math.radians(sharp))
        for m in self.mats:
            me.materials.append(m.mat if isinstance(m, Shader) else m)
        ob = bpy.data.objects.new(name, me); ob.parent = parent; bpy.context.scene.collection.objects.link(ob)
        return ob


def cloth(name, p, mat, parent, at, fold, hem=0.0, prints=None, thick=.0011):
    """A sheet of cloth through a grid of points; `at` is where its threads lie (metres), `fold` how far a place stands up, -1 to 1."""
    rows, cols = p.shape[:2]; a = np.arange(rows * cols).reshape(rows, cols); q = np.stack([a[:-1, :-1], a[:-1, 1:], a[1:, 1:], a[1:, :-1]], -1).reshape(-1, 4); me = bpy.data.meshes.new(name)
    me.vertices.add(rows * cols); me.vertices.foreach_set("co", p.astype(np.float32).ravel()); me.loops.add(q.size); me.loops.foreach_set("vertex_index", q.astype(np.int32).ravel()); me.polygons.add(len(q)); me.polygons.foreach_set("loop_start", np.arange(0, q.size, 4, dtype=np.int32)); me.polygons.foreach_set("use_smooth", np.ones(len(q), bool))
    for key, uv in (("cloth", at), ("print", prints)):
        if uv is not None:
            me.uv_layers.new(name=key).data.foreach_set("uv", uv.reshape(-1, 2)[q.ravel()].astype(np.float32).ravel())
    for key, data in (("fold", fold), ("hem", hem)):
        me.attributes.new(key, "FLOAT", "POINT").data.foreach_set("value", np.broadcast_to(data, (rows, cols)).astype(np.float32).ravel())
    me.update(calc_edges=True); me.materials.append(mat.mat); ob = bpy.data.objects.new(name, me); ob.parent = parent; bpy.context.scene.collection.objects.link(ob); s = ob.modifiers.new("thick", "SOLIDIFY"); s.thickness, s.offset = thick, 0
    return ob


def seam(q, p, out, thread, pitch=.0042, long=.0029, wide=.0008, lift=.0011):
    """Stitches along a line of points; `out` is which way the cloth faces there."""
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); at = np.arange(pitch, d[-1] - pitch, pitch) + rng.normal(0, .00016, max(0, len(np.arange(pitch, d[-1] - pitch, pitch))))
    get = lambda s, k: np.stack([np.interp(s, d, k[:, i]) for i in range(3)], 1); mid, n = get(at, p), get(at, out); way = get(at + 1e-4, p) - get(at - 1e-4, p); way /= np.linalg.norm(way, axis=1, keepdims=True); n /= np.linalg.norm(n, axis=1, keepdims=True); side = np.cross(n, way)
    side = side * np.cos(.10) + way * np.sin(.10); c = mid + n * lift; v = np.stack([c - way * long / 2 - n * .0007, c - side * wide / 2, c + way * long / 2 - n * .0007, c + side * wide / 2, c + n * .00035], 1); k = len(at); b = np.arange(k)[:, None] * 5
    q.raw(v.reshape(-1, 3), (np.concatenate([b + (0, 1, 4), b + (1, 2, 4), b + (2, 3, 4), b + (3, 0, 4)], 1)).ravel(), np.full(k * 4, 3), thread)


def normals(p):
    n = np.cross(np.gradient(p, axis=1), np.gradient(p, axis=0)); return n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)


# ------------------------------------------------------------------------------------------------- the chair
def chair(ph, tex):
    """A director's chair that has been on location for years: shaped timber, steel fittings, sewn canvas with a printed back. It keeps the measures of the first one."""
    root = P.empty("chair"); q = Made(); w, d = .56, .42; wood = varnished(ph, "chair wood", "teak_veneer", (.345, .280, .240), .55, dirt=1.35); steel = aged(ph, "chair fittings", (.47, .44, .39)); dark = Shader("slot", Base_Color=(.006, .005, .004), Roughness=.8)
    ya, yb = -d / 2 + .010, d / 2 - .010; lean = (np.array((0, -d / 2 - .035, .962)), np.array((0, ya, .672)))
    for s in (-1, 1):
        x = s * w / 2
        q.timber((x, -d / 2 - .040, .0165), (x, d / 2 + .040, .0165), .037, .033, X, wood, .007, .010); q.timber((x, -d / 2 - .024, .4350), (x, d / 2 + .024, .4350), .037, .032, X, wood, .005, .005)
        q.timber((x, -d / 2 - .052, .6665), (x, d / 2 + .042, .6665), .060, .0215, X, wood, .0075, .006, .026)
        for y in (ya, yb):
            q.timber((x, y, .448), (x, y, .658), .036, .023, Y, wood, .0055, .001); q.bolt((x, y, .6772), Z, .0050, steel, dark, dome=.18); q.bolt((x + s * .0184, y, .435), X * s, .0052, steel, dark, .0090)
        top, foot = lean[0] + X * x * 1.012, lean[1] + X * x; q.timber(foot, top, .033, .0205, Y, wood, .0075, .008)
        for k in (-1, 1):  # a steel fork holds the post to the arm
            c = x + k * .0123; q.slab((c - .0010, ya - .0165, .6765), (c + .0010, ya + .0165, .7200), .0008, steel, 2); q.bolt((c + k * .0010, ya - .004, .7065), X * k, .0055, steel, dark, .0080)
        q.slab((x - .022, ya - .024, .6768), (x + .022, ya + .024, .6786), .0008, steel, 2)
    for y in (-d / 2 + .05, d / 2 - .05):
        for s in (-1, 1):
            a, b = np.array((-s * (w / 2 - .012), y + s * .0105, .024)), np.array((s * (w / 2 - .012), y + s * .0105, .428)); way = unit(b - a); q.timber(a, b, .035, .0175, np.cross(way, Y), wood, .0050, .004)
            for c in (a + way * .018, b - way * .018):
                q.bolt(c + Y * s * .0089, Y * s, .0056, steel, dark, .0092)
        for s in (-1, 1):
            q.bolt((0, y + s * .0195, .226), Y * s, .0074, steel, dark, .0118, slot=False)
    q.object("chair frame", root)
    # The seat: hung between the rails, hollowed by everyone who has sat in it, pulled at its corners.
    canvas, thread = duck(ph, f"{tex}/mark.png"), Shader("thread", Base_Color=(.135, .125, .105), Roughness=.85); t = Made(); nu, nv = 190, 130; u, v = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(-1, 1, nv)); half = w / 2 - .006
    h = 0
    for k, (wave, big) in enumerate(((7.5, .0021), (13, .0013), (22, .0007))):
        for s in (-1, 1):
            h = h + big * np.exp(-(1 - s * u) / (.30 - .06 * k)) * np.sin(v * wave + rng.random() * 6.28 + s * u * 1.3) * (.35 + .65 * np.abs(v))
    for a in (-1, 1):
        for b in (-1, 1):
            r = np.hypot(u - a, (v - b) * .75) + 1e-6; g = np.arctan2((v - b) * -b * .75, (u - a) * -a); h = h + .0030 * np.exp(-r / .55) * np.cos(8.5 * g + rng.random() * 6) * soft(r, .02, .22)
    h = h + .0014 * layers(u * w / 2, v * d / 2, 9, 4, .55, 81, True) - .0008; sag = -.036 * (1 - u ** 2) * (1 - .30 * v ** 2) - .010 * np.exp(-(u / .46) ** 2 - ((v + .10) / .55) ** 2)
    over = soft(np.abs(u), .965, 1.0); seat = np.stack([u * half + np.sign(u) * over * .004, v * (d / 2 + .004 * (1 - u ** 2) * 0 - .007 * (1 - u ** 2)), .4535 + sag + h - over * .0055], -1); at = np.stack([u * half + .7, v * d / 2 + .4], -1)
    hems = soft(np.abs(v), .895, .915); cloth("chair seat", seat, canvas, root, at, np.clip(h / .0028, -1, 1), hems, np.full((nv, nu, 2), 3.0)); n = normals(seat); n = n * np.sign(n[..., 2:])
    for s in (-1, 1):  # the hems, folded twice and sewn twice
        k = np.flatnonzero((s * v[:, 0] > .895)); pad = seat[k] + n[k] * (.0010 + .0007 * np.sin(np.linspace(0, math.pi, len(k)))[:, None, None]); cloth(f"chair seat hem {s}", pad, canvas, root, at[k] + .13, np.clip(h[k] / .0028, -1, 1) + .4, .5, np.full((len(k), nu, 2), 3.0), .0012)
        for e in (.918, .975):
            j = np.argmin(np.abs(v[:, 0] - s * e)); seam(t, seat[j, 4:-4], n[j, 4:-4], thread, lift=.0024)
    # The back: a sleeve round each post, stretched between them and gone slack in the middle, the mark printed on its outside.
    nv = 96; zz = np.linspace(.753, .937, nv); vv = np.linspace(-1, 1, nv); post = lambda z: lean[1] + (lean[0] - lean[1]) * ((z - lean[1][2]) / (lean[0][2] - lean[1][2])); xp = w / 2 * 1.006; a, b, c = .0103 + .0021, .0165 + .0021, .0080
    mid = np.linspace(-1, 1, 170); corner = np.linspace(0, math.pi / 2, 7); P2, F, M2, wide_ = [], [], [], []
    arcs = [(xp + a - c + c * math.sin(g), -b + c - c * math.cos(g)) for g in corner] + [(xp + a - c + c * math.cos(g), b - c + c * math.sin(g)) for g in corner] + [(xp - a + .002, b), (xp - .030, b - .013), (xp - .049, -.0145)]
    pull = [(rng.random() * 6.28, rng.random() * 6.28) for _ in range(3)]
    for z, y in zip(zz, vv):
        f = .0030 * np.exp(-(mid / .72) ** 2) * np.sin((y * .5 + .5 + .30 * mid ** 2) * math.tau * 2.1 + .7) * (1 - .4 * y * y) + .0012 * np.sin((y * .5 - .4 * mid) * 9 + 1.7) * np.exp(-((mid - .35) / .4) ** 2)
        for k, (p0, p1) in enumerate(pull):
            f = f + (.0019, .0012, .0007)[k] * (np.exp(-(1 - mid) / .26) * np.sin(y * (5.5, 11, 19)[k] + p0) + np.exp(-(1 + mid) / .26) * np.sin(y * (6.1, 12, 21)[k] + p1))
        f = f + .0012 * layers(mid * w / 2, np.full_like(mid, z), 10, 4, .55, 53, True) - .0007; f = f * soft(1 - np.abs(mid), 0, .03); yp = post(z)[1]; slack = (.026 + .006 * (1 - y * y)) * (1 - mid ** 2)
        side = np.array(arcs); line = np.concatenate([np.stack([-side[::-1, 0], side[::-1, 1]], 1), np.stack([mid * xp, -b - slack - f], 1), side]); P2.append(np.column_stack([line[:, 0], line[:, 1] + yp, np.full(len(line), z + .0045 * (1 - np.clip(line[:, 0] / xp, -1, 1) ** 2) * y)])); F.append(np.concatenate([np.zeros(len(side)), f, np.zeros(len(side))]))
        M2.append(line); wide_.append(np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]))
    back, F = np.array(P2), np.array(F); at = np.stack([np.array(wide_), np.repeat(zz[:, None], back.shape[1], 1)], -1); mark = np.stack([back[..., 0] / .345 + .5, (back[..., 2] - .845) / .148 + .5], -1); k0 = len(arcs); front = np.ones(back.shape[1], bool); front[:k0 - 1] = front[-k0 + 1:] = False; mark[:, ~front] = 3.0
    hem = np.repeat(soft(np.abs(vv), .885, .905)[:, None], back.shape[1], 1); cloth("chair back", back, canvas, root, at, np.clip(F / .0032, -1, 1), hem, mark); n = normals(back); n = n * np.where((n * np.array((0, -1.0, 0))).sum(-1, keepdims=True)[:, back.shape[1] // 2:back.shape[1] // 2 + 1] > 0, 1, -1)
    for s in (-1, 1):
        k = np.flatnonzero(s * vv > .885); pad = back[k] + n[k] * (.0010 + .0007 * np.sin(np.linspace(0, math.pi, len(k)))[:, None, None]); cloth(f"chair back hem {s}", pad, canvas, root, at[k] + .21, np.clip(F[k] / .0032, -1, 1) + .4, .5, np.where(mark[k] > 2, mark[k], 3.0), .0012)
        for e in (.905, .965):
            j = np.argmin(np.abs(vv - s * e)); seam(t, back[j, k0:-k0], n[j, k0:-k0], thread, lift=.0024)
        for off in (.040, .046):  # the sleeve's own two rows
            j = k0 + int(np.argmin(np.abs(mid * xp - s * (xp - off)))); seam(t, back[3:-3, j], n[3:-3, j], thread, lift=.0010)
    t.object("chair stitches", root)
    return root


# ------------------------------------------------------------------------------------------------- the cine camera
def eight(c1, c2, r, melt=.010, n=300):
    """The outline of two round film chambers cast in one, seen from the side."""
    m = (c1 + c2) / 2; t = np.arange(n) / n * math.tau; way = np.stack([np.cos(t), np.sin(t)], 1); lo, hi = np.zeros(n), np.full(n, .4)
    for _ in range(40):
        k = (lo + hi) / 2; p = m + way * k[:, None]; f = -melt * np.logaddexp(-(np.linalg.norm(p - c1, axis=1) - r) / melt, -(np.linalg.norm(p - c2, axis=1) - r) / melt); lo, hi = np.where(f < 0, k, lo), np.where(f < 0, hi, k)
    return m + way * lo[:, None]


def cine(ph, tex, ground=None):
    """A studio film camera of the forties on a metal tripod. x is its right, y its front; ground(x, y) is the floor's height in its own measure."""
    root = P.empty("cine camera"); q = Made(); paint, worn = crinkle(ph), crinkle(ph, "worn paint", (.0150, .0155, .0165), wear=1.35, wrinkle=.55, size=.22); nickel, alloy = aged(ph, "nickel"), aged(ph, "alloy", (.40, .40, .395), (.55, .54, .52), .30, .5, .7, .24)
    dark, gum = Shader("camera slot", Base_Color=(.004, .004, .004), Roughness=.85), rubber(ph); ink = Shader("white paint", Roughness=.55); ink.set(Base_Color=ink.mix(ink.ramp(ink.noise(420, 4, .7), .38, .62), (.30, .295, .27), (.66, .65, .60))); black_ink = Shader("engraving", Base_Color=(.010, .010, .010), Roughness=.6)
    red = Shader("signal red", Base_Color=(.30, .012, .008), Roughness=.35, Coat_Weight=.4); cream = Shader("dial", Base_Color=(.55, .51, .41), Roughness=.45, Coat_Weight=1.0, Coat_Roughness=.04); L = -.055
    left = lambda y, z, x=L: facing((x, y, z), -X); rear = lambda x, z, y=-.110: facing((x, y, z), -Y); ahead = lambda y, x=0.0, z=1.385: facing((x, y, z), Y)
    def on(frame, *a, **k): q.frame = frame; return q
    # ---- the body: a cast box, its door on the operator's side
    q.slab((-.055, -.110, 1.300), (.055, .130, 1.470), .0085, paint, 5); q.slab((-.0585, -.1135, 1.2935), (.0585, .1335, 1.3025), .0022, worn, 3)
    ring = tv.outline(.205, .142, .015); on(left(.010, 1.385)).plate(ring * 1.022, .0006, dark, .0002); q.plate(ring, .0040, paint, .0014, 4); face = L - .0040
    q.plate(tv.outline(.193, .130, .011), .0004, worn, .0002, base=.0040)
    for y in (-.050, .070):  # hinges
        for i in range(3):
            q.frame = facing((face + .0006, y + (i - 1) * .0125 - .0058, 1.3150), Y); q.lathe([(0, 0), (.0040, 0, .0006), (.0040, .0116, .0006), (0, .0116)], nickel, 20)
        q.frame = None; q.slab((face - .0010, y - .019, 1.3155), (face + .001, y + .019, 1.3290), .0008, nickel, 2)
        for i in (-1, 1): q.bolt((face - .0010, y + i * .012, 1.3230), -X, .0024, nickel, dark)
    q.frame = None
    for y, z in ((-.100, 1.313), (.121, 1.313), (-.100, 1.457), (.121, 1.457), (-.100, 1.385), (.1215, 1.385)): q.bolt((L, y, z), -X, .0040, nickel, dark)
    # the plate with the footage counter and the door's lock
    plate = left(-.0575, 1.385, face - .0004); on(plate).plate(tv.outline(.054, .118, .005), .0018, alloy, .0007); up_ = .0018
    q.plate(tv.outline(.040, .0175, .003, 0, .038), .0052, worn, .0010, base=up_ - .0004); q.plate(tv.outline(.0335, .0115, .0014, 0, .038), .0004, dark, .0002, base=up_ + .0046); q.text("0 4 2 7", .0092, ink, (0, .0380), up_ + .0053); q.text("FEET", .0050, black_ink, (0, .0225), up_ + .0002); q.text("LOCK          OPEN", .0040, black_ink, (0, -.0030), up_ + .0002, spacing=1.0)
    q.frame = plate @ facing((0, -.026, up_), Z, Y); q.lathe([(.0190, 0), (.0190, .0026, .0008), (.0160, .0032, .0006)], nickel, 48); q.lathe([(.0148, .003), (.0148, .0150, .0014), (.0118, .0163, .0008), (.0100, .0150, .0005), (0, .0150)], worn, 144, (24, .0011, .0045, .0140)); q.slab((-.0010, .0015, .0149), (.0010, .0112, .0158), .0002, ink, 1)
    q.frame = None
    for y in (-.0225, .0225):
        for z in (-.0535, .0535): q.bolt((face - .0022, -.0575 + y, 1.385 + z), -X, .0025, nickel, dark)
    # the finder along the top of the door, with its rubber cup
    c = (face - .0190, 0, 1.4490); f = facing((c[0], .092, c[2]), -Y); on(f)
    q.lathe([(.0125, .006), (.0150, 0, .0006), (.0182, 0, .0008), (.0182, .012, .001), (.0148, .022, .002), (.0140, .030)], worn, 56); q.lathe([(0, .0062), (.0128, .0062)], Shader("finder glass", Base_Color=(.006, .008, .012), Roughness=.04, Coat_Weight=1.0), 40); q.lathe([(.0140, .029), (.0140, .150)], paint, 48)
    q.lathe([(.0140, .150), (.0172, .1505, .0008), (.0172, .1740, .0008), (.0136, .1750)], worn, 168, (28, .0010, .1525, .1720)); q.lathe([(.0142, .1200), (.0152, .1202, .0004), (.0152, .1235, .0004), (.0142, .1240)], nickel, 48); q.lathe([(.0128, .1745), (.0128, .2060), (.0142, .2065, .0005), (.0142, .2110, .0005), (.0132, .2115)], nickel, 48)
    cup = [(.0136, .2110)]
    for i in range(4): cup += [(.0166 + i * .0009, .2145 + i * .0062, .001), (.0145 + i * .0009, .2176 + i * .0062, .001)]
    q.lathe(cup + [(.0205, .2415, .002), (.0236, .2560, .0016), (.0190, .2570, .001), (.0110, .2400)], gum, 56)
    for y in (.045, -.030):
        q.frame = facing((c[0], y + .006, c[2]), -Y); q.lathe([(.0141, 0), (.0168, 0, .0008), (.0168, .012, .0008), (.0141, .012)], nickel, 48); q.frame = None; q.slab((face - .008, y - .006, c[2] - .0075), (face + .001, y + .006, c[2] + .0075), .0012, nickel, 2); q.bolt((c[0] - .0166, y, c[2]), -X, .0032, nickel, dark)
    # ---- the back: speed dial, switch, button, the cable's plug
    on(rear(.014, 1.4260)); q.lathe([(.0245, 0), (.0245, .0065, .0012), (.0205, .0092, .0010), (.0196, .0072)], nickel, 64); q.lathe([(0, .0060), (.0198, .0060)], cream, 48)
    for i in range(11):
        a = math.radians(225 - 27 * i); q.frame = rear(.014, 1.4260) @ np.array([[math.cos(a), -math.sin(a), 0, 0], [math.sin(a), math.cos(a), 0, 0], [0, 0, 1, .0061], [0, 0, 0, 1.0]]); q.slab((.0128 if i % 2 == 0 else .0148, -.0005, 0), (.0178, .0005, .0002), .00005, black_ink, 1)
    a = math.radians(98); q.frame = rear(.014, 1.4260) @ np.array([[math.cos(a), -math.sin(a), 0, 0], [math.sin(a), math.cos(a), 0, 0], [0, 0, 1, .0064], [0, 0, 0, 1.0]]); q.slab((-.004, -.00055, 0), (.0160, .00055, .0004), .0001, red, 1); q.frame = rear(.014, 1.4260); q.lathe([(.0024, .006), (.0024, .0078, .0005), (0, .0080)], dark, 20)
    on(rear(-.0290, 1.4260)); q.lathe([(.0088, 0), (.0088, .0035, .0008), (.0066, .0040)], nickel, 40); q.lathe([(.0060, .003), (.0060, .0085, .0018), (0, .0092)], red, 36)
    on(rear(-.0290, 1.3830)); q.lathe([(.0070, 0), (.0070, .0030), (.0040, .0034), (.0040, .0065), (0, .0065)], nickel, 6); q.frame = q.frame @ facing((0, 0, .005), (0, .45, 1)); q.lathe([(.0016, 0), (.0024, .0130, .0008), (.0016, .0160, .0008), (0, .0162)], nickel, 16)
    on(rear(-.0290, 1.3560)).text("RUN", .0056, ink, h=.0003); on(rear(.014, 1.3890)).text("FRAMES PER SECOND", .0040, ink, h=.0003); plug = np.array((.016, -.110, 1.3440)); on(rear(plug[0], plug[2])); q.lathe([(.0185, 0), (.0185, .0030, .0008), (.0150, .0034), (.0150, .0100, .0005), (.0170, .0102, .0006), (.0170, .0230, .0010), (.0125, .0240), (.0125, .0440, .002), (.0085, .0560, .002), (.0065, .0620)], nickel, 120, (20, .0010, .0112, .0220))
    q.frame = None
    for x in (-.048, .048):
        for z in (1.3115, 1.4590): q.bolt((x, -.110, z), -Y, .0036, nickel, dark)
    # ---- the front: lens, rods and the sunshade
    on(ahead(.130)); q.lathe([(.0640, 0), (.0640, .0070, .0020), (.0480, .0085, .001), (.0450, .0085)], worn, 96); q.lathe([(.0385, .008), (.0385, .0160, .0010), (.0415, .0165, .0008), (.0415, .0400, .0010), (.0390, .0405), (.0390, .0530, .0006), (.0372, .0535), (.0372, .0640, .0008), (.0400, .0700, .002), (.0430, .0930, .0012), (.0405, .0930, .0008), (.0360, .0800)], worn, 216, (36, .0010, .0185, .0385)); q.lathe([(0, .0830, 0), (.020, .0815), (.0362, .0760)], Shader("front glass", Base_Color=(.004, .003, .010), Roughness=.015, Coat_Weight=1.0, Coat_Tint=(.7, .5, 1.0)), 64); q.lathe([(.0392, .0420), (.0394, .0422), (.0394, .0436), (.0392, .0438)], ink, 72)
    for s in (-1, 1):
        q.frame = facing((s * .040, .124, 1.3200), Y); q.lathe([(.0062, 0), (.0062, .1540, .0012), (0, .1540)], nickel, 32); q.lathe([(.0095, .004), (.0095, .012, .001), (.0062, .0125)], nickel, 32)
    def loft(rows, mat): q.grid(np.stack([np.column_stack([r[:, 0], np.full(len(r), y), r[:, 1] + 1.385]) for y, r in rows][::-1]), mat, True)
    q.frame = None; box = lambda a, b, r: tv.outline(a, b, r)
    loft([(.176, box(.118, .100, .010)), (.196, box(.122, .104, .010)), (.200, box(.128, .106, .009)), (.2560, box(.214, .134, .008)), (.2600, box(.226, .144, .008)), (.2640, box(.226, .144, .008)), (.2640, box(.215, .133, .006))], paint); loft([(.2640, box(.215, .133, .006)), (.2570, box(.209, .129, .006)), (.2010, box(.124, .102, .008)), (.1760, box(.090, .080, .008))][::-1], dark); q.grid(np.stack([np.column_stack([r[:, 0], np.full(len(r), .1762), r[:, 1] + 1.385]) for r in (box(.118, .100, .010), box(.088, .088, .043))]), paint, True)
    for s in (-1, 1):  # rivets along the folded sheet
        for i in range(4): p = np.array((s * (.0640 + .0430 * (i + .4) / 4), .200 + .056 * (i + .4) / 4, 1.385 + .040 * (1 if i % 2 else -1))); q.bolt(p + X * s * .0004, (s, -.72, 0), .0024, nickel, dark, slot=False)
    q.slab((-.098, .176, 1.4585), (.098, .300, 1.4600), .0006, worn, 2); q.slab((-.092, .1955, 1.4395), (.092, .2030, 1.4600), .0010, worn, 2); q.slab((-.056, .184, 1.3110), (.056, .200, 1.3330), .0025, alloy, 3)
    for s in (-1, 1): q.frame = facing((s * .056, .192, 1.3220), X * s); q.lathe([(.0045, 0), (.0045, .0060), (.0092, .0064, .001), (.0092, .0170, .0014), (0, .0176)], worn, 96, (16, .0010, .0080, .0160))
    q.frame = None; q.slab((-.0665, .1705, 1.350), (-.0560, .1750, 1.420), .0008, alloy, 2); q.slab((-.0745, .1712, 1.375), (-.0660, .1743, 1.395), .0010, alloy, 2)
    # ---- the magazine: two film chambers cast in one, each with its screwed lid. Nothing is written on it.
    c1, c2, r = np.array((-.100, 1.585)), np.array((.095, 1.600)), .1225; shape = eight(c1, c2, r); mid = shape.mean(0); half = .0340
    def skin(x, inset): d = shape - mid; n = np.roll(shape, -1, 0) - np.roll(shape, 1, 0); n = np.stack([n[:, 1], -n[:, 0]], 1); n /= np.linalg.norm(n, axis=1, keepdims=True); p = shape - n * inset; return np.column_stack([np.full(len(p), x), p])
    edge = .0060; rows = [skin(-half, .020), skin(-half, edge)] + [skin(-half + edge * (1 - math.cos(g)), edge * (1 - math.sin(g))) for g in np.linspace(0, math.pi / 2, 6)[1:]] + [skin(-.0022, 0), skin(-.0018, -.0016), skin(.0018, -.0016), skin(.0022, 0)] + [skin(half - edge * (1 - math.cos(g)), edge * (1 - math.sin(g))) for g in np.linspace(0, math.pi / 2, 6)[::-1]] + [skin(half, .020)]
    q.grid(np.stack(rows), paint, True, True, True)
    for s in (-1, 1):
        for i, m in enumerate((c1, c2)):
            f = facing((s * half, *m), X * s); on(f); q.lathe([(.0955, -.0002), (.0955, .0012, .0004), (.0935, .0014)], dark, 128)
            q.lathe([(.0930, 0), (.0930, .0098, .0018), (.0862, .0098, .0014), (.0838, .0052, .0010), (.0700, .0052, .0006), (.0685, .0066, .0006), (.0655, .0066, .0006), (.0640, .0052, .0006), (.0372, .0052, .001), (.0345, .0092, .0014), (.0190, .0092)], paint, 288, (72, .0016, .0016, .0082))
            q.lathe([(.0205, .0088), (.0205, .0120, .0010), (.0165, .0128, .0006), (.0165, .0160, .0012), (.0070, .0166), (.0070, .0150), (0, .0150)], nickel, 60, (6, .0014, .0130, .0158))
            for k in range(8):
                a = k * math.tau / 8 + .2 + i * .31; w = np.array([[math.cos(a), -math.sin(a), 0, 0], [math.sin(a), math.cos(a), 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.0]]); q.frame = f @ w; q.slab((.0365, -.0024, .0040), (.0640, .0024, .0082), .0012, paint, 2)
            for k in range(6):
                a = k * math.tau / 6 + .5 + i * .4; q.frame = f; q.bolt((.0770 * math.cos(a), .0770 * math.sin(a), .0052), Z, .0030, nickel, dark)
            q.frame = f @ np.array([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, .0152], [0, 0, 0, 1.0]]); q.slab((-.0310, -.0040, .0008), (.0310, .0040, .0058), .0018, worn, 3)
        for m, a0, a1 in ((c1, 100, 262), (c2, -78, 80)):
            for a in np.radians(np.linspace(a0, a1, 6)): q.frame = None; q.bolt((s * half, m[0] + .1085 * math.cos(a), m[1] + .1085 * math.sin(a)), X * s, .0030, nickel, dark)
    q.frame = None; q.slab((-.044, -.088, 1.4690), (.044, .098, 1.4775), .0020, alloy, 3); q.slab((-.0330, -.072, 1.4760), (.0330, .082, 1.4960), .0030, paint, 3)
    for y in (-.062, .072):
        for s in (-1, 1): q.frame = facing((s * .0330, y, 1.4860), X * s); q.lathe([(.0036, 0), (.0036, .0060), (.0074, .0064, .0008), (.0074, .0150, .0012), (0, .0156)], nickel, 96, (16, .0009, .0076, .0142))
    q.frame = None
    # ---- the head: tilt drum between two cheeks, pan drum, the operator's bar
    q.slab((-.0520, -.0740, 1.2800), (.0520, .0740, 1.2938), .0030, alloy, 3); q.slab((-.0350, -.0550, 1.2690), (.0350, .0550, 1.2810), .0030, worn, 3)
    for s in (-1, 1): q.slab((s * .0340, -.0400, 1.2180), (s * .0440, .0400, 1.2720), .0040, alloy, 3)
    q.frame = facing((-.0600, 0, 1.2480), X); q.lathe([(0, 0), (.0215, 0, .0020), (.0215, .1200, .0020), (0, .1200)], worn, 64); q.frame = facing((-.0590, 0, 1.2480), -X); q.lathe([(.0060, 0), (.0060, .0090), (.0190, .0094, .0016), (.0190, .0230, .0022), (0, .0238)], gum, 168, (14, .0022, .0110, .0215))
    q.frame = facing((0, 0, 1.1600), Z, Y); q.lathe([(.0300, 0), (.0520, .0005, .0020), (.0520, .0200, .0024), (.0430, .0215, .001), (.0430, .0260), (.0470, .0262, .0014), (.0470, .0560, .0024), (.0300, .0590)], alloy, 160, (40, .0010, .0290, .0540)); q.lathe([(.0434, .0216), (.0434, .0256)], ink, 72)
    q.frame = facing((.0440, -.0300, 1.2550), X); q.lathe([(.0110, 0), (.0110, .0140, .0014), (0, .0146)], nickel, 48); q.frame = None
    a, b = np.array((.050, -.030, 1.2550)), np.array((.080, -.400, 1.1200)); q.rod([a, a + (b - a) * .3, a + (b - a) * .64], .0062, nickel); q.rod([a + (b - a) * k for k in (.62, .625, .64, .72, .80, .90, .975, .995, 1.0)], [.0090, .0112, .0118, .0128, .0132, .0136, .0130, .0112, .0070], gum, 28); q.rod([a + (b - a) * k for k in (.600, .602, .622, .624)], [.0085, .0100, .0100, .0085], nickel, 28)
    # ---- the tripod: metal. Twin black tubes, a bright tube sliding between them, cast joints with levers, a spreader half way down, spikes
    ground = ground or (lambda x, y: 0.0); cast, black_tube, bright = crinkle(ph, "cast joints", (.0200, .0208, .0216), (.52, .51, .49), 1.25, .75, .24), aged(ph, "black tube", (.070, .072, .076), (.66, .65, .62), .22, .9, .40, .26), aged(ph, "bright tube", (.60, .605, .60), (.74, .73, .71), .20, .3, .42, .30)
    q.frame = facing((0, 0, 0), Z, Y); q.lathe([(0, 1.0960), (.0260, 1.0960, .004), (.0400, 1.1080, .005), (.0600, 1.1160, .004), (.0640, 1.1250, .004), (.0640, 1.1480, .004), (.0570, 1.1590, .002), (.0440, 1.1600)], cast, 96); q.lathe([(.0641, 1.1300), (.0650, 1.1306, .0005), (.0650, 1.1330, .0005), (.0641, 1.1336)], bright, 96)
    q.lathe([(.0095, 1.0980), (.0095, 1.0700), (.0190, 1.0680, .002), (.0205, 1.0560, .002), (.0160, 1.0440, .003), (.0165, .9960, .004), (.0190, .9860, .004), (0, .9840)], gum, 120, (12, .0014, .9900, 1.0660)); q.lathe([(.0170, 1.0700), (.0170, 1.0745, .001), (.0095, 1.0750)], nickel, 6)
    q.frame = facing((-.0470, -.0250, 1.1590), Z); q.lathe([(.0095, -.004), (.0095, .0022, .0006), (.0074, .0026, .0004), (.0074, .0016)], nickel, 40); q.lathe([(0, .0022, 0), (.0040, .0021), (.0074, .0016)], Shader("bubble", Base_Color=(.20, .33, .03), Roughness=.04, Coat_Weight=1.0), 32); q.frame = None
    hub = np.array((0, 0, .5350)); q.frame = facing(hub, Z, Y); q.lathe([(0, -.0130), (.0300, -.0130, .003), (.0340, -.0090, .003), (.0340, .0090, .003), (.0290, .0130, .002), (0, .0130)], cast, 72); q.lathe([(.0060, .0120), (.0060, .0170), (.0170, .0176, .0014), (.0170, .0290, .0020), (0, .0300)], gum, 120, (10, .0018, .0184, .0282)); q.frame = None
    for i in range(3):
        g = math.radians(90 + 120 * i); out, side = np.array((math.cos(g), math.sin(g), 0)), np.array((-math.sin(g), math.cos(g), 0)); top, foot = out * .0720 + Z * 1.1360, out * .50; way = unit(foot - top); long = np.linalg.norm(foot - top)
        for _ in range(30): p = top + way * long; long += (p[2] - ground(p[0], p[1])) / -way[2]
        flat = np.cross(way, side); leg = np.eye(4); leg[:3, 0], leg[:3, 1], leg[:3, 2], leg[:3, 3] = side, flat, way, top; mid, high = .500 * long, .105 * long + .010 * i; along = lambda x, y=0.0: leg @ np.array([[1, 0, 0, x], [0, 1, 0, y], [0, 0, 1, 0], [0, 0, 0, 1.0]])
        # the hinge: a barrel on the crown between the two ears of the leg, a bolt through all three
        q.frame = facing(top, side); q.lathe([(0, -.0158), (.0125, -.0158, .0012), (.0125, .0158, .0012), (0, .0158)], cast, 40); q.frame = np.block([[np.column_stack([out, side, Z]), np.zeros((3, 1))], [np.zeros((1, 3)), 1]]); q.slab((.050, -.0145, 1.1255), (.072, .0145, 1.1465), .0030, cast, 3)
        for s in (-1, 1):
            q.frame = facing(top + side * s * .0166, side * s); q.lathe([(0, 0), (.0140, 0, .0012), (.0140, .0130, .0016), (0, .0130)], cast, 40); q.lathe([(.0105, .0128), (.0105, .0146, .0005), (0, .0146)], nickel, 36); q.lathe([(.0070, .0140), (.0070, .0190, .0008), (0, .0194)], nickel, 6); q.frame = leg; q.slab((s * .0166, -.0118, .0020), (s * .0296, .0118, .0360), .0030, cast, 3)
        q.frame = leg; q.slab((-.0440, -.0125, .0280), (.0440, .0125, .0520), .0050, cast, 4); q.slab((-.0120, -.0140, .0330), (.0120, .0140, .0470), .0016, cast, 2)
        for s in (-1, 1):  # the twin tubes in their sockets
            q.frame = along(s * .0295); q.lathe([(.0120, .0300), (.0170, .0310, .003), (.0170, .0700, .0030), (.0150, .0760, .001), (.0125, .0762)], cast, 48); q.lathe([(.0125, .0740), (.0125, mid - .0200)], black_tube, 48); q.lathe([(.0125, mid - .0420), (.0150, mid - .0415, .001), (.0172, mid - .0360, .003), (.0172, mid + .0280, .0030), (.0120, mid + .0310, .002), (0, mid + .0310)], cast, 48); q.bolt((0, .0170 * (1 if i % 2 else -1), .0600), (0, 1 if i % 2 else -1, 0), .0036, nickel, dark)
            q.lathe([(.0126, high - .0100), (.0158, high - .0095, .0014), (.0158, high + .0125, .0014), (.0126, high + .0130)], cast, 40)
        q.frame = leg; q.slab((-.0290, -.0080, high - .0060), (.0290, .0080, high + .0090), .0025, cast, 3); q.slab((-.0300, -.0150, mid - .0260), (.0300, .0150, mid + .0180), .0050, cast, 4)
        # the bright tube, its collar with the split and the lever that locks it
        q.frame = leg; q.lathe([(0, high - .0165), (.0120, high - .0165, .0012), (.0140, high - .0140, .001), (.0140, long - .0700)], bright, 56); q.lathe([(.0142, mid - .0420), (.0188, mid - .0412, .002), (.0205, mid - .0340, .003), (.0205, mid + .0390, .0035), (.0170, mid + .0440, .002), (.0141, mid + .0442)], cast, 64); q.slab((-.0011, .0150, mid - .0330), (.0011, .0212, mid + .0380), .0002, dark, 1)
        for s in (-1, 1): q.slab((s * .0016, .0165, mid + .0030), (s * .0090, .0315, mid + .0270), .0022, cast, 3)
        pin = leg @ facing((0, .0245, mid + .0150), X, Z); q.frame = pin; q.lathe([(0, -.0150), (.0062, -.0150, .0008), (.0062, .0150, .0008), (0, .0150)], nickel, 32); swing = rng.uniform(-.10, .28); c, s_ = math.cos(swing), math.sin(swing); arm = pin @ np.array([[1, 0, 0, 0], [0, c, -s_, 0], [0, s_, c, 0], [0, 0, 0, 1.0]])
        q.frame = pin; q.lathe([(0, .0145), (.0125, .0145, .0016), (.0125, .0250, .0020), (0, .0256)], cast, 48); q.frame = arm; q.slab((-.0078, -.0600, .0165), (.0078, .0040, .0240), .0030, cast, 4); q.slab((-.0092, -.0860, .0150), (.0092, -.0480, .0258), .0042, gum, 4)
        # the shoe: a cast cross piece with two spikes
        q.frame = leg; q.lathe([(.0141, long - .1000), (.0172, long - .0990, .0015), (.0172, long - .0560, .003), (.0215, long - .0440, .004), (.0215, long - .0300, .002), (0, long - .0290)], cast, 56); q.slab((-.0370, -.0100, long - .0470), (.0370, .0100, long - .0300), .0040, cast, 4); q.bolt((0, .0172, long - .0780), (0, 1, 0), .0040, nickel, dark)
        for s in (-1, 1): q.frame = along(s * .0270); q.lathe([(.0085, long - .0320), (.0085, long - .0230, .001), (.0058, long - .0220), (.0050, long + .0050), (.0004, long + .0260), (0, long + .0262)], nickel, 32)
        # the spreader's arm: a square bar in a square sleeve, from the hub to the joint
        a, b = hub + out * .0240, top + way * (mid + .010) - flat * .0215; d = unit(b - a); far = np.linalg.norm(b - a); f = np.eye(4); f[:3, 0], f[:3, 1], f[:3, 2], f[:3, 3] = d, side, np.cross(d, side), a; q.frame = f; q.slab((0, -.0088, -.0088), (far * .60, .0088, .0088), .0022, black_tube, 3); q.slab((far * .55, -.0062, -.0062), (far, .0062, .0062), .0014, bright, 3); q.slab((far * .56, -.0104, -.0104), (far * .63, .0104, .0104), .0026, cast, 3)
        q.frame = f @ facing((far * .595, 0, .0100), Z, Y); q.lathe([(.0030, 0), (.0030, .0050), (.0088, .0054, .001), (.0088, .0135, .0014), (0, .0140)], gum, 80, (8, .0012, .0058, .0130)); q.frame = facing(b, side); q.lathe([(0, -.0125), (.0085, -.0125, .001), (.0085, .0125, .001), (0, .0125)], cast, 32); q.lathe([(0, -.0165), (.0040, -.0165), (.0040, .0165), (0, .0165)], nickel, 6); q.frame = None
        q.frame = facing(a, side); q.lathe([(0, -.0115), (.0100, -.0115, .001), (.0100, .0115, .001), (0, .0115)], cast, 32); q.frame = None
    ob = q.object("cine camera body", root, 32); P.decal("camera mark 2", f"{tex}/mark.png", .070, .030, root, (face - .0007, .040, 1.385), (0, 0, -90), (.66, .66, .61), .5, worn=.24)
    root["plug"] = tuple(plug - Y * .062); return root


# ------------------------------------------------------------------------------------------------- the forest closest to the lens
def sheet(name, p, mat, uvs=None, data=None, keep=None, parent=None):
    """A mesh through a grid of points, with named uv maps and numbers of its own; `keep` picks the squares that are there."""
    rows, cols = p.shape[:2]; a = np.arange(rows * cols).reshape(rows, cols); q = np.stack([a[:-1, :-1], a[:-1, 1:], a[1:, 1:], a[1:, :-1]], -1); q = q.reshape(-1, 4) if keep is None else q[keep]; me = bpy.data.meshes.new(name)
    me.vertices.add(rows * cols); me.vertices.foreach_set("co", p.astype(np.float32).ravel()); me.loops.add(q.size); me.loops.foreach_set("vertex_index", q.astype(np.int32).ravel()); me.polygons.add(len(q)); me.polygons.foreach_set("loop_start", np.arange(0, q.size, 4, dtype=np.int32)); me.polygons.foreach_set("use_smooth", np.ones(len(q), bool))
    for key, uv in (uvs or {}).items():
        me.uv_layers.new(name=key).data.foreach_set("uv", uv.reshape(-1, 2)[q.ravel()].astype(np.float32).ravel())
    for key, v in (data or {}).items():
        me.attributes.new(key, "FLOAT", "POINT").data.foreach_set("value", np.broadcast_to(v, (rows, cols)).astype(np.float32).ravel())
    me.update(calc_edges=True); me.materials.append(mat.mat if isinstance(mat, Shader) else mat); ob = bpy.data.objects.new(name, me); ob.parent = parent; bpy.context.scene.collection.objects.link(ob)
    return ob


def skin(ph, name, asset, tint, warm=(1.25, .92, .66)):
    """Photographed bark: dark and wet in its grooves, orange higher up as on old pines, moss and lichen near the ground."""
    m = Shader(name, IOR=1.45, Specular_IOR_Level=.35); f = m.math; uv = m("UVMap", uv_map="bark"); col, nor, ru = (photo(m, haven(ph, asset, q), uv, q == "diff", False) for q in ("diff", "nor_gl", "rough")); deep, high = m.attr("deep"), m.attr("high"); where = m.at()
    c = m("MixRGB", 1.0, col, (*tint, 1), blend_type="MULTIPLY"); blot = m.noise(1.3, 6, .62, vec=where); c = m("MixRGB", f("MULTIPLY", m.ramp(high, 3.6, 8.5), m.ramp(blot, .30, .62)), c, m("MixRGB", 1.0, c, (*[v * 1.45 for v in warm], 1), blend_type="MULTIPLY"))
    c = m("MixRGB", m.ramp(deep, .38, .80), c, (.22, .20, .19, 1), blend_type="MULTIPLY"); c = m("MixRGB", 1.0, c, m("CombineXYZ", *[m.ramp(blot, .25, .75, .72, 1.25)] * 3), blend_type="MULTIPLY")
    lichen = f("MULTIPLY", m.ramp(m.noise(15, 7, .70, vec=where), .60, .70), f("MULTIPLY", m.ramp(m.noise(1.9, 3, .5, vec=where), .46, .66), m.ramp(deep, .60, .25))); c = m.mix(f("MULTIPLY", lichen, .70), c, (.155, .175, .130))
    moss = f("MULTIPLY", m.ramp(f("ADD", high, f("MULTIPLY", f("SUBTRACT", m.noise(2.6, 7, .66, vec=where), .5), 2.4)), .15, 1.05, 1, 0), m.ramp(m.noise(42, 4, .7, vec=where), .28, .60, .35, 1)); c = m.mix(f("MULTIPLY", moss, .86), c, m.mix(m.noise(60, 3, vec=where), (.014, .024, .004), (.052, .076, .016)))
    m.set(Base_Color=c, Roughness=f("ADD", f("MULTIPLY", ru, .72), f("MULTIPLY", moss, .22))); m.normal = m("NormalMap", 1.0, nor); m.set(Normal=m.normal); m.bump(m.noise(150, 4, .7, vec=where), f("ADD", .20, f("MULTIPLY", moss, .75)), .0040)
    return m


def height(path, small=4):
    """A height picture as numbers from 0 to 1, made smaller by averaging."""
    im = bpy.data.images.load(path, check_existing=False); w, h = im.size; a = np.empty(w * h * im.channels, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, -1)[..., 0]; bpy.data.images.remove(im); a = a.reshape(h // small, small, w // small, small).mean((1, 3)); lo, hi = np.percentile(a, (1.5, 98.5))
    return np.clip((a - lo) / (hi - lo), 0, 1)


def look_up(a, y, x, wrap=(True, True)):
    """Values of a picture between its points; x and y in points, going round where `wrap` says so."""
    h, w = a.shape; i, j = np.floor(y).astype(int), np.floor(x).astype(int); u, v = y - i, x - j; row = (lambda k: k % h) if wrap[0] else (lambda k: np.clip(k, 0, h - 1)); col = (lambda k: k % w) if wrap[1] else (lambda k: np.clip(k, 0, w - 1))
    return (a[row(i), col(j)] * (1 - v) + a[row(i), col(j + 1)] * v) * (1 - u) + (a[row(i + 1), col(j)] * (1 - v) + a[row(i + 1), col(j + 1)] * v) * u


def bark(ph, eye=(.30, -4.2), count=16, top=11.0):
    """The stems that stand closest get bark with a depth of its own: the photographed relief laid round the stem the tree already has."""
    from mathutils import Euler
    from mathutils.bvhtree import BVHTree
    pts = bpy.data.objects["trees"].data; n = len(pts.vertices); kinds = sorted(bpy.data.collections["trees"].objects, key=lambda o: o.name); at = np.empty(n * 3, np.float32); pts.vertices.foreach_get("co", at); at = at.reshape(-1, 3)
    def get(key, wide, kind=np.float32): a = np.empty(n * wide, kind); pts.attributes[key].data.foreach_get("vector" if wide == 3 else "value", a); return a.reshape(-1, 3) if wide == 3 else a
    turn, size, pick = get("turn", 3), get("size", 1), get("pick", 1, np.int32); gap = at[:, :2] - np.array(eye); far = np.hypot(*gap.T); seen = np.abs(np.degrees(np.arctan2(gap[:, 0], gap[:, 1]))) < 70; close = [i for i in np.argsort(far) if seen[i]][:count]
    kind = {"pine": (skin(ph, "pine skin", "pine_bark", (.60, .58, .57)), height(haven(ph, "pine_bark", "disp")), 2.0, .030), "fir": (skin(ph, "fir skin", "bark_brown_02", (.40, .39, .38), (1.05, .95, .85)), height(haven(ph, "bark_brown_02", "disp"), 2), 1.15, .024)}; stems, faces = {}, 0
    for i in close:
        ob = kinds[pick[i]]; k = float(size[i])
        if ob.name not in stems:
            me = ob.data; v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", v); v = v.reshape(-1, 3); me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", t); t = t.reshape(-1, 3); mi = np.empty(len(t), np.int32); me.loop_triangles.foreach_get("material_index", mi)
            names = [m.name if m else "" for m in me.materials]; good = np.array([("trunk" in q) or q.endswith("_bark") for q in names])[mi]; root = np.array([("trunk" in q) for q in names])[mi]; t = t[good]; low = v[np.unique(t[root[good]])]; low = low[(low[:, 2] > .3) & (low[:, 2] < .7)]; c = low[:, :2].mean(0); used_ = np.unique(t); back = np.zeros(len(v), int); back[used_] = np.arange(len(used_)); tree = BVHTree.FromPolygons(v[used_].tolist(), back[t].tolist())
            zz = np.arange(-.07, top, .07); th = np.arange(72) / 72 * math.tau; C = []
            def ring(c, z): d = np.array([(lambda h: np.nan if h[0] is None else h[3])(tree.ray_cast((c[0], c[1], z), (math.cos(a), math.sin(a), 0), 2.5)) for a in th]); m = np.nanmedian(d); return np.where(np.isnan(d) | (d > 1.55 * m), m, d)
            for z in zz:
                d = ring(c, max(z, .02)); c = c + np.stack([d * np.cos(th), d * np.sin(th)], 1).mean(0) * .8; C.append(c)
            C = np.array(C); ker = np.hanning(9); ker /= ker.sum(); C = np.stack([np.convolve(np.pad(C[:, q], 4, "edge"), ker, "valid") for q in (0, 1)], 1); D = np.array([ring(c, max(z, .02)) for c, z in zip(C, zz)]); D = (np.roll(D, 1, 1) + 2 * D + np.roll(D, -1, 1)) / 4; D = np.concatenate([D[:1], (D[:-2] + 2 * D[1:-1] + D[2:]) / 4, D[-1:]]); stems[ob.name] = (zz, C, D)
        zz, C, D = stems[ob.name]; name = "fir" if "fir" in ob.data.materials[-1].name else "pine"; mat, H, tile, deep = kind[name]; cell = max(.0046, far[i] / 943 * 1.05); R = float(np.median(D[10:20])) * k; rot = np.array(Euler([float(q) for q in turn[i]], "XYZ").to_matrix()); to_eye = math.atan2(eye[1] - at[i, 1], eye[0] - at[i, 0]) - float(turn[i, 2]); half = math.radians(122)
        a = np.linspace(-half, half, int(2 * half * R / cell)); tall = min(top - .1, (2.2 + far[i] * 1.05) / k); z = np.arange(-.05, tall, cell * 1.15 / k); A, ZZ = np.meshgrid(a, z); d = look_up(D, (ZZ + .07) / .07, ((A + to_eye) / math.tau * 72), (False, True)); cx, cy = np.interp(ZZ, zz, C[:, 0]), np.interp(ZZ, zz, C[:, 1])
        shift = np.random.default_rng(int(i) + 90).random(2); warp = .035 * layers(A * R * .9, ZZ * k * .5, .8, 2, .5, int(i)); u, w = (A * R + warp) / tile + shift[0], (ZZ * k + warp) / tile + shift[1]; h = look_up(H, w * H.shape[0], u * H.shape[1]); high = ZZ * k; edge = soft(half - np.abs(A), .02, .22) * soft(tall * k - high, .05, .7); thin = 1 - .62 * soft(high, .8, 7.5); lump = .008 * layers(A * R * 2.2, high * .9, 1.6, 3, .5, int(i) + 5)
        out = d + ((h - .52) * deep * thin + .006 + lump) / k * edge - .022 / k * (1 - edge); p = np.stack([cx + out * np.cos(A + to_eye), cy + out * np.sin(A + to_eye), ZZ], -1) * k @ rot.T + at[i]; sheet(f"bark {i}", p, mat, {"bark": np.stack([u, w], -1)}, {"deep": 1 - h, "high": high}); faces += (len(z) - 1) * (len(a) - 1)
    print("BARK", len(close), "stems", faces, "faces, nearest", [round(float(far[i]), 1) for i in close[:6]])


def leaf_models(ph):
    """Fallen leaves cut out of photographs, each curled in its own way."""
    import json
    D = json.load(open(f"{ph}/acg/leaves.json")); out = []
    for key, tint, long, few in (("LeafSet011", (.50, .47, .46), .075, 6), ("LeafSet006", (.62, .56, .50), .046, 6), ("LeafSet012", (.42, .40, .40), .085, 4)):
        m = Shader("leaf " + key, IOR=1.45); uv = m("UVMap", uv_map="leaf"); at = m.at(space="Object"); c = m("MixRGB", 1.0, photo(m, acg(ph, key), uv, True, False), (*tint, 1), blend_type="MULTIPLY"); c = m("MixRGB", 1.0, c, m("CombineXYZ", *[m("MapRange", m.attr("tone"), 0, 1, .55, 1.30)] * 3), blend_type="MULTIPLY")
        m.set(Base_Color=c, Alpha=m.ramp(photo(m, acg(ph, key, "Opacity"), uv, False, False), .35, .60), Roughness=m.ramp(photo(m, acg(ph, key, "Roughness"), uv, False, False), 0, 1, .22, .80), Coat_Weight=.22, Coat_Roughness=.18, Subsurface_Weight=.10, Subsurface_Radius=(.01, .004, .002), Subsurface_Scale=.05, Normal=m("NormalMap", 1.0, photo(m, acg(ph, key, "NormalGL"), uv, False, False)))
        for j, e in enumerate(D[key][:few]):
            cells = np.array(e["cells"], bool); ny, nx = cells.shape; lo, hi, way = np.array(e["lo"]), np.array(e["hi"]), np.array(e["way"]); side = np.array((-way[1], way[0])); u, v = np.meshgrid(np.linspace(0, 1, nx + 1), np.linspace(0, 1, ny + 1)); a, b = lo[0] + (hi - lo)[0] * u, lo[1] + (hi - lo)[1] * v; k = long / (hi - lo)[0]
            for turn in range(2):
                r = np.random.default_rng(j * 7 + turn); s, t = (u - .5) * 2, (v - .5) * 2; cup, bow, twist = r.uniform(.05, .30), r.uniform(-.10, .22), r.uniform(-.16, .16); z = long * (.5 * cup * t ** 2 + .5 * bow * s ** 2 + twist * s * t * .5 + .035 * np.sin(s * 5 + r.random() * 6) * np.abs(t)); p = np.stack([a * k, b * k * (1 - .10 * cup), z - z.min()], -1); q = np.array(e["mid"]) + a[..., None] * way + b[..., None] * side
                ob = sheet(f"leaf {key} {j}{turn}", p, m, {"leaf": q}, None, cells); bpy.context.scene.collection.objects.unlink(ob); out.append(ob)
    return out


def cone_model(name, mat, long=.050, wide=.0190, n=88, seed=0):
    """A pine cone: scales set round a stem by the golden angle, wide open below and still closed at the top."""
    r = np.random.default_rng(seed); q = Made(); s, w = np.meshgrid(np.linspace(0, 1, 5), np.linspace(-1, 1, 5), indexing="ij")
    for i in range(n):
        t = i / (n - 1); a = i * 2.399963 + r.normal(0, .05); fat = math.sin(math.pi * (.16 + .80 * t)) ** .62; open_ = math.radians(64 - 46 * t + r.normal(0, 4)); reach = wide * fat * (.62 + .10 * (1 - t)); z0 = long * (.06 + .84 * t ** .93); half = .0068 * fat * (.35 + .65 * np.sin(np.pi * (.12 + .60 * s)))
        along = s * reach; up = np.cos(open_) * along * (1.05 - .25 * s) + .0009 * (1 - w ** 2) * soft(s, .5, .9); out = wide * .20 * fat + np.sin(open_) * along; rad, side = np.array((math.cos(a), math.sin(a), 0)), np.array((-math.sin(a), math.cos(a), 0)); p = out[..., None] * rad + (w * half)[..., None] * side + (z0 + up)[..., None] * Z
        over = p + (.0016 * soft(s, .2, .85) * (1 - .7 * np.abs(w)))[..., None] * (rad * .5 + Z * .8); b = np.concatenate([p, over[::-1]], 0); b = np.concatenate([b, b[:1]], 0); q.grid(b, mat, False, end=np.concatenate([s[:, 0], s[::-1, 0], s[:1, 0]]))
    q.lathe([(0, 0), (.0045, .002), (.0050, long * .7), (0, long * .96)], mat, 10); ob = q.object(name, None, 60); bpy.context.scene.collection.objects.unlink(ob)
    return ob


def forest_floor(ph, ground, mossy, water):
    """What lies about in every wood and gives the floor its scale: leaves blown in from birches, cones, all where they happened to land."""
    import nature
    r = np.random.default_rng(412); leaves = nature.store("fallen leaves", leaf_models(ph)); n = len(leaves.objects)
    x, y = r.uniform(-5.2, 5.2, 5200), r.uniform(-5.2, 5.4, 5200); thick = layers(x, y, .55, 3, .6, 401); near = np.exp(-(np.hypot(x - .3, y + 4.2) / 4.2) ** 2); z = ground(x, y); ok = (r.random(len(x)) < np.clip(.10 + .62 * thick, .02, .6) * (.35 + .65 * near)) & (z > water + .012); x, y, z = x[ok], y[ok], z[ok]; k = len(x)
    a, b = nature.tilt(x, y); yaw = r.random(k) * math.tau; c, s = np.cos(yaw), np.sin(yaw); lean = r.normal(0, .20, (k, 2)); size = r.uniform(.62, 1.12, k); pick = r.integers(0, n, k)
    nature.scatter("leaves", leaves, np.stack([x, y, z + .024 * mossy(x, y) + r.uniform(.001, .012, k)], 1), np.stack([a * c + b * s + lean[:, 0], b * c - a * s + lean[:, 1], yaw], 1), size, pick)
    x, y = r.uniform(-1.3, 1.6, 90), r.uniform(-4.2, -.95, 90); ok = ground(x, y) < water - .010; x, y = x[ok][:15], y[ok][:15]; k = len(x); nature.scatter("leaves afloat", leaves, np.stack([x, y, np.full(k, water + .0008)], 1), np.stack([r.normal(0, .02, k), r.normal(0, .02, k), r.random(k) * math.tau], 1), r.uniform(.6, 1.0, k), r.integers(0, n, k))
    m = Shader("cone", IOR=1.45, Roughness=.72); tip = m.attr("end"); m.set(Base_Color=m.mix(tip, (.030, .015, .008), m.mix(m.noise(60, 5), (.120, .074, .043), (.225, .165, .112)))); m.bump(m.noise(420, 4), .4, .0006)
    cones = nature.store("cones", [cone_model(f"cone {i}", m, .046 + .007 * i, .0175 + .002 * i, seed=i) for i in range(3)]); spots = np.array([(-.62, -4.02), (.95, -3.95), (1.42, -3.30), (-1.30, -3.62), (1.05, -1.28), (-.96, -1.30), (.42, -.92), (-.20, -4.36), (1.62, -2.25), (-1.62, -2.55), (2.35, -1.75), (-2.30, -1.45)]); more = np.stack([r.uniform(-4.5, 4.5, 60), r.uniform(-4.6, 4.5, 60)], 1); spots = np.concatenate([spots, more]); z = ground(spots[:, 0], spots[:, 1]); ok = z > water + .012; spots, z = spots[ok], z[ok]; k = len(spots)
    nature.scatter("cones about", cones, np.stack([spots[:, 0], spots[:, 1], z + .010 + .016 * mossy(spots[:, 0], spots[:, 1])], 1), np.stack([r.uniform(1.15, 1.9, k), r.normal(0, .25, k), r.random(k) * math.tau], 1), r.uniform(.8, 1.15, k), r.integers(0, 3, k)); print("FLOOR", len(bpy.data.objects["leaves"].data.vertices), "leaves,", k, "cones")


def fallen(ph, hosts, needles=520, leaves=16, seed=77):
    """Needles and a leaf or two on everything that faces the sky. hosts: objects that stand still."""
    import nature
    from mathutils.bvhtree import BVHTree
    bpy.context.view_layer.update(); r = np.random.default_rng(seed); P3, T3, base = [], [], 0
    for ob in hosts:
        me = ob.data; me.calc_loop_triangles(); v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", v); t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", t); m = np.array(ob.matrix_world); P3.append(v.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3]); T3.append(t.reshape(-1, 3) + base); base += len(me.vertices)
    p, t = np.concatenate(P3), np.concatenate(T3); a, b, c = p[t[:, 0]], p[t[:, 1]], p[t[:, 2]]; n = np.cross(b - a, c - a); area = np.linalg.norm(n, axis=1); up = n[:, 2] / np.maximum(area, 1e-12); w = np.where(up > .90, area, 0); pick = r.choice(len(t), (needles + leaves) * 4, p=w / w.sum()); q = r.random((len(pick), 2)); q = np.where(q.sum(1, keepdims=True) > 1, 1 - q, q); at = a[pick] + (b - a)[pick] * q[:, :1] + (c - a)[pick] * q[:, 1:]
    tree = BVHTree.FromPolygons(p.tolist(), t.tolist()); free = np.array([tree.ray_cast((*v[:2], v[2] + .003), (0, 0, 1), .30)[0] is None for v in at.tolist()]); at = at[free][:needles + leaves]; k = min(needles, len(at) - leaves); dry = nature.needle("loose needle", nature.dry_needles()); one = lambda s, m, lean: nature.turns(r.random(m) * math.tau, np.abs(r.normal(0, lean, m)), r.random(m) * math.tau)
    ob = nature.merge("fallen needles", [dry], np.zeros(k, int), at[:k] + (0, 0, .0009), one(1, k, .05), r.uniform(.6, 1.15, k)); bpy.context.scene.collection.objects.link(ob); models = leaf_models(ph)[:24:3]
    for i, v in enumerate(at[k:k + leaves]):
        o = bpy.data.objects.new(f"stray leaf {i}", models[i % len(models)].data); o.location = v + np.array((0, 0, .0012)); o.rotation_euler = (r.normal(0, .06), r.normal(0, .06), r.random() * 6.28); o.scale = (r.uniform(.6, .95),) * 3; bpy.context.scene.collection.objects.link(o)
    print("FALLEN", k, "needles", leaves, "leaves on", len(hosts), "things")


ROUTES = {}  # where every lead goes, for the ones laid after it


def lead(name, pts, r, mat, ground, seed=0, others=()):
    """A lead that has been coiled up before: it never lies quite straight. Where a point has z = None it lies on the floor, and over the leads that were laid before it."""
    dice = np.random.default_rng(900 + seed); c = np.asarray(P.smooth_path([(x, y, ground(x, y) + r * .7 if z is None else z) for x, y, z in pts], .012), float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]); way = np.gradient(c, axis=0); s = np.stack([-way[:, 1], way[:, 0]], 1); s /= np.maximum(np.linalg.norm(s, axis=1, keepdims=True), 1e-9)
    floor = np.asarray(ground(c[:, 0], c[:, 1]), float); on = np.convolve(np.pad((c[:, 2] - floor < .03).astype(float), 12, "edge"), np.ones(25) / 25, "valid"); f = dice.random(5) * math.tau; off = .021 * np.sin(d * math.tau / .71 + f[0]) + .012 * np.sin(d * math.tau / .37 + f[1]) + .0055 * np.sin(d * math.tau / .19 + f[2]); c[:, :2] += (off * on * soft(d, 0, .3) * soft(d[-1] - d, 0, .3))[:, None] * s
    low = np.asarray(ground(c[:, 0], c[:, 1]), float) + r * .6 + .006 * (np.sin(d * math.tau / .46 + f[3]) + .6 * np.sin(d * math.tau / .23 + f[4])) - .004; c[:, 2] = np.where(on > .99, low, np.maximum(c[:, 2], low))
    for o, ro in others:  # where two cross, the second one climbs over the first
        gap = np.hypot(c[:, None, 0] - o[None, :, 0], c[:, None, 1] - o[None, :, 1]); k = gap.argmin(1); gap = gap[np.arange(len(c)), k]; lift = 1 - soft(gap, (r + ro) * 1.05, .055); over = o[k, 2] + (r + ro) * 1.04; c[:, 2] = np.where(np.abs(c[:, 2] - o[k, 2]) < .06, np.maximum(c[:, 2], c[:, 2] * (1 - lift) + over * lift), c[:, 2])
    q = Made(); q.rod(c, r, mat, 14); ob = q.object(name, None, 180); ob["r"] = r; ROUTES[name] = (c, r)
    return ob
