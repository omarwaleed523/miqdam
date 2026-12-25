# Usage: python bottle.py spin|still|test <out dir> [k,k,..] [samples], or scene <out dir> trio,vials,macro,og. Needs tools/labels (node tools/labels.mjs).
import bpy, sys, math, os
mode, out = sys.argv[1], os.path.abspath(sys.argv[2])
ks = [int(x) for x in sys.argv[3].split(',') if x.isdigit()] if len(sys.argv) > 3 else list(range(1, 11))
samples = int(sys.argv[4]) if len(sys.argv) > 4 else 128
HERE = os.path.dirname(os.path.abspath(__file__))
os.makedirs(out, exist_ok=True)

def lin(h, a=1.0):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c) + (a,)

# Must match lib/bold.ts: ground colour and gold disc radius (in bottle heights) per boldness.
GROUND = ['#cfcfcc', '#a6a6a3', '#777775', '#2b2b2a', '#161616', '#000000', '#000000', '#000000', '#000000', '#000000']
DISC = [.165, .20, .25, .31, .38, .46, .56, .70, .95, 3.0]
GOLD = '#e4a820'
LIQUID = [('#fbf6e2', .10), ('#f8edc4', .22), ('#f7e2a0', .34), ('#f4d27a', .50), ('#efbe52', .72), ('#ecae3a', .85), ('#e59c2c', 1.0), ('#b4560f', 1.7), ('#9a3f0c', 2.1), ('#7a2a08', 2.6)]

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
pr = bpy.context.preferences.addons['cycles'].preferences
for t in ('OPTIX', 'CUDA'):
    try:
        pr.compute_device_type = t; pr.get_devices()
        if any(d.type == t for d in pr.devices): break
    except Exception: pass
for d in pr.devices: d.use = d.type != 'CPU'
sc.render.engine = 'CYCLES'; cy = sc.cycles
cy.device = 'GPU'; cy.samples = samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02
cy.use_denoising = True
try: cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_use_gpu = True
except Exception: pass
cy.max_bounces = 32; cy.transmission_bounces = 28; cy.glossy_bounces = 12; cy.transparent_max_bounces = 16; cy.volume_bounces = 0
cy.caustics_reflective = False; cy.caustics_refractive = True; cy.sample_clamp_indirect = 6; cy.blur_glossy = .5
sc.render.use_persistent_data = True
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.compression = 15

def mesh(name, verts, faces, mat, smooth=True):
    m = bpy.data.meshes.new(name); m.from_pydata(verts, [], faces); m.validate(); m.update()
    if smooth: m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    o = bpy.data.objects.new(name, m); sc.collection.objects.link(o); o.data.materials.append(mat); return o

SEG = 144
def ring(z, a, b, n):
    r = []
    for i in range(SEG):
        t = 2 * math.pi * i / SEG; c, s = math.cos(t), math.sin(t)
        k = (abs(c / a) ** n + abs(s / b) ** n) ** (-1 / n)
        r.append((k * c, k * s, z))
    return r
def loft(rings, close=(True, True)):
    v, f = [], []
    for r in rings: v += r
    for j in range(len(rings) - 1):
        for i in range(SEG):
            k = (i + 1) % SEG; f.append((j * SEG + i, j * SEG + k, (j + 1) * SEG + k, (j + 1) * SEG + i))
    for end, on in ((0, close[0]), (len(rings) - 1, close[1])):
        if on:
            c = len(v); z = rings[end][0][2]; v.append((0, 0, z))
            for i in range(SEG):
                k = (i + 1) % SEG; a, b = end * SEG + i, end * SEG + k
                f.append((c, b, a) if end == 0 else (c, a, b))
    return v, f
