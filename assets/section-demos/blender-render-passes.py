import bpy,os,json
s=bpy.context.scene
out=r'C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm\public\media\section-demos'
for m in bpy.data.materials:
 if m.name.startswith('35mm /') and m.use_nodes:
  for n in m.node_tree.nodes:
   if n.type=='BUMP':n.inputs['Strength'].default_value=.035;n.inputs['Distance'].default_value=.025
   if n.type=='TEX_NOISE':n.inputs['Scale'].default_value=55
   if n.type=='PRINCIPLED_VOLUME':n.inputs['Density'].default_value=.0035
s.view_settings.exposure=-.35
s.render.resolution_percentage=100
for o in s.objects:
 if o.type=='LIGHT' and not o.get('35mm_exposure_refined',False):
  o.data.energy*=.55
  o['35mm_exposure_refined']=True
foreground_names=['Left concrete pier 00','Right concrete pier 00','Lintel 00','Inset ceiling beam 00','Vertical recess 00','Vertical recess 00.001']
fore=[o for o in s.objects if o.name.startswith('Foreground structural') or o.name.startswith('Foreground overhead') or o.name in foreground_names]
glow=[o for o in s.objects if o.type=='MESH' and o.data.materials and o.data.materials[0].name in ['35mm / ice-blue strip source','35mm / cold white overhead source']]
env=[o for o in s.objects if o.type=='MESH' and o not in fore and o not in glow]
for o in env+fore+glow:o.hide_render=False
s.render.film_transparent=False
s.render.filepath=os.path.join(out,'blender-final.png');bpy.ops.render.render(write_still=True)
for o in fore+glow:o.hide_render=True
s.render.filepath=os.path.join(out,'blender-environment.png');bpy.ops.render.render(write_still=True)
for o in env:o.hide_render=True
for o in fore:o.hide_render=False
s.render.film_transparent=True
s.render.filepath=os.path.join(out,'blender-foreground.png');bpy.ops.render.render(write_still=True)
for o in fore:o.hide_render=True
for o in glow:o.hide_render=False
s.render.filepath=os.path.join(out,'blender-light.png');bpy.ops.render.render(write_still=True)
for o in env+fore+glow:o.hide_render=False
s.render.film_transparent=False
s.render.filepath=os.path.join(out,'blender-final.png')
for o in env:o['35mm_render_group']='environment'
for o in fore:o['35mm_render_group']='foreground'
for o in glow:o['35mm_render_group']='practical sources'
path=r'C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm\assets\section-demos\35mm-threshold-study.blend'
bpy.ops.wm.save_as_mainfile(filepath=path,copy=True)
print(json.dumps({'passes':['blender-environment.png','blender-foreground.png','blender-light.png','blender-final.png'],'size':[s.render.resolution_x,s.render.resolution_y],'blend':path}))
