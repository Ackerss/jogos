from kit import *
import bichos as B
V=Vector; rnd=random.Random(7)
def camera(am):
    s=bpy.context.scene; d=bpy.data.cameras.new('c'); d.sensor_width=36; d.lens=1500/1920*36; d.shift_y=(430-540)/1920; d.clip_end=900; o=bpy.data.objects.new('c',d); bpy.context.collection.objects.link(o); o.location=(0,0,1.5); o.rotation_euler=(math.pi/2,0,0); s.camera=o; s.render.resolution_x=1920; s.render.resolution_y=1080; s.cycles.samples=am
def gramado(c1,c2,alt=.055,n=420000,listras=True,linhas=True,extra=None):
    r=np.random.default_rng(1); d=3+r.random(n)**1.7*15.6; x=(r.random(n)*2-1)*(d*.68+.3); h=alt*(.6+.8*r.random(n)); w=.0035+.0011*d; a=r.random(n)*math.tau; lx=r.normal(0,.35,n)*h; ly=r.normal(0,.35,n)*h
    v=np.empty((n*3,3)); v[0::3]=np.c_[x-np.cos(a)*w,d-np.sin(a)*w,np.zeros(n)]; v[1::3]=np.c_[x+np.cos(a)*w,d+np.sin(a)*w,np.zeros(n)]; v[2::3]=np.c_[x+lx,d+ly,h]
    k=((d//1.9).astype(int)%2) if listras else np.zeros(n,int)
    if linhas:
        L=lambda q,t:np.abs(q)<t; lin=L(d-6.2,.055)&(np.abs(x)<4.2)|L(np.abs(x)-4.2,.055)&(d<6.2)|L(d-13.6,.07)|(L(np.hypot(x,(d-13.6))-2.4,.06)&(d<13.6))|(np.hypot(x,d-11)<.12); k=np.where(lin,2,k)
    me=bpy.data.meshes.new('grama'); me.vertices.add(n*3); me.vertices.foreach_set('co',v.ravel()); me.loops.add(n*3); me.loops.foreach_set('vertex_index',np.arange(n*3)); me.polygons.add(n); me.polygons.foreach_set('loop_start',np.arange(n)*3)
    for c in(c1,c2,'#ffffff'): me.materials.append(mat(c,.6,sss=.0,var=.25,esc=1.3))
    me.polygons.foreach_set('material_index',k.astype(np.int32)); me.update(calc_edges=True); o=bpy.data.objects.new('grama',me); bpy.context.collection.objects.link(o)
    caixa((0,150,-.5),(400,300,1),mat(c1,.95,var=.2,esc=.6),b=0)
def trave(cor='#ffffff'):
    m=mat(cor,.25,brilho=.8); z=1.5+(430-16)/1000
    for s in(-1,1): cil((s*.935,1.5,-.2),(s*.935,1.5,z),.036,m)
    cil((-1.05,1.5,z),(1.05,1.5,z),.036,m)
def deforma(o,f,esc,sub=0):
    t=bpy.data.textures.new('n','CLOUDS'); t.noise_scale=esc; t.noise_depth=3
    if sub: q=o.modifiers.new('u','SUBSURF'); q.levels=q.render_levels=sub
    d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=f; d.texture_coords='GLOBAL'; return o
def arvore(p,h,c='#4fae4a',tipo='bola'):
    x,y=p; 
    if tipo=='pinho':
        cil((x,y,0),(x,y,h*.3),h*.05,mat('#6b4428',.9,bump=.5)); 
        for k in range(4): z=h*(.18+.2*k); r=h*(.30-.06*k); cil((x,y,z),(x,y,z+h*.34),r,mat(c,.85,var=.2,esc=3),.02,24); cil((x,y,z+h*.13),(x,y,z+h*.345),r*.66,mat('#ffffff',.8),.01,24) if c=='#2f7d6b' else None
        return
    cil((x,y,0),(x,y,h*.55),h*.055,mat('#8a5a34',.9,bump=.6,esc=8),h*.04); L=[]
    for i in range(8): a=i*2.4; q=h*.17*(i>0); L.append(esf((x+math.cos(a)*q,y+math.sin(a)*q,h*(.62+.045*i*(i%2==0)+.0*i)),h*rnd.uniform(.17,.23),seg=20))
    o=funde(L,mat(c,.85,.3,var=.25,esc=2.2,bump=.6),h*.03,3); deforma(o,h*.055,h*.07)
def morro(x,y,rx,h,c): o=esf((x,y,-.2),(rx,rx*.6,h),mat(c,.95,.2,var=.18,esc=.5),seg=64); return o
def faixa_band(y,z,cs,x0=-16,x1=16,cai=.5,passo=.55):
    n=int((x1-x0)/passo); P=[]
    for i in range(n+1): t=i/n; k=(t*3)%1; P.append(V((x0+(x1-x0)*t,y,z-cai*4*k*(1-k))))
    for a,b in zip(P,P[1:]): cil(a,b,.018,mat('#ffffff',.6),None,6)
    for i,(a,b) in enumerate(zip(P,P[1:])): c=(a+b)/2; malha([c+V((-.2,0,0)),c+V((.2,0,0)),c+V((0,-.03,-.46))],[(0,1,2)],mat(cs[i%len(cs)],.7))
def arqui(cor,cor2,placas):
    for k in range(3): caixa((0,19.35+k*.95,.0+.36*k),(27,.95,.72*k+.02),mat(cor if k%2 else cor2,.8),b=.02)
    caixa((0,21.9,1.5),(27,.1,2.2),mat(cor2,.8),b=.02)
    for i in range(-5,6): 
        o=caixa((i*2.5,18.1,.5),(2.46,.14,1.0),mat(placas[(i+5)%len(placas)],.45,brilho=.3),b=.03); o.name='placa'
        a=mat('#ffffff',.5)
        if i%2: 
            vv=[]
            for q in range(10): an=q/10*math.tau+math.pi/2; rr=.32 if q%2==0 else .145; vv.append((i*2.5+math.cos(an)*rr,18.02,.5+math.sin(an)*rr))
            malha(vv+[(i*2.5,17.99,.5)],[(q,(q+1)%10,10) for q in range(10)],a).name='placa'
        else:
            for dx,dz,r in((0,-.08,.17),(-.23,.10,.085),(-.08,.24,.09),(.09,.24,.09),(.24,.10,.085)): esf((i*2.5+dx,18.03,.48+dz),(r,.02,r*1.1),a).name='placa'
def torcida():
    # cada modelo vira uma colecao, repetida nas tres filas
    cols=[]; raiz=bpy.context.scene.collection; cam=['#ff5a5f','#ffd23a','#37c2f2','#ff8ad0','#7ed957','#a06bff']; i=0
    for n in B.E_:
        for q in('festa','parado'):
            e={k:dict(v) for k,v in B.E_.items()}; 
            if e[n].get('camisa'): e[n]['camisa']=cam[i%6]
            e[n].pop('chef',None); e[n].pop('num',None); c=bpy.data.collections.new(n+q); raiz.children.link(c); lc=bpy.context.view_layer.layer_collection.children[c.name]; bpy.context.view_layer.active_layer_collection=lc; B.bicho(n,q,e); bpy.context.view_layer.active_layer_collection=bpy.context.view_layer.layer_collection; lc.exclude=True; cols.append(c); i+=1
    fil=[]
    for k in range(3):
        F=[]; x=-12.6+.35*(k%2); ult=-1
        while x<12.6:
            j=rnd.randrange(len(cols)); 
            while j//2==ult: j=rnd.randrange(len(cols))
            ult=j//2; o=bpy.data.objects.new('t',None); o.instance_type='COLLECTION'; o.instance_collection=cols[j]; raiz.objects.link(o); s=rnd.uniform(.62,.72); o.scale=(s,s,s); o.location=(x,18.75+k*.95,.72*k-.12); o.rotation_euler=(0,0,rnd.uniform(-.25,.25)); F.append(o); x+=rnd.uniform(.72,.86)
        fil.append(F)
    return fil
def campo():
    mundo('qwantani_puresky',1.05,300); sol(48,-40,3.6,'#fff0cf',2); gramado('#4fa838','#68c048'); trave(); arqui('#f3f0e8','#e4dfd2',['#ef4a3a','#ffc21f','#2aa7e0','#58b947'])
    for x,y,r,h,c in((-26,60,22,9,'#7cc455'),(8,75,30,12,'#8fd06a'),(38,62,22,8.5,'#6fb84e')): morro(x,y,r,h,c)
    for x,y,h in((-15,27,6),(-11.5,30,7),(-19,31,7.5),(13,27,6.4),(17,29,7.4),(9.5,33,6),(-6,35,5.6),(2,38,5.4),(21,33,8)): arvore((x,y),h,rnd.choice(['#4fae4a','#66bd4e','#3f9d53']))
    for s in(-1,1): cil((s*13,22.2,0),(s*13,22.2,5),.07,mat('#ffffff',.4))
    faixa_band(22.2,4.6,['#ef4a3a','#ffc21f','#2aa7e0','#ffffff','#58b947'],-13,13,.55)
def tenda(x,y,r,h,a,b):
    n=16
    for i in range(n):
        q=lambda k,R,z:V((x+math.cos(k/n*math.tau)*R,y+math.sin(k/n*math.tau)*R,z)); m=mat(a if i%2 else b,.75,.2); pts=[(r,h*.0),(r,h*.45),(r*1.12,h*.45),(r*.5,h*.68),(r*.04,h)]
        for (r1,z1),(r2,z2) in zip(pts,pts[1:]): malha([q(i,r1,z1),q(i+1,r1,z1),q(i+1,r2,z2),q(i,r2,z2)],[(0,1,2,3)],m)
        c=q(i+.5,r*1.12,h*.42); esf(c,(r*.2,r*.2,h*.05),m,seg=12)
    cil((x,y,h),(x,y,h+1.1),.05,mat('#ffffff',.4)); malha([(x,y,h+1.1),(x,y,h+.6),(x+.9,y,h+.85)],[(0,1,2)],mat('#ffd23a',.6))
def balao(x,y,z,c,r=.45): esf((x,y,z),(r,r,r*1.18),mat(c,.12,brilho=1,sss=.2)); cil((x,y,z-r*1.15),(x+.1,y,z-3.2),.012,mat('#ffffff',.6),None,6)
def festa():
    mundo('qwantani_puresky',.9,200); sol(56,-52,4.2,'#ffd59a',3); gramado('#63b54a','#8ace5c',linhas=False); trave('#fff3f6'); arqui('#ffe3ec','#ffd0de',['#ff6f9c','#ffffff','#ffb23e','#7fd6d0'])
    for p in((-13,31,5,8.2,'#ff5f7e','#fffaf2'),(12.5,32,5.4,9,'#ffb23e','#fffaf2'),(0,42,5,8,'#39bfc0','#fffaf2')): tenda(*p)
    for x,y,r,h,c in((-30,70,24,9,'#9ad46c'),(20,80,34,11,'#86c95f')): morro(x,y,r,h,c)
    for x,y,h in((-6,36,6),(6.5,37,5.6),(-20,34,7),(20,34,7)): arvore((x,y),h,rnd.choice(['#ff9ec4','#ffb3cf','#7cc45a']))
    for x in(-12.4,12.4): 
        for i,c in enumerate(['#ff4f6d','#ffd23a','#3fb8f0','#8ee06a','#b78bff']): balao(x+.5*math.cos(i*1.3),22.3+.3*math.sin(i*1.3),3.5+.45*(i%3),c)
    faixa_band(22.2,4.7,['#ff6f9c','#ffffff','#ffb23e','#39bfc0'],-12,12,.6)
    for i in range(240): x=rnd.uniform(-9,9); y=rnd.uniform(4.2,17.5); esf((x,y,.05),(.035+.003*y,)*3,mat(rnd.choice(['#ffffff','#ffd23a','#ff8ad0']),.7),seg=8)
def fazenda():
    mundo('qwantani_puresky',1.0,20); sol(50,38,3.8,'#fff0cc',2); gramado('#86a83a','#a5bd4a'); trave(); arqui('#b98550','#a87442',['#8a5a34','#9c683e'])
    v=mat('#c8372d',.7,bump=.25,esc=3); w=mat('#fff8ea',.6); x,y=-9.5,31
    caixa((x,y,2.4),(8,7,4.8),v,b=.03); malha([(x-4.4,y-3.6,4.7),(x-3.2,y-3.6,6.9),(x,y-3.6,8.1),(x+3.2,y-3.6,6.9),(x+4.4,y-3.6,4.7)],[(0,1,2,3,4)],v)
    for (ax,az),(bx,bz) in zip(((-4.6,4.6),(-3.3,7.0),(0,8.3),(3.3,7.0)),((-3.3,7.0),(0,8.3),(3.3,7.0),(4.6,4.6))): malha([(x+ax,y-4,az),(x+bx,y-4,bz),(x+bx,y+4,bz),(x+ax,y+4,az)],[(0,1,2,3)],mat('#6b6f78',.5,metal=.3)); cil((x+ax,y-4,az),(x+bx,y-4,bz),.13,w,None,8)
    caixa((x,y-3.62,5.6),(1.7,.1,1.5),w,b=.02); caixa((x,y-3.68,5.6),(1.4,.1,1.2),mat('#5a3020',.8),b=.02)
    for a,b in(((-.7,5.0),(.7,6.2)),((.7,5.0),(-.7,6.2))): cil((x+a[0],y-3.76,a[1]),(x+b[0],y-3.76,b[1]),.07,w,None,8)
    cil((14,34,0),(14,34,8.5),1.7,mat('#dfe3e8',.35,metal=.5)); esf((14,34,8.5),(1.7,1.7,1.3),mat('#c8372d',.4,brilho=.4))
    cil((5,40,0),(5,40,7),.35,w,.18); esf((5,39.6,7.1),.4,mat('#c8372d',.5))
    for i in range(4): a=i*math.pi/2+.4; p=V((5,39.3,7.1)); q=p+V((math.cos(a)*3.2,0,math.sin(a)*3.2)); cil(p,q,.07,w,None,8); u=(q-p).normalized(); t=V((-u.z,0,u.x)); malha([p+u*.7,q,q+t*.8,p+u*.7+t*.8],[(0,1,2,3)],mat('#ffffff',.6))
    for x,y,r,h,c in((-34,72,24,8,'#c8c45a'),(14,82,34,10,'#a9bf50'),(40,70,20,8,'#93b048')): morro(x,y,r,h,c)
    fe=mat('#e6bf58',.9,bump=1,esc=18,var=.25)
    for s in(-1,1):
        for (a,z) in((9.6,.62),(11.0,.62),(10.3,1.72)): o=cil((s*a-.0,16.9,z),(s*a,17.9,z),.62,fe,None,40,.06)
    for x,y,h in((9,33,6),(19,31,7),(-18,33,7),(1,37,5.5)): arvore((x,y),h,rnd.choice(['#5f9e3a','#79ad45']))
    for s in(-1,1):
        for i in range(4): x=s*(8.35+i*.36); z=rnd.uniform(1.0,1.5); cil((x,17.6,0),(x,17.6,z),.025,mat('#4f8a30',.7),None,8); esf((x,17.52,z),(.11,.05,.11),mat('#5a3418',.9),seg=12); [esf((x+math.cos(a)*.17,17.54,z+math.sin(a)*.17),(.085,.02,.05),mat('#ffc21f',.6),(0,-a,0),seg=10) for a in[j/10*math.tau for j in range(10)]]
def gelo():
    mundo('autumn_field_puresky',1.0,0,); sol(60,-42,3.0,'#ffe9cf',3); ch=mat('#d3e6fb',.75,sss=.0,bump=.35,esc=2.5,var=.06); N=160; vs=[];fs=[]
    for i in range(N+1):
        for j in range(N+1):
            y=2.5+(i/N)**1.8*60; x=(j/N*2-1)*(y*.75+1); z=.05*math.sin(x*1.3+y*.7)+.035*math.sin(x*2.7-y*1.9)+.02*math.sin(5*x+3*y); vs.append((x,y,z-.06))
    for i in range(N):
        for j in range(N): a=i*(N+1)+j; fs.append((a,a+1,a+N+2,a+N+1))
    liso(malha(vs,fs,ch)); caixa((0,150,-.7),(400,300,1),ch,b=0); trave('#ff6a5a'); arqui('#f2f8ff','#d8e8f8',['#3a8fd9','#ffffff','#ef4a5f','#7cc8ee'])
    for x,y,r,h in((-30,80,22,26),(-6,100,26,32),(24,88,24,27),(46,80,18,20)): o=cil((x,y,-1),(x,y,h),r,mat('#9fb8d8',.9),.2,9); cil((x,y,h*.52),(x,y,h*1.01),r*.5,mat('#ffffff',.8),.1,9)
    for x,y,h in((-16,27,6.5),(-12.6,30,7.6),(-20,32,8),(13,27,6.6),(17,30,8),(9.6,34,6.5),(-7,36,6),(21,33,8.5)): arvore((x,y),h,'#2f7d6b','pinho')
    for ax,ay,rx,ry in((0,11.3,3.6,1.9),(-5.2,7.4,1.5,.7),(5.6,8.6,1.8,.8)): esf((ax,ay,.03),(rx*1.07,ry*1.07,.09),mat('#ffffff',.8,bump=.3,esc=6),seg=64); esf((ax,ay,.075),(rx,ry,.06),mat('#8fd0f2',.06,brilho=1),seg=64)
    gl=mat('#e9f5ff',.5,sss=.2,bump=.2,esc=6); x=1.2; y=30; esf((x,y,0),(3.6,3.6,3.9),gl); cil((x-.5,y-2.2,.9),(x-.9,y-4.3,.9),1.3,gl)
    for s in(-1,1):
        x=s*9.9; y=17.2; br=mat('#ffffff',.8,sss=.2,bump=.2,esc=9); esf((x,y,.42),.5,br); esf((x,y,1.05),.36,br); esf((x,y,1.52),.27,br); cil((x,y-.25,1.52),(x,y-.62,1.48),.05,mat('#ff8a1f',.6),.008,12); toro((x,y,1.30),.24,.06,mat('#ef4a5f' if s<0 else '#2aa7e0',.9,.4)); cil((x,y,1.72),(x,y,1.75),.32,mat('#2a2f3c',.6)); cil((x,y,1.74),(x,y,2.05),.2,mat('#2a2f3c',.6))
        for q in(-1,1): esf((x+q*.09,y-.24,1.60),.032,mat('#1a1a20',.2)); cil((x+q*.3,y,1.1),(x+q*.75,y-.05,1.45),.025,mat('#6b4428',.9),None,8)
    faixa_band(22.2,4.6,['#ef4a5f','#ffffff','#3a8fd9','#ffffff'],-13,13,.55)
def noite():
    w=mundo(None,1,0,(.006,.012,.045)); nt=w.node_tree; n=nt.nodes; tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); cr=n.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],cr.inputs[0]); e=cr.color_ramp.elements; e[0].position=0; e[0].color=(.16,.07,.42,1); e[1].position=.32; e[1].color=(.008,.018,.11,1); nt.links.new(cr.outputs[0],n['Background'].inputs[0])
    sol(40,-30,1.5,'#cfe0ff',6); sol(44,35,1.3,'#ffe9c9',6); gramado('#2f9440','#45b352'); trave(); arqui('#3b4a8c','#2c3870',['#ff3f6d','#ffc21f','#21b5e8','#8a4fff'])
    for i in range(260): x=rnd.uniform(-85,85); z=rnd.uniform(8,62); esf((x,120,z),rnd.choice((.10,.14,.22)),mat('#ffffff',.5,emite=6),seg=8)
    esf((-30,118,40),5.2,mat('#fff3c8',.9,emite=1.5,bump=.6,esc=.5)); az=mat('#55608f',.5,metal=.4)
    for x,y in((-12.6,26),(12.6,26),(-20,40),(20,40)):
        cil((x,y,0),(x,y,8.4),.2,az,.14); caixa((x,y-.1,9),(3.2,.3,1.9),az,b=.05)
        for i in range(4):
            for j in range(2): esf((x+(i-1.5)*.74,y-.3,8.6+j*.82),(.31,.12,.31),mat('#fff6dc',.3,emite=14),seg=16)
    for i in range(34): x=-34+i*2.05; h=rnd.uniform(3.2,7.5); caixa((x,60,h/2),(1.9,2,h),mat(rnd.choice(['#27306a','#323b7d','#1f2858']),.9),b=.02); [caixa((x+(a-.5)*.8,58.9,1+b*1.1),(.34,.1,.5),mat(rnd.choice(['#ffd98a','#ffc25a']),.5,emite=2.2),b=0) for a in range(2) for b in range(int(h/1.1)) if rnd.random()<.55]
    for s in(-1,1): cil((s*9.5,22.2,0),(s*9.5,22.2,5),.07,mat('#ffffff',.4))
    faixa_band(22.2,4.6,['#ff3f6d','#ffc21f','#21b5e8','#8a4fff'],-9.5,9.5,.5)
C=dict(campo=campo,festa=festa,fazenda=fazenda,gelo=gelo,noite=noite)
if __name__=='__main__':
    nome=sys.argv[1]; fator=int(sys.argv[2]); am=int(sys.argv[3]); partes=sys.argv[4] if len(sys.argv)>4 else 'ft'
    s=limpa(); C[nome](); camera(am); s.render.resolution_percentage=fator; fil=torcida() if 't' in partes else []; placas=[o for o in s.objects if o.name.startswith('placa')]
    for F in fil:
        for o in F: o.hide_render=True
    if 'f' in partes: faz('fundo_'+nome)
    if 't' in partes:
        s.render.film_transparent=True; outros=[o for o in s.objects if o.type=='MESH']
        for o in outros: o.hide_render=True
        s.render.use_border=True; s.render.use_crop_to_border=True; s.render.border_min_x=0; s.render.border_max_x=1; s.render.border_min_y=1-580/1080; s.render.border_max_y=1-280/1080
        for k,F in enumerate(fil):
            for o in F: o.hide_render=False
            faz(f'torcida_{nome}_{k}')
            for o in F: o.hide_render=True
        for o in placas: o.hide_render=False
        faz(f'placa_{nome}')
    print('PRONTO',nome)
