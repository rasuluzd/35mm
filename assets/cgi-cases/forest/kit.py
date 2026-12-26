# What else a film crew has carried into the wood: a spotlight with a stepped lens, the metal case it travels in, and two old suitcases
# (Poly Haven, CC0). Everything faces -Y and stands on z = 0. Metres.
import glob
import math

import bpy
import numpy as np
from mathutils import Matrix, Vector

import props as P
import real
from real import Made, X, Y, Z, acg, aged, crinkle, facing, photo, rubber, soft, unit, used
from studio import Shader, layers

rng = np.random.default_rng(712)
N = 288
TURN = np.arange(N) / N * math.tau


# ------------------------------------------------------------------------------------------------- materials
def enamel(ph, name="lamp enamel", base=(.150, .166, .160), bare=(.47, .46, .44), size=.46):
    """Stove enamel, hammered, knocked about for forty years. The bald patches and long scratches come from a photograph of painted metal."""
    m = Shader(name, IOR=1.5); k = used(m, ph, .30, .0030, .015); f = m.math; at = m.at(scale=(1 / size,) * 3, turn=(.2, .1, .6))
    bald, sheen = photo(m, acg(ph, "PaintedMetal004", "Metalness"), at), photo(m, acg(ph, "PaintedMetal004", "Roughness"), at); blot, low, tall = m.noise(24, 7, .68), m.noise(4.2, 5, .6), m("SeparateXYZ", m("TexCoord", out="Object"), out=2)
    out = f("ADD", f("MULTIPLY", k["edge"], .80), f("MULTIPLY", f("SUBTRACT", blot, .5), 1.55)); chip = f("MAXIMUM", m.ramp(out, .55, .64), m.ramp(bald, .45, .85)); rim = f("SUBTRACT", f("MAXIMUM", m.ramp(out, .44, .55), m.ramp(bald, .12, .5)), chip, clamp=True)
    c = m.mix(m.ramp(low, .34, .68), base, [v * .72 for v in base]); c = m.mix(f("MULTIPLY", m.ramp(sheen, .20, .50), .30), c, [v * 1.6 for v in base]); burnt = f("MULTIPLY", m.ramp(f("ADD", tall, f("MULTIPLY", f("SUBTRACT", low, .5), .16)), .395, .475), .72); c = m.mix(burnt, c, (.052, .040, .030))  # the heat has browned it at the top
    c = m.mix(f("MULTIPLY", rim, .8), c, (.052, .026, .014)); c = m.mix(chip, c, m.mix(m.ramp(blot, .40, .66), bare, (.20, .105, .055))); c = m.mix(f("MULTIPLY", k["nook"], .82), c, (.013, .010, .007))
    dust = f("MULTIPLY", m.ramp(k["up"], .30, .95, .04, 1), m.ramp(k["smear"], .22, .62)); c = m.mix(f("MULTIPLY", dust, .55), c, (.118, .102, .078)); c = m.mix(m.ramp(k["spots"], .35, .9, 0, .30), c, (.12, .105, .085))
    r = f("ADD", f("ADD", .27, f("MULTIPLY", k["smear"], .32)), f("ADD", f("MULTIPLY", dust, .32), f("MULTIPLY", burnt, .22))); m.set(Base_Color=c, Roughness=r, Metallic=f("MULTIPLY", chip, f("SUBTRACT", .85, dust, clamp=True)))
    m.bump(m("TexVoronoi", Vector=m.at(), Scale=210, feature="SMOOTH_F1"), .30, .0009).bump(f("MULTIPLY", f("ADD", chip, f("MULTIPLY", k["scratch"], .6)), -1.0), .55, .0005).bump(blot, .10, .0012)
    return m


def travelled(ph, name="case alloy", base=(.50, .515, .52), size=.40):
    """Aluminium sheet that has been thrown in and out of vans: scuffed white along its edges, grey with dirt, mud along the foot."""
    m = Shader(name, Metallic=1.0); k = used(m, ph, size, .0028, .020); f = m.math; blot, low = m.noise(21, 7, .67), m.noise(5, 6, .62); at = m.at(scale=(1 / .55,) * 3, turn=(.4, .2, .1)); scuff = photo(m, acg(ph, "PaintedMetal004", "Metalness"), at); high = m("SeparateXYZ", m("TexCoord", out="Object"), out=2)
    c = m.mix(f("MULTIPLY", m.ramp(low, .40, .70), .62), base, [v * .46 for v in base]); c = m.mix(f("MULTIPLY", m.ramp(blot, .50, .74), .42), c, [v * .36 for v in base]); c = m.mix(f("MULTIPLY", f("MAXIMUM", k["edge"], m.ramp(scuff, .25, .85)), .75), c, (.74, .735, .72)); c = m.mix(f("MULTIPLY", k["nook"], .90), c, (.026, .021, .015))
    mud = m.ramp(f("ADD", high, f("MULTIPLY", f("SUBTRACT", m.noise(17, 8, .7), .5), .13)), .012, .072, 1, 0); dust = f("MULTIPLY", m.ramp(k["up"], .45, .97), m.ramp(k["smear"], .25, .62)); dirt = f("MAXIMUM", f("MULTIPLY", mud, .92), f("MULTIPLY", dust, .55)); c = m.mix(dirt, c, m.mix(blot, (.060, .040, .024), (.125, .105, .078)))
    r = f("ADD", f("ADD", .30, f("MULTIPLY", k["smear"], .30)), f("ADD", f("MULTIPLY", k["fine"], .40), f("MULTIPLY", dirt, .45))); m.set(Base_Color=c, Roughness=r, Metallic=f("SUBTRACT", 1.0, f("MULTIPLY", f("MAXIMUM", dirt, f("MULTIPLY", k["nook"], .8)), .95)))
    m.bump(low, .20, .0060).bump(k["fine"], .30, .0002).bump(f("MULTIPLY", k["scratch"], -1.0), .45, .0005).bump(f("MULTIPLY", mud, blot), .6, .0022)
    return m


