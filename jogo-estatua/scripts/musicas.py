#!/usr/bin/env python3
"""Trilhas originais da Estatua dos Bichos (mesmo motor do Voa Carrinho): composicao + sintese offline (numpy/scipy) + medidas.

  python scripts/musicas.py todas          gera as 3 e loops.json
  python scripts/musicas.py baile forro    gera so as citadas
  python scripts/musicas.py verifica       decodifica os mp3 e mede tudo
  python scripts/musicas.py afina          afinacao de cada instrumento (cents)
  python scripts/musicas.py harmonia       melodia x acorde nos tempos fortes

Tudo e circular: notas, filtros, reverb, compressor e limitador dao a volta no fim do
loop, entao o corpo e periodico por construcao. O arquivo leva MARGEM de audio do proprio
loop antes e depois; com 30 ms de cada lado, [0.03, duracao-0.03] e exatamente um periodo.
"""
import itertools, json, math, os, re, subprocess, sys, zlib
for _v in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS'): os.environ.setdefault(_v, '1')
import numpy as np
from scipy import fft as sf
from scipy.ndimage import minimum_filter1d
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

SR = 44100
AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.normpath(os.path.join(AQUI, '..', 'public', 'musica'))
MARGEM = round(.030 * SR)
ALVO_LUFS, TETO_DB = -18.0, -3.2
TAU = 2 * np.pi
db = lambda x: 10 ** (x / 20)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
semente = lambda *a: np.random.default_rng(zlib.crc32(repr(a).encode()))

# ───────────────────────── teoria ─────────────────────────
PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
QUAL = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'maj7': (0, 4, 7, 11),
        'sus4': (0, 5, 7), '7sus4': (0, 5, 7, 10), 'm6': (0, 3, 7, 9), '6': (0, 4, 7, 9)}


def pc(s): return (PC[s[0]] + s.count('#') - s[1:].count('b')) % 12
def midi(s):
    m = re.fullmatch(r'([A-G][#b]?)(\d)', s); return pc(m[1]) + 12 * (int(m[2]) + 1)


class Acorde:
    def __init__(self, s, tr=0):
        corpo, _, bx = s.partition('/')
        m = re.fullmatch(r'([A-G][#b]?)(.*)', corpo)
        self.nome, self.raiz = s, (pc(m[1]) + tr) % 12
        self.pcs = [(self.raiz + i) % 12 for i in QUAL[m[2]]]
        self.baixo = (pc(bx) + tr) % 12 if bx else self.raiz
        self.quinta = (self.raiz + 7) % 12


def le_melodia(txt, tr=0):
    """'E5:.5 G5:1 | ...' -> [(tempo, dur, midi)], conferindo que cada compasso soma 4."""
    out, t = [], 0.0
    for i, comp in enumerate(c for c in txt.split('|') if c.strip()):
        soma = 0
        for tok in comp.split():
            n, d = tok.split(':'); d = float(d)
            if n != 'r': out.append((t + soma, d, midi(n) + tr))
            soma += d
        assert abs(soma - 4) < 1e-9, (i, soma, comp)
        t += 4
    return out


def le_acordes(txt, tr=0):
    """Um item por compasso; 'F G' = dois por compasso -> [(tempo, dur, Acorde)]."""
    out = []
    for i, c in enumerate(x for x in txt.split('|') if x.strip()):
        a = c.split(); d = 4 / len(a)
        out += [(4 * i + k * d, d, Acorde(s, tr)) for k, s in enumerate(a)]
    return out


def conducao(acordes, n, lo, hi):
    """Abre os acordes em n vozes com o menor movimento de uma para a outra."""
    out, ant = [], None
    for _, _, a in acordes:
        cand = [p for p in range(lo, hi + 1) if p % 12 in a.pcs]
        essenc = {a.pcs[1]} | ({a.pcs[3]} if len(a.pcs) > 3 else {a.pcs[0]})
        melhor = None
        for v in itertools.combinations(cand, n):
            if any(y - x < 2 for x, y in zip(v, v[1:])): continue
            s = {p % 12 for p in v}
            custo = 9 * sum(y - x == 13 for x, y in itertools.combinations(v, 2)) + 12 * len(essenc - s) + 3 * (min(n, len(a.pcs)) - len(s))
            custo += sum(abs(x - y) for x, y in zip(v, ant)) if ant else abs(sum(v) / n - (lo + hi) / 2) * 2
            custo += .25 * abs(sum(v) / n - (lo + hi) / 2)
            if melhor is None or custo < melhor[0]: melhor = (custo, v)
        ant = melhor[1]; out.append(ant)
    return out


# ───────────────────────── sintese: cordas, laminas, sopros ─────────────────────────
def saida(x, ms=12):
    n = min(len(x), int(ms * SR / 1000)); x = x.copy(); x[-n:] *= .5 + .5 * np.cos(np.linspace(0, np.pi, n)); return x


def corda(f, dur, t60, s=.25, pos=.2, brilho=.5, ruido=.25, rng=None):
    """Karplus-Strong com atraso fracionario de Lagrange (afinado) e duas polarizacoes."""
    rng = rng or semente('corda', f)
    n = int(dur * SR); y = np.zeros(n)
    for det, tt, g0 in ((1.0, t60, .75), (1.0005, t60 * .38, .35)):
        P = SR / (f * det); d = P - 1; N = int(d - 1); D = d - N
        h = [np.prod([(D - m) / (k - m) for m in range(4) if m != k]) for k in range(4)]
        w = TAU * f / SR; g = min(.99996, 10 ** (-3 / (f * tt)) / (1 - s + s * math.cos(w)))
        c = np.convolve(h, [s / 2, 1 - s, s / 2]) * g
        a = np.zeros(N + 6); a[0] = 1; a[N:N + 6] -= c
        M = int(P * (1 + pos)) + 8; x = np.zeros(n)
        puls = np.zeros(M); puls[0] = 1; puls[int(pos * P) + 1] -= 1
        rui = np.zeros(M); k = int(P); r = rng.standard_normal(k); rui[:k] = (r - r.mean()) * np.hanning(k) * 2 / math.sqrt(P)
        e = puls + ruido * rui * 3; p = 1 - brilho
        e = lfilter([1 - p], [1, -p], lfilter([1 - p], [1, -p], e))
        m = min(M, n); x[:m] = e[:m]; x[:m] -= x[:m].mean()
        y += g0 * lfilter([1.0], a, x)
    return y


def norma(y, alvo=.25):
    n = int(.12 * SR); return y * (alvo / (np.sqrt(np.mean(y[:n] ** 2)) + 1e-9))


def modal(f, dur, modos, ataque=.0012, rng=None):
    rng = rng or semente('modal', f); t = np.arange(int(dur * SR)) / SR; y = np.zeros(len(t))
    for r, a, t60 in modos:
        if r * f < 13000: y += a * np.sin(TAU * r * f * t + rng.uniform(-.3, .3)) * np.exp(-6.91 * t / t60)
    return y * np.minimum(1, t / ataque)


def faixa(lo, hi, ordem=2): return butter(ordem, [lo, hi], 'bandpass', fs=SR, output='sos')
def chiado(n, lo, hi, rng, ordem=2): return sosfilt(faixa(lo, hi, ordem), rng.standard_normal(n + 400))[400:]
def eixo(d): return np.arange(int(d * SR)) / SR


def i_uke(m, v, r):   return norma(corda(hz(m), 1.5, 1.5 * (392 / hz(m)) ** .4, .30, .24, .30 + .22 * v, .22, r))
def i_nylon(m, v, r): return norma(corda(hz(m), 1.9, 2.2 * (262 / hz(m)) ** .4, .34, .26, .24 + .2 * v, .15, r))
def i_twang(m, v, r):
    y = corda(hz(m), 1.9, 2.6 * (220 / hz(m)) ** .35, .14, .11, .42 + .2 * v, .12, r); return norma(np.tanh(1.6 * y / np.abs(y).max()))
def i_banjo(m, v, r): return norma(corda(hz(m), .8, .55 * (330 / hz(m)) ** .3, .2, .12, .45 + .2 * v, .35, r))
def i_abafa(m, v, r): return norma(corda(hz(m), .16, .09, .4, .2, .42 + .2 * v, .6, r))
def i_pizz(m, v, r):  return norma(corda(hz(m), .7, .34 * (294 / hz(m)) ** .35, .45, .3, .2 + .18 * v, .2, r))
def i_baixo(m, v, r): return norma(corda(hz(m), 1.5, 1.5, .5, .28, .13 + .08 * v, .1, r))


