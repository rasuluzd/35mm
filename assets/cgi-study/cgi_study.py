"""35mm CGI study â€” a 135 film cartridge composited into the Pauserommet wall plate.

Original studio study. The plate is a locked-off frame from Pauserommet (supplied footage);
every CG element here is authored in this script. Not a client production.

Usage (repository root):
  blender -b --factory-startup -P assets/cgi-study/cgi_study.py -- <pass> [first] [last] [scale]
  passes: build | calibrate | final | clay | wire
Outputs land in assets/cgi-study/render/<pass>/.
"""
import bpy, bmesh, math, os, sys, json, time
from mathutils import Vector

ROOT = r"C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm"
SRC = os.path.join(ROOT, "assets", "cgi-study")
TEX = os.path.join(SRC, "textures")
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["build"]
PASS = argv[0]
FIRST = int(argv[1]) if len(argv) > 1 else 1
LAST = int(argv[2]) if len(argv) > 2 else FIRST
SCALE = float(argv[3]) if len(argv) > 3 else 1.0

# ------------------------------------------------------------------ scene
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.name = "35mm / CGI study / Pauserommet wall"
prefs = bpy.context.preferences.addons["cycles"].preferences
for kind in ("OPTIX", "CUDA"):
    try:
        prefs.compute_device_type = kind; prefs.get_devices()
        if any(d.type == kind for d in prefs.devices):
            for d in prefs.devices: d.use = d.type == kind
            break
    except Exception:
        pass
s.render.engine = "CYCLES"
s.cycles.device = "GPU"
s.cycles.use_denoising = True
s.cycles.denoiser = "OPTIX"
s.cycles.samples = 110
s.cycles.use_adaptive_sampling = True
s.cycles.adaptive_threshold = 0.018
s.cycles.max_bounces = 8
s.cycles.transparent_max_bounces = 16
s.render.resolution_x = round(2880 * SCALE)
s.render.resolution_y = round(1215 * SCALE)
s.render.resolution_percentage = 100
s.render.fps = 24
s.frame_start, s.frame_end = 1, 192
s.render.film_transparent = True
s.view_settings.view_transform = "Standard"
s.view_settings.look = "None"
s.view_settings.exposure = 0.0
s.render.use_motion_blur = True
s.render.motion_blur_shutter = 0.5
s.render.image_settings.file_format = "PNG"
s.render.image_settings.color_mode = "RGBA"
s.render.image_settings.color_depth = "16"

def link(ob):
    s.collection.objects.link(ob); return ob

# ------------------------------------------------------------------ camera match
# Level camera, principal point centred. Solved from the wall base (row 1482 of 1620),
# downpipe spacing/diameter and a standing performer in the same locked-off shot.
cam = link(bpy.data.objects.new("Plate camera", bpy.data.cameras.new("Plate camera")))
cam.data.sensor_fit = "HORIZONTAL"; cam.data.sensor_width = 36.0; cam.data.lens = 25.3
cam.data.clip_start = 0.05; cam.data.clip_end = 200
cam.location = (0.0, -4.5, 1.12)
cam.rotation_euler = (math.radians(90), 0, 0)
s.camera = cam

# ------------------------------------------------------------------ helpers
def image(name, colorspace="sRGB"):
    img = bpy.data.images.load(os.path.join(TEX, name), check_existing=True)
    img.colorspace_settings.name = colorspace
    return img

def principled(name, color=(0.5, 0.5, 0.5), metallic=0.0, rough=0.4, coat=0.0, coat_rough=0.1):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metallic
    p.inputs["Roughness"].default_value = rough
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Coat Roughness"].default_value = coat_rough
    return m, p

def noise_bump(m, p, scale=40, strength=0.08, distance=0.004):
    nt = m.node_tree
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 6
    b = nt.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = strength; b.inputs["Distance"].default_value = distance
    nt.links.new(n.outputs["Fac"], b.inputs["Height"]); nt.links.new(b.outputs["Normal"], p.inputs["Normal"])

def emission(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = (*color, 1); e.inputs["Strength"].default_value = strength
    o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], o.inputs[0])
    return m

def mesh_object(name, bm, material=None):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me))
    if material: me.materials.append(material)
    return ob

