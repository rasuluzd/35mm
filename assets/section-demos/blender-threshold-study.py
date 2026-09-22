import bpy, math, os, json
from mathutils import Vector
base=r'C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm'
out=os.path.join(base,'public','media','section-demos');os.makedirs(out,exist_ok=True)
source=os.path.join(base,'assets','section-demos');os.makedirs(source,exist_ok=True)
previous_scene=bpy.context.scene.name
s=bpy.data.scenes.new('35mm - Threshold production study')
bpy.context.window.scene=s
s.render.engine='BLENDER_EEVEE'
s.render.resolution_x=1600;s.render.resolution_y=1000;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.render.film_transparent=False
if hasattr(s,'eevee'):
 if hasattr(s.eevee,'taa_render_samples'):s.eevee.taa_render_samples=64
 if hasattr(s.eevee,'use_raytracing'):s.eevee.use_raytracing=True
s.world=bpy.data.worlds.new('35mm midnight world');s.world.use_nodes=True
world=next(n for n in s.world.node_tree.nodes if n.type=='BACKGROUND')
world.inputs['Color'].default_value=(0.009,0.021,0.034,1);world.inputs['Strength'].default_value=.35
s.view_settings.exposure=.4
env=[];fore=[];glow=[];lights=[]
def material(name,color,metal=0,rough=.4,noise=0):
 m=bpy.data.materials.new(name);m.use_nodes=True
 n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 n.inputs['Base Color'].default_value=(*color,1);n.inputs['Metallic'].default_value=metal;n.inputs['Roughness'].default_value=rough
 if noise:
  tex=m.node_tree.nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=22;tex.inputs['Detail'].default_value=3
  bump=m.node_tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=noise;bump.inputs['Distance'].default_value=.12
  m.node_tree.links.new(tex.outputs['Factor'],bump.inputs['Height']);m.node_tree.links.new(bump.outputs['Normal'],n.inputs['Normal'])
 return m
concrete=material('35mm / charcoal cast concrete',(.045,.065,.078),.1,.43,.28)
metal=material('35mm / brushed blue-black steel',(.016,.033,.046),.82,.26,.10)
ground=material('35mm / rain polished basalt',(.018,.032,.041),.63,.2,.16)
silver=material('35mm / silver door skin',(.24,.31,.34),.8,.31,.06)
def emissive(name,color,strength):
 m=material(name,color,.1,.3)
 n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 n.inputs['Emission Color'].default_value=(*color,1);n.inputs['Emission Strength'].default_value=strength
 return m
blue=emissive('35mm / ice-blue strip source',(.09,.47,.80),10)
white=emissive('35mm / cold white overhead source',(.64,.83,1),8)
def box(name,loc,scale,mat,group=env,bevel=.05):
 x,y,z=[v/2 for v in scale]
 verts=[(-x,-y,-z),(-x,-y,z),(-x,y,-z),(-x,y,z),(x,-y,-z),(x,-y,z),(x,y,-z),(x,y,z)]
 faces=[(0,4,6,2),(1,3,7,5),(0,1,5,4),(2,6,7,3),(0,2,3,1),(4,5,7,6)]
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
 o=bpy.data.objects.new(name,mesh);s.collection.objects.link(o);o.location=loc;o.data.materials.append(mat)
 if bevel:
  mod=o.modifiers.new('Machined edge radius','BEVEL');mod.width=bevel;mod.segments=3
 group.append(o);return o
def area(name,loc,target,power,color,size=4):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.color=color;d.shape='DISK';d.size=size
 o=bpy.data.objects.new(name,d);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();lights.append(o);return o
box('Wet approach / ground',(0,16,-.2),(24,80,.4),ground)
# Strong portal rhythm, with recessed horizontal maintenance bands.
for i,y in enumerate([-1,7,15,23,31,39,47]):
 width=13
 box('Left concrete pier %02d'%i,(-width/2,y,3.9),(1.1,1.7,7.8),concrete)
 box('Right concrete pier %02d'%i,(width/2,y,3.9),(1.1,1.7,7.8),concrete)
 box('Lintel %02d'%i,(0,y,7.75),(14,1.8,.65),concrete)
 box('Inset ceiling beam %02d'%i,(0,y+.8,7.38),(12,.32,.38),metal)
 for x in [-5.89,5.89]:
  box('Vertical recess %02d'%i,(x,y+.4,3.3),(.13,.25,6.4),metal)
  box('Cold vertical accent %02d'%i,(x,y+.17,3.3),(.055,.10,6.1),blue,glow,.015)
 area('Bay softbox %02d'%i,(0,y+2,7.2),(0,y+2,0),1350,(.27,.59,1),6)
 box('Ceiling practical %02d'%i,(0,y+2,7.52),(5.8,.3,.055),white,glow,.012)
