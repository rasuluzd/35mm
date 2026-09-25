# Case 3 — Miljø: a set that does not exist. A lime-plaster hall opening onto a terrace through an
# arcade above the sea; the low sun swings behind the arches, so light, shafts in the haze and shadows travel
# across a terrazzo floor and back each loop. Studio study, not a client production.
# Every mesh is built from coordinates (no booleans, no bpy.ops) so it runs headless and in a live
# Blender, and the wire pass shows clean, even topology.
import bpy, bmesh, math, os
exec(open(os.path.join(r"C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm\assets\cgi-cases", "common.py")).read())

s = fresh_scene("space")
c = s.cycles
c.max_bounces = 6
c.diffuse_bounces = 3          # a 4th bounce measured ~1 code value in the shade; not worth its time
c.glossy_bounces = 2
c.transmission_bounces = 2
c.transparent_max_bounces = 4
c.volume_bounces = 0          # single scattering is what reads as shafts; more is noise and time
c.caustics_reflective = False
c.caustics_refractive = False
c.blur_glossy = 0.6
c.sample_clamp_indirect = 6.0
s.view_settings.look = "AgX - Medium High Contrast"
s.view_settings.exposure = -0.15   # a low-key room, cool in shade, so the case sits with the ink/petrol studies

# ---------------------------------------------------------------- dimensions (metres)
Y0, T, H = 2.75, 0.8, 6.0          # arcade inner face, wall thickness, ceiling height
XL, XR, YF = -3.95, 7.55, -7.5     # left wall, right wall, front wall (inner faces)
PITCH, R, ZS = 1.8, 0.55, 4.2      # arch pitch, arch radius, springing height
CX = [-2.7 + PITCH * k for k in range(6)]   # four arches in frame, two more off to the right
YT = Y0 + T                        # outer face of the arcade
TER = 5.4                          # terrace depth to the parapet

def lerp(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))

class Mesh:
    """Vertex-welding mesh builder; faces are wound later by recalculating normals."""
    def __init__(self):
        self.verts, self.faces, self.index = [], [], {}
    def v(self, p):
        key = tuple(round(x, 5) for x in p)
        if key not in self.index:
            self.index[key] = len(self.verts); self.verts.append(tuple(p))
        return self.index[key]
    def quad(self, a, b, c_, d):
        ids = [self.v(a), self.v(b), self.v(c_), self.v(d)]
        if len(set(ids)) == 4: self.faces.append(ids)
        elif len(set(ids)) == 3: self.faces.append(list(dict.fromkeys(ids)))
    def grid(self, origin, du, dv, nu, nv):
        for i in range(nu):
            for j in range(nv):
                p = lambda a, b: tuple(o + u * a / nu + w * b / nv for o, u, w in zip(origin, du, dv))
                self.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1))

def make(name, m, mat=None, recalc=True, smooth=False, sharp=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(m.verts, [], m.faces)
    if recalc:
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me); bm.free()
    me.validate()
    if smooth:
        me.shade_smooth()
        if sharp is not None: me.set_sharp_from_angle(angle=math.radians(sharp))
    if mat: me.materials.append(mat)
    return link(s, bpy.data.objects.new(name, me))

def ruled(a, b, origin, step):
    """a..b cut at every multiple of step from origin, so mesh lines follow the bay / divider grid."""
    k0, k1 = math.ceil((a - origin) / step + 1e-6), math.floor((b - origin) / step - 1e-6)
    return [a] + [origin + k * step for k in range(k0, k1 + 1)] + [b]

def even(a, b, n):
    return [a + (b - a) * i / n for i in range(n + 1)]

def slab(m, X, Y, Z):
    """A closed box gridded on explicit cut lists per axis (so cells can follow the bays)."""
    C = (X, Y, Z)
    for axis in range(3):
        u, w = [(1, 2), (0, 2), (0, 1)][axis]
        for side in (C[axis][0], C[axis][-1]):
            def P(a, b):
                p = [0.0, 0.0, 0.0]; p[axis] = side; p[u] = a; p[w] = b
                return tuple(p)
            for a0, a1 in zip(C[u], C[u][1:]):
                for b0, b1 in zip(C[w], C[w][1:]):
                    m.quad(P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1))

def box(m, lo, hi, cell=0.45, n=None):
    """A closed box whose faces are gridded at roughly `cell` spacing (or n cuts per axis)."""
    n = n or [max(1, round((b - a) / cell)) for a, b in zip(lo, hi)]
    slab(m, *(even(a, b, k) for a, b, k in zip(lo, hi, n)))

def bevel(obj, width=0.012, segments=3, angle=35):
    b = obj.modifiers.new("bevel", "BEVEL")
    b.width = width; b.segments = segments; b.limit_method = "ANGLE"; b.angle_limit = math.radians(angle)
    b.mark_sharp = True; b.use_clamp_overlap = True
    return b