def cylinder(name, radius, z0, z1, segments=96, material=None, uv=False, caps=True):
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap") if uv else None
    bottom = [bm.verts.new((radius * math.cos(2 * math.pi * i / segments), radius * math.sin(2 * math.pi * i / segments), z0)) for i in range(segments)]
    top = [bm.verts.new((v.co.x, v.co.y, z1)) for v in bottom]
    for i in range(segments):
        j = (i + 1) % segments
        f = bm.faces.new((bottom[i], bottom[j], top[j], top[i]))
        f.smooth = True
        if uv_layer:
            u0, u1 = i / segments, (i + 1) / segments
            for loop, co in zip(f.loops, ((u0, 0), (u1, 0), (u1, 1), (u0, 1))): loop[uv_layer].uv = co
    if caps:
        bm.faces.new(list(reversed(bottom))); bm.faces.new(top)
    return mesh_object(name, bm, material)

def box(name, size, material=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    return mesh_object(name, bm, material)

def bevel(ob, width=0.006, segments=3):
    m = ob.modifiers.new("Bevel", "BEVEL"); m.width = width; m.segments = segments; m.limit_method = "ANGLE"
    return ob

# ------------------------------------------------------------------ materials
label_mat, label_p = principled("35mm / printed tin", rough=0.36, coat=0.55, coat_rough=0.14)
nt = label_mat.node_tree
tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = image("cartridge-label.png")
nt.links.new(tex.outputs["Color"], label_p.inputs["Base Color"])
label_p.inputs["Metallic"].default_value = 0.42; label_p.inputs["Roughness"].default_value = 0.26
noise_bump(label_mat, label_p, scale=18, strength=0.035, distance=0.006)

steel, steel_p = principled("35mm / pressed steel", (0.60, 0.62, 0.61), metallic=1.0, rough=0.27)
noise_bump(steel, steel_p, scale=120, strength=0.05, distance=0.002)
lip_paint, lip_p = principled("35mm / petrol enamel", (0.018, 0.036, 0.040), metallic=0.25, rough=0.34, coat=0.6, coat_rough=0.12)
felt, felt_p = principled("35mm / light-trap velvet", (0.006, 0.006, 0.007), rough=0.9)
felt_p.inputs["Sheen Weight"].default_value = 0.6

plastic, plastic_p = principled("35mm / spool plastic", (0.012, 0.012, 0.013), rough=0.42)
pnt = plastic.node_tree
ribs = pnt.nodes.new("ShaderNodeTexImage"); ribs.image = image("knob-ribs.png", "Non-Color")
rb = pnt.nodes.new("ShaderNodeBump"); rb.inputs["Strength"].default_value = 0.6; rb.inputs["Distance"].default_value = 0.01
pnt.links.new(ribs.outputs["Color"], rb.inputs["Height"]); pnt.links.new(rb.outputs["Normal"], plastic_p.inputs["Normal"])

film, film_p = principled("35mm / print film", rough=0.16, coat=1.0, coat_rough=0.05)
fnt = film.node_tree
ftex = fnt.nodes.new("ShaderNodeTexImage"); ftex.image = image("film-strip.png"); ftex.extension = "REPEAT"; ftex.interpolation = "Cubic"
fnt.links.new(ftex.outputs["Color"], film_p.inputs["Base Color"])
fnt.links.new(ftex.outputs["Alpha"], film_p.inputs["Alpha"])
# Daylight bouncing off the pale wall passes through the print; a restrained emission term stands in for it.
fnt.links.new(ftex.outputs["Color"], film_p.inputs["Emission Color"])
film_p.inputs["Emission Strength"].default_value = 0.2

grass_mat, grass_p = principled("35mm / grass blades", (0.030, 0.052, 0.012), rough=0.55)
grass_p.inputs["Subsurface Weight"].default_value = 0.15

clay, clay_p = principled("35mm / clay", (0.40, 0.42, 0.41), rough=0.66)
wire_mat = emission("35mm / layout wire", (0.74, 0.86, 0.90), 2.6)
wire_dim = emission("35mm / camera-match grid", (0.55, 0.70, 0.76), 0.55)

# ------------------------------------------------------------------ cartridge
# A 135 cartridge at 28x: every dimension below is the real part in millimetres x 0.028 m.
C = Vector((1.2, -0.48, 0.0))
R = 0.35
Z0, Z1 = 0.048, 1.028
to_camera = math.atan2(cam.location.y - C.y, cam.location.x - C.x)
label_turn = to_camera - math.radians(90)    # label u=0.25 faces the lens

body = cylinder("Cartridge body", R, Z0, Z1, 128, label_mat, uv=True, caps=False)
body.location = C; body.rotation_euler.z = label_turn
bottom_cap = bevel(cylinder("Cartridge bottom cap", R + 0.012, 0.0, Z0, 128, steel), 0.011, 4); bottom_cap.location = C
top_cap = bevel(cylinder("Cartridge top cap", R + 0.012, Z1, Z1 + 0.046, 128, steel), 0.011, 4); top_cap.location = C
knob = bevel(cylinder("Spool knob", 0.118, Z1 + 0.044, Z1 + 0.165, 96, plastic, uv=True), 0.012, 3); knob.location = C
knob_face = bevel(cylinder("Spool knob face", 0.062, Z1 + 0.165, Z1 + 0.174, 64, steel), 0.004, 2); knob_face.location = C

# Crimped seams where the end caps close over the tin.
for name, z in (("Lower crimp", Z0 + 0.004), ("Upper crimp", Z1 - 0.004)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R + 0.004, minor_radius=0.0096, major_segments=128, minor_segments=12, location=(C.x, C.y, z))
    ob = bpy.context.active_object; ob.name = name; ob.data.materials.append(steel)
    for poly in ob.data.polygons: poly.use_smooth = True

# Film throat: a tangential lip on the back-left, where the film exits toward the frame.
alpha = math.radians(104)
n = Vector((math.cos(alpha), math.sin(alpha), 0))
d = Vector((math.cos(alpha + math.pi / 2), math.sin(alpha + math.pi / 2), 0))
LIP_LEN, LIP_T = 0.196, 0.084
lip_mid = C + n * (R - LIP_T / 2)
lip = bevel(box("Film throat", (LIP_LEN, LIP_T, Z1 - Z0), lip_paint), 0.008, 3)
lip.location = lip_mid + d * (LIP_LEN / 2) + Vector((0, 0, (Z0 + Z1) / 2))
lip.rotation_euler.z = math.atan2(d.y, d.x)
for name, z0, z1 in (("Throat lower plate", 0.0, Z0), ("Throat upper plate", Z1, Z1 + 0.046)):
    plate = bevel(box(name, (LIP_LEN + 0.02, LIP_T + 0.026, z1 - z0), steel), 0.01, 3)
    plate.location = lip_mid + d * (LIP_LEN / 2 + 0.01) + Vector((0, 0, (z0 + z1) / 2)); plate.rotation_euler.z = lip.rotation_euler.z
for side in (-1, 1):
    velvet = box(f"Light trap {side}", (0.03, 0.012, Z1 - Z0 - 0.01), felt)
    velvet.location = lip_mid + d * (LIP_LEN + 0.004) + n * side * 0.016 + Vector((0, 0, (Z0 + Z1) / 2)); velvet.rotation_euler.z = lip.rotation_euler.z

# ------------------------------------------------------------------ film path
PERIOD = 8.512                 # eight 1.064 m frames (38 mm pitch): one texture repeat
FILM_H = 0.98
TURNS = 8
theta_end = alpha
theta_start = theta_end - TURNS * 2 * math.pi
r_in, r_out = 0.12, R - LIP_T / 2
points = []
steps = TURNS * 24
for i in range(steps + 1):
    t = i / steps
    th = theta_start + (theta_end - theta_start) * t
    r = r_in + (r_out - r_in) * t
    points.append(Vector((C.x + r * math.cos(th), C.y + r * math.sin(th), 0)))
exit_point = lip_mid + d * LIP_LEN
free = [exit_point + d * 0.12, Vector((0.36, -0.40, 0)), Vector((-0.25, -0.66, 0)), Vector((-0.85, -1.02, 0)),
        Vector((-1.32, -1.50, 0)), Vector((-1.66, -2.08, 0)), Vector((-1.90, -2.80, 0)), Vector((-2.2, -4.2, 0))]
points += [lip_mid + d * 0.08, exit_point] + free

curve_data = bpy.data.curves.new("Film path", "CURVE")
curve_data.dimensions = "3D"; curve_data.twist_mode = "Z_UP"; curve_data.resolution_u = 12
spline = curve_data.splines.new("BEZIER"); spline.bezier_points.add(len(points) - 1)
for bp, co in zip(spline.bezier_points, points):
    bp.co = co; bp.handle_left_type = bp.handle_right_type = "AUTO"
path = link(bpy.data.objects.new("Film path", curve_data))

def strip_mesh(name, length, step, rows, material, uv=True):
    bm = bmesh.new(); uv_layer = bm.loops.layers.uv.new("UVMap")
    cols = int(length / step) + 1
    grid = [[bm.verts.new((c * step, 0, 0.004 + FILM_H * r / rows)) for r in range(rows + 1)] for c in range(cols)]
    for c in range(cols - 1):
        for r in range(rows):
            f = bm.faces.new((grid[c][r], grid[c + 1][r], grid[c + 1][r + 1], grid[c][r + 1])); f.smooth = True
            for loop in f.loops:
                x, z = loop.vert.co.x, loop.vert.co.z
                # Negative u keeps the frames reading correctly from the lens side.
                loop[uv_layer].uv = (-x / PERIOD, (z - 0.004) / FILM_H)
    return mesh_object(name, bm, material)

def ride_path(ob, thickness=0.0):
    if thickness:
        so = ob.modifiers.new("Film base", "SOLIDIFY"); so.thickness = thickness; so.offset = 0
    cm = ob.modifiers.new("Film path", "CURVE"); cm.object = path; cm.deform_axis = "POS_X"
    # Film runs out of the cartridge at one frame per second; eight frames make a seamless loop.
    ob.location.x = 0.0; ob.keyframe_insert("location", index=0, frame=1)
    ob.location.x = PERIOD; ob.keyframe_insert("location", index=0, frame=193)
    return ob

def linear_keys(ob):
    act = ob.animation_data.action
    curves = []
    if hasattr(act, "fcurves"): curves = list(act.fcurves)
    for layer in getattr(act, "layers", []):
        for strip in layer.strips:
            for bag in getattr(strip, "channelbags", []): curves += list(bag.fcurves)
    for fc in curves:
        for k in fc.keyframe_points: k.interpolation = "LINEAR"

strip_ob = strip_mesh("Film strip", 18.0, 0.025, 1, film)
ride_path(strip_ob, 0.004); linear_keys(strip_ob)
strip_ob.location.x = 0.0
knob.rotation_euler.z = 0.0; knob.keyframe_insert("rotation_euler", index=2, frame=1)
knob.rotation_euler.z = -math.radians(1950); knob.keyframe_insert("rotation_euler", index=2, frame=193)
linear_keys(knob)

# ------------------------------------------------------------------ catchers
ground = box("Ground catcher", (14, 5.2, 0.02), grass_mat); ground.location = (0, -2.6, -0.01)
wall = box("Wall catcher", (14, 0.02, 5), None); wall.location = (0, 0.01, 2.5)
wall_mat, wall_p = principled("35mm / render wall", (0.30, 0.36, 0.28), rough=0.85); wall.data.materials.append(wall_mat)
for c in (ground, wall): c.is_shadow_catcher = True

# The lawn in front of the base is restored from the plate in compositing (keyed blades).
grass_bed = None

# ------------------------------------------------------------------ light: soft overcast
world = bpy.data.worlds.new("Overcast"); s.world = world; world.use_nodes = True
wn = world.node_tree; wn.nodes.clear()
coord = wn.nodes.new("ShaderNodeTexCoord"); sep = wn.nodes.new("ShaderNodeSeparateXYZ")
ramp = wn.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 0.47; ramp.color_ramp.elements[0].color = (0.09, 0.11, 0.07, 1)
ramp.color_ramp.elements[1].position = 0.9; ramp.color_ramp.elements[1].color = (0.80, 0.83, 0.77, 1)
mid = ramp.color_ramp.elements.new(0.52); mid.color = (0.78, 0.81, 0.74, 1)
mapz = wn.nodes.new("ShaderNodeMapRange"); mapz.inputs["From Min"].default_value = -1; mapz.inputs["From Max"].default_value = 1
bg = wn.nodes.new("ShaderNodeBackground"); bg.inputs["Strength"].default_value = 1.0
out = wn.nodes.new("ShaderNodeOutputWorld")
wn.links.new(coord.outputs["Generated"], sep.inputs[0]); wn.links.new(sep.outputs["Z"], mapz.inputs["Value"])
wn.links.new(mapz.outputs["Result"], ramp.inputs["Fac"]); wn.links.new(ramp.outputs["Color"], bg.inputs["Color"])
wn.links.new(bg.outputs[0], out.inputs[0])

def area(name, loc, target, size, energy, color=(1, 1, 1)):
    light = bpy.data.lights.new(name, "AREA"); light.shape = "RECTANGLE"; light.size = size[0]; light.size_y = size[1]
    light.energy = energy; light.color = color
    ob = link(bpy.data.objects.new(name, light)); ob.location = loc
    direction = Vector(target) - Vector(loc); ob.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    ob.visible_camera = False
    return ob
KEY = float(os.environ.get("CGI_KEY", "90"))
SKY = float(os.environ.get("CGI_SKY", "1.25"))
bg.inputs["Strength"].default_value = SKY
area("Overcast key", (-0.8, -6.5, 3.6), (0.6, -0.6, 0.4), (7, 5), KEY, (0.93, 1.0, 0.95))
area("Wall bounce", (0.8, -0.05, 1.0), (0.8, -2.0, 0.8), (6, 2.2), KEY * 0.10, (0.86, 0.95, 0.84))

# ------------------------------------------------------------------ layout proxies (wire pass)
wire_objects = []
def wire(ob, thickness=0.0035, material=wire_mat):
    m = ob.modifiers.new("Wireframe", "WIREFRAME"); m.thickness = thickness; m.use_replace = True
    ob.data.materials.clear(); ob.data.materials.append(material)
    wire_objects.append(ob); return ob

wb = wire(cylinder("Wire body", R, 0.0, Z1 + 0.046, 36, None, caps=False)); wb.location = C
for z in (Z0, (Z0 + Z1) / 2):
    ring = wire(cylinder(f"Wire ring {z:.2f}", R + 0.003, z, z + 0.001, 36, None, caps=False), 0.004); ring.location = C
wk = wire(cylinder("Wire knob", 0.118, Z1 + 0.044, Z1 + 0.165, 16, None)); wk.location = C
wl = wire(box("Wire throat", (LIP_LEN, LIP_T, Z1)), 0.006); wl.location = lip_mid + d * (LIP_LEN / 2) + Vector((0, 0, Z1 / 2)); wl.rotation_euler.z = lip.rotation_euler.z
ws = strip_mesh("Wire strip", 18.0, 0.133, 3, None)
ride_path(ws); linear_keys(ws); wire(ws, 0.005)
# Camera-match geometry: ground grid, wall grid and the two real downpipes.
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=15, y_segments=6, size=1.0)
gg = mesh_object("Ground grid", bm); gg.scale = (3.75, 1.5, 1); gg.location = (0, -1.5, 0.002); wire(gg, 0.0025, wire_dim)
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=16, y_segments=8, size=1.0)
wg = mesh_object("Wall grid", bm); wg.scale = (4.0, 2.0, 1); wg.rotation_euler.x = math.radians(90); wg.location = (0, -0.002, 2.0); wire(wg, 0.0022, wire_dim)
for x in (-1.04, 1.207):
    pipe = wire(cylinder(f"Downpipe {x}", 0.042, 0.12, 4.2, 6, None, caps=False), 0.0025); pipe.location = (x, -0.06, 0)

