import bpy, math, os, json, random, time
from mathutils import Vector
ROOT=r'C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm'
OUT=os.path.join(ROOT,'public','media','beyond-frame')
SRC=os.path.join(ROOT,'assets','beyond-frame')
os.makedirs(OUT,exist_ok=True);os.makedirs(SRC,exist_ok=True)
old_scene=bpy.context.scene.name
s=bpy.data.scenes.new('35mm / Beyond the Frame / Night freight')
bpy.context.window.scene=s
try:s.render.engine='BLENDER_EEVEE'
except TypeError:pass
s.render.resolution_x=1440;s.render.resolution_y=686;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
s.render.fps=24;s.frame_start=1;s.frame_end=144
s.eevee.taa_render_samples=32;s.eevee.use_raytracing=True
s.eevee.volumetric_samples=32
s.world=bpy.data.worlds.new('BF / Petrol night');s.world.use_nodes=True
bg=next(n for n in s.world.node_tree.nodes if n.type=='BACKGROUND')
bg.inputs['Color'].default_value=(.012,.028,.048,1);bg.inputs['Strength'].default_value=.24
s.view_settings.exposure=.7
s.render.film_transparent=False

def material(name,color,metal=0,rough=.4,noise=0):
 m=bpy.data.materials.new('BF / '+name);m.use_nodes=True
 n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 n.inputs['Base Color'].default_value=(*color,1);n.inputs['Metallic'].default_value=metal;n.inputs['Roughness'].default_value=rough
 if noise:
  t=m.node_tree.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=9;t.inputs['Detail'].default_value=4;t.inputs['Roughness'].default_value=.7
  b=m.node_tree.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=noise;b.inputs['Distance'].default_value=.055
  m.node_tree.links.new(t.outputs['Fac'],b.inputs['Height']);m.node_tree.links.new(b.outputs['Normal'],n.inputs['Normal'])
 return m
concrete=material('Rain darkened monolithic concrete',(.07,.10,.115),.18,.37,.21)
edges=material('Graphite steel',(.026,.041,.052),.86,.29,.10)
floor=material('Wet petrol basalt',(.025,.042,.055),.7,.155,.065)
rubber=material('Character / midnight wool',(.008,.014,.021),.05,.66,.12)
skin=material('Character / obscured face',(.075,.063,.058),0,.55)

def glow(name,color,strength):
 m=material(name,color,.15,.3);n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 n.inputs['Emission Color'].default_value=(*color,1);n.inputs['Emission Strength'].default_value=strength
 return m
ice=glow('Practical / glacial blue',(.16,.48,.78),5)
soft=glow('Practical / cold white',(.6,.82,1),4)
amber=glow('Practical / restrained amber',(.7,.32,.12),2)

def meshobj(name,verts,faces,mat):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
 ob=bpy.data.objects.new(name,me);s.collection.objects.link(ob)
 if mat:me.materials.append(mat)
 return ob
def box(name,loc,dims,mat,bevel=0):
 x,y,z=[d/2 for d in dims]
 ob=meshobj(name,[(-x,-y,-z),(-x,-y,z),(-x,y,-z),(-x,y,z),(x,-y,-z),(x,-y,z),(x,y,-z),(x,y,z)],[(0,4,6,2),(1,3,7,5),(0,1,5,4),(2,6,7,3),(0,2,3,1),(4,5,7,6)],mat)
 ob.location=loc
 if bevel:
  b=ob.modifiers.new('Light catching worn edge','BEVEL');b.width=bevel;b.segments=2
 return ob
def ellipsoid(name,loc,scale,mat,parent=None):
 verts=[];faces=[];u=24;v=16
 for j in range(v+1):
  t=math.pi*j/v
  for i in range(u):
   p=2*math.pi*i/u;verts.append((scale[0]*math.sin(t)*math.cos(p),scale[1]*math.sin(t)*math.sin(p),scale[2]*math.cos(t)))
 for j in range(v):
  for i in range(u):a=j*u+i;b=j*u+(i+1)%u;faces.append((a,b,b+u,a+u))
 ob=meshobj(name,verts,faces,mat);ob.location=loc;ob.parent=parent
 for poly in ob.data.polygons:poly.use_smooth=True
 return ob
def area(name,loc,target,power,color,size=5,shape=None):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.color=color;d.size=size
 o=bpy.data.objects.new(name,d);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();return o

# An enormous open freight court, articulated by a cantilever, not a tunnel.
box('Water / expansive rain polished ground',(0,22,-.14),(160,180,.28),floor,.025)
box('Freight lift / left solid cheek',(-.7,11.8,4.1),(2.5,4.5,8.2),concrete,.05)
box('Freight lift / right solid cheek',(6.7,11.8,4.1),(2.5,4.5,8.2),concrete,.05)
box('Freight lift / heavy suspended lintel',(3,11.8,8.05),(9.9,4.5,1.4),concrete,.05)
box('Freight lift / inset rear wall',(3,15.1,3.4),(4.95,.25,6.8),edges,.015)
box('Freight lift / interior floor',(3,12.4,.035),(5.05,6.3,.07),edges)
box('Freight lift / interior ceiling',(3,12.4,6.83),(5,6.3,.15),edges)
for x in [.44,5.56]:
 box('Freight lift / luminous vertical jamb',(x,10.5,3.43),(.045,.075,6.68),ice,.005)
 box('Freight lift / polished reveals',(x-.06,11.6,3.42),(.14,2.7,6.7),edges,.015)
