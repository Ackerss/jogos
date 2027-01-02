import sys; src=open('/tmp/w/b/bichos.py').read().split("if __name__")[0]; exec(src)
def elefante():
    cena(6.2); pl=mat('s','#8fa9d6','#a9bfe6',[(0,-.55,.5,.5)],rug=.6,bump=9); rosa=mat('r','#ffb0c4',rug=.6,bump=5)
    h=funde([esfera((0,0,.1),(1.15,1,1.12),pl),esfera((0,-.45,-.45),(.72,.75,.72),pl),esfera((-.5,-.2,-.5),(.55,.6,.5),pl),esfera((.5,-.2,-.5),(.55,.6,.5),pl),esfera((-.42,-.1,.75),(.6,.6,.5),pl),esfera((.42,-.1,.75),(.6,.6,.5),pl)],.045,8)
    for s in (-1,1):
        d=lambda c:Vector((c.x,c.y+.28*c.x*c.x*1.2,c.z*(1-.18*c.x*s)))
        esfera((s*1.72,.35,.12),(1.12,.17,1.28),pl,rot=(0,s*-.12,s*.28),defo=d); esfera((s*1.72,.2,.08),(.88,.15,1.02),rosa,rot=(0,s*-.12,s*.28),defo=d)
    t=mat('t','#fff6e0',rug=.25,brilho=.5)
    for s in (-1,1): esfera((s*.52,-.85,-1.02),(.12,.14,.3),t,rot=(.5,s*-.25,0))
    c=mat('c','#e2453c',rug=.3,brilho=.7); bpy.ops.mesh.primitive_torus_add(major_radius=1.3,minor_radius=.09,location=(0,.1,.25),rotation=(math.pi/2,0,0),major_segments=64); o=bpy.context.object; o.scale=(1,1.0,1); bpy.ops.object.shade_smooth(); o.data.materials.append(c)
    a=mat('a','#2b2f45',rug=.35,brilho=.5)
    for s in (-1,1): esfera((s*1.24,-.2,-.05),(.3,.36,.42),c); esfera((s*1.3,-.42,-.05),(.2,.2,.3),a)
    salva('elefante',64)
def tromba():
    cena(1.2); pl=mat('s','#8fa9d6',rug=.6,bump=9); esfera((0,0,0),(.5,.5,.5),pl); salva('tromba',48)
def elecorpo():
    cena(4.4); pl=mat('s','#8fa9d6',rug=.6,bump=6); esfera((0,.2,-1),(1.5,1,1.9),pl); esfera((0,-.2,-1.2),(1.0,.8,1.4),mat('b','#a9bfe6',rug=.6,bump=6)); salva('elecorpo',40)
def balde():
    cena(2.6); v=mat('v','#ff4f58',rug=.3,brilho=.6); a=mat('a','#ffd23a',rug=.3,brilho=.5); S.camera.location=(0,-12,3.2); S.camera.rotation_euler=(math.pi/2-.26,0,0)
    bpy.ops.mesh.primitive_cone_add(vertices=64,radius1=.62,radius2=.9,depth=1.35,end_fill_type='NOTHING',location=(0,0,0)); o=bpy.context.object; o.data.materials.append(v); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.06; bpy.ops.object.shade_smooth()
    for z,r in ((.66,.91),(-.62,.65),(.1,.79)): bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.055 if z!=.1 else .07,location=(0,0,z),major_segments=64); o=bpy.context.object; o.data.materials.append(a); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_torus_add(major_radius=.9,minor_radius=.045,location=(0,0,.66),rotation=(math.pi/2-.25,0,0),major_segments=64); o=bpy.context.object; o.scale=(1,.62,1); o.data.materials.append(mat('m','#e9edf5',rug=.2,brilho=.6)); bpy.ops.object.shade_smooth()
    esfera((0,0,.45),(.82,.82,.05),mat('w','#4fc3ff',rug=.05,brilho=1)); salva('balde',48)
