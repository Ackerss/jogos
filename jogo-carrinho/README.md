# Voa Carrinho

Montanha-russa pilotada com o corpo inteiro, para criança pequena e adulto. Endereço: **https://ackerss.github.io/jogos/carrinho/**

## Como jogar
1. Abra o jogo na TV e aperte OK (liga o som).
2. Leia o QR com o celular e permita a câmera. Deixe o celular **deitado**, apoiado embaixo da TV, a uns 2 metros. Ou abra o jogo no notebook ligado na TV por HDMI e escolha "Usar a câmera deste aparelho".
3. A criança senta numa caixa ou almofada, aparecendo da cintura para cima, e levanta os braços para começar.

Inclinar o corpo dirige, braços para cima voa, abaixar passa nos arcos, **um braço só para cima buzina** (a outra mão pode estar escondida). Nas curvas fortes (com placas de seta) é preciso virar: quem não vira **bate de verdade**. A batida é engraçada (o carrinho capota, rodopia ou quica, o capacete voa e um bicho senta na cabeça) e a corrida continua em 3 segundos. Caixas-surpresa mudam o piloto por 10 segundos, e a buzina espanta os bichos da pista. Não existe perder. Sem câmera, dá para usar o controle: setas e OK (na corrida, OK buzina). "2 pilotos" põe duas pessoas lado a lado no mesmo carrinho. "Abrir todas as pistas" libera as 12 de uma vez.
Um joga de cada vez: no começo e no fim de cada pista dá para escolher **menina ou menino**, no controle ou inclinando o corpo para o lado da figura. Quem levanta os braços é quem joga; na corrida, quem está do lado não toma a vez.

A imagem da câmera é lida dentro do próprio aparelho e não é enviada: só vai para a TV a posição do corpo. O progresso fica guardado no aparelho, sem nome.

## Por dentro (para outras IAs)
- Vite + Three.js, sem servidor próprio. `npm ci`, `npm run dev` (porta 5174), `npm test`, `npm run build`. O GitHub Actions faz isso e copia `dist/` para `carrinho/`.
- `src/pistas.js`: as 12 pistas (lista de pedaços) e a dificuldade. `src/pista.js`: curva. `src/jogo.js`: regras puras (curvas fortes, derrapagem, batida, caixas, bichos). `src/graca.js`: bichos e caixas. `src/terreno.js`: chão que nunca atravessa o trilho.
- `src/cena.js`, `mundo.js`, `enfeites.js`, `trilho.js`, `itens3d.js`, `carro.js`, `fx.js`, `mats.js`: imagem. Há dois modos. **Leve** (TV, celular, vídeo integrado): antes da largada, com a cortina fechada, `src/assado.js` grava em imagens a luz e a sombra do cenário, do chão, das tábuas e das árvores; na corrida é só ler. A luz do céu vem de `luzDoCeu()` (6 cores tiradas de `env_*.hdr`): sem ela o cenário fica escuro e sem vida. Usa `public/mundo/ml/` (modelos com menos triângulos, feitos por `scripts/modelos-leves.mjs`), só desenha o que a câmera vê, e a nitidez se ajusta sozinha mirando 60 quadros por segundo ou 30 firmes. **Cheio** (placa de vídeo forte): luz e sombra na hora, 4 níveis. `?perfil=leve` ou `?perfil=cheio` força um modo; `?q=0` a `?q=3` trava a nitidez. Tecla 0 (ou botão vermelho do controle) ou `?fps=1` mostra a velocidade. Coisa nova no cenário: usar `padrao()` e conferir nos dois modos. O fundo da página precisa ser preto (borda das árvores).
- `src/camera.js` e `corpo.js` (MediaPipe) leem o corpo; `controle.js` transforma em direção, asas e abaixar. O centro e a inclinação "reta" são aprendidos sozinhos, depressa antes da corrida e devagar durante.
- `src/rtc.js`: ligação direta celular e TV (WebRTC). Se não der, vai pela sala (`rede/rede.ts`, compilado em `public/rede.js` com `npm run rede`).
- `src/falas.json` + `scripts/vozes.py`: narrador. `scripts/musicas.py`: músicas.
- `dev.html`: só para desenvolvimento, tira fotos de qualquer ponto da pista (`abre('vale1')`, `foto(300)`). Não vai para o site.
- Testes com uma pessoa desenhada na câmera (precisa de Playwright): `node scripts/teste/camera.mjs celular`, `... notebook`, `node scripts/teste/volta.mjs 0,1,2` ou `dupla`, e `node scripts/teste/extras.mjs`.

## O que já foi testado
Só em navegador no computador: pessoa desenhada na câmera (celular, notebook, dois pilotos, as 12 pistas), 15 testes automáticos, e a leitura do corpo em 45 fotos reais de crianças com a cintura coberta (acertou o lado em 95% das inclinações para a direita e 92% para a esquerda, trocou o lado em 3%). **Falta testar na TV LG, no celular e com criança de verdade.** Velocidade na TV não foi medida: no navegador de teste sem placa de vídeo, o modo leve desenha cada quadro de 3 a 6 vezes mais rápido que a versão anterior, na mesma nitidez, com cerca de 4 vezes menos triângulos.

## Créditos e licenças
Modelos, texturas e céus: Poly Haven (CC0). Leitura do corpo: MediaPipe Pose Landmarker, Google (Apache-2.0). 3D: Three.js (MIT). Letra: Baloo 2 (SIL OFL 1.1). Narração: voz sintética pt-BR gerada com edge-tts. Músicas, efeitos, carrinho, piloto, pistas e enfeites: originais, feitos por código.