# ---------------------------------------------------------------- shader helpers
def new_mat(name):
    mat = bpy.data.materials.new(name); mat.use_nodes = True
    nt = mat.node_tree
    return mat, nt, nt.nodes, nt.links, nt.nodes["Principled BSDF"]

def add(nt, kind, inputs=None, **attrs):
    n = nt.nodes.new(kind)
    for k, v in attrs.items(): setattr(n, k, v)
    for k, v in (inputs or {}).items(): n.inputs[k].default_value = v
    return n

def ramp(nt, src, stops, interp="LINEAR"):
    r = add(nt, "ShaderNodeValToRGB")
    cr = r.color_ramp; cr.interpolation = interp
    while len(cr.elements) < len(stops): cr.elements.new(0.5)
    for el, (pos, col) in zip(cr.elements, stops):
        el.position = pos
        el.color = hex_rgb(col) if isinstance(col, str) else (col, col, col, 1.0)
    nt.links.new(src, r.inputs["Fac"])
    return r

def math_node(nt, op, a, b=None, clamp=False):
    n = add(nt, "ShaderNodeMath", operation=op, use_clamp=clamp)
    for i, x in enumerate((a, b)):
        if x is None: continue
        if isinstance(x, (int, float)): n.inputs[i].default_value = x
        else: nt.links.new(x, n.inputs[i])
    return n.outputs[0]

def mix_col(nt, fac, a, b):
    n = add(nt, "ShaderNodeMix", data_type="RGBA")
    sock = lambda ident: next(x for x in n.inputs if x.identifier == ident)
    for ident, x in (("A_Color", a), ("B_Color", b)):
        if isinstance(x, str): sock(ident).default_value = hex_rgb(x)
        else: nt.links.new(x, sock(ident))
    if isinstance(fac, (int, float)): n.inputs["Factor"].default_value = fac
    else: nt.links.new(fac, n.inputs["Factor"])
    return next(o for o in n.outputs if o.identifier == "Result_Color")

def noise(nt, vec, scale, detail=4.0, rough=0.55, dims="3D", distortion=0.0):
    n = add(nt, "ShaderNodeTexNoise", {"Scale": scale, "Detail": detail, "Roughness": rough, "Distortion": distortion},
            noise_dimensions=dims)
    nt.links.new(vec, n.inputs["Vector"])
    return n

def coords(nt, scale=(1, 1, 1)):
    tc = add(nt, "ShaderNodeTexCoord")
    if scale == (1, 1, 1): return tc.outputs["Object"]
    mp = add(nt, "ShaderNodeMapping"); mp.inputs["Scale"].default_value = scale
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    return mp.outputs[0]

def bump(nt, p, layers):
    """layers: [(height_socket, strength, distance)] chained into the principled normal."""
    normal = None
    for height, strength, dist in layers:
        b = add(nt, "ShaderNodeBump", {"Strength": strength, "Distance": dist})
        nt.links.new(height, b.inputs["Height"])
        if normal is not None: nt.links.new(normal, b.inputs["Normal"])
        normal = b.outputs[0]
    nt.links.new(normal, p.inputs["Normal"])

# ---------------------------------------------------------------- materials
def plaster_mat(name="lime-plaster", sand=True):
    """Lime plaster: soft cloudy mottling, trowel undulation and a fine sand grain (left off far away,
    where the grain is below a pixel and only reads as speckle)."""
    mat, nt, N, L, p = new_mat(name)
    co = coords(nt)
    broad = noise(nt, co, 0.35, 4, 0.55)
    mottle = noise(nt, co, 1.6, 5, 0.55, distortion=0.3)
    mix = math_node(nt, "ADD", math_node(nt, "MULTIPLY", broad.outputs["Fac"], 0.55),
                    math_node(nt, "MULTIPLY", mottle.outputs["Fac"], 0.45))
    col = ramp(nt, mix, [(0.34, "#aebbbd"), (0.5, "#b6c3c5"), (0.66, "#bdc9cb")])
    # A faint grey bloom of dirt in the bottom metre, broken up by the mottle.
    z = add(nt, "ShaderNodeSeparateXYZ"); L.new(co, z.inputs[0])
    low = add(nt, "ShaderNodeMapRange", {"From Min": 0.0, "From Max": 0.9, "To Min": 1.0, "To Max": 0.0})
    L.new(z.outputs[2], low.inputs["Value"])
    grime = math_node(nt, "MULTIPLY", math_node(nt, "POWER", low.outputs[0], 2.0), mottle.outputs["Fac"])
    col = mix_col(nt, math_node(nt, "MULTIPLY", grime, 0.3), col.outputs["Color"], "#848f8f")
    L.new(col, p.inputs["Base Color"])
    rough = ramp(nt, mottle.outputs["Fac"], [(0.3, 0.8), (0.7, 0.93)])
    L.new(rough.outputs["Color"], p.inputs["Roughness"])
    p.inputs["Specular IOR Level"].default_value = 0.35
    trowel = noise(nt, coords(nt, (1.0, 1.0, 0.35)), 2.2, 3, 0.5)
    layers = [(trowel.outputs["Fac"], 0.1, 0.01)]
    if sand: layers.append((noise(nt, co, 260, 2, 0.5).outputs["Fac"], 0.035, 0.001))
    bump(nt, p, layers)
    return mat

