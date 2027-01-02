from kit import *
import bmesh
def bola(ouro=False,i=0,n=12,gig=False):
    # icosaedro truncado inflado: gomos de verdade, com costura
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1); o=bpy.context.object; bm=bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.bevel(bm,geom=bm.verts[:],offset_type='PERCENT',offset=33.333,segments=1,affect='VERTICES'); bm.normal_update()
    F=[([v.co.copy() for v in f.verts]) for f in bm.faces]; bm.free(); bpy.data.objects.remove(o)
    cor=('#ffffff','#22262e') if not ouro else ('#ffcf3a','#c26a00')
    M=[mat(c,.32 if not ouro else .18,brilho=.5,metal=.0 if not ouro else .85,bump=.08,esc=120) for c in cor]; L=[]
    for vs in F:
        c=sum(vs,Vector())/len(vs); k=len(vs); V=[];Q=[]; R=9; S=8
        for r in range(R+1):
            t=r/R*.965
            for a in range(k*S):
                e=a//S; u=(a%S)/S; p=vs[e].lerp(vs[(e+1)%k],u); q=c.lerp(p,t).normalized(); h=1-.035*max(0,(t-.80)/.165)**3; V.append(q*h)
        m=k*S
        for r in range(R):
            for a in range(m): b=(a+1)%m; Q.append((r*m+a,r*m+b,(r+1)*m+b,(r+1)*m+a))
        L.append(liso(malha(V,Q,M[1 if k==5 else 0])))
    L.append(esf((0,0,0),.962,mat('#50545c' if not ouro else '#8a4a00',.7)))
    g=grupo(L); g.rotation_mode='AXIS_ANGLE'; g.rotation_axis_angle=(i/n*math.tau,.93,.25,.28); return g
def praia():
    cs=['#ff3f5e','#ffffff','#ffc21f','#ffffff','#21b5e8','#ffffff']; L=[]
    for k in range(6):
        V=[];Q=[];A,B=14,28
        for a in range(A+1):
            for b in range(B+1):
                f=(k+a/A)/6*math.tau; t=b/B*math.pi; V.append((math.sin(t)*math.cos(f),math.sin(t)*math.sin(f),math.cos(t)))
        for a in range(A):
            for b in range(B): i=a*(B+1)+b; Q.append((i,i+1,i+B+2,i+B+1))
        L.append(liso(malha(V,Q,mat(cs[k],.22,brilho=1))))
    L.append(esf((0,0,.975),(.17,.17,.05),mat('#ffffff',.3,brilho=1))); g=grupo(L); g.rotation_euler=(1.0,.35,.5); return g
def creme(p,R,h,m,rng,voltas=3):
    L=[]
    for v in range(voltas):
        r=R*(1-v/voltas); k=max(1,int(r*13)); 
        for a in range(k): f=a/k*math.tau+v*.5; L.append(esf((p[0]+math.cos(f)*r*.86,p[1]-h*v*.55,p[2]+math.sin(f)*r*.86),(.19,.17,.19),seg=20))
    L.append(esf((p[0],p[1]-h*voltas*.55,p[2]),(.2,.2,.2),seg=20)); return funde(L,m,.022,6)
def torta():
    L=[cil((0,.22,0),(0,-.02,0),.80,mat('#c7cdd6',.3,metal=.7),.97,64,.02)]
    L+= [esf((math.cos(a)*.93,-.03,math.sin(a)*.93),(.125,.11,.125),mat('#dc9a48',.6,bump=.4,esc=18,var=.2),seg=24) for a in [i/26*math.tau for i in range(26)]]
    cr=mat('#fff3dc',.45,sss=.25); L.append(esf((0,-.03,0),(.9,.14,.9),mat('#ff6f8f',.3,brilho=.5)))
    for i in range(10): a=i/10*math.tau; L.append(creme((math.cos(a)*.66,-.08,math.sin(a)*.66),.16,.16,cr,None,2))
    L.append(creme((0,-.10,0),.36,.2,cr,None,3)); L.append(esf((0,-.62,.02),.17,mat('#e0162e',.1,brilho=1)))
    L.append(funde(tubo([(0,-.72,.12),(.05,-.72,.30),(.16,-.70,.42)],.018,8),mat('#4c7a2a',.6),.008,3)); rnd=random.Random(3); cs=['#ff4f6d','#29b6f6','#ffd23a','#66d17a']
    for i in range(46):
        a=rnd.random()*math.tau; r=rnd.uniform(.40,.56); q=(math.cos(a)*r,-.17,math.sin(a)*r); L.append(caixa(q,(.07,.022,.022),mat(rnd.choice(cs),.4),(rnd.random()*3,rnd.random()*3,rnd.random()*3),.01,2))
    g=grupo(L); g.rotation_euler=(.22,0,0); return g
