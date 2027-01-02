# Goleiro Maluco

Jogo por movimento para crianças de 4 anos em diante. Endereço: **https://ackerss.github.io/jogos/goleiro/** (na central: Jogos com Câmera).

## Como jogar
1. Abra na TV e aperte OK (liga o som).
2. Leia o QR com o celular, permita a câmera e deixe o celular **deitado**, embaixo da TV, a uns 2 metros. Ou, no notebook ligado na TV, use o botão da câmera na tela inicial.
3. Basta aparecer da cintura para cima. As mãos viram luvas na TV. Encostar a luva na bola grande começa o jogo; também começa sozinho depois de um tempo.

Defender é pôr a mão no círculo que aparece. O que passa (torta, galinha, bola de neve...) gruda no vidro: esfregue com a luva para limpar. No fim de cada campo há uma chuva de coisas e uma bola gigante para empurrar com as mãos. Não tem como perder, e o jogo fica mais fácil ou mais animado conforme a criança.

- **1 goleiro**, **2 goleiros juntos** (cada um no seu lado do gol) ou **Um de cada vez** (troca a cada campo e o outro torce).
- Campos: Campinho, Festa das Tortas, Galinhas Voadoras, Guerra de Neve e A Grande Final.
- Sem câmera: setas ou mouse. Voltar: início. Tecla 0 ou botão vermelho: quadros por segundo.

A imagem da câmera é lida no próprio aparelho e não é enviada: só a posição do corpo vai para a TV.

## Por dentro (para outras IAs)
- Vite, canvas 2D, sem servidor próprio. `npm ci`, `npm run dev` (5176), `npm test`, `npm run build`.
- `src/regras.js`: regras puras (o que voa, fases, manchas, partida), testadas em `tests/`. `src/maos.js`: corpo vira luvas. `src/desenho.js` e `figuras.js`: desenho. `src/principal.js`: telas e modos. `src/celular.js`: página do celular.
- Tela de 1920 x 1080 pontos; o gol fica a 1,5 m da câmera do jogo e 1 m vale 1000 pontos. O cenário é uma imagem atrás do canvas; a torcida são 3 tiras animadas por CSS; o resto são figuras prontas. Nada de luz ou sombra em tempo real.
- Mão que some (braço cruzado) deixa a luva onde estava por 1,2 s.
- `src/camera.js`, `corpo.js`, `rtc.js` e `public/rede.js` são cópias do Voa Carrinho.
- Figuras e campos: feitos no Blender por código, em `scripts/arte/` (`pip install bpy pillow`; `kit.py` é a base, `empacota.py` gera os webp, `capa.py` faz a capa). As pastas de saída estão no começo dos arquivos: ajuste para a sua máquina. Falas: `src/falas.json` e `scripts/vozes.py`. Músicas: `scripts/musicas.py` (usa o sintetizador do jogo-carrinho).
- Teste com câmera simulada (depois do build): `node scripts/teste/camera.mjs celular|notebook|dupla`.

## O que já foi testado
Só em navegador no computador, com uma pessoa desenhada na câmera. **Falta testar na TV LG, no celular e com criança de verdade.**

## Créditos
Céus: Poly Haven (CC0). Corpo: MediaPipe Pose Landmarker, Google (Apache-2.0). Letra: Baloo 2 (SIL OFL 1.1). Vozes sintéticas pt-BR (edge-tts). Bichos, campos, músicas e efeitos: originais, feitos por código.
