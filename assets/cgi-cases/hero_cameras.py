# Three extra camera moves for the 3D page hero, one per study. Run inside Blender (MCP socket or -P) on the
# scenes built by product.py, logo.py and space.py. Each move is an extra camera in the existing scene, so the
# models, materials, lights and animation are exactly those of the loops; render_shot.py renders one of them.
# Every move is 96 frames (4 s) from the part of its loop where the study is at its best: the can's hero turn
# (81-176, centred on the hero frame 130), the light sweeping across the mark and the sun at its strongest in
# the arches (both 97-192).
import bpy, math
from mathutils import Vector


def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def shot(scene_name, name, lens, fstop, keys):
    """keys: (frame, camera position, aim point, focus distance), eased like a motion-control move."""
    s = bpy.data.scenes[scene_name]
    old = bpy.data.objects.get(name)
    if old:
        bpy.data.objects.remove(old, do_unlink=True)
    data = bpy.data.cameras.new(name)
    data.lens, data.sensor_width, data.sensor_fit = lens, 36, "AUTO"
    data.dof.use_dof, data.dof.aperture_fstop = True, fstop
    data.clip_end = s.camera.data.clip_end
    cam = bpy.data.objects.new(name, data)
    s.collection.objects.link(cam)
    for frame, position, target, focus in keys:
        cam.location = position
        aim(cam, target)
        data.dof.focus_distance = focus
        cam.keyframe_insert("location", frame=frame)
        cam.keyframe_insert("rotation_euler", frame=frame)
        data.dof.keyframe_insert("focus_distance", frame=frame)
    cam["cc_hero_shot"] = True
    return cam


# Produkt: a macro crane down the front of the can, from the 35MM mark over the drops to the flavour line, while
# the turn slows through the hero angle (frame 130). 85 mm at f/2: the drops on the near face are sharp, the
# curve of the can falls away. The camera stays close to the -Y axis the rig was lit for.
shot("product", "Hero-Macro", 85, 2.0, [
    (81, (0.09, -1.95, 1.02), (0.0, 0.0, 0.93), 1.63),
    (176, (-0.06, -1.82, 0.70), (0.0, 0.0, 0.62), 1.50),
])

# Logo: a detail of the dot and the 35, low and nearly frontal, so the mark stands over its own reflection in the
# honed floor and the front faces still mirror the strip softbox on its rail behind the camera (a camera further
# round sees only dark studio). 100 mm at f/2.8; a slow push in and to the left while the band crosses the bevels.
shot("logo", "Hero-Low", 100, 2.8, [
    (97, (-0.15, -6.4, 0.2), (-0.5, 0.0, 0.55), 6.35),
    (192, (-0.5, -5.9, 0.24), (-0.72, 0.0, 0.56), 5.85),
])

# Miljø: waist height outside the haze (y < -1.5), drifting left past the bronze sphere towards the arches while
# the sun comes round and the shafts form. 32 mm at f/4, focused on the sphere.
shot("space", "Hero-Drift", 32, 4.0, [
    (97, (1.95, -2.6, 0.78), (0.1, 1.4, 1.5), 3.35),
    (192, (1.2, -2.78, 0.84), (0.1, 1.4, 1.5), 3.2),
])

for obj in (o for o in bpy.data.objects if o.get("cc_hero_shot")):
    for action in {obj.animation_data.action, obj.data.animation_data.action if obj.data.animation_data else None} - {None}:
        for layer in getattr(action, "layers", []):
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for fc in bag.fcurves:
                        for kp in fc.keyframe_points:
                            kp.interpolation = "BEZIER"; kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"
print("hero cameras ready")