box('Freight lift / luminous upper jamb',(3,10.5,6.78),(5.14,.07,.045),soft)
for k in range(17):
 box('Freight lift / corrugated back panel %02d'%k,(.64+k*.293,14.87,3.32),(.045,.07,6.4),concrete,.012)
for y in [12,13.8]:box('Freight lift / ceiling panel',(3,y,6.70),(3.8,.75,.025),soft)
area('Lift / enormous cool interior source',(3,14.25,5.8),(1,3,0),6500,(.16,.44,1),4)
area('Lift / top soft bounce',(3,11.6,6.55),(2,8,0),2200,(.24,.63,1),3.8)

# Outer face and an immense cantilever recede past the original picture edges.
box('North building / left uninterrupted face',(-17,15.5,11),(28,9,22),concrete,.08)
box('North building / right uninterrupted face',(23.5,15.5,11),(30,9,22),concrete,.08)
box('North building / upper connecting mass',(3.1,15.5,16.4),(12,9,13),concrete,.08)
box('Cantilever / seventy metre overhang',(-1.5,5,18.8),(76,24,3.5),concrete,.075)
box('Cantilever / shadow gap',(-1.5,-5.95,17.02),(74,.24,.22),edges)
box('Cantilever / continuous slit light',(-1.5,-5.91,16.9),(68,.03,.032),ice)
for x in [-28,-20,-12,14,22,30]:
 box('North facade / panel joint',(x,10.965,10),(.022,.08,19),edges)
for z in [4.2,8.4,12.6,16.8]:
 box('North facade / horizontal joint',(-16,10.968,z),(28,.04,.025),edges)
 box('North facade / horizontal joint',(24,10.968,z),(30,.04,.025),edges)

# Massive distant fins make the exterior read as a world with a horizon.
random.seed(35)
for i,x in enumerate([-46,-36,-25,28,39,50]):
 h=random.uniform(26,43);y=random.uniform(28,42)
 box('Distant industrial tower %02d'%i,(x,y,h/2),(6,8,h),concrete,.06)
 for z in range(5,int(h)-3,7):
  box('Distant tower / maintenance slit',(x,y-4.04,z),(3.8,.06,.07),ice)
for side in [-1,1]:
 for i in range(8):
  y=-8+i*7;x=side*(17+i*.55)
  box('Rain court / low bollard',(x,y,.42),(.32,.32,.84),edges,.02)
  box('Rain court / slit marker',(x,y-.172,.6),(.17,.02,.06),soft)
 for i in range(6):
  box('Rain court / flush drainage',(side*8,-12+i*5,.008),(.035,4.2,.011),edges)
# Human scaled freight typography formed as true scene type, restrained scale.
def scene_text(text,loc,size):
 c=bpy.data.curves.new('Freight identification','FONT');c.body=text;c.size=size;c.extrude=.001
 o=bpy.data.objects.new('Freight identification / '+text,c);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(math.pi/2,0,0);c.materials.append(soft)
scene_text('03',(7.28,9.48,1.65),.75)
scene_text('F R E I G H T',(.68,9.48,7.23),.14)
area('Moon / large overhead key',(-12,-1,21),(0,7,0),18000,(.22,.39,.62),22)
area('Court / soft frontal reflection',(-9,-12,9),(4,6,1),4300,(.16,.3,.47),15)
area('Architecture / far right rim',(31,3,20),(12,13,5),9500,(.24,.55,.82),17)
area('Architecture / outer left rim',(-36,1,11),(-14,12,8),13500,(.1,.3,.62),14)

# Atmospheric depth is actual participating media, not a screen overlay.
fog=bpy.data.materials.new('BF / thin blue night atmosphere');fog.use_nodes=True
nodes=fog.node_tree.nodes;nodes.clear();out=nodes.new('ShaderNodeOutputMaterial');vol=nodes.new('ShaderNodeVolumePrincipled')
vol.inputs['Density'].default_value=.009;vol.inputs['Color'].default_value=(.27,.4,.57,1);vol.inputs['Anisotropy'].default_value=.38
fog.node_tree.links.new(vol.outputs['Volume'],out.inputs['Volume'])
box('Atmosphere / open freight court',(0,27,18),(130,135,38),fog)

# A rigged distant performer: coat, head, arms and stepping legs.
actor=bpy.data.objects.new('Performer / walking root',None);s.collection.objects.link(actor)
def pivot(name,loc,parent):
 o=bpy.data.objects.new(name,None);s.collection.objects.link(o);o.parent=parent;o.location=loc;return o
