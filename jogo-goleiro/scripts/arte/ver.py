import sys; from PIL import Image
L=sys.argv[2].split(','); n=int(sys.argv[1]); t=300; W=Image.new('RGB',(n*t,-(-len(L)//n)*t),'#5f9f6a')
for i,k in enumerate(L):
    a=Image.open(f'out/{k}.png').convert('RGBA'); a.thumbnail((t,t)); W.paste(a,(i%n*t,i//n*t),a)
W.save('ver.png')
