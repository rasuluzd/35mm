# Headless render of one pass of one case:
#   blender -b cgi-cases.blend -P render_case.py -- <scene> <final|clay|wire> <first> <last> <outdir>
import bpy, sys, os, math

argv = sys.argv[sys.argv.index("--") + 1:]
scene_name, pass_name, first, last, outdir = argv[0], argv[1], int(argv[2]), int(argv[3]), argv[4]
s = bpy.data.scenes[scene_name]
if bpy.context.window: bpy.context.window.scene = s

prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "OPTIX"
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == "OPTIX"

s.render.resolution_x, s.render.resolution_y = 1080, 1350
s.render.resolution_percentage = 100
s.cycles.device = "GPU"
s.cycles.samples = 64
s.cycles.adaptive_threshold = 0.03
s.render.use_persistent_data = True
vl = s.view_layers[0]

def override(mat):
    vl.material_override = mat

if pass_name == "clay":
    mat = bpy.data.materials.new("clay"); mat.use_nodes = True
    p = mat.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (0.3, 0.33, 0.325, 1)
    p.inputs["Roughness"].default_value = 0.62
    override(mat)
    s.cycles.samples = 40
elif pass_name == "wire":
    mat = bpy.data.materials.new("wire"); mat.use_nodes = True
    nt = mat.node_tree; N = nt.nodes; L = nt.links
    N.remove(N["Principled BSDF"])
    wire = N.new("ShaderNodeWireframe"); wire.use_pixel_size = True; wire.inputs[0].default_value = 1.1
    base = N.new("ShaderNodeEmission"); base.inputs[0].default_value = (0.012, 0.03, 0.033, 1); base.inputs[1].default_value = 1
    line = N.new("ShaderNodeEmission"); line.inputs[0].default_value = (0.55, 0.66, 0.64, 1); line.inputs[1].default_value = 1
    mix = N.new("ShaderNodeMixShader")
    # The Wireframe node draws the render triangulation, so every quad shows a diagonal. Instead each mesh
    # gets a Geometry Nodes modifier (below) that adds a thin tube along every modelled edge, tagged
    # cc_wire = 1, and sized by distance to the camera so lines stay ~1.1 px wide. Objects the modifier
    # did not touch (cc_edges = 0: curves, text) fall back to the Wireframe node.
    attr = lambda name: (lambda a: (setattr(a, "attribute_type", "GEOMETRY"), setattr(a, "attribute_name", name), a)[-1])(N.new("ShaderNodeAttribute"))
    tube, edged = attr("cc_wire"), attr("cc_edges")
    fall = N.new("ShaderNodeMath"); fall.operation = "SUBTRACT"; fall.inputs[0].default_value = 1.0
    L.new(edged.outputs["Fac"], fall.inputs[1])
    fb = N.new("ShaderNodeMath"); fb.operation = "MULTIPLY"; L.new(fall.outputs[0], fb.inputs[0]); L.new(wire.outputs[0], fb.inputs[1])
    fac = N.new("ShaderNodeMath"); fac.operation = "MAXIMUM"; fac.use_clamp = True
    L.new(tube.outputs["Fac"], fac.inputs[0]); L.new(fb.outputs[0], fac.inputs[1])
    L.new(fac.outputs[0], mix.inputs[0]); L.new(base.outputs[0], mix.inputs[1]); L.new(line.outputs[0], mix.inputs[2])
    cam = s.camera
    px = 2 * math.tan(cam.data.angle / 2) / max(s.render.resolution_x, s.render.resolution_y)
    ng = bpy.data.node_groups.new("cc-wire-edges", "GeometryNodeTree")
    ng.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    G, GL = ng.nodes, ng.links
    gi, go = G.new("NodeGroupInput"), G.new("NodeGroupOutput")
    m2c = G.new("GeometryNodeMeshToCurve"); GL.new(gi.outputs[0], m2c.inputs["Mesh"])
    prof = G.new("GeometryNodeCurvePrimitiveCircle"); prof.inputs["Resolution"].default_value = 6; prof.inputs["Radius"].default_value = 1.0
    info = G.new("GeometryNodeObjectInfo"); info.transform_space = "RELATIVE"; info.inputs["Object"].default_value = cam
    pos = G.new("GeometryNodeInputPosition")
    dist = G.new("ShaderNodeVectorMath"); dist.operation = "DISTANCE"
    GL.new(pos.outputs[0], dist.inputs[0]); GL.new(info.outputs["Location"], dist.inputs[1])
    size = G.new("ShaderNodeMath"); size.operation = "MULTIPLY"; size.inputs[1].default_value = 0.5 * 1.1 * px
    GL.new(dist.outputs["Value"], size.inputs[0])
    c2m = G.new("GeometryNodeCurveToMesh")
    GL.new(m2c.outputs[0], c2m.inputs["Curve"]); GL.new(prof.outputs["Curve"], c2m.inputs["Profile Curve"]); GL.new(size.outputs[0], c2m.inputs["Scale"])
    def tag(src, name):
        n = G.new("GeometryNodeStoreNamedAttribute"); n.data_type = "FLOAT"; n.domain = "POINT"
        n.inputs["Name"].default_value = name; n.inputs["Value"].default_value = 1.0
        GL.new(src, n.inputs["Geometry"]); return n.outputs[0]
    join = G.new("GeometryNodeJoinGeometry")
    GL.new(tag(c2m.outputs[0], "cc_wire"), join.inputs[0]); GL.new(gi.outputs[0], join.inputs[0])
    GL.new(tag(join.outputs[0], "cc_edges"), go.inputs[0])
    for o in s.objects:
        if o.type == "MESH" and not o.get("cc_final_only"):
            o.modifiers.new("cc-wire-edges", "NODES").node_group = ng
    L.new(mix.outputs[0], N["Material Output"].inputs[0])
    override(mat)
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.006, 0.014, 0.016, 1)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = 1
    for o in s.objects:
        if o.name.startswith("Cyclorama") or o.name.startswith("ReflectionCard"):
            o.hide_render = True
        # Show the modelled topology rather than render-time subdivision.
        for m in getattr(o, "modifiers", []):
            if m.type == "SUBSURF":
                m.render_levels = 0
            if m.type == "SCREW":
                m.render_steps = 48
    s.cycles.samples = 12
    s.cycles.use_denoising = False
    s.view_settings.view_transform = "Standard"; s.view_settings.look = "None"

if pass_name in ("clay", "wire"):
    for o in s.objects:
        if o.get("cc_final_only"):
            o.hide_render = True

os.makedirs(outdir, exist_ok=True)
for frame in range(first, last + 1):
    path = os.path.join(outdir, f"{frame:04d}.png")
    if os.path.exists(path):
        continue
    s.frame_set(frame)
    s.render.filepath = path
    bpy.ops.render.render(write_still=True, scene=s.name)
print("done", scene_name, pass_name, first, last)