def terrazzo_mat():
    """Honed terrazzo: three sizes of rounded marble chips floating in a grey cement matrix (not a
    Voronoi mosaic), brass divider strips on the bay grid."""
    mat, nt, N, L, p = new_mat("terrazzo")
    co = coords(nt)
    warp = noise(nt, co, 9.0, 2, 0.5)
    def chips(scale, radius, share, wobble, angular=True):
        # Each Voronoi cell holds at most one stone: the disc round its feature point clipped by the
        # cell's own (shrunk) polygon, so stones are angular fragments rather than dots; the outline is
        # wobbled by a low-frequency warp, and size and colour are drawn per cell.
        off = add(nt, "ShaderNodeVectorMath", operation="SUBTRACT"); L.new(warp.outputs["Color"], off.inputs[0])
        off.inputs[1].default_value = (0.5, 0.5, 0.5)
        amp = add(nt, "ShaderNodeVectorMath", operation="SCALE"); L.new(off.outputs[0], amp.inputs[0])
        amp.inputs["Scale"].default_value = wobble / scale
        vec = add(nt, "ShaderNodeVectorMath", operation="ADD"); L.new(co, vec.inputs[0]); L.new(amp.outputs[0], vec.inputs[1])
        f1 = add(nt, "ShaderNodeTexVoronoi", {"Scale": scale, "Randomness": 0.85}, voronoi_dimensions="2D", feature="F1")
        L.new(vec.outputs[0], f1.inputs["Vector"])
        cid = add(nt, "ShaderNodeTexWhiteNoise", noise_dimensions="3D"); L.new(f1.outputs["Position"], cid.inputs["Vector"])
        r = math_node(nt, "MULTIPLY", math_node(nt, "ADD", math_node(nt, "MULTIPLY", cid.outputs["Color"], 0.7), 0.45), radius)
        mask = math_node(nt, "MULTIPLY", math_node(nt, "LESS_THAN", f1.outputs["Distance"], r),
                         math_node(nt, "LESS_THAN", cid.outputs["Value"], share))
        if angular:
            ed = add(nt, "ShaderNodeTexVoronoi", {"Scale": scale, "Randomness": 0.85}, voronoi_dimensions="2D", feature="DISTANCE_TO_EDGE")
            L.new(vec.outputs[0], ed.inputs["Vector"])
            mask = math_node(nt, "MULTIPLY", mask, math_node(nt, "GREATER_THAN", ed.outputs["Distance"], 0.1))
        return mask, math_node(nt, "DIVIDE", cid.outputs["Value"], share)
    # Colour from the chip's own id: mostly pale marble close to the matrix, a few grey, rare dark
    # green-grey and warm stones. Low contrast, so the floor reads as honed stone at phone size.
    palette = [(0.0, "#c6cdcd"), (0.4, "#b9c1c1"), (0.72, "#a6afb0"), (0.9, "#8d9798"), (0.965, "#63706f"), (0.985, "#a18d71")]
    cloud = noise(nt, co, 0.45, 3, 0.5)
    col = ramp(nt, cloud.outputs["Fac"], [(0.35, "#9ea8ab"), (0.65, "#a6b0b3")]).outputs["Color"]
    stones = None
    for scale, radius, share, wobble, angular in ((120.0, 0.34, 0.9, 0.25, False), (42.0, 0.42, 0.55, 0.3, True),
                                                  (14.0, 0.42, 0.16, 0.35, True)):
        mask, cid = chips(scale, radius, share, wobble, angular)
        col = mix_col(nt, mask, col, ramp(nt, cid, palette, "CONSTANT").outputs["Color"])
        stones = mask if stones is None else math_node(nt, "MAXIMUM", stones, mask)
    big_mask = stones
    # Divider strips, 3 mm, on the 1.8 m bay grid (x on the pier axes, y from the arcade face).
    sep = add(nt, "ShaderNodeSeparateXYZ"); L.new(co, sep.inputs[0])
    dx = math_node(nt, "PINGPONG", math_node(nt, "SUBTRACT", sep.outputs[0], -3.6), 0.9)
    dy = math_node(nt, "PINGPONG", math_node(nt, "SUBTRACT", sep.outputs[1], Y0), 0.9)
    strip = math_node(nt, "LESS_THAN", math_node(nt, "MINIMUM", dx, dy), 0.0016)
    col = mix_col(nt, strip, col, "#b8955f")
    L.new(col, p.inputs["Base Color"])
    L.new(strip, p.inputs["Metallic"])
    wear = noise(nt, co, 0.9, 4, 0.6)
    rough = ramp(nt, wear.outputs["Fac"], [(0.3, 0.3), (0.75, 0.5)]).outputs["Color"]
    rough = math_node(nt, "SUBTRACT", rough, math_node(nt, "MULTIPLY", big_mask, 0.05))
    L.new(rough, p.inputs["Roughness"])
    p.inputs["Specular IOR Level"].default_value = 0.42   # honed, not polished: the sun glint stays off clipping
    grain = noise(nt, co, 180, 2, 0.5)
    bump(nt, p, [(grain.outputs["Fac"], 0.03, 0.001)])
    return mat

