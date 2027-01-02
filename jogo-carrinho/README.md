# Voa Carrinho

## Voa Carrinho 2.3.1 · 02/01/2027

- No menu, “Testar buzina” toca o mesmo efeito da corrida. Um analisador temporário mede o sinal isolado da buzina antes da mixagem. A indicação não mede os alto-falantes nem o volume da TV. O teste não usa o microfone. A música desligada permanece em zero.
- Na pista, “FOM FOM!” aparece no canto, sem cobrir o caminho. O medidor fica fora da corrida.
- Na TV, https://ackerss.github.io/jogos/carrinho/?v=231 . Para testar o celular sem ativar a câmera, use https://ackerss.github.io/jogos/carrinho/?sala=&controle=1 e digite o código da TV. Toque em Buzinar e confira a indicação da TV. Ligar câmera ativa os gestos. O QR normal continua abrindo a câmera.
- A atualização 2.3.1 inclui as alterações da 2.3 sobre a base 2.2. Nos testes locais, passaram 23 casos, incluindo sinal, silêncio e ausência da API de medição. Ainda falta medir a fluidez e ouvir na TV LG física.

## Histórico da versão 2.3 · 02/01/2027

- Um braço buzina, mesmo com a outra mão escondida. Para começar a voar mostre as duas mãos. Na corrida também vale OK, botão verde, clique na pista ou Buzinar no celular conectado. Para testar sem dirigir, levante um braço na tela de escolha ou use Buzinar no celular. Se aparecer o aviso vermelho, aperte OK na TV para liberar o som.
- A buzina de dois toques reduz a música e a voz por um instante. Som.paisagem usa síntese Web Audio local para rodas, aves, ondas, vento, túneis, bolhas, cidade e espaço. Sem arquivos de áudio novos. Narração em português preservada com intervalos e menos comentários repetidos. Música, voz e ambiente têm botões separados. Os efeitos de ação continuam ligados.
- O desafio ilustrado muda ao concluir e repetir a pista. Só usa eventos que já existem ali. Não há desconto ou bloqueio por errar. Traçados e recordes preservados.
- Horizonte com relevo e cor por distância na malha existente. No navegador webOS, meta inicial de 30 quadros por segundo, nitidez adaptativa sem aumento na corrida. Pressione 0 ou o botão vermelho para medir na TV. É uma meta, falta medição física.
- Portal aponta para https://ackerss.github.io/jogos/carrinho/?v=23 e os arquivos compilados têm identificadores por conteúdo. A versão aparece no menu e no celular.
- Testes locais de lógica passaram, incluindo os novos testes de gesto, som, ritmo e metas. Conferir em TV e celular físicos. Para restaurar, usar o histórico Git da pasta jogo-carrinho e reverter apenas o link do carrinho no portal.

Montanha-russa pilotada com o corpo inteiro, para criança pequena e adulto. Endereço: **https://ackerss.github.io/jogos/carrinho/**

## Como jogar
1. Abra o jogo na TV e aperte OK (liga o som).
2. Leia o QR com o celular e permita a câmera. Deixe o celular **deitado**, apoiado embaixo da TV, a uns 2 metros. Ou abra o jogo no notebook ligado na TV por HDMI e escolha "Câmera daqui".
3. A criança senta numa caixa ou almofada, aparecendo da cintura para cima, e levanta os braços para começar.

Inclinar o corpo dirige, braços para cima voa, abaixar passa nos arcos, **um braço só para cima buzina** (a outra mão pode estar escondida). Nas curvas fortes (com placas de seta) é preciso virar: quem não vira **bate de verdade**. A batida é engraçada (o carrinho capota, rodopia ou quica, o capacete voa e um bicho senta na cabeça) e a corrida continua em 3 segundos. Caixas-surpresa mudam o piloto por 10 segundos, e a buzina espanta os bichos da pista. Não existe perder. Sem câmera, dá para usar o controle: setas e OK (na corrida, OK buzina). "2 pilotos" põe duas pessoas lado a lado no mesmo carrinho. "Abrir todas as pistas" libera as 12 de uma vez.
Um joga de cada vez: no começo e no fim de cada pista dá para escolher **menina ou menino**, no controle ou inclinando o corpo para o lado da figura. Quem levanta os braços é quem joga; na corrida, quem está do lado não toma a vez.

