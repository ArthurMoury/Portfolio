"""Modelos do portfólio, gerados por código (Blender em modo headless).

Uso: python tools/blender/modelos.py
Saída: public/models/mesa.glb, public/models/celular.glb, public/textures/mesa-luz.png, public/textures/mesa-tela.png
"""
import bpy, bmesh, math, os, sys
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'models')
TEX = os.path.join(ROOT, 'public', 'textures')
os.makedirs(OUT, exist_ok=True); os.makedirs(TEX, exist_ok=True)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def material(name, color=(.05, .05, .055, 1), metal=.8, rough=.4):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = color
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    return m

def link(name, mesh, mat, smooth=40):
    o = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(mat)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(smooth))
    o.select_set(False)
    return o

def apply(o):
    bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)

def rounded(w, h, r, seg=8, cx=0, cy=0):
    pts = []
    for ax, ay, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + ax * (w / 2 - r) + math.cos(a) * r, cy + ay * (h / 2 - r) + math.sin(a) * r))
    return pts

def slab(name, w, h, d, r, mat, bevel=.03, seg=10, axis='Z', bseg=4):
    """Placa de cantos arredondados, extrudada em Z e com chanfro real."""
    bm = bmesh.new()
    face = bm.faces.new([bm.verts.new((x, y, -d / 2)) for x, y in rounded(w, h, r, seg)])
    top = bmesh.ops.extrude_face_region(bm, geom=[face])
    bmesh.ops.translate(bm, vec=(0, 0, d), verts=[v for v in top['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel:
        edges = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6]
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=bseg, profile=.6, affect='EDGES')
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(name, me, mat)
    if axis == 'Y':  # de pé, com a frente para -Y
        o.data.transform(__import__('mathutils').Matrix.Rotation(math.radians(90), 4, 'X'))
    return o

def screen(name, w, h, r, mat, y, seg=10):
    pts = rounded(w, h, r, seg)
    me = bpy.data.meshes.new(name)
    me.from_pydata([(x, y, z) for x, z in pts], [], [list(range(len(pts)))])
    uv = me.uv_layers.new(name='UVMap')
    for l in me.loops:
        v = me.vertices[l.vertex_index].co
        uv.data[l.index].uv = (v.x / w + .5, v.z / h + .5)
    return link(name, me, mat)

def move(o, x=0, y=0, z=0):
    o.location = (x, y, z); return o

def export(path):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_apply=True, export_yup=True,
                              export_materials='EXPORT', export_cameras=False, export_lights=False,
                              export_draco_mesh_compression_enable=False)

# ---------------------------------------------------------------- mesa
def keycap(mat):
    """Tecla de perfil esférico: base larga, topo menor e escavado."""
    n = 10; bm = bmesh.new(); rings = []
    prof = [(0, 1.0, .16), (.10, 1.0, .16), (.55, .86, .17), (.86, .78, .18), (.965, .745, .18), (1.0, .69, .17)]
    for z, s, r in prof:
        rings.append([bm.verts.new((x, y, z)) for x, y in rounded(s, s, r * s, 5)])
    for a, b in zip(rings, rings[1:]):
        for i in range(len(a)):
            bm.faces.new((a[i], a[(i + 1) % len(a)], b[(i + 1) % len(a)], b[i]))
    prev = rings[-1]
    for k in (.72, .4):
        cur = [bm.verts.new((v.co.x * k, v.co.y * k, 1 - .07 * (1 - k * k))) for v in rings[-1]]
        for i in range(len(cur)):
            bm.faces.new((prev[i], prev[(i + 1) % len(cur)], cur[(i + 1) % len(cur)], cur[i]))
        prev = cur
    bm.faces.new(prev)
    me = bpy.data.meshes.new('Tecla'); bm.to_mesh(me); bm.free()
    return link('Tecla', me, mat, 50)