def gal(asa,modo='voa'):
    b=mat('#fffaf0',.85,.5,bump=.35,esc=22); v=mat('#e8212f',.4,brilho=.3); a=mat('#ffa61e',.4,brilho=.3); L=[]
    if modo=='vidro':
        L.append(funde([esf((0,.1,-.05),(.80,.18,.72)),esf((0,.0,.28),(.60,.16,.52))],b,.022,8))
        for s in(-1,1):
            L.append(funde(tubo([(s*.62,.1,.10),(s*.95,.06,.42),(s*1.05,.05,.72)],[.17,.15,.10])+tubo([(s*.70,.1,.05),(s*1.08,.06,.20)],[.15,.10])+tubo([(s*.7,.1,0),(s*1.02,.06,-.06)],[.14,.09]),b,.022,6))
            L.append(esf((s*.25,-.14,.38),(.235,.06,.25),mat('#ffffff',.15,brilho=1))); L.append(esf((s*.20,-.20,.36),(.085,.03,.095),mat('#20130f',.08,brilho=1))); L.append(funde(tubo([(s*.30,0,-.62),(s*.36,-.05,-.82)],.045)+[x for d in(-1,0,1) for x in tubo([(s*.36,-.06,-.82),(s*.36+d*.16,-.1,-.98)],[.045,.035])],a,.014,4))
        L.append(esf((0,-.20,.12),(.22,.06,.13),a)); L.append(esf((0,-.24,.085),(.15,.04,.035),mat('#7a1620',.5))); L+= [esf((s*.07,-.19,-.10),(.075,.05,.13),v) for s in(-1,1)]
        L.append(funde([esf((x,.05,z),(.11,.08,r)) for x,z,r in((-.17,.80,.14),(0,.88,.19),(.17,.80,.14))],v,.016,4)); return grupo(L)
    L.append(funde([esf((0,.18,-.14),(.50,.58,.46)),esf((0,-.20,.20),(.33,.33,.38)),esf((0,-.30,.42),(.315,.30,.30))],b,.022,10)); H=Vector((0,-.32,.45))
    L.append(funde([esf((d*.1,.62,.15+abs(d)*-.05),(.10,.28,.26)) for d in(-2,-1,0,1,2)],b,.022,5))
    for s in(-1,1):
        up=asa; r=Vector((s*.40,.10,.06)); pts=[]
        for k,(l,w) in enumerate(((.95,.13),(.82,.13),(.64,.13),(.45,.12))):
            an=up+(-.28*k); pts+=tubo([r+Vector((0,.05*k,-.05*k)),r+Vector((s*math.cos(an)*l*.55,.05*k,math.sin(an)*l*.55)),r+Vector((s*math.cos(an)*l,.06*k,math.sin(an)*l))],[.13,w,.055],6)
        L.append(funde(pts,b,.022,6)); L+=[esf(H+Vector((s*.135,-.235,.05)),(.125,.085,.135),mat('#ffffff',.15,brilho=1)),esf(H+Vector((s*.120,-.305,.05)),(.062,.035,.072),mat('#20130f',.08,brilho=1)),esf(H+Vector((s*.10,-.338,.078)),(.02,.01,.022),mat('#ffffff',.3,emite=1))]
        L.append(toro(H+Vector((s*.140,-.215,.05)),.145,.03,mat('#3b6fe0',.3,brilho=.6),(math.pi/2,0,s*-.25)))
        L.append(funde(tubo([(s*.20,.1,-.5),(s*.24,-.22,-.66)],.04)+[x for d in(-1,0,1) for x in tubo([(s*.24,-.22,-.66),(s*.24+d*.12,-.40,-.60)],[.04,.028])],a,.014,4))
    L.append(cil(H+Vector((0,-.25,-.065)),H+Vector((0,-.54,-.10)),.105,a,.012,24)); L.append(esf(H+Vector((0,-.32,-.15)),(.06,.08,.045),mat('#d9661a',.4))); L+=[esf(H+Vector((s*.045,-.27,-.235)),(.05,.045,.095),v) for s in(-1,1)]
    # capacete de aviador
    cap=mat('#9a5a2c',.55,bump=.3,esc=60); L.append(funde([esf(H+Vector((0,.05,.06)),(.335,.30,.30))],cap,.02,4)); L.append(toro(H+Vector((0,-.03,.06)),.325,.032,mat('#7a431e',.5),(math.pi/2-.35,0,0)))
    L.append(funde([esf(H+Vector((0,y,z)),(.05,.10,r)) for y,z,r in((-.14,.36,.12),(0,.42,.15),(.14,.38,.12))],v,.016,4)); return grupo(L)
