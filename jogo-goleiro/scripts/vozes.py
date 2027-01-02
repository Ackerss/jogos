# Grava as falas do narrador (voz pt-BR-AntonioNeural, edge-tts). Uso: python scripts/vozes.py [chaves...]
import asyncio, json, os, subprocess, sys, edge_tts
B = os.path.join(os.path.dirname(__file__), '..'); F = json.load(open(os.path.join(B, 'src/falas.json'), encoding='utf8')); OUT = os.path.join(B, 'public/voz'); T = '/tmp/vozes'; os.makedirs(T, exist_ok=True)
so = sys.argv[1:]; proxy = os.environ.get('HTTPS_PROXY'); curtas = {'tres', 'dois', 'um'}
async def uma(sem, k, i, t):
    async with sem:
        cru, fim = f'{T}/{k}_{i}.mp3', f'{OUT}/{k}_{i}.mp3'
        for n in range(4):
            try: await edge_tts.Communicate(t, 'pt-BR-AntonioNeural', rate='+4%' if k in curtas else '+16%', pitch='+12Hz', volume='+0%', proxy=proxy).save(cru); break
            except Exception as e: print('de novo', k, i, e); await asyncio.sleep(2 + n * 3)
        # voz de estádio: tira silêncio, encorpa, comprime e põe um eco curto de arquibancada
        fx = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,highpass=f=90,equalizer=f=180:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.1:g=3.5,acompressor=threshold=-20dB:ratio=4:attack=4:release=90:makeup=4,apad=pad_dur=0.35,aecho=0.9:0.5:62|125:0.13|0.07,loudnorm=I=-15:TP=-1.5:LRA=6"
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', cru, '-af', fx, '-ar', '44100', '-ac', '1', '-b:a', '64k', fim], check=True)
async def main():
    sem = asyncio.Semaphore(4); await asyncio.gather(*[uma(sem, k, i, t) for k, L in F.items() if not so or k in so for i, t in enumerate(L)])
    print('pronto', len(os.listdir(OUT)))
asyncio.run(main())