def travertine_mat(name="travertine", pores=1.0):
    """Honed travertine: broad bedding that undulates, soft warm banding and fewer, larger open pores
    drawn out along the bed (no fine pinstripe: at web size that reads as paper or wood grain)."""
    mat, nt, N, L, p = new_mat(name)
    co = coords(nt)
    # Lift the bedding up and down by a few centimetres over the block so the layers are never ruled lines.
    lift = noise(nt, co, 0.8, 2, 0.5)
    dz = math_node(nt, "MULTIPLY", math_node(nt, "SUBTRACT", lift.outputs["Fac"], 0.5), 0.06)
    shift = add(nt, "ShaderNodeCombineXYZ"); L.new(dz, shift.inputs["Z"])
    wco = add(nt, "ShaderNodeVectorMath", operation="ADD"); L.new(co, wco.inputs[0]); L.new(shift.outputs[0], wco.inputs[1])
    def stretched(scale):
        mp = add(nt, "ShaderNodeMapping"); mp.inputs["Scale"].default_value = scale
        L.new(wco.outputs[0], mp.inputs["Vector"])
        return mp.outputs[0]
    beds = noise(nt, stretched((0.6, 0.6, 9.0)), 1.1, 5, 0.62, distortion=0.35)
    streak = noise(nt, stretched((3.0, 3.0, 40.0)), 2.0, 4, 0.55)
    band = math_node(nt, "ADD", math_node(nt, "MULTIPLY", beds.outputs["Fac"], 0.88), math_node(nt, "MULTIPLY", streak.outputs["Fac"], 0.12))
    col = ramp(nt, band, [(0.32, "#c4b498"), (0.48, "#d3c7b1"), (0.6, "#dcd2c0"), (0.72, "#cfc1a7")]).outputs["Color"]
    pore = noise(nt, stretched((2.2, 2.2, 13.0)), 4.2, 2, 0.5)
    pmask = ramp(nt, pore.outputs["Fac"], [(0.715, 0.0), (0.735, 1.0 * pores)]).outputs["Color"]
    col = mix_col(nt, pmask, col, "#6b5a43")
    L.new(col, p.inputs["Base Color"])
    rough = math_node(nt, "ADD", math_node(nt, "MULTIPLY", pmask, 0.3), 0.5)
    L.new(rough, p.inputs["Roughness"])
    inv = math_node(nt, "SUBTRACT", 1.0, pmask)
    grain = noise(nt, co, 150, 2, 0.5)
    bump(nt, p, [(inv, 0.45, 0.003), (grain.outputs["Fac"], 0.06, 0.001)])
    return mat

def bronze_mat():
    """Polished cast bronze: warm metal with a faint low-frequency patina in colour and polish, so it is
    not a perfect chrome ball. It mirrors the sunlit floor and is the frame's one warm accent (with the
    brass floor strips)."""
    mat, nt, N, L, p = new_mat("bronze")
    co = coords(nt)
    cloud = noise(nt, co, 2.4, 4, 0.55)
    col = ramp(nt, cloud.outputs["Fac"], [(0.35, "#a58457"), (0.65, "#b89668")]).outputs["Color"]
    L.new(col, p.inputs["Base Color"])
    p.inputs["Metallic"].default_value = 1.0
    polish = noise(nt, co, 3.1, 3, 0.5)
    rough = add(nt, "ShaderNodeMapRange", {"From Min": 0.3, "From Max": 0.7, "To Min": 0.13, "To Max": 0.19})
    L.new(polish.outputs["Fac"], rough.inputs["Value"])
    L.new(rough.outputs[0], p.inputs["Roughness"])
    return mat

def sea_mat():
    """Open sea far below the terrace: dark blue-grey, glossy, with long swells running along the shore."""
    mat, nt, N, L, p = new_mat("sea")
    p.inputs["Base Color"].default_value = hex_rgb("#26343a")
    p.inputs["Roughness"].default_value = 0.3     # wave slopes: bluer sky in the band, a soft glitter path under the sun
    p.inputs["IOR"].default_value = 1.33
    swell = noise(nt, coords(nt, (0.02, 0.12, 1.0)), 1.0, 3, 0.5)
    chop = noise(nt, coords(nt, (0.4, 1.2, 1.0)), 1.0, 2, 0.5)
    bump(nt, p, [(swell.outputs["Fac"], 0.25, 1.0), (chop.outputs["Fac"], 0.1, 0.2)])
    return mat