def ovo():
    o=esf((0,0,0),1,mat('#fff0dc',.4,sss=.2,brilho=.2)); 
    for v in o.data.vertices:
        z=v.co.z; k=1-.16*z; v.co.x*=.76*k; v.co.y*=.76*k
    return grupo([o])
def frito(s=1):
    r=random.Random(s); c=mat('#fffdf6',.18,brilho=1,sss=.3); L=[esf((0,0,0),(.55,.05,.5))]
    for i in range(9): a=i/9*math.tau+r.uniform(-.2,.2); d=r.uniform(.42,.62); L.append(esf((math.cos(a)*d,0,math.sin(a)*d),(r.uniform(.2,.32),.05,r.uniform(.2,.3)),seg=24))
    L+= tubo([(.1,0,-.5),(.12,0,-.85)],[.12,.10])
    return grupo([funde(L,c,.02,6),esf((.03,-.06,.04),(.27,.17,.27),mat('#ffae12',.12,brilho=1,sss=.15))])
def splat(s,cor='#fff3dc',cereja=True,n=13):
    r=random.Random(s); m=mat(cor,.4,sss=.25,brilho=.15); L=[esf((0,0,0),(.52,.16,.48))]
    for i in range(n):
        a=i/n*math.tau+r.uniform(-.15,.15); d=r.uniform(.50,.95); w=r.uniform(.07,.14); L+=tubo([(0,0,0),(math.cos(a)*d*.6,0,math.sin(a)*d*.6),(math.cos(a)*d,0,math.sin(a)*d)],[.2,w*.8,w],8)
    for i in range(14): a=r.random()*math.tau; d=r.uniform(.1,.42); L.append(esf((math.cos(a)*d,-.10,math.sin(a)*d),(.13,.09,.13),seg=20))
    O=[funde(L,m,.02,7)]
    for i in range(9): a=r.random()*math.tau; d=r.uniform(.72,.98); O.append(esf((math.cos(a)*d,0,math.sin(a)*d),[r.uniform(.03,.06)]*3,m))
    if cereja: O.append(esf((.10,-.22,.10),.13,mat('#e0162e',.1,brilho=1)))
    if cereja:
        cs=['#ff4f6d','#29b6f6','#ffd23a','#66d17a']
        for i in range(26): a=r.random()*math.tau; d=r.uniform(.1,.45); O.append(caixa((math.cos(a)*d,-.2,math.sin(a)*d),(.07,.024,.024),mat(r.choice(cs),.4),(r.random()*3,r.random()*3,r.random()*3),.01,2))
    return grupo(O)
def neve():
    return grupo([funde([esf((0,0,0),.93)]+[esf(Vector((random.Random(i).gauss(0,1),random.Random(i+50).gauss(0,1),random.Random(i+99).gauss(0,1))).normalized()*.78,.24,seg=16) for i in range(40)],mat('#f4faff',.8,sss=.3,bump=.5,esc=14),.03,5)])
def bexiga(cor='#22b8f0'):
    o=esf((0,0,0),1,mat(cor,.08,brilho=1,sss=.35))
    for v in o.data.vertices:
        z=v.co.z
        if z>0: v.co.x*=1-.34*z**2; v.co.y*=1-.34*z**2; v.co.z*=1.12
    return grupo([o,cil((0,0,1.06),(0,0,1.22),.05,mat(cor,.2,brilho=1),.13,24,.01),toro((0,0,1.08),.06,.03,mat('#ffffff',.5))])
