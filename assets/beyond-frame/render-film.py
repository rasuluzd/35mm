"""Render the MCP-authored scene without disturbing the interactive Blender window."""
import bpy, os, json, time
ROOT=r'C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm'
SRC=os.path.join(ROOT,'assets','beyond-frame');frames=os.path.join(SRC,'frames');os.makedirs(frames,exist_ok=True)
s=bpy.data.scenes['35mm / Beyond the Frame / Night freight'];bpy.context.window.scene=s
s.render.resolution_x=1440;s.render.resolution_y=810;s.render.resolution_percentage=100
s.eevee.taa_render_samples=64;s.eevee.volumetric_samples=64
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.image_settings.compression=25
s.render.filepath=os.path.join(frames,'f');s.render.fps=24;s.frame_start=1;s.frame_end=144
s.render.use_stamp_note=True;s.render.stamp_note_text='35mm / Beyond the Frame. Original CGI scene authored in Blender via MCP. Procedurally rigged performer; no live-action plate. Source: assets/beyond-frame.';s.render.use_stamp=False
started=time.time();bpy.ops.render.render(animation=True)
json.dump({'complete':True,'frames':144,'fps':24,'duration':6,'resolution':[1440,810],'render_seconds':round(time.time()-started,2)},open(os.path.join(SRC,'render-result.json'),'w'),indent=2)
