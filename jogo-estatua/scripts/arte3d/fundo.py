# clareira do baile: fundo fixo 1920x1080, dia e noite
import sys; exec(open('/tmp/w/b/base.py').read())
random.seed(11); modo=sys.argv[1]; esc=float(sys.argv[2]) if len(sys.argv)>2 else 1; am=int(sys.argv[3]) if len(sys.argv)>3 else 64
limpa(); noite=modo=='noite'
S.render.film_transparent=False; S.render.resolution_x=int(1920*esc); S.render.resolution_y=int(1080*esc); S.view_settings.exposure=0
d=bpy.data.cameras.new('c'); d.lens=34; cam=bpy.data.objects.new('c',d); S.collection.objects.link(cam); cam.location=(0,-11,3.1); cam.rotation_euler=(math.radians(86.5),0,0); S.camera=cam
bg=S.world.node_tree.nodes['Background']; bg.inputs[0].default_value=(.10,.13,.38,1) if noite else (.5,.74,1,1); bg.inputs[1].default_value=.55 if noite else .95
def sol(e,cor,rot,ang):
    l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=cor; l.angle=ang; o=bpy.data.objects.new('s',l); S.collection.objects.link(o); o.rotation_euler=rot
sol(1.0 if noite else 4.2,(.55,.65,1) if noite else (1,.9,.72),(math.radians(48),math.radians(-28),0),.12)
# ceu: painel com degrade
def ceu():
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,60,18),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.scale=(170,80,1); m=bpy.data.materials.new('ceu'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; N.remove(N['Principled BSDF']); e=N.new('ShaderNodeEmission'); g=N.new('ShaderNodeTexCoord'); s=N.new('ShaderNodeSeparateXYZ'); r=N.new('ShaderNodeValToRGB'); L.new(g.outputs['Generated'],s.inputs[0]); L.new(s.outputs[1],r.inputs[0]); L.new(r.outputs[0],e.inputs[0]); L.new(e.outputs[0],N['Material Output'].inputs[0]); e.inputs[1].default_value=.9
    C=[(.2,'#6a4fae'),(.36,'#3b3a94'),(.6,'#1b1f5e')] if noite else [(.22,'#fff1c9'),(.33,'#a9e3ff'),(.62,'#3fa8ff')]
    el=r.color_ramp.elements; el[0].position=C[0][0]; el[0].color=hexc(C[0][1]); el[1].position=C[2][0]; el[1].color=hexc(C[2][1]); x=el.new(C[1][0]); x.color=hexc(C[1][1]); o.data.materials.append(m); o.visible_shadow=False; o.visible_diffuse=False
ceu()
def emite(nome,cor,f):
    m=bpy.data.materials.new(nome); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=hexc(cor); b.inputs['Emission Color'].default_value=hexc(cor); b.inputs['Emission Strength'].default_value=f; return m
if noite:
    lua=esfera((-15,50,26),3.2,emite('lua','#fff3cf',1.6)); ES=emite('est','#ffffff',3)
    for i in range(90): esfera((random.uniform(-50,50),55,random.uniform(12,44)),random.uniform(.05,.14),ES,seg=8)
else:
    nv=mat('nv','#ffffff',rug=1,sss=0)
    for cx,cz,q in ((-24,24,1.2),(20,27,1.5),(2,31,.8)):
        for i in range(12): esfera((cx+random.uniform(-5,5)*q,48,cz+random.uniform(0,1.6)*q),(random.uniform(1.4,2.6)*q,1.4*q,random.uniform(1,1.8)*q),nv,seg=24)
# morros
for x,y,z,r,c in ((-20,38,-6,(20,10,14),'#6fbf5a'),(18,42,-6,(24,10,17),'#5fb26a'),(0,30,-7,(20,8,11),'#86cf52')): esfera((x,y,z),r,mat('m'+c,c,rug=.9),seg=64)
# chao com relva
bpy.ops.mesh.primitive_grid_add(x_subdivisions=60,y_subdivisions=60,size=60,location=(0,14,0)); ch=bpy.context.object
for v in ch.data.vertices:
    a=v.co.x; b=v.co.y+14; v.co.z=.25*math.sin(a*.35)*math.cos(b*.3)+max(0,abs(a)-7)*.12+max(0,b-6)*.05
    if math.hypot(a,(b-.0))<5.6: v.co.z=min(v.co.z,-.08)
bpy.ops.object.shade_smooth(); ch.data.materials.append(mat('rel','#5fae36',rug=.9)); ch.data.materials.append(mat('relp','#9be04c',pelo=True,rug=.6))
vg=ch.vertex_groups.new(name='g'); vg.add([v.index for v in ch.data.vertices if -9<v.co.y+14<13 and abs(v.co.x)<13 and math.hypot(v.co.x,(v.co.y+14))>5.0],1,'REPLACE')
p=pelo(ch,comp=.5,n=14000,filhos=26,caos=.1,raiz=.02,grupo='g'); p.material=2; p.clump_factor=.5
# palco redondo de madeira
def palco():
    for i in range(-12,13):
        x=i*.46; L=math.sqrt(max(0,5.5**2-x*x))
        if L<.3: continue
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,0,.14)); o=bpy.context.object; o.scale=(.44,2*L,.22); b=o.modifiers.new('b','BEVEL'); b.width=.035; b.segments=3; o.data.materials.append(random.choice(tab))
    m=mat('borda','#a8642e',rug=.7,bump=5); bpy.ops.mesh.primitive_torus_add(major_radius=5.55,minor_radius=.2,location=(0,0,.12),major_segments=96); bpy.context.object.data.materials.append(m); bpy.ops.object.shade_smooth()