torso=pivot('Performer / torso',(0,0,.91),actor)
rings=[(.0,.28,.17),(.22,.255,.16),(.58,.265,.145),(.71,.245,.145),(.75,.18,.125)]
verts=[];faces=[];N=32
for z,rx,ry in rings:
 for i in range(N):
  a=i*2*math.pi/N;verts.append((rx*math.cos(a),ry*math.sin(a),z))
for j in range(len(rings)-1):
 for i in range(N):a=j*N+i;b=j*N+(i+1)%N;faces.append((a,b,b+N,a+N))
faces.append(tuple(range(N-1,-1,-1)));faces.append(tuple((len(rings)-1)*N+i for i in range(N)))
coat=meshobj('Performer / tailored wool coat',verts,faces,rubber);coat.parent=torso
for p in coat.data.polygons:p.use_smooth=True
ellipsoid('Performer / neck',(0,0,1.70),(.075,.075,.10),rubber,actor)
ellipsoid('Performer / head',(0,-.015,1.84),(.115,.10,.15),skin,actor)
ellipsoid('Performer / cropped dark hair',(0,.001,1.9),(.119,.104,.105),rubber,actor)
for sign,label in [(-1,'L'),(1,'R')]:
 hip=pivot('Performer / hip '+label,(sign*.125,0,.98),actor)
 ellipsoid('Performer / trouser '+label,(0,0,-.245),(.108,.115,.31),rubber,hip)
 knee=pivot('Performer / knee '+label,(0,0,-.48),hip)
 ellipsoid('Performer / shin '+label,(0,0,-.22),(.077,.082,.27),rubber,knee)
 ellipsoid('Performer / boot '+label,(0,-.075,-.43),(.085,.17,.07),rubber,knee)
 shoulder=pivot('Performer / shoulder '+label,(sign*.255,0,1.56),actor)
 ellipsoid('Performer / coat sleeve '+label,(sign*.012,0,-.22),(.095,.09,.29),rubber,shoulder)
 ellipsoid('Performer / hand '+label,(sign*.017,-.01,-.485),(.045,.055,.07),skin,shoulder)
 for f in range(1,145):
  p=(f-1)/143;stride=math.sin(p*math.pi*9+sign*math.pi/2)
  hip.rotation_euler.x=.43*stride;hip.keyframe_insert('rotation_euler',frame=f)
  knee.rotation_euler.x=max(0,-stride)*.65;knee.keyframe_insert('rotation_euler',frame=f)
  shoulder.rotation_euler.x=-.25*stride;shoulder.keyframe_insert('rotation_euler',frame=f)
for f in range(1,145):
 p=(f-1)/143;actor.location=(3-p*3.8,12.2-p*10.8,.016+abs(math.sin(p*math.pi*9))*.024)
 actor.rotation_euler.z=-.34+.1*p;actor.keyframe_insert('location',frame=f);actor.keyframe_insert('rotation_euler',frame=f)

camdata=bpy.data.cameras.new('Beyond the Frame / cinema 35');cam=bpy.data.objects.new('Beyond the Frame / travelling camera',camdata);s.collection.objects.link(cam);s.camera=cam
camdata.lens=35;camdata.sensor_width=36
for f in range(1,145):
 p=(f-1)/143;e=p*p*(3-2*p)
 cam.location=(12-5.8*e,-25+7*e,5.2-.9*e);target=Vector((0+1.1*e,9-2*e,3.9-.8*e))
 cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.keyframe_insert('location',frame=f);cam.keyframe_insert('rotation_euler',frame=f)
s.frame_set(72)
s.render.filepath=os.path.join(SRC,'preview-mid.png')
# Camera viewport keeps the MCP review meaningful.
for screen in bpy.data.screens:
 for a in screen.areas:
  if a.type=='VIEW_3D':a.spaces.active.region_3d.view_perspective='CAMERA'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SRC,'35mm-beyond-frame.blend'))
json.dump({'title':'Utenfor rammen / Night freight','kind':'Original procedural CGI film, not filmed talent or client work','created_in':'Blender via MCP 127.0.0.1:9876','previous_scene_preserved':old_scene,'scene':s.name,'objects':len(s.objects),'frames':144,'fps':24,'resolution':[1440,686],'creative_prompt':'A performer exits a blue-lit freight lift into an impossibly expansive night environment. Wet surfaces, restrained atmosphere, tracked reflections, and convincing scale sell the illusion. The CGI has a clear production purpose: extend a location and create a world around filmed talent.','performer':'Procedural rigged coated silhouette with animated limbs; no live-action plate was supplied.'},open(os.path.join(SRC,'provenance.json'),'w'),indent=2)
print(json.dumps({'scene':s.name,'objects':len(s.objects),'blend':os.path.join(SRC,'35mm-beyond-frame.blend')}))
