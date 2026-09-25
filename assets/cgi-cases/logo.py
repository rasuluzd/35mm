# Case 2 — Logo: the supplied 35MM mark (public/brand/35mm.svg) machined as a solid aluminium object,
# standing on a honed black-stone floor in a dark studio. A tall strip softbox behind the camera sweeps
# its reflection across the faces once per loop while the camera drifts.
#
# The mark is built directly from the SVG outlines (no add-on needed): every glyph is sampled, inset for a
# real 45-degree face chamfer (scaled to the piece) and a light back deburr, tessellated evenly (clean wire pass)
# and extruded. Three finishes: brushed faces, satin chamfers, milled sides. The floating pieces hang on hidden
# back straps (see JOINTS). Micro-surface map: textures/logo-metal-micro.png (logo_textures.py). The clay pass
# has its own modelling lights; the wire pass drops the straps and folds the chamfers flat (see by_pass / in_wire).
import bpy, bmesh, math, os, re
import xml.etree.ElementTree as ET
from mathutils import Vector, Matrix
from mathutils.geometry import delaunay_2d_cdt
exec(open(os.path.join(r"C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm\assets\cgi-cases", "common.py")).read())

s = fresh_scene("logo")
SVG = os.path.join(os.path.dirname(os.path.dirname(ROOT)), "public", "brand", "35mm.svg")
MICRO = os.path.join(ROOT, "textures", "logo-metal-micro.png")

WIDTH = 2.6       # mark width in scene units
DEPTH = 0.2       # thickness of the machined letters
CHAMFER = 0.008   # 45-degree face chamfer; small pieces get a proportionally thinner one (see build_mark)
BACK_BREAK = 0.4  # the back edges only get a light deburr, a fraction of the face chamfer
EDGE = 0.055      # curve sampling: silhouettes stay smooth (about half a pixel of faceting at 1080 wide)
CAP = 0.07        # tessellation of the flat caps and walls (what the wire pass shows)

# ---------------------------------------------------------------- the mark, straight from the SVG
NUM = r"[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?"
TOKEN = re.compile(r"[MmLlHhVvCcSsZz]|" + NUM)

def path_loops(d):
    """SVG path data -> closed loops of segments ("L", p0, p1) / ("C", p0, c1, c2, p1)."""
    toks = TOKEN.findall(d)
    i, cmd = 0, "M"
    cur = start = (0.0, 0.0)
    last_c2, segs, loops = None, [], []
    def take(n):
        nonlocal i
        vals = [float(t) for t in toks[i:i + n]]
        i += n
        return vals
    while i < len(toks):
        if toks[i] in "MmLlHhVvCcSsZz":
            cmd = toks[i]; i += 1
            if cmd in "Zz":
                if cur != start:
                    segs.append(("L", cur, start))
                loops.append(segs); segs = []; cur = start; last_c2 = None
                continue
        rel, C = cmd.islower(), cmd.upper()
        ox, oy = cur if rel else (0.0, 0.0)
        if C == "M":
            x, y = take(2)
            if segs:
                loops.append(segs); segs = []
            cur = start = (ox + x, oy + y); last_c2 = None
            cmd = "l" if rel else "L"
        elif C == "L":
            x, y = take(2); p = (ox + x, oy + y)
            segs.append(("L", cur, p)); cur = p; last_c2 = None
        elif C == "H":
            (x,) = take(1); p = (cur[0] + x if rel else x, cur[1])
            segs.append(("L", cur, p)); cur = p; last_c2 = None
        elif C == "V":
            (y,) = take(1); p = (cur[0], cur[1] + y if rel else y)
            segs.append(("L", cur, p)); cur = p; last_c2 = None
        elif C in "CS":
            if C == "C":
                x1, y1, x2, y2, x, y = take(6); c1 = (ox + x1, oy + y1)
            else:
                x2, y2, x, y = take(4)
                c1 = (2 * cur[0] - last_c2[0], 2 * cur[1] - last_c2[1]) if last_c2 else cur
            c2, p = (ox + x2, oy + y2), (ox + x, oy + y)
            segs.append(("C", cur, c1, c2, p)); cur = p; last_c2 = c2
    if segs:
        loops.append(segs)
    return loops

def svg_loops(path):
    loops = []
    for el in ET.parse(path).getroot().iter():
        tag = el.tag.split("}")[-1]
        if tag == "path":
            loops += path_loops(el.get("d"))
        elif tag == "polygon":
            v = [float(t) for t in re.findall(NUM, el.get("points"))]
            pts = list(zip(v[0::2], v[1::2]))
            if pts[0] == pts[-1]:
                pts = pts[:-1]
            loops.append([("L", pts[j], pts[(j + 1) % len(pts)]) for j in range(len(pts))])
    return loops

def cubic(p0, c1, c2, p1, t):
    u = 1 - t
    return tuple(u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d for a, b, c, d in zip(p0, c1, c2, p1))

