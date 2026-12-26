# Renders frames of the shot. blender -b --disable-autoexec forest.blend -P render.py -- <outdir> <percent> <samples> <png|exr> <frame, a-b, r before it for the upright one ...>
import bpy, os, re, sys, time
a = sys.argv[sys.argv.index("--") + 1:]; out, percent, samples, kind = os.path.abspath(a[0]), int(a[1]), int(a[2]), a[3]
frames = [(x[0] == "r", f) for x in a[4:] for y in [x.lstrip("r")] for f in (range(int(y.split("-")[0]), int(y.split("-")[1]) + 1) if "-" in y else [int(y)])]  # r in front: the upright camera
HERE = os.path.dirname(os.path.abspath(__file__)); s = bpy.context.scene; c, r = s.cycles, s.render
prefs = bpy.context.preferences.addons["cycles"].preferences; prefs.compute_device_type = "OPTIX"; prefs.get_devices()
for d in prefs.devices: d.use = d.type == "OPTIX"
c.device, c.samples, c.use_adaptive_sampling, c.adaptive_threshold = "GPU", samples, True, .02 if samples < 100 else .008
c.denoising_prefilter, c.denoising_quality = "ACCURATE", "HIGH"; c.use_denoising, c.denoiser, c.denoising_use_gpu, c.denoising_input_passes = True, "OPENIMAGEDENOISE", True, "RGB_ALBEDO_NORMAL"
c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.volume_bounces, c.transparent_max_bounces = 6, 2, 3, 3, 0, 12
c.sample_clamp_direct, c.sample_clamp_indirect, c.use_light_tree = 0, 4, True
r.use_persistent_data = True; r.resolution_percentage = percent
if kind == "exr":
    r.image_settings.file_format, r.image_settings.color_depth, r.image_settings.exr_codec = "OPEN_EXR", "16", "DWAA"
else:
    s.view_settings.view_transform, s.view_settings.look, s.view_settings.exposure = "AgX", "AgX - Medium High Contrast", float(os.environ.get("EV", "1.0"))
    r.image_settings.file_format, r.image_settings.color_depth = "PNG", "8"
if os.environ.get("BORDER"):  # a part of the picture only: left, right, bottom, top
    r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = (float(v) for v in os.environ["BORDER"].split(","))
# The sharper pictures, where they have been fetched: models/<model>/4k or 2k beside the 1k ones the models came with.
n = 0
for i in bpy.data.images if os.environ.get("SHARP", "1") == "1" else []:
    path = bpy.path.abspath(i.filepath, library=i.library).replace("\\", "/"); m = re.match(r"(.*/models/[^/]+)/.*?([^/]+?)(?:_\dk)?\.\w+$", path)
    if m:
        for res in ("4k", "2k"):
            hit = [f for f in (os.listdir(f"{m[1]}/{res}") if os.path.isdir(f"{m[1]}/{res}") else []) if re.sub(r"_\dk\.\w+$", "", f) == m[2]]
            if hit: space = i.colorspace_settings.name; i.filepath = f"{m[1]}/{res}/{hit[0]}"; i.colorspace_settings.name = space; n += 1; break
print("SHARP", n, "pictures")
os.makedirs(out, exist_ok=True); im = bpy.data.images["screens"]
cine = [o for o in s.objects if o.name == "cine camera" or o.parent and o.parent.name == "cine camera"]
for reel, f in frames:
    path = f"{out}/{'r' if reel else ''}{f:04d}.{kind}"
    if os.path.exists(path): continue
    for o in cine: o.hide_render = 200 < f < 400  # it would stand right in front of the lens in the shot of the hanging set
    s.camera = s.objects[("standing" if f > 400 else "one take") + (" reel" if reel else "")] if not 200 < f < 400 else s.objects["hanging set"]; r.resolution_x, r.resolution_y = (1080, 1350) if 200 < f < 400 else (1080, 1920) if reel else (1920, 810); im.filepath = f"{HERE}/screens/{f:04d}.jpg"; im.reload(); s.frame_set(f); r.motion_blur_shutter = .5 if f > 200 else .28 + .32 * min(1, max(0, (f - 84) / 8)); r.filepath = path; t = time.time(); bpy.ops.render.render(write_still=True); print(f"RENDER {'r' if reel else ''}{f} {time.time() - t:.1f} s", flush=True)
