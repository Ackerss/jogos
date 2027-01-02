# Voa Carrinho

Montanha-russa pilotada com o corpo inteiro, para criança pequena e adulto. Endereço: **https://ackerss.github.io/jogos/carrinho/**

## Como jogar
1. Abra o jogo na TV e aperte OK (liga o som).
2. Leia o QR com o celular e permita a câmera. Deixe o celular **deitado**, apoiado embaixo da TV, a uns 2 metros. Ou abra o jogo no notebook ligado na TV por HDMI e escolha "Usar a câmera deste aparelho".
3. A criança senta numa caixa ou almofada, aparecendo da cintura para cima, e levanta os braços para começar.

Inclinar o corpo dirige, braços para cima voa, abaixar passa nos arcos. Não existe perder. Sem câmera, dá para usar o controle: setas e OK. "2 pilotos" põe duas pessoas lado a lado no mesmo carrinho. "Abrir todas as pistas" libera as 12 de uma vez.

A imagem da câmera é lida dentro do próprio aparelho e não é enviada: só vai para a TV a posição do corpo. O progresso fica guardado no aparelho, sem nome.

## Por dentro (para outras IAs)
- Vite + Three.js, sem servidor próprio. `npm ci`, `npm run dev` (porta 5174), `npm test`, `npm run build`. O GitHub Actions faz isso e copia `dist/` para `carrinho/`.
- `src/pistas.js`: as 12 pistas (lista de pedaços) e a dificuldade. `src/pista.js`: curva. `src/jogo.js`: regras puras. `src/terreno.js`: chão que nunca atravessa o trilho.
- `src/cena.js`, `mundo.js`, `enfeites.js`, `trilho.js`, `itens3d.js`, `carro.js`, `fx.js`, `mats.js`: imagem. A qualidade se ajusta sozinha em 4 níveis; `?q=0` a `?q=3` trava um nível. O fundo da página precisa ser preto (borda das árvores).
- `src/camera.js` e `corpo.js` (MediaPipe) leem o corpo; `controle.js` transforma em direção, asas e abaixar. O centro e a inclinação "reta" são aprendidos sozinhos.
- `src/rtc.js`: ligação direta celular e TV (WebRTC). Se não der, vai pela sala (`rede/rede.ts`, compilado em `public/rede.js` com `npm run rede`).
- `src/falas.json` + `scripts/vozes.py`: narrador. `scripts/musicas.py`: músicas.
- `dev.html`: só para desenvolvimento, tira fotos de qualquer ponto da pista (`abre('vale1')`, `foto(300)`). Não vai para o site.
- Testes com uma pessoa desenhada na câmera (precisa de Playwright): `node scripts/teste/camera.mjs celular`, `... notebook`, `node scripts/teste/volta.mjs 0,1,2` ou `dupla`, e `node scripts/teste/extras.mjs`.

## O que já foi testado
Só em navegador no computador, com uma pessoa desenhada na câmera. **Falta testar na TV LG, no celular e com criança de verdade.** Velocidade na TV não foi medida.

## Créditos e licenças
Modelos, texturas e céus: Poly Haven (CC0). Leitura do corpo: MediaPipe Pose Landmarker, Google (Apache-2.0). 3D: Three.js (MIT). Letra: Baloo 2 (SIL OFL 1.1). Narração: voz sintética pt-BR gerada com edge-tts. Músicas, efeitos, carrinho, piloto, pistas e enfeites: originais, feitos por código.