def flatten(segs, step, line_step, max_turn=math.radians(10), min_len=0.5):
    """Even sampling: straight runs split to ~line_step, curves refined until they turn less than max_turn,
    but never into segments shorter than min_len*step. On tight radii (the dot, the inner corners of the
    counters) that floor wins, so small loops get a few clean segments instead of a vertex cluster."""
    pts = []
    for seg in segs:
        if seg[0] == "L":
            p0, p1 = seg[1], seg[2]
            n = max(1, math.ceil(math.dist(p0, p1) / line_step))
            pts += [(p0[0] + (p1[0] - p0[0]) * j / n, p0[1] + (p1[1] - p0[1]) * j / n) for j in range(n)]
        else:
            dense = [cubic(*seg[1:], j / 400) for j in range(401)]
            pts.append(dense[0]); run, anchor_dir = 0.0, None
            for a, b in zip(dense, dense[1:]):
                seg_len = math.dist(a, b)
                if seg_len < 1e-9:
                    continue
                d = math.atan2(b[1] - a[1], b[0] - a[0])
                anchor_dir = d if anchor_dir is None else anchor_dir
                run += seg_len
                turn = abs((d - anchor_dir + math.pi) % (2 * math.pi) - math.pi)
                if (run >= step or (turn >= max_turn and run >= min_len * step)) and b != dense[-1]:
                    pts.append(b); run, anchor_dir = 0.0, None
    clean = []
    for p in pts:
        if not clean or math.dist(p, clean[-1]) > 1e-6:
            clean.append(p)
    if math.dist(clean[0], clean[-1]) < 1e-6:
        clean.pop()
    return clean

def signed_area(poly):
    return 0.5 * sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(poly, poly[1:] + poly[:1]))

def inset(poly, w, max_miter=2.4):
    """Offset a CCW polygon inward by w (mitred, clamped at sharp notches)."""
    n, out = len(poly), []
    for j in range(n):
        p0, p1, p2 = Vector(poly[j - 1]), Vector(poly[j]), Vector(poly[(j + 1) % n])
        e0, e1 = (p1 - p0).normalized(), (p2 - p1).normalized()
        n0, n1 = Vector((-e0.y, e0.x)), Vector((-e1.y, e1.x))   # left normals point inside for CCW
        bis = n0 + n1
        if bis.length < 1e-6:
            bis = n0
        bis.normalize()
        miter = min(w / max(bis.dot(n0), 1e-3), w * max_miter)
        out.append(tuple(p1 + bis * miter))
    return out

def inside(pt, poly):
    x, y, hit = pt[0], pt[1], False
    for (x0, y0), (x1, y1) in zip(poly, poly[1:] + poly[:1]):
        if (y0 > y) != (y1 > y) and x < x0 + (y - y0) * (x1 - x0) / (y1 - y0):
            hit = not hit
    return hit

def seg_dist(p, a, b):
    ab = (b[0] - a[0], b[1] - a[1]); ap = (p[0] - a[0], p[1] - a[1])
    t = max(0.0, min(1.0, (ap[0] * ab[0] + ap[1] * ab[1]) / max(ab[0] ** 2 + ab[1] ** 2, 1e-12)))
    return math.hypot(ap[0] - ab[0] * t, ap[1] - ab[1] * t)

def interior_points(poly, h):
    """Regular triangular lattice inside poly, kept clear of the boundary: the caps tessellate into an even,
    near-equilateral mesh (a perfect lattice has no cocircular quads, so the constrained Delaunay is unique).
    A piece too small for the grid (the dot, the small bar) gets its pole instead: a clean fan, not slivers."""
    xs, ys = [p[0] for p in poly], [p[1] for p in poly]
    pts, row = [], 0
    y = min(ys) + h * 0.5
    edges = list(zip(poly, poly[1:] + poly[:1]))
    while y < max(ys):
        x = min(xs) + (h * 0.5 if row % 2 else 0.0)
        while x < max(xs):
            q = (x, y)
            if inside(q, poly) and min(seg_dist(q, a, b) for a, b in edges) > 0.45 * h:
                pts.append(q)
            x += h
        y += h * 0.866; row += 1
    return pts or [pole(poly)[0]]

def pole(poly, res=0.004):
    """The interior point farthest from the outline, and that distance (the inscribed radius)."""
    import numpy as np
    P = np.asarray(poly, dtype=float); Q = np.roll(P, -1, axis=0)
    gx = np.arange(P[:, 0].min() + res / 2, P[:, 0].max(), res)
    gy = np.arange(P[:, 1].min() + res / 2, P[:, 1].max(), res)
    G = np.stack(np.meshgrid(gx, gy), -1).reshape(-1, 2)
    x, y = G[:, :1], G[:, 1:]
    x0, y0, x1, y1 = P[:, 0], P[:, 1], Q[:, 0], Q[:, 1]
    with np.errstate(divide="ignore", invalid="ignore"):
        cross = ((y0 > y) != (y1 > y)) & (x < x0 + (y - y0) * (x1 - x0) / (y1 - y0))
    G = G[cross.sum(1) % 2 == 1]
    d = Q - P
    t = np.clip(((G[:, None, :] - P) * d).sum(-1) / np.maximum((d * d).sum(-1), 1e-12), 0, 1)
    dist = np.linalg.norm(G[:, None, :] - (P + t[..., None] * d), axis=-1).min(1)
    i = int(dist.argmax())
    return (float(G[i, 0]), float(G[i, 1])), float(dist[i])

