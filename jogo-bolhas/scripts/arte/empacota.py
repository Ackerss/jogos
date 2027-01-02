# Reduz as figuras de /tmp/figuras para public/fig (webp). Uso: python scripts/arte/empacota.py
import glob,os
from PIL import Image
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/fig');os.makedirs(A,exist_ok=True)
for f in sorted(glob.glob('/tmp/figuras/*.png')):
    n=os.path.basename(f)[:-4];t=400 if n[:5] in('bolha','splat') else 360 if n[:6] in('piloto',) else 300
    a=Image.open(f).convert('RGBA');a=a.convert('RGBa').resize((t,t),Image.LANCZOS).convert('RGBA');a.save(f'{A}/{n}.webp',quality=90,alpha_quality=95,method=6)
print(sum(os.path.getsize(x) for x in glob.glob(A+'/*'))//1024,'KB')
