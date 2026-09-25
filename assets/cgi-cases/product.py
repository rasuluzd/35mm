# Case 1 — Produkt: "35MM Studio Edition Nº 01", a fictional rhubarb soda in a standard 330 ml can
# (66.2 mm body, 115.2 mm tall, 202 end), cold from the fridge, turning once on a dark studio floor.
# Studio study, not a client product. Everything is authored here: the can is lathed from a measured
# profile, the lid carries its countersink, rivet, stay-on tab and score line, the condensation is geometry nodes
# and two run-off drips are swept tubes of water. The label is textures/product-label.html rendered by
# product_label.mjs (colour, metal, varnish and the paper/petrol ground mask). Turntable with a 180° shutter;
# the wire pass closes it (see the driver on the floor).
# Scene scale is 10x (1 mm of can = 1 cm in the scene). Runs headless and via exec() in a live Blender.
import bpy, bmesh, math, os
import numpy as np
from mathutils import Vector
exec(open(os.path.join(r"C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm\assets\cgi-cases", "common.py")).read())

s = fresh_scene("product")
# Path budget for a glossy can with water on it. The water casts no shadow (see the condensation), so refractive
# caustics go off: with both on, light through a drop is counted twice and every drop glows like a bead of milk.
s.cycles.glossy_bounces, s.cycles.transmission_bounces, s.cycles.diffuse_bounces = 4, 8, 3
s.cycles.caustics_refractive = False
s.cycles.transparent_max_bounces = 4
MM = 0.01
TEX = os.path.join(ROOT, "textures")
SEG = 32                  # segments around the cage; subdivided three times at render (the wire pass shows the cage)
# Catmull-Clark pulls a ring of SEG points in to 1 - (1 - cos(2pi/SEG))/3 of its radius; the cage is set out to match.
SUBD_R = 3.0 / (2.0 + math.cos(2 * math.pi / SEG))
HERO_FRAME = 130          # the poster frame: the label's front faces the camera, and the turn slows down here
PRINT_Z = (8.0, 112.0)    # printed height in mm; the label image spans exactly this band (208 x 104 mm)
TAB_DIR = math.radians(235)  # direction of the opening on the lid, in can space (u = 0.5 of the label faces 180°)


# ---------------------------------------------------------------- small node-graph helper
class Graph:
    def __init__(self, tree):
        self.t, self.N, self.L = tree, tree.nodes, tree.links

    def node(self, kind, **props):
        n = self.N.new(kind)
        for k, v in props.items():
            setattr(n, k, v)
        return n

    def link(self, a, b):
        self.L.new(a, b)

    def put(self, sock, value):
        if isinstance(value, bpy.types.NodeSocket):
            self.link(value, sock)
        else:
            sock.default_value = value

    def math(self, op, a, b=None, c=None, clamp=False):
        n = self.node("ShaderNodeMath", operation=op, use_clamp=clamp)
        self.put(n.inputs[0], a)
        if b is not None: self.put(n.inputs[1], b)
        if c is not None: self.put(n.inputs[2], c)
        return n.outputs[0]

    def mul(self, a, b): return self.math("MULTIPLY", a, b)
    def add(self, a, b): return self.math("ADD", a, b)
    def sub(self, a, b): return self.math("SUBTRACT", a, b)

    def remap(self, x, a, b, c=0.0, d=1.0, smooth=False, clamp=True):
        n = self.node("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP" if smooth else "LINEAR", clamp=clamp)
        self.put(n.inputs[0], x)
        n.inputs[1].default_value, n.inputs[2].default_value = a, b
        self.put(n.inputs[3], c); self.put(n.inputs[4], d)
        return n.outputs[0]

    def image(self, path, vector, color=False, interp="Linear", ext="REPEAT"):
        img = bpy.data.images.load(path, check_existing=True)
        img.reload()   # a live Blender keeps the old pixels after product_label.mjs rewrites the maps
        img.colorspace_settings.name = "sRGB" if color else "Non-Color"
        n = self.node("ShaderNodeTexImage", interpolation=interp, extension=ext)
        n.image = img
        self.link(vector, n.inputs[0])
        return n


def new_material(name):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    g = Graph(mat.node_tree)
    return mat, g, g.N["Principled BSDF"]


# ---------------------------------------------------------------- the can profile
def fillet(points, radii, step=8.0):
    """Polyline (r, z) in mm with a fillet radius per corner -> smooth polyline."""
    out = [points[0]]
    for i in range(1, len(points) - 1):
        A, B, C = Vector(points[i - 1]), Vector(points[i]), Vector(points[i + 1])
        rad = radii[i]
        u1, u2 = (A - B).normalized(), (C - B).normalized()
        theta = math.acos(max(-1.0, min(1.0, u1.dot(u2))))
        if rad <= 0 or theta > math.pi - 1e-4:
            out.append(tuple(B)); continue
        t = rad / math.tan(theta / 2)
        t_max = 0.49 * min((A - B).length, (C - B).length)
        if t > t_max:
            t = t_max; rad = t * math.tan(theta / 2)
        T1, T2 = B + u1 * t, B + u2 * t
        centre = B + (u1 + u2).normalized() * (rad / math.sin(theta / 2))
        a1 = math.atan2(T1.y - centre.y, T1.x - centre.x)
        a2 = math.atan2(T2.y - centre.y, T2.x - centre.x)
        da = (a2 - a1 + math.pi) % (2 * math.pi) - math.pi
        n = max(2, int(abs(math.degrees(da)) / step) + 1)
        for k in range(n + 1):
            a = a1 + da * k / n
            out.append((centre.x + rad * math.cos(a), centre.y + rad * math.sin(a)))
    out.append(points[-1])
    return out


def densify(points, max_len):
    """Split only the long straight runs (the wall, the dome, the end panel), so the rings of the cage sit where the
    form changes: at the bead, the shoulder, the neck and the seam."""
    out = [points[0]]
    for p in points[1:]:
        q = out[-1]
        d = math.dist(p, q)
        n = max(1, int(math.ceil(d / max_len)))
        for k in range(1, n + 1):
            out.append((q[0] + (p[0] - q[0]) * k / n, q[1] + (p[1] - q[1]) * k / n))
    return out