def mouse(shell, dark):
    """Casco por função de altura sobre superelipse, com vinco entre os botões."""
    W, L, H = .36, .62, .34
    def shape(u, v):
        t = (v + 1) / 2                                   # 0 frente, 1 trás
        half = W * (1 - .16 * math.exp(-((t - .42) / .16) ** 2)) * (.94 + .1 * t)
        prof = (max(0, 1 - abs(v) ** 2.7)) ** .42
        x = u * half * (max(0, 1 - abs(v) ** 3.4)) ** .36
        crest = .54 + .46 * math.sin(math.pi * min(1, .18 + t * .86))
        z = H * crest * prof * (max(0, 1 - abs(u) ** 2.8)) ** .5
        return x, -v * L, z                               # frente para o monitor
    def patch(name, us, vs, mat, lift=0):
        bm = bmesh.new(); g = [[bm.verts.new(shape(u, v)) for u in us] for v in vs]
        for a, b in zip(g, g[1:]):
            for i in range(len(us) - 1):
                try: bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
                except ValueError: pass
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0008)
        bmesh.ops.dissolve_degenerate(bm, dist=.0004, edges=bm.edges)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        if sum(f.normal.z for f in bm.faces) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
        ext = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:])
        bmesh.ops.translate(bm, vec=(0, 0, -.03), verts=[x for x in ext['geom'] if isinstance(x, bmesh.types.BMVert)])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        return link(name, me, mat, 35)
    def span(a, b, n, p=1): return [a + (b - a) * (i / n) for i in range(n + 1)]
    ease = lambda a, b, n: [a + (b - a) * (1 - math.cos(math.pi * i / n)) / 2 for i in range(n + 1)]
    patch('MouseEsquerdo', ease(-1, -.035, 16), ease(-1, -.1, 14), shell)
    patch('MouseDireito', ease(.035, 1, 16), ease(-1, -.1, 14), shell)
    patch('MouseCasco', ease(-1, 1, 30), ease(-.075, 1, 24), shell)
    base = slab('MouseBase', W * 1.42, L * 1.74, .05, .22, dark, .015); move(base, 0, .01, .025)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.075, depth=.042, rotation=(0, math.pi / 2, 0), location=(0, .36, .235))
    w = bpy.context.object; w.name = 'MouseRoda'; w.data.materials.append(dark)
    b = w.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 3; apply(w)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    return [o for o in bpy.data.objects if o.name.startswith('Mouse')]