def build_mark():
    loops = svg_loops(SVG)
    raw = [p for segs in loops for seg in segs for p in (seg[1], seg[-1])]
    minx, maxx = min(p[0] for p in raw), max(p[0] for p in raw)
    k = WIDTH / (maxx - minx)
    cx = (minx + maxx) / 2
    # The flat feet of the Ms define the floor line; the rounded 3 and 5 settle a hair into it.
    base_y = 13.2
    bm = bmesh.new()
    polys = []
    wire_at = {}      # vertex -> where it sits in the wire pass (chamfer and deburr folded flat, see below)
    yf, yb = -DEPTH / 2, DEPTH / 2
    for segs in loops:
        pts = flatten(segs, EDGE / k, CAP / k)
        poly = [((x - cx) * k, (base_y - y) * k) for x, y in pts]        # (world X, world Z)
        if signed_area(poly) < 0:
            poly.reverse()
        polys.append(poly)
        n = len(poly)
        # A fixed chamfer would eat a fifth of the dot; scale it to the piece so it stays a fine machined edge.
        cf = min(CHAMFER, 0.12 * pole(poly)[1])
        cb = cf * BACK_BREAK
        # Front/back caps: constrained Delaunay of the inset outline plus even interior points.
        extra = interior_points(inset(poly, cf), CAP)
        def ring(poly2d, y):
            return [bm.verts.new((p[0], y, p[1])) for p in poly2d]
        rim = {}
        for side, y, c in (("front", yf, cf), ("back", yb, cb)):
            ins = inset(poly, c)
            cverts, _, cfaces, orig, _, _ = delaunay_2d_cdt(ins + extra, [(j, (j + 1) % n) for j in range(n)],
                                                             [list(range(n))], 1, 1e-7, True)
            vs = [bm.verts.new((v[0], y, v[1])) for v in cverts]
            for f in cfaces:
                vv = [vs[j] for j in f]
                face = bm.faces.new(vv if side == "back" else vv[::-1])
                face.material_index = 0
            out_of = {}                                  # input inset index -> cdt output vertex
            for oi, ids in enumerate(orig):
                for ii in ids:
                    if ii < n:
                        out_of[ii] = oi
            rim[side] = [vs[out_of[j]] for j in range(n)]
        front_in, back_in = rim["front"], rim["back"]
        # Chamfers (satin) and the milled side wall: one row each, so every silhouette is a single clean band in the wire.
        wall = DEPTH - cf - cb
        rows = 1
        levels = [yf + cf + wall * r / rows for r in range(rows + 1)]
        walls = [ring(poly, y) for y in levels]
        def strip(a, b, mat):
            for j in range(n):
                f = bm.faces.new([a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]])
                f.material_index = mat
        strip(front_in, walls[0], 1)
        for r in range(rows):
            strip(walls[r], walls[r + 1], 2)
        strip(walls[-1], back_in, 1)
        for j, (x, z) in enumerate(poly):
            for v, y in ((front_in[j], yf), (walls[0][j], yf), (walls[-1][j], yb), (back_in[j], yb)):
                wire_at[v] = (x, y, z)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.verts.index_update()
    wire_at = {v.index: co for v, co in wire_at.items()}
    mesh = bpy.data.meshes.new("mark")
    bm.to_mesh(mesh); bm.free()
    for poly in mesh.polygons:
        poly.use_smooth = True
    mesh.set_sharp_from_angle(angle=math.radians(30))
    obj = link(s, bpy.data.objects.new("Mark", mesh))
    # A 0.008 chamfer is a two-pixel sliver: in the wire pass its strips alias into a hairy outline. The "Wire" shape
    # key folds the chamfer and the back deburr flat (their strips collapse to zero area and drop out of the render),
    # so the wire shows each glyph as clean caps and one wall band. Switched per pass by in_wire below.
    obj.shape_key_add(name="Basis")
    folded = obj.shape_key_add(name="Wire", from_mix=False)
    for i, co in wire_at.items():
        folded.data[i].co = co
    to_world = lambda sx, sy: ((sx - cx) * k, (base_y - sy) * k)
    return obj, polys, to_world