# ------------------------------------------------------------------------------------------------- shapes
def polar(ring):
    """How far out an outline lies, for every angle."""
    a = np.arctan2(ring[:, 1], ring[:, 0]); o = np.argsort(a); far = np.linalg.norm(ring, axis=1)[o]; return lambda t: np.interp((np.asarray(t) + math.pi) % math.tau - math.pi, a[o], far, period=math.tau)


def along(t, *pts):
    pts = np.asarray(pts, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]); return np.stack([np.interp(t * d[-1], d, pts[:, i]) for i in range(pts.shape[1])], 1)


def arch(a, low, spring, top, r):
    """A housing seen from the front: flat below with rounded corners, straight sides, arched above."""
    q = np.linspace(0, math.pi / 2, 12); right = np.concatenate([np.stack([a - r + r * np.sin(q), low + r - r * np.cos(q)], 1), np.stack([a * np.cos(q) ** .86, spring + (top - spring) * np.sin(q) ** .92], 1)]); left = right[::-1] * (-1, 1); ring = np.concatenate([right, left[1:]])
    f = polar(along(np.arange(4000) / 4000, *ring, ring[0])); return np.stack([f(TURN) * np.cos(TURN), f(TURN) * np.sin(TURN)], 1)


def outward(ring):
    d = np.roll(ring, -1, 0) - np.roll(ring, 1, 0); n = np.stack([d[:, 1], -d[:, 0]], 1); return n / np.linalg.norm(n, axis=1, keepdims=True)


def level(ring, z): return np.column_stack([ring, np.broadcast_to(z, len(ring))])


def band(q, path, wide, thick, mat, r=.0014):
    """A flat bar bent along a path in the frame's XY plane, its width along Z."""
    from tv import outline
    path = np.asarray(path, float); d = np.gradient(path, axis=0); n = np.stack([d[:, 1], -d[:, 0]], 1); n /= np.linalg.norm(n, axis=1, keepdims=True); s = outline(thick, wide, r)
    q.grid(np.stack([np.column_stack([p + s[:, :1] * m, s[:, 1]]) for p, m in zip(path, n)]), mat, True, True, True)


def bent(*pts, r=.02, n=9):
    """A path with rounded corners."""
    pts = [np.asarray(p, float) for p in pts]; out = [pts[0]]
    for a, b, c in zip(pts, pts[1:], pts[2:]):
        u, w = unit(a - b), unit(c - b); k = min(r, np.linalg.norm(a - b) * .49, np.linalg.norm(c - b) * .49); t = np.linspace(0, 1, n)[:, None]; out += list((1 - t) ** 2 * (b + u * k) + 2 * t * (1 - t) * b + t ** 2 * (b + w * k))
    return np.array(out + [pts[-1]])


# ------------------------------------------------------------------------------------------------- the lamp
PIVOT = .262  # how high the lamp's axle is over the plate it stands on