def paving_mat():
    """Exterior limestone paving, 0.9 x 0.6 m slabs with open joints, sun-bleached."""
    mat, nt, N, L, p = new_mat("paving")
    co = coords(nt)
    sep = add(nt, "ShaderNodeSeparateXYZ"); L.new(co, sep.inputs[0])
    dx = math_node(nt, "PINGPONG", sep.outputs[0], 0.45)
    dy = math_node(nt, "PINGPONG", math_node(nt, "SUBTRACT", sep.outputs[1], YT), 0.3)
    joint = math_node(nt, "LESS_THAN", math_node(nt, "MINIMUM", dx, dy), 0.004)
    cloud = noise(nt, co, 1.4, 5, 0.6)
    col = ramp(nt, cloud.outputs["Fac"], [(0.3, "#bdb3a1"), (0.7, "#d0c7b6")]).outputs["Color"]
    col = mix_col(nt, joint, col, "#6f675b")
    L.new(col, p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.78
    bump(nt, p, [(math_node(nt, "SUBTRACT", 1.0, joint), 0.4, 0.004), (noise(nt, co, 60, 3, 0.6).outputs["Fac"], 0.2, 0.002)])
    return mat

HAZE_Y0 = -1.5   # haze starts just in front of the plinth: none between the lens and the hero

def haze_mat(density, anisotropy=0.68, name="haze"):
    mat = bpy.data.materials.new(name); mat.use_nodes = True
    nt = mat.node_tree; N = nt.nodes
    N.remove(N["Principled BSDF"])
    vol = add(nt, "ShaderNodeVolumePrincipled", {"Color": hex_rgb("#eef1f1"), "Anisotropy": anisotropy})
    # Full density in the arch openings, falling steeply (1.5 power) to zero just in front of the plinth, so
    # the shafts are born at the arches and the sphere is seen through clean air. A smooth ramp only:
    # noise-driven dust measured ~40% slower per frame in Cycles 5.2 and was not visible at web size.
    tc = add(nt, "ShaderNodeTexCoord")
    depth = add(nt, "ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"], depth.inputs[0])
    fall = add(nt, "ShaderNodeMapRange", {"From Min": HAZE_Y0, "From Max": Y0, "To Min": 0.0, "To Max": 1.0})
    nt.links.new(depth.outputs[1], fall.inputs["Value"])
    # Thinner at floor level, so the sun stripes on the floor and the plinth stay crisp while the beams
    # read overhead against the arcade's dark inner face. In the slab right in front of the arcade, where
    # the beams are born and the pier shadows between them are widest, full density starts lower (1.2 m),
    # so the four shafts separate instead of merging into one band.
    slab = add(nt, "ShaderNodeMapRange", {"From Min": Y0 - 1.9, "From Max": Y0 - 1.1, "To Min": 2.8, "To Max": 1.2})
    nt.links.new(depth.outputs[1], slab.inputs["Value"])
    rise = add(nt, "ShaderNodeMapRange", {"From Min": 0.6, "To Min": 0.3, "To Max": 1.0})
    nt.links.new(depth.outputs[2], rise.inputs["Value"])
    nt.links.new(slab.outputs[0], rise.inputs["From Max"])
    d = math_node(nt, "MULTIPLY", math_node(nt, "MULTIPLY", math_node(nt, "POWER", fall.outputs[0], 1.5), rise.outputs[0]), density)
    nt.links.new(d, vol.inputs["Density"])
    nt.links.new(vol.outputs[0], N["Material Output"].inputs["Volume"])
    return mat

plaster = plaster_mat()
plaster_far = plaster_mat("lime-plaster-far", sand=False)
terrazzo = terrazzo_mat()
travertine = travertine_mat()
threshold_stone = travertine_mat("threshold", pores=0.6)
bronze = bronze_mat()
paving = paving_mat()

# ---------------------------------------------------------------- arcade wall
def arcade_face():
    """2D (x, z) quad layout of the arcade face on one 0.3 m module. Each arch head gets a two-ring
    collar that maps its 12 segments onto a square the width of the bay (3 + 6 + 3 points, 0.3 m apart),
    so every collar cell is near-square with no long radial slivers; above the collar and down the piers
    the same module continues as a plain grid."""
    m = Mesh(); N_ARC, RINGS, NL = 12, 2, 12      # 12 pier rows of 0.35 m up to the springing
    h = PITCH / 2                                   # bay half-width = collar square half-size (0.9)
    top = even(ZS + h, H, 3)                        # band above the collar: 3 rows of 0.3 m
    low = even(0.0, ZS, NL)
    for cx in CX:
        A = [(cx + R * math.cos(math.pi - j * math.pi / N_ARC), ZS + R * math.sin(math.pi - j * math.pi / N_ARC)) for j in range(N_ARC + 1)]
        B = [(cx - h, ZS + h * j / 3) if j <= 3 else (cx - h + 2 * h * (j - 3) / 6, ZS + h) if j <= 9
             else (cx + h, ZS + h * (N_ARC - j) / 3) for j in range(N_ARC + 1)]
        for j in range(N_ARC):
            for r in range(RINGS):
                t0, t1 = r / RINGS, (r + 1) / RINGS
                m.quad(lerp(A[j], B[j], t0), lerp(A[j + 1], B[j + 1], t0), lerp(A[j + 1], B[j + 1], t1), lerp(A[j], B[j], t1))
        xs = even(cx - h, cx + h, 6)
        for x0, x1 in zip(xs, xs[1:]):
            for z0, z1 in zip(top, top[1:]):
                m.quad((x0, z0), (x1, z0), (x1, z1), (x0, z1))
        for xa, xb in ((cx - h, cx - R), (cx + R, cx + h)):
            xs = even(xa, xb, RINGS)
            for z0, z1 in zip(low, low[1:]):
                for x0, x1 in zip(xs, xs[1:]):
                    m.quad((x0, z0), (x1, z0), (x1, z1), (x0, z1))
    # End strips against the side walls pick up the same rows as the bay edge they meet.
    zs = low + [ZS + h * j / 3 for j in (1, 2, 3)] + top[1:]
    for xa, xb in ((XL, CX[0] - h), (CX[-1] + h, XR)):
        xs = even(xa, xb, 1)
        for z0, z1 in zip(zs, zs[1:]):
            m.quad((xs[0], z0), (xs[1], z0), (xs[1], z1), (xs[0], z1))
    return m

