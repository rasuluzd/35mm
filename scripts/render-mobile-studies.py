"""35mm internal product-light study. Original geometry, not a client delivery.
Run with Blender 5.2: blender -b --factory-startup -t 8 -P this_file.
Editable scenes + authored animation are saved before each render.
"""
import bpy, math, os, sys
from mathutils import Vector
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/media/mobile-directions'
SRC = ROOT / 'assets/mobile-directions'
OUT.mkdir(parents=True, exist_ok=True)
SRC.mkdir(parents=True, exist_ok=True)
MODE = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'all'

def mat(name, color, metallic=0, rough=.4, emission=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF'); p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Metallic'].default_value=metallic; p.inputs['Roughness'].default_value=rough
    p.inputs['Emission Color'].default_value=(*color,1); p.inputs['Emission Strength'].default_value=emission
    return m

def cylinder(name, radius, depth, z, material, vertices=96):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=(0,0,z))
    o=bpy.context.object; o.name=name; o.data.materials.append(material)
    bevel=o.modifiers.new('Manufactured edge','BEVEL'); bevel.width=.035; bevel.segments=3
    o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    for p in o.data.polygons:p.use_smooth=True
    return o

def aim(o, point):o.rotation_euler=(Vector(point)-o.location).to_track_quat('-Z','Y').to_euler()

def light(name, position, color, energy, size, target=(0,0,1.1)):
    d=bpy.data.lights.new(name,'AREA'); d.energy=energy; d.color=color; d.shape='DISK'; d.size=size
    o=bpy.data.objects.new(name,d); bpy.context.collection.objects.link(o); o.location=position; aim(o,target)
    return o

def setup(name, floor_color=(.59,.35,.47), clay=False):
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
    s=bpy.context.scene; s.name=name; s.render.engine='BLENDER_EEVEE'
    s.render.resolution_x=720; s.render.resolution_y=900; s.render.resolution_percentage=100
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.render.film_transparent=False; s.render.fps=24
    s.world.color=(.16,.16,.16); s.view_settings.view_transform='AgX'
    s.render.image_settings.color_depth='8'
    s.eevee.taa_render_samples=48
    shell=mat('Satin porcelain / warm blush',(.73,.37,.46) if not clay else (.52,.62,.59),.15,.27)
    metal=mat('Brushed champagne metal',(.6,.42,.23) if not clay else (.52,.62,.59),.7 if not clay else 0,.3)
    shade=mat('Pleated opal glass',(.92,.74,.69) if not clay else (.52,.62,.59),.05,.25)
    bulb=mat('Warm opal core', (1,.48,.18),0,.27,2 if not clay else 0)
    base=cylinder('01 Ceramic base',.53,.19,.11,shell)
    foot=cylinder('02 Lower brass lip',.47,.045,.026,metal)
    stem=cylinder('03 Lamp stem',.115,1.06,.72,metal)
    collar=cylinder('04 Collar',.2,.10,1.10,shell)
    # A continuous folded bell surface: pleats are real vertices, not a texture.
    verts=[]; faces=[]; n=256; rings=26
    for j in range(rings):
        t=j/(rings-1); z=1.03+t*.98
        radius=.82-.48*t+.03*math.sin(t*math.pi)
        for i in range(n):
            a=2*math.pi*i/n; r=radius+.034*math.cos(a*32)*(1-.22*t)
            verts.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(rings-1):
        for i in range(n):
            k=j*n+i; q=j*n+(i+1)%n; faces.append((k,q,q+n,k+n))
    me=bpy.data.meshes.new('Folded shade mesh'); me.from_pydata(verts,[],faces); me.update()
    sh=bpy.data.objects.new('05 Pleated shade / 32 folds',me); bpy.context.collection.objects.link(sh); sh.data.materials.append(shade)
    solid=sh.modifiers.new('Glass wall 12 mm','SOLIDIFY'); solid.thickness=.012
    bevel=sh.modifiers.new('Soft fold edges','BEVEL'); bevel.width=.008; bevel.segments=2
    for p in me.polygons:p.use_smooth=True
    core=cylinder('06 Luminous core',.25,.58,1.38,bulb)
    top=cylinder('07 Top cap',.355,.045,2.035,metal)
    switch=cylinder('08 Touch switch',.09,.028,2.074,shell)
    # Small product identification, distinct from the real 35mm logo.
    bpy.ops.object.text_add(location=(-.18,-.525,.075),rotation=(math.pi/2,0,0))
    text=bpy.context.object; text.name='Study identification'; text.data.body='35 / STUDIO'; text.data.size=.065
    text.data.extrude=.0005; text.data.materials.append(metal)
    parts=[base,foot,stem,collar,sh,core,top,switch,text]
    ground=mat('Cyclorama',floor_color,0,.7)
    bpy.ops.mesh.primitive_plane_add(size=200); plane=bpy.context.object; plane.name='Studio ground'; plane.data.materials.append(ground)
    key=light('Large soft key',(-3,-4,6),(1,.85,.8),700,4)
    rim=light('Lilac rim',(3,2,4),(.65,.6,1),850,3)
    fill=light('Front bounce',(1,-3,2),(1,.96,.8),150,2)
    bpy.ops.object.camera_add(location=(3.1,-5.8,3.0)); camera=bpy.context.object; camera.name='35mm study camera'; aim(camera,(0,0,1.1))
    camera.data.type='ORTHO'; camera.data.ortho_scale=3.35; s.camera=camera
    s['provenance']='Original 35mm internal 3D study. Procedural lamp mesh authored in scripts/render-mobile-studies.py. Not a customer project.'
    return s,parts,plane,key,rim,fill,camera