def spotlight(ph, tilt=9, glow=1.0, watts=20):
    """A two-kilowatt film lamp of the fifties: a sheet-metal housing in a fork, a stepped lens, four doors. It is on, turned far down."""
    root = P.empty("film lamp"); q = Made(); paint, black = enamel(ph), crinkle(ph, "lamp black", (.0175, .0178, .0180), (.36, .34, .31), 1.30, .8, .26); steel, bright = aged(ph, "lamp steel", (.36, .355, .34), (.56, .53, .48), .30, .5, .7, .22), aged(ph, "lamp nickel"); dark, bakelite = Shader("lamp slot", Base_Color=(.004, .004, .004), Roughness=.9), rubber(ph, "bakelite", (.012, .010, .009))
    t = math.radians(tilt); H = facing((0, 0, PIVOT), (0, -math.cos(t), -math.sin(t))); body = arch(.147, -.158, .052, .166, .030); n = outward(body); q.frame = H
    s = np.linspace(-1, 1, 5); dents = [(rng.uniform(0, math.tau), rng.uniform(-.13, .07), rng.uniform(.018, .05), rng.uniform(.0008, .0024)) for _ in range(9)]
    def dent(z): return sum(k * np.exp(-(((TURN - a + math.pi) % math.tau - math.pi) * .15 / w) ** 2 - ((z - c) / w) ** 2) for a, c, w, k in dents) + .0007 * layers(np.cos(TURN) * .4 + 3, np.sin(TURN) * .4 + z, 7, 3, .5, 5, True)
    ring = lambda inset, z, bump=True: level(body - n * np.asarray(inset + (dent(z) if bump else 0)).reshape(-1, 1), z)
    # the housing: one sheet bent round, a rolled seam at each end
    rows = [ring(.0100 * (1 - math.sin(a)), -.156 - .0100 * math.cos(a) + .0100) for a in np.linspace(0, math.pi / 2, 5)] + [ring(0, -.140), ring(-.0008, -.1385), ring(-.0026, -.1355), ring(-.0008, -.1325), ring(0, -.131)] + [ring(0, z) for z in np.linspace(-.126, .078, 40)] + [ring(-.0008, .0805), ring(-.0026, .0835), ring(-.0008, .0865), ring(0, .088), ring(0, .100)]
    q.grid(np.stack(rows), paint, True, True, False)
    for a in np.linspace(0, math.tau, 26, endpoint=False):  # rivets along the rear seam
        i = int((a % math.tau) / math.tau * N); q.bolt((*body[i], -.1455), (*n[i], 0), .0027, steel, dark, slot=False)
    # louvres in both sides: pressed out of the sheet, open below
    for side in (-1, 1):
        for i in range(6):
            y = -.112 + .0265 * i; z = np.linspace(-.112, .052, 26); u = np.linspace(-1, 1, 26); end = np.clip(1 - np.abs(u) ** 7, 0, 1) ** .5; v = np.linspace(0, 1, 9); out = .0078 * np.sin(v * math.pi / 2)[:, None] * end[None]
            hood = np.stack([side * (.1462 + out), y + .0085 - v[:, None] * .0155 * np.ones_like(u), np.repeat(z[None], 9, 0)], -1); q.grid(hood if side > 0 else hood[:, ::-1], paint, False); lip = np.stack([hood[-1] + (0, -.0009, 0), hood[-1] * (0, 1, 1) + (side * .1445, -.0009, 0)], 0); q.grid(lip if side < 0 else lip[:, ::-1], dark, False); q.grid(np.stack([hood[-1], hood[-1] + (0, -.0009, 0)]), steel, False)
    # the chimney: an arched lid held clear of the housing, with the lamp's own light leaking out under it
    a = np.radians(np.linspace(46, 134, 60)); f = polar(body); top = lambda up, z: np.column_stack([(f(a) + up) * np.cos(a), (f(a) + up) * np.sin(a), np.full(len(a), z)])
    lid = [top(.0135, -.1180), top(.0175, -.1180), top(.0190, -.1150)] + [top(.0190 + .0006 * math.sin(k * 2), z) for k, z in enumerate(np.linspace(-.105, .058, 14))] + [top(.0190, .0650), top(.0175, .0680), top(.0135, .0680)]; q.grid(np.stack(lid), paint, False); q.grid(np.stack([top(.0140, .0680), top(.0140, -.1180)]), dark, False)
    for k in (0, -1):
        e = np.array([[(r + .0) * math.cos(a[k]), r * math.sin(a[k]), z] for z in (-.118, .068) for r in (f(a[k]) + .0135, f(a[k]) + .0190)]).reshape(2, 2, 3); q.grid(e, paint, False); q.grid(e[:, ::-1], paint, False)
    leak = Shader("lamp leak", Base_Color=(.02, .012, .006), Emission_Color=(1.0, .42, .12, 1), Emission_Strength=1.1 * glow); q.grid(np.stack([top(.0018, -.100), top(.0018, .052)]), leak, False); leak.mat.cycles.emission_sampling = "NONE"
    for g in (52, 90, 128):
        for z in (-.108, .058): g_ = math.radians(g); r = float(f(g_)); q.frame = H @ facing((r * math.cos(g_), r * math.sin(g_), z), (math.cos(g_), math.sin(g_), 0), (0, 0, 1)); q.lathe([(.0045, 0), (.0045, .0180)], steel, 16); q.bolt((0, 0, .0188), Z, .0042, steel, dark)
    # the back: switch, plug, focus wheel and the handle it is turned by
    q.frame = H @ facing((0, 0, -.156), -Z, Y); q.plate(np.stack([.112 * np.cos(TURN), .092 * np.sin(TURN) - .004], 1), .0022, paint, .0008); q.slab((-.050, .020, .001), (-.012, .052, .020), .003, black, 3); q.slab((-.040, .028, .019), (-.022, .044, .0245), .0016, bakelite, 2)
    q.frame = H @ facing((.030, -.052, -.158), -Z, Y); q.lathe([(.006, 0), (.006, .016), (.0265, .0165, .002), (.0265, .0330, .003), (.010, .0360, .002), (0, .0360)], bakelite, 192, (24, .0016, .018, .031)); q.frame = H @ facing((-.035, -.090, -.158), -Z, Y); q.lathe([(.0165, 0), (.0165, .008, .001), (.0130, .009), (.0130, .026, .002), (.0085, .046, .002), (.0060, .058)], bakelite, 60, (12, .0010, .010, .024))
    q.frame = H; q.rod(bent((0, .112, -.150), (0, .112, -.212), (0, .010, -.212), (0, .010, -.150), r=.026), .0062, steel, 18); q.rod(along(np.linspace(0, 1, 10), (0, .090, -.212), (0, .032, -.212)), np.array([.0085, .0115, .0122, .0124, .0125, .0125, .0124, .0122, .0115, .0085]), bakelite, 28)
    # the front: a cast door with the lens in it
    door = lambda inset, z: level(body + n * .0045 - n * inset, z); hole = lambda r, z: np.column_stack([r * np.cos(TURN), r * np.sin(TURN), np.full(N, z)]); g = np.linspace(0, math.pi / 2, 5)
    q.grid(np.stack([door(.004, .0930), door(0, .0950), door(0, .1190)] + [door(.0045 * (1 - math.cos(a)), .1190 + .0045 * math.sin(a)) for a in g[1:]] + [hole(.1290, .1235), hole(.1262, .1228), hole(.1240, .1205), hole(.1232, .1080), hole(.1210, .1000)]), black, True)
    q.lathe([(.1236, .1100), (.1236, .1165, .0008), (.1160, .1180, .0010), (.1130, .1165, .0005), (.1128, .1100)], steel, 160)
    for a in np.radians((38, 128, 218, 308)): q.frame = H @ facing((0, 0, 0), Z, (math.cos(a), math.sin(a), 0)); q.slab((-.0070, .1115, .1165), (.0070, .1300, .1255), .0010, steel, 2); q.bolt((0, .1262, .1255), Z, .0030, bright, dark)
    q.frame = H
    for y in (-.070, .062): q.slab((.1470, y - .017, .092), (.1590, y + .017, .122), .0035, black, 3); q.frame = H @ facing((.1570, y - .024, .1080), Y, Z); q.lathe([(0, 0), (.0050, 0, .0008), (.0050, .048, .0008), (0, .048)], steel, 24); q.frame = H
    q.slab((-.1600, -.016, .098), (-.1480, .016, .118), .003, steel, 3); q.rod(bent((-.158, 0, .104), (-.172, 0, .110), (-.176, 0, .134), r=.008), .0036, steel, 14)
    # the plate the doors hang on, held by three ears
    from tv import outline
    square = polar(along(np.arange(4000) / 4000, *outline(.308, .308, .016), outline(.308, .308, .016)[0])); sq = np.stack([square(TURN) * np.cos(TURN), square(TURN) * np.sin(TURN)], 1); q.grid(np.stack([level(sq, .1320), level(sq, .1340), hole(.1255, .1340), hole(.1255, .1320), level(sq, .1320)]), black, True); q.rod(np.vstack([hole(.1262, .1346), hole(.1262, .1346)[:2]]), .0021, black, 10, False)
    for a in (0, 90, 180, 270): c, s_ = math.cos(math.radians(a)), math.sin(math.radians(a)); q.frame = H @ facing((0, 0, 0), Z, (c, s_, 0)); q.slab((-.030, .1490, .1180), (.030, .1600, .1385), .0012, steel, 2); q.slab((-.030, .1420, .1355), (.030, .1590, .1385), .0010, steel, 2)
    # four doors, no two opened alike
    for a, open_, wide, far, long in ((90, 41, .284, .360, .188), (270, 29, .284, .352, .184), (180, 47, .280, .214, .168), (0, 24, .280, .214, .168)):
        F = H @ facing((0, 0, 0), Z, (math.cos(math.radians(a)), math.sin(math.radians(a)), 0)); o = math.radians(open_); hinge = np.array((0, .1500, .1440)); q.frame = F
        q.rod(np.stack([np.linspace(-wide * .47, wide * .47, 6), np.full(6, hinge[1]), np.full(6, hinge[2])], 1), .0028, steel, 14)
        for x in (-.105, 0, .105): q.frame = F @ facing((x - .017, hinge[1], hinge[2]), X, Z); q.lathe([(0, 0), (.0056, 0, .0008), (.0056, .034, .0008), (0, .034)], black, 24); q.frame = F; q.slab((x - .015, .1400, .1335), (x + .015, .1510, .1395), .0008, black, 2)
        L = F.copy() @ np.array([[1, 0, 0, 0], [0, math.sin(o), -math.cos(o), hinge[1]], [0, math.cos(o), math.sin(o), hinge[2]], [0, 0, 0, 1.0]]); q.frame = L; nu, nv = 41, 40; v = np.linspace(.004, 1, nv); u = np.linspace(-1, 1, nu); half = (wide + (far - wide) * v) / 2; r = .022; near = np.maximum(0, v * long - (long - r)); half = half - r + np.sqrt(np.maximum(r * r - near ** 2, 0)); half = np.maximum(half, .002)
        px, py = u[None] * half[:, None], np.repeat(v[:, None] * long, nu, 1); warp = .0042 * layers(px + a, py, 5, 3, .5, 9, True) - .002 + .0075 * np.exp(-((px - .13) ** 2 + (py - long) ** 2) / .0022) * (1 if a in (90, 0) else -.6) + .0016 * (soft(np.abs(py - long * .30), .0065, .0015)); face = np.stack([px, py, warp], -1); up = np.array((0, 0, .0007))
        q.grid(np.concatenate([face + up, (face - up)[:, ::-1]], 1), black, True, True, True); q.rod(np.concatenate([face[1:-1, 0], face[-1, 1:-1], face[1:-1, -1][::-1]]), .0017, black, 8)
        for x in (-.105, 0, .105):
            q.slab((x - .0135, .004, -.0022), (x + .0135, .034, .0022), .0007, steel, 1)
            for y in (.014, .026): q.bolt((x, y, .0022), Z, .0022, bright, dark, slot=False)
    # the fork it hangs in, with its brake
    q.frame = facing((0, 0, PIVOT), -Y); w = .1715; q.frame = q.frame @ np.array([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, -.012], [0, 0, 0, 1.0]]); band(q, bent((-w, .020), (-w, -.202), (w, -.202), (w, .020), r=.034, n=14), .034, .0058, paint); base = q.frame
    for s in (-1, 1):
        q.frame = base @ facing((s * .1475, 0, 0), X * s, Y); q.lathe([(.024, 0), (.024, .0200, .001), (.0150, .0205)], steel, 56); q.frame = base @ facing((s * .1742, 0, 0), X * s, Y); q.lathe([(.0215, 0), (.0215, .0040, .0012), (.0140, .0046), (.0140, .0100, .0010), (0, .0100)], steel, 56)
    q.frame = base @ facing((-.1840, 0, 0), -X, Y); q.lathe([(.0085, 0), (.0085, .014), (.0130, .0145, .001), (.0130, .034, .002), (0, .0345)], black, 48); a = math.radians(24); q.rod(along(np.linspace(0, 1, 9), (-.046 * math.cos(a), -.046 * math.sin(a), .024), (.046 * math.cos(a), .046 * math.sin(a), .024)), np.array([.0030, .0062, .0066, .0056, .0056, .0056, .0066, .0062, .0030]), black, 22)
    q.frame = base @ facing((.1842, 0, 0), X, Y); q.lathe([(.0110, 0), (.0110, .0080, .0008), (0, .0082)], bright, 6)
    # what it stands on: a stub in a socket on a steel plate
    q.frame = facing((0, .012, 0), Z, Y); q.slab((-.092, -.092, 0), (.092, .092, .0058), .0022, steel, 3); q.lathe([(.0320, .0055), (.0300, .0100, .003), (.0215, .0130, .003), (.0215, .0500, .0016), (.0150, .0505)], steel, 64); q.lathe([(.0140, .0480), (.0140, .0590)], bright, 48); q.lathe([(.0230, .0545), (.0230, .0570, .0008), (0, .0572)], steel, 6)
    for x in (-.074, .074):
        for y in (-.074, .074): q.bolt((x, y, .0058), Z, .0062, bright, dark, .0100)
    q.frame = q.frame @ facing((-.0210, 0, .0330), (-1, -.45, 0), Z); q.lathe([(.0052, 0), (.0052, .0200), (.0115, .0205, .0012), (.0115, .0320, .002), (0, .0326)], black, 48); q.rod(along(np.linspace(0, 1, 7), (-.030, .008, .0262), (.030, -.008, .0262)), .0044, steel, 14)
    # the maker's plate, without a maker
    q.frame = H @ facing((-.1475, .060, -.060), -X, Y); q.plate(outline(.062, .034, .003), .0014, bright, .0004); ink = Shader("lamp plate ink", Base_Color=(.012, .012, .012), Roughness=.6); q.text("2000 W", .0100, ink, (0, .0060), .0016); q.text("220 V", .0085, ink, (0, -.0075), .0016)
    for x in (-.027, .027): q.bolt((x, 0, .0014), Z, .0018, steel, dark, slot=False)
    q.frame = None; q.object("film lamp body", root, 34)
    # the lens: cut in steps, thick and faintly green, its back stippled, so that the globe behind it is seen as a glow
    glass = Shader("lamp lens", Base_Color=(.90, .955, .915), Roughness=.055, IOR=1.47, Transmission_Weight=1.0); g = Made(); g.frame = H; prof = [(.0002, .1212)] + [(r, .1212 - .0036 * (r / .030) ** 2) for r in (.010, .018, .024, .0296)]; r = .030
    while r < .1125:
        w = .0118; s = .12 + .50 * (r / .1125); prof += [(r, .1165 + s * w, .0003), (r + w * .5, .1165 + s * w * .56), (min(r + w - .0002, .1128), .1165, .0002)]; r += w
    g.lathe((prof + [(.1130, .1160), (.1130, .1125), (.0002, .1125)])[::-1], glass, 192, first=True, last=True); lens = g.object("film lamp lens", root, 24)
    hot = Shader("lamp globe", Base_Color=(0, 0, 0)); face = hot("LayerWeight", .5, out=1); hot.set(Emission_Color=hot.mix(hot.ramp(face, .10, .75), (1.0, .60, .26), (1.0, .26, .05)), Emission_Strength=hot.ramp(face, .02, .80, 13.0 * glow, .5 * glow)); hot.mat.cycles.emission_sampling = "NONE"; g = Made(); g.frame = H @ facing((0, -.040, .046), Y, Z); g.lathe([(0, -.006), (.021, -.004, .008), (.033, .020, .012), (.036, .045, .014), (.032, .070, .014), (.015, .088, .010), (0, .090)], hot, 56, first=False); globe = g.object("film lamp globe", root)
    globe.visible_diffuse = globe.visible_shadow = globe.visible_volume_scatter = False
    g = Made(); g.frame = H @ facing((0, 0, -.052), Z, Y); k = np.linspace(.004, 1, 14); g.lathe([(.064 * a, .030 * a * a) for a in k] + [(.066, .032)], aged(ph, "lamp mirror", (.80, .79, .76), (.80, .79, .76), .10, .1, .25), 72); g.lathe([(.0145, .030), (.0145, .058), (.020, .060)], bakelite, 32); g.object("film lamp mirror", root)
    for name, kind, at, energy, size in (("lamp inside", "POINT", (0, .004, .070), 1.7, .02), ("lamp beam", "SPOT", (0, 0, .150), watts, .075)):
        d = bpy.data.lights.new(name, kind); d.energy, d.color, d.shadow_soft_size = energy * glow, (1.0, .56, .24), size; o = bpy.data.objects.new(name, d); bpy.context.scene.collection.objects.link(o); o.parent = root; at = H @ np.array((*at, 1.0)); o.location = at[:3]
        if kind == "SPOT": d.spot_size, d.spot_blend = math.radians(104), .85; o.rotation_euler = Vector(H[:3, 2]).to_track_quat("-Z", "Y").to_euler()
    root["plug"] = [float(v) for v in (H @ np.array((-.035, -.090, -.216, 1.0)))[:3]]; root["back"] = [float(v) for v in -H[:3, 2]]
    return root