def desk():
    reset()
    alu = material('Aluminio', (.34, .345, .355, 1), 1, .34)
    graph = material('Grafite', (.045, .046, .05, 1), .85, .42)
    bezel = material('Moldura', (.012, .012, .013, 1), .3, .22)
    glass = material('Tela', (0, 0, 0, 1), 0, .12)
    key = material('TeclaMat', (.03, .031, .034, 1), .2, .55)
    pad = material('Tapete', (.02, .02, .022, 1), 0, .9)
    wood = material('Mesa', (.03, .031, .033, 1), .35, .45)

    # Monitor. Tela 16:9 com 6.24 de largura
    SW, SH = 6.24, 3.51; Z = 3.02
    CH = .25                                               # borda inferior, onde fica o botão
    body = slab('Corpo', SW + .20, SH + .20 + CH, .15, .13, alu, .035, 12, 'Y'); move(body, 0, .06, Z - CH / 2)
    front = slab('Moldura', SW + .13, SH + .13 + CH, .03, .1, bezel, .008, 12, 'Y'); move(front, 0, -.02, Z - CH / 2)
    move(screen('Tela', SW, SH, .06, glass, 0), 0, -.0365, Z)
    hump = slab('Costas', 3.4, 2.1, .3, .5, alu, .12, 14, 'Y', 6); move(hump, 0, .24, Z - .1)
    # Suporte: uma única chapa dobrada
    path = [(-.62, .035), (.55, .035)]
    for i in range(1, 11):
        a = math.radians(-90 + 100 * i / 10); path.append((.55 + .34 * math.cos(a), .375 + .34 * math.sin(a)))
    path += [(.62, 2.0), (.47, 2.92)]
    me = bpy.data.meshes.new('Suporte'); v = []; f = []
    for i, (y, z) in enumerate(path):
        half = .98 - .30 * min(1, max(0, (z - .1) / 1.4))
        v += [(-half, y, z), (half, y, z)]
        if i: f.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    me.from_pydata(v, [], f)
    st = link('Suporte', me, alu, 40)
    s = st.modifiers.new('s', 'SOLIDIFY'); s.thickness = .07; s.offset = 0
    b = st.modifiers.new('b', 'BEVEL'); b.width = .02; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(50); apply(st)
    # Botão de energia, na borda inferior direita
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.082, depth=.05, rotation=(math.pi / 2, 0, 0), location=(2.92, -.045, Z - SH / 2 - .165))
    p = bpy.context.object; p.name = 'Energia'; p.data.materials.append(alu)
    b = p.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 3; apply(p); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))

    # Tampo e tapete
    top = slab('Tampo', 12.4, 5.2, .16, .22, wood, .035, 12); move(top, 0, -1.05, -.08)
    mat = slab('Tapete', 8.6, 2.35, .03, .14, pad, .01, 10); move(mat, .35, -2.05, .016)

    # Teclado
    case = slab('Gabinete', 4.34, 1.52, .15, .11, alu, .035, 10); move(case, -.62, -2.02, .125)
    case.rotation_euler.x = math.radians(2.6)
    well = slab('Fundo', 4.16, 1.34, .02, .06, bezel, 0, 8); move(well, -.62, -2.02, .194); well.rotation_euler.x = math.radians(2.6)
    k = keycap(key); move(k, 0, 0, -3)

    parts = mouse(material('MouseMat', (.2, .203, .21, 1), .9, .3), material('MouseEscuro', (.02, .02, .022, 1), .2, .5))
    for o in parts: o.location.x += 2.95; o.location.y += -2.0; o.location.z += .035
    return k

def layout():
    """Mesmo desenho usado em src/world/desk.js."""
    rows = [[1]*13+[2,1], [1.5]+[1]*12+[1.5,1], [1.75]+[1]*11+[2.25,1], [2.25]+[1]*10+[1.75,1,1], [1.25,1.25,1.25,6.25,1,1,1,1,1]]
    u = 4.12 / 16; out = []
    for r, row in enumerate(rows):
        x = -8
        for w in row:
            out.append(((x + w / 2) * u, (2 - r) * u * 1.04, w * u, u)); x += w
    return out, u

