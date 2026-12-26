# Does anything stand inside anything else?  For every pair of things: how far one has to be moved before they no longer cut each other, in millimetres.
# blender -b <scene>.blend -P crossing.py -- [nature]     Things that rest on each other show 0 or 1.
import sys, time
import bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
LOOSE = ("stray leaf", "fallen needles", "moss", "needles", "floating", "twigs", "sorrel", "grass", "leaves", "cones", "air", "ground", "puddle", "flag", "wick", "bark")  # what may lie on, in and over things
WAYS = [Vector(v).normalized() for v in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1), (1, 1, 0), (1, -1, 0), (-1, 1, 0), (-1, -1, 0), (0, 1, 1), (0, -1, 1), (1, 0, 1), (-1, 0, 1))]


def soup(ob, dg, matrix=None):
    """The triangles of an object where it stands: count × 3 × 3."""
    e = ob.evaluated_get(dg)
    try: me = e.to_mesh()
    except RuntimeError: return np.zeros((0, 3, 3), np.float32)
    n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", co); me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", t); e.to_mesh_clear()
    M = np.array(matrix if matrix is not None else ob.matrix_world, np.float32); co = co.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]; return co[t.reshape(-1, 3)]


def tree(T): return BVHTree.FromPolygons(T.reshape(-1, 3).tolist(), np.arange(len(T) * 3).reshape(-1, 3).tolist())


def near(T, lo, hi): return T[((T.max(1) >= lo) & (T.min(1) <= hi)).all(1)]


def depth(A, B, steps=(.0005, .001, .002, .003, .005, .008, .012, .018, .026, .036, .05, .07, .1, .15)):
    """0 when they are clear of each other, else the shortest way out in metres, with the way and where it is."""
    lo, hi = np.maximum(A.min((0, 1)), B.min((0, 1))), np.minimum(A.max((0, 1)), B.max((0, 1)))
    if (lo > hi).any(): return 0, None, None
    a, b = near(A, lo - .16, hi + .16), near(B, lo - .16, hi + .16)
    if not len(a) or not len(b): return 0, None, None
    tb = tree(b); hits = tree(near(a, lo, hi)).overlap(tb) if len(near(a, lo, hi)) else []
    if not hits: return 0, None, None
    q = near(a, lo, hi)[[h[0] for h in hits]]; where = q.reshape(-1, 3); where = (where.min(0), where.max(0)); a = near(a, where[0] - .17, where[1] + .17)
    for d in steps:
        for w in WAYS:
            if not tree(a + np.array(w * d, np.float32)).overlap(tb): return d, tuple(round(v, 1) for v in w), where
    return steps[-1], None, where


def settle(root, others, way, back=.06, reach=.30, gap=.0003):
    """Moves a thing along `way` until it just touches the others, as a hand puts it down. It starts `back` before the place it was given."""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); family = lambda r: [soup(c, dg) for c in [r, *r.children_recursive] if c.type in ("MESH", "CURVE")]; w = np.array(Vector(way).normalized(), np.float32)
    A = np.concatenate([t for t in family(root) if len(t)]) - w * back; lo, hi = np.minimum(A.min((0, 1)), A.min((0, 1)) + w * reach) - .01, np.maximum(A.max((0, 1)), A.max((0, 1)) + w * reach) + .01
    B = tree(near(np.concatenate([t for o in others for t in family(o) if len(t)]), lo, hi)); hit = lambda d: bool(tree(A + w * np.float32(d)).overlap(B)); d = 0
    if hit(0): print("SETTLE", root.name, "starts inside something"); return None
    while d < reach and not hit(d + .004): d += .004
    if d >= reach: print("SETTLE", root.name, "meets nothing"); return None
    a, b = d, d + .004
    while b - a > .0001: m = (a + b) / 2; a, b = (a, m) if hit(m) else (m, b)
    root.location = Vector(root.location) + Vector(way).normalized() * (a - back - gap); bpy.context.view_layer.update(); print("SETTLE", root.name, "moved", round((a - back - gap) * 1000, 1), "mm to", tuple(round(v, 4) for v in root.location)); return a


def things(dg):
    """Name → triangles, of everything somebody has put there."""
    s = bpy.context.scene; out = {}
    for o in s.objects:
        if o.parent or o.type in ("LIGHT", "CAMERA") or o.name.startswith(LOOSE) or any(m.type == "NODES" for m in o.modifiers): continue
        L = [soup(c, dg) for c in [o, *o.children_recursive] if c.type in ("MESH", "CURVE") and not c.name.startswith("puddle")]; L = [t for t in L if len(t)]
        if L: out[o.name] = np.concatenate(L)
    return out


def growing(dg, middle=(.2, -.4), reach=4.4):
    """The large things that grow and lie about near the pile, each by itself."""
    out = {}; s = bpy.context.scene
    for i, k in enumerate(dg.object_instances):
        if k.is_instance and k.object.name.startswith(("branches", "ferns", "saplings", "boulders", "rocks", "stones", "roots", "trees")):
            m = k.matrix_world; tree_ = k.object.name.startswith("trees")
            if (m.translation.x - middle[0]) ** 2 + (m.translation.y - middle[1]) ** 2 < (reach + 3 * tree_) ** 2: out[f"{k.object.name} at {m.translation.x:.2f},{m.translation.y:.2f}"] = soup(k.object.original, dg, m.copy())
    for o in s.objects:
        if o.name.startswith("bark ") and o.name[5:].isdigit(): out[o.name] = soup(o, dg)
    return out


def report(nature=False, least=.0015):
    t = time.time(); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); T = things(dg); names = list(T); bad = []
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            d, way, where = depth(T[a], T[b])
            if d >= least: bad.append((d, a, b, way, where))
    if nature:
        for g, G in growing(dg).items():
            for a in names:
                if len(G) and a not in ("dead_tree_trunk_02_LOD0", "dead_tree_trunk"):
                    d, way, where = depth(G, T[a])
                    if d >= .004: bad.append((d, a, g, way, where))
    for d, a, b, way, where in sorted(bad, key=lambda q: -q[0]): print(f"INSIDE {a} / {b}: {d * 1000:.1f} mm, out {way}, at x {where[0][0]:.2f}…{where[1][0]:.2f} y {where[0][1]:.2f}…{where[1][1]:.2f} z {where[0][2]:.2f}…{where[1][2]:.2f}")
    print("CROSSING", len(names), "things,", "nothing stands inside anything else" if not bad else f"{len(bad)} pairs cut each other", f"{time.time() - t:.0f} s"); return bad


if __name__ == "__main__" and "--" in sys.argv: bpy.context.scene.frame_set(401); report("nature" in sys.argv)
