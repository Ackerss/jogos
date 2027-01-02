# transforma as figuras em webp: corta cor, ajusta o tamanho e deixa as cores mais vivas
import os,glob,sys; from PIL import Image,ImageEnhance
O='/home/user/arte/out/'; D='/home/user/jogos/jogo-goleiro/public/'; os.makedirs(D+'fig',exist_ok=True); os.makedirs(D+'campo',exist_ok=True)
def vivo(im,c=1.22,k=1.05,b=1.03):
    a=im.getchannel('A') if im.mode=='RGBA' else None; r=im.convert('RGB'); r=ImageEnhance.Color(r).enhance(c); r=ImageEnhance.Contrast(r).enhance(k); r=ImageEnhance.Brightness(r).enhance(b)
    if a: r.putalpha(a)
    return r
Q=90
velho=lambda s,d: not os.path.exists(d) or os.path.getmtime(s)>os.path.getmtime(d)
for n in('bola','ouro'):
    L=[O+f'{n}_{i}.png' for i in range(10)]
    if all(map(os.path.exists,L)) and velho(L[9],D+f'fig/{n}.webp'):
        W=Image.new('RGBA',(2560,256)); [W.paste(vivo(Image.open(p).convert('RGBA')),(i*256,0)) for i,p in enumerate(L)]; W.save(D+f'fig/{n}.webp',quality=Q,method=4); W.crop((0,0,256,256)).resize((128,128),3).save(D+f'fig/f_{n}.webp',quality=Q)
for p in glob.glob(O+'*.png'):
    n=os.path.basename(p)[:-4]
    if n.startswith(('fundo','torcida','placa','bola_','ouro_','capa')): continue
    if not velho(p,D+f'fig/{n}.webp'): continue
    try: im=Image.open(p).convert('RGBA')
    except Exception: continue
    vivo(im).save(D+f'fig/{n}.webp',quality=Q,method=4)
for f in('campo','festa','fazenda','gelo','noite'):
    if os.path.exists(O+f'fundo_{f}.png') and velho(O+f'fundo_{f}.png',D+f'campo/mini_{f}.webp'):
        im=vivo(Image.open(O+f'fundo_{f}.png').convert('RGB'),1.15,1.04,1.06); im=im.resize((1920,1080),3) if im.width!=1920 else im; im.save(D+f'campo/{f}.webp',quality=88,method=4); im.crop((120,60,1800,1005)).resize((284,160),3).save(D+f'campo/mini_{f}.webp',quality=82)
for f in('campo','noite'):
    for k in range(3):
        if velho(O+f'torcida_{f}_{k}.png',D+f'campo/torcida_{f}_{k}.webp'): vivo(Image.open(O+f'torcida_{f}_{k}.png').convert('RGBA')).save(D+f'campo/torcida_{f}_{k}.webp',quality=86,method=4)
print(sum(os.path.getsize(x) for x in glob.glob(D+'fig/*')+glob.glob(D+'campo/*'))//1024,'KB')