# ------------------------------------------------------------------------------------------------- the case
def case(ph, w=.68, d=.43, h=.262):
    """A transport case of pressed aluminium with cast corners, as film crews have always used. It has been dropped."""
    from tv import outline
    root = P.empty("metal case"); q = Made(); alloy, cast, steel = travelled(ph), aged(ph, "case corners", (.43, .435, .43), (.70, .69, .66), .36, .5, .7, .26), aged(ph, "case fittings", (.50, .49, .46), (.62, .56, .46), .26, .5, .6); dark, gum = Shader("case gap", Base_Color=(.004, .004, .004), Roughness=.9), rubber(ph, "case grip")
    r = .020; line = [np.array((w / 2 - r, -d / 2)), np.array((w / 2, -d / 2 + r)), np.array((w / 2, d / 2 - r)), np.array((w / 2 - r, d / 2)), np.array((-w / 2 + r, d / 2)), np.array((-w / 2, d / 2 - r)), np.array((-w / 2, -d / 2 + r)), np.array((-w / 2 + r, -d / 2))]; pts, corner = [], []
    for i in range(8):  # once round, five millimetres at a time; `corner` is how far it is to the nearest corner
        a, b = line[i - 1], line[i]
        if i % 2 == 0: m = max(2, int(np.linalg.norm(b - a) / .005)); u = np.arange(m) / m; pts += list(a + (b - a) * u[:, None]); corner += list(np.minimum(u, 1 - u) * np.linalg.norm(b - a))
        else: c = np.array((np.sign(a[0] + b[0]) * (w / 2 - r), np.sign(a[1] + b[1]) * (d / 2 - r))); g0 = math.atan2(*(a - c)[::-1]); g = g0 + np.arange(7) / 7 * math.pi / 2; pts += list(c + r * np.stack([np.cos(g), np.sin(g)], 1)); corner += [0] * 7
    ring, corner = np.array(pts), np.array(corner); n = outward(ring); flat = soft(corner, .040, .062); strap = 1 - soft(corner, .0235, .0265); lid = h - .068
    bead = lambda z, at, wide=.0085: np.exp(-((z - at) / wide) ** 4)
    blows = [(rng.integers(len(ring)), rng.uniform(.03, h - .03), rng.uniform(.012, .045), rng.uniform(.0010, .0042)) for _ in range(16)]
    def row(z, off=0.0, plain=False):
        o = np.full(len(ring), off)
        if not plain:
            o = o + .0042 * flat * (bead(z, .050) + bead(z, .099) + bead(z, h - .031, .0075)) + .0016 * strap
            for i, c, s, k in blows: g = np.linalg.norm(ring - ring[i], axis=1); o = o - k * np.exp(-(g / s) ** 2 - ((z - c) / s) ** 2) * (.25 + .75 * flat)
        return np.column_stack([ring + n * o[:, None], np.full(len(ring), z)])
    foot = [row(.0070 * (1 - math.cos(g)), -.0070 * (1 - math.sin(g)), True) for g in np.linspace(0, math.pi / 2, 5)]; q.grid(np.stack(foot + [row(z) for z in np.arange(.010, lid - .0165, .0032)] + [row(lid - .0160), row(lid - .0155, .0034, True), row(lid - .0040, .0040, True), row(lid - .0020, .0034, True), row(lid - .0015, -.0030, True)]), alloy, True, True)
    q.grid(np.stack([row(lid - .0015, -.0028, True), row(lid + .0015, -.0028, True)]), dark, True); top = h - .0090; q.grid(np.stack([row(lid + .0010, -.0030, True), row(lid + .0014, .0042, True), row(lid + .0030, .0050, True), row(lid + .0145, .0050, True), row(lid + .0165, .0036, True), row(lid + .0170)] + [row(z) for z in np.arange(lid + .0200, top, .0030)] + [row(top + .0090 * math.sin(g), -.0090 * (1 - math.cos(g)), True) for g in np.linspace(.15, math.pi / 2, 6)]), alloy, True)
    x, y = np.meshgrid(np.linspace(-w / 2 + .0090, w / 2 - .0090, 150), np.linspace(-d / 2 + .0090, d / 2 - .0090, 100)); edge = np.minimum(w / 2 - np.abs(x), d / 2 - np.abs(y)); z = .0036 * bead(edge, .056) - .0046 * soft(np.maximum(1 - np.abs(x) / (w / 2), 0) * np.maximum(1 - np.abs(y) / (d / 2), 0), .05, .9)
    for _ in range(9): cx, cy, s = rng.uniform(-w / 2, w / 2), rng.uniform(-d / 2, d / 2), rng.uniform(.012, .05); z = z - rng.uniform(.0008, .0036) * np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / s ** 2)
    q.grid(np.stack([x, y, h + np.where(edge < .012, 0, z)], -1), alloy, False)
    for sx in (-1, 1):  # corners, rivets
        for sy in (-1, 1):
            c = np.array((sx * (w / 2 - .016), sy * (d / 2 - .016)))
            for z0, z1 in ((.0, .046), (h - .044, h + .0022)): q.slab((c[0] - .0225, c[1] - .0225, z0 - .0018), (c[0] + .0225, c[1] + .0225, z1), .0125, cast, 5)
    for sy, long, axis in ((-1, w, 0), (1, w, 0), (-1, d, 1), (1, d, 1)):
        for s in (-1, 1):
            for z in np.arange(.064, lid - .02, .0365):
                p = np.array((s * (long / 2 - .0165), sy * (d / 2 + .0014), z)) if axis == 0 else np.array((sy * (w / 2 + .0014), s * (long / 2 - .0165), z)); q.bolt(p, -Y * -sy if axis == 0 else X * sy, .0033, steel, dark, slot=False)
        for t in np.arange(-long / 2 + .055, long / 2 - .05, .062):
            p = np.array((t, sy * (d / 2 + .0040), lid - .0095)) if axis == 0 else np.array((sy * (w / 2 + .0040), t, lid - .0095)); q.bolt(p, -Y * -sy if axis == 0 else X * sy, .0028, steel, dark, slot=False)
    front = lambda x, z, out=0.0: facing((x, -d / 2 - out, z), -Y)
    for x in (-.205, .205):  # draw latches
        q.frame = front(x, lid + .026, .0010); q.plate(outline(.040, .034, .004), .0024, steel, .0008); q.slab((-.013, -.018, .002), (.013, -.007, .0115), .0022, steel, 2); q.frame = front(x, lid - .044, .0010); q.plate(outline(.040, .052, .004), .0024, steel, .0008); q.slab((-.0150, -.020, .003), (.0150, .017, .0105), .0030, steel, 3); q.slab((-.0100, -.030, .0085), (.0100, -.016, .0125), .0020, steel, 2)
        for s in (-1, 1): q.rod(np.array([(s * .0105, .014, .0075), (s * .0105, .040, .0090), (s * .0105, .056, .0098)]), .0017, steel, 10)
        q.rod(np.array([(-.0110, .0560, .0098), (0, .0566, .0100), (.0110, .0560, .0098)]), .0017, steel, 10)
        for a in (-.015, .015): q.frame = front(x, lid - .044, .0034); q.bolt((a, .0215, 0), Z, .0024, steel, dark, slot=False); q.bolt((a, -.0215, 0), Z, .0024, steel, dark, slot=False)
    def handle(F):  # folded down against the sheet
        q.frame = F; q.plate(outline(.148, .030, .004), .0024, steel, .0008); q.rod(bent((-.056, 0, .006), (-.056, -.050, .0165), (.056, -.050, .0165), (.056, 0, .006), r=.014), .0036, steel, 14); q.rod(along(np.linspace(0, 1, 9), (-.036, -.050, .0165), (.036, -.050, .0165)), np.array([.0070, .0088, .0092, .0094, .0094, .0094, .0092, .0088, .0070]), gum, 24)
        for x in (-.056, .056): q.slab((x - .009, -.0085, .002), (x + .009, .0085, .0105), .0025, steel, 2)
        for x in (-.069, .069): q.bolt((x, 0, .0024), Z, .0030, steel, dark)
    handle(front(0, lid - .038, .0010))
    for s in (-1, 1): handle(facing((s * (w / 2 + .0010), 0, lid - .038), X * s))
    # a strip of cloth tape, as crews mark their cases, half worn off
    tape = Shader("cloth tape", Roughness=.86); f = tape.math; worn = tape.ramp(f("ADD", tape.noise(34, 7, .7), f("MULTIPLY", tape.noise(150, 4, .6), .35)), .56, .74); tape.set(Base_Color=tape.mix(worn, (.36, .345, .29), (.105, .092, .070))).bump(tape.noise(420, 2, .5), .35, .0003); pen = Shader("felt pen", Base_Color=(.014, .013, .015), Roughness=.7)
    q.frame = front(-.045, h - .031, .0046) @ np.array([[math.cos(.035), -math.sin(.035), 0, 0], [math.sin(.035), math.cos(.035), 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.0]]); u, v = np.meshgrid(np.linspace(-.076, .076, 40), np.linspace(-.0125, .0125, 8)); rag = .0016 * np.sin(v * 900 + np.sign(u)) * soft(np.abs(u), .070, .076); q.grid(np.stack([u + rag, v, .0006 + .0004 * np.sin(u * 60 + v * 90)], -1), tape, False); q.text("LYS  2", .0215, pen, (0, -.0010), .0013, "segoeprb.ttf")
    q.frame = None; ob = q.object("metal case body", root, 32); root["body"] = ob.name
    return root


