from kit import *
P={ # poses: mao E/D (tela: -x esquerda), pe E/D, giro corpo, cabeca, olhos, boca
 'parado':dict(me=(-.52,-.1,.52),md=(.52,-.1,.52),pe=(-.19,-.05,0),pd=(.19,-.05,0),inc=0,cab=(0,0),boca='riso'),
 'prepara':dict(me=(-.60,.1,.80),md=(.50,-.2,.95),pe=(-.19,-.05,0),pd=(.30,.42,.26),inc=.10,cab=(.1,.05),boca='bico'),
 'chuta':dict(me=(-.66,-.05,1.0),md=(.66,.05,.62),pe=(-.16,.0,0),pd=(.16,-.66,.46),inc=-.12,cab=(-.08,-.06),boca='aberta'),
 'festa':dict(me=(-.56,-.1,1.62),md=(.56,-.1,1.62),pe=(-.24,-.05,.16),pd=(.24,-.05,.16),inc=0,cab=(0,.1),boca='aberta'),
 'triste':dict(me=(-.26,-.52,1.02),md=(.26,-.52,1.02),pe=(-.19,-.05,0),pd=(.19,-.05,0),inc=0,cab=(.12,-.2),boca='triste'),
 'tomba':dict(me=(-.70,0,1.3),md=(.68,-.1,1.5),pe=(-.40,-.3,.25),pd=(.42,-.3,.4),inc=0,cab=(.25,.1),boca='aberta')}
E_=dict(
 cachorro=dict(pele='#e0a258',claro='#fff1dc',camisa='#e23b3b',calca='#ffffff',orelha='caida',corO='#8a5228',foc=(.22,.15,.15),nariz='#2a1a18',num=1),
 porco=dict(pele='#ff9fb4',claro='#ffc2cf',camisa='#ffffff',calca='#3d6fd1',orelha='porco',corO='#ff8aa5',foc=(.15,.11,.115),nariz=None,chef=1),
 pinguim=dict(pele='#273a5c',claro='#ffffff',camisa=None,calca=None,orelha=None,corO='#273a5c',bico='#ffa41c',cachecol='#ef3f4f'),
 vaca=dict(pele='#fbf6ee',claro='#ffb9b4',camisa='#2f8f5b',calca='#3a5fa8',orelha='vaca',corO='#4a3a34',foc=(.25,.16,.155),nariz=None,chapeu=1),
 macaco=dict(pele='#8a5632',claro='#f3c79a',camisa='#ffc21f',calca='#7a3fc0',orelha='macaco',corO='#8a5632',foc=(.25,.13,.17),nariz='#4a2a1a'),
 urso=dict(pele='#9a6239',claro='#f0cf9f',camisa='#2aa7c9',calca='#ffffff',orelha='urso',corO='#9a6239',foc=(.19,.14,.14),nariz='#2a1a18'))
def olho(p,r=.105,tonto=False):
    L=[esf(p,(r*.92,r*.62,r*1.12),mat('#ffffff',.15,brilho=1))]
    q=Vector(p)+Vector((0,-r*.42,.004)); L.append(esf(q,(r*.62,r*.34,r*.74),mat('#20130f',.08,brilho=1))); L.append(esf(q+Vector((-r*.2,-r*.27,r*.28)),(r*.2,r*.1,r*.22),mat('#ffffff',.3,emite=1.2))); return L
def boca(t,p,w=.13):
    x,y,z=p; L=[]
    if t=='aberta': L+= [esf((x,y,z-.02),(w*.85,.05,w*.75),mat('#7a1620',.5)),esf((x,y-.022,z-.065),(w*.5,.04,w*.34),mat('#ff6b7d',.35)),caixa((x,y-.03,z+.045),(w*.95,.03,.035),mat('#ffffff',.3),b=.012)]
    else:
        pts=[]; s=1 if t!='triste' else -1; ww=w if t!='bico' else w*.4
        for i in range(9): a=(i/8-.5)*2; pts.append((x+a*ww,y+abs(a)*.03,z+s*(a*a*.05-.03)))
        L.append(funde(tubo(pts,.017,3),mat('#5a2420',.5),.008,3))
    return L