def i_marimba(m, v, r):
    f = hz(m); b = (262 / f) ** .5; y = modal(f, 1.3, [(1, 1, 1.1 * b), (3.95, .20 + .14 * v, .22 * b), (9.6, .05 + .06 * v, .07), (2, .03, .4)], rng=r)
    n = int(.02 * SR); y[:n] += chiado(n, 250, 1600, r) * np.hanning(2 * n)[n:] * .22 * v; return norma(y)
def i_metal(m, v, r):  # tambor de aco
    f = hz(m); t = eixo(1.5); y = np.zeros(len(t))
    for ra, a, t6, at in ((1, 1, .95, .002), (1.0022, .28, .7, .004), (2, .62 * (.6 + .5 * v), .75, .012), (2.006, .16, .6, .02), (3, .20 * v + .05, .42, .006), (4.01, .15 * v, .3, .004), (5.03, .06 * v, .18, .002), (6.2, .04 * v, .1, .002)):
        if f * ra < 11000: y += a * np.sin(TAU * ra * f * t + r.uniform(0, 1)) * np.exp(-6.91 * t / t6) * (1 - np.exp(-t / at))
    n = int(.012 * SR); y[:n] += chiado(n, 500, 3200, r) * np.linspace(1, 0, n) * .16; return norma(y)
def i_glock(m, v, r):  return norma(modal(hz(m), 1.8, [(1, 1, 1.7), (1.0015, .25, 1.3), (2.756, .16 + .12 * v, .5), (5.404, .05 * v, .18)], rng=r))
def i_celesta(m, v, r):
    y = modal(hz(m), 1.9, [(1, 1, 1.5), (1.0012, .3, 1.1), (2, .15, .8), (3, .10 * v, .4), (4.08, .09 * v, .25), (6.3, .03 * v, .1)], .002, r)
    n = int(.015 * SR); y[:n] += chiado(n, 300, 1500, r) * np.linspace(1, 0, n) * .07; return norma(y)
def i_ep(m, v, r):  # piano eletrico
    f = hz(m); t = eixo(1.8); i = (.5 + 1.0 * v) * np.exp(-t * 5) + .22
    y = np.sin(TAU * f * t + i * np.sin(TAU * f * t + .2)) * np.exp(-t * 2.3) + .05 * v * np.sin(TAU * f * 7.02 * t) * np.exp(-t * 20)
    return norma(y * np.minimum(1, t / .0025))
def pulsado(f, dur, nh, incl, a, b, v):  # harmonicos que fecham com o tempo (filtro com envelope)
    t = eixo(dur); y = np.zeros(len(t))
    for n in range(1, nh + 1):
        if n * f < 9000: y += n ** -incl * np.sin(TAU * n * f * t + .15 * n) * np.exp(-t * (a + b * n * (1.3 - .5 * v)))
    return norma(y * np.minimum(1, t / .003))
def i_sbaixo(m, v, r): return pulsado(hz(m), 1.0, 14, 1.0, 1.6, 1.5, v)
def i_arpejo(m, v, r): return pulsado(hz(m), .9, 12, 1.15, 3.2, 2.6, v)


TIMBRE = {  # amplitude dos harmonicos, sopro, vibrato(cents, Hz), deslize(ms), ataque(ms)
    'assobio': dict(h=(1, .060, .022), ar=.050, vib=16, rate=5.4, desl=55, atq=38),
    'flauta': dict(h=(1, .42, .20, .085, .035, .015), ar=.045, vib=13, rate=5.0, desl=28, atq=45),
    'lead': dict(h=tuple(1 / n / math.sqrt(1 + (n / 5.5) ** 4) for n in range(1, 13)), ar=0, vib=10, rate=5.3, desl=32, atq=14, dobra=5),
    'suave': dict(h=tuple(1 / n ** 1.1 / math.sqrt(1 + (n / 4.5) ** 4) for n in range(1, 11)), ar=0, vib=12, rate=4.8, desl=60, atq=40, dobra=6),
}


def frase(notas, nome, rng):
    """notas: [(ini_s, dur_s, midi, vel)] contiguas -> mono; uma voz so, com ligadura, sopro e vibrato."""
    T = TIMBRE[nome]; fim = notas[-1][0] + notas[-1][1]; n = int((fim + .12) * SR); t = np.arange(n) / SR
    p = np.zeros(n); e = np.zeros(n); vib = np.zeros(n); ant = None
    for i, (a, d, m, v) in enumerate(notas):
        i0, i1 = int(a * SR), int((a + d) * SR); i1 = n if i == len(notas) - 1 else i1
        p[i0:i1] = m; u = t[i0:i1] - a
        e[i0:i1] = v * (1 - .16 * np.minimum(1, u / .6))
        vib[i0:i1] = np.clip((u - .16) / .25, 0, 1)
        if i == 0: p[i0:i0 + int(.03 * SR)] -= .35
        if i:  # articulacao entre notas
            w = int(.030 * SR); q = .25 if m == ant else .62; j0, j1 = max(0, i0 - w), min(n, i0 + w // 2)
            e[j0:j1] *= 1 - (1 - q) * np.hanning(j1 - j0)
        ant = m
    solta = min(.09, notas[-1][1] * .25); e[t > fim - solta] = 0
    def liso(x, ms):
        k = np.hanning(max(3, int(ms * SR / 1000)) | 1); k /= k.sum(); h = len(k) // 2
        return fftconvolve(np.pad(x, h, mode='edge'), k, 'valid')
    p = liso(p, T['desl']); vib = liso(vib, 60); e[:2] = 0
    k = int(T['atq'] * SR / 1000); e = liso(np.concatenate([np.zeros(k), e, np.zeros(k)]), T['atq'])[k:k + n]
    deriva = liso(rng.standard_normal(n), 700); deriva /= np.abs(deriva).max() + 1e-9
    fv = TAU * np.cumsum(T['rate'] + .5 * deriva) / SR
    cents = vib * T['vib'] * np.sin(fv) + 2 * deriva
    f = 440 * 2 ** ((p - 69) / 12 + cents / 1200)
    y = np.zeros(n); rel = np.clip(e / (e.max() + 1e-9), 0, 1)
    for det in ((-T['dobra'], T['dobra']) if T.get('dobra') else (0,)):
        fase = TAU * np.cumsum(f * 2 ** (det / 1200)) / SR + rng.uniform(0, 1)
        for h, a in enumerate(T['h'], 1): y += a * np.sin(h * fase) * rel ** (.35 * (h - 1))
    y *= e * (1 + .05 * vib * np.sin(fv + .6))
    if T['ar']:
        s = liso(rng.standard_normal(n), .7) * np.sin(TAU * np.cumsum(f) / SR); s /= s.std()
        y += T['ar'] * e * (s + .35 * chiado(n, 1800, 6000, rng) / .45)
    return y * (.25 / (np.sqrt(np.mean(y ** 2)) + 1e-9)) * np.mean([x[3] for x in notas])


def tapete(m, dur, rng, corte=1500, atq=.22, solta=.45, abre=7.0, vozes=5):
    """Serras desafinadas com filtro suave, abertas no estereo."""
    f = hz(m); N = 2048; x = np.arange(N + 1) / N; tab = np.zeros(N + 1)
    for h in range(1, int(7000 / f) + 1): tab += np.sin(TAU * h * x) / h / math.sqrt(1 + (h * f / corte) ** 4)
    n = int((dur + solta) * SR); t = np.arange(n) / SR; out = np.zeros((n, 2))
    for i in range(vozes):
        k = (i / (vozes - 1) * 2 - 1); det = k * abre
        fa = f * 2 ** (det / 1200) * t + rng.uniform() + .0006 * f / 5 * np.sin(TAU * (4.6 + .3 * i) * t + rng.uniform(0, 6))
        y = np.interp(fa % 1, x, tab); pan = k * .75 * (-1) ** i
        out[:, 0] += y * math.cos((pan + 1) * np.pi / 4); out[:, 1] += y * math.sin((pan + 1) * np.pi / 4)
    env = np.minimum(1, t / atq); env = env * env * (3 - 2 * env)
    q = np.clip((t - dur) / solta, 0, 1); env *= (.5 + .5 * np.cos(np.pi * q))
    return out * env[:, None] * .16


# ───────────────────────── percussao ─────────────────────────
def p_bumbo(v, r, f0=52, f1=125, d=.26):
    t = eixo(.42); fr = f0 + (f1 - f0) * np.exp(-t / .022)
    y = np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t * 6.9 / d * .8) * np.minimum(1, t / .0015)
    n = int(.008 * SR); y[:n] += chiado(n, 900, 3200, r) * np.linspace(1, 0, n) * .12 * v; return saida(y, 60)
