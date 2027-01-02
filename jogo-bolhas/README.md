# Estoura Bolhas

Jogo por movimento para crianças de 4 anos em diante, sozinhas ou em dupla. Endereço: **https://ackerss.github.io/jogos/bolhas/** (na central: Jogos com Câmera).

## Como jogar
1. Abra na TV e aperte OK (liga o som).
2. Leia o QR com o celular, permita a câmera e deixe o celular **deitado**, embaixo da TV, a uns 2 metros. Ou, no notebook ligado na TV, escolha "Usar a câmera deste aparelho".
3. A criança aparece da cintura para cima e as mãos viram luvas na TV. Estourar a bolha da estrela começa o jogo. A segunda criança entra **levantando a mão**, a qualquer momento.

Cinco fases seguidas, sem perder: Quintal, Banheira (meleca para limpar com as mãos), Piscina (bolha fujona), Neve (bolha de gelo, dois toques) e Espaço (os bichos flutuam). No meio de cada uma há chuva de bolhinhas; no fim, a bolha gigante. Bolha coração: as duas mãos juntas, ou uma mão de cada criança. Voltar: início. Sem câmera: mouse, ponteiro ou setas.

A imagem da câmera é lida no próprio aparelho e não é enviada: só a posição do corpo vai para a TV. Nada é guardado além da escolha da música.

## Por dentro (para outras IAs)
- Vite, canvas 2D, sem servidor próprio. `npm ci`, `npm run dev` (5176), `npm test`, `npm run build`.
- `src/jogo.js`: regras puras (mundo 16 x 9), testadas em `tests/`. `src/fases.js`: fases e pesos das bolhas. `src/tela.js`: desenho. O cenário é uma imagem atrás do canvas e não é redesenhado; as figuras são imagens prontas. Se a TV não der conta, só o canvas perde nitidez.
- `src/camera.js`, `corpo.js`, `grupo.js`: leitura do corpo (MediaPipe) e quem está jogando. Mão que some (braço cruzado) fica onde estava por 1,6 s. `src/rtc.js` e `rede/rede.ts`: ligação com o celular, iguais às do Voa Carrinho.
- Figuras: `node scripts/arte/gera.mjs`, `node scripts/arte/bolhas.mjs` e `python scripts/arte/empacota.py`; cada bicho é uma linha em `figuras.glsl`. Capa: `node scripts/arte/capa.mjs`. Falas: `src/falas.json`, `src/vozinhas.json` e `scripts/vozes.py`. Músicas: `scripts/musicas.py` (usa o sintetizador do jogo-carrinho).
- Testes no navegador: `node scripts/teste/telas.mjs` (fotos) e `node scripts/teste/camera.mjs celular|notebook` (pessoa desenhada na câmera). Tecla 0 ou botão vermelho mostra os quadros por segundo.

## O que já foi testado
Só em navegador no computador. **Falta testar na TV LG, no celular e com criança de verdade.**

## Créditos
Cenários: Poly Haven (CC0). Corpo: MediaPipe Pose Landmarker, Google (Apache-2.0). Letra: Baloo 2 (SIL OFL 1.1). Vozes sintéticas pt-BR (edge-tts). Bichos, bolhas, músicas e efeitos: originais, feitos por código.