# The floating pieces of the mark are held the way a sign fabricator would mount them: one blackened-steel flat
# bar per joint, set flush on the back face and spanning the cut, both ends buried behind the metal. Nothing
# crosses a cut, so from the front each one reads as a clean dark slot 0.2 deep and the mark stays as drawn.
# (axis, piece, carrier, span) with pieces indexed in SVG order. "v" joints hang a piece above its carrier across
# a horizontal cut (span = SVG x range); the "h" joint holds the dot beside the bar (span = SVG y range). Spans
# are the straight runs of each cut; the bar heights come from the real outlines and every bar is checked
# (and trimmed) so no corner ever shows past the metal.
JOINTS = [("v", 1, 0, (1.9, 3.39)), ("v", 1, 2, (4.3, 6.69)), ("v", 3, 4, (7.24, 9.59)),
          ("v", 5, 7, (13.24, 16.91)), ("v", 6, 7, (18.03, 21.76)), ("v", 8, 10, (22.35, 26.01)),
          ("v", 9, 10, (27.15, 30.87)), ("h", 11, 0, (4.8, 5.35))]
STRAP_BURY = 0.03                                   # how far each bar runs on behind the metal
STRAP_Y = (DEPTH / 2 - 0.002, DEPTH / 2 + 0.012)    # flush on the back face (the front is at y = -DEPTH/2)

def crossings(poly, value, axis):
    """Where the outline crosses x=value (axis 0, returns z) or z=value (axis 1, returns x)."""
    other, hits = 1 - axis, []
    for a, b in zip(poly, poly[1:] + poly[:1]):
        if (a[axis] > value) != (b[axis] > value):     # half-open: a vertex on the line counts once
            t = (value - a[axis]) / (b[axis] - a[axis])
            hits.append(a[other] + (b[other] - a[other]) * t)
    return hits

def strap_rect(P, C, axis, u0, u1, sign):
    """Bar across the cut between piece P and carrier C, in (u along the cut, w across it) coordinates.
    sign flips w so the piece is always on the +w side of the cut."""
    def faces(u):
        ph = [sign * h for h in crossings(P, u, axis)]
        if not ph:
            return None
        pf = min(ph)
        ch = [sign * h for h in crossings(C, u, axis) if sign * h < pf]
        return (max(ch), pf) if ch else None
    def world(u, w):
        return (u, sign * w) if axis == 0 else (sign * w, u)
    samples = [faces(u0 + (u1 - u0) * (i + 0.5) / 40) for i in range(40)]    # between the span ends, never on a corner
    samples = [f for f in samples if f]
    widest = 1.15 * max(f[1] - f[0] for f in samples)     # past the cut's own width it is open space, not the cut
    def covered(u, w):
        q = world(u, w)
        if inside(q, P) or inside(q, C):
            return True
        f = faces(u)
        return f is not None and f[0] <= w <= f[1] and f[1] - f[0] <= widest
    w0 = min(f[0] for f in samples) - STRAP_BURY
    w1 = max(f[1] for f in samples) + STRAP_BURY
    step, pad = 0.002, 0.002
    for _ in range(400):
        bad = [u for i in range(25) for j in range(13)
               for u, w in [(u0 - pad + (u1 - u0 + 2 * pad) * i / 24, w0 - pad + (w1 - w0 + 2 * pad) * j / 12)]
               if not covered(u, w)]
        if not bad:
            break
        mid = (u0 + u1) / 2
        if any(u < mid for u in bad):
            u0 += step
        if any(u >= mid for u in bad):
            u1 -= step
        if u1 - u0 < 0.02:
            raise RuntimeError("strap does not fit its cut")
    corners = [world(u, w) for u, w in ((u0, w0), (u1, w0), (u1, w1), (u0, w1))]
    xs, zs = [c[0] for c in corners], [c[1] for c in corners]
    return min(xs), max(xs), min(zs), max(zs)

def build_straps(polys, to_world):
    bm = bmesh.new()
    for axis_name, piece, carrier, span in JOINTS:
        if axis_name == "v":
            u0, u1 = sorted(to_world(v, 0)[0] for v in span)
            rect = strap_rect(polys[piece], polys[carrier], 0, u0, u1, 1)
        else:
            u0, u1 = sorted(to_world(0, v)[1] for v in span)
            rect = strap_rect(polys[piece], polys[carrier], 1, u0, u1, -1)
        x0, x1, z0, z1 = rect
        bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation(((x0 + x1) / 2, sum(STRAP_Y) / 2, (z0 + z1) / 2))
                              @ Matrix.Diagonal((x1 - x0, STRAP_Y[1] - STRAP_Y[0], z1 - z0, 1)))
    mesh = bpy.data.meshes.new("straps")
    bm.to_mesh(mesh); bm.free()
    return link(s, bpy.data.objects.new("Straps", mesh))

# ---------------------------------------------------------------- materials
def new_mat(name):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL":
            nt.nodes.remove(n)
    return mat, nt

def N(nt, kind, x=0, y=0, **props):
    n = nt.nodes.new(kind); n.location = (x, y)
    for key, value in props.items():
        setattr(n, key, value)
    return n