# (r, z, fillet) in mm, from the centre of the bottom dome, out and up the wall, over the double seam,
# down the chuck wall into the countersink, across the end panel to the top of the rivet.
coarse = [(r, 10.4 - r * r / 96.0, 0.0) for r in (0.0, 4.0, 8.0, 12.0, 16.0, 19.6)] + [
    (21.4, 5.6, 1.4),      # dome into the inner wall of the stand bead
    (23.9, 1.0, 0.8),
    (24.9, 0.0, 0.9),      # the stand bead the can rests on
    (26.6, 0.35, 1.8),
    (31.6, 6.4, 7.0),      # bottom profile
    (33.1, 13.0, 16.0),
    (33.1, 99.0, 9.0),     # straight wall
    (30.9, 105.2, 6.0),    # die-necked shoulder
    (27.6, 110.2, 3.0),
    (27.3, 112.0, 0.6),    # neck
    (27.95, 112.55, 0.45), # double seam
    (28.1, 114.3, 0.9),
    (27.25, 115.2, 0.75),
    (26.55, 114.85, 0.45),
    (26.4, 113.7, 0.5),
    (25.25, 108.9, 0.5),   # chuck wall
    (24.8, 108.3, 0.35),   # countersink
    (24.3, 108.7, 0.35),
    (23.95, 109.4, 0.6),
    (22.2, 109.55, 0.8),   # panel ring
    (21.1, 109.85, 0.5),
    (19.9, 109.45, 0.7),
    (3.0, 109.3, 0.6),     # end panel
    (1.6, 109.4, 0.3),     # rivet through the tab, its head pressed onto the tab's top face
    (1.45, 110.72, 0.15),
    (2.1, 110.78, 0.3),
    (1.8, 110.98, 0.4),
    (0.0, 111.05, 0.0),
]
profile = fillet([(r, z) for r, z, _ in coarse], [f for _, _, f in coarse], step=15.0)
profile = densify(profile, 24.0)
# Segment classes: 0 printed body, 1 bare bottom, 2 double seam, 3 end (lid).
rim0 = min(range(len(profile)), key=lambda i: math.dist(profile[i], (27.3, 112.0)))
lid0 = min(range(len(profile)), key=lambda i: math.dist(profile[i], (26.4, 113.7)))


def segment_class(k):
    if k >= lid0: return 3
    if k >= rim0: return 2
    return 1 if (profile[k][1] + profile[k + 1][1]) / 2 < PRINT_Z[0] else 0


def build_can():
    verts, rings = [], []
    for r, z in profile:
        if r < 1e-6:
            verts.append((0.0, 0.0, z * MM)); rings.append([len(verts) - 1] * SEG)
        else:
            ring = []
            for j in range(SEG):
                a = 2 * math.pi * j / SEG
                rr = r * MM * SUBD_R
                verts.append((rr * math.cos(a), rr * math.sin(a), z * MM)); ring.append(len(verts) - 1)
            rings.append(ring)
    faces, mats, uvs = [], [], []
    span = PRINT_Z[1] - PRINT_Z[0]
    for k in range(len(profile) - 1):
        A, B, cls = rings[k], rings[k + 1], segment_class(k)
        vA = (profile[k][1] - PRINT_Z[0]) / span if cls == 0 else 0.0
        vB = (profile[k + 1][1] - PRINT_Z[0]) / span if cls == 0 else 0.0
        for j in range(SEG):
            j2 = (j + 1) % SEG
            u1, u2 = j / SEG, (j + 1) / SEG
            quad = [(A[j], (u1, vA)), (A[j2], (u2, vA)), (B[j2], (u2, vB)), (B[j], (u1, vB))]
            # Collapse the poles into triangles.
            clean = []
            for vi, uv in quad:
                if not clean or clean[-1][0] != vi:
                    clean.append((vi, uv))
            if clean[0][0] == clean[-1][0]:
                clean.pop()
            if len(clean) < 3:
                continue
            faces.append([c[0] for c in clean]); uvs.append([c[1] for c in clean]); mats.append(cls)
    mesh = bpy.data.meshes.new("can")
    mesh.from_pydata(verts, [], faces)
    uv_layer = mesh.uv_layers.new(name="UVMap")
    flat = [uv for face in uvs for uv in face]
    uv_layer.data.foreach_set("uv", [c for uv in flat for c in uv])
    mesh.polygons.foreach_set("material_index", mats)
    mesh.shade_smooth()
    mesh.validate()
    return link(s, bpy.data.objects.new("Can", mesh))


can = build_can()
subsurf = can.modifiers.new("subdivision", "SUBSURF")
subsurf.levels, subsurf.render_levels = 1, 3
subsurf.uv_smooth = "PRESERVE_BOUNDARIES"


# ---------------------------------------------------------------- materials
def aluminium(name, rough=0.16, aniso=0.5, tangent_object=None, color=(0.91, 0.92, 0.925, 1)):
    mat, g, p = new_material(name)
    p.inputs["Base Color"].default_value = color
    p.inputs["Metallic"].default_value = 1.0
    p.inputs["Roughness"].default_value = rough
    p.inputs["Anisotropic"].default_value = aniso
    if tangent_object is not None:
        # Rolled sheet: brushing runs in one straight direction across the end.
        vt = g.node("ShaderNodeVectorTransform", vector_type="VECTOR", convert_from="OBJECT", convert_to="WORLD")
        vt.inputs[0].default_value = tangent_object
        g.link(vt.outputs[0], p.inputs["Tangent"])
    return mat, g, p