# ------------------------------------------------------------------------------------------------- the suitcases

# ------------------------------------------------------------------------------------------------- a reel of film
def pressed(R, turn, seed, grid=.0022):
    """A disc of sheet steel as the press leaves it: five openings with rolled lips, ribs between them, a raised hub and a step at the rim. Points (x, y, height) and triangles."""
    from mathutils.geometry import delaunay_2d_cdt
    r = np.random.default_rng(seed); at = turn + np.arange(5) * math.tau / 5; C, w = .605 * R * np.stack([np.cos(at), np.sin(at)], 1), .250 * R; ring = lambda c, k, n: np.asarray(c) + k * np.stack([np.cos(np.arange(n) / n * math.tau), np.sin(np.arange(n) / n * math.tau)], 1)
    off = lambda p: np.linalg.norm(p[:, None] - C[None], axis=2).min(1) - w; n = int(2 * R / grid) + 2; i, j = np.meshgrid(np.arange(n), np.arange(int(n / .866) + 2), indexing="ij"); g = np.stack([(i + .5 * (j % 2)) * grid - R, j * grid * .866 - R], -1).reshape(-1, 2); g = g + r.normal(0, grid * .06, g.shape); far = np.linalg.norm(g, axis=1)
    g = g[(far < R - grid * .8) & (off(g) > .0046)]; p = np.concatenate([g, ring((0, 0), R, 420)] + [ring(c, w + d, 110) for c in C for d in (0, .0006, .0013, .0021, .0032)]); p, _, tri, *_ = delaunay_2d_cdt([Vector(q) for q in p], [], [], 0, 1e-7); p, tri = np.array([q[:] for q in p]), np.array([t[:] for t in tri]); mid = p[tri].mean(1); tri = tri[(off(mid) > -1e-5) & (np.linalg.norm(mid, axis=1) < R)]
    far, a = np.linalg.norm(p, axis=1), np.arctan2(p[:, 1], p[:, 0]); h = .0026 * np.exp(-(np.maximum(off(p), 0) / .0021) ** 2) + .0013 * soft(far / R, .905, .932)
    for k in at + math.pi / 5:
        u = np.array((math.cos(k), math.sin(k))); s, t = p @ u, p @ (-u[1], u[0]); h += .0032 * (1 - soft(np.hypot(t, np.maximum(0, np.maximum(.255 * R - s, s - .845 * R))) / (.030 * R + .012 * np.clip(s, 0, R)), .12, 1.0))
    h += .0026 * (1 - soft(far / R, .165, .195)) - .0014 * (1 - soft(far / R, .098, .112)); q = r.random(6) * math.tau; h += (far / R) ** 2 * (.0007 * np.sin(2 * a + q[0]) + .0004 * np.sin(3 * a + q[1]))
    for _ in range(5): c = R * .80 * math.sqrt(r.random()) * np.array((math.cos(q[2]), math.sin(q[2]))); q[2] += 2.4; h -= r.uniform(.0003, .0009) * np.exp(-(((p - c) ** 2).sum(1)) / (2 * r.uniform(.006, .015) ** 2))
    return np.column_stack([p, h]), tri, C, w


