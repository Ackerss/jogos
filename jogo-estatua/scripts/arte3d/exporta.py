# Recorta, acerta a cor e junta as peças 3D em public/arte (+ src/pecas.json). Uso: python exporta.py <pasta dos png>
import glob, json, os, sys
from PIL import Image, ImageEnhance as E
R = sys.argv[1]; B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); O = B + '/public/arte'; os.makedirs(O, exist_ok=True)
COR = dict(macaco=(1.14, 1.12), leao=(1.1, 1.12), panda=(1.22, 1.0), coelho=(1.2, 1.15), sapo=(1.0, 1.5), porco=(1.02, 1.45), elefante=(.97, 1.5), elecorpo=(.9, 1.5), tromba=(.97, 1.5), balde=(1, 1.3), mesa=(1.05, 1.2), galinha=(1.2, 1), peixe=(1, 1.3), gosma=(1, 1.35), pato=(1.02, 1.3))
ESC = dict(elefante=.78, elecorpo=.6, mesa=.72, tromba=.5, balde=.7); PPU = 180; J = {}
for f in sorted(glob.glob(R + '/*.png')):
    n = os.path.basename(f)[:-4]
    if n.startswith('fundo') or n == 't1': continue
    im = Image.open(f).convert('RGBA'); W = im.width; a = im.getchannel('A').point(lambda v: 0 if v < 6 else v); b, s = COR.get(n.split('_')[0], (1, 1.1)); c = E.Color(E.Brightness(im.convert('RGB')).enhance(b)).enhance(s); im = Image.merge('RGBA', (*c.split(), a))
    x0, y0, x1, y1 = a.getbbox(); x0, y0, x1, y1 = max(0, x0 - 2), max(0, y0 - 2), min(W, x1 + 2), min(W, y1 + 2); q = im.crop((x0, y0, x1, y1)); J[n] = [round(v / PPU, 4) for v in (x0 - W / 2, y0 - W / 2, x1 - x0, y1 - y0)]
    k = ESC.get(n, .92); q = q.resize((max(8, round(q.width * k)), max(8, round(q.height * k))), Image.LANCZOS); q.save(f'{O}/{n}.webp', quality=88, alpha_quality=90, method=6)
for n in ('dia',):
    f = f'{R}/fundo_{n}.png'
    if os.path.exists(f) and Image.open(f).width > 1000: im = Image.open(f).convert('RGB'); im = E.Contrast(E.Color(im).enhance(1.15)).enhance(1.06); im.save(f'{O}/fundo_{n}.webp', quality=86, method=6)
json.dump(J, open(B + '/src/pecas.json', 'w'), separators=(',', ':')); print(len(J), 'pecas', sum(os.path.getsize(x) for x in glob.glob(O + '/*')) // 1024, 'KB')