def mixv(a, b, t): return a + (b - a) * t
W, D, N = 1.29, .82, 6.0                             # half width, half depth, squareness: from the photo of the 80ml bottle
def outer_profile():
    p = []
    for s in (.2, .5, .8, .93): p.append((.0, W * s * .93, D * s * .9, N))
    for i in range(7):                                  # rounded foot
        t = i / 6 * math.pi / 2; p.append((.13 * (1 - math.cos(t)), mixv(W * .93, W, math.sin(t)), mixv(D * .9, D, math.sin(t)), N))
    for i in range(1, 12): p.append((mixv(.13, 4.05, i / 11), W, D, N))
    for i in range(1, 25):                              # shoulder
        t = i / 24 * math.pi / 2
        p.append((4.05 + .74 * math.sin(t), mixv(.80, W, math.cos(t)), mixv(.78, D, math.cos(t)), mixv(2.0, N, math.cos(t) ** .8)))
    for z, r in ((4.82, .80), (4.86, .815), (4.92, .82), (4.98, .815), (5.02, .79), (5.03, .76), (5.03, .64)): p.append((z, r, r, 2))
    return p
def inner_profile(top=5.03):
    p = []; z0 = .42
    for i in range(1, 21):                              # soft square bottom
        t = i / 20 * math.pi / 2; q = math.sin(t) ** .7; p.append((z0 + .30 * (1 - math.cos(t)), 1.10 * q, .62 * q, mixv(2.6, 5, i / 20)))
    for i in range(1, 9): p.append((mixv(.72, 3.80, i / 8), 1.10, .62, 5))
    for i in range(1, 25):
        t = i / 24; e = t * t * (3 - 2 * t); c = math.sqrt(max(0, 1 - t ** 2.6)); p.append((3.80 + .78 * t, mixv(.60, 1.10, c), mixv(.55, .62, c), mixv(2, 5, 1 - e)))
    for i in range(1, 5): p.append((mixv(4.58, 5.03, i / 4), .60, .55 + .05 * i / 4, 2))
    return [q for q in p if q[0] <= top + 1e-6]

def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    return m, nt, nt.nodes.new('ShaderNodeOutputMaterial')
def glass_mat(name, ior, color=(1, 1, 1, 1), rough=0, absorb=None):
    m, nt, o = node_mat(name); g = nt.nodes.new('ShaderNodeBsdfGlass'); g.inputs['IOR'].default_value = ior; g.inputs['Color'].default_value = color; g.inputs['Roughness'].default_value = rough
    nt.links.new(g.outputs[0], o.inputs['Surface'])
    if absorb:
        a = nt.nodes.new('ShaderNodeVolumeAbsorption'); a.inputs['Color'].default_value = absorb[0]; a.inputs['Density'].default_value = absorb[1]; nt.links.new(a.outputs[0], o.inputs['Volume'])
    return m