def film_reel(ph, R=.150, at=(0, 0, 0), turn=(0, 0, 0), full=.72, name="reel"):
    """A steel reel with film on it, as they are carried from cinema to cinema for thirty years. It stands on its rim and faces -Y."""
    root = P.empty(name, at, turn); q = Made(); steel = tinned(ph); brass, dark = real.aged(ph, "reel bush", (.52, .47, .36), (.60, .43, .20), .26, .6, .6, .06), Shader("reel hole", Base_Color=(.008, .007, .006), Roughness=.9)
    tube = lambda c, r0, r1, h, n, k=12: np.stack([np.column_stack([c[0] + (r0 + r1 * np.cos(b)) * math.cos(t), c[1] + (r0 + r1 * np.cos(b)) * math.sin(t), h + r1 * np.sin(b)]) for t in np.linspace(0, math.tau, n) for b in [np.arange(k) / k * math.tau]])
    for y, out, first, seed in ((-.0205, (0, -1, 0), .30, 4), (.0205, (0, 1, 0), math.pi - .30, 9)):
        q.frame = facing((0, y, R), out, (0, 0, 1)); v, tri, C, w = pressed(R - .0012, first, seed); q.raw(v, tri, np.full(len(tri), 3), steel); a = np.linspace(0, math.tau, 421); q.grid(tube((0, 0), R - .0021, .0021, .0010, 421), steel)
        for c in C: q.grid(tube(c, w + .0002, .0010, .0022, 97, 10), steel)
        for k in np.arange(6) / 6 * math.tau + .2: q.bolt((.138 * R * math.cos(k), .138 * R * math.sin(k), .0026), (0, 0, 1), .0030, steel, dark, dome=.62, slot=False)
        q.lathe([(.0128, .0006), (.0128, .0032, .0005), (.0098, .0044, .0006), (.0060, .0044, .0004), (.0056, -.0060)], brass, 48); q.lathe([(.0058, -.0030), (0, -.0030)], dark, 32); q.slab((-.0014, .0052, .0036), (.0014, .0100, .00452), .0002, dark, 1)
    q.frame = facing((0, 0, R), (0, -1, 0), (0, 0, 1)); q.lathe([(.026, -.0205), (.026, .0205)], steel, 64); q.object(name + " flanges", root)
    # the film: every turn lies a hair further in or out than the next, and here and there one sticks out
    r = np.random.default_rng(31); f = Made(); f.frame = q.frame; rad = np.arange(.0265, R * full, .00045); out = lambda: .0170 + np.abs(r.normal(0, .00009, len(rad))) + (r.random(len(rad)) < .06) * r.uniform(.0002, .0006, len(rad)); lo, hi = np.column_stack([rad, -out()]), np.column_stack([rad, out()])
    prof = np.concatenate([lo, [(R * full + .0003, -.0166), (R * full + .0003, .0166)], hi[::-1]]); t = np.arange(180) / 180 * math.tau; f.grid(np.stack([np.column_stack([a * np.cos(t), a * np.sin(t), np.full(180, b)]) for a, b in prof]), wound(R), True); f.object(name + " film", root, 60); return root