cgi_objects = [o for o in s.objects if o.type in {"MESH", "CURVE"} and o not in wire_objects and o not in (ground, wall, path)]

# ------------------------------------------------------------------ passes
def show(objs, visible=True):
    for o in objs: o.hide_render = not visible

out_dir = os.path.join(SRC, "render", PASS)
os.makedirs(out_dir, exist_ok=True)
if PASS == "build":
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SRC, "35mm-cgi-study.blend"))
    print("BUILD_OK")
    sys.exit(0)
if PASS == "calibrate":
    # Render the wall as a lit surface (not a catcher) to match plate exposure and white balance.
    wall.is_shadow_catcher = False
    show(wire_objects, False); show(cgi_objects, False)
    s.render.film_transparent = False
    s.cycles.samples = 64
if PASS == "wire":
    show(cgi_objects, False); show([ground, wall], False); show(wire_objects, True)
    s.render.use_motion_blur = False; s.cycles.samples = 32; s.cycles.use_denoising = False
if PASS == "clay":
    show(wire_objects, False)
    bpy.context.view_layer.material_override = clay
    film_p.inputs["Alpha"].default_value = 1
if PASS == "final":
    show(wire_objects, False)

started = time.time()
for frame in range(FIRST, LAST + 1):
    s.frame_set(frame)
    s.render.filepath = os.path.join(out_dir, f"f{frame:04d}.png")
    if os.environ.get("CGI_RESUME") and os.path.exists(s.render.filepath): continue
    bpy.ops.render.render(write_still=True)
print("RENDER_DONE", PASS, FIRST, LAST, round(time.time() - started, 1))