def melancia(pedaco=False):
    if pedaco:
        V=[];m1=mat('#ff3f4c',.35,bump=.2,sss=.2);L=[cil((0,.14,0),(0,-.14,0),.86,m1,None,64,.03),cil((0,.15,0),(0,-.13,0),.93,mat('#f3ffd8',.5),None,64,.03),cil((0,.16,0),(0,-.12,0),1.0,mat('#2c8a3c',.4,brilho=.4),None,64,.03)]
        for i in range(12): a=i/12*math.tau; L.append(esf((math.cos(a)*.52,-.15,math.sin(a)*.52),(.04,.02,.065),mat('#2a1510',.2,brilho=1),(0,-a+math.pi/2,0)))
        g=grupo(L); g.rotation_euler=(.2,0,0); return g
    o=esf((0,0,0),(1.0,.86,.86),seg=96); m=mat('#3fa34a',.3,brilho=.6); o.data.materials.append(m); nt=m.node_tree; w=nt.nodes.new('ShaderNodeTexWave'); w.bands_direction='Z'; w.inputs['Scale'].default_value=1.55; w.inputs['Distortion'].default_value=3.2; w.inputs['Detail Scale'].default_value=2.5; tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],w.inputs['Vector']); cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.42; cr.color_ramp.elements[0].color=(*hexa('#1c6b2e'),1); cr.color_ramp.elements[1].position=.6; cr.color_ramp.elements[1].color=(*hexa('#7fd35d'),1); nt.links.new(w.outputs['Fac'],cr.inputs[0]); nt.links.new(cr.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); g=grupo([o]); g.rotation_euler=(0,.5,0); return g
def luva(c1,c2,fechada=False):
    # costas da mao direita, dedos para cima, polegar para a esquerda (lado de dentro)
    a=mat(c1,.6,.08,bump=.12,esc=70); b=mat(c2,.5,.06,bump=.1,esc=70); p=mat('#ffffff',.55); L=[]
    L.append(funde([esf((0,0,-.05),(.46,.20,.44)),esf((0,.0,.18),(.47,.18,.26))],a,.02,6))
    ds=[(-.345,.20,.72,.125,.12),(-.115,.24,.90,.135,.03),(.12,.22,.85,.13,-.05),(.345,.14,.66,.115,-.16)]
    for x,z0,z1,r,t in ds:
        z1=z1 if not fechada else z0+.34
        L.append(funde(tubo([(x,-.0,z0),(x-t*.35,(-.03 if not fechada else .02),(z0+z1)/2),(x-t*.9,(.02 if not fechada else .2),z1)],[r,r*1.06,r*.95],8),a,.018,6))
        k=Vector((x-t*.35,-r*(1.02 if not fechada else .8),(z0+z1)/2)); L.append(funde(tubo([k+Vector((t*.2,0,-.13)),k+Vector((-t*.25,.0,.13))],[.065,.06],6),b,.014,5))
    L.append(funde(tubo([(-.34,0,-.18),(-.60,-.02,.02),(-.72,0,.26)] if not fechada else [(-.34,0,-.18),(-.50,.05,.02),(-.44,.16,.2)],[.15,.145,.12],8),a,.018,6))
    L.append(funde([esf((0,-.16,-.04),(.30,.09,.27))],b,.016,5)); V=[]
    for i in range(10): an=i/10*math.tau+math.pi/2; rr=.20 if i%2==0 else .095; V.append((math.cos(an)*rr,-.235,math.sin(an)*rr-.04))
    L.append(malha(V+[(0,-.29,-.04)],[(i,(i+1)%10,10) for i in range(10)],p))
    L.append(cil((0,0,-.68),(0,0,-.36),.335,b,.36,48,.05)); L.append(toro((0,0,-.68),.315,.05,p)); L.append(caixa((.02,-.34,-.52),(.34,.06,.17),p,b=.03)); return grupo(L)
def manga(c1,c2):
    L=[cil((0,0,-1),(0,0,1),.5,mat(c1,.7,.08,bump=.15,esc=60),None,64)]; L+=[cil((0,0,z),(0,0,z+.16),.508,mat(c2,.7,.08),None,64) for z in(-.42,.10)]; return grupo(L)