def math_node(nt, op, a, b=None, c=None, x=0, y=0):
    n = N(nt, "ShaderNodeMath", x, y, operation=op)
    for idx, v in enumerate((a, b, c)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            n.inputs[idx].default_value = v
        else:
            nt.links.new(v, n.inputs[idx])
    return n.outputs[0]

_micro = None
def micro_channels(nt, tile=0.7):
    """R scratches, G brushing streaks, B handling variation, box-projected in object space."""
    global _micro
    if _micro is None:
        _micro = bpy.data.images.load(MICRO, check_existing=True)
        _micro.colorspace_settings.name = "Non-Color"
    tc = N(nt, "ShaderNodeTexCoord", -1400, 0)
    mp = N(nt, "ShaderNodeMapping", -1200, 0)
    mp.inputs["Scale"].default_value = (1 / tile, 1 / tile, 1 / tile)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    tex = N(nt, "ShaderNodeTexImage", -1000, 0, image=_micro, projection="BOX", projection_blend=0.3, interpolation="Linear")
    nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
    sep = N(nt, "ShaderNodeSeparateColor", -700, 0)
    nt.links.new(tex.outputs["Color"], sep.inputs["Color"])
    return sep.outputs[0], sep.outputs[1], sep.outputs[2]

def brush_tangent(nt):
    """Highlights stretch across the grain: vertical on the faces (horizontal brushing), along the depth on the walls."""
    geo = N(nt, "ShaderNodeNewGeometry", -1000, -500)
    dot = N(nt, "ShaderNodeVectorMath", -800, -500, operation="DOT_PRODUCT")
    dot.inputs[1].default_value = (0, 1, 0)
    nt.links.new(geo.outputs["Normal"], dot.inputs[0])
    face = math_node(nt, "GREATER_THAN", math_node(nt, "ABSOLUTE", dot.outputs["Value"], x=-650, y=-500), 0.5, x=-500, y=-500)
    comb = N(nt, "ShaderNodeCombineXYZ", -300, -500)
    nt.links.new(math_node(nt, "SUBTRACT", 1.0, face, x=-400, y=-560), comb.inputs["Y"])
    nt.links.new(face, comb.inputs["Z"])
    return comb.outputs[0]

def metal(name, color, rough, rough_scratch, rough_streak, rough_blotch, aniso, bump=0.0):
    mat, nt = new_mat(name)
    out = nt.nodes["Material Output"]
    p = N(nt, "ShaderNodeBsdfPrincipled", 200, 0)
    nt.links.new(p.outputs[0], out.inputs["Surface"])
    scratch, streak, blotch = micro_channels(nt)
    r = math_node(nt, "MULTIPLY_ADD", blotch, rough_blotch, rough - rough_blotch * 0.5 - rough_streak * 0.5, x=-450, y=150)
    r = math_node(nt, "MULTIPLY_ADD", streak, rough_streak, r, x=-300, y=150)
    r = math_node(nt, "MULTIPLY_ADD", scratch, rough_scratch, r, x=-150, y=150)
    nt.links.new(r, p.inputs["Roughness"])
    tint = N(nt, "ShaderNodeValToRGB", -350, 350)
    lo = [c * 0.93 for c in color]; hi = [min(1.0, c * 1.05) for c in color]
    tint.color_ramp.elements[0].color = (*lo, 1); tint.color_ramp.elements[1].color = (*hi, 1)
    nt.links.new(streak, tint.inputs["Fac"])
    nt.links.new(tint.outputs["Color"], p.inputs["Base Color"])
    p.inputs["Metallic"].default_value = 1.0
    p.inputs["Specular Tint"].default_value = (0.97, 0.975, 0.98, 1)
    p.inputs["Anisotropic"].default_value = aniso
    if aniso > 0:
        nt.links.new(brush_tangent(nt), p.inputs["Tangent"])
    if bump > 0:
        b = N(nt, "ShaderNodeBump", -150, -250, invert=True)
        b.inputs["Strength"].default_value = bump
        b.inputs["Distance"].default_value = 0.0004
        nt.links.new(scratch, b.inputs["Height"])
        nt.links.new(b.outputs["Normal"], p.inputs["Normal"])
    return mat

mark, polys, to_world = build_mark()
straps = build_straps(polys, to_world)
mark.data.materials.append(metal("Brushed aluminium", (0.80, 0.805, 0.81), 0.12, 0.06, 0.05, 0.05, 0.9, bump=0.02))
# Satin, not mirror: the chamfers read as fine machined lines, not neon outlines.
mark.data.materials.append(metal("Satin chamfer", (0.9, 0.905, 0.91), 0.14, 0.06, 0.0, 0.04, 0.0, bump=0.015))
mark.data.materials.append(metal("Milled wall", (0.74, 0.745, 0.75), 0.3, 0.1, 0.04, 0.08, 0.5))
# Dark enough that every cut still reads as a clean line (about 14 against a 39 wall), with just enough sheen
# to show a plate in shadow rather than a hole in the render.
straps.data.materials.append(metal("Blackened steel", (0.07, 0.072, 0.075), 0.3, 0.05, 0.0, 0.05, 0.0))

# ---------------------------------------------------------------- set: honed black-stone floor rising into a painted cove
def cove(y0=4.0, radius=6.0, near=-13.5, top=14.0, half_width=26.0):
    """Infinity cove: the floor runs flat under the camera, then curves up into the back wall, so there is no horizon line."""
    profile = [(near + (y0 - near) * i / 8, 0.0) for i in range(9)]
    profile += [(y0 + radius * math.sin(a), radius * (1 - math.cos(a))) for a in (math.pi / 2 * i / 24 for i in range(1, 25))]
    profile.append((y0 + radius, top))
    verts = [(x, y, z) for x in (-half_width, half_width) for y, z in profile]
    n = len(profile)
    me = bpy.data.meshes.new("cove")
    me.from_pydata(verts, [], [(i, n + i, n + i + 1, i + 1) for i in range(n - 1)])
    for poly in me.polygons:
        poly.use_smooth = True
    obj = link(s, bpy.data.objects.new("Cyclorama", me))   # the name keeps it out of the wire pass
    mat, nt = new_mat("Honed basalt")
    p = N(nt, "ShaderNodeBsdfPrincipled", 400, 0)
    nt.links.new(p.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
    tc = N(nt, "ShaderNodeTexCoord", -1200, 0)
    big = N(nt, "ShaderNodeTexNoise", -950, 250)
    big.inputs["Scale"].default_value = 0.22; big.inputs["Detail"].default_value = 3; big.inputs["Roughness"].default_value = 0.55
    mid = N(nt, "ShaderNodeTexNoise", -950, 0)
    mid.inputs["Scale"].default_value = 2.4; mid.inputs["Detail"].default_value = 4; mid.inputs["Roughness"].default_value = 0.6
    fine = N(nt, "ShaderNodeTexNoise", -950, -250)
    fine.inputs["Scale"].default_value = 90; fine.inputs["Detail"].default_value = 2
    wave = N(nt, "ShaderNodeTexNoise", -950, -500)
    wave.inputs["Scale"].default_value = 0.9; wave.inputs["Detail"].default_value = 1
    for t in (big, mid, fine, wave):
        nt.links.new(tc.outputs["Object"], t.inputs["Vector"])
    patch = N(nt, "ShaderNodeValToRGB", -700, 250)
    patch.color_ramp.elements[0].position = 0.38; patch.color_ramp.elements[1].position = 0.68
    nt.links.new(big.outputs["Fac"], patch.inputs["Fac"])
    # Honed, not polished: a soft reflection with gentle patchiness from use and cleaning.
    r = math_node(nt, "MULTIPLY_ADD", patch.outputs["Color"], 0.07, 0.2, x=-450, y=250)
    r = math_node(nt, "MULTIPLY_ADD", mid.outputs["Fac"], 0.05, r, x=-300, y=250)
    r = math_node(nt, "MULTIPLY_ADD", fine.outputs["Fac"], 0.008, r, x=-150, y=250)
    # The cove rises into matte paint: roughness and colour blend by height.
    geo = N(nt, "ShaderNodeNewGeometry", -1200, -500)
    sepz = N(nt, "ShaderNodeSeparateXYZ", -1000, -500)
    nt.links.new(geo.outputs["Position"], sepz.inputs[0])
    rise = N(nt, "ShaderNodeMapRange", -800, -500, interpolation_type="SMOOTHSTEP")
    rise.inputs["From Min"].default_value = 0.03; rise.inputs["From Max"].default_value = 1.6
    nt.links.new(sepz.outputs["Z"], rise.inputs["Value"])
    rmix = N(nt, "ShaderNodeMapRange", 0, 250)
    nt.links.new(rise.outputs[0], rmix.inputs["Value"])
    nt.links.new(r, rmix.inputs["To Min"]); rmix.inputs["To Max"].default_value = 0.7
    nt.links.new(rmix.outputs[0], p.inputs["Roughness"])
    col = N(nt, "ShaderNodeValToRGB", -700, 0)
    col.color_ramp.elements[0].color = hex_rgb("#0b1113"); col.color_ramp.elements[1].color = hex_rgb("#151c1e")
    nt.links.new(mid.outputs["Fac"], col.inputs["Fac"])
    paint = N(nt, "ShaderNodeMix", 150, 0, data_type="RGBA")
    for sock in paint.inputs:
        if sock.name == "Factor" and sock.type == "VALUE":
            nt.links.new(rise.outputs[0], sock)
    col_in = [sk for sk in paint.inputs if sk.type == "RGBA"]
    nt.links.new(col.outputs["Color"], col_in[0]); col_in[1].default_value = hex_rgb("#1d2b2d")
    nt.links.new([o for o in paint.outputs if o.type == "RGBA"][0], p.inputs["Base Color"])
    bump = N(nt, "ShaderNodeBump", 0, -250)
    bump.inputs["Strength"].default_value = 0.05; bump.inputs["Distance"].default_value = 0.01
    nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], p.inputs["Normal"])
    obj.data.materials.append(mat)
    return obj

