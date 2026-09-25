# Shared setup for the 35mm CGI cases. Run inside Blender (via the Blender MCP socket or blender -P).
# Every object, material and light in the cases is authored here; no stock models or textures.
import bpy, math, os
from mathutils import Vector

# exec()-ed from several entry points (MCP socket, -P, --python-expr), so __file__ is unreliable.
ROOT = r"C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm\assets\cgi-cases"
FRAMES = 192  # 8 s at 24 fps, seamless loop

def hex_rgb(value, alpha=1.0):
    value = value.lstrip("#")
    srgb = [int(value[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (*lin, alpha)

def fresh_scene(name):
    old = bpy.data.scenes.get(name)
    if old:
        for obj in list(old.objects):
            bpy.data.objects.remove(obj, do_unlink=True)
        bpy.data.scenes.remove(old)
    scene = bpy.data.scenes.new(name)
    # Works in the live Blender (MCP socket) and headless (-b), where there is no window.
    if bpy.context.window:
        bpy.context.window.scene = scene
    s = scene
    s.render.engine = "CYCLES"
    s.cycles.device = "GPU"
    s.cycles.samples = 96
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.02
    s.cycles.use_denoising = True
    s.cycles.denoiser = "OPTIX"
    s.cycles.max_bounces = 8
    s.cycles.glossy_bounces = 6
    s.cycles.transparent_max_bounces = 8
    s.render.resolution_x, s.render.resolution_y = 1080, 1350  # 4:5, the web master size
    s.render.resolution_percentage = 100
    s.render.fps = 24
    s.frame_start, s.frame_end = 1, FRAMES
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_depth = "8"
    world = bpy.data.worlds.new(name + "-world")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = hex_rgb("#0d1517")
    bg.inputs[1].default_value = 0.06
    s.world = world
    return s

def link(scene, obj):
    scene.collection.objects.link(obj)
    return obj

def principled(name, color, metallic=0.0, roughness=0.5, **extra):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    p = mat.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = hex_rgb(color) if isinstance(color, str) else color
    p.inputs["Metallic"].default_value = metallic
    p.inputs["Roughness"].default_value = roughness
    for key, value in extra.items():
        p.inputs[key].default_value = value
    return mat

def cyclorama(scene, color="#1b2a2c", roughness=0.62, width=30, depth=9, height=9, radius=3.0):
    """A seamless studio sweep: floor that curves into the back wall."""
    verts, faces = [], []
    profile =[(-depth + i * (depth - 0.01) / 6, 0.0) for i in range(7)]
    for i in range(1, 17):
        a = (i / 16) * math.pi / 2
        profile.append((radius * math.sin(a), radius * (1 - math.cos(a))))
    profile.append((radius, height))
    for x in (-width / 2, width / 2):
        for y, z in profile:
            verts.append((x, y + 2.0, z))
    n = len(profile)
    for i in range(n - 1):
        faces.append((i, i + 1, n + i + 1, n + i))
    mesh = bpy.data.meshes.new("cyc")
    mesh.from_pydata(verts, [], faces)
    for poly in mesh.polygons:
        poly.use_smooth = True
    obj = link(scene, bpy.data.objects.new("Cyclorama", mesh))
    obj.data.materials.append(principled("cyc", color, 0.0, roughness))
    return obj

def area(scene, name, loc, target, power, size=(1, 1), color="#ffffff", shape="RECTANGLE"):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = power
    data.shape = shape
    data.size, data.size_y = size
    data.color = hex_rgb(color)[:3]
    obj = link(scene, bpy.data.objects.new(name, data))
    obj.location = loc
    aim(obj, target)
    return obj

def spot(scene, name, loc, target, power, angle=60, blend=1.0, radius=0.3):
    data = bpy.data.lights.new(name, "SPOT")
    data.energy = power
    data.spot_size = math.radians(angle)
    data.spot_blend = blend
    data.shadow_soft_size = radius
    obj = link(scene, bpy.data.objects.new(name, data))
    obj.location = loc
    aim(obj, target)
    return obj

def aim(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

def camera(scene, loc, target, lens=85, dof=None, fstop=4.0):
    data = bpy.data.cameras.new("cam")
    data.lens = lens
    data.sensor_fit = "AUTO"
    data.sensor_width = 36
    if dof:
        data.dof.use_dof = True
        data.dof.focus_distance = dof
        data.dof.aperture_fstop = fstop
    obj = link(scene, bpy.data.objects.new("Camera", data))
    obj.location = loc
    aim(obj, target)
    scene.camera = obj
    return obj

def linear_keys(obj, path="rotation_euler", index=2, start=0.0, end=2 * math.pi, frames=FRAMES):
    """Keys that repeat exactly: frame 1 and frame FRAMES+1 share a pose."""
    prop = getattr(obj, path)
    prop[index] = start
    obj.keyframe_insert(path, index=index, frame=1)
    prop[index] = end
    obj.keyframe_insert(path, index=index, frame=frames + 1)
    action = obj.animation_data.action
    for fcurve in iter_fcurves(action):
        for key in fcurve.keyframe_points:
            key.interpolation = "LINEAR"

def iter_fcurves(action):
    if hasattr(action, "fcurves") and len(getattr(action, "fcurves", [])):
        yield from action.fcurves
        return
    # Blender 5 layered actions
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                yield from bag.fcurves

def final_only(obj):
    """Objects that only belong in the final pass (droplets, volumes, haze) are hidden for clay and wire."""
    obj["cc_final_only"] = True
    return obj