def p_caixa(v, r, d=.16, tom=190):
    t = eixo(.32); y = .5 * np.sin(TAU * (tom + 30 * np.exp(-t / .012)) * t) * np.exp(-t / .045) + .25 * np.sin(TAU * tom * 1.72 * t) * np.exp(-t / .03)
    return saida((y + chiado(len(t), 900, 6200, r, 1) * np.exp(-t * 6.9 / d) * (.45 + .25 * v)) * np.minimum(1, t / .001), 40)
def p_vassoura(v, r): t = eixo(.16); return saida(chiado(len(t), 1300, 6500, r, 1) * np.minimum(1, t / .006) * np.exp(-t / .034))
def p_aro(v, r): return saida(modal(1046.5, .09, [(1, 1, .05), (2.0, .6, .035), (3.3, .2, .02)], .0006, r))
def p_palma(v, r):
    t = eixo(.3); e = np.zeros(len(t))
    for k, o in enumerate((0, .0095, .0185, .027)):
        u = t - o - r.uniform(-.001, .001); e += np.where(u > 0, np.exp(-np.maximum(u, 0) / (.0045 if k < 3 else .045)), 0) * (.75 if k < 3 else 1)
    return saida(chiado(len(t), 800, 3000, r, 1) * e)
def p_ganza(v, r): t = eixo(.11); return saida(chiado(len(t), 4200, 8800, r) * np.minimum(1, t / .018) ** 1.5 * np.exp(-np.maximum(0, t - .018) / .019))
def metalico(t, r, lo, hi, n): return sum(np.sin(TAU * r.uniform(lo, hi) * t + r.uniform(0, 6)) for _ in range(n)) / math.sqrt(n)
def p_chimbal(v, r): t = eixo(.09); return saida((.5 * metalico(t, r, 5200, 9800, 12) + chiado(len(t), 6000, 10500, r)) * np.exp(-t / .016) * np.minimum(1, t / .001))
def p_aberto(v, r): t = eixo(.3); return saida((.5 * metalico(t, r, 4800, 9500, 16) + chiado(len(t), 5500, 10500, r)) * np.exp(-t / .07) * np.minimum(1, t / .002), 50)
def p_pandeiro(v, r):
    t = eixo(.22); y = np.zeros(len(t))
    for _ in range(5): o = r.uniform(0, .02); u = np.maximum(0, t - o); y += metalico(t, r, 4800, 9000, 4) * np.exp(-u / .035) * (t > o)
    return saida(y * .4 + chiado(len(t), 2500, 7000, r) * np.exp(-t / .02) * .4, 40)
def p_guizos(v, r):
    t = eixo(.4); y = np.zeros(len(t))
    for _ in range(12):
        o = abs(r.normal(0, .016)); u = np.maximum(0, t - o); f = r.uniform(3200, 7600)
        y += (t > o) * np.minimum(1, u / .002) * np.exp(-u / r.uniform(.03, .09)) * np.sin(TAU * f * u) * r.uniform(.4, 1)
    return saida(y * .3, 50)
def p_casco(v, r, f=1): return saida(modal(659.3 * f, .12, [(1, 1, .07), (1.682, .5, .05), (2.9, .22, .03), (4.4, .08, .02)], .0008, r))
def p_casco2(v, r): return p_casco(v, r, 2 / 3)  # mi e la: cascos afinados com a musica
def p_conga(v, r, f=196):
    t = eixo(.35); y = np.sin(TAU * np.cumsum(f * (1 + .13 * np.exp(-t / .018))) / SR) * np.exp(-t / .085) + .25 * np.sin(TAU * f * 1.78 * t) * np.exp(-t / .03)
    n = int(.01 * SR); y[:n] += chiado(n, 700, 3000, r) * np.linspace(1, 0, n) * .35; return saida(y * np.minimum(1, t / .0008), 40)
def p_conga2(v, r): return p_conga(v, r, 261.6)
def p_tom(v, r, f=150):
    t = eixo(.45); y = np.sin(TAU * np.cumsum(f * (1 + .35 * np.exp(-t / .03))) / SR) * np.exp(-t / .11) + .2 * chiado(len(t), 400, 2600, r) * np.exp(-t / .02)
    return saida(y * np.minimum(1, t / .001), 60)
def p_tomA(v, r): return p_tom(v, r, 215)
def p_tomB(v, r): return p_tom(v, r, 165)
def p_tomC(v, r): return p_tom(v, r, 122)
def p_prato(v, r):
    t = eixo(1.5); y = .5 * metalico(t, r, 2600, 8800, 40) * np.exp(-t / .38) + chiado(len(t), 3000, 9000, r, 1) * np.exp(-t / .26)
    return saida(y * np.minimum(1, t / .004), 200)
def p_triang(v, r): return saida(modal(2350, 1.0, [(1, .5, .8), (1.62, .6, .9), (2.34, .35, .6), (3.1, .2, .4)], .001, r), 60)


# ───────────────────────── mesa: tudo circular ─────────────────────────
def biquad(tipo, f, g=0, q=.8):
    A = 10 ** (g / 40); w = TAU * f / SR; c, al = math.cos(w), math.sin(w) / (2 * q); r = 2 * math.sqrt(A) * al
    if tipo == 'pico': b, a = [1 + al * A, -2 * c, 1 - al * A], [1 + al / A, -2 * c, 1 - al / A]
    elif tipo == 'pa': b, a = [(1 + c) / 2, -1 - c, (1 + c) / 2], [1 + al, -2 * c, 1 - al]
    elif tipo == 'pb': b, a = [(1 - c) / 2, 1 - c, (1 - c) / 2], [1 + al, -2 * c, 1 - al]
    elif tipo == 'passa': b, a = [1 - al, -2 * c, 1 + al], [1 + al, -2 * c, 1 - al]  # so fase: espalha o ataque como uma caixa de madeira
    elif tipo == 'agudo': b, a = [A * (A + 1 + (A - 1) * c + r), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - r)], [A + 1 - (A - 1) * c + r, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - r]
    elif tipo == 'grave': b, a = [A * (A + 1 - (A - 1) * c + r), 2 * A * (A - 1 - (A + 1) * c), A * (A + 1 - (A - 1) * c - r)], [A + 1 + (A - 1) * c + r, -2 * (A - 1 + (A + 1) * c), A + 1 + (A - 1) * c - r]
    return b, a