def liquid_mat(k): h, d = LIQUID[k - 1]; return glass_mat(f'liquid{k}', 1.36, absorb=(lin(h), d * 1.5))
def wood_mat():
    m, nt, o = node_mat('wood'); N_, L = nt.nodes, nt.links
    co = N_.new('ShaderNodeTexCoord'); mp = N_.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (5.5, 5.5, .42)
    n1 = N_.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 2.2; n1.inputs['Detail'].default_value = 9; n1.inputs['Roughness'].default_value = .62; n1.inputs['Distortion'].default_value = .5
    mp2 = N_.new('ShaderNodeMapping'); mp2.inputs['Scale'].default_value = (34, 34, 1.3)
    n2 = N_.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 2.4; n2.inputs['Detail'].default_value = 5
    r = N_.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .30; e[0].color = lin('#22120a'); e[1].position = .72; e[1].color = lin('#7a4e2c')
    x = e.new(.5); x.color = lin('#4b2b17')
    r2 = N_.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = .36; r2.color_ramp.elements[0].color = (.32, .32, .32, 1); r2.color_ramp.elements[1].position = .52
    mul = N_.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = .8
    b = N_.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .22; b.inputs['Distance'].default_value = .02
    p = N_.new('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value = .5; p.inputs['Specular IOR Level'].default_value = .3; p.inputs['Coat Weight'].default_value = .06; p.inputs['Coat Roughness'].default_value = .3
    L.new(co.outputs['Object'], mp.inputs[0]); L.new(co.outputs['Object'], mp2.inputs[0]); L.new(mp.outputs[0], n1.inputs[0]); L.new(mp2.outputs[0], n2.inputs[0])
    L.new(n1.outputs[0], r.inputs[0]); L.new(n2.outputs[0], r2.inputs[0]); L.new(r.outputs[0], mul.inputs[6]); L.new(r2.outputs[0], mul.inputs[7])
    L.new(mul.outputs[2], p.inputs['Base Color']); L.new(n2.outputs[0], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal']); L.new(p.outputs[0], o.inputs['Surface'])
    return m
def label_mat(k):
    m, nt, o = node_mat(f'label{k}'); N_, L = nt.nodes, nt.links
    im = N_.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(HERE, 'labels', f'{k}.png')); im.extension = 'EXTEND'
    b = N_.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .25; b.inputs['Distance'].default_value = .012
    p = N_.new('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value = .42; p.inputs['Specular IOR Level'].default_value = .35
    L.new(im.outputs['Color'], p.inputs['Base Color']); L.new(im.outputs['Color'], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    L.new(im.outputs['Color'], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = .22   # keeps small print readable
    L.new(p.outputs[0], o.inputs['Surface']); return m
def emit_mat(name, color, strength):
    m, nt, o = node_mat(name); e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = color; e.inputs[1].default_value = strength; nt.links.new(e.outputs[0], o.inputs['Surface']); return m
def solid(name, color, rough=.5, metal=0):
    m, nt, o = node_mat(name); p = nt.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = lin(color); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    nt.links.new(p.outputs[0], o.inputs['Surface']); return m

GLASS, WOOD = glass_mat('glass', 1.5, (.985, .997, .993, 1)), wood_mat()
def bottle(k, loc=(0, 0, 0), turn=0):
    root = bpy.data.objects.new('bottle', None); sc.collection.objects.link(root)
    parts = [mesh('glass', *loft([ring(*q) for q in outer_profile()] + [ring(*q) for q in reversed(inner_profile())]), GLASS)]
    liq = [ring(z - .004, a + .006, b + .006, n) for z, a, b, n in inner_profile(4.6)]
    parts.append(mesh('liquid', *loft(liq), liquid_mat(k)))
    cap = [(5.05, .30), (5.05, .60), (5.05, .685), (5.06, .70), (5.08, .708)] + [(mixv(5.08, 6.88, i / 20), .708 + .172 * math.sin(i / 20 * math.pi / 2) ** .9) for i in range(1, 21)] + [(6.92, .876), (6.945, .86), (6.95, .84), (6.95, .4)]
    parts.append(mesh('cap', *loft([ring(z, r, r, 2) for z, r in cap]), WOOD))
    tube = []                                            # dip tube
    for i in range(24):
        t = i / 23; z = mixv(4.9, .62, t); x = .02 + .34 * t ** 2.2
        tube.append([(x + .042 * math.cos(2 * math.pi * j / SEG), .042 * math.sin(2 * math.pi * j / SEG), z) for j in range(SEG)])
    parts.append(mesh('tube', *loft(tube[::-1]), glass_mat('tube', 1.42, (.93, .95, .95, 1))))
    w, cz, nx = 1.0, 2.24, 60; h = w * 1.72; v, f, uv = [], [], []        # the label follows the front of the glass
    for j in range(2):
        for i in range(nx + 1):
            x = -w + 2 * w * i / nx; y = -D * (1 - abs(x / W) ** N) ** (1 / N) - .006
            v.append((x, y, cz - h + 2 * h * j)); uv.append((i / nx, j))
    for i in range(nx): f.append((i, i + 1, nx + 2 + i, nx + 1 + i))
    o = mesh('label', v, f, label_mat(k)); l = o.data.uv_layers.new()
    for poly in o.data.polygons:
        for li in poly.loop_indices: l.data[li].uv = uv[o.data.loops[li].vertex_index]
    parts.append(o)
    for p in parts: p.parent = root
    root.location = loc; root.rotation_euler[2] = math.radians(turn)
    root['liquid'] = parts[1].name
    return root

def area(loc, target, size, power, color=(1, 1, 1), spread=180, cam=False):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = power; l.color = color[:3]; l.spread = math.radians(spread)
    o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = loc
    from mathutils import Vector
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = cam; return o
def camera(loc, target, lens=None, fov=None, dof=None, fstop=2.8):
    from mathutils import Vector
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    c.sensor_fit = 'VERTICAL'; c.clip_end = 500
    if fov: c.angle = fov
    if dof: c.dof.use_dof = True; c.dof.focus_distance = dof; c.dof.aperture_fstop = fstop
    sc.camera = o; return o
def world(ground, studio=(.02, .02, .02, 1), side=None):
    """Rays that pass through the glass see the page colour ahead and `side` at the edges; reflections see a dim studio."""
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); N_, L = nt.nodes.new, nt.links.new
    o, a, b, mx, lp = N_('ShaderNodeOutputWorld'), N_('ShaderNodeBackground'), N_('ShaderNodeBackground'), N_('ShaderNodeMixShader'), N_('ShaderNodeLightPath')
    a.inputs[0].default_value = studio
    tc, sep, mr, mc = N_('ShaderNodeTexCoord'), N_('ShaderNodeSeparateXYZ'), N_('ShaderNodeMapRange'), N_('ShaderNodeMix')
    mr.inputs['From Min'].default_value = .62; mr.inputs['From Max'].default_value = .93; mr.interpolation_type = 'SMOOTHSTEP'; mc.data_type = 'RGBA'
    mc.inputs[6].default_value = side or ground; mc.inputs[7].default_value = ground
    L(tc.outputs['Generated'], sep.inputs[0]); L(sep.outputs['Y'], mr.inputs['Value']); L(mr.outputs[0], mc.inputs[0]); L(mc.outputs[2], b.inputs[0])
    L(lp.outputs['Is Transmission Ray'], mx.inputs[0]); L(a.outputs[0], mx.inputs[1]); L(b.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0])
def render(path, w, h):
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.filepath = path; bpy.ops.render.render(write_still=True); print('done', path, flush=True)

def studio(k):
    ground = lin(GROUND[k - 1])
    world(ground, (.05, .05, .05, 1) if k < 4 else (.012, .012, .012, 1), lin('#4a4a48') if k < 4 else None)
    area((-5, -3.5, 3.6), (0, 0, 3.4), (1.3, 8), 420); area((5.2, -2.2, 3.6), (0, 0, 3.4), (.7, 8), 260)
    area((0, -3, 11), (0, 0, 5), (5, 3), 260, (1, .93, .82))
    for x in (-3.4, 3.4):
        l = area((x, 3.2, 2.6), (0, 0, 2.4), (.35, 4.4), 90, (1, .88, .66)); l.visible_diffuse = False
    d = 26.0
    cz, y = 2.95, 14.0; r = min(DISC[k - 1], 1.1) * 6.95 * (d + y) / d; n = 160   # capped: black past the disc draws the glass edges
    o = mesh('disc', [(r * math.cos(2 * math.pi * i / n), y, cz + (cz - 3.47) * y / d + r * math.sin(2 * math.pi * i / n)) for i in range(n)], [tuple(range(n))], emit_mat('disc', lin(GOLD), 1.0), False)
    o.visible_camera = o.visible_shadow = o.visible_diffuse = False
    sc.render.film_transparent = True
    camera((0, -d, 3.47), (0, 0, 3.47), fov=2 * math.atan(3.65 / d))

if mode in ('test', 'still', 'spin'):
    for k in ks:
        for o in list(sc.collection.objects): bpy.data.objects.remove(o)
        studio(k); b = bottle(k)
        if mode == 'spin':
            for i in range(13):
                b.rotation_euler[2] = math.radians(-90 + 15 * i); render(f'{out}/{k}-{i}.png', 400, 960)
        else: render(f'{out}/{k}.png', *((400, 960) if mode == 'test' else (800, 1920)))

def clear():
    for o in list(sc.collection.objects): bpy.data.objects.remove(o)
def vial(k, loc):
    """5 ml tester: straight glass tube, black cap."""
    g = [(0, .0, .27), (.0, .0, .36), (.03, .0, .39)]
    rings = [(z, r) for z, _, r in g] + [(.05, .39), (.3, .39), (1.4, .39), (2.5, .39), (2.55, .39), (2.62, .37), (2.68, .30), (2.92, .30), (2.92, .24), (2.66, .24), (2.56, .32), (2.5, .32), (1.4, .32), (.3, .32), (.18, .32), (.16, .318), (.12, .28), (.12, .05)]
    ps = [mesh('glass', *loft([ring(z, r, r, 2) for z, r in rings]), GLASS), mesh('liquid', *loft([ring(z, r, r, 2) for z, r in ((.118, .05), (.118, .284), (.16, .322), (.18, .324), (.3, .324), (1.3, .324), (2.1, .324), (2.19, .324), (2.199, .323), (2.2, .32), (2.2, .1))]), liquid_mat(k)),
          mesh('cap', *loft([ring(z, r, r, 2) for z, r in ((2.7, .2), (2.7, .38), (2.72, .4), (3.72, .4), (3.76, .385), (3.77, .36), (3.77, .1))]), solid('black', '#0b0b0b', .32))]
    for q in ps: q.location = loc
def floor(color, rough, metal=0, size=80):
    return mesh('floor', [(-size, -size, 0), (size, -size, 0), (size, size, 0), (-size, size, 0)], [(0, 1, 2, 3)], solid('floor', color, rough, metal), False)
def scene_common(ground='#000000'):
    clear(); world(lin(ground), (0, 0, 0, 1)); sc.render.film_transparent = False
def gong(x, y, z, r, strength=1.0):
    n = 200; return mesh('gong', [(x + r * math.cos(2 * math.pi * i / n), y, z + r * math.sin(2 * math.pi * i / n)) for i in range(n)], [tuple(range(n))], emit_mat('gong', lin(GOLD), strength), False)
def lights(p=.55):
    area((-6, -4, 5), (0, 0, 3), (1.4, 9), 700 * p); area((6.5, -3, 4), (0, 0, 3), (.8, 8), 420 * p); area((0, -4, 12), (0, 0, 4), (6, 3), 420 * p, (1, .93, .82))

if mode == 'scene':
    if 'trio' in sys.argv[3]:                             # one bottle steps out of the line
        scene_common(); floor('#050505', .16); gong(0, 9, 3.6, 5.2); lights()
        bottle(5, (-3.1, 3.0, 0), turn=16); bottle(8, (0, -1.2, 0)); bottle(10, (3.1, 3.0, 0), turn=-16)
        camera((0, -21, 4.3), (0, 0, 3.35), fov=.47); render(f'{out}/trio.png', 1080, 1200)
    if 'vials' in sys.argv[3]:
        scene_common(); floor('#050505', .16); gong(0, 2.4, 2.1, 2.95)
        area((-5, -4, 4), (0, 0, 2), (1, 6), 260); area((5.5, -3, 3), (0, 0, 2), (.6, 6), 170); area((0, -3, 9), (0, 0, 2), (6, 2), 170, (1, .93, .82))
        for i, k in enumerate((1, 3, 6, 8, 10)): vial(k, ((i - 2) * 1.02, 0, 0))
        camera((0, -15, 1.95), (0, 0, 1.75), fov=.36); render(f'{out}/vials.png', 1200, 1000)
    if 'macro' in sys.argv[3]:                            # the label from up close
        scene_common(); gong(1.2, 9, 3.2, 5.6); lights(.8); bottle(8, turn=-24)
        camera((-1.1, -11, 3.7), (.05, 0, 2.62), fov=.36, dof=10.3, fstop=1.6); render(f'{out}/macro.png', 1080, 1200)
    if 'og' in sys.argv[3]:                               # link preview: bottle on the right, space for lettering on the left
        scene_common(); floor('#050505', .16); gong(4.4, 9, 3.6, 5.0); lights()
        bottle(8, (3.4, 0, 0)); camera((0, -21, 3.6), (0, 0, 3.4), fov=.36); render(f'{out}/og.png', 1200, 630)
