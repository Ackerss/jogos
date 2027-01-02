import random; from PIL import Image,ImageEnhance
r=random.Random(5); B=['cachorro','porco','pinguim','vaca','macaco','urso']; S={(b,p):Image.open(f'out/{b}_{p}.png').convert('RGBA') for b in B for p in('festa','parado')}
def matiz(im,g):
    h,s,v=im.convert('RGB').convert('HSV').split(); h=h.point(lambda x:(x+g)%256); o=Image.merge('HSV',(h,s,v)).convert('RGB'); o.putalpha(im.getchannel('A')); return o
for cena in('campo','noite'):
    r.seed(5)
    for k in range(3):
        W=Image.new('RGBA',(1920,300)); d=18.75+k*.95; x=-12.7+.35*(k%2); ult=None
        while x<12.7:
            b=r.choice([q for q in B if q!=ult]); ult=b; e=r.uniform(.64,.74); t=int(2.2*e*1500/d); im=S[b,'festa' if r.random()<.55 else 'parado']
            if r.random()<.5: im=im.transpose(0)
            # so a roupa muda de cor: mistura metade do corpo para baixo com a cor girada
            g=r.choice((0,0,40,90,150,200))
            if g and b!='pinguim':
                m=matiz(im,g); y0,y1=int(.53*420),int(.80*420); im=im.copy(); M=Image.new('L',im.size,0); M.paste(255,(0,y0,420,y1)); im.paste(m,(0,0),Image.composite(im.getchannel('A'),Image.new('L',im.size,0),M))
            im=im.resize((t,t),3); gy=430+1500*(1.5-(.72*k-.12))/d-280; W.alpha_composite(im,(0,0)) if 0 else W.paste(im,(int(960+1500*x/d-t/2),int(gy-t*.955)),im); x+=r.uniform(.74,.9)
        a=W.getchannel('A'); c=ImageEnhance.Brightness(W.convert('RGB')).enhance({0:.97,1:.9,2:.82}[k]*(1 if cena=='campo' else .62))
        if cena=='noite': c=Image.blend(c,Image.composite(Image.new('RGB',c.size,'#2a2f78'),c,Image.new('L',c.size,255)),.22)
        c.putalpha(a); c.save(f'out/torcida_{cena}_{k}.png')