def save(name): bpy.ops.wm.save_as_mainfile(filepath=str(SRC/(name+'.blend')))
def render(name):
    bpy.context.scene.render.filepath=str(OUT/(name+'.png')); bpy.ops.render.render(write_still=True)

if MODE in ('all','stills'):
    s,parts,plane,key,rim,fill,cam=setup('LYSROM / light direction')
    save('lysrom'); render('lysrom-day')
    key.data.energy=110; key.data.color=(1,.32,.21); rim.data.energy=900; rim.data.color=(.55,.4,1); fill.data.energy=40
    render('lysrom-night')
    s,parts,plane,key,rim,fill,cam=setup('SATS / exploded construction',(.67,.71,.25))
    cam.data.ortho_scale=4.3; aim(cam,(0,0,1.8))
    for o in parts:
        if o.name.startswith(('05','06')):o.location.z+=.58
        if o.name.startswith(('07','08')):o.location.z+=1.07
    save('sats'); render('sats-parts')
    for o in parts:
        if o.name.startswith(('05','06')):o.location.z-=.58
        if o.name.startswith(('07','08')):o.location.z-=1.07
    cam.data.ortho_scale=3.1; aim(cam,(0,0,1.1)); render('sats-finish')
    clay=mat('Model clay',(.46,.62,.55),0,.76)
    for o in parts:
        o.data.materials.clear();o.data.materials.append(clay)
    render('sats-model')
    # The CGI integration is a transparent render over an existing, credited still.
    s,parts,plane,key,rim,fill,cam=setup('SJIKT / CGI into supplied film still',(.3,.37,.33))
    plate=ROOT/'public/media/bildefelt/new-cut/hoang-escalator.webp'
    # Render this object to alpha. The site also exposes the untouched plate.
    plane.hide_render=True; s.render.film_transparent=True; s.render.resolution_x=720;s.render.resolution_y=900
    cam.location=(2.8,-5,5.3); aim(cam,(0,0,.95)); cam.data.ortho_scale=3.9
    key.data.color=(.79,.92,1); key.data.energy=900; rim.data.energy=500
    s['plate_source']=str(plate);s['note']='Authored CGI object for a clearly labelled internal composite over Hoang; not an original project deliverable.'
    save('sjikt');render('sjikt-object')
    # Large detail image for the quiet fallback and a wider product reveal.
    s,parts,plane,key,rim,fill,cam=setup('ETTERKLANG / macro to whole',(.17,.035,.095))
    cam.location=(2,-4,2.75);aim(cam,(0,0,1.40));cam.data.ortho_scale=1.72
    key.data.energy=600;rim.data.color=(.35,1,.86);rim.data.energy=1000
    save('etterklang');render('etterklang-detail')
    cam.data.ortho_scale=3.1;aim(cam,(0,0,1.1));render('etterklang-whole')

if MODE in ('all','motion'):
    # Light moves around a still object: motion reveals its pleats and finish.
    bpy.ops.wm.open_mainfile(filepath=str(SRC/'lysrom.blend'))
    s=bpy.context.scene;s.render.resolution_percentage=80;s.eevee.taa_render_samples=24
    key=bpy.data.objects['Large soft key'];rim=bpy.data.objects['Lilac rim']
    s.frame_start=1;s.frame_end=72
    for f in range(1,73):
        t=(f-1)/72*2*math.pi
        key.location=(-3+2*math.sin(t),-4,5.5);aim(key,(0,0,1.1));key.keyframe_insert('location',frame=f);key.keyframe_insert('rotation_euler',frame=f)
        key.data.energy=520+250*math.cos(t);key.data.keyframe_insert('energy',frame=f)
    save('lysrom-motion');s.render.filepath=str(SRC/'lysrom-frames'/'frame-');bpy.ops.render.render(animation=True)
    # Camera changes scale; no rotating model repeated across the directions.
    bpy.ops.wm.open_mainfile(filepath=str(SRC/'etterklang.blend'))
    s=bpy.context.scene;s.render.resolution_percentage=80;s.eevee.taa_render_samples=24;cam=s.camera
    s.frame_start=1;s.frame_end=72
    for f,scale,target in [(1,1.72,1.40),(22,1.72,1.40),(58,3.1,1.1),(72,3.1,1.1)]:
        cam.data.ortho_scale=scale;cam.data.keyframe_insert('ortho_scale',frame=f)
        aim(cam,(0,0,target));cam.keyframe_insert('rotation_euler',frame=f)
    save('etterklang-motion');s.render.filepath=str(SRC/'etterklang-frames'/'frame-');bpy.ops.render.render(animation=True)

print('35MM_STUDIES_FINISHED',MODE)