def mesa():
    cena(5.6); S.camera.location=(0,-12,3.6); S.camera.rotation_euler=(math.pi/2-.29,0,0)
    w=mat('w','#b8763f',rug=.6,bump=3); w2=mat('w2','#e8b071',rug=.55,bump=12); cx=mat('cx','#2f3350',rug=.5); am=mat('am','#ffc933',rug=.3,brilho=.4)
    for i in range(9):
        x=(i-4)*.43; bpy.ops.mesh.primitive_cylinder_add(radius=.225,depth=1.35,location=(x,.1*abs(i-4)**1.3*.35,-.5),vertices=40); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(w); esfera((x,.1*abs(i-4)**1.3*.35,.17),(.2,.2,.02),w2)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,.45,.28)); o=bpy.context.object; o.scale=(4.2,1.3,.16); b=o.modifiers.new('b','BEVEL'); b.width=.07; b.segments=5; o.data.materials.append(w2)
    for s in (-1,1):
        bpy.ops.mesh.primitive_cylinder_add(radius=.58,depth=.08,location=(s*1.2,.3,.42),vertices=64); bpy.context.object.data.materials.append(mat('d%d'%s,'#1f2233',rug=.25,brilho=.8))
        bpy.ops.mesh.primitive_cylinder_add(radius=.2,depth=.1,location=(s*1.2,.3,.43),vertices=48); bpy.context.object.data.materials.append(mat('r%d'%s,'#ff5a7a' if s<0 else '#38c8ff',rug=.3))
        bpy.ops.mesh.primitive_cube_add(size=1,location=(s*2.28,.2,-.35)); o=bpy.context.object; o.scale=(.95,.9,1.65); b=o.modifiers.new('b','BEVEL'); b.width=.12; b.segments=6; o.data.materials.append(cx)
        for z,r in ((-.62,.34),(.1,.22)):
            bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.05,location=(s*2.28,-.26,z),rotation=(math.pi/2,0,0),major_segments=48); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(am); esfera((s*2.28,-.24,z),(r*.95,.08,r*.95),mat('k','#14161f',rug=.4)); esfera((s*2.28,-.3,z),(r*.4,.08,r*.4),am)
    for x,c in ((-.3,'#ff5a7a'),(-.1,'#ffc933'),(.1,'#5fe08a'),(.3,'#38c8ff')): esfera((x,-.02,.42),(.07,.07,.06),mat('b'+c,c,rug=.2,brilho=.7))
    # estrela na frente
    import bmesh
    me=bpy.data.meshes.new('e'); bm=bmesh.new(); vs=[bm.verts.new((math.sin(i*math.pi/5)*(.42 if i%2==0 else .2),0,math.cos(i*math.pi/5)*(.42 if i%2==0 else .2))) for i in range(10)]; bm.faces.new(vs); bm.to_mesh(me); o=bpy.data.objects.new('e',me); S.collection.objects.link(o); o.location=(0,-.2,-.5); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.12; m.offset=0; b=o.modifiers.new('b','BEVEL'); b.width=.045; b.segments=5; o.data.materials.append(am)
    salva('mesa',56)
def galinha():
    cena(3); br=mat('b','#ffffff',pelo=True,rug=.7); bl=mat('bl','#ffffff'); vm=mat('v','#f0383e',rug=.35,brilho=.4); lj=mat('l','#ffab2e',rug=.4,brilho=.3)
    o=funde([esfera((0,0,-.2),(.75,.55,.6),bl),esfera((.5,0,.45),(.34,.32,.42),bl),esfera((.28,0,.1),(.45,.4,.5),bl),esfera((-.65,0,.15),(.28,.3,.45),bl,rot=(0,-.6,0))],.04,8); peludo(o,br,comp=.09,n=4000,filhos=35)
    for x,z in ((.38,.93),(.52,.98),(.66,.92)): esfera((x,0,z),(.11,.07,.15),vm)
    esfera((.76,-.16,.24),(.07,.06,.13),vm); esfera((.92,-.05,.48),(.17,.08,.09),lj,rot=(0,.15,0)); a=esfera((-.1,-.52,-.15),(.42,.12,.3),bl,rot=(0,.3,0)); peludo(a,br,comp=.09,n=1500,filhos=30)
    p=mat('p','#15161c',rug=.1,brilho=1); esfera((.62,-.3,.56),(.07,.05,.09),p); salva('galinha',40)
