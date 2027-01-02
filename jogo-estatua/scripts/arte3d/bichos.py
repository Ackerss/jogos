import sys,time; exec(open('/tmp/w/b/base.py').read())
PPU=180
def cena(tam): limpa(); luzes(); camera(tam,int(tam*PPU))
def peludo(o,pm,**k):
    o.data.materials.append(pm); p=pelo(o,**k); p.material=len(o.data.materials); return p
B={
'macaco':dict(c='#b5713c',c2='#ffdfb4',mao='#ffcf9c',membro='#b5713c',pelo=.09),
'leao':dict(c='#ffbf45',c2='#fff0c4',mao='#ffbf45',membro='#ffbf45',pelo=.085),
'panda':dict(c='#ffffff',c2='#3a3a44',mao='#3a3a44',membro='#3a3a44',pelo=.1),
'coelho':dict(c='#c9a5ff',c2='#fff4ff',mao='#fff4ff',membro='#c9a5ff',pelo=.1),
'sapo':dict(c='#5fd03a',c2='#eefaa0',mao='#5fd03a',membro='#5fd03a',pelo=0),
'porco':dict(c='#ff9dbb',c2='#ffd3df',mao='#ff7fa4',membro='#ff9dbb',pelo=0),
}
def par(nome,f): return [f(s) for s in (-1,1)]
def cabeca(b):
    d=B[b]; cena(4.4); F=d['pelo']
    if b=='macaco':
        K=dict(cor=d['c'],cor2=d['c2'],masc=[(-.34,.16,.43,.5),(.34,.16,.43,.5),(0,-.38,.7,.42)]); pm=mat('p',pelo=True,rug=.7,**K); pl=mat('s',**K)
        h=funde([esfera((0,0,0),(1.1,.95,.98),pl),esfera((0,-.62,-.38),(.64,.5,.42),pl)]); peludo(h,pm,comp=F,n=5000,filhos=40)
        o2=mat('o2',d['c'],pelo=True,rug=.7); op=mat('op',d['c']); dentro=mat('od','#ffb58c',sss=.05)
        for s in (-1,1):
            e=esfera((s*1.2,.12,.12),(.42,.2,.44),op); peludo(e,o2,comp=F*.8,n=1200,filhos=30); esfera((s*1.24,-.1,.1),(.27,.1,.29),dentro)
        n=mat('n','#7a4326',rug=.4); [esfera((s*.1,-1.1,-.2),(.06,.05,.045),n) for s in (-1,1)]
        t=esfera((0,-.2,.95),(.2,.2,.2),pl); peludo(t,pm,comp=.42,n=500,filhos=30,caos=.06)
    if b=='leao':
        K=dict(cor=d['c'],cor2=d['c2'],masc=[(0,-.42,.62,.4)]); pm=mat('p',pelo=True,rug=.7,**K); pl=mat('s',**K)
        jm=mat('j','#ff8f35',pelo=True,rug=.6); jb=mat('jb','#d4601e'); j=esfera((0,.35,.02),(1.28,.55,1.22),jb); peludo(j,jm,comp=.5,n=4500,filhos=45,caos=.07)
        h=funde([esfera((0,-.1,0),(1.02,.9,.92),pl),esfera((0,-.72,-.38),(.56,.42,.36),pl)]); peludo(h,pm,comp=F,n=4500,filhos=40)
        for s in (-1,1):
            e=esfera((s*.86,.0,.86),(.33,.18,.33),pl); peludo(e,mat('q',d['c'],pelo=True),comp=F,n=900,filhos=30); esfera((s*.86,-.19,.84),(.19,.08,.19),mat('od','#ffd9a0'))
        n=mat('n','#8a3a2a',rug=.25,brilho=.6); funde([esfera((0,-1.14,-.2),(.2,.12,.1),n),esfera((0,-1.14,-.28),(.1,.1,.1),n)],.02,3)
    if b=='panda':
        K=dict(cor=d['c'],cor2=d['c2'],masc=[(-.43,.06,.33,.38),(.43,.06,.33,.38)]); pm=mat('p',pelo=True,rug=.7,**K); pl=mat('s',**K)
        h=funde([esfera((0,0,0),(1.14,.95,.97),pl),esfera((0,-.68,-.4),(.48,.42,.34),pl)]); peludo(h,pm,comp=F,n=5000,filhos=40)
        ob=mat('ob','#2a2a32'); op=mat('op','#3a3a44',pelo=True)
        for s in (-1,1): e=esfera((s*.86,.1,.84),(.38,.24,.38),ob); peludo(e,op,comp=F,n=1200,filhos=35)
        n=mat('n','#1d1d22',rug=.2,brilho=.8); esfera((0,-1.12,-.25),(.17,.1,.11),n)
    if b=='coelho':
        K=dict(cor=d['c'],cor2=d['c2'],masc=[(0,-.4,.6,.38)]); pm=mat('p',pelo=True,rug=.7,**K); pl=mat('s',**K)
        h=funde([esfera((0,-.0,-.05),(1.06,.93,.9),pl),esfera((-.2,-.72,-.4),(.33,.32,.28),pl),esfera((.2,-.72,-.4),(.33,.32,.28),pl)]); peludo(h,pm,comp=F,n=5000,filhos=40)
        q=mat('q',d['c'],pelo=True,rug=.7); od=mat('od','#ffb3cf',sss=.05)
        for s in (-1,1):
            inc=s*.2; e=esfera((s*.48+ (s>0)*.06,.15,1.38),(.27,.17,.72),pl,rot=(0,inc,0)); peludo(e,q,comp=F,n=1800,filhos=35); esfera((s*.48+(s>0)*.06,-.02,1.36),(.15,.07,.55),od,rot=(0,inc,0))
        n=mat('n','#ff6f9f',rug=.3,brilho=.5); funde([esfera((0,-1.03,-.22),(.13,.09,.07),n),esfera((0,-1.03,-.28),(.07,.08,.07),n)],.018,3)
        t=mat('t','#ffffff',rug=.2,brilho=.5); [esfera((s*.075,-.95,-.66),(.075,.05,.12),t) for s in (-1,1)]
    if b=='sapo':
        pl=mat('s',d['c'],d['c2'],[(0,-.62,.9,.38)],rug=.32,brilho=.45,bump=7)
        h=funde([esfera((0,0,-.1),(1.24,.95,.8),pl),esfera((-.56,-.25,.6),(.42,.42,.42),pl),esfera((.56,-.25,.6),(.42,.42,.42),pl)],.035,10)
        n=mat('n','#3a8a22'); [esfera((s*.13,-.99,.1),(.04,.04,.03),n) for s in (-1,1)]
        for x,z,r in ((-.85,.1,.09),(.9,.16,.08),(.75,.3,.05),(-.1,.55,.07),(.12,.62,.05)): esfera((x,-math.sqrt(max(0,1-(x/1.24)**2-((z+.1)/.8)**2))*.95,z),(r,r*.5,r*.8),mat('v','#8fe65a',rug=.3,brilho=.4))
    if b=='porco':
        pl=mat('s',d['c'],rug=.45,brilho=.15); pm=mat('p','#ffc4d4',pelo=True)
        h=funde([esfera((0,0,0),(1.13,.95,.95),pl)]); peludo(h,pm,comp=.035,n=5000,filhos=25,raiz=.006)
        f=mat('f','#ff7fa4',rug=.35,brilho=.3); bpy.ops.mesh.primitive_cylinder_add(radius=1,depth=.5,location=(0,-.98,-.18),rotation=(math.pi/2,0,0),vertices=64); o=bpy.context.object; o.scale=(.42,.31,1); bv=o.modifiers.new('b','BEVEL'); bv.width=.12; bv.segments=6; bpy.ops.object.shade_smooth(); o.data.materials.append(f)
        n=mat('n','#c23f6c'); [esfera((s*.15,-1.22,-.18),(.065,.04,.11),n) for s in (-1,1)]
        for s in (-1,1):
            e=esfera((s*.78,-.1,.86),(.38,.14,.44),pl,rot=(.5,s*.55,0),defo=lambda c:Vector((c.x*(1-.55*max(0,c.z)),c.y,c.z))); esfera((s*.79,-.24,.84),(.24,.07,.3),f,rot=(.5,s*.55,0),defo=lambda c:Vector((c.x*(1-.55*max(0,c.z)),c.y,c.z)))