def extrude_face(face, y0, depth, steps=2):
    """Turn a 2D face into a closed solid: front, back, and a stepped side along every open edge."""
    m = Mesh()
    P = lambda i, y: (face.verts[i][0], y, face.verts[i][1])
    for f in face.faces:
        m.faces.append([m.v(P(i, y0)) for i in f])
        m.faces.append([m.v(P(i, y0 + depth)) for i in reversed(f)])
    count = {}
    for f in face.faces:
        for a, b in zip(f, f[1:] + f[:1]):
            count[tuple(sorted((a, b)))] = count.get(tuple(sorted((a, b))), 0) + 1
    for (a, b), n in count.items():
        if n != 1: continue
        for k in range(steps):
            ya, yb = y0 + depth * k / steps, y0 + depth * (k + 1) / steps
            m.quad(P(a, ya), P(b, ya), P(b, yb), P(a, yb))
    return m

arcade = make("Arcade", extrude_face(arcade_face(), Y0, T), plaster, smooth=True, sharp=35)
bevel(arcade, 0.014, 2)

# ---------------------------------------------------------------- room shell
# The room is context, not subject: walls, ceiling and floor are cut only on the 1.8 m bays (x on the
# pier axes, y from the arcade face) and at the springing, so the wire pass keeps its density on the
# arcade, plinth and sphere.
BX = lambda a, b: ruled(a, b, CX[0] - PITCH / 2, PITCH)
BY = lambda a, b: ruled(a, b, Y0, PITCH)
BZ = [0.0, ZS / 3, 2 * ZS / 3, ZS, H]

def shell(name, X, Y, Z, mat=plaster, bev=0.0):
    m = Mesh(); slab(m, X, Y, Z)
    o = make(name, m, mat)
    if bev: bevel(o, bev, 1)
    return o

shell("WallLeft", [XL - 0.5, XL], BY(YF - 0.5, YT), BZ)
shell("WallRight", [XR, XR + 0.5], BY(YF - 0.5, YT), BZ)
shell("WallFront", BX(XL, XR), [YF - 0.5, YF], BZ)
shell("Ceiling", BX(XL - 0.5, XR + 0.5), BY(YF - 0.5, YT), [H, H + 0.35])
# Downstand beams on the pier axes carry the roof onto the arcade: one span, one cell.
for k, x in enumerate([CX[0] - PITCH / 2 + PITCH * i for i in range(len(CX) + 1)]):
    shell(f"Beam{k}", [x - 0.12, x + 0.12], [YF, Y0], [H - 0.24, H], bev=0.01)

# Floor: terrazzo inside (mesh on the brass divider grid), travertine thresholds in the openings,
# paving on the terrace one step down.
m = Mesh(); fx, fy = BX(XL, XR), BY(YF, Y0)
for x0, x1 in zip(fx, fx[1:]):
    for y0, y1 in zip(fy, fy[1:]):
        m.quad((x0, y0, 0.0), (x1, y0, 0.0), (x1, y1, 0.0), (x0, y1, 0.0))
make("Floor", m, terrazzo, recalc=False)
for i, cx in enumerate(CX):
    m = Mesh(); box(m, (cx - R, Y0, -0.06), (cx + R, YT + 0.03, 0.0), n=(2, 2, 1))
    bevel(make(f"Threshold{i}", m, threshold_stone), 0.004, 2)