# Label: colour, metal/ink separation and over-varnish from the three label maps; condensation mist on top.
label, g, p = new_material("can-label")
uv = g.node("ShaderNodeUVMap", uv_map="UVMap").outputs[0]
col = g.image(os.path.join(TEX, "product-label-color.png"), uv, color=True)
met = g.image(os.path.join(TEX, "product-label-metal.png"), uv)
var = g.image(os.path.join(TEX, "product-label-rough.png"), uv)
g.link(col.outputs["Color"], p.inputs["Base Color"])
g.link(met.outputs["Color"], p.inputs["Metallic"])
# Ink sits on a white basecoat (satin); bare aluminium is bright with the ironing grain of the wall.
p.inputs["Roughness"].default_value = 0.3
g.link(g.remap(met.outputs["Color"], 0, 1, 0.34, 0.14), p.inputs["Roughness"])
g.link(g.remap(met.outputs["Color"], 0, 1, 0.0, 0.45), p.inputs["Anisotropic"])
p.inputs["Coat Weight"].default_value = 1.0
p.inputs["Coat IOR"].default_value = 1.5
# The paper field, from the grounds only (product-label-field.png, no type on it, soft across the cut): the mist
# is thinner on the white ground, and a glyph printed on it gets exactly what the white around it gets.
FIELD = os.path.join(TEX, "product-label-field.png")
paper_field = g.image(FIELD, uv).outputs["Color"]
can.data.materials.append(label)

bottom, _, _ = aluminium("can-bottom", rough=0.2, aniso=0.55)
rim, _, _ = aluminium("can-seam", rough=0.14, aniso=0.3)
lid, gl, pl = aluminium("can-end", rough=0.2, aniso=0.65, tangent_object=(math.cos(TAB_DIR + math.pi / 2), math.sin(TAB_DIR + math.pi / 2), 0.0))
for m in (bottom, rim, lid):
    can.data.materials.append(m)

