# Transforma o fundo de dia em noite com as lâmpadas acesas. Uso: python noite.py <fundo_dia.png>
import os, sys, numpy as np
from PIL import Image, ImageFilter
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float) / 255; lum = a.mean(2); sat = a.max(2) - a.min(2); H, W = lum.shape; yy, xx = np.mgrid[0:H, 0:W]
L = Image.fromarray((((lum > .86) & (sat < .28) & (yy < 160)) * 255).astype('uint8')); f = lambda r: np.asarray(L.filter(ImageFilter.GaussianBlur(r))).astype(float) / 255
g = f(5)[..., None]; h = np.clip(f(18) * 1.6 + f(60) * 2.2 + f(140) * 3, 0, 1)[..., None]; q = np.exp(-(((xx - 960) / 900) ** 2 + ((yy - 900) / 420) ** 2))[..., None]
b = a ** 1.25 * [.30, .36, .72] + a * q * [.52, .34, .16] + a * h * [.8, .58, .28] + h * [.175, .11, .04]; b = b * (1 - g) + g * [1, .9, .6]
Image.fromarray((np.clip(b, 0, 1) * 255).astype('uint8')).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/arte/fundo_noite.webp'), quality=86)