m = Mesh(); m.grid((-24.3, YT, -0.04), (54.0, 0, 0), (0, TER, 0), 30, 3)   # on every other paving joint
make("Terrace", m, paving, recalc=False)
PX_ = even(-24.3, 29.7, 30)
parapet = shell("Parapet", PX_, [YT + TER, YT + TER + 0.32], [-0.04, 0.98], plaster_far)
coping = shell("Coping", PX_, [YT + TER - 0.03, YT + TER + 0.35], [0.98, 1.06], travertine, bev=0.006)
# The terrace stands on a cliff: open sea 25 m below, out to 80 km so it meets the horizon. Seen only as the
# thin band between the coping and the horizon (final pass only; the wire pass keeps a clean ground).
m = Mesh(); m.quad((-80000.0, YT + TER + 40, -25.0), (80000.0, YT + TER + 40, -25.0), (80000.0, 80000.0, -25.0), (-80000.0, 80000.0, -25.0))
final_only(make("Sea", m, sea_mat(), recalc=False))

# Skirting: a 12 cm plaster upstand, 1.5 cm proud, along the left wall and every pier face.
m = Mesh()
box(m, (XL, YF, 0), (XL + 0.015, Y0, 0.12), n=(1, 6, 1))
edges = [XL] + [x for cx in CX for x in (cx - R, cx + R)] + [XR]
for xa, xb in zip(edges[::2], edges[1::2]):
    box(m, (xa, Y0 - 0.015, 0), (xb, Y0, 0.12), n=(1, 1, 1))
bevel(make("Skirting", m, plaster), 0.004, 1)

# ---------------------------------------------------------------- plinth and sphere
# A drum of near-square cells (32 x 8 on the side, ~11 cm, as fine as a smooth silhouette needs and no
# finer, so it does not out-shout the arcade in the wire pass), and a cap built like the arch heads: the
# 32 rim points map onto the perimeter of an 8 x 8 quad grid (rounded towards a disc) through a two-ring
# collar, so there is no pole, no triangle fan and no sliver anywhere.
PX, PY, PR, PH = 0.35, 0.2, 0.55, 0.9
m = Mesh(); SEG, RINGS_P, GRID, RIN, ROUND = 32, 8, 8, 0.37, 0.6
rim = lambda k, z: (PX + PR * math.cos(2 * math.pi * k / SEG), PY + PR * math.sin(2 * math.pi * k / SEG), z)
for z0, z1 in zip(even(0.0, PH, RINGS_P), even(0.0, PH, RINGS_P)[1:]):
    for k in range(SEG):
        m.quad(rim(k, z0), rim(k + 1, z0), rim(k + 1, z1), rim(k, z1))
def cap(i, j):
    u, v = -1 + 2 * i / GRID, -1 + 2 * j / GRID
    du, dv = u * math.sqrt(1 - v * v / 2), v * math.sqrt(1 - u * u / 2)   # square -> disc
    return (PX + RIN * (u + (du - u) * ROUND), PY + RIN * (v + (dv - v) * ROUND), PH)
