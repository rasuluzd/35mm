"""A genuine Blender composite for the internal Sjikt study.
The supplied Pauserommet plate remains unmodified on disk. The CGI is original.
"""
from pathlib import Path
import bpy, sys
source=Path(__file__).with_name('render-mobile-studies.py')
sys.argv=['blender','--','composite']
scope={'__file__':str(source),'__name__':'study_helpers'}
exec(compile(source.read_text(encoding='utf8'),str(source),'exec'),scope)
s,parts,plane,key,rim,fill,cam=scope['setup']('SJIKT / original lamp in a film plate',(.18,.20,.16))
s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=True
s.render.resolution_x=1440;s.render.resolution_y=608;s.render.resolution_percentage=100
s.render.film_transparent=True;plane.is_shadow_catcher=True
cam.location=(0,-6.5,5.8);scope['aim'](cam,(0,0,.95));cam.data.ortho_scale=14.5;cam.data.shift_x=-.20;cam.data.shift_y=.00
key.data.energy=110;key.data.color=(.6,.71,.8);rim.data.energy=50;rim.data.color=(.7,.85,.85);fill.data.energy=25
bulb=bpy.data.materials.get('Warm opal core');bulb.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=3
scope['light']('Warm pool beneath the shade',(0,0,1.12),(1,.54,.24),28,.40,target=(0,0,0))
plate=scope['ROOT']/'public/media/bildefelt/new-cut/pauserommet-overhead.webp'
group=bpy.data.node_groups.new('35mm / authored CGI over Pauserommet','CompositorNodeTree')
group.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
nodes=group.nodes;links=group.links
render=nodes.new('CompositorNodeRLayers');render.location=(-400,80)
image=nodes.new('CompositorNodeImage');image.image=bpy.data.images.load(str(plate));image.location=(-400,-140)
over=nodes.new('CompositorNodeAlphaOver');over.location=(-100,40);over.inputs['Factor'].default_value=1
links.new(image.outputs['Image'],over.inputs['Background']);links.new(render.outputs['Image'],over.inputs['Foreground'])
output=nodes.new('NodeGroupOutput');output.location=(160,40);links.new(over.outputs[0],output.inputs['Image'])
s.compositing_node_group=group
s['provenance']='Original Blender lamp and shadow-catching scene composited over supplied Pauserommet still. Internal 35mm study, not VFX delivered in the source film.'
s['plate_source']=str(plate)
bpy.ops.file.pack_all()
scope['save']('sjikt-composite');scope['render']('sjikt-composite')