def tinned(ph, name="reel steel", base=(.43, .435, .43)):
    """Tinned steel that has been handled for decades: gone grey and blotchy, bright where it rubs, rust creeping out of the ribs, black grease in the corners."""
    m = Shader(name); k = used(m, ph, .24, .0020, .013); f = m.math; blot, low = m.noise(31, 7, .68), m.noise(8.5, 6, .64); at = m.at(scale=(1 / .30,) * 3, turn=(.5, .2, .8)); flake = photo(m, acg(ph, "PaintedMetal004", "Metalness"), at)
    c = m.mix(f("MULTIPLY", m.ramp(low, .38, .64), .70), base, [v * .40 for v in base]); c = m.mix(f("MULTIPLY", m.ramp(blot, .46, .72), .55), c, [v * .30 for v in base]); c = m.mix(f("MULTIPLY", k["edge"], .75), c, (.70, .69, .67))
    rust = f("MULTIPLY", m.ramp(f("ADD", f("ADD", f("MULTIPLY", low, .7), f("MULTIPLY", blot, .6)), f("ADD", f("MULTIPLY", k["nook"], .16), f("MULTIPLY", flake, .10))), .70, .86), .85); c = m.mix(rust, c, m.mix(blot, (.085, .036, .016), (.21, .105, .050))); c = m.mix(f("MULTIPLY", k["nook"], .90), c, (.018, .014, .010))
    dust = f("MULTIPLY", m.ramp(k["up"], .45, .97), m.ramp(k["smear"], .28, .65)); c = m.mix(f("MULTIPLY", dust, .5), c, (.125, .108, .086)); c = m.mix(f("MULTIPLY", m.ramp(k["spots"], .35, .9), .30), c, (.11, .095, .075))
    r = f("ADD", f("ADD", .20, f("MULTIPLY", k["smear"], .32)), f("ADD", f("MULTIPLY", k["fine"], .40), f("ADD", f("MULTIPLY", rust, .40), f("MULTIPLY", dust, .30)))); m.set(Base_Color=c, Roughness=r, Metallic=f("SUBTRACT", 1.0, f("MULTIPLY", f("ADD", f("ADD", dust, rust), k["nook"], clamp=True), .85)))
    m.bump(k["fine"], .35, .0002).bump(f("MULTIPLY", k["scratch"], -1.0), .45, .0004).bump(f("MULTIPLY", rust, blot), .55, .0008).bump(low, .14, .0030); return m