def bicho(nome,pose,bichoE=None):
    c=(bichoE or E_)[nome]; p=P[pose]; pele=mat(c['pele'],.75,.35,bump=.25,esc=55); claro=mat(c['claro'],.75,.3); L=[]; ping=nome=='pinguim'; corpo=mat(c['camisa'],.7,.25,bump=.1,esc=90) if c.get('camisa') else pele
    hz=1.22; cx,cz=p['cab']; H=Vector((cx*.6,-.03+p['inc']*-.5,hz+cz*.3))
    # corpo
    L.append(funde([esf((0,0,.56),(.33,.28,.34)),esf((0,0,.76),(.25,.22,.24))]+([esf((0,0,.42),(.36,.31,.26))] if ping else []),corpo,.02,8))
    if ping: L.append(esf((0,-.075,.55),(.27,.26,.36),claro))
    if c.get('calca'): L.append(funde([esf((0,0,.40),(.325,.285,.17)),esf((-.16,-.01,.30),(.16,.17,.13)),esf((.16,-.01,.30),(.16,.17,.13))],mat(c['calca'],.7,.2),.018,6))
    if c.get('chef'): L.append(esf((0,-.045,.60),(.285,.26,.33),mat('#ff5a5f',.7,.2)))
    if c.get('num'): L.append(caixa((0,-.285,.68),(.055,.03,.20),mat('#ffffff',.5),b=.01))
    # pernas e pes
    for s,k in ((-1,'pe'),(1,'pd')):
        f=Vector(p[k]); q=Vector((s*.16,0,.32)); j=(q+f)/2+Vector((s*.03,-.07,.05)); alto=f+Vector((0,.02,.10))
        if not ping: L.append(funde(tubo([q,j,alto],[.105,.09,.085]),pele,.016,5))
        ang=-.9 if f.y<-.4 else .6 if f.y>.2 else 0
        sap=mat('#ffa41c',.45,brilho=.3) if ping else mat('#ffffff' if nome in('cachorro','vaca') else '#ffd23a' if nome!='macaco' else '#e8433c',.35,brilho=.6)
        L.append(esf(f+Vector((0,-.07,.075)),(.125,.19,.085),sap,(ang,0,s*.15)))
        if not ping: L.append(esf(f+Vector((0,-.07,.035)),(.135,.2,.045),mat('#2d3340',.6),(ang,0,s*.15)))
    # bracos
    for s,k in ((-1,'me'),(1,'md')):
        h=Vector(p[k]); o=Vector((s*.25,0,.84)); j=(o+h)/2+Vector((s*.09,.06,-.05))
        if ping: L.append(funde(tubo([o,j,h],[.10,.095,.05]),pele,.016,6)); continue
        m1=o.lerp(j,.85); L.append(funde(tubo([o,m1],[.115,.115]),corpo,.016,5)); L.append(funde(tubo([m1,j,h],[.085,.08,.075])+[esf(h,(.115,.105,.115)),esf(h+Vector((-s*.08,-.03,.05)),(.045,.045,.055))],pele,.014,5))
    # cabeca
    R=(.43,.38,.38); ca=[esf(H,R)]
    if nome in('cachorro','urso','vaca','porco'): ca.append(esf(H+Vector((0,-.02,-.13)),(.40,.36,.27)))
    C=[funde(ca,pele,.022,8)]
    fy=H.y-.34
    if nome=='macaco': C+= [esf(H+Vector((s*.13,-.17,.06)),(.18,.225,.19),claro) for s in(-1,1)]
    if nome=='vaca': C.append(esf(H+Vector((.20,-.15,.10)),(.21,.235,.23),mat('#4a3a34',.75,.3)))
    if ping: C+= [esf(H+Vector((s*.14,-.10,-.03)),(.215,.295,.265),claro) for s in(-1,1)]
    if 'foc' in c:
        a,b,d=c['foc']; C.append(esf(H+Vector((0,-.33,-.12)),(a,b,d),claro if nome!='porco' else mat('#ff86a2',.6,.3)))
        if nome in('porco','vaca'): C+= [esf(H+Vector((s*a*.42,-.33-b*.93,-.10)),(.026,.02,.038),mat('#8e3350',.6)) for s in(-1,1)]
        if c.get('nariz'): C.append(esf(H+Vector((0,-.33-b*.85,-.12+d*.55)),(.075,.05,.052),mat(c['nariz'],.15,brilho=1)))
    ez=.10 if nome!='vaca' else .13; cai=pose=='triste'
    for s in(-1,1): C+=olho(H+Vector((s*.15,-.335,ez)),.108)
    for s in(-1,1): C.append(funde(tubo([H+Vector((s*.08,-.37,ez+.17+(.04 if cai else 0 if pose in('chuta','prepara') else .045))),H+Vector((s*.23,-.33,ez+.19-(.07 if cai else 0 if pose in('chuta','prepara') else .03)))],.024,9),mat('#3a2318' if not ping else '#101a30',.7),.01,3))
    if ping: 
        C.append(esf(H+Vector((0,-.43,-.04)),(.13,.14,.05),mat(c['bico'],.35,brilho=.6)))
        if pose in('chuta','festa','tomba'): C.append(esf(H+Vector((0,-.38,-.12)),(.10,.11,.05),mat('#d9661a',.4)))
    else:
        a,b,d=c['foc']; C+=boca(p['boca'],H+Vector((0,-.33-b*.80,-.12-d*.52)),.12 if nome!='porco' else .10)
    for s in(-1,1): C.append(esf(H+Vector((s*.30,-.245,-.06)),(.065,.03,.05),mat('#ff7f86',.8)))
    o=c['orelha']; oc=mat(c['corO'],.75,.35)
    for s in(-1,1):
        if o=='caida': C.append(funde(tubo([H+Vector((s*.30,0,.28)),H+Vector((s*.47,-.03,.20)),H+Vector((s*.52,-.05,-.10))],[.08,.12,.14]),oc,.018,8))
        if o=='porco': C.append(funde(tubo([H+Vector((s*.25,-.06,.28)),H+Vector((s*.33,-.14,.42)),H+Vector((s*.35,-.24,.40))],[.12,.09,.03]),oc,.016,6))
        if o=='urso': C+= [esf(H+Vector((s*.31,0,.30)),(.135,.08,.135),oc),esf(H+Vector((s*.31,-.05,.30)),(.085,.05,.085),claro)]
        if o=='macaco': C+= [esf(H+Vector((s*.46,0,.03)),(.14,.07,.16),oc),esf(H+Vector((s*.46,-.045,.03)),(.09,.04,.11),claro)]
        if o=='vaca': C+= [esf(H+Vector((s*.48,0,.14)),(.17,.06,.09),pele if s<0 else oc,(0,s*.25,0)),funde(tubo([H+Vector((s*.22,0,.34)),H+Vector((s*.28,0,.46)),H+Vector((s*.24,0,.55))],[.05,.04,.018]),mat('#f1ddb0',.4),.012,4)]
    if c.get('chef'): C+= [cil(H+Vector((0,0,.30)),H+Vector((0,0,.50)),.25,mat('#ffffff',.7,.2),.27),funde([esf(H+Vector((math.cos(a)*.17,math.sin(a)*.17,.58)),.16) for a in [i*math.tau/6 for i in range(6)]]+[esf(H+Vector((0,0,.64)),.19)],mat('#ffffff',.7,.2),.02,5)]
    if c.get('chapeu'): C+= [cil(H+Vector((0,0,.335)),H+Vector((0,0,.36)),.40,mat('#e9bd5e',.8,bump=.6,esc=40),.38,48,.01),cil(H+Vector((0,0,.35)),H+Vector((0,0,.56)),.24,mat('#e9bd5e',.8,bump=.6,esc=40),.20,48,.05),cil(H+Vector((0,0,.36)),H+Vector((0,0,.42)),.245,mat('#d93b3b',.7),.238,48)]
    if c.get('cachecol'): L+= [toro((0,0,.93),.24,.075,mat(c['cachecol'],.85,.4,bump=.5,esc=60)),funde(tubo([(.14,-.27,.92),(.19,-.36,.72),(.20,-.35,.56)],[.065,.07,.075]),mat(c['cachecol'],.85,.4,bump=.5,esc=60),.014,5)]
    if nome=='macaco': L.append(funde(tubo([(.2,.25,.4),(.38,.28,.33),(.55,.3,.36),(.66,.3,.48),(.69,.3,.62),(.64,.3,.74),(.56,.3,.78)],.045),pele,.014,5))
    g=grupo(C,'cab'); M=Matrix.Translation(H)@Matrix.Rotation(cx*1.2,4,'Y')@Matrix.Rotation(-cz*.9,4,'X')@Matrix.Translation(-H); g.matrix_world=M
    t=grupo([x for x in L]+[g],'todo'); return t
if __name__=='__main__':
    quais=sys.argv[1].split(','); poses=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else list(P); px=int(sys.argv[3]) if len(sys.argv)>3 else 400
    for n in quais:
        for q in poses:
            limpa(); estudio(); bicho(n,q); cam_orto((0,0,1.0),2.2,px,px,cima=.06); faz(f'{n}_{q}',48)
