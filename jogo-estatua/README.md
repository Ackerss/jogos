# Estátua dos Bichos

Brincadeira de estátua para 1 ou 2 crianças pequenas, jogada com o corpo na frente da TV. Endereço: **https://ackerss.github.io/jogos/estatua/**

## Como jogar
1. Abra o jogo na TV e aperte OK (liga o som).
2. Leia o QR com o celular e permita a câmera. Deixe o celular **deitado**, apoiado embaixo da TV, a uns 2 metros, com as crianças **lado a lado**. Ou abra no notebook ligado na TV e escolha "Usar a câmera deste aparelho".
3. Dois braços para cima: começa. Um braço só: troca de bichinho.

A música toca e cada bichinho copia a dança da sua criança. Quando ela para, é **estátua**: o bichinho vira pedra e o elefante DJ ergue o balde. Quem se mexe leva água, gosma, espuma ou patinhos na cabeça; quem fica parado ganha estrela. São 6 rodadas, com borboleta, galinha, mosca e um pum do elefante tentando fazer alguém rir. Ninguém perde, e no fim quem toma banho é o elefante. O jogo fica um pouco mais fácil para quem molhou e um pouco mais difícil para quem ficou parado.

**Sem câmera** também dá para brincar: um adulto é o juiz e aperta ◀ ou ▶ para molhar quem se mexeu. As setas funcionam com a câmera ligada também.

A imagem da câmera é lida dentro do próprio aparelho e não é enviada: só vai para a TV a posição do corpo. Nada com nome é guardado.

## Por dentro (para outras IAs)
- Vite + canvas 2D, sem servidor próprio. `npm ci`, `npm run dev` (porta 5176), `npm test`, `npm run build`. O GitHub Actions faz isso e copia `dist/` e `arte/` para `estatua/`.
- `src/jogo.js`: rodadas e regras puras. `src/movimento.js`: quanto cada criança dança e quanto treme na estátua (folgas em `FOLGA`, para deixar mais fácil ou mais difícil).
- `src/bicho.js`: bichinho montado com peças e a pose da criança. `src/cena.js`: palco, elefante, balde, respingos e gracinhas. `src/principal.js`: telas, câmera, sala e laço do jogo.
- As peças são imagens prontas: `scripts/arte3d/` desenha tudo em 3D com o Blender (`pip install bpy`) e `exporta.py` recorta para `public/arte` e `src/pecas.json`; `noite.py` faz a noite a partir do dia. Na TV é só 2D, por isso é leve. A nitidez baixa sozinha se passar de 3 segundos abaixo de 40 quadros por segundo. Tecla 0, botão vermelho ou `?fps=1` mostra a velocidade; `?q=0` a `?q=4` trava a nitidez.
- `src/camera.js`, `corpo.js`, `rtc.js` e `rede/` vieram do Voa Carrinho. Aqui a câmera procura sempre duas pessoas e descarta leitura repetida da mesma (`semRepetir`).
- `scripts/vozes.py` (narrador, `src/falas.json`) e `scripts/musicas.py` (três músicas; a batida move a dança do elefante).
- Testes no navegador com pessoas desenhadas (precisa de Playwright e do `npm run build`): `node scripts/teste/camera.mjs notebook`, `dupla` ou `celular`, e `node scripts/teste/fotos.mjs`.

## Créditos e licenças
Leitura do corpo: MediaPipe Pose Landmarker, Google (Apache-2.0). Letra: Baloo 2 (SIL OFL 1.1). Narração: voz sintética pt-BR gerada com edge-tts. Bichos, cenário, músicas e efeitos: originais, feitos por código.
