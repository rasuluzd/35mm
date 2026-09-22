import bpy, os, math, json
from mathutils import Vector
ROOT=r'C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm';SRC=os.path.join(ROOT,'assets','beyond-frame')
s=bpy.context.scene
# Open the city beyond the lift; layered masses recede instead of a flat facade.
o=s.objects['North building / left uninterrupted face'];o.location=(-21,27,18);o.scale=(.60,1.7,1.65)
o=s.objects['North building / right uninterrupted face'];o.location=(25,35,23);o.scale=(.62,1.4,2.1)
s.objects['North building / upper connecting mass'].hide_render=True
for o in s.objects:
 if o.name.startswith('North facade /'):o.hide_render=True
o=s.objects['Cantilever / seventy metre overhang'];o.location=(-.8,17.5,9.2);o.scale=(.68,.4,.24)
s.objects['Cantilever / shadow gap'].hide_render=True;s.objects['Cantilever / continuous slit light'].hide_render=True
fog=bpy.data.materials['BF / thin blue night atmosphere'];v=next(n for n in fog.node_tree.nodes if n.type=='PRINCIPLED_VOLUME');v.inputs['Density'].default_value=.0035
s.view_settings.exposure=.0
s.objects['Lift / enormous cool interior source'].data.energy=1800
s.objects['Lift / top soft bounce'].data.energy=900
s.objects['Moon / large overhead key'].data.energy=15000
s.objects['Court / soft frontal reflection'].data.energy=2200
s.objects['Architecture / far right rim'].data.energy=12000
s.objects['Architecture / outer left rim'].data.energy=17500
for name in ['BF / Practical / glacial blue','BF / Practical / cold white']:
 n=next(n for n in bpy.data.materials[name].node_tree.nodes if n.type=='BSDF_PRINCIPLED');n.inputs['Emission Strength'].default_value=2.7
floor=bpy.data.materials['BF / Wet petrol basalt'];nodes=floor.node_tree.nodes;links=floor.node_tree.links
tex=next(n for n in nodes if n.type=='TEX_NOISE');tex.inputs['Scale'].default_value=2.7;tex.inputs['Detail'].default_value=3
geo=nodes.new('ShaderNodeNewGeometry');links.new(geo.outputs['Position'],tex.inputs['Vector'])
bump=next(n for n in nodes if n.type=='BUMP');bump.inputs['Strength'].default_value=.26;bump.inputs['Distance'].default_value=.022
bsdf=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
r=nodes.new('ShaderNodeMapRange');r.inputs['From Min'].default_value=.1;r.inputs['From Max'].default_value=.9;r.inputs['To Min'].default_value=.09;r.inputs['To Max'].default_value=.3;links.new(tex.outputs['Fac'],r.inputs['Value']);links.new(r.outputs['Result'],bsdf.inputs['Roughness'])
concrete=bpy.data.materials['BF / Rain darkened monolithic concrete'];edges=bpy.data.materials['BF / Graphite steel'];ice=bpy.data.materials['BF / Practical / glacial blue'];soft=bpy.data.materials['BF / Practical / cold white']
def box(name,loc,dims,mat,bevel=.02):
 x,y,z=[d/2 for d in dims];verts=[(-x,-y,-z),(-x,-y,z),(-x,y,-z),(-x,y,z),(x,-y,-z),(x,-y,z),(x,y,-z),(x,y,z)];faces=[(0,4,6,2),(1,3,7,5),(0,1,5,4),(2,6,7,3),(0,2,3,1),(4,5,7,6)]
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.materials.append(mat);o=bpy.data.objects.new(name,me);s.collection.objects.link(o);o.location=loc
 if bevel:b=o.modifiers.new('Worn light catching edges','BEVEL');b.width=bevel;b.segments=2
 return o
for i in range(9):
 x=-34+i*3
 box('City / left external tower fins',(x,18.7,16),(.45,2.4,32),concrete,.06)
 for z in [3.5,10.5,17.5,24.5]:box('City / left inset work light',(x+.75,18.44,z),(1.05,.03,.025),ice,.005)
for z in [3,10,17,24,31]:box('City / left sky lobby',(-20,17.5,z),(28,4,.65),concrete,.04)
for z in [4,11,18,25,32,39]:
 box('City / right sky lobby',(25,27.5,z),(20,4,.75),concrete,.04)
 box('City / right blue reveal',(25,25.47,z-.38),(16,.03,.03),ice,.005)
for x in [13.8,17.8,21.8,25.8,29.8,33.8]:box('City / right external fin',(x,26,22),(.5,2,44),concrete,.04)
# Main portal now has a complete external industrial silhouette and service details.
for x in [-1.9,7.9]:
 box('Lift / outer corner steel',(x,9.51,4.04),(.10,.16,8.05),edges)
for y in [11.3,12.1,12.9,13.7,14.5]:box('Lift / roof corrugation',(3,y,8.83),(10,.07,.08),edges)
for x in [-1.45,-.95,-.45]:box('Lift / side intake slot',(x,9.515,1.2),(.07,.03,.75),edges,.01)
for x in [-2.2,8.2]:
 box('Lift / protective bollard',(x,8.8,.7),(.17,.17,1.4),edges)
 box('Lift / reflective marker',(x,8.705,1.03),(.1,.015,.055),soft,.003)
for x in [-5.2,11]:
 box('Court / service lighting trench',(x,5,.008),(.13,21,.014),edges,.008)
 box('Court / inset pool of light',(x,5,.018),(.024,20,.012),ice,.003)
for y in [-6,-2,2,6]:
 for x in [-.8,0,.8]:box('Court / loading bay marking',(x,y,.009),(.29,1.1,.008),concrete,0)
# Refined framing: start contained, travel towards the performer, then cross old left border.
cam=s.camera;cam.data.lens=42
for f in range(1,145):
 p=(f-1)/143;e=p*p*(3-2*p);cam.location=(12-5.8*e,-25+7*e,5.2-.9*e);target=Vector((-.2+2.7*e,9-2*e,3.6-1.3*e));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.keyframe_insert('location',frame=f);cam.keyframe_insert('rotation_euler',frame=f)
s.render.resolution_y=810;s.render.resolution_percentage=60;s.eevee.taa_render_samples=24
s.frame_set(72);s.render.filepath=os.path.join(SRC,'preview-refined-')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SRC,'35mm-beyond-frame.blend'))
print('Refined scene',len(s.objects))
