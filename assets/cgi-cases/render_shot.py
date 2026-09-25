# Headless final render of one hero camera move (hero_cameras.py), with the loops' final-pass settings:
#   blender -b cgi-hero.blend -P render_shot.py -- <scene> <camera> <first> <last> <outdir> [samples] [step]
# A lower sample count and a frame step give quick framing previews.
import bpy, sys, os

argv = sys.argv[sys.argv.index("--") + 1:]
scene_name, camera_name, first, last, outdir = argv[0], argv[1], int(argv[2]), int(argv[3]), argv[4]
samples = int(argv[5]) if len(argv) > 5 else 64
step = int(argv[6]) if len(argv) > 6 else 1
s = bpy.data.scenes[scene_name]
if bpy.context.window: bpy.context.window.scene = s
s.camera = bpy.data.objects[camera_name]

prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "OPTIX"
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == "OPTIX"

s.render.resolution_x, s.render.resolution_y = 1080, 1350
s.render.resolution_percentage = 100
s.cycles.device = "GPU"
s.cycles.samples = samples
s.cycles.adaptive_threshold = 0.03
s.render.use_persistent_data = True

os.makedirs(outdir, exist_ok=True)
for frame in range(first, last + 1, step):
    path = os.path.join(outdir, f"{frame:04d}.png")
    if os.path.exists(path):
        continue
    s.frame_set(frame)
    s.render.filepath = path
    bpy.ops.render.render(write_still=True, scene=s.name)
print("done", scene_name, camera_name, first, last)