def junta(c1): return grupo([esf((0,0,0),.5,mat(c1,.7,.08,bump=.15,esc=60))])
def costas(c1,c2,bone,cabelo,num=1):
    cam=mat(c1,.7,.08,bump=.15,esc=70); cb=mat(cabelo,.55,.3,bump=.6,esc=26); pele=mat('#eebb95',.6,sss=.2); L=[funde([esf((0,0,-.35),(.62,.36,.62)),esf((-.42,0,-.02),(.30,.27,.27)),esf((.42,0,-.02),(.30,.27,.27)),esf((0,0,-.95),(.60,.36,.6))],cam,.025,10)]
    L.append(toro((0,0,.20),.215,.06,mat(c2,.7))); L.append(cil((0,0,.1),(0,0,.45),.17,pele)); H=Vector((0,-.02,.72)); L.append(esf(H,(.44,.42,.43),pele))
    L.append(funde([esf(H+Vector((0,-.07,.02)),(.47,.42,.43))]+[esf(H+Vector((math.sin(a)*.40,-.30*math.cos(a),-.30+.03*(i%2))),(.11,.11,.17)) for i,a in enumerate([(k-3.5)*.36 for k in range(8)])],cb,.02,7))
    for s in(-1,1): L+=[esf(H+Vector((s*.45,.0,-.04)),(.07,.09,.11),pele),*([] if num==2 else [funde(tubo([H+Vector((s*.34,-.16,-.22)),H+Vector((s*.54,-.18,-.24)),H+Vector((s*.62,-.18,-.50)),H+Vector((s*.56,-.18,-.70))],[.10,.14,.13,.05]),cb,.02,7),toro(H+Vector((s*.42,-.17,-.22)),.085,.045,mat('#ff5fa2',.5),(0,math.pi/2,0))])]
    L.append(funde([esf(H+Vector((0,0,.12)),(.49,.45,.38))],mat(bone,.6,.08,bump=.15,esc=70),.02,4)); L.append(esf(H+Vector((0,0,.51)),.055,mat(c2,.5))); L.append(toro(H+Vector((0,-.0,.10)),.478,.035,mat(c2,.6)))
    if num==1: L+=[caixa((0,-.46,-.42),(.13,.06,.44),mat('#ffffff',.5),b=.02),caixa((-.09,-.46,-.255),(.17,.06,.10),mat('#ffffff',.5),(0,-.6,0),.02)]
    else:
        pts=[(-.14,-.45,-.26),(-.06,-.455,-.18),(.07,-.455,-.18),(.14,-.45,-.27),(.08,-.46,-.40),(-.06,-.46,-.52),(-.15,-.455,-.62),(.0,-.46,-.62),(.16,-.455,-.62)]; L.append(funde(tubo(pts,.055,8),mat('#ffffff',.5),.012,3))
    return grupo(L)
def canhao():
    r=mat('#e23b3b',.3,brilho=.7); o=mat('#ffc21f',.3,brilho=.6); az=mat('#2a62d9',.35,brilho=.5); L=[]
    d=Vector((0,-.62,.50)).normalized(); b=Vector((0,.35,.55)); f=b+d*1.15; L+=[cil(b,f,.44,r,.40,64,.03),esf(b,.45,r)]
    for t in(.25,.95): 
        c=b.lerp(f,t); x=toro(c,.445-.035*t,.05,o); x.rotation_mode='QUATERNION'; x.rotation_quaternion=d.to_track_quat('Z','Y')
    x=toro(f,.40,.085,o); x.rotation_mode='QUATERNION'; x.rotation_quaternion=d.to_track_quat('Z','Y'); L.append(cil(f-d*.02,f+d*.012,.35,mat('#15171c',.9)))
    for s in(-1,1):
        L+=[toro((s*.58,.2,.42),.36,.07,az,(0,math.pi/2,0)),cil((s*.50,.2,.42),(s*.68,.2,.42),.11,o,None,32,.02)]+[cil((s*.58,.2+math.cos(a)*.35,.42+math.sin(a)*.35),(s*.58,.2-math.cos(a)*.35,.42-math.sin(a)*.35),.035,o) for a in(0,1.05,2.1)]
    for a in range(5):
        st=f+d*.0; 
    return grupo([q for q in bpy.context.scene.objects if q.type=='MESH'])
