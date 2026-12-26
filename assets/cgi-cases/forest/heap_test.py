# Checks the heap without Blender: heights, weight over support, nothing inside anything else.  python heap_test.py
import sys, types, os, re, math, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.dirname(HERE)]
for n in ('bpy', 'mathutils', 'bmesh', 'props', 'tv', 'studio', 'crossing', 'real', 'kit'): sys.modules[n] = types.ModuleType(n)
sys.modules['mathutils'].Vector = sys.modules['mathutils'].Matrix = sys.modules['mathutils'].Euler = tuple; sys.modules['studio'].Shader = object; sys.modules['studio'].surface = None; sys.modules['tv'].texture = None
src = open(sys.path[1] + '/studio.py', encoding='utf8').read(); ns = {'np': np, 'math': math, 'TAU': math.tau}
for f in ('layers', 'waves'):
    a = src.index(f'def {f}('); b = re.search(r'\n(?=\S)', src[a:]); exec(src[a:a + b.start()], ns)
sys.modules['studio'].layers = ns['layers']
import scene
put, top = scene.stack(); ok = scene.check_heap(put, top)
for k, v in put.items(): print(f'{k:5s} on {scene.SETS[k][2]:7s} x {v[0]:6.2f} z {v[2]:.3f} -> {top.get(k, 0):.3f}')
sys.exit(not ok)