_RESP = {}
def resposta(L, eq):
    z = np.exp(-1j * TAU * np.arange(L // 2 + 1) / L); H = np.ones(len(z), complex)
    for e in eq:
        if (L, e) not in _RESP:
            b, a = biquad(*e); _RESP[L, e] = (b[0] + z * (b[1] + z * b[2])) / (a[0] + z * (a[1] + z * a[2]))
        H *= _RESP[L, e]
    return H


# corpos ressonantes e filtros por instrumento
ESP = tuple(('passa', f, 0, .9) for f in (260, 520, 900, 1500, 2400, 3800)); ESPG = tuple(('passa', f, 0, .8) for f in (70, 130, 240, 450, 900))
EQ = {
    'uke': (('pa', 190, 0, .7), ('pico', 420, 4, 1.6), ('pico', 1050, 2.5, 1.5), ('pico', 2300, 2, 1.2), ('agudo', 6000, -6, .7)) + ESP,
    'nylon': (('pa', 110, 0, .7), ('pico', 210, 3, 1.5), ('pico', 440, 2, 1.5), ('pico', 2600, 2, 1), ('agudo', 6000, -6, .7)) + ESP,
    'twang': (('pa', 110, 0, .7), ('pico', 380, -2, 1), ('pico', 1900, 4, 1.1), ('pb', 6000, 0, .7)) + ESP,
    'banjo': (('pa', 240, 0, .8), ('pico', 620, 5, 1.6), ('pico', 1700, 4, 1.4), ('pico', 3000, 2, 1.2), ('pb', 7000, 0, .7)) + ESP,
    'abafa': (('pa', 300, 0, .7), ('pico', 1500, 4, .9), ('pb', 7000, 0, .7)) + ESP,
    'pizz': (('pa', 150, 0, .7), ('pico', 290, 4, 1.5), ('pico', 560, 3, 1.5), ('pb', 5000, 0, .7)) + ESP,
    'baixo': (('pa', 42, 0, .8), ('pico', 95, 1, 1), ('pico', 240, -2, 1), ('pico', 750, 3, .9), ('pb', 3200, 0, .6)) + ESPG,
    'sopro': (('pa', 280, 0, .7), ('agudo', 7000, -4, .7)),
    'lamina': (('pa', 130, 0, .7), ('agudo', 6500, -4, .7)),
    'aco': (('pa', 190, 0, .7), ('pico', 900, 1.5, 1), ('pico', 3000, -2.5, .9), ('pb', 8000, 0, .7)),
    'sino': (('pa', 300, 0, .7), ('pico', 3200, -2, .8), ('agudo', 7500, -5, .7)),
    'pad': (('pa', 190, 0, .6), ('pico', 420, -2, .8), ('agudo', 5000, -3, .7)),
    'ep': (('pa', 200, 0, .7), ('pico', 1500, 1.5, .8), ('agudo', 6000, -2, .7)),
    'lead': (('pa', 240, 0, .7), ('pb', 5200, 0, .6)),
    'bumbo': (('pa', 38, 0, .8), ('pico', 260, -3, .9), ('pb', 5500, 0, .7)),
    'pele': (('pa', 110, 0, .7), ('pico', 400, -2, 1), ('agudo', 6000, -4, .7)),
    'agudos': (('pa', 2200, 0, .6), ('agudo', 8000, -5, .7), ('pb', 12500, 0, .7)),
    'palma': (('pa', 500, 0, .7), ('pb', 7000, 0, .7)),
    'casco': (('pa', 280, 0, .7), ('pb', 6000, 0, .7)),
    '': (),
}


def lufs_circular(y):
    """Volume BS.1770 (K, blocos de 400 ms com portao) de um loop estereo."""
    L = len(y); H = resposta(L, (('agudo', 1681.97, 4.0, .7072), ('pa', 38.135, 0, .5003)))
    k = sf.irfft(sf.rfft(y, axis=0) * H[:, None], L, axis=0); p = (k ** 2).sum(1)
    c = np.concatenate([[0], np.cumsum(np.concatenate([p, p[:SR]]))]); w = int(.4 * SR)
    b = np.array([(c[i + w] - c[i]) / w for i in range(0, L, w // 4)]); l = -.691 + 10 * np.log10(b + 1e-12)
    b, l = b[l > -70], l[l > -70]
    if not len(b): return -99.
    return -.691 + 10 * np.log10(b[l > -.691 + 10 * np.log10(b.mean()) - 10].mean())


def ri_reverb(seg, rng):
    """Sala curta: reflexoes iniciais + cauda com agudo caindo mais rapido."""
    n = int(seg * 1.25 * SR); t = np.arange(n) / SR; ir = np.zeros((n, 2))
    for c in (0, 1):
        for lo, hi, k in ((180, 500, .9), (500, 1400, 1.0), (1400, 3200, .8), (3200, 7000, .5)):
            ir[:, c] += chiado(n, lo, hi, rng, 1) * np.exp(-6.91 * t / (seg * k)) * {180: .7, 500: 1, 1400: .8, 3200: .4}[lo]
        ir[:, c] *= np.clip((t - .012) / .012, 0, 1)
        for _ in range(7): ir[int(rng.uniform(.007, .045) * SR), c] += rng.choice([-1, 1]) * rng.uniform(.8, 2)
    return saida(ir.T.copy()[0], 80)[:, None] * [1, 0] / np.sqrt((ir[:, 0] ** 2).sum()) + saida(ir.T.copy()[1], 80)[:, None] * [0, 1] / np.sqrt((ir[:, 1] ** 2).sum())


class Faixa:
    def __init__(s, nome, bpm, comp, acordes, tr=0, suingue=0.0, sala=1.1):
        s.nome, s.comp, s.tr, s.su, s.sala = nome, comp, tr, suingue, sala
        s.L = sf.next_fast_len(round(comp * 240 / bpm * SR)); s.T = s.L / (comp * 4)
        s.bpm = 60 * SR / s.T; s.ac = le_acordes(acordes, tr); assert s.ac[-1][0] + s.ac[-1][1] == comp * 4
        s.st, s.cfg, s.cache, s.rng, s.k, s.chutes = {}, {}, {}, semente(nome), 0, []

    def pos(s, b):  # tempo musical -> segundos, com suingue
        i = math.floor(b + 1e-9); f = b - i; h = .5 + s.su
        return (i + (f / .5 * h if f < .5 else h + (f - .5) / .5 * (1 - h))) * s.T / SR

    def canal(s, nome, vol, eq='', rev=.12, pan=0., eco=0., largo=0.): s.cfg[nome] = dict(vol=vol, eq=eq, rev=rev, pan=pan, eco=eco, largo=largo)

    def poe(s, canal, y, seg, g=1., pan=0.):
        b = s.st.setdefault(canal, np.zeros((s.L, 2))); pan = float(np.clip(pan + s.cfg[canal]['pan'], -1, 1))
        if y.ndim == 1: a = (pan + 1) * np.pi / 4; y = np.stack([y * math.cos(a), y * math.sin(a)], 1) * 1.414
        i = round(seg * SR) % s.L; y = y * g
        while len(y): n = min(len(y), s.L - i); b[i:i + n] += y[:n]; y = y[n:]; i = 0

    def nota(s, canal, inst, m, b, d, v=.8, pan=0., jit=.005, solta=None, atraso=0.):
        v = float(np.clip(v * s.rng.normal(1, .07), .15, 1)); s.k += 1; q = max(1, round(v * 4)); ch = (inst.__name__, m, q, s.k % 3)
        if ch not in s.cache: s.cache[ch] = inst(m, q / 4, semente(*ch))
        y = s.cache[ch]
        if solta is not None:
            n = int((s.pos(b + d) - s.pos(b)) * SR); w = int(solta * SR)
            if n + w < len(y): y = y[:n + w].copy(); y[n:] *= .5 + .5 * np.cos(np.linspace(0, np.pi, w))
        s.poe(canal, y, s.pos(b) + np.clip(s.rng.normal(0, jit), -2.2 * jit, 2.2 * jit) + atraso, v ** 1.3, pan)

    def bate(s, canal, inst, b, v=.8, pan=0., jit=.0035):
        v = float(np.clip(v * s.rng.normal(1, .08), .08, 1)); s.k += 1; q = max(1, round(v * 3)); ch = (inst.__name__, q, s.k % 5)
        if ch not in s.cache: s.cache[ch] = inst(q / 3, semente(*ch))
        t = s.pos(b) + np.clip(s.rng.normal(0, jit), -2.2 * jit, 2.2 * jit); s.poe(canal, s.cache[ch], t, v ** 1.3, pan)
        if inst is p_bumbo: s.chutes.append((t, v))

    def grade(s, canal, inst, pad, comps, pan=0., g=1., jit=.0035):
        """Grade de bateria: X .95  x .72  o .45  - .25 ; o compasso e dividido pelo tamanho do texto."""
        for c in comps:
            for i, ch in enumerate(pad):
                if ch in 'Xxo-': s.bate(canal, inst, 4 * c + 4 * i / len(pad), {'X': .95, 'x': .72, 'o': .45, '-': .25}[ch] * g, pan, jit)

    def virada(s, c, canal='toms', forte=.8, curta=False, prato='prato'):
        """Virada no fim do compasso c, subindo, com prato leve na cabeca do proximo."""
        seq = ((3, p_tomA), (3.5, p_tomB), (3.75, p_tomC)) if curta else ((2, p_tomA), (2.5, p_tomA), (2.75, p_tomB), (3, p_tomB), (3.25, p_tomB), (3.5, p_tomC), (3.75, p_tomC))
        for i, (b, p) in enumerate(seq): s.bate(canal, p, 4 * c + b, forte * (.6 + .4 * i / (len(seq) - 1)), {p_tomA: -.35, p_tomB: 0, p_tomC: .35}[p])
        if prato and not curta: s.bate(prato, p_prato, 4 * c + 4, .7, .3)

    def acorde_em(s, b):
        b = (b + 1e-6) % (s.comp * 4)
        return next(a for t, d, a in s.ac if t <= b < t + d)

    def levada(s, canal, inst, n, lo, hi, pad, comps, esp=.011, v=.8, solta=.03, teto=None):
        """Batida de corda: posicoes pares do padrao descem, impares sobem."""
        vz = conducao(s.ac, n, lo, hi); M = len(pad); hits = [(4 * c + 4 * i / M, ch, i) for c in comps for i, ch in enumerate(pad) if ch in 'Xxo-']
        for j, (b, ch, i) in enumerate(hits):
            k = next(q for q, (t, d, _) in enumerate(s.ac) if t <= b + 1e-6 < t + d); prox = hits[j + 1][0] if j + 1 < len(hits) else b + 1
            d = min(prox - b, teto or 2.0); notas = vz[k] if i % 2 == 0 else vz[k][::-1]; g = {'X': .95, 'x': .75, 'o': .55, '-': .35}[ch] * v
            j0 = np.clip(s.rng.normal(0, .004), -.009, .009)
            for q, m in enumerate(notas): s.nota(canal, inst, m, b, d, g * (1 - .07 * q), pan=(q / (n - 1) - .5) * .25, jit=.0012, solta=solta, atraso=j0 + q * esp * (1 if i % 2 == 0 else .75))

    def melodia(s, canal, quem, notas, v=.85, oit=0, jit=.006, solta=.12):
        """Instrumento de ataque (funcao) ou sopro/sintetizador ligado (nome em TIMBRE)."""
        ac = lambda b: {0: 1.0, 2: .95}.get(round(b % 4, 3), .9 if b % 1 < .01 else .8)
        if callable(quem):
            for b, d, m in notas: s.nota(canal, quem, m + 12 * oit, b, d, v * ac(b), jit=jit, solta=solta)
            return
        grupo = []
        for i, (b, d, m) in enumerate(notas):
            t0, t1 = s.pos(b), s.pos(b + d); grupo.append([t0 + np.clip(s.rng.normal(0, jit), -.012, .012), t1, m + 12 * oit, v * ac(b) * s.rng.normal(1, .04)])
            if i == len(notas) - 1 or abs(notas[i + 1][0] - b - d) > .01 or (d >= 2 and b % 4 == 0 and s.rng.uniform() < .3):
                z = grupo[0][0]; ini = [g[0] - z for g in grupo] + [grupo[-1][1] - z]
                s.poe(canal, frase([(ini[k], ini[k + 1] - ini[k], g[2], g[3]) for k, g in enumerate(grupo)], quem, s.rng), z - TIMBRE[quem]['atq'] * .0004); grupo = []

    def segunda(s, notas, escala):
        """Segunda voz abaixo: nota do acorde quando a melodia e do acorde; senao, terca da escala."""
        out = []
        for b, d, m in notas:
            a = s.acorde_em(b).pcs; usa = a if m % 12 in a else escala
            out.append((b, d, next(m - i for i in (3, 4, 5, 6, 7, 8, 9) if (m - i) % 12 in usa)))
        return out

    def base(s, canal, comps, n, lo, hi, corte=1400, v=.8, atq=.22, solta=.45, abre=7.):
        vz = conducao(s.ac, n, lo, hi)
        for (b, d, _), ms in zip(s.ac, vz):
            if b // 4 in comps:
                for m in ms: s.poe(canal, tapete(m, d * s.T / SR - .05, s.rng, corte, atq, solta, abre), s.pos(b) - .03, v * (hz(60) / hz(m)) ** .25)

    def grave(s, p, lo=33): return lo + (p - lo) % 12

    def mistura(s):
        L = s.L; rng = semente(s.nome, 'sala'); seco = np.zeros((L, 2)); env = np.zeros((L // 2 + 1, 2), complex); eco = np.zeros_like(env)
        # o bumbo abre espaco no baixo e nas bases (suave, no tempo certo)
        duck = np.zeros(L + SR); g = np.exp(-np.arange(int(.22 * SR)) / (.07 * SR)) * np.minimum(1, np.arange(int(.22 * SR)) / (.004 * SR))
        for t, v in s.chutes: i = round(t * SR) % L; duck[i:i + len(g)] = np.maximum(duck[i:i + len(g)], g * v)
        duck[:SR] = np.maximum(duck[:SR], duck[L:]); duck = duck[:L]; s.medida, s.doma = {}, {}
        for nome, x in s.st.items():
            c = s.cfg[nome]; X = sf.rfft(x, axis=0) * resposta(L, EQ[c['eq']])[:, None]
            if c['largo']:  # dobra curta de um lado (Haas) so na parte lateral
                f = np.arange(L // 2 + 1) / L; M = X.sum(1) / 2 * np.exp(-1j * TAU * f * round(.013 * SR)) * c['largo']; M[:int(300 * L / SR)] = 0; X[:, 0] += M; X[:, 1] -= M
            x = sf.irfft(X, L, axis=0)
            if c['eq'] in ('baixo', 'pad', 'ep'): x *= (1 - {'baixo': .45, 'pad': .25, 'ep': .15}[c['eq']] * duck)[:, None]
            if c['eq'] in ('uke', 'nylon', 'twang', 'banjo', 'baixo', 'lamina', 'aco', 'sino', 'pizz', 'casco', 'abafa'):  # arredonda so os picos do ataque
                bl = SR // 20; q = (x[:L // bl * bl] ** 2).mean(1).reshape(-1, bl).mean(1); lim = {'abafa': 9, 'casco': 9, 'uke': 7, 'banjo': 7, 'pizz': 7}.get(c['eq'], 5.5) * np.sqrt(np.percentile(q[q > q.max() * .01], 80)); lp = lim * np.tanh(x / lim); k = (x * lp).sum() / (x * x).sum(); s.doma[nome] = 10 * math.log10(((lp - k * x) ** 2).sum() / (k * k * (x * x).sum())); x = lp
            ganho = db(c['vol'] - lufs_circular(x)); x *= ganho; s.medida[nome] = 20 * math.log10(np.abs(x).max() + 1e-9)
            seco += x; X = sf.rfft(x, axis=0); env += X * c['rev']
            if c['eco']: eco += X * c['eco']
        if eco.any():  # eco de colcheia pontuada, alternando os lados
            f = np.arange(L // 2 + 1) / L; d = .75 * s.T; fi = resposta(L, (('pa', 350, 0, .7), ('pb', 2800, 0, .7))); m = eco.sum(1) / 2; E = np.zeros_like(eco)
            for k in range(1, 7): E[:, k % 2] += m * fi ** min(k, 3) * .62 ** (k - 1) * np.exp(-1j * TAU * f * round(k * d)) * 1.2
            seco += sf.irfft(E, L, axis=0); env += E * .3
        ir = np.zeros((L, 2)); r = ri_reverb(s.sala, rng); ir[:len(r)] = r
        seco += sf.irfft(env * sf.rfft(ir, axis=0) * resposta(L, (('pa', 240, 0, .7), ('agudo', 5000, -4, .7)))[:, None], L, axis=0)
        H = resposta(L, (('pa', 32, 0, .7), ('pico', 300, -1, .8), ('pico', 3400, -1.0, .8), ('agudo', 9000, -1.5, .7)))
        y = sf.irfft(sf.rfft(seco, axis=0) * H[:, None], L, axis=0); y -= y.mean(0); y *= db(-18 - lufs_circular(y))
        # cola suave (2:1 acima de -16 dB rms) e limitador, ambos com janela circular
        def circ(x, k): K = np.zeros(L); K[:len(k)] = k; return sf.irfft(sf.rfft(x) * sf.rfft(np.roll(K, -(len(k) // 2))), L)
        k = np.hanning(int(.12 * SR)); k /= k.sum(); nivel = 10 * np.log10(np.maximum(circ((y ** 2).mean(1), k), 1e-9)); y *= db(np.minimum(0, -(nivel + 17) * .4))[:, None]
        for _ in range(3):
            y *= db(ALVO_LUFS - lufs_circular(y)); up = sf.irfft(sf.rfft(y, axis=0), 4 * L, axis=0) * 4; pico = np.abs(up).reshape(L, 4, 2).max((1, 2))
            s.pico_antes = max(getattr(s, 'pico_antes', 0), pico.max()); gr = np.minimum(1, db(TETO_DB) / np.maximum(pico, 1e-9)); w = int(.004 * SR)
            k = np.hanning(2 * w + 1); k /= k.sum(); s.corte_db = min(getattr(s, 'corte_db', 0), 20 * math.log10(gr.min())); y *= circ(minimum_filter1d(gr, 2 * w + 1, mode='wrap'), k)[:, None]
        return y


# ───────────────────────── composicoes ─────────────────────────
# Tres musicas de baile: samba, forro e discoteca. Todas 16 compassos, para entrar e parar em qualquer ponto.
R = range
MUS = {}
MUS['baile'] = dict(bpm=126, comp=16, tr=0, esc='G A B C D E F#', suingue=.03, ac='''G|E7|Am7|D7| G|E7|Am7 D7|G| C|D7/C|Bm7|E7|Am7|D7|G E7|Am7 D7''', mel='''
  D5:.5 B4:.5 D5:.5 G5:1 F#5:.5 G5:.5 B5:.5 | G#5:1 E5:.5 B4:1 E5:.5 r:1 | C5:.5 E5:.5 A5:.5 G5:1 E5:.5 C5:1 | F#5:1 D5:.5 A4:1 D5:.5 r:1 |
  D5:.5 B4:.5 D5:.5 G5:1 F#5:.5 G5:.5 B5:.5 | G#5:1 E5:.5 B5:1 G#5:.5 r:1 | A5:.5 G5:.5 E5:1 F#5:.5 E5:.5 D5:1 | G5:.5 G5:1 D5:.5 G5:1 r:1 |
  E5:.5 G5:.5 C6:1 B5:.5 G5:1 E5:.5 | D5:.5 F#5:.5 A5:1 F#5:.5 D5:1 r:.5 | D5:.5 F#5:.5 B5:1 A5:.5 F#5:1 D5:.5 | E5:.5 G#5:.5 B5:1 G#5:.5 E5:1 r:.5 |
  C6:1 A5:.5 E5:1 A5:.5 C6:1 | A5:1 F#5:.5 D5:1 F#5:.5 A5:1 | B5:.5 G5:.5 D5:1 G#5:.5 B5:.5 E5:1 | A5:.5 C6:.5 E5:1 F#5:.5 A5:.5 r:1''')
MUS['forro'] = dict(bpm=116, comp=16, tr=0, esc='D E F# G A B C', suingue=.02, ac='''D|D|C|G| D|D|C G|D| G|D|G|A7|G|D|Em7 A7|D''', mel='''
  A4:.5 D5:.5 F#5:.5 A5:1 F#5:.5 A5:1 | B5:.5 A5:.5 F#5:.5 A5:1 F#5:.5 D5:1 | E5:.5 G5:.5 E5:.5 C5:1 E5:.5 G5:1 | B5:.5 A5:.5 G5:.5 D5:1.5 r:1 |
  A4:.5 D5:.5 F#5:.5 A5:1 F#5:.5 A5:1 | B5:.5 A5:.5 F#5:.5 A5:1 F#5:.5 D5:1 | C6:.5 B5:.5 G5:.5 E5:.5 D5:.5 G5:.5 B5:1 | A5:.5 F#5:.5 E5:.5 D5:1.5 r:1 |
  B5:1 G5:.5 B5:1 G5:.5 D5:1 | A5:1 F#5:.5 A5:1 F#5:.5 D5:1 | G5:.5 B5:.5 D6:1 B5:.5 G5:.5 B5:1 | A5:1 E5:.5 C#5:1 E5:.5 r:1 |
  B5:1 G5:.5 B5:1 D6:.5 B5:1 | A5:1 F#5:.5 A5:1 F#5:.5 D5:1 | E5:.5 G5:.5 B5:.5 G5:.5 A5:.5 G5:.5 E5:1 | D5:.5 F#5:.5 A5:.5 D5:1.5 r:1''')
MUS['disco'] = dict(bpm=122, comp=16, tr=2, esc='C D E F G A B', suingue=0, ac='''Am7|Dm7|G7|Cmaj7| Am7|Dm7|E7|Am7| F|G|Em7|Am7|F|G|C|E7''', mel='''
  A4:.5 C5:.5 E5:.5 A5:1 G5:.5 E5:1 | F5:.5 D5:.5 F5:.5 A5:1 F5:.5 D5:1 | D5:.5 G5:.5 B5:.5 D6:1 B5:.5 G5:1 | E5:.5 G5:1 E5:.5 C5:1 r:1 |
  A4:.5 C5:.5 E5:.5 A5:1 G5:.5 E5:1 | F5:.5 D5:.5 F5:.5 A5:1 C6:.5 A5:1 | B5:1 G#5:.5 E5:1 G#5:.5 B5:1 | A5:.5 A5:1 E5:.5 A5:1 r:1 |
  C6:1.5 A5:.5 F5:1 A5:1 | B5:1.5 G5:.5 D5:1 G5:1 | G5:1.5 B5:.5 G5:1 E5:1 | C6:.5 B5:.5 A5:1 E5:1 r:1 |
  C6:1.5 A5:.5 C6:1 A5:1 | D6:1.5 B5:.5 G5:1 B5:1 | C6:1 G5:.5 E5:1 G5:.5 C6:1 | B5:.5 G#5:.5 E5:.5 G#5:.5 B5:1 r:1''')


def trecho(ns, a, b): return [n for n in ns if 4 * a <= n[0] < 4 * b]


def nova(nome, **kw):
    M = MUS[nome]; F = Faixa(nome, M['bpm'], M['comp'], M['ac'], M['tr'], M['suingue'], **kw)
    F.esc = [(pc(x) + M['tr']) % 12 for x in M['esc'].split()]; F.mel = le_melodia(M['mel'], M['tr']); return F


def baixo_folk(F, canal, inst, comps, estilo='dois', v=.85):
    """Fundamental e quinta (ou terca do acorde se ele troca no meio), com nota de passagem para o proximo."""
    for c in comps:
        a, a2, px = F.acorde_em(4 * c), F.acorde_em(4 * c + 2), F.acorde_em(4 * c + 4); r = F.grave(a.baixo)
        q = F.grave(a2.baixo) if a2 is not a else (F.grave(a.quinta) if F.grave(a.quinta) < r + 6 else F.grave(a.quinta) - 12)
        if q < 31: q += 12
        alvo = F.grave(px.baixo); cam = [p for p in range(30, 50) if p % 12 in F.esc and 0 < abs(p - alvo) <= 2]; pas = min(cam, key=lambda p: abs(p - q)) if cam else q
        if estilo == 'dois': seq = [(0, 1.3, r, 1), (2, 1.2, q, .9)] + ([(3.5, .5, pas, .65)] if c % 2 else [])
        elif estilo == 'pop': seq = [(0, 1.3, r, 1), (1.5, .5, r, .7), (2, 1.0, q, .92), (3, .5, a2.raiz % 12 + 36 if 33 <= a2.raiz % 12 + 36 <= 47 else q, .7), (3.5, .5, pas, .7)]
        elif estilo == 'ilha': seq = [(0, 1.1, r, 1), (1.5, .9, q if a2 is a else r, .85), (3, .5, q, .85), (3.5, .5, pas if c % 2 else q, .7)]
        for b, d, m, g in seq: F.nota(canal, inst, m, 4 * c + b, d, v * g, jit=.004, solta=.06)

def m_baile():
    F = nova('baile', sala=.9); T = R(0, 16); A, B = trecho(F.mel, 0, 8), trecho(F.mel, 8, 16)
    F.canal('metais', -20, 'lead', .16, .05); F.canal('metais2', -26, 'lead', .18, -.35); F.canal('flauta', -23, 'sopro', .2, .25); F.canal('marimba', -24, 'lamina', .14, -.25)
    F.canal('cavaco', -22.5, 'uke', .08, -.3, largo=.25); F.canal('nylon', -27, 'nylon', .12, .35); F.canal('baixo', -20, 'baixo', .02)
    F.canal('surdo', -20.5, 'bumbo', .03); F.canal('caixa', -29, 'pele', .1, .05); F.canal('ganza', -32, 'agudos', .07, .45); F.canal('tamb', -28.5, 'casco', .1, -.4); F.canal('pand', -31, 'agudos', .1, .3)
    F.canal('conga', -28, 'pele', .1, .3); F.canal('toms', -27.5, 'pele', .15); F.canal('prato', -35, 'agudos', .2); F.canal('palma', -28, 'palma', .2)
    F.melodia('metais', 'lead', A, .9); F.melodia('metais2', 'lead', F.segunda(A, F.esc), .8); F.melodia('flauta', 'flauta', B, .9); F.melodia('marimba', i_marimba, B, .8, 0, solta=None); F.melodia('metais2', 'lead', F.segunda(trecho(B, 12, 16), F.esc), .8)
    F.levada('cavaco', i_uke, 4, 62, 79, 'x.xo.xo.x.xo.xox', T, esp=.004, teto=.3, solta=.03); F.levada('nylon', i_nylon, 4, 52, 69, 'x..x..x...x..x..', T, esp=.006, teto=.5)
    baixo_folk(F, 'baixo', i_baixo, T, 'pop', .92)
    F.grade('surdo', p_bumbo, 'o..ox...o..oX...', T, jit=.002); F.grade('caixa', p_vassoura, 'x-ox-oxo-ox-oxo-', T); F.grade('ganza', p_ganza, 'x-oxx-oxx-oxx-ox', T); F.grade('tamb', p_aro, 'x.x.xx.x.x.xx.x.', T); F.grade('pand', p_pandeiro, '..x...x...x...x.', T)
    F.grade('conga', p_conga, '..o...xx..o...xx', T); F.grade('palma', p_palma, '....x.......x...', [*R(4, 8), *R(12, 16)]); F.virada(3, forte=.5, curta=True); F.virada(7, forte=.85); F.virada(11, forte=.5, curta=True); F.virada(15, forte=.9)
    return F


def m_forro():
    F = nova('forro', sala=.8); T = R(0, 16); A, B = trecho(F.mel, 0, 8), trecho(F.mel, 8, 16)
    F.canal('sanfona', -19.5, 'lead', .12, .05, largo=.3); F.canal('sanfona2', -25, 'lead', .14, -.25); F.canal('acordes', -27, 'ep', .1, .25); F.canal('viola', -24, 'banjo', .1, -.35); F.canal('flauta', -24, 'sopro', .2, .3)
    F.canal('baixo', -19.5, 'baixo', .02); F.canal('zabumba', -19.5, 'bumbo', .03); F.canal('bacalhau', -28, 'pele', .08, .15); F.canal('tri', -33, 'agudos', .08, -.4); F.canal('ganza', -35, 'agudos', .08, .4)
    F.canal('toms', -28, 'pele', .15); F.canal('prato', -36, 'agudos', .2); F.canal('palma', -29, 'palma', .2)
    F.melodia('sanfona', 'lead', A + B, .9); F.melodia('sanfona2', 'lead', F.segunda(A + B, F.esc), .8); F.melodia('flauta', 'flauta', B, .8)
    F.levada('acordes', i_ep, 3, 57, 74, '..x...x...x...x.', T, esp=.002, teto=.3, solta=.05); F.levada('viola', i_banjo, 4, 57, 76, 'x..xx.x.x..xx.x.', T, esp=.005, teto=.35)
    baixo_folk(F, 'baixo', i_baixo, T, 'ilha', .95)
    F.grade('zabumba', p_bumbo, 'X..x....X..x..o.', T, jit=.002); F.grade('bacalhau', p_caixa, '....x..x....x.ox', T); F.grade('tri', p_chimbal, 'x-Xox-Xox-Xox-Xo', T); F.grade('tri', p_aberto, '..o...o...o...o.', T, g=.6); F.grade('ganza', p_ganza, 'x.o.x.o.x.o.x.o.', T)
    F.grade('palma', p_palma, '....x.......x...', [*R(8, 16)]); F.virada(3, forte=.5, curta=True); F.virada(7, forte=.8); F.virada(15, forte=.9)
    return F


def m_disco():
    F = nova('disco', sala=1.0); T = R(0, 16); A, B = trecho(F.mel, 0, 8), trecho(F.mel, 8, 16)
    F.canal('lead', -20, 'lead', .2, .05, eco=.12); F.canal('lead2', -27, 'lead', .22, -.35); F.canal('cordas', -25, 'pad', .2); F.canal('guita', -26, 'abafa', .08, .4); F.canal('ep', -26, 'ep', .12, -.25, largo=.3); F.canal('sino', -28, 'sino', .25, .4)
    F.canal('baixo', -18.7, 'baixo', .02); F.canal('bumbo', -20.5, 'bumbo', .02); F.canal('palma', -24.5, 'palma', .2, .05); F.canal('caixa', -29, 'pele', .14); F.canal('chimbal', -30.5, 'agudos', .05, .3); F.canal('conga', -28, 'pele', .1, -.3)
    F.canal('toms', -28, 'pele', .15); F.canal('prato', -35, 'agudos', .2)
    F.melodia('lead', 'lead', A + B, .9); F.melodia('lead2', 'lead', F.segunda(A + B, F.esc), .8); F.melodia('sino', i_glock, B, .6, 0, solta=None)
    F.levada('guita', i_abafa, 3, 64, 80, 'x.xo.xo.x.xo.xox', T, esp=.002, teto=.2, solta=.02); F.levada('ep', i_ep, 4, 55, 74, '..x...x...x...x.', T, esp=.002, teto=.3, solta=.05); F.base('cordas', T, 3, 64, 81, 2200, .8, .08, .25, 8)
    for c in T:
        for i in range(8):
            a = F.acorde_em(4 * c + i / 2); F.nota('baixo', i_sbaixo, F.grave(a.baixo, 32) + 12 * (i % 2), 4 * c + i / 2, .42, .95 if i % 2 == 0 else .78, jit=.003, solta=.03)
    F.grade('bumbo', p_bumbo, 'X...X...X...X...', T, jit=.0015); F.grade('palma', p_palma, '....x.......x...', T); F.grade('caixa', p_caixa, '....x.......x..-', T); F.grade('chimbal', p_chimbal, 'o-.-o-.-o-.-o-.-', T); F.grade('chimbal', p_aberto, '..x...x...x...x.', T, g=.9); F.grade('conga', p_conga, '..o.x..o..o.x.oo', T)
    F.virada(3, forte=.5, curta=True); F.virada(7, forte=.85); F.virada(11, forte=.5, curta=True); F.virada(15, forte=.95)
    return F


NOMES = list(MUS)


# ───────────────────────── arquivos e medidas ─────────────────────────
def grava(nome):
    F = globals()['m_' + nome](); y = F.mistura(); L = F.L
    arq = np.concatenate([y[-MARGEM:], y, y[:MARGEM]]).astype('<f4'); destino = os.path.join(SAIDA, nome + '.mp3'); os.makedirs(SAIDA, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '112k', '-compression_level', '0', '-map_metadata', '-1', destino], input=arq.tobytes(), check=True)
    d = decodifica(destino); m, o = d.sum(1), arq.sum(1).astype(float); n = min(len(m), len(o)); a, b = m[SR * 5:SR * 7], o[SR * 5 - 3000:SR * 7 + 3000]
    desl = 3000 - int(np.argmax(fftconvolve(b, a[::-1], 'valid')))  # atraso do codec, em amostras
    ini = MARGEM + desl
    print(f'{nome}: {F.bpm:.2f} bpm, loop {L} amostras ({L / SR:.3f} s), atraso {desl}, decodificado {len(d)} (enviado {len(arq)}), limitador {F.corte_db:.1f} dB | ' + ' '.join(f'{k}:{v:.0f}' + (f'({F.doma[k]:.1f})' if k in F.doma else '') for k, v in F.medida.items()), flush=True)
    return dict(ini=round(ini / SR, 6), fim=round((ini + L) / SR, 6))


def decodifica(arq): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', arq, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4').reshape(-1, 2).astype(float)


def verifica(nomes):
    loops = json.load(open(os.path.join(SAIDA, 'loops.json')))
    for nome in nomes:
        arq = os.path.join(SAIDA, nome + '.mp3'); d = decodifica(arq); i, f = (round(loops[nome][k] * SR) for k in ('ini', 'fim')); w = round(.025 * SR)
        a, b = d[i - w:i + w], d[f - w:f + w]; cor = (a * b).sum() / math.sqrt((a ** 2).sum() * (b ** 2).sum()); dif = 20 * math.log10(np.sqrt(((a - b) ** 2).mean()) / np.sqrt((a ** 2).mean()))
        g0, g1 = round(.03 * SR), len(d) - round(.03 * SR); salto = np.abs(d[g1 - 1] - d[g0 - 1]).max(); tip = np.percentile(np.abs(np.diff(d, axis=0)), 99)
        ga, gb = d[g0 - w:g0 + w], d[g1 - w:g1 + w]; cg = (ga * gb).sum() / math.sqrt((ga ** 2).sum() * (gb ** 2).sum())
        e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', arq, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[1]
        I, LRA, TP = (float(re.search(p, e)[1]) for p in (r'I:\s+(-?[\d.]+) LUFS', r'LRA:\s+([\d.]+)', r'Peak:\s+(-?[\d.]+) dBFS'))
        c = d[i:f]; m = c.mean(1); S = np.abs(sf.rfft(c, axis=0)) ** 2; S = S.sum(1); fr = np.arange(len(S)) * SR / len(c); tot = S.sum()
        bandas = [10 * math.log10(S[(fr >= x / 2 ** .5) & (fr < x * 2 ** .5)].sum() / tot) for x in (31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000)]
        vo = np.concatenate([c[-SR * 2:], c[:SR * 2]]).mean(1); ag = sosfilt(butter(4, 7000, 'high', fs=SR, output='sos'), vo); j = round(.004 * SR); ea = np.sqrt((ag[len(ag) % j:].reshape(-1, j) ** 2).mean(1))
        clique = ea[len(ea) // 2 - 1:len(ea) // 2 + 2].max() / ea.max()  # agudo na emenda tocada em volta, contra o maior dos 4 s vizinhos
        cru = np.concatenate([np.zeros((1105, 2)), d]); q0, q1 = cru[i - 200:i + w], cru[f - 200:f + w]; cru = (q0 * q1).sum() / math.sqrt((q0 ** 2).sum() * (q1 ** 2).sum())  # decodificador que nao corta o atraso do LAME
        rms = np.sqrt((c ** 2).mean()); bl = int(.05 * SR); rb = np.sqrt((m[:len(m) // bl * bl].reshape(-1, bl) ** 2).mean(1)); corr = np.corrcoef(c[:, 0], c[:, 1])[0, 1]
        sec = [20 * math.log10(np.sqrt((x ** 2).mean())) for x in np.array_split(c, MUS[nome]['comp'] // 4)]
        print(f"{nome:7s} {len(d) / SR:.3f}s {os.path.getsize(arq) // 1024}KB ini {loops[nome]['ini']:.6f} fim {loops[nome]['fim']:.6f} | emenda corr {cor:.4f} dif {dif:.1f}dB salto {salto:.4f} (p99 passo {tip:.4f}) corr[.03,dur-.03] {cg:.4f} sem corte do LAME {cru:.4f} agudo na emenda {clique:.2f} do maximo\n"
              f"   {I:.1f} LUFS LRA {LRA} TP {TP:.1f} dB crista {20 * math.log10(np.abs(c).max() / rms):.1f} dB DC {np.abs(c.mean(0)).max():.1e} bloco50ms min {20 * math.log10(rb.min() + 1e-9):.0f} dB corrLR {corr:.2f} secoes " + ' '.join(f'{x:.1f}' for x in sec) + '\n'
              '   oitavas 31..16k: ' + ' '.join(f'{x:.0f}' for x in bandas))


def afina():
    """Pico da FFT (janela longa, zero-padding, parabola) contra a frequencia esperada."""
    def mede(y, f, a=.03, centro=False):
        y = y[int(a * SR):]; N = 1 << 21; Y = np.abs(sf.rfft(y * np.hanning(len(y)), N)); k0, k1 = int(f * .94 * N / SR), int(f * 1.06 * N / SR); k = k0 + int(np.argmax(Y[k0:k1]))
        if centro: e = Y[k0:k1] ** 2; return 1200 * math.log2((e * np.arange(k0, k1)).sum() / e.sum() * SR / N / f)  # com vibrato o pico pode cair numa banda lateral
        p, q, r = np.log(Y[k - 1:k + 2]); return 1200 * math.log2((k + .5 * (p - r) / (p - 2 * q + r)) * SR / N / f)
    faixas = {i_uke: (60, 76), i_nylon: (52, 71), i_twang: (45, 69), i_banjo: (57, 81), i_pizz: (55, 72), i_baixo: (33, 47), i_marimba: (57, 84), i_metal: (69, 86), i_glock: (74, 98), i_celesta: (62, 90), i_ep: (55, 74), i_sbaixo: (32, 47), i_arpejo: (50, 79), i_abafa: (64, 80)}
    pior = 0
    for ins, (lo, hi) in faixas.items():
        c = [mede(ins(m, .75, semente(m)), hz(m), .0 if ins is i_abafa else .03) for m in range(lo, hi + 1, 3)]; pior = max(pior, max(map(abs, c))); print(f'{ins.__name__:10s} {lo}-{hi}: pior {max(c, key=abs):+.2f} cents, media {np.mean(c):+.2f}')
    for nome in TIMBRE:
        c = [mede(frase([(0, 2.4, m, .8)], nome, semente(m)), hz(m), .3, True) for m in range(67, 87, 3)]; pior = max(pior, max(map(abs, c))); print(f'{nome:10s} 67-85: pior {max(c, key=abs):+.2f} cents (com vibrato)')
    c = [mede(tapete(m, 3, semente(m)).sum(1), hz(m), .3, True) for m in range(52, 80, 3)]; print(f'{"tapete":10s} 52-79: pior {max(c, key=abs):+.2f} cents (5 vozes abertas em +-7)'); print(f'pior geral (sem o tapete): {pior:.2f} cents')


def harmonia(nomes):
    for nome in nomes:
        F = nova(nome); ruim, fortes, choque, ot = [], 0, [], 0
        for b in range(0, F.comp * 4, 2):
            n = next((x for x in F.mel if x[0] <= b + 1e-6 < x[0] + x[1] - 1e-6), None)
            if n: fortes += 1; a = F.acorde_em(b); n[2] % 12 in a.pcs or ruim.append((b // 4 + 1, b % 4 + 1, n[2], a.nome))
        for b, d, m in F.mel:  # notas longas a um semitom do acorde
            a = F.acorde_em(b); ot += m % 12 in a.pcs
            if d >= 1 and m % 12 not in a.pcs and any((m - p) % 12 in (1, 11) for p in a.pcs): choque.append((b // 4 + 1, b % 4 + 1, a.nome))
        s2 = F.segunda(F.mel, F.esc); iv = [x[2] - y[2] for x, y in zip(F.mel, s2)]; v = conducao(F.ac, 4, 60, 76); mv = [sum(abs(x - y) for x, y in zip(p, q)) / 4 for p, q in zip(v, v[1:])]
        print(f'{nome}: {fortes} tempos fortes com melodia, fora do acorde: {ruim or 0}; notas do acorde {ot}/{len(F.mel)}; notas >=1 tempo a semitom do acorde: {choque or 0}; tessitura {min(x[2] for x in F.mel)}-{max(x[2] for x in F.mel)}; 2a voz intervalos {min(iv)}-{max(iv)}; conducao media {np.mean(mv):.1f} semitons/voz')


if __name__ == '__main__':
    a = sys.argv[1:] or ['todas']; cmd = a[0]
    if cmd == 'afina': afina()
    elif cmd in ('verifica', 'harmonia'): globals()[cmd](a[1:] or NOMES)
    else:
        from multiprocessing import Pool
        quais = NOMES if cmd == 'todas' else a; cam = os.path.join(SAIDA, 'loops.json'); loops = json.load(open(cam)) if os.path.exists(cam) else {}
        with Pool(min(3, len(quais)), maxtasksperchild=1) as p: loops.update(zip(quais, p.map(grava, quais, 1)))
        json.dump({k: loops[k] for k in NOMES if k in loops}, open(cam, 'w'), indent=1)
