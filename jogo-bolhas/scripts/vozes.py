# Grava o narrador (voz Thalita) e as vozinhas dos bichos (edge-tts + ffmpeg). Uso: python scripts/vozes.py [chaves]
import asyncio, json, os, subprocess, sys, edge_tts
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); F = json.load(open(B + '/src/falas.json', encoding='utf8')); Z = json.load(open(B + '/src/vozinhas.json', encoding='utf8')); OUT = B + '/public/voz'; T = '/tmp/vozesb'; os.makedirs(T, exist_ok=True); os.makedirs(OUT, exist_ok=True)
so = sys.argv[1:]; proxy = os.environ.get('HTTPS_PROXY'); SIL = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
AN, FR, TH = 'pt-BR-AntonioNeural', 'pt-BR-FranciscaNeural', 'pt-BR-ThalitaMultilingualNeural'
# voz, velocidade, tom extra (1 = normal): fino = bichinho pequeno, grosso = bicho grande
V = dict(pato=(AN, '+25%', 1.45), sapo=(AN, '+10%', .86), porco=(AN, '+20%', 1.2), vaca=(FR, '-15%', .8), gato=(FR, '+5%', 1.35), pinguim=(TH, '+15%', 1.5), elefante=(AN, '+0%', .8), macaco=(AN, '+30%', 1.35), coelho=(TH, '+20%', 1.6), dino=(AN, '-5%', .74), polvo=(FR, '+15%', 1.25), galinha=(FR, '+30%', 1.4), leao=(AN, '-5%', .82), unicornio=(TH, '+5%', 1.45), et=(AN, '+20%', 1.55))
async def uma(sem, k, i, t):
    async with sem:
        b = k[2:] if k.startswith('b_') else None; voz, vel, tom = V[b] if b else (TH, '+10%', 1); cru, fim = f'{T}/{k}_{i}.mp3', f'{OUT}/{k}_{i}.mp3'
        for n in range(4):
            try: await edge_tts.Communicate(t, voz, rate=vel, pitch='+0Hz' if b else '+6Hz', proxy=proxy).save(cru); break
            except Exception as e: print('de novo', k, i, e); await asyncio.sleep(2 + n * 3)
        fx = SIL + (f',aresample=44100,asetrate={int(44100 * tom)},aresample=44100,atempo={max(.5, 1 / tom ** .55):.3f}' if b else '') + ',highpass=f=90,equalizer=f=3200:t=q:w=1.1:g=3,acompressor=threshold=-20dB:ratio=3:attack=4:release=90:makeup=3,' + ('loudnorm=I=-16:TP=-1.5' if b else 'loudnorm=I=-15:TP=-1.5:LRA=6')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', cru, '-af', fx, '-ar', '44100', '-ac', '1', '-b:a', '64k', fim], check=True)
async def main():
    sem = asyncio.Semaphore(4); L = {**F, **{'b_' + k: v for k, v in Z.items()}}; await asyncio.gather(*[uma(sem, k, i, t) for k, l in L.items() if not so or k in so for i, t in enumerate(l)]); print('pronto', len(os.listdir(OUT)))
asyncio.run(main())
