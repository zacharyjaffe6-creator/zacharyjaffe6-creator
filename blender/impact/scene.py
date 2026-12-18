import bpy, math, sys, os
argv=sys.argv[sys.argv.index('--')+1:]; quoi=argv[0]; out=argv[1]; sombre=len(argv)>2 and argv[2]=='sombre'
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=192; sc.cycles.use_denoising=True
sc.render.film_transparent=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(0.96,0.95,0.94,1); bg.inputs[1].default_value=0.55
def mat(nom, base, metal, rough, tex=None):
    m=bpy.data.materials.new(nom); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=base; b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    if tex:
        t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex)
        m.node_tree.links.new(t.outputs[0], b.inputs['Base Color'])
    return m
def lathe(nom, prof, segs=96):
    import bmesh
    me=bpy.data.meshes.new(nom); ob=bpy.data.objects.new(nom,me); sc.collection.objects.link(ob)
    bm=bmesh.new(); verts=[bm.verts.new((r,0,z)) for r,z in prof]
    for a,b in zip(verts,verts[1:]): bm.edges.new((a,b))
    bmesh.ops.spin(bm, geom=bm.verts[:]+bm.edges[:], axis=(0,0,1), cent=(0,0,0), steps=segs, angle=math.tau, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=True
    ob.modifiers.new('ws','WEIGHTED_NORMAL'); return ob
# sol attrape-ombre
bpy.ops.mesh.primitive_plane_add(size=40); sol=bpy.context.object; sol.is_shadow_catcher=True
def lum(nom, loc, e, sz, rot):
    l=bpy.data.lights.new(nom,'AREA'); l.energy=e; l.size=sz; o=bpy.data.objects.new(nom,l); o.location=loc; o.rotation_euler=rot; sc.collection.objects.link(o)
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam
if quoi=='canette':
    sol.hide_render=True
    r=0.33; h=1.22
    prof=[(0,0),(r*0.78,0),(r*0.92,0.02),(r,0.09),(r,h-0.12),(r*0.9,h-0.03),(r*0.82,h),(r*0.84,h+0.012),(r*0.8,h+0.012),(r*0.78,h-0.01),(0,h-0.01)]
    c=lathe('can',prof)
    c.data.materials.append(mat('alu_noir',(0.02,0.02,0.022,1),0.9,0.24,os.path.join(D,'tex/etiquette.png')))
    # UV cylindrique
    import bmesh
    bm=bmesh.new(); bm.from_mesh(c.data); uv=bm.loops.layers.uv.new()
    for f in bm.faces:
        us=[]
        for lp in f.loops:
            x,y,z=lp.vert.co; u=(math.atan2(x,-y)/math.tau+0.25)%1.0; us.append(u)
        if max(us)-min(us)>0.5: us=[u+1 if u<0.5 else u for u in us]
        for lp,u in zip(f.loops,us): lp[uv].uv=(u, (lp.vert.co.z-0.09)/(h-0.21))
    bm.to_mesh(c.data); bm.free()
    # couvercle alu brossé
    top=lathe('top',[(0,h-0.008),(r*0.78,h-0.008),(r*0.8,h+0.014)])
    top.data.materials.append(mat('alu',(0.8,0.8,0.82,1),1.0,0.22))
    lum('key',(-1.6,-2.4,3.4),520,3.5,(math.radians(60),0,math.radians(-48)))
    lum('rim',(2.4,1.2,1.8),520,1.2,(math.radians(70),0,math.radians(118)))
    lum('fill',(2.0,-2.6,0.8),120,3,(math.radians(80),0,math.radians(38)))
    cam.location=(0,-4.6,0.95); cam.rotation_euler=(math.radians(86),0,0); cam.data.lens=85
    sc.render.resolution_x=900; sc.render.resolution_y=1400
    cam.location.z=0.68; cam.rotation_euler=(math.radians(88.5),0,0)
else:
    # balle 9 mm vue de profil : douille laiton + ogive cuivre
    s=0.1
    prof=[(0,0),(0.48,0),(0.5,0.03),(0.5,0.09),(0.43,0.12),(0.43,0.16),(0.5,0.19),(0.5,1.1)]
    d=lathe('douille',[(a*s,b*s) for a,b in prof])
    d.data.materials.append(mat('laiton',(0.80,0.56,0.24,1),1.0,0.18))
    og=[(0.5,1.06)]+[(0.5*math.cos(t*math.pi/2)**0.7, 1.06+0.95*math.sin(t*math.pi/2)) for t in [i/24 for i in range(1,25)]]
    o=lathe('ogive',[(a*s,b*s) for a,b in [(0,1.06)]+og])
    o.data.materials.append(mat('cuivre',(0.74,0.34,0.18,1),1.0,0.22))
    for ob in (d,o): ob.rotation_euler=(0,math.radians(90),0); ob.location=(-0.1,0,0.06)
    sol.hide_render=True
    bg.inputs[0].default_value=(0.5,0.48,0.46,1); bg.inputs[1].default_value=0.35
    lum('key',(-0.4,-0.8,0.9),14,0.5,(math.radians(45),0,math.radians(-25)))
    lum('rim',(0.4,0.6,0.5),18,0.3,(math.radians(70),0,math.radians(150)))
    lum('bas',(0,-0.6,-0.6),6,0.8,(math.radians(-120),0,0))
    cam.location=(0,-1.2,0.08); cam.rotation_euler=(math.radians(88),0,0); cam.data.lens=100
    sc.render.resolution_x=1200; sc.render.resolution_y=500
if sombre:
    bg.inputs[0].default_value=(0.01,0.01,0.012,1); bg.inputs[1].default_value=1.0
    for o in list(sc.objects):
        if o.type=='LIGHT': bpy.data.objects.remove(o)
    k=1.0 if quoi=='canette' else 0.12
    lum('strip_g',(-2.2*k*(1 if quoi=='canette' else 8),0.6*k*8 if quoi!='canette' else 0.6,1.0*(1 if quoi=='canette' else 0.15)),900*k*k*(1 if quoi=='canette' else 25),0.25*(1 if quoi=='canette' else 0.2),(0,math.radians(-80),math.radians(10)))
    lum('strip_d',(2.2*k*(1 if quoi=='canette' else 8),0.6*k*8 if quoi!='canette' else 0.6,1.0*(1 if quoi=='canette' else 0.15)),1100*k*k*(1 if quoi=='canette' else 25),0.25*(1 if quoi=='canette' else 0.2),(0,math.radians(80),math.radians(-10)))
    lum('haut',(0,-1.0*(1 if quoi=='canette' else 0.15),3.0*(1 if quoi=='canette' else 0.25)),260*(1 if quoi=='canette' else 0.4),2.0*(1 if quoi=='canette' else 0.3),(math.radians(20),0,0))
    for l in sc.objects:
        if l.type=='LIGHT' and l.name.startswith('strip'):
            l.data.shape='RECTANGLE'; l.data.size=0.12 if quoi=='canette' else 0.03; l.data.size_y=3.0 if quoi=='canette' else 0.4
            l.data.color=(1.0,0.86,0.72) if l.name=='strip_d' else (0.75,0.8,1.0)
sc.render.filepath=out; bpy.ops.render.render(write_still=True)