# Walls between piers, integrated ribs and cable-height service lines.
for side in [-1,1]:
 box('Side wall',(side*7.15,24,3.9),(.7,58,8),concrete)
 box('Low continuous rail',(side*6.35,23,.48),(.14,58,.15),metal)
 for z in [1.25,5.65]:
  box('Blue continuous wall wash',(side*6.72,24,z),(.1,57,.035),blue,glow,.009)
 for y in range(0,48,2):
  box('Wall cladding seam',(side*6.76,y,3.8),(.035,.04,7.3),metal,env,.003)
# distant freight doorway and split glowing threshold
box('End wall left',(-5,51,4.2),(7,1,8.4),concrete)
box('End wall right',(5,51,4.2),(7,1,8.4),concrete)
box('Freight header',(0,51,7),(5.6,1,2.8),concrete)
for x in [-1.5,1.5]:
 box('Freight lift leaf',(x,51.2,2.8),(2.96,.45,5.6),silver,env,.025)
 for z in [.5,1,1.5,2,2.5,3,3.5,4,4.5,5]:
  box('Shutter fold',(x,50.95,z),(2.88,.04,.025),metal,env,.005)
box('Door light seam',(0,50.88,2.8),(.065,.09,5.5),white,glow,.01)
area('White at vanishing point',(0,49,4),(0,25,2),3800,(.52,.78,1),5)
# shallow industrial drainage, catches across wet foreground
for side in [-1,1]:
 box('Drain channel',(side*4.5,20,.012),(.24,67,.024),metal)
 for y in range(-10,50):
  box('Drain slot',(side*4.5,y,.036),(.3,.042,.018),silver,env,.002)
# foreground framing clearly separate for compositing
for x in [-8,8]:
 box('Foreground structural upright',(x,-6.5,4),(1.7,2.6,8),metal,fore,.11)
 box('Foreground blue inner rim',(x+(.88 if x<0 else -.88),-6.8,4),(.085,.15,7.9),blue,glow,.016)
box('Foreground overhead gantry',(0,-6.5,8.1),(17,2.6,.8),metal,fore,.09)
area('Blue foreground spill',(-7,-7,5),(0,1,1),2300,(.1,.45,1),5)
area('Cool entrance bounce',(7,-10,6),(0,10,2),3200,(.35,.61,1),7)
# Atmospheric volume physically scatters the practical lighting.
fog=bpy.data.materials.new('35mm / fine night atmosphere');fog.use_nodes=True
fog.node_tree.nodes.clear();vo=fog.node_tree.nodes.new('ShaderNodeVolumePrincipled');vo.inputs['Density'].default_value=.009;vo.inputs['Color'].default_value=(.42,.59,.72,1);vo.inputs['Anisotropy'].default_value=.2
output=fog.node_tree.nodes.new('ShaderNodeOutputMaterial');fog.node_tree.links.new(vo.outputs['Volume'],output.inputs['Volume'])
fogobj=box('Night atmosphere',(0,25,4),(17,75,9),fog,env,0)
camd=bpy.data.cameras.new('35mm 28mm production camera');cam=bpy.data.objects.new('35mm camera',camd);s.collection.objects.link(cam)
cam.location=(2.7,-15,2.4);cam.rotation_euler=(Vector((-.35,30,3.7))-cam.location).to_track_quat('-Z','Y').to_euler();camd.lens=25;s.camera=cam
# A deliberately bare architectural study, no implied client production.
s['35mm_provenance']='Original authored Blender CGI architectural production study; concept demo, not client work.'
s['previous_scene']=previous_scene
s['passes']='environment / foreground geometry / practical source lights / combined beauty'
s.render.filepath=os.path.join(out,'blender-final.png')
for a in bpy.context.screen.areas:
 if a.type=='VIEW_3D':
  a.spaces.active.region_3d.view_perspective='CAMERA'
print(json.dumps({'scene':s.name,'objects':len(s.objects),'output':out,'previous_scene_preserved':previous_scene}))
