# The same perfume, seen earlier in the work or in another colour. Run before render.py, which it hands the changed scene to:
#   blender -b <perfume.blend> -P looks.py -P render.py -- <camera> <first> <last> render/<camera>-<look> [percent] [samples] [step]
# The folder's name says which look: "lines" the drawing, "clay" the model in grey, or a colour in JUICE. package.py reads
# perfume-hero-lines 1-32, perfume-hero-clay 33-64, and perfume-macro-green 101-124, -rose 125-148 and -blue 149-172.
import math
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studio import Shader, add, softbox  # noqa: E402

LOOK = os.path.basename(os.path.normpath(sys.argv[sys.argv.index("--") + 4])).split("-")[-1]
JUICE = {"green": ((.28, .80, .58), (.90, 1.0, .94)), "rose": ((.97, .55, .58), (1.0, .92, .90)), "blue": ((.36, .62, .93), (.92, .95, 1.0))}  # through it, and the card behind it
s = bpy.context.scene
plate = next(n for n in bpy.data.materials["plate"].node_tree.nodes if n.type == "TEX_IMAGE")
plate.image.filepath = os.path.join(os.path.dirname(os.path.abspath(__file__)), "textures", "perfume-plate.png")  # a moved scene has lost it


def lines(ob, along, thick, mat, near=.55):
    """A drawing of one of studio.surface()'s grids: some of its rows and columns as thin threads. Rows closer than `near` are left out."""
    me = ob.data
    v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", v)
    cols = me.polygons[0].vertices[3] - me.polygons[0].vertices[0]
    grid = v.reshape(-1, abs(cols), 3)
    keep, last = [0], grid[0]
    for i in range(1, len(grid)):
        if np.linalg.norm(grid[i] - last, axis=1).max() > near:
            keep.append(i); last = grid[i]
    data = bpy.data.curves.new(ob.name + " drawn", "CURVE")
    data.dimensions, data.bevel_depth, data.bevel_resolution = "3D", thick, 1
    for points, loop in [(grid[i], True) for i in keep] + [(grid[:, j], False) for j in np.linspace(0, abs(cols), along, endpoint=False).astype(int)]:
        spline = data.splines.new("POLY")
        spline.points.add(len(points) - 1)
        spline.points.foreach_set("co", np.concatenate([points, np.ones((len(points), 1))], 1).reshape(-1))
        spline.use_cyclic_u = loop
    data.materials.append(mat)
    drawn = add(bpy.data.objects.new(ob.name + " drawn", data))
    drawn.matrix_world = ob.matrix_world
    return drawn


if LOOK in JUICE:
    juice, card = JUICE[LOOK]
    next(n for n in bpy.data.materials["stain"].node_tree.nodes if n.type == "VOLUME_ABSORPTION").inputs["Color"].default_value = (*juice, 1)
    s.objects["card"].data.color = card
elif LOOK in ("clay", "lines"):
    wet = ("drops", "drops on cap", "run", "slide", "tube", "stain", "juice", "inside", "pump")
    for ob in list(s.objects):
        if ob.name.startswith(wet) or ob.type == "LIGHT" or ob.name == "dusk" or LOOK == "lines" and ob.name.startswith(("rock", "pebble", "ground")):
            ob.hide_render = True
    s.world = bpy.data.worlds.new("page")  # the page's own dark ground behind both
    s.world.use_nodes = True
    ground = s.world.node_tree.nodes["Background"].inputs
    if LOOK == "clay":
        s.view_layers[0].material_override = Shader("clay", Base_Color=(.34, .37, .37), Roughness=.58).mat
        ground[0].default_value, ground[1].default_value = (.012, .022, .025, 1), 1
        softbox("key", (-24, -20, 26), (0, 0, 5), (20, 20), 12000, (1.0, .97, .93))
        softbox("rim", (22, 20, 18), (0, 0, 5), (8, 30), 13000, (.74, .92, 1.0))
        softbox("above", (4, 12, 34), (0, 2, 0), (30, 20), 3000, (.90, .96, 1.0))
    else:
        ground[0].default_value, ground[1].default_value = (.0056, .0112, .0130, 1), 1
        s.view_settings.view_transform = "Standard"

        def ink(name, colour, light=1.0, cover=None):
            """Lines that fade with the distance from the camera, so the front of the drawing reads before the back."""
            m = Shader(name)
            depth = m("CameraData", out=1)
            glow = m("Emission", colour, m.ramp(depth, 35.6, 39.6, light, light * .16))
            if cover:
                tex = m.nt.nodes.new("ShaderNodeTexImage")
                tex.image, tex.extension = plate.image, "CLIP"
                xyz = m("SeparateXYZ", m("TexCoord", out="Object")).node.outputs
                m.put(tex.inputs[0], m("CombineXYZ", m.math("ADD", m.math("DIVIDE", xyz[0], cover[0]), .5), m.math("ADD", m.math("DIVIDE", xyz[2], cover[1]), .5)))
                glow = m("MixShader", m("SeparateColor", tex.outputs[0]), m("BsdfTransparent"), glow)
            m.nt.links.new(glow, m.nt.nodes["Material Output"].inputs[0])
            return m.mat

        chalk, amber = ink("chalk", (.72, .78, .75), .9), ink("amber", (.66, .40, .18), .8)
        for name, along, colour in (("bottle", 36, chalk), ("inside, wet", 20, amber), ("inside, dry", 20, amber), ("collar", 24, chalk), ("cap", 32, chalk), ("cap foot", 0, chalk)):
            lines(s.objects[name], along, .010 if colour == chalk else .007, colour)
        for ob in s.objects:
            if ob.type == "MESH":
                ob.hide_render = ob.name != "plate"
        badge = s.objects["plate"]
        badge.data.materials[0] = ink("label", (.86, .90, .88), 1.0, (2.5, 3.1))  # PW and PH in perfume.py
        w, h, y = 1.25, 1.55, -.03
        edge = [(x, y, z) for x, z in ((-w, -h), (w, -h), (w, h), (-w, h))]
        data = bpy.data.curves.new("label drawn", "CURVE")
        data.dimensions, data.bevel_depth = "3D", .010
        spline = data.splines.new("POLY"); spline.points.add(3); spline.use_cyclic_u = True
        spline.points.foreach_set("co", [c for p in edge for c in (*p, 1)])
        data.materials.append(chalk)
        add(bpy.data.objects.new("label drawn", data)).matrix_world = badge.matrix_world
