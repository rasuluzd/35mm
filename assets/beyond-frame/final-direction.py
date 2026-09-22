import bpy, math, os
from mathutils import Vector
ROOT=r'C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm';SRC=os.path.join(ROOT,'assets','beyond-frame');s=bpy.context.scene
# Set the lens at human height and let the immense architecture tower over it.
cam=s.camera
for f in range(1,145):
 p=(f-1)/143;e=p*p*(3-2*p);cam.location=(12-5.8*e,-25+7*e,1.75+.05*e);target=Vector((-.2+2.7*e,9-2*e,3.4-1.1*e));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.keyframe_insert('location',frame=f);cam.keyframe_insert('rotation_euler',frame=f)
s.objects['North building / left uninterrupted face'].location.x-=7;s.objects['North building / left uninterrupted face'].location.y+=17
for o in s.objects:
 if o.name.startswith('City / left'):
  o.location.x-=7;o.location.y+=17
 if o.name.startswith('Court / loading bay marking'):o.hide_render=True
# Long coat and a face held entirely in silhouette, not an untextured mannequin.
skin=bpy.data.materials['BF / Character / obscured face'];n=next(n for n in skin.node_tree.nodes if n.type=='BSDF_PRINCIPLED');n.inputs['Base Color'].default_value=(.012,.015,.019,1)
coat=s.objects['Performer / tailored wool coat']
for v in coat.data.vertices:
 if v.co.z<.01:v.co.z=-.26
 elif v.co.z<.25:v.co.z=.06
s.objects['Court / soft frontal reflection'].data.energy=350
s.objects['Moon / large overhead key'].data.energy=6500
s.objects['Architecture / far right rim'].data.energy=4500
s.objects['Architecture / outer left rim'].data.energy=7500
s.objects['Lift / enormous cool interior source'].data.energy=1000
s.objects['Lift / top soft bounce'].data.energy=400
# Light exits the physical location and catches the performer and rain.
d=bpy.data.lights.new('Lift / diagonal volumetric shaft','SPOT');d.energy=5500;d.color=(.16,.49,.82);d.spot_size=.58;d.spot_blend=.6;d.shadow_soft_size=.7
o=bpy.data.objects.new('Lift / diagonal volumetric shaft',d);s.collection.objects.link(o);o.location=(4.5,13.8,6.2);o.rotation_euler=(Vector((-4,-12,0))-o.location).to_track_quat('-Z','Y').to_euler()
for screen in bpy.data.screens:
 for a in screen.areas:
  if a.type=='VIEW_3D':a.spaces.active.region_3d.view_perspective='CAMERA';a.spaces.active.overlay.show_overlays=False
s.render.resolution_percentage=70;s.eevee.taa_render_samples=32;s.render.filepath=os.path.join(SRC,'preview-final-');s.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SRC,'35mm-beyond-frame.blend'))
print('Final camera and environment direction set.')