floor = cove()

# ---------------------------------------------------------------- light and reflection control
def emissive_card(name, corners, strength, color, ramp_x, ramp_z, camera=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(corners, [], [(0, 1, 2, 3)])
    obj = link(s, bpy.data.objects.new(name, me))
    mat, nt = new_mat(name)
    tc = N(nt, "ShaderNodeTexCoord", -900, 0)
    sep = N(nt, "ShaderNodeSeparateXYZ", -700, 0)
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    ramps = []
    for axis, stops, y in (("X", ramp_x, 150), ("Z", ramp_z, -150)):
        rp = N(nt, "ShaderNodeValToRGB", -450, y)
        rp.color_ramp.interpolation = "B_SPLINE"
        els = rp.color_ramp.elements
        while len(els) < len(stops):
            els.new(0.5)
        for el, (pos, val) in zip(els, stops):
            el.position = pos; el.color = (val, val, val, 1)
        nt.links.new(sep.outputs[axis], rp.inputs["Fac"])
        ramps.append(rp.outputs["Color"])
    mul = N(nt, "ShaderNodeVectorMath", -150, 0, operation="MULTIPLY")
    nt.links.new(ramps[0], mul.inputs[0]); nt.links.new(ramps[1], mul.inputs[1])
    tintm = N(nt, "ShaderNodeVectorMath", 50, 0, operation="MULTIPLY")
    nt.links.new(mul.outputs[0], tintm.inputs[0]); tintm.inputs[1].default_value = hex_rgb(color)[:3]
    em = N(nt, "ShaderNodeEmission", 250, 0)
    em.inputs["Strength"].default_value = strength
    nt.links.new(tintm.outputs[0], em.inputs["Color"])
    nt.links.new(em.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
    obj.data.materials.append(mat)
    obj.visible_camera = camera
    obj.visible_shadow = False
    return obj

# What the brushed faces see: a tall soft gradient behind the camera, standing on the floor. The top of each face
# mirrors the card's lower edge and the base mirrors the floor, so a lit lower edge gives the faces a natural
# falloff (about 100 at the top of the M to 75 at its foot) and they read as bare aluminium, not gunmetal.
card = final_only(emissive_card("ReflectionCard", [(-7, -12.9, 0), (7, -12.9, 0), (7, -12.9, 4.2), (-7, -12.9, 4.2)],
                                0.8, "#e4ecec", [(0.0, 0.3), (0.5, 1.0), (1.0, 0.3)], [(0.0, 0.3), (0.14, 0.62), (0.42, 1.0), (1.0, 0.45)]))
# Backdrop light: a soft pool low on the cove, right behind the mark, so silhouettes and their reflections separate.
backdrop = area(s, "Backdrop", (0, 3.4, 5.4), (0, 7.8, 0.9), 600, (7.0, 1.6), "#cfe0e0")
CLAY_BACKDROP, CLAY_KEY, CLAY_FILL = 250, 160, 20   # clay-pass energies (see by_pass below)
CLAY_KEY_AT = (-5.5, -3.5, 3.5)
# Gridded top strip straight above the mark: only its reflection matters (it draws the top chamfers), so it
# gives no diffuse light and sits out the clay pass, where it would paint a hard-edged pool on the floor.
top = final_only(area(s, "Top", (0, 0.05, 3.0), (0, 0.05, 0.0), 130, (3.4, 0.6), "#f2f6f6"))
top.data.spread = math.radians(50)
top.visible_diffuse = False
# Rims sit above the mark's centre line, so the curved chamfers catch them on their upper shoulders only.
# Specular kept at 0.6 so the curves of the 3 and 5 get a fine shoulder line, not a gel-bevel outline.
for name, x, power, tint in (("RimL", -3.8, 70, "#e8f2f4"), ("RimR", 3.8, 40, "#ffe9cf")):
    area(s, name, (x, 0.35, 1.5), (0, 0, 0.55), power, (0.5, 2.2), tint).data.specular_factor = 0.6
# Clay-pass lighting. The metal needs none of it and on the set it would only lift the dark cove, so these
# lights switch with the pass: render_case.py hides every final_only object for clay and wire, and the energy
# below is driven by the reflection card's hide_render (0 in the final). Simple expressions, so the drivers
# evaluate with Python auto-run off, headless or live.
def by_pass(light, final, clay):
    fc = light.data.driver_add("energy")
    drv = fc.driver
    drv.type = "SCRIPTED"
    var = drv.variables.new()
    var.name, var.type = "clay", "SINGLE_PROP"
    var.targets[0].id_type = "OBJECT"
    var.targets[0].id = card
    var.targets[0].data_path = "hide_render"
    drv.expression = f"{final} + clay * {clay - final}"
    return light

by_pass(backdrop, 600, CLAY_BACKDROP)
# A gridded key from the front left: it rakes the mark and falls off softly across the floor towards the lens.
key = by_pass(area(s, "Key", CLAY_KEY_AT, (0, 0, 0.45), 0, (4.0, 4.0), "#f4f7f7"), 0, CLAY_KEY)
key.data.spread = math.radians(60)
by_pass(area(s, "Fill", (0, -0.5, 4.2), (0, -0.5, 0.0), 0, (6.0, 6.0), "#eef3f3"), 0, CLAY_FILL)

# The wire pass is the only one that hides the floor, so the floor's hide_render tells these drivers it is running
# (same mechanism as by_pass). There the back straps scale to nothing, since they are hardware, not the mark's
# topology, and the cuts stay open as drawn; and the mark switches to its folded-chamfer "Wire" shape key.
def in_wire(owner, path, expression, index=-1):
    drv = owner.driver_add(path, index).driver
    drv.type = "SCRIPTED"
    var = drv.variables.new()
    var.name, var.type = "wire", "SINGLE_PROP"
    var.targets[0].id_type = "OBJECT"
    var.targets[0].id = floor
    var.targets[0].data_path = "hide_render"
    drv.expression = expression

for i in range(3):
    in_wire(straps, "scale", "1 - wire", i)
in_wire(mark.data.shape_keys, 'key_blocks["Wire"].value', "wire")

# The sweep: a tall strip softbox on a rail behind the camera, its lower edge on the floor.
sweep = area(s, "Sweep", (-3.19, -11.6, 1.5), (-3.19, 0.0, 1.5), 0, (0.40, 3.0), "#ffffff")
sweep.data.spread = math.radians(90)
# Crosses the mark while the final pass is on screen in the breakdown (frames 102-174); dark at 1 and 193.
# The rail ends were fitted from measured renders (band position vs rail x and camera drift): the band meets the left edge
# of the mark at ~104 and leaves the right edge at ~171. The rail eases in and out like a motion-control move, and the
# softbox dims up and down at the ends.
SWEEP = 6.5  # a broad, soft band: the lit M faces peak just under 235/255 and keep their grain
for frame, x, energy in ((1, -3.19, 0), (96, -3.19, 0), (104, None, SWEEP), (166, None, SWEEP), (176, 2.63, 0), (193, 2.63, 0)):
    if x is not None:
        sweep.location.x = x
        sweep.keyframe_insert("location", index=0, frame=frame)
    sweep.data.energy = energy
    sweep.data.keyframe_insert("energy", frame=frame)
# Blender 5 keeps the object and light-data channels in one layered action (two slots); the set covers either layout.
for action in {sweep.animation_data.action, sweep.data.animation_data.action}:
    for fc in iter_fcurves(action):
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"; kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"

s.world.node_tree.nodes["Background"].inputs[0].default_value = hex_rgb("#0a1214")
s.world.node_tree.nodes["Background"].inputs[1].default_value = 0.03

# ---------------------------------------------------------------- camera: 85 mm, slow seamless drift
cam = camera(s, (0, -10.2, 1.25), (0, 0, 0.30), lens=85, dof=10.1, fstop=2.2)
pivot = link(s, bpy.data.objects.new("Pivot", None))
cam.parent = pivot
for frame, angle in ((1, -6), (97, 6), (193, -6)):
    pivot.rotation_euler.z = math.radians(angle)
    pivot.keyframe_insert("rotation_euler", index=2, frame=frame)
# Render budget: metal-to-metal and metal-to-floor need a few glossy bounces, nothing needs deep diffuse.
s.cycles.max_bounces = 5
s.cycles.glossy_bounces = 3
s.cycles.diffuse_bounces = 2
s.cycles.transmission_bounces = 0
s.cycles.volume_bounces = 0
s.cycles.transparent_max_bounces = 2
# The floor sees the metal through a glossy bounce: filter it and clamp the rare indirect spike so the honed
# stone reads as fine grain, not denoiser speckle.
s.cycles.blur_glossy = 0.6
s.cycles.sample_clamp_indirect = 12
# OIDN rather than OptiX: the floor also mirrors the Top-lit chamfers (glossy to glossy), and the OptiX denoiser
# leaves those as white salt that shimmers from frame to frame. OIDN on the GPU clears it for ~0.4 s a frame.
# render_case.py leaves the denoiser alone, so this carries into every pass.
s.cycles.denoiser = "OPENIMAGEDENOISE"
s.cycles.denoising_use_gpu = True
s.cycles.denoising_prefilter = "ACCURATE"
s.cycles.denoising_quality = "HIGH"
s.frame_set(1)
print("logo scene ready", len(mark.data.polygons), "faces,", len(JOINTS), "straps")