tab=[mat('t%d'%i,c,rug=.5,bump=2.5,brilho=.15) for i,c in enumerate(('#d68f4a','#c98442','#e09d5a','#bd7a3c'))]; palco()
# folhas
def folha(nome,comp,larg,curva,cor,lobo=0):
    me=bpy.data.meshes.new(nome); V=[];Fc=[];n=14
    for i in range(n+1):
        t=i/n; w=larg*math.sin(math.pi*min(1,t*.96+.04))**.75*(1-.35*t); w*=1-(lobo*(i%2)); y=comp*t; z=-curva*t*t*comp
        for k in (-1,-.5,0,.5,1): V.append((w*k,y,z+.18*abs(k)*w))
    for i in range(n):
        for k in range(4): a=i*5+k; Fc.append((a,a+1,a+6,a+5))
    me.from_pydata(V,[],Fc); [setattr(p,'use_smooth',True) for p in me.polygons]; me.materials.append(mat(nome,cor,rug=.35,brilho=.3)); return me
F=[folha('f%d'%i,*a) for i,a in enumerate(((2.4,.62,.35,'#3f9b3a'),(2.2,.5,.5,'#63bd3e'),(2.0,.7,.3,'#2f8a55'),(2.6,.42,.6,'#8fd044')))]
def moita(x,y,z,esc,n=16,tipos=F):
    for i in range(n):
        o=bpy.data.objects.new('f',random.choice(tipos)); S.collection.objects.link(o); o.location=(x+random.uniform(-.3,.3),y+random.uniform(-.3,.3),z); o.rotation_euler=(random.uniform(.25,1.25),random.uniform(-.2,.2),random.uniform(0,6.28)); s=esc*random.uniform(.7,1.15); o.scale=(s,s,s)
for s in (-1,1):
    for x,y,e,n in ((7.3,-1.5,1.05,18),(8.6,1.5,1.5,20),(6.9,4.6,1.15,18),(10.4,5,1.9,20),(4.6,6.9,.95,16),(12,9,2.2,18),(6.4,-4.2,.8,16)): moita(s*x+random.uniform(-.3,.3),y,.3,e,n)
for x in (-2.4,0,2.5): moita(x,8.2,.1,.85,15)
# arvores
tr=mat('tr','#8a5a36',rug=.8,bump=4); cp=[mat('cp%d'%i,c,pelo=True,rug=.55) for i,c in enumerate(('#6cc53f','#4fae48','#93d648'))]
def arvore(x,y,h,r,k):
    for i in range(9): t=i/8; esfera((x+.35*math.sin(t*2.2)*(-1 if x<0 else 1),y,h*t),(.62-.25*t,.62-.25*t,h/10),tr,seg=20)
    for i in range(6):
        a=i*1.05; o=esfera((x+math.cos(a)*r*.75*(i>0),y+math.sin(a)*r*.5*(i>0)-.2,h+r*.45+(i==0)*r*.5+random.uniform(-.3,.3)),r*random.uniform(.62,.85),mat('b','#3d8a35'),seg=24); o.data.materials.append(cp[k]); q=pelo(o,comp=.38,n=900,filhos=22,caos=.16,raiz=.035,seed=i+1); q.material=2
