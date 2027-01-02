from PIL import Image,ImageFilter,ImageDraw,ImageFont,ImageEnhance
import glob; P='/home/user/jogos/jogo-goleiro/public/'; A='/home/user/jogos/jogo-goleiro/arte/'; f=lambda n:Image.open(P+f'fig/{n}.webp').convert('RGBA')
def base(nome):
    b=Image.open(P+f'campo/{nome}.webp').convert('RGBA'); t='noite' if nome=='noite' else 'campo'
    T=Image.new('RGBA',b.size); [T.alpha_composite(Image.open(P+f'campo/torcida_{t}_{k}.webp').convert('RGBA'),(0,280)) for k in(2,1,0)]; T.paste((0,0,0,0),(0,472,1920,1080)); T.paste((0,0,0,0),(0,0,69,1080)); T.paste((0,0,0,0),(1851,0,1920,1080)); b.alpha_composite(T); return b
def poe(W,im,x,y,t,a=0,esp=False):
    if esp: im=im.transpose(0)
    im=im.resize((t,int(t*im.height/im.width)),3).rotate(a,3,True); s=Image.new('RGBA',im.size,(10,25,40,0)); s.putalpha(im.getchannel('A').point(lambda v:v*.35)); s=s.filter(ImageFilter.GaussianBlur(t/40)); W.alpha_composite(s,(max(0,int(x-im.width/2+t*.02)),max(0,int(y-im.height/2+t*.04)))) if x-im.width/2>=0 and y-im.height/2>=0 else None
    L=Image.new('RGBA',W.size); L.paste(im,(int(x-im.width/2),int(y-im.height/2))); W.alpha_composite(L)
bola=f('bola').crop((512,0,768,256))
W=base('campo'); k=1.2
for n,x in(('cachorro_chuta',-1.0),('porco_festa',1.05),('pinguim_festa',3.2)): d=10; s=1500/d*k; poe(W,f(n),960+1500*x/d+60,430+225-.455*2.2*s,int(2.2*s))
poe(W,f('torta'),1130,240,330,12); poe(W,f('galinha_1'),1560,330,760,-8); poe(W,bola,800,500,230); poe(W,f('bexiga_r'),1800,640,190,15)
poe(W,f('luva_1'),1240,760,520,14,True); poe(W,f('luva_1'),1640,800,520,-10); W.convert('RGB').save(A+'fundo.webp',quality=88,method=4)
b=base('campo').crop((560,0,1370,1080)).resize((750,1000),3); W=b; poe(W,f('porco_festa'),640,420,230); poe(W,f('galinha_0'),390,560,640,-6); poe(W,f('torta'),620,700,230,14); poe(W,bola,120,690,180); poe(W,f('luva_1'),190,850,400,14,True); poe(W,f('luva_1'),560,860,400,-12)
ttf='/tmp/baloo.ttf'; d=ImageDraw.Draw(W)
for t,y,c,z in(('Goleiro',28,'#ffc21f',150),('Maluco',158,'#ffffff',150)):
    F=ImageFont.truetype(ttf,z); w=d.textlength(t,font=F); d.text((375-w/2,y-30),t,font=F,fill=c,stroke_width=15,stroke_fill='#0d2136')
W.convert('RGB').save(A+'capa.webp',quality=88,method=4)
X=Image.new('RGB',(1600,640)); X.paste(Image.open(A+'capa.webp').resize((480,640)),(0,0)); X.paste(Image.open(A+'fundo.webp').resize((1110,624)),(485,0)); X.save('/tmp/c.jpg')