A imagem da câmera é lida dentro do próprio aparelho e não é enviada: só vai para a TV a posição do corpo. Progresso e nomes opcionais ficam no próprio aparelho.

## Por dentro (para outras IAs)
- Vite + Three.js, sem servidor próprio. `npm ci`, `npm run dev` (porta 5174), `npm test`, `npm run build`. O GitHub Actions faz isso e copia `dist/` para `carrinho/`.
- `src/pistas.js`: as 12 pistas (lista de pedaços) e a dificuldade. `src/pista.js`: curva. `src/jogo.js`: regras puras (curvas fortes, derrapagem, batida, caixas, bichos). `src/graca.js`: bichos e caixas. `src/terreno.js`: chão que nunca atravessa o trilho.
- `src/cena.js`, `mundo.js`, `enfeites.js`, `trilho.js`, `itens3d.js`, `carro.js`, `fx.js`, `mats.js`: imagem. Há dois modos. **Leve** (TV, celular, vídeo integrado): antes da largada, com a cortina fechada, `src/assado.js` grava em imagens a luz e a sombra do cenário, do chão, das tábuas e das árvores; na corrida é só ler. A luz do céu vem de `luzDoCeu()` (6 cores tiradas de `env_*.hdr`): sem ela o cenário fica escuro e sem vida. Usa `public/mundo/ml/` (modelos com menos triângulos, feitos por `scripts/modelos-leves.mjs`), só desenha o que a câmera vê, e a nitidez se ajusta sozinha mirando 60 quadros por segundo ou 30 firmes. **Cheio** (placa de vídeo forte): luz e sombra na hora, 4 níveis. `?perfil=leve` ou `?perfil=cheio` força um modo; `?q=0` a `?q=3` trava a nitidez. Tecla 0 (ou botão vermelho do controle) ou `?fps=1` mostra a velocidade. Coisa nova no cenário: usar `padrao()` e conferir nos dois modos. O fundo da página precisa ser preto (borda das árvores).
- `src/camera.js` e `corpo.js` (MediaPipe) leem o corpo; `controle.js` transforma em direção, asas e abaixar. O centro e a inclinação "reta" são aprendidos sozinhos, depressa antes da corrida e devagar durante.
- `src/rtc.js`: ligação direta celular e TV (WebRTC). Se não der, vai pela sala (`rede/rede.ts`, compilado em `public/rede.js` com `npm run rede`).
- `src/falas.json` + `scripts/vozes.py`: narrador. `scripts/musicas.py`: músicas.
- `dev.html`: só para desenvolvimento, tira fotos de qualquer ponto da pista (`abre('vale1')`, `foto(300)`). Não vai para o site.
- Testes com uma pessoa desenhada na câmera (precisa de Playwright): `node scripts/teste/camera.mjs celular`, `... notebook`, `node scripts/teste/volta.mjs 0,1,2` ou `dupla`, e `node scripts/teste/extras.mjs`.

## Testes anteriores à v2.3
Só em navegador no computador: pessoa desenhada na câmera (celular, notebook, dois pilotos, as 12 pistas), 17 testes automáticos da v2.2, e a leitura do corpo em 45 fotos reais de crianças com a cintura coberta (acertou o lado em 95% das inclinações para a direita e 92% para a esquerda, trocou o lado em 3%). **Falta testar na TV LG, no celular e com criança de verdade.** Velocidade na TV não foi medida: no navegador de teste sem placa de vídeo, o modo leve desenha cada quadro de 3 a 6 vezes mais rápido que a versão anterior, na mesma nitidez, com cerca de 4 vezes menos triângulos.

## Créditos e licenças
Modelos, texturas e céus: Poly Haven (CC0). Leitura do corpo: MediaPipe Pose Landmarker, Google (Apache-2.0). 3D: Three.js (MIT). Letra: Baloo 2 (SIL OFL 1.1). Narração: voz sintética pt-BR gerada com edge-tts. Músicas, efeitos, carrinho, piloto, pistas e enfeites: originais, feitos por código.