arvore(-9.2,6.5,5.4,2.5,0); arvore(9.6,7.2,5.9,2.7,2); arvore(-5.2,13,5.4,2.3,1); arvore(5.8,14,5.2,2.3,0); arvore(.3,19,5,2.4,2)
# cogumelos e flores
cg=mat('cg','#ff5548',rug=.3,brilho=.6); br=mat('br','#fff4e2',rug=.5)
for x,y,e in ((-6.3,-2.6,.55),(-5.9,-3.1,.35),(6.35,-2.9,.5),(6.9,-3.3,.32),(-6.2,3.5,.5),(6.3,3.1,.45)):
    esfera((x,y,e*.6),(e*.28,e*.28,e*.7),br,seg=20); esfera((x,y,e*1.25),(e*.75,e*.75,e*.5),cg,seg=32); [esfera((x+e*.5*math.cos(a),y-e*.45*abs(math.sin(a)),e*1.5),(e*.11,)*3,br,seg=12) for a in (.3,1.3,2.2,2.9)]
fl=[mat('fl%d'%i,c,rug=.5) for i,c in enumerate(('#ff7ab8','#ffd23a','#ffffff','#b48bff'))]; mi=mat('mi','#ffb52e')
for i in range(46):
    a=random.uniform(0,6.28); R=random.uniform(6.1,8.5); x,y=R*math.cos(a),R*math.sin(a)*.95
    if y>7 or y<-6: continue
    z=.45+max(0,abs(x)-7)*.12; c=random.choice(fl); [esfera((x+.11*math.cos(q*1.256),y-.06,z+.11*math.sin(q*1.256)),(.075,.03,.075),c,seg=10) for q in range(5)]; esfera((x,y-.09,z),(.06,.04,.06),mi,seg=10)
# varal de lampadas e bandeirinhas
po=mat('po','#c98b52',rug=.6); fio=mat('fio','#5a3b28'); bc=[mat('bc%d'%i,c,rug=.6) for i,c in enumerate(('#ff5a5f','#ffc933','#38c0ff','#5fd66a','#ff8ad0'))]; lp=emite('lp','#ffd98a',14 if noite else 5)
def varal(A,B,fl,tipo,n):
    A,B=Vector(A),Vector(B); ant=None
    for i in range(n+1):
        t=i/n; q=A.lerp(B,t); q.z-=fl*4*t*(1-t)
        if ant:
            bpy.ops.mesh.primitive_cylinder_add(radius=.018,depth=(q-ant).length,location=(q+ant)/2,rotation=(q-ant).to_track_quat('Z','Y').to_euler(),vertices=8); bpy.context.object.data.materials.append(fio)
        if 0<i<n:
            if tipo=='luz': esfera((q.x,q.y,q.z-.14),(.1,.1,.14),lp,seg=16)
            else:
                me=bpy.data.meshes.new('b'); me.from_pydata([(-.2,0,0),(.2,0,0),(.2,-.03,-.5),(0,-.02,-.34),(-.2,-.03,-.5)],[],[(0,1,2,3,4)]); me.materials.append(bc[i%5]); o=bpy.data.objects.new('b',me); S.collection.objects.link(o); o.location=q; o.rotation_euler=(random.uniform(-.15,.15),random.uniform(-.1,.1),random.uniform(-.25,.25))
        ant=q
for s in (-1,1): bpy.ops.mesh.primitive_cylinder_add(radius=.13,depth=6.6,location=(s*6.6,3.2,3.3),vertices=24); bpy.context.object.data.materials.append(po); esfera((s*6.6,3.2,6.65),.22,bc[1],seg=24)
varal((-6.6,3.1,6.5),(6.6,3.1,6.5),1.0,'luz',19); varal((-6.6,3.0,6.1),(0,5.5,6.6),.7,'b',13); varal((0,5.5,6.6),(6.6,3.0,6.1),.7,'b',13)
if noite:
    for x,y,z,c in ((-6,1,5,(1,.55,.25)),(6,1,5,(1,.45,.55)),(0,3,5.5,(1,.75,.4)),(0,-5,6,(.75,.6,1))): luz((x,y,z),340,1.5,c,(0,0,0))
salva('fundo_'+modo,am)