def trofeu(cor):
    m=mat(cor,.16,metal=1); L=[cil((0,0,-.95),(0,0,-.72),.42,mat('#3a2a5c',.3,brilho=.6),.38,64,.03),cil((0,0,-.72),(0,0,-.34),.09,m,.13,48),esf((0,0,-.5),(.15,.15,.09),m)]
    pr=[(0,-.36),(.20,-.34),(.38,-.18),(.48,.10),(.53,.48),(.56,.56),(.50,.56),(.47,.45),(.40,.12),(0,.0)]; V=[];Q=[];n=64
    for r,z in pr:
        for a in range(n): f=a/n*math.tau; V.append((math.cos(f)*r,math.sin(f)*r,z))
    for i in range(len(pr)-1):
        for a in range(n): b=(a+1)%n; Q.append((i*n+a,i*n+b,(i+1)*n+b,(i+1)*n+a))
    t=liso(malha(V,Q,m)); q=t.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=2; L.append(t)
    for s in(-1,1): L.append(funde(tubo([(s*.47,0,.42),(s*.72,0,.44),(s*.82,0,.24),(s*.70,0,-.02),(s*.38,0,-.14)],.055,10),m,.014,4))
    st=[]; 
    for i in range(10): a=i/10*math.tau+math.pi/2; r=.20 if i%2==0 else .09; st.append((math.cos(a)*r,math.sin(a)*r+.14))
    V=[(x,-.50,z) for x,z in st]+[(0,-.60,.14)]; L.append(malha(V,[(i,(i+1)%10,10) for i in range(10)],mat('#ffffff',.3,brilho=1))); return grupo(L)
T={}
for i in range(10): T[f'bola_{i}']=(lambda i=i:bola(False,i,10),256,2.06); T[f'ouro_{i}']=(lambda i=i:bola(True,i,10),256,2.06)
for i,a in enumerate((1.05,.5,-.05,-.55)): T[f'galinha_{i}']=(lambda a=a:gal(a),440,2.75)
T.update(gal_vidro=(lambda:gal(0,'vidro'),540,2.55),praia=(praia,560,2.05),torta=(torta,420,2.3),ovo=(ovo,200,2.1),frito=(frito,460,2.1),splat_1=(lambda:splat(1),640,2.15),splat_2=(lambda:splat(5),640,2.15),neve=(neve,256,2.1),splat_m=(lambda:splat(12,'#ff3a4a',False,15),560,2.15),splat_n=(lambda:splat(9,'#f4faff',False,16),560,2.15),bexiga_a=(bexiga,256,2.5),bexiga_r=(lambda:bexiga('#ff4f9a'),256,2.5),melancia=(melancia,300,2.15),mel_fatia=(lambda:melancia(True),220,2.15),
 luva_1=(lambda:luva('#ffcf1f','#ef4a3a'),420,1.95),luva_1f=(lambda:luva('#ffcf1f','#ef4a3a',True),420,1.95),luva_2=(lambda:luva('#35c5f0','#6a3fd0'),420,1.95),luva_2f=(lambda:luva('#35c5f0','#6a3fd0',True),420,1.95),manga_1=(lambda:manga('#ef4a3a','#ffcf1f'),200,1.02),manga_2=(lambda:manga('#6a3fd0','#35c5f0'),200,1.02),junta_1=(lambda:junta('#ef4a3a'),200,1.02),junta_2=(lambda:junta('#6a3fd0'),200,1.02),
 costas_1=(lambda:costas('#ef4a3a','#ffcf1f','#ffcf1f','#5a3018',1),560,2.35),costas_2=(lambda:costas('#6a3fd0','#35c5f0','#35c5f0','#3a2418',2),560,2.35),canhao=(canhao,480,1.9),trofeu_1=(lambda:trofeu('#d98a4e'),420,2.1),trofeu_2=(lambda:trofeu('#dfe6ee'),420,2.1),trofeu_3=(lambda:trofeu('#ffc52e'),420,2.1))
CEN={'costas_1':(0,0,.13),'costas_2':(0,0,.13),'luva_1':(-.08,0,.14),'luva_1f':(-.08,0,.14),'luva_2':(-.08,0,.14),'luva_2f':(-.08,0,.14),'canhao':(0,0,.85),'gal_vidro':(0,0,0),'bexiga_a':(0,0,.1),'bexiga_r':(0,0,.1),'galinha_0':(0,0,.06),'galinha_1':(0,0,.06),'galinha_2':(0,0,.06),'galinha_3':(0,0,.06)}
if __name__=='__main__':
    pat=sys.argv[1]; esc=float(sys.argv[2]) if len(sys.argv)>2 else 1; import fnmatch
    for k,(f,px,tam) in T.items():
        if not any(fnmatch.fnmatch(k,q) for q in pat.split(',')): continue
        try: limpa(); estudio(); f(); cam_orto(CEN.get(k,(0,0,0)),tam,int(px*esc),int(px*esc),cima=.15 if k=='canhao' else .0); faz(k,48)
        except Exception as e: import traceback; traceback.print_exc(); print('ERRO',k)
