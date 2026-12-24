# Renders one camera of a study, headless:
#   blender -b <study.blend> -P render.py -- <camera> <first> <last> <outdir> [percent] [samples] [step]
# 100 percent is 1080 x 1350, or the size the camera carries. Frames that exist are skipped, so a stopped render goes on where it was.
import os
import sys

import bpy

args = sys.argv[sys.argv.index("--") + 1:]
name, first, last, outdir = args[0], int(args[1]), int(args[2]), os.path.abspath(args[3])
percent, samples, step = (int(args[i]) if len(args) > i else d for i, d in ((4, 100), (5, 160), (6, 1)))
s = bpy.context.scene
s.camera = s.objects[name]
for ob in s.objects:  # some lamps belong to one camera
    ob.hide_render = ob.hide_render or ob.get("shot", name) != name

prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "OPTIX"
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == "OPTIX"
c, r = s.cycles, s.render
c.device, c.samples, c.use_adaptive_sampling, c.adaptive_threshold = "GPU", samples, True, 0.01
c.use_denoising, c.denoiser, c.denoising_use_gpu = True, "OPENIMAGEDENOISE", True
r.use_persistent_data = True
(r.resolution_x, r.resolution_y), r.resolution_percentage = s.camera.get("size", (1080, 1350)), percent
r.image_settings.file_format, r.image_settings.color_depth = "PNG", "8"
os.makedirs(outdir, exist_ok=True)
for frame in range(first, last + 1, step):
    path = os.path.join(outdir, f"{frame:04d}.png")
    if not os.path.exists(path):
        s.frame_set(frame)
        r.filepath = path
        bpy.ops.render.render(write_still=True)
print("done", name, first, last)