# End detail in the shader: score line, stiffening bead and the slightly sunk tear panel, plus rolling marks.
tc = gl.node("ShaderNodeTexCoord")
xyz = gl.node("ShaderNodeSeparateXYZ"); gl.link(tc.outputs["Object"], xyz.inputs[0])
ca, sa = math.cos(TAB_DIR), math.sin(TAB_DIR)
a = gl.mul(gl.add(gl.mul(xyz.outputs[0], ca), gl.mul(xyz.outputs[1], sa)), 1 / MM)      # along the opening, mm
b = gl.mul(gl.sub(gl.mul(xyz.outputs[1], ca), gl.mul(xyz.outputs[0], sa)), 1 / MM)      # across, mm
pp = gl.mul(gl.sub(a, 12.4), 1 / 8.2)
qq = gl.math("DIVIDE", b, gl.math("MULTIPLY_ADD", pp, 7.6 * 0.16, 7.6))
dist = gl.mul(gl.sub(gl.math("SQRT", gl.add(gl.mul(pp, pp), gl.mul(qq, qq))), 1.0), 8.0)          # ~mm from the score
score = gl.remap(gl.math("ABSOLUTE", dist), 0.0, 0.22, 1.0, 0.0, smooth=True)
bead = gl.math("EXPONENT", gl.mul(gl.math("POWER", gl.mul(gl.sub(dist, 1.3), 1 / 0.5), 2.0), -1.0))
sunk = gl.remap(dist, -0.25, 0.1, 1.0, 0.0, smooth=True)
rivet_zone = gl.remap(gl.math("SQRT", gl.add(gl.mul(a, a), gl.mul(b, b))), 4.0, 5.5, 0.0, 1.0, smooth=True)
height = gl.mul(gl.add(gl.add(gl.mul(score, -0.9), gl.mul(bead, 0.7)), gl.mul(sunk, -0.25)), rivet_zone)
# rolling marks: fine streaks across the sheet
mapping = gl.node("ShaderNodeMapping"); gl.link(tc.outputs["Object"], mapping.inputs[0])
mapping.inputs["Rotation"].default_value = (0, 0, TAB_DIR)
mapping.inputs["Scale"].default_value = (2.0, 220.0, 2.0)   # streaks a few pixels long at 1080 px, no crawl
noise = gl.node("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 1.0; noise.inputs["Detail"].default_value = 4.0
gl.link(mapping.outputs[0], noise.inputs["Vector"])
height = gl.add(height, gl.mul(noise.outputs["Fac"], 0.015))
bump = gl.node("ShaderNodeBump"); bump.inputs["Strength"].default_value = 1.0; bump.inputs["Distance"].default_value = 0.0012
gl.link(height, bump.inputs["Height"]); gl.link(bump.outputs[0], pl.inputs["Normal"])

water, _, pw = new_material("water")
pw.inputs["Base Color"].default_value = (1, 1, 1, 1)
pw.inputs["Roughness"].default_value = 0.02
pw.inputs["IOR"].default_value = 1.333
pw.inputs["Transmission Weight"].default_value = 1.0
pw.inputs["Specular IOR Level"].default_value = 0.5


# ---------------------------------------------------------------- the stay-on tab
# Plain aluminium, formed from brushed sheet: curled edges all round, a raised bead around the finger hole, the rivet
# island inside its U-shaped lance, and the nose bent down into the tear panel.
TAB_T, TAB_CURL = 0.22, 0.33     # half the flat core and the curl radius, mm: about 1.1 mm over the curled edge
NOSE_BEND, HANDLE_LIFT = math.radians(3.5), math.radians(1.5)


def tab_outline():
    # Outer contour (mm, rivet at the origin, nose towards +x over the tear panel).
    outer = []
    for i in range(48):
        t = 2 * math.pi * i / 48
        c, sn = math.cos(t), math.sin(t)
        if c >= 0:   # nose: a slightly flattened half-ellipse
            x, y = 6.6 * abs(c) ** 0.85, 5.9 * sn
        else:        # handle: wider and longer
            x, y = -14.0 * abs(c) ** 0.72, 6.35 * sn * (1 - 0.1 * abs(c) ** 4)
        outer.append((x, y))
    hole = []
    for i in range(28):  # finger hole: a stadium
        t = 2 * math.pi * i / 28
        hole.append((-8.4 + 3.8 * math.cos(t) * abs(math.cos(t)) ** 0.2, 2.8 * math.sin(t) * abs(math.sin(t)) ** 0.15))
    slit = []   # the U-shaped lance around the rivet island, open towards the nose
    for i in range(13):
        t = math.radians(60 + 240 * i / 12)
        slit.append((3.1 * math.cos(t), 3.1 * math.sin(t)))
    for i in range(13):
        t = math.radians(300 - 240 * i / 12)
        slit.append((2.6 * math.cos(t), 2.6 * math.sin(t)))
    rivet = [(1.55 * math.cos(2 * math.pi * i / 16), 1.55 * math.sin(2 * math.pi * i / 16)) for i in range(16)]
    bead = [(-8.4 + 4.6 * math.cos(2 * math.pi * i / 32) * abs(math.cos(2 * math.pi * i / 32)) ** 0.25,
             4.15 * math.sin(2 * math.pi * i / 32) * abs(math.sin(2 * math.pi * i / 32)) ** 0.2) for i in range(32)]
    return outer, [hole, slit, rivet], bead


def curve_to_mesh(name, loops, fill, extrude, bevel, bevel_res, z=0.0):
    """Poly loops (mm) -> mesh data, through a temporary curve object evaluated in this scene."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "2D" if fill else "3D"
    cu.fill_mode = "BOTH" if fill else "FULL"
    for loop in loops:
        sp = cu.splines.new("POLY")
        sp.points.add(len(loop) - 1)
        for pt, (x, y) in zip(sp.points, loop):
            pt.co = (x * MM, y * MM, z * MM, 1.0)
        sp.use_cyclic_u = True
        sp.use_smooth = True
    cu.extrude, cu.bevel_depth, cu.bevel_resolution = extrude * MM, bevel * MM, bevel_res
    tmp = link(s, bpy.data.objects.new(name, cu))
    dg = s.view_layers[0].depsgraph
    dg.update()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp, do_unlink=True)
    bpy.data.curves.remove(cu)
    return me


def build_tab():
    outer, holes, bead = tab_outline()
    body = curve_to_mesh("tab-body", [outer] + holes, True, TAB_T, TAB_CURL, 3)
    ring = curve_to_mesh("tab-bead", [bead], False, 0.0, 0.3, 2, z=TAB_T + TAB_CURL - 0.16)
    verts, faces = [], []
    for me in (body, ring):
        base = len(verts)
        verts += [v.co.copy() for v in me.vertices]
        faces += [[base + i for i in poly.vertices] for poly in me.polygons]
        bpy.data.meshes.remove(me)
    # Bend: the nose past the rivet island dips into the tear panel, the handle end lifts for the finger.
    for v in verts:
        x = v.x / MM
        if x > 2.0:
            v.z -= (x - 2.0) * math.tan(NOSE_BEND) * MM
        elif x < -4.0:
            v.z += (-4.0 - x) * math.tan(HANDLE_LIFT) * MM
    mesh = bpy.data.meshes.new("tab")
    mesh.from_pydata([tuple(v) for v in verts], [], faces)
    # The curve fill leaves each face of the tab as a fan of slivers; merge every flat run back into one face, so the
    # model (and the wire pass) shows the tab's real edges: its outline, its curls and the two bend lines.
    bm = bmesh.new(); bm.from_mesh(mesh)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(0.5), verts=bm.verts[:], edges=bm.edges[:])
    bm.to_mesh(mesh); bm.free()
    mesh.shade_smooth()
    mesh.validate()
    ob = link(s, bpy.data.objects.new("Tab", mesh))
    ob.parent = can
    # Clear of the end panel (109.33 mm under the nose) with the bend: the underside sits 0.3 mm up at the rivet.
    ob.location = (0, 0, (109.33 + 0.24 + TAB_T + TAB_CURL + 0.05) * MM)
    ob.rotation_euler = (0, 0, TAB_DIR)
    tabmat, _, pt = aluminium("tab", rough=0.18, aniso=0.55, tangent_object=(1.0, 0.0, 0.0), color=(0.86, 0.87, 0.875, 1))
    mesh.materials.append(tabmat)
    return ob


tab = build_tab()


# ---------------------------------------------------------------- condensation
# Mist density over the label (u, v): heavier low on the can, thinning towards the shoulder, with the channels of
# two run-off drips swept clear. The drips run in gutters that carry no type: one on petrol between the flavour
# column and the ingredients (right of the mark on the poster frame), one on the paper field left of the mark.
TRAILS = [  # (label x in px of the 4160 px wrap, v at the top of the run, v at the tip of its drop, half width mm, seed)
    (2650, 0.71, 0.17, 1.0, 1),
    (1445, 0.60, 0.26, 0.95, 2),
]
WALL_R = 33.1                  # mm, the printed wall
CIRC = 2 * math.pi * WALL_R    # mm around
SPAN = PRINT_Z[1] - PRINT_Z[0]
BEAD_L, BEAD_W = 2.3, 1.75     # the drop at the foot: half its height in mm, and its width over the rivulet's


def trail_samples(trail):
    """One run, tip first: centre (u, v), half width in mm and height / half width. Sampled every 0.1 mm, and by
    angle where the drop and the top round off."""
    x, v_top, v_tip, a0, seed = trail
    L = (v_top - v_tip) * SPAN
    e = np.concatenate([np.linspace(0, L, int(L / 0.1)),
                        BEAD_L * (1 - np.cos(np.linspace(0, math.pi, 48))),
                        L - 1.2 * (1 - np.cos(np.linspace(0, math.pi / 2, 16)))])
    e = np.unique(np.round(np.clip(e, 0, L), 4))
    e = e[np.concatenate([[True], np.diff(e) > 0.012])]
    rng = np.random.default_rng(seed)
    top = np.clip((L - e) / 1.2, 0, 1)
    # Narrower where it began; a slow, uneven swell where the run paused (two unrelated wavelengths, no rhythm).
    swell = 1 + 0.07 * np.sin(2 * math.pi * (e / 17.0 + rng.uniform())) + 0.04 * np.sin(2 * math.pi * (e / 7.3 + rng.uniform()))
    riv = a0 * (0.85 + 0.15 * (1 - e / L)) * swell * np.sqrt(np.clip(1 - (1 - top) ** 2, 0, None))
    riv = np.where(e < BEAD_L, 0.0, riv)
    xb = (e - BEAD_L) / BEAD_L
    bead = BEAD_W * a0 * np.sqrt(np.clip(1 - xb * xb, 0, None))
    ej = BEAD_L * (1 + math.sqrt(1 - (1 / BEAD_W) ** 2))          # where the drop necks into the rivulet
    k = 0.7 * a0 * np.exp(-((e - ej) / 1.2) ** 2)
    a = 0.5 * (riv + bead + np.sqrt((riv - bead) ** 2 + k * k))  # smooth union of the two
    a[0] = a[-1] = 0.0
    hr = 0.6 + 0.25 * np.clip((ej + 0.6 - e) / 1.6, 0, 1)        # contact angle ~62° along the run, ~80° at the drop
    v = v_tip + e / SPAN
    z = v * SPAN   # a slow wander of about half a millimetre: water finds its way, it does not zigzag
    wander = 0.38 * np.sin(2 * math.pi * (z / 31.0 + rng.uniform())) + 0.16 * np.sin(2 * math.pi * (z / 12.5 + rng.uniform()))
    return x / 4160 + wander / CIRC, v, a, hr


def trail_clearance(w, h):
    """Distance in mm from each texel to the nearest rivulet edge (negative inside), capped at 8 mm."""
    px = w / CIRC                        # texels per mm (square: h / SPAN is the same)
    dmin = np.full((h, w), 8.0)
    r = int(8 * px) + 2
    for tr in TRAILS:
        u, v, a, _ = trail_samples(tr)
        for k in range(len(u)):
            cx, cy = u[k] * w, (1 - v[k]) * h
            x0, y0, y1 = int(cx) - r, max(0, int(cy) - r), min(h, int(cy) + r + 1)
            cols = np.arange(x0, int(cx) + r + 1) % w
            du = (np.arange(x0, int(cx) + r + 1) + 0.5 - cx) / px
            dv = (np.arange(y0, y1) + 0.5 - cy) / (h / SPAN)
            d = np.hypot(du[None, :], dv[:, None]) - a[k]
            dmin[y0:y1, cols] = np.minimum(dmin[y0:y1, cols], d)
    return np.clip(dmin, -1, 8)


def grey_image(name, data):
    old = bpy.data.images.get(name)
    if old:
        bpy.data.images.remove(old)
    h, w = data.shape
    img = bpy.data.images.new(name, w, h, alpha=False)
    img.colorspace_settings.name = "Non-Color"   # before the pixels: changing it regenerates a generated image
    px = np.ones((h, w, 4), dtype=np.float32)
    px[..., 0] = px[..., 1] = px[..., 2] = data[::-1]    # image rows run bottom-up
    img.pixels.foreach_set(px.ravel())
    img.update()
    img.pack()                                   # travels inside the .blend for render_case.py
    return img


def mist_maps(w=2048, h=1024):
    rng = np.random.default_rng(35)
    yy, xx = np.mgrid[0:h, 0:w]
    v = 1 - (yy + 0.5) / h
    u = (xx + 0.5) / w
    base = np.clip(1.08 - 1.25 * np.clip(v - 0.55, 0, None) ** 1.3 * 2.2, 0.12, 1.0)   # thins out towards the top
    base *= np.where(v > 0.9, 0.35 + 0.65 * np.clip((1.0 - v) / 0.1, 0, 1), 1.0)       # shoulder is nearly dry
    # patchiness: a few octaves of periodic value noise
    acc = np.zeros((h, w))
    for f, amp in ((6, 0.5), (13, 0.3), (29, 0.2)):
        grid = rng.uniform(0, 1, (int(f * h / w) + 2, f + 1)); grid[:, -1] = grid[:, 0]
        gy, gx = v * (grid.shape[0] - 2), u * f
        i0, j0 = np.floor(gy).astype(int), np.floor(gx).astype(int)
        fy, fx = gy - i0, gx - j0
        fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
        g00, g01 = grid[i0, j0], grid[i0, j0 + 1]
        g10, g11 = grid[i0 + 1, j0], grid[i0 + 1, j0 + 1]
        acc += amp * ((g00 * (1 - fx) + g01 * fx) * (1 - fy) + (g10 * (1 - fx) + g11 * fx) * fy)
    dens = base * (0.72 + 0.5 * (acc - 0.5))
    # The channel each run swept: no mist within 1.2 mm of the rivulet, back to full by 2.8 mm.
    clear = trail_clearance(w, h)
    c = np.clip((clear - 1.2) / 1.6, 0, 1)
    dens *= c * c * (3 - 2 * c)
    return grey_image("product-mist", np.clip(dens, 0, 1)), grey_image("product-trail-clear", np.clip(clear, 0, 8) / 8)


mist, trail_clear = mist_maps()

# Mist on the label: the varnish softens a little where the fine droplets sit, and the petrol ground picks up a cold
# bloom. On the paper ground the bloom stays faint, glyphs included, so the white stays clean and the mark crisp.
mist_node = g.node("ShaderNodeTexImage", interpolation="Linear", extension="REPEAT"); mist_node.image = mist
g.link(uv, mist_node.inputs[0])
m = g.mul(mist_node.outputs["Color"], 1.0)
coat_rough = g.add(g.remap(var.outputs["Color"], 0, 1, 0.03, 0.3), g.mul(m, 0.1))
g.link(g.math("MINIMUM", coat_rough, 0.4), p.inputs["Coat Roughness"])
g.link(g.mul(m, g.math("MULTIPLY_ADD", paper_field, -0.3, 0.45)), p.inputs["Sheen Weight"])
p.inputs["Sheen Roughness"].default_value = 0.35
p.inputs["Sheen Tint"].default_value = (0.85, 0.9, 0.9, 1)
# micro droplets as a fine bump, scaled by the mist
tcl = g.node("ShaderNodeTexCoord")
vor = g.node("ShaderNodeTexVoronoi", feature="SMOOTH_F1")
vor.inputs["Scale"].default_value = 260.0; vor.inputs["Smoothness"].default_value = 0.6
g.link(tcl.outputs["Object"], vor.inputs["Vector"])
dots = g.remap(vor.outputs["Distance"], 0.0, 0.38, 1.0, 0.0, smooth=True)
# orange-peel of the varnish
peel = g.node("ShaderNodeTexNoise"); peel.inputs["Scale"].default_value = 140.0; peel.inputs["Detail"].default_value = 2.0
g.link(tcl.outputs["Object"], peel.inputs["Vector"])
h_label = g.add(g.mul(dots, g.mul(m, 1.0)), g.mul(peel.outputs["Fac"], 0.08))
bump_l = g.node("ShaderNodeBump"); bump_l.inputs["Strength"].default_value = 1.0; bump_l.inputs["Distance"].default_value = 0.0009
g.link(h_label, bump_l.inputs["Height"])
g.link(bump_l.outputs[0], p.inputs["Coat Normal"])


def droplet_tree():
    old = bpy.data.node_groups.get("product-condensation")
    if old:
        bpy.data.node_groups.remove(old)
    ng = bpy.data.node_groups.new("product-condensation", "GeometryNodeTree")
    ng.interface.new_socket(name="Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket(name="Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    G = Graph(ng)
    gin, gout = G.node("NodeGroupInput"), G.node("NodeGroupOutput")
    info = G.node("GeometryNodeObjectInfo", transform_space="ORIGINAL"); info.inputs["Object"].default_value = can
    matidx = G.node("GeometryNodeInputMaterialIndex")
    cmp = G.node("FunctionNodeCompare", data_type="INT", operation="EQUAL")
    G.link(matidx.outputs[0], cmp.inputs["A"]); cmp.inputs["B"].default_value = 0
    uvattr = G.node("GeometryNodeInputNamedAttribute", data_type="FLOAT_VECTOR"); uvattr.inputs["Name"].default_value = "UVMap"

    def sample(image):
        tex = G.node("GeometryNodeImageTexture", interpolation="Linear", extension="REPEAT")
        tex.inputs["Image"].default_value = image
        G.link(uvattr.outputs["Attribute"], tex.inputs["Vector"])
        return tex.outputs["Color"]   # read as a float (implicit)

    density = G.math("POWER", sample(mist), 1.4)
    # Fewer drops on the paper ground, where each one shows: the ground mask, never the ink printed on it.
    paper = sample(bpy.data.images.load(FIELD, check_existing=True))
    # Large drops keep clear of the runs by more than their own size (no two water surfaces may overlap).
    clear_big = G.remap(sample(trail_clear), 2.4 / 8, 2.9 / 8)
    position = G.node("GeometryNodeInputPosition").outputs[0]
    sphere = G.node("GeometryNodeMeshUVSphere"); sphere.inputs["Segments"].default_value = 20; sphere.inputs["Rings"].default_value = 10
    sphere.inputs["Radius"].default_value = 1.0
    setmat = G.node("GeometryNodeSetMaterial"); setmat.inputs["Material"].default_value = water
    G.link(sphere.outputs["Mesh"], setmat.inputs["Geometry"])
    join = G.node("GeometryNodeJoinGeometry")
    # (density per m² of scene surface, min radius, max radius, size skew, cap height, seed, share on paper)
    # scene units, 10x scale
    large = (900.0, 0.0045, 0.0165, 2.6, 0.46, 11, 0.35)
    fine = (6000.0, 0.0014, 0.0038, 1.6, 0.34, 12, 0.5)
    big_points = None
    for li, (dens, rmin, rmax, skew, cap, seed, on_paper) in enumerate((large, fine)):
        here = G.mul(density, G.math("MULTIPLY_ADD", paper, -on_paper, 1.0))
        if li == 0:   # the large drops keep their distance from each other
            dist = G.node("GeometryNodeDistributePointsOnFaces", distribute_method="POISSON")
            dist.inputs["Distance Min"].default_value = rmax * 2.1
            dist.inputs["Density Max"].default_value = dens * 2.5
            G.link(G.mul(here, clear_big), dist.inputs["Density Factor"])
        else:
            dist = G.node("GeometryNodeDistributePointsOnFaces", distribute_method="RANDOM")
            G.link(G.mul(here, dens), dist.inputs["Density"])
        G.link(info.outputs["Geometry"], dist.inputs["Mesh"])
        G.link(cmp.outputs[0], dist.inputs["Selection"])
        dist.inputs["Seed"].default_value = seed
        points = dist.outputs["Points"]
        rnd = G.node("FunctionNodeRandomValue", data_type="FLOAT"); rnd.inputs["Seed"].default_value = seed * 7
        rnd.inputs["Min"].default_value = 0.0; rnd.inputs["Max"].default_value = 1.0
        size = G.math("MULTIPLY_ADD", G.math("POWER", rnd.outputs["Value"], skew), rmax - rmin, rmin)
        # big drops sag: longer down the can and a touch flatter
        sag = G.math("MULTIPLY_ADD", G.math("DIVIDE", size, rmax), 0.28, 1.0)
        if li == 0:
            # Remember each large drop's footprint (its long radius) for the fine layer below.
            store = G.node("GeometryNodeStoreNamedAttribute", data_type="FLOAT", domain="POINT")
            store.inputs["Name"].default_value = "footprint"
            G.link(points, store.inputs["Geometry"]); G.link(G.mul(size, sag), store.inputs["Value"])
            points = big_points = store.outputs["Geometry"]
        else:
            # A fine droplet under a large drop has merged into it: delete it, so no drop holds a bubble.
            near = G.node("GeometryNodeSampleNearest", domain="POINT")
            G.link(big_points, near.inputs["Geometry"]); G.link(position, near.inputs["Sample Position"])
            fp = G.node("GeometryNodeInputNamedAttribute", data_type="FLOAT"); fp.inputs["Name"].default_value = "footprint"
            r_big = G.node("GeometryNodeSampleIndex", data_type="FLOAT", domain="POINT")
            G.link(big_points, r_big.inputs["Geometry"]); G.link(fp.outputs["Attribute"], r_big.inputs["Value"])
            G.link(near.outputs["Index"], r_big.inputs["Index"])
            p_big = G.node("GeometryNodeSampleIndex", data_type="FLOAT_VECTOR", domain="POINT")
            G.link(big_points, p_big.inputs["Geometry"]); G.link(position, p_big.inputs["Value"])
            G.link(near.outputs["Index"], p_big.inputs["Index"])
            gap = G.node("ShaderNodeVectorMath", operation="DISTANCE")
            G.link(position, gap.inputs[0]); G.link(p_big.outputs["Value"], gap.inputs[1])
            inside = G.math("LESS_THAN", gap.outputs["Value"], G.add(r_big.outputs["Value"], rmax))
            delete = G.node("GeometryNodeDeleteGeometry", domain="POINT")
            G.link(points, delete.inputs["Geometry"]); G.link(inside, delete.inputs["Selection"])
            points = delete.outputs["Geometry"]
        align = G.node("FunctionNodeAlignRotationToVector", axis="Y", pivot_axis="Z")
        G.link(dist.outputs["Rotation"], align.inputs["Rotation"]); align.inputs["Vector"].default_value = (0, 0, 1)
        scl = G.node("ShaderNodeCombineXYZ")
        G.link(size, scl.inputs[0]); G.link(G.mul(size, sag), scl.inputs[1]); G.link(G.mul(size, cap), scl.inputs[2])
        inst = G.node("GeometryNodeInstanceOnPoints")
        G.link(points, inst.inputs["Points"])
        G.link(setmat.outputs["Geometry"], inst.inputs["Instance"])
        G.link(align.outputs["Rotation"], inst.inputs["Rotation"])
        G.link(scl.outputs[0], inst.inputs["Scale"])
        G.link(inst.outputs["Instances"], join.inputs["Geometry"])
    G.link(join.outputs[0], gout.inputs[0])
    return ng


drops = link(s, bpy.data.objects.new("Condensation", bpy.data.meshes.new("condensation-host")))
drops.parent = can
mod = drops.modifiers.new("condensation", "NODES"); mod.node_group = droplet_tree()
final_only(drops)
# Under soft studio light a drop throws no shadow worth the name: it is a lens. Letting light through keeps the print
# under each drop lit, so on white a drop reads as clear water with a dark rim and a catchlight, not a grey dot.
drops.visible_shadow = False


def build_trails():
    """Run-off drips. Each run is one closed tube of water swept down the wall: its cross-section is a circle that
    breaks the surface in a meniscus (a 2 mm rivulet standing 0.6 mm proud, meeting the varnish at about 62°),
    rounded off at the top and ending in the drop that made it. The part of the circle below the surface is hidden
    inside the can, so every ray sees one clean water surface."""
    NS = 28

    def on_wall(phi, z, across, out):
        ph = phi + across / WALL_R
        rr = WALL_R + out
        return (rr * MM * math.cos(ph), rr * MM * math.sin(ph), z * MM)

    verts, faces = [], []
    for tr in TRAILS:
        u, v, a, hr = trail_samples(tr)
        rings = []
        for k in range(len(u)):
            phi, z = 2 * math.pi * u[k], PRINT_Z[0] + v[k] * SPAN
            if a[k] <= 1e-4:
                verts.append(on_wall(phi, z, 0.0, 0.0)); rings.append([len(verts) - 1])
                continue
            h = hr[k] * a[k]
            rc = (a[k] * a[k] + h * h) / (2 * h)
            ring = []
            for j in range(NS):
                psi = 2 * math.pi * j / NS
                verts.append(on_wall(phi, z, rc * math.sin(psi), h - rc + rc * math.cos(psi))); ring.append(len(verts) - 1)
            rings.append(ring)
        for A, B in zip(rings[:-1], rings[1:]):
            if len(A) == 1 and len(B) == 1:
                continue
            for j in range(NS):
                j2 = (j + 1) % NS
                if len(A) == 1:
                    faces.append((A[0], B[j], B[j2]))
                elif len(B) == 1:
                    faces.append((A[j], A[j2], B[0]))
                else:
                    faces.append((A[j], A[j2], B[j2], B[j]))
    mesh = bpy.data.meshes.new("drip-trails")
    mesh.from_pydata(verts, [], faces)
    bm = bmesh.new(); bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)   # outward, so Cycles knows which side is water
    bm.to_mesh(mesh); bm.free()
    mesh.shade_smooth()
    mesh.validate()
    ob = link(s, bpy.data.objects.new("DripTrails", mesh))
    ob.parent = can
    mesh.materials.append(water)
    ob.visible_shadow = False
    return final_only(ob)


trails = build_trails()


# ---------------------------------------------------------------- turntable: one turn, slowing at the hero angle
# theta(s) = hero - [2*pi*(s - s_h) - A*sin(2*pi*(s - s_h))]: exactly one turn per loop, speed (1 - A cos) with its
# minimum at the hero frame. Keyed on every frame so frame 193 == frame 1 + 360°, and one frame past each end so the
# motion blur of frames 1 and 192 sees the same turn as every other frame.
A_SLOW = 0.58
THETA_HERO = math.pi / 2          # label u = 0.5 (local 180°) faces the camera at -Y
s_h = (HERO_FRAME - 1) / FRAMES
can.rotation_mode = "XYZ"
for f in range(0, FRAMES + 3):
    x = 2 * math.pi * ((f - 1) / FRAMES - s_h)
    can.rotation_euler = (0, 0, THETA_HERO - (x - A_SLOW * math.sin(x)))
    can.keyframe_insert("rotation_euler", index=2, frame=f)
for fc in iter_fcurves(can.animation_data.action):
    for kp in fc.keyframe_points:
        kp.interpolation = "LINEAR"
# A half-frame shutter, as a 180° shutter on a film camera: at the fastest point of the turn (opposite the hero) the
# print smears about 1.5°, at the hero frame about 0.4°, so the label stays sharp where it is read.
s.render.use_motion_blur = True
s.render.motion_blur_shutter = 0.5
s.render.motion_blur_position = "CENTER"


# ---------------------------------------------------------------- studio
# A petrol paper sweep with a lacquered floor: it takes the can's reflection and only the light we give it.
floor = cyclorama(s, color="#22393c", roughness=0.5, width=30, depth=10, height=10, radius=3.4)
fm = floor.data.materials[0]; fp = fm.node_tree.nodes["Principled BSDF"]
fp.inputs["Coat Weight"].default_value = 0.3
fp.inputs["Coat Roughness"].default_value = 0.12
floor.location = (0, 0.4, 0)
# The wire pass is the only one that hides the floor (render_case.py), so the floor's hide_render tells this driver
# it is running (the mechanism logo.py uses): there the shutter closes, so a one-pixel line is drawn, not smeared.
mb = s.driver_add("render.motion_blur_shutter").driver
mb.type = "SCRIPTED"
wire_var = mb.variables.new()
wire_var.name, wire_var.type = "wire", "SINGLE_PROP"
wire_var.targets[0].id_type = "OBJECT"
wire_var.targets[0].id = floor
wire_var.targets[0].data_path = "hide_render"
mb.expression = "0.5 - 0.5 * wire"


def collection(name, objects):
    coll = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    for o in list(coll.objects):
        coll.objects.unlink(o)
    for o in objects:
        coll.objects.link(o)
    return coll


# Light linking stands in for flags and grids: the product lights touch only the can, the floor gets a soft
# pool from the top box, and the sweep only its halo.
hero = collection("product-lit", (can, tab, drops, trails))
ground = collection("product-ground", (can, tab, drops, trails, floor))
backdrop = collection("product-backdrop", (floor,))


def lamp(name, loc, target, power, size, color="#ffffff", receivers=hero, glossy=True, diffuse=True):
    ob = area(s, name, loc, target, power, size, color)
    ob.light_linking.receiver_collection = receivers
    ob.visible_camera = False
    # Split roles, as with flags and scrims on set: a source that shapes the print without laying a veil over the
    # varnish (glossy off), or one that only draws a line in it (diffuse off).
    ob.visible_glossy, ob.visible_diffuse = glossy, diffuse
    return ob


def around(deg, r, z):
    """A point at deg around the can (0 = camera right, 270 = towards the camera), r out, at height z."""
    return (r * math.cos(math.radians(deg)), r * math.sin(math.radians(deg)), z)


# Two tall strips frame the hero face: on a cylinder a source at angle a draws its line where the surface normal
# halves a and the camera (270), so 172 and 10 put the lines about 50 degrees either side of centre, clear of
# the 35 mark on the white field and of the MM on petrol.
lamp("Key", around(172, 2.7, 1.0), (0, 0, 0.55), 240, (0.4, 2.4), "#fff6ec", diffuse=False)   # left: the white field's line
lamp("StripR", around(10, 2.7, 0.75), (0, 0, 0.55), 95, (0.3, 2.4), "#f2f8fa")                 # right: the petrol's line
# The print is shaped by one big soft source 40 degrees front-left: the white field is brightest just left of the
# mark and rolls off towards both edges, so the cylinder reads. A weak frontal fill keeps the type on petrol legible.
lamp("Soft", around(230, 3.0, 1.8), (0, 0, 0.55), 150, (1.8, 2.4), "#fff8f0", glossy=False)
lamp("Fill", around(285, 3.8, 1.6), (0, 0, 0.55), 18, (2.2, 2.2), "#eef6f7", glossy=False)
lamp("RimL", (-1.25, 2.6, 0.75), (0, 0, 0.55), 260, (0.16, 2.4), "#f4fbff")     # strip rims tracing the edges
lamp("RimR", (1.3, 2.5, 0.75), (0, 0, 0.55), 300, (0.16, 2.4), "#f4fbff")
lamp("Top", (0.0, -0.25, 2.8), (0, 0, 1.1), 60, (1.4, 1.4), "#ffffff", receivers=ground)   # the end, and a pool on the floor
lamp("Back", (0.0, 3.0, 1.8), (0, 0, 1.1), 120, (2.6, 0.9), "#f6fbfb")      # what the end reflects towards the camera
# A card high over the camera's left shoulder that only the water sees: the catchlight in every drop.
# Water reflects about 2 % head-on, so to read against the white print the card has to be very bright; it lights
# nothing else.
lamp("Glint", (-1.4, -2.7, 2.5), (0, 0, 0.6), 420, (0.4, 0.28), "#ffffff", receivers=collection("product-water", (drops, trails)))
halo = spot(s, "Halo", (0, 1.9, 3.3), (0, 5.6, 0.85), 1100, angle=48, blend=1.0, radius=1.2)
halo.data.color = hex_rgb("#cfeceb")[:3]
halo.light_linking.receiver_collection = backdrop

# Camera: level with a shifted lens (tech-camera verticals), a little above the can so the end reads. Framed so the
# can fills about half the 4:5 card: the site's stage bar covers the bottom 14 %, which is floor and base only.
cam_z, cam_d, frame_h, top_margin = 2.3, 5.6, 1.6, 0.105
cam = camera(s, (0, -cam_d, cam_z), (0, 0, cam_z), lens=18 * cam_d / (frame_h / 2), dof=cam_d - 0.33, fstop=2.8)
cam.rotation_euler = (math.radians(90), 0, 0)
cam.data.shift_y = ((1.152 + top_margin * frame_h - frame_h / 2) - cam_z) / frame_h

s.frame_set(HERO_FRAME)
print("product scene ready", len(s.objects.values()))