def corpo(b):
    d=B[b]; cena(2.8); F=d['pelo']; lis=F==0
    belly=[(0,-.12,.5,.62)]
    if b=='panda': K=dict(cor='#ffffff',cor2=d['c2'],masc=[(0,.95,1.4,.5,False)])
    else: K=dict(cor=d['c'],cor2=d['c2'],masc=belly)
    pl=mat('s',rug=.35 if lis else .55,brilho=.35 if b=='sapo' else .1,bump=7 if b=='sapo' else 0,**K)
    o=funde([esfera((0,0,-.18),(.82,.66,.7),pl),esfera((0,0,.38),(.6,.5,.55),pl)],.04,8)
    if F: peludo(o,mat('p',pelo=True,rug=.7,**K),comp=F,n=4500,filhos=38)
    if b=='porco': peludo(o,mat('p','#ffc4d4',pelo=True),comp=.035,n=4000,filhos=20,raiz=.006); esfera((0,-.66,-.32),(.05,.03,.06),mat('n','#e0628a'))
def membro(b):
    d=B[b]; cena(1.8); F=d['pelo']; pl=mat('s',d['membro'],rug=.35 if not F else .55,brilho=.35 if b=='sapo' else .1)
    o=funde([esfera((x/10,0,0),(.2,.2,.2),pl,seg=24) for x in range(-5,6)],.03,4)
    if F: peludo(o,mat('p',d['membro'],pelo=True,rug=.7),comp=F*.75,n=1800,filhos=35)
