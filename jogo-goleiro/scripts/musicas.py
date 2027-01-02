# Três músicas originais. Usa o motor de som do Voa Carrinho (../jogo-carrinho/scripts/musicas.py), só com melodias novas.
# Uso: python scripts/musicas.py   (precisa de numpy, scipy e ffmpeg)
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, '..', '..', 'jogo-carrinho', 'scripts'))
import musicas as M
M.SAIDA = os.path.join(AQUI, '..', 'public', 'musica')
# marchinha do título
M.MUS['titulo'] = dict(bpm=126, comp=20, tr=0, esc='G A B C D E F#', suingue=.02, ac='''G|D/F#|Em|C D| G|D/F#|C D|G| C|G/B|Am7|D|C|B7|Em A7|D7sus4 D7| G|D/F#|C D|G D7''', mel='''
  D5:.5 D5:.5 G5:1 D5:.5 B4:.5 D5:1 | D5:.5 D5:.5 F#5:1 D5:.5 A4:.5 D5:1 | E5:.5 E5:.5 G5:1 E5:.5 B4:.5 E5:1 | C5:.5 E5:.5 G5:.5 E5:.5 D5:1 r:1 |
  D5:.5 D5:.5 G5:1 D5:.5 B4:.5 D5:1 | D5:.5 D5:.5 F#5:1 D5:.5 A4:.5 D5:1 | E5:.5 G5:.5 E5:1 F#5:.5 E5:.5 D5:1 | G5:.5 B5:.5 G5:1 D5:1 r:1 |
  E5:1 G5:.5 E5:.5 C5:1 E5:1 | D5:1 G5:.5 D5:.5 B4:1 D5:1 | C5:.5 E5:.5 G5:1 E5:.5 C5:.5 A4:1 | D5:.5 F#5:.5 A5:1 F#5:1 D5:1 |
  E5:1 G5:.5 E5:.5 C5:1 G5:1 | F#5:1 D#5:.5 F#5:.5 B5:1 A5:1 | G5:1 E5:1 C#5:1 E5:1 | D5:1 r:1 D5:.5 E5:.5 F#5:.5 A5:.5 |
  D5:.5 D5:.5 G5:1 D5:.5 B4:.5 D5:1 | D5:.5 D5:.5 F#5:1 D5:.5 A4:.5 D5:1 | E5:.5 G5:.5 E5:1 F#5:.5 E5:.5 D5:1 | G5:.5 D5:.5 G5:1 F#5:.5 A5:.5 r:1''')
# jogo de dia: tambor de aço e pandeiro
M.MUS['praia'] = dict(bpm=132, comp=20, tr=0, esc='C D E F G A B', suingue=.02, ac='''C|F|G7|C| C|F|G7|C| F|G|Em7|Am7|Dm7|G7|C A7|Dm7 G7| C|F|G7|C G7''', mel='''
  G4:.5 C5:.5 E5:.5 G5:1 E5:.5 C5:.5 r:.5 | A5:.5 A5:.5 F5:.5 C5:1 F5:.5 A5:.5 r:.5 | B5:.5 G5:.5 F5:.5 D5:1 F5:.5 G5:.5 r:.5 | E5:.5 G5:.5 E5:.5 C5:1 r:1.5 |
  G4:.5 C5:.5 E5:.5 G5:1 E5:.5 C5:.5 r:.5 | A5:.5 C6:.5 A5:.5 F5:1 A5:.5 C6:.5 r:.5 | B5:.5 A5:.5 G5:.5 F5:1 D5:.5 B4:.5 r:.5 | C5:.5 E5:.5 G5:.5 C5:1 r:1.5 |
  A5:1 C6:.5 A5:1 F5:.5 A5:1 | B5:1 D6:.5 B5:1 G5:.5 B5:1 | G5:1 B5:.5 G5:1 E5:.5 G5:1 | C6:1 A5:.5 E5:1.5 r:1 |
  F5:.5 A5:.5 D5:1 F5:.5 A5:.5 C6:1 | B5:1 G5:.5 F5:.5 D5:1 G5:1 | E5:1 G5:1 C#5:1 E5:1 | F5:.5 D5:.5 A5:1 G5:.5 B5:.5 r:1 |
  G4:.5 C5:.5 E5:.5 G5:1 E5:.5 C5:.5 r:.5 | A5:.5 C6:.5 A5:.5 F5:1 A5:.5 C6:.5 r:.5 | B5:.5 A5:.5 G5:.5 F5:1 D5:.5 B4:.5 r:.5 | C5:.5 E5:1 G5:.5 D5:1 r:1''')
# final: pista de dança
M.MUS['cidade'] = dict(bpm=130, comp=20, tr=2, esc='C D E F G A B', suingue=.0, ac='''Am7|F|C|G| Am7|F|Dm7 G|Am7| F|G|C|Am7|F|G|E7|E7| Am7|F|Dm7 G|Am7''', mel='''
  A4:.5 C5:.5 E5:.5 A5:.5 G5:.5 E5:1 r:.5 | F5:.5 A5:.5 F5:.5 C5:.5 F5:.5 A5:1 r:.5 | G5:.5 E5:.5 C5:.5 E5:.5 G5:.5 C6:1 r:.5 | B5:.5 G5:.5 D5:.5 G5:.5 B5:1 r:1 |
  A4:.5 C5:.5 E5:.5 A5:.5 G5:.5 E5:1 r:.5 | F5:.5 A5:.5 F5:.5 C5:.5 F5:.5 A5:1 r:.5 | D5:.5 F5:.5 A5:1 G5:.5 F5:.5 D5:1 | E5:.5 C5:.5 A4:1 A4:1 r:1 |
  C6:1.5 A5:.5 F5:1 A5:1 | B5:1.5 G5:.5 D5:1 G5:1 | G5:1.5 E5:.5 C5:1 G5:1 | A5:1 E5:.5 C5:.5 A4:1 r:1 |
  C6:1.5 A5:.5 F5:1 C6:1 | D6:1.5 B5:.5 G5:1 B5:1 | G#5:1 B5:1 E5:1 G#5:1 | B5:.5 B5:.5 G#5:.5 G#5:.5 E5:1 r:1 |
  A4:.5 C5:.5 E5:.5 A5:.5 G5:.5 E5:1 r:.5 | F5:.5 A5:.5 F5:.5 C5:.5 F5:.5 A5:1 r:.5 | D5:.5 F5:.5 A5:1 G5:.5 F5:.5 D5:1 | E5:.5 A5:.5 C6:1 A5:1 r:1''')
if __name__ == '__main__':
    loops = {n: M.grava(k) for k, n in (('titulo', 'titulo'), ('praia', 'dia'), ('cidade', 'noite'))}
    for a, b in (('praia', 'dia'), ('cidade', 'noite')): os.replace(os.path.join(M.SAIDA, a + '.mp3'), os.path.join(M.SAIDA, b + '.mp3'))