def galinha_pe():
    cena(1); lj=mat('l','#ffab2e',rug=.4,brilho=.3); bpy.ops.mesh.primitive_cylinder_add(radius=.05,depth=.5,location=(0,0,.1)); bpy.context.object.data.materials.append(lj)
    for a in (-.1,.1,.24): esfera((a*.8+.05,-.05,-.17),(.14,.06,.05),lj)
    salva('galinha_pe',32)
def peixe():
    cena(2.4); pl=mat('s','#ff8a2e','#ffe9b0',[(0.1,-.3,.7,.22)],rug=.25,brilho=.7); esfera((0.1,0,0),(.75,.3,.48),pl); f=mat('f','#ff5a4a',rug=.3,brilho=.5)
    esfera((-.8,0,.18),(.34,.08,.2),f,rot=(0,.7,0)); esfera((-.8,0,-.18),(.34,.08,.2),f,rot=(0,-.7,0)); esfera((.05,0,.5),(.35,.07,.2),f,rot=(0,.2,0)); esfera((.0,-.3,-.08),(.2,.05,.13),f,rot=(0,.5,0))
    b=mat('b','#ffffff',rug=.1,brilho=1); p=mat('p','#15161c',rug=.1,brilho=1); esfera((.45,-.24,.12),(.16,.08,.17),b); esfera((.48,-.31,.12),(.09,.05,.1),p); esfera((.82,-.05,-.05),(.07,.09,.1),f); salva('peixe',40)
def gosma():
    random.seed(4); cena(3.2); pl=mat('s','#7be02a',rug=.08,brilho=1,sss=.3); P=[esfera((0,0,.45),(1.0,.8,.38),pl)]
    for i in range(9): x=-.92+i*.23; L=random.choice((.25,.5,.75,.4)); P+= [esfera((x,-.35*math.sqrt(max(0,1-x*x))-.2,.3-L*j/5),(.14-.008*j,)*3,pl,seg=20) for j in range(6)]
    funde(P,.035,5); salva('gosma',48)
def espuma():
    random.seed(7); cena(3.2); pl=mat('s','#f4fbff',rug=.35,brilho=.5,sss=.2)
    for i in range(75): a=random.uniform(0,6.28); q=math.sqrt(random.random()); r=random.uniform(.16,.36); esfera((q*math.cos(a)*.95,q*math.sin(a)*.6-.15,.25+ (1-q)*.55+random.uniform(-.1,.1)),(r,)*3,pl,seg=24)
    salva('espuma',48)
def pato():
    cena(2.4); am=mat('a','#ffd21f',rug=.2,brilho=.7); lj=mat('l','#ff7f27',rug=.25,brilho=.5); funde([esfera((0,0,-.3),(.72,.6,.45),am),esfera((.3,-.05,.35),(.4,.38,.4),am),esfera((-.6,0,-.05),(.25,.25,.2),am,rot=(0,.6,0))],.03,6); esfera((.72,-.1,.3),(.2,.17,.08),lj); p=mat('p','#15161c',rug=.1,brilho=1); esfera((.45,-.38,.46),(.07,.05,.09),p); esfera((-.1,-.52,-.25),(.35,.12,.2),am,rot=(0,-.3,0)); salva('pato',40)
for f in sys.argv[1:]: globals()[f]()