def mao(b):
    d=B[b]; cena(1.4); F=d['pelo'] if b not in('macaco',) else 0; pl=mat('s',d['mao'],rug=.4,brilho=.3 if b=='sapo' else .08)
    if b=='sapo': P=[esfera((0,0,-.05),(.2,.16,.2),pl)]+[esfera((.3*math.sin(a),-.02,-.05+.34*math.cos(a)),(.115,)*3,pl,seg=24) for a in (-.75,0,.75)]+[esfera((.16*math.sin(a),0,-.03+.18*math.cos(a)),(.08,.08,.12),pl,rot=(0,a,0),seg=24) for a in (-.75,0,.75)]
    else: P=[esfera((0,0,0),(.27,.22,.28),pl),esfera((.24,-.05,-.02),(.1,.1,.16),pl,rot=(0,.6,0))]+[esfera((x,-.02,.2+.02*(x==0)),(.105,.13,.14),pl,seg=24) for x in (-.15,0,.14)]
    o=funde(P,.02,4)
    if F: peludo(o,mat('p',d['mao'],pelo=True,rug=.7),comp=F*.6,n=1500,filhos=35)
def pe(b):
    d=B[b]; cena(1.6); F=d['pelo'] if b!='macaco' else 0; pl=mat('s',d['mao'],rug=.4,brilho=.3 if b=='sapo' else .08); lar=.46 if b=='sapo' else .36
    P=[esfera((0,-.1,0),(lar,.5,.24),pl)]+[esfera((x*lar/.36,-.5,-.04),(.14,.16,.15),pl,seg=24) for x in (-.23,0,.23)]
    o=funde(P,.025,4)
    if F: peludo(o,mat('p',d['mao'],pelo=True,rug=.7),comp=F*.6,n=1500,filhos=35)
if __name__=='__main__':
    partes=dict(cabeca=cabeca,corpo=corpo,membro=membro,mao=mao,pe=pe)
    for a in sys.argv[2:]:
        for p in (sys.argv[1].split(',') if sys.argv[1]!='todas' else partes): partes[p](a); salva(f'{a}_{p}',36 if p=='cabeca' else 24)