def perimeter(k):
    side, t = divmod((k - 7 * SEG // 8) % SEG, GRID)   # the rim point at -45 deg sits on the (+,-) corner
    return [(GRID, t), (GRID - t, GRID), (0, GRID - t), (t, 0)][side]
for k in range(SEG):
    a0, a1 = rim(k, PH), rim(k + 1, PH)
    b0, b1 = cap(*perimeter(k)), cap(*perimeter(k + 1))
    for r in range(2):
        t0, t1 = r / 2, (r + 1) / 2
        m.quad(lerp(a0, b0, t0), lerp(a1, b1, t0), lerp(a1, b1, t1), lerp(a0, b0, t1))
for i in range(GRID):
    for j in range(GRID):
        m.quad(cap(i, j), cap(i + 1, j), cap(i + 1, j + 1), cap(i, j + 1))
plinth = make("Plinth", m, travertine, smooth=True, sharp=30)
bevel(plinth, 0.008, 2)

bm = bmesh.new()
bmesh.ops.create_cube(bm, size=2.0)
bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=7, use_grid_fill=True)
for v in bm.verts:
    v.co = v.co.normalized() * 0.423 + Vector((PX, PY, 0.9 + 0.42))
me = bpy.data.meshes.new("Sphere"); bm.to_mesh(me); bm.free()
me.shade_smooth(); me.materials.append(bronze)
ball = link(s, bpy.data.objects.new("Sphere", me))
sub = ball.modifiers.new("smooth", "SUBSURF"); sub.levels = 2; sub.render_levels = 3

# ---------------------------------------------------------------- haze (final pass only)
# Inside the room only: it ends in the arch openings (the sunlit terrace would add an even veil and no
# shafts) and just above the arch heads, where no sunbeam reaches. (Restricting the haze to camera rays
# measured slower in Cycles 5.2, so it keeps full visibility.)
m = Mesh(); box(m, (XL + 0.002, HAZE_Y0, 0.002), (XR - 0.002, YT - 0.01, ZS + R + 0.05), n=(1, 1, 1))
haze = final_only(make("HazeRoom", m, haze_mat(0.4, 0.6)))

# ---------------------------------------------------------------- sun, sky, portals
SUN_ELEV = 22.0
# Azimuth of the lamp's Z rotation. The camera looks along ~18 deg; the sun stays 20-60 deg off that
# axis all loop, so it never shines straight into the lens. The final segment (frames 96-174) opens with
# the sun nearest the axis (arches glowing, shafts strongest) and rakes away to -38; the poster frame 130
# sits near -13: shafts at the arcade, long diagonal stripes, the bronze sphere clear of haze.
SUN_KEYS = ((1, -42), (97, -2), (193, -42))
sun_data = bpy.data.lights.new("Sun", "SUN"); sun_data.energy = 5.0; sun_data.angle = math.radians(0.9)
sun_data.color = hex_rgb("#ffe6cc")[:3]   # amber only where the sun lands
sun = link(s, bpy.data.objects.new("Sun", sun_data))
for frame, azimuth in SUN_KEYS:
    # Sun behind the arcade, low in the sky, pointing into the room.
    sun.rotation_euler = (math.radians(-68), 0, math.radians(azimuth))
    sun.keyframe_insert("rotation_euler", frame=frame)

wt = s.world.node_tree
sky = wt.nodes.new("ShaderNodeTexSky")
sky.sky_type = "MULTIPLE_SCATTERING"
sky.sun_disc = False
sky.sun_elevation = math.radians(SUN_ELEV)
sky.altitude = 40.0
sky.air_density = 1.0
sky.aerosol_density = 1.2
light = wt.nodes["Background"]; light.name = "Sky Light"
light.inputs["Strength"].default_value = 0.12
# render_case.py darkens the world for the wire pass by writing nodes["Background"].inputs[0]. Here that
# node is a cool tint multiplied onto the physical sky (Gamma 1 = identity), so the same write still takes
# the sky down to the wire pass's dark ground; final and clay keep the tint (cooler fill in the shade).
gate = wt.nodes.new("ShaderNodeGamma"); gate.name = "Background"
gate.inputs["Color"].default_value = hex_rgb("#cfe2ec")
tint = wt.nodes.new("ShaderNodeMix"); tint.data_type = "RGBA"; tint.blend_type = "MULTIPLY"
tint.inputs["Factor"].default_value = 1.0
wt.links.new(sky.outputs[0], next(x for x in tint.inputs if x.identifier == "A_Color"))
wt.links.new(gate.outputs[0], next(x for x in tint.inputs if x.identifier == "B_Color"))
wt.links.new(next(o for o in tint.outputs if o.identifier == "Result_Color"), light.inputs["Color"])
for frame, azimuth in SUN_KEYS:
    # The sky's sun rotation runs the other way round the zenith from the lamp's Z rotation.
    sky.sun_rotation = math.radians(-azimuth)
    sky.keyframe_insert("sun_rotation", frame=frame)

for i, cx in enumerate(CX):
    pd = bpy.data.lights.new(f"Portal{i}", "AREA"); pd.shape = "RECTANGLE"
    pd.size, pd.size_y = 2 * R + 0.02, ZS + R + 0.02
    pd.cycles.is_portal = True
    po = link(s, bpy.data.objects.new(f"Portal{i}", pd))
    po.location = (cx, YT + 0.01, (ZS + R) / 2)
    aim(po, (cx, Y0 - 5.0, (ZS + R) / 2))

cam = camera(s, (2.4, -5.6, 1.5), (-0.2, 2.2, 1.85), lens=28)
cam.data.clip_end = 100000.0   # the sea runs out to the horizon, far past the default 100 m

# ---------------------------------------------------------------- lens: restrained bloom off the openings, soft vignette
def lens_grade():
    ng = bpy.data.node_groups.new("space-lens", "CompositorNodeTree")
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    N, L = ng.nodes, ng.links
    rl = N.new("CompositorNodeRLayers"); rl.scene = s
    glare = N.new("CompositorNodeGlare")
    glare.inputs["Type"].default_value = "Bloom"
    glare.inputs["Threshold"].default_value = 1.2
    glare.inputs["Strength"].default_value = 0.18
    glare.inputs["Size"].default_value = 0.55
    L.new(rl.outputs["Image"], glare.inputs["Image"])
    ellipse = N.new("CompositorNodeEllipseMask")
    ellipse.inputs["Size"].default_value = (1.2, 1.1)
    blur = N.new("CompositorNodeBlur")
    blur.inputs["Size"].default_value = (300, 300)
    L.new(ellipse.outputs["Mask"], blur.inputs["Image"])
    vig = N.new("ShaderNodeMix"); vig.data_type = "RGBA"; vig.blend_type = "MULTIPLY"
    vig.inputs["Factor"].default_value = 0.14
    L.new(glare.outputs["Image"], next(x for x in vig.inputs if x.identifier == "A_Color"))
    L.new(blur.outputs["Image"], next(x for x in vig.inputs if x.identifier == "B_Color"))
    out = N.new("NodeGroupOutput")
    L.new(next(o for o in vig.outputs if o.identifier == "Result_Color"), out.inputs[0])
    s.compositing_node_group = ng
    s.render.use_compositing = True

lens_grade()
print("space scene ready")