def wound(R):
    """The edges of the film on a reel: dark, silky and full of fine rings, and a pale one where a length of leader is spliced in."""
    m = Shader("wound film", IOR=1.5); f = m.math; at = m("SeparateXYZ", m("TexCoord", out="Object")); x, z = at.node.outputs[0], f("SUBTRACT", at.node.outputs[2], R); ring = f("SQRT", f("ADD", f("MULTIPLY", x, x), f("MULTIPLY", z, z))); fine, broad = (m("TexNoise", W=f("MULTIPLY", ring, k), noise_dimensions="1D", Scale=1.0, Detail=d) for k, d in ((2600, 2), (240, 3)))
    c = m.mix(m.ramp(fine, .30, .72), (.012, .009, .007), (.058, .040, .028)); c = m.mix(f("MULTIPLY", m.ramp(broad, .52, .70), .7), c, (.090, .068, .052)); pale = f("MULTIPLY", m.ramp(ring, .0905, .0908), m.ramp(ring, .0932, .0929)); c = m.mix(f("MULTIPLY", pale, .85), c, (.30, .285, .245))
    dust = m.ramp(m.noise(46, 6, .68), .54, .74); m.set(Base_Color=m.mix(f("MULTIPLY", dust, .30), c, (.13, .115, .095)), Roughness=f("ADD", .30, f("ADD", f("MULTIPLY", fine, .18), f("MULTIPLY", dust, .22)))); m.bump(fine, .5, .0003); return m


def suitcase(ph, which, scale, brown=None):
    """One of the two photographed suitcases, standing with its lid to the front. `brown`: the leather in another colour."""
    root = P.empty(f"suitcase {which}")
    with bpy.data.libraries.load(glob.glob(f"{ph}/vintage_suitcase/*.blend")[0]) as (src, dst): dst.objects = sorted(n for n in src.objects if f"_0{which}_" in n)
    obs = [o for o in dst.objects if o and o.type == "MESH"]; box = np.array([o.matrix_basis @ Vector(c) for o in obs for c in o.bound_box]); mid = (box.min(0) + box.max(0)) / 2
    for o in obs: bpy.context.scene.collection.objects.link(o); o.parent = root; o.matrix_basis = Matrix.Translation((-mid[0], -mid[1], -box[:, 2].min())) @ o.matrix_basis
    root.scale = (scale,) * 3; root["size"] = [float(v) for v in (box.max(0) - box.min(0)) * scale]
    for mat in {m for o in obs for m in o.data.materials}:
        b = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); m = Shader(mat.name, tree=mat.node_tree); m.bsdf = b; src = b.inputs["Base Color"].links[0].from_socket; f = m.math
        if brown: grey = m("RGBToBW", src); c = m.mix(.86, src, m("MixRGB", 1.0, m("CombineXYZ", grey, grey, grey), (*brown, 1), blend_type="MULTIPLY"))
        else: c = m("MixRGB", 1.0, src, (2.35, 2.10, 1.85, 1), blend_type="MULTIPLY")
        up = m("SeparateXYZ", m("NewGeometry", out="Normal"), out=2); dust = f("MULTIPLY", m.ramp(up, .35, .95, .05, .60), m.ramp(m.noise(9, 7, .66), .36, .66)); m.put(b.inputs["Base Color"], m.mix(dust, c, (.115, .099, .074)))
    return root