def bake(k):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 160; sc.cycles.use_denoising = False
    sc.cycles.max_bounces = 4
    keys, u = layout(); tilt = math.radians(2.6)
    for x, y, w, h in keys:
        me = k.data.copy(); o = bpy.data.objects.new('kk', me); bpy.context.collection.objects.link(o)
        for v in me.vertices:                              # alarga sem deformar as laterais
            v.co = (v.co.x * (h - .024) + math.copysign((w - h) / 2, v.co.x) * (abs(v.co.x) > 1e-5), v.co.y * (h - .024), v.co.z * .125)
        o.location = (-.62 + x, -2.02 + y * math.cos(tilt), .205 + y * math.sin(tilt)); o.rotation_euler.x = tilt
    for o in bpy.data.objects:
        if o.name.startswith('Mouse'): o.hide_render = True
    # Superfície de captura: tampo + tapete, em um plano único
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -1.05, .034)); cap = bpy.context.object
    cap.scale = (12.4, 5.2, 1); cap.name = 'Captura'
    m = bpy.data.materials.new('Cap'); m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.8, .8, .8, 1)
    m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1
    img = bpy.data.images.new('b', 1024, 430, float_buffer=True)
    n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n
    cap.data.materials.append(m)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    tela = bpy.data.materials['Tela']; tp = tela.node_tree.nodes['Principled BSDF']
    bpy.ops.object.light_add(type='AREA', location=(-5.5, -2.5, 7)); l = bpy.context.object
    l.data.shape = 'RECTANGLE'; l.data.size = 4; l.data.size_y = 1.4
    l.rotation_euler = (Vector((0, -1.4, 0)) - l.location).to_track_quat('-Z', 'Y').to_euler()
    import numpy as np
    from PIL import Image
    def shot(name, gain):
        for o in bpy.data.objects: o.select_set(False)
        cap.select_set(True); bpy.context.view_layer.objects.active = cap
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT', 'COLOR'}, margin=2)
        a = np.array(img.pixels[:], dtype='f4').reshape(430, 1024, 4)[::-1, :, 0]
        print(name, a.min(), a.max(), a.mean())
        import cv2
        a = cv2.GaussianBlur(a, (0, 0), 1.6)
        a = np.clip(a * gain, 0, 1) ** (1 / 2.2)
        Image.fromarray((a * 255).astype('u1')).save(os.path.join(TEX, name))
    bg.inputs['Color'].default_value = (.5, .5, .5, 1); bg.inputs['Strength'].default_value = .5; l.data.energy = 520
    shot('mesa-luz.png', 1.0)
    bg.inputs['Strength'].default_value = 0; l.data.energy = 0
    tp.inputs['Emission Color'].default_value = (1, 1, 1, 1); tp.inputs['Emission Strength'].default_value = 3
    shot('mesa-tela.png', 1.0)

# ------------------------------------------------------------- celular
def phone():
    reset()
    alu = material('Aluminio', (.3, .305, .315, 1), 1, .28)
    back = material('Vidro', (.03, .031, .034, 1), .4, .2)
    bezel = material('Moldura', (.008, .008, .009, 1), .2, .15)
    glass = material('Tela', (0, 0, 0, 1), 0, .1)
    lens = material('Lente', (.005, .005, .007, 1), .2, .05)
    W, H = 1.86, 3.96
    slab('Corpo', W + .14, H + .14, .2, .33, alu, .05, 18, 'Y', 6)
    f = slab('Moldura', W + .05, H + .05, .02, .29, bezel, .006, 18, 'Y'); move(f, 0, -.1, 0)
    b = slab('Vidro', W + .03, H + .03, .02, .28, back, .006, 18, 'Y'); move(b, 0, .1, 0)
    screen('Tela', W, H, .26, glass, -.1125, 16)
    isl = slab('Ilha', .82, .82, .06, .24, back, .025, 14, 'Y'); move(isl, .42, .13, 1.42)
    for x, z in ((.24, 1.6), (.24, 1.24), (.6, 1.42)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.145, depth=.05, rotation=(math.pi / 2, 0, 0), location=(x, .175, z)); c = bpy.context.object
        c.name = 'Aro'; c.data.materials.append(alu); m = c.modifiers.new('b', 'BEVEL'); m.width = .015; m.segments = 3; apply(c); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.105, depth=.054, rotation=(math.pi / 2, 0, 0), location=(x, .178, z)); c = bpy.context.object
        c.name = 'Lente'; c.data.materials.append(lens)
    en = slab('Energia', .07, .52, .055, .027, alu, .01, 8, 'Y'); move(en, W / 2 + .085, 0, .62)
    for z in (.82, .34):
        v = slab('Volume', .06, .34, .05, .024, alu, .01, 8, 'Y'); move(v, -W / 2 - .08, 0, z)

if __name__ == '__main__':
    k = desk(); export(os.path.join(OUT, 'mesa.glb'))
    if '--sem-bake' not in sys.argv: bake(k)
    if '--blend' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath='/tmp/bl/mesa.blend')
    phone(); export(os.path.join(OUT, 'celular.glb'))
