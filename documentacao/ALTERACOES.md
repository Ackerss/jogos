# Registro de alterações

## Capas do portal · 02/01/2027

- Novas artes WebP para Jogos com Câmera e Voa Carrinho. O título na parte inferior é texto do portal, separado do selo Novo. O cartão de retorno reutiliza a ilustração da categoria. A navegação e o endereço do jogo permanecem iguais.

## Voa Carrinho 2.3.1 · 02/01/2027

- No menu, “Testar buzina” toca o mesmo efeito da corrida. Um analisador temporário mede o sinal isolado da buzina antes da mixagem. A indicação não mede os alto-falantes nem o volume da TV. O teste não usa o microfone. A música desligada permanece em zero.
- Na pista, “FOM FOM!” aparece no canto, sem cobrir o caminho. O medidor fica fora da corrida.
- Na TV, https://ackerss.github.io/jogos/carrinho/?v=231 . Para testar o celular sem ativar a câmera, use https://ackerss.github.io/jogos/carrinho/?sala=&controle=1 e digite o código da TV. Toque em Buzinar e confira a indicação da TV. Ligar câmera ativa os gestos. O QR normal continua abrindo a câmera.
- A atualização 2.3.1 inclui as alterações da 2.3 sobre a base 2.2. Nos testes locais, passaram 23 casos, incluindo sinal, silêncio e ausência da API de medição. Ainda falta medir a fluidez e ouvir na TV LG física.

## 02/01/2027: Goleiro Maluco v1, jogo novo de câmera (Claude)
Pedido do Jacson: mais jogos em que a criança joga com o corpo, para brincar com um amigo na TV.
- **Jogo novo em `jogo-goleiro/`**, publicado em `goleiro/`, dentro de Jogos com Câmera. 5 campos, 3 modos (1 goleiro, 2 juntos, um de cada vez), 103 falas, 3 músicas originais.
- Mãos viram luvas na TV. O que passa suja o vidro e a criança limpa com a luva. No fim de cada fase, chuva de coisas e uma bola gigante para empurrar. Ajuda automática conforme a criança; não tem como perder.
- Leve na TV por construção: cenário é imagem parada e os bichos são figuras 3D já desenhadas; nenhuma luz ou sombra é calculada na hora.
- **Testado pela IA em navegador:** 11 testes de regras; partida com pessoa desenhada na câmera por celular, notebook e dois goleiros. **Falta medir na TV LG e testar com criança.** Ninguém ouviu ainda a narração e as músicas.

## Voa Carrinho 2.3 · 02/01/2027

- Um braço buzina, mesmo com a outra mão escondida. Para começar a voar mostre as duas mãos. Na corrida também vale OK, botão verde, clique na pista ou Buzinar no celular conectado. Para testar sem dirigir, levante um braço na tela de escolha ou use Buzinar no celular. Se aparecer o aviso vermelho, aperte OK na TV para liberar o som.
- A buzina de dois toques reduz a música e a voz por um instante. Som.paisagem usa síntese Web Audio local para rodas, aves, ondas, vento, túneis, bolhas, cidade e espaço. Sem arquivos de áudio novos. Narração em português preservada com intervalos e menos comentários repetidos. Música, voz e ambiente têm botões separados. Os efeitos de ação continuam ligados.
- O desafio ilustrado muda ao concluir e repetir a pista. Só usa eventos que já existem ali. Não há desconto ou bloqueio por errar. Traçados e recordes preservados.
- Horizonte com relevo e cor por distância na malha existente. No navegador webOS, meta inicial de 30 quadros por segundo, nitidez adaptativa sem aumento na corrida. Pressione 0 ou o botão vermelho para medir na TV. É uma meta, falta medição física.
- Portal aponta para https://ackerss.github.io/jogos/carrinho/?v=23 e os arquivos compilados têm identificadores por conteúdo. A versão aparece no menu e no celular.
- Passaram 20 testes de lógica locais e todos os 21 testes no GitHub, incluindo recursos da pasta public. A publicação do commit 8fb746d falhou após o envio do pacote (primeiro ausente e depois duplicado). Esta execução usa um pacote novo. Conferir em TV e celular físicos. Para restaurar, usar o histórico Git da pasta jogo-carrinho e reverter apenas o link do carrinho no portal.

## 02/01/2027: Voa Carrinho v2.2, retorno do teste na TV (Claude)
O Jacson testou a v2.1 na TV: mais leve e melhor de jogar, mas o gráfico ficou bem mais feio e a buzina com o braço não funcionou. Um amiguinho vai jogar junto.
- **Gráfico:** faltava no modo leve a luz que vem da foto do céu (o modo cheio a soma em tudo). Agora ela é resumida em 6 cores ao montar a pista e entra no chão, árvores, pista e carrinho, sem pesar: mesmo tempo por quadro no teste. Nitidez não cai mais abaixo de 78% mirando 60 quadros, nem de 66% mirando 30, salvo aparelho muito fraco.
- **Buzina:** só funcionava se a outra mão também aparecesse. Agora basta um braço para cima. Som bem mais alto, a música abaixa um instante e a palavra aparece na tela.
- **Menina ou menino:** escolha no começo e no fim de cada pista, no controle ou inclinando o corpo. Nomes opcionais, guardados só na TV. Quem levanta os braços é quem joga; durante a corrida, quem está do lado não toma a vez.
- **Aviso de som:** se a TV bloquear o som, o aviso fica na tela até alguém apertar OK.
- **Testado pela IA em navegador:** 17 testes, 12 pistas até o fim, celular, notebook e dois juntos. **Falta ver na TV LG.**

## 02/01/2027: Voa Carrinho v2.1, bem mais leve na TV (Claude)
Pedido do Jacson: achou o jogo legal, mas pesado na TV; quer muito mais leve sem piorar muito o visual, podendo mudar a estrutura, aproveitando os guias dele.
- **Modo leve (TV, celular, vídeo integrado):** a luz e a sombra do cenário são calculadas uma vez, com a cortina fechada, e gravadas em imagens; árvores com luz já pintada; só se desenha o que a câmera vê; modelos com menos triângulos (`public/mundo/ml/`). Computador com placa de vídeo forte continua no modo cheio.
- **Sem travadinha no começo:** tudo vai para o chip de vídeo antes de a cortina abrir.
- **Nitidez automática:** mira 60 quadros por segundo; se o aparelho não alcança, 30 firmes. Guarda o ajuste.
- **Mostrador:** tecla 0 (ou botão vermelho do controle) mostra a velocidade real.
- **Medido pela IA, em navegador sem placa de vídeo:** cada quadro de 3 a 6 vezes mais rápido na mesma nitidez; cerca de 4 vezes menos triângulos; fotos antes e depois comparadas nas 12 pistas. **Falta medir na TV LG.**

## 02/01/2027: Voa Carrinho v2, batida de verdade e mais graça (Claude)
Pedido do Jacson: testar reconhecimento, gráficos e diversão para 4 a 5 anos; conferir a física; quem não virar tem que bater mesmo, com emoção e graça.
- **Curvas fortes:** a força empurra para fora. Sem virar, o carrinho derrapa e bate; capota, rodopia ou quica, o capacete voa, um bicho senta na cabeça e a corrida continua em 3 segundos. Não perde nada.
- **Mais variedade:** caixas-surpresa com 6 efeitos que não se repetem em seguida, buzina (um braço só, ou OK no controle), bicho na pista que sai pulando com a buzina, 161 falas.
- **Reconhecimento:** aprende a postura da criança antes da corrida e mistura ombros e tronco. Medido em 45 fotos de crianças com a cintura coberta e inclinação simulada: lado certo em 95% (direita) e 92% (esquerda), trocado em 3% (antes era 30%).
- **Desempenho:** o vidro das lanternas fazia a neve ser desenhada duas vezes; corrigido, mais de 2 vezes mais rápido.
- **Testado pela IA em navegador:** 15 testes; celular, notebook e dois pilotos com pessoa desenhada na câmera; as 12 pistas até o fim; revisão independente. **Falta o teste com criança, celular e TV LG,** e ninguém ouviu ainda narração e músicas.

## 01/01/2027: Voa Carrinho, montanha-russa pilotada com o corpo (Claude)
Pedido do Jacson: um jogo como o do vídeo que ele mandou (criança numa caixa pilotando com o corpo), com gráficos melhores, câmera do celular ou do notebook, narrador de corrida em português e várias pistas.
- **Jogo novo em `jogo-carrinho/`**, publicado em `carrinho/`, na tela principal. 6 mundos, 12 pistas que vão abrindo, 104 falas, 7 músicas originais, 1 ou 2 pilotos no mesmo carrinho.
- Inclinar dirige, braços para cima voa, abaixar passa nos arcos. Começa sozinho, não tem como perder, controle remoto funciona como reserva.
- **Testado pela IA em navegador:** 10 testes de regras; partida inteira com uma pessoa desenhada na câmera (celular pela sala e direto, e notebook); dois pilotos; as 12 pistas abertas e terminadas; revisão independente com 16 pontos corrigidos. **Falta o teste com criança, celular e TV LG.** Ninguém ouviu ainda as músicas e a narração.

## 29/12/2026 — A Festa do Sítio v5: revisão independente antes do novo teste (Claude)
Pedido do Jacson: revisar o jogo todo como se uma criança fosse usar (facilidade, diversão, movimentos que podem não pegar, vontade de continuar) antes de testar de novo.
- **Defeito corrigido:** com o braço cruzado na frente do corpo, a câmera perdia a mão e a comida caía sem parar. No teste com boneco, a última etapa da v4 travava (14 pegadas, nenhuma entregue em 30 s). Agora a comida não cai, pode trocar de mão e chega à boca.
- **Cada etapa usa a mão de um jeito:** puxar cenoura da terra, colher maçã, dar banho na porquinha (esfregar a lama), pegar no ar a banana que escapa do macaco, escolher quem come o quê e estourar balões na festa. Antes eram 17 vezes a mesma ação.
- **Vontade de continuar:** fila de amigos no alto mostra quanto falta para a festa; bichinhos riem com cócegas; depois da festa anoitece e a ordem muda.
- **Ajudas:** maçã fora do alcance desce; aviso falado quando a criança chega perto demais da câmera; o jogo prefere a criança ao adulto sentado atrás; tocar na criança na imagem do celular escolhe quem joga.
- **Testado pela IA:** 22 testes de regras; reconhecimento em 197 fotos públicas de crianças (posição da mão certa em cerca de 8 de cada 10); todas as etapas jogadas com um boneco na câmera; TV e celular em páginas separadas. **Falta o teste com criança, S25 e TV LG.**

## 28/12/2026 — A Festa do Sítio v4: pegar a comida com a mão (Claude)
Pedido do Jacson depois de testar a v3 com a filha: tirar a escolha de frutas inclinando o corpo; a criança pega com a mão a comida caída no chão e leva até a boca do bichinho; começar sozinho vendo só meio corpo, sem usar o controle toda hora.
- **Jogo novo no mesmo endereço (`sitio/`) e com a mesma senha.** Uma menina na TV repete os braços da criança o tempo todo. 5 etapas (chão, árvore, banana caindo, dois bichinhos de cada vez) e a festa no fim.
- **Começa sozinho** quando a câmera vê a criança da cintura para cima. Sem calibrar, sem níveis, sem menu.
- **Menos atraso:** o celular manda a posição direto para a TV pela rede da casa (WebRTC); se não der, vai pela sala, como antes.
- **Testado pela IA em navegador, com um boneco desenhado na câmera:** 12 testes de regras; partida por câmera em todas as etapas até a festa; atraso perto de 0,15 s na ligação direta e 0,4 s pela sala. **Falta o teste com criança, S25 e TV LG.**

## 28/12/2026 — A Festa do Sítio v3: jogo por movimento com senha (Claude)

- Pacote fechado em `jogo-sitio/`, publicado em `sitio/`, na pasta "Jogos testes". Abre só com a senha da família, que não fica no repositório.
- TV + celular como câmera (sala com QR). Conferido só em simulação no PC. Falta teste com criança, S25 e TV LG.

## 21/11/2026 — Kart Acker TV v2.0: multiplayer TV + celulares (Claude)
Pedido do Jacson: adaptar o kart 3D (feito pelo Gemini) para jogar com a TV "sendo alguma coisa legal no jogo", sem certeza se tela dividida seria bom; analisar, fazer e publicar. E guardar o kart no projeto dos jogos.
- **Jogo em `jogo-kart/`**, publicado em `kart/`, na pasta "Jogos testes" da central.
- **Sem tela dividida:** cada celular roda o 3D do próprio kart (deitado, toque na esquerda/direita para virar, botões de item, drift, freio). A TV vira a transmissão: câmera ao vivo que troca entre os pilotos, placar, avisos de batida e de volta, ou mapa de cima (troca sozinha se a TV ficar lenta).
- Sala com QR e código, escolha de cor, modo criança 🧸 (acelera sozinho), robôs Fácil/Normal/Difícil/Nenhum, corrida de demonstração, resultado na TV e nos celulares, "Jogar de novo" e "Voltar para a sala". `?modo=solo` mantém o jogo original.
- Relógio sincronizado com a TV, previsão dos karts dos outros, bananas e cascos valem entre aparelhos.
- Único jogo com build: o GitHub Actions roda `npm ci`, `npm run build` e `npm test` em `jogo-kart/`.
- **Testado pela IA em navegador:** 7 testes de regras; corrida completa com TV + 2 celulares em navegadores separados pelo relay local, até o resultado; demonstração só com robôs; celular entrando no meio. **Falta o teste na TV LG física.**

## 20/11/2026 — Novo jogo: Pinta-Chão dos Bichos (Claude)
Pedido do Jacson: outro jogo para jogar com a Lavigne (4 anos e meio), em que ela controle o bichinho para frente, para trás, para cima e para baixo, e que seja divertido com 2 ou 3 pessoas.
- **Jogo em `jogo-pinta/`**, publicado em `pinta/` e com cartão na tela principal da central (selo "Novo").
- **Como é:** cada um escolhe um bichinho (gata, pinguim, pintinho, sapo, coelha, raposa) e anda pela TV pintando o chão com a sua cor. O celular vira 4 setas gigantes (toque ou deslize; dá para jogar sem ler nada). O bichinho segue andando sozinho até a próxima seta.
- **Três modos:** Cada um por si (quem pintar mais ganha), Equipes (Time Rosa x Time Azul) e Todos juntos (pintar o máximo e lavar os porquinhos de lama que sujam o chão; ganha até 3 estrelas).
- **Itens:** balde (pinta uma área grande de uma vez), pincel gigante e raio (corre mais). Os itens aparecem mais perto de quem está perdendo.
- **Modo criança 🧸** no celular: pinta mais largo, vira sozinho quando bate na parede e pega os itens de mais longe. A TV lembra quem é criança pelo nome.
- **No lobby já dá para treinar:** os bichinhos andam e pintam enquanto todos entram. Cenários Jardim, Neve e Lua (troca a cada partida). Controle da TV pode ser um jogador.
- Bichinhos, cenários, sons e música feitos em código (originais). Conexão: rede.ts (motor Doot), igual ao Dino.
- **Testado pela IA em navegador:** 11 testes de regras (inclui 300 partidas de robôs e criança tocando ao acaso contra um adulto); partida completa com TV + 3 celulares em páginas separadas pelo relay local, treino, revanche pelo celular e celular recarregado voltando. **Falta o teste na TV LG física.**

## 20/11/2026 — Dino Pula-Pula v1.1: gráfico e jogabilidade (Claude)
Pedido do Jacson: melhorar bem o gráfico e avaliar a jogabilidade, e já publicar.
- **Imagem nítida:** desenho com até 1,5× mais pixels em TV Full HD (volta sozinho ao normal se ficar lento).
- **Dinos** com sombra, brilho, barriga listrada e unhas; esticam no ar e agacham quando o modo criança está segurando o pulo.
- **Cenário** com mais camadas (montanhas bem longe, raios de sol, passarinhos, flores na grama, enfeites passando na frente), vinheta suave.
- **Jogabilidade:** trilha de cada jogador com a cor do seu dino e sombra das frutas na trilha (fica claro de quem é cada fruta); **maçã de ouro** (+3); aviso "ARCO-ÍRIS!" único; tremidinha no tombo; no fim, os ovos do ninho chocam com confete antes do placar, que agora fica do lado.
- Sala vazia mostra dinos de enfeite "📱 Entre!". Testes de regras e partida TV + 3 celulares (relay local) passando de novo.

## 20/11/2026 — Novo jogo: Dino Pula-Pula (Claude)
Pedido do Jacson: um jogo de ação para jogar na TV com a filha de 4 anos e meio e a Ana.
- **Jogo em `jogo-dino/`**, publicado em `dino/` e com cartão na tela principal da central (selo "Novo").
- **Como é:** cada um tem um dinossauro numa faixa da TV; o celular vira um botão gigante PULA. Pular obstáculos, pegar frutas e a estrela de arco-íris até o ninho (floresta → deserto → neve). 1 a 4 jogadores; ninguém é eliminado.
- **Modo criança 🧸** no celular: o jogo acerta a hora do pulo, pulo mais alto, não perde frutas. A TV lembra quem é criança pelo nome.
- **Controle da TV** pode ser um jogador (OK = pular). Ajustes: tempo, velocidade, música.
- Dinos e cenários originais desenhados em código; sons e música gerados na hora.
- **Testado pela IA em navegador:** 10 testes de regras (inclui robô perfeito sem tropeçar, criança tocando 1,2 s antes, atraso de 0,15 s, 300 corridas); partida completa com TV + 3 celulares em páginas separadas pelo relay local, revanche pelo celular e celular recarregado voltando. **Falta o teste na TV LG física.**

## 18/11/2026 — Corrida dos Toques v0.2: muito mais divertida (Claude)
Pedido do Jacson: melhorar gráficos, jogabilidade e diversão. Ideias tiradas de jogos de festa que deram certo (corridas de kart com "ajuda para quem está atrás", brincadeira de "estátua"/sinal vermelho, avatares tipo Jackbox, pódio e prêmios engraçados no fim).
- **Pilotos bichinhos:** cada pessoa escolhe no celular Gato, Cachorro, Coelho, Urso, Sapo ou Panda, num carrinho com a cor dela.
- **Dois modos:** *Corrida Clássica* (primeiro a cruzar a linha vence) e *Sinal Verde* (música e luz verde = acelera; vermelho = tire o dedo, senão o carrinho escorrega e fica parado um pouco).
- **Chegada de verdade:** quando o primeiro cruza a linha, os outros têm 6 s para chegar; posições ao vivo (1º, 2º…) na TV e no celular.
- **Para jogar com criança:** opção "⭐ Pequeno corredor" (cada toque vale 2) e "Vento a favor" na TV (quem fica bem para trás ganha um empurrãozinho; pode desligar).
- **Visual novo e claro:** céu, nuvens, morros, pista com bandeira quadriculada, carrinhos que tremem, soltam fumacinha e escorregam; contagem 3-2-1-JÁ! gigante.
- **Som:** bipes da largada, musiquinha de corrida (no Sinal Verde ela para no vermelho), sons de ultrapassagem, tombo e chegada, tudo gerado na hora (sem arquivos). Botões 🔊 e 🎙️ na TV.
- **Locutor:** a TV fala "Fulano passou para a frente!", "Últimos cinco segundos!" com a voz do aparelho, quando houver voz em português.
- **Fim de corrida:** pódio com medalhas, confete, prêmios ("Dedo de ouro", "Foto de chegada", "Estátua perfeita", "Rei do escorregão") e **Placar da família** guardado na TV.
- **Celular:** botão gigante com o rosto do bichinho, vibra a cada toque (Android), fica verde/vermelho no Sinal Verde; o primeiro jogador escolhe o modo e começa.
- **Controle remoto:** as setas movem entre os botões da TV.
- **Testado pela IA em navegador** (TV 1920×1080 + 2 celulares, relay local), nos dois modos, sem erros. 11 testes automáticos das regras passando. **Falta o teste na TV LG física.**

## 06/11/2026 — Novo jogo: Grande Prêmio dos Bichos (Claude)
Pedido do Jacson: corrida de apostas que até a filha de 4 anos consiga jogar.
- **Jogo em `jogo-bichos/`**, publicado em `bichos/` e com cartão na central (primeiro da fila, selo "Novo").
- **Como é:** 5 bichos correm na TV, ninguém tem bicho próprio. Na vez, o celular mostra 3 botões grandes com desenho: Dado (um bicho anda, +1 moeda), Apostar (bilhetes de 5, 3 e 2) e Banana (o bicho escorrega e o dono ganha 1 moeda). Quem cai em cima de outro pega carona. Regras completas em `jogo-bichos/README.md`.
- **2 a 8 jogadores**, com bots opcionais (0 a 7) que simulam a volta para decidir. Tempo da vez ajustável. Campeões guardados na TV.
- **Leve para a TV LG:** desenhos em SVG no código (sem imagens e sem emoji), sem blur, animações só com transform/opacity, MP3 do locutor baixado só na hora de tocar.
- **Conexão:** mesmo motor Doot e relay público. A TV manda dados (não HTML) e o celular desenha. `jogo-bichos/rede/rede.ts` serve de modelo para os próximos jogos.
- **Locutor:** 35 frases prontas para o ElevenLabs (`jogo-bichos/audio/narracao/FRASES.md`) e o pedido para o Antigravity (`PROMPT_ANTIGRAVITY.md`). Até os MP3 chegarem, as frases principais usam a voz do navegador.
- **Testado pela IA em navegador:** 300 corridas só com bots nos testes; partida completa no simulador; partida completa com TV + 3 celulares em páginas separadas pelo relay local, incluindo celular recarregado voltando sozinho. Sem erros. **Não testado na TV LG física nem no relay público** (o relay público não abre a partir do ambiente da IA).
- Pastas vazias `jogo-arena`, `jogo-impostor` e `jogo-mentira` criadas no PC do Jacson para os próximos jogos.

## 18/11/2026 — Arena Escorregadia v0.2: muito mais divertida (Claude)
Pedido do Jacson: melhorar gráficos, jogabilidade e diversão, inspirado em jogos de festa que deram certo (rodadas com arenas diferentes, itens no chão, personagens fofos com expressão, impacto forte nas batidas, ajuda para crianças).
- **Bichinhos:** cada cor virou um bicho (raposa, pinguim, pintinho, sapo, coelho, tigrinho, porquinho, urso) com carinhas: medo na borda, tonto com estrelinhas depois de uma batida forte, feliz quando vence. Aparecem também no placar, na sala, no pódio e no celular (até o joystick é o bichinho).
- **4 arenas**, uma por rodada (a 1ª é sempre a clássica): **Lago Clássico**, **Pinball** (pinos que rebatem), **Ventania** (setas avisam e o vento empurra todo mundo) e **Gelo Fino** (rachaduras viram buracos). Ajuste "Arenas: Variadas / Só clássica".
- **Itens no gelo:** **Gigante** (maior e pesado), **Turbo** (tranco quase sem espera) e **Mola** (quem encosta voa). Ajuste "Itens: Ligados/Desligados".
- **Modo criança** (botão no celular, na sala de espera): bolinha mais pesada e **boia que salva 2 quedas por rodada**. Os bots pegam leve com quem está no modo criança. Prêmio "Estrela do Gelo" no pódio.
- **Impacto:** textos POW!/BOING!/TCHIBUM!, "+1" sobre quem derrubou, pausinha nas batidas fortes, câmera lenta na última queda, câmera que aproxima quando o gelo encolhe, bichinho amassa ao bater.
- **Som:** musiquinha alegre gerada na hora (acelera na morte súbita) e sons novos. Botão Som: Com música / Só efeitos / Desligado.
- **Celular:** mostra "Você é a Raposa vermelha", aviso do item que pegou, vibra quando leva batida forte ou quando a boia salva.
- **Pódio:** prêmios "Rei do Empurrão" e "Sobrevivente".
- **Testado pela IA em navegador** (Chromium, sem erros): TV + celular simulado no relay local, modo criança chegando na TV, item aparecendo no celular, as 4 arenas e o pódio. 24 testes da física (inclui 300 rodadas só com bots nas 4 arenas). **Não testado na TV LG física.**

## 06/11/2026 — Novo jogo: Arena Escorregadia (Claude)
- **Sumô no gelo para 2 a 8 jogadores** em `jogo-arena/`: bolinhas num lago de gelo que encolhe a cada 15 s, joystick + **TRANCO** no celular. Quem cai vira fantasma e **sopra** os outros. +3 para quem sobra, +1 por derrubada. 3, 5 ou 7 rodadas e pódio no fim.
- **Sala de espera = treino livre:** quem entra já mexe a sua bolinha na TV.
- **Bots** completam a arena (Automático = até 4). Botões escondidos "teste tv" e "teste pc" (teclado).
- **Leve para a TV LG:** Canvas 2D sem desfoque, desenho pronto em telas escondidas, modo leve automático no navegador da TV.
- Entrou na central (`index.html`) e no `deploy.yml`.
- **Testado pela IA em navegador,** com relay local e sem erros: TV + 2 celulares simulados (um em pé, outro deitado), joystick, tranco, fantasma, recarregar o celular no meio, pódio e "Jogar de novo" pelo OK. 15 testes da física (inclui 300 rodadas só com bots).

## 18/11/2026 — Três jogos novos prontos: Ponte do Desespero, O Impostor e Mentira Convincente (Claude)
Pedido do Jacson: melhorar e terminar os jogos em desenvolvimento (menos o Lobisomem e os que têm conversa própria: Corrida, Bichos e Arena), pesquisando jogos parecidos que deram certo.
- **Ponte do Desespero** (`jogo-ponte/`, link `ponte/`): o protótipo de outra IA virou jogo real com celulares. Corrida em 3 pistas sobre a lava, 3 mundos (vulcão, gelo, céu), caixas de poder (as melhores para quem está atrás), empurrão, onda de lava avisada, ninguém eliminado e **modo fácil** para crianças (o jogo ajuda a pular). Bots, sons, pódio e ranking.
- **O Impostor** (`jogo-impostor/`, link `impostor/`): grade de 16 palavras na TV, pistas faladas ou escritas, conversa, votação com desempate, apuração voto a voto, revelação com carta virando e chute final do impostor. **Modo criança** com figuras. Ranking e prêmios.
- **Mentira Convincente** (`jogo-mentira/`, link `mentira/`): 278 curiosidades verdadeiras; cada um inventa uma mentira no celular, todos tentam achar a verdade. Tema escolhido por um jogador, revelação uma por uma com carimbo, curtidas, última rodada vale dobro, prêmios no pódio.
- Os três entraram na **central** (`index.html`) com capa e fundo próprios e no **deploy** (`.github/workflows/deploy.yml`: check + testes de cada um).
- **Testado pela IA em navegador** (Chromium, modo pc e relay local com página de celular), com testes automáticos passando. **Não testado na TV LG física nem com celulares reais.**

## 06/11/2026 — Conversa limpa, letras maiores e botão de Regras (Claude)
Pedido do Jacson antes do primeiro teste com amigos.
- **Conversa só entre pessoas** (sem bots na mesa):
  - o celular não mostra mais os botões "Eu era…" e "Desconfiar de", que servem só para falar com os bots;
  - fica a carta inicial, as pistas secretas e o "Quero votar";
  - a TV troca o chat por "Conversem em voz alta!".
- **Com bots na mesa:** os botões continuam, agora com o título "Falar com os bots".
- **Letras maiores no celular de verdade:** textos, pistas, notas, opções e botões.
- **📜 Regras:**
  - botão no lobby da TV e no rodapé do celular, disponível a qualquer momento;
  - resumo de 5 itens com o que cada papel faz. A Vidente olha 1 jogador **ou** 2 cartas do centro, como já era no jogo.
- **Testado pela IA em navegador,** com relay local e sem erros:
  - partida com 3 celulares e nenhum bot;
  - partida com 2 celulares e 1 bot.

## 06/11/2026 — Nova central de jogos (Claude)
- **Tela inicial redesenhada** (`index.html` + `portal.css`), no estilo "menu de console": a arte do jogo escolhido ocupa a tela, com nome grande, informações e o botão **JOGAR**. Embaixo, a fileira de jogos em cartões tipo pôster.
- **Feita para a TV:** tudo cabe numa tela 16:9 sem rolar (1280×720 ou 1920×1080), letras grandes para ver do sofá e anel branco grosso no item escolhido. Controle remoto: ◀ ▶ troca o jogo, OK joga, ▲ vai para o botão JOGAR, ▼ volta à lista. O ponteiro do Magic Remote também escolhe ao passar por cima. A TV lembra o último jogo escolhido.
- **Celular:** a mesma página vira uma coluna que rola, com a arte no alto e os cartões deslizando para o lado.
- **Saíram os cartões de exemplo** do Gemini (Quiz da Família, Cartas & Blefe e o cartão do GitHub). Ficou um único cartão "Em breve".
- **Jogo novo = um bloco na lista `JOGOS`** no começo do script do `index.html` (nome, link, fichas, resumo, capa, fundo, cor). A Corrida ganhou uma arte desenhada em código (pista ao pôr do sol); a Noite dos Lobos usa as artes que já existem em `lobisomem/arte/`.
- Verificado pelo Claude em navegador (Chromium) em 1920×1080, 1280×720, 1366×640 e celular 390×844, inclusive setas, OK e ponteiro. **Não testado na TV LG física.**

## 06/11/2026 — Modo TV oficial com celulares de verdade (Claude)
- **Abrir o jogo na TV agora é o jogo oficial:** a TV mostra um QR Code e um código de 4 letras. Cada pessoa aponta a câmera do celular, coloca o nome e entra. A carta secreta, as ações da noite e o voto aparecem só no celular dela.
- **Conexão:** usa o motor Doot e o relay público `wss://relay.clasp.to`, os mesmos da Corrida dos Toques (o motor não foi alterado). A TV roda o jogo e manda para cada celular a tela pronta; o celular só devolve os toques (`jogo-lobisomem/rede/rede.ts`, gerado em `js/rede.js`).
- **Ajustes na TV, fáceis com o controle remoto:** cada botão passa para a próxima opção: 🤖 bots (0 a 5), 🌙 tempo da noite, 💬 tempo de conversa e 🎙️ narração. Ficam guardados na TV.
- **Controle remoto:** as setas andam entre os botões e o OK aperta. O foco fica no mesmo botão quando a tela atualiza.
- **Botões de teste escondidos** no canto de cima, à direita, quase invisíveis: "teste tv" completa a mesa com bots (você + 3 bots, com o seu celular) e "teste pc" abre o simulador antigo. Também há "⛶" (tela cheia).
- **Simulador:** continua igual em `?modo=pc`.
- **Ranking da casa:** conta vitórias e partidas por nome, guardado na TV. Bots não entram. Aparece no fim de cada rodada (linha curta) e no botão 🏆 Ranking (lobby e fim), com opção de zerar (aperta duas vezes).
- **Proteções:**
  - nome repetido na sala é recusado (com opção "sou eu voltando");
  - o celular que recarrega volta sozinho para a mesma tela;
  - quem entra no meio da partida espera a próxima;
  - mais de 6 pessoas: "Mesa cheia";
  - se um celular sumir na hora de olhar a carta, a mesa segue depois de 90 s;
  - "Jogar de novo" volta para a sala quando alguém entrou ou saiu.
- **Celular que abre o link sem QR** cai direto na tela de entrar (`?modo=tv` força a TV).
- **TV antiga:** tamanho 16:9 sem `aspect-ratio` e CSS sem `inset`. O código de conexão é compilado para navegadores antigos (Chrome 61).
- **Testado pela IA em navegador (Playwright),** com relay de teste local (`scripts/relay-local.mjs`), porque o ambiente da IA não acessa o relay público:
  - partida completa com TV + 2 celulares + 2 bots;
  - controle remoto por setas;
  - "teste tv";
  - celular recarregando no meio da noite;
  - simulador sem mudanças.
- **Ainda não testado:** a TV LG física e o relay público com este jogo.

## 06/11/2026 — Ajustes após testes de partida (Claude)
Foram testadas 15 partidas automáticas, simulando uma família na sala: 8 sobre ritmo e esperas, 7 sobre a clareza das telas.
- **Votação:**
  - aos 30 s aparece um aviso na TV e no celular;
  - aos 60 s a votação fecha, e quem não votou fica sem voto, para ninguém travar a mesa;
  - a votação espera o narrador terminar.
- **Noite:**
  - na narração completa (1ª partida), cada etapa tem no mínimo 12 s, para dar tempo de ler e escolher;
  - o fechamento de cada etapa caiu de 1,7 para 1,3 s;
  - quem espera vê "Agora: vez do Ladrão · 3 de 4" e uma frase própria: papel sem ação ou "você já fez a sua parte".
- **Replay:** um pouco mais rápido (leitura inicial de 1,7 s e 2,3 s por troca).
- **Textos:**
  - a TV explica no início que são 2 lobos e que eles podem estar no centro;
  - a votação na TV cita a Paz na vila;
  - a regra no celular agora diz "2 votos ou mais";
  - o resultado diz por que o time venceu, na TV e no celular;
  - letras maiores no rodapé e nos rastros da noite;
  - a pomba da Paz na vila fica ao lado das cartas do centro.
- **Celular:** "Jogar de novo" aparece no celular de todos os humanos.
- **Narração:** saíram 3 frases que afirmavam haver lobo, ou que podiam ficar falsas. O roteiro ficou com 61 frases.

## 06/11/2026 — Paz na vila e abertura sem corte (Claude)
- **Votação:**
  - novo botão **🕊️ Paz na vila**, para quem acha que não há lobo entre os jogadores;
  - se a Paz empatar com o mais votado ou ganhar, ninguém sai;
  - na TV aparece um alvo com a pomba no centro, e as setas e o contador apontam para ele.
- **Bots:** às vezes pedem paz. A Vidente que viu 2 lobos no centro sempre pede, e um lobo sozinho pede com mais frequência.
- **Narração:**
  - novo momento `paz_na_vila`, com 2 frases neutras que não revelam se havia lobo;
  - a abertura ("Era uma vez…") não é mais cortada, porque o jogo espera o narrador antes do "olhe a sua carta".
- **Testes:** novos testes da regra da Paz (14 no total).

## 06/11/2026 — Narração gravada e publicada (Claude)
- O Antigravity gravou as 62 frases com a voz "Narrador Lobos" (modelo eleven_multilingual_v2).
- O Claude:
  - cortou os silêncios;
  - igualou o volume em −16 LUFS;
  - gerou `prontos.js`;
  - testou partidas completa e rápida no navegador, com 62/62 áudios e sem erros;
  - publicou.
- Ainda não foi testado na TV LG física.

## 06/11/2026 — Narração: voz "Narrador Lobos" e modo rápido (Claude)

- O Claude criou 3 vozes no Voice Design do ElevenLabs, pelo navegador do Jacson, na conta grátis pessoal dele. O Jacson escolheu a opção 3, salva como **"Narrador Lobos"**. Vozes criadas na própria conta funcionam pela API no plano grátis; as da Voice Library não (erro 402).
- Novo ajuste **Narração**:
  - Automática: a 1ª partida tem narração completa e as seguintes são rápidas.
  - Sempre completa.
  - Sempre rápida: só "A noite caiu.", "Vez do ladrão.", "Hora de votar!", eliminação e vitória.
- 8 frases curtas novas (62 no total) e um teste novo (13 testes).
- Prompt do Antigravity na versão 3: grava as 62 frases com a voz "Narrador Lobos".
- Registro completo em `jogo-lobisomem/NARRACAO.md`.

## 05/11/2026 — Narração v2: frases para TV + celular e nova voz (Claude)

- Jacson pediu para tirar o "fechem os olhos": o jogo é na TV com celular, e cada um age em segredo pela própria tela. As 54 frases foram reescritas com tom de contador de histórias de fantasia.
- Os textos de "dormir" e "olhos fechados" na TV, nos celulares e nas regras viraram "Vez do …", "A noite chegou" e "Aguarde…".
- A primeira gravação (voz americana Adam, feita pelo Antigravity) foi descartada e não foi publicada.
- O prompt do Antigravity foi refeito. Ele agora procura um narrador brasileiro mais velho (Voice Library ou Voice Design) e gera amostras para o Jacson escolher antes de gravar as 54 frases.
- `jogo-lobisomem/audio/amostras/` está no .gitignore.

## 05/11/2026 — A Noite dos Lobos: narração pronta para MP3 (Claude)

- Roteiro do narrador em `jogo-lobisomem/js/narracao.js`: 29 momentos e 54 frases curtas (cerca de 2.600 caracteres), com 1 a 3 versões sorteadas para não repetir.
- O jogo toca `audio/narracao/<momento>_<n>.mp3`. Sem o arquivo, fala a mesma frase com a voz do navegador. Só carrega os MP3 listados em `prontos.js`, então nenhum arquivo inexistente é pedido.
- As transições esperam o narrador terminar a frase. O tempo de cada etapa da noite continua fixo.
- Novas falas: começo da conversa, aviso de 30 segundos, contagem dos votos, trocas no replay e vitórias por motivo.
- `node scripts/frases.js` gera `audio/narracao/FRASES.md` e `prontos.js` e mostra os arquivos que faltam ou estão com nome errado. O prompt para o Antigravity gravar no ElevenLabs está em `audio/narracao/PROMPT_ANTIGRAVITY.md`.
- O deploy agora copia `audio/`. Há 2 testes novos (12 no total).
- Testado no Chromium com MP3 de teste: a partida inteira tocou 22 narrações sem erros. Testado também sem nenhum MP3: zero pedidos de áudio e voz do navegador. Os MP3 reais ainda não existem.

## 05/11/2026 — A Noite dos Lobos v0.2.0 (revisão completa pelo Claude)

- Protótipo local `JOGO LOBISOMEN ACKER/index.html` (arquivo único de 2,4 MB) trazido para o repositório em `jogo-lobisomem/`, separado em regras, bots, diretor de fases, mesa da TV, celulares, cenário e som. Imagens extraídas para `arte/` (WebP).
- Mesa da TV refeita: cartas e lugares agora são elementos que se movem (antes a tela era redesenhada a cada mudança e as animações se repetiam ou sumiam). Distribuição com voo carta a carta, virada 3D com leve elevação, recolher ao jogar de novo.
- Novas etapas visuais: apuração com setas de quem votou em quem e contador; replay da noite que vira as cartas iniciais e mostra cada troca do Ladrão/Encrenqueiro na frente de todos; botão Pular.
- Correção de regra/justiça: no protótipo, a etapa de um papel sem humano passava em 1,6 s e a TV mostrava “Aguardando ação no celular” só quando havia humano — isso entregava quem tinha cada carta. Agora toda etapa dura o mesmo tempo (ajustável) e a TV mostra sempre o mesmo relógio.
- Textos da TV e dos celulares reescritos curtos; regras da página em 6 itens; nomes dos papéis seguem a arte da carta (Ladrão/Ladra etc.).
- Celulares: carta vira em 3D, Vidente/Lobo/Ladrão veem a carta revelada, Encrenqueiro vê a troca, relógio da vez, “Quero votar agora”.
- 10 testes automáticos das regras (inclui 300 partidas com bots). Testado em navegador (Chromium) com 3, 4, 5 e 6 jogadores e 1, 2 e 5 celulares simulados, sem erros no console. **Não** testado na TV LG física.
- Portal: card “A Noite dos Lobos — simulador”; deploy publica em `/lobisomem/`.

## 02/11/2026 — rascunho de estilos e possíveis jogos

- Criado RASCUNHO_IDEIAS_JOGOS.md com a seleção fornecida pelo usuário, perfil desejado, sete conceitos, ordem sugerida e hipóteses de bots.
- Registrado explicitamente que nada está decidido em definitivo e que a lista não autoriza iniciar desenvolvimento.
- Adicionadas referências no leia-me, estado atual e continuidade entre IAs. Nenhum jogo, bot ou alteração no portal foi implementado nesta tarefa.
- O anexo original e suas imagens não foram adicionados ao repositório; o registro é uma síntese das ideias, sem nova verificação de regras comerciais.

## 02/11/2026 — ícones profissionais para webOS (TV LG) e Web App Manifest

- **Ícones em Alta Resolução:** Criados `icon-512.png`, `icon-192.png`, `apple-touch-icon.png` (180x180), `favicon-32x32.png` e `favicon.ico` com fundo sólido Deep Space (#0e101f) e emblema 3D neon do ACKER PLAY.
- **Web App Manifest:** Criado `site.webmanifest` para registrar o app como aplicativo instalável/fixável com orientação horizontal e cores de destaque.
- **Integração no Build:** Atualizado `scripts/build.mjs` e workflow de deploy para empacotar os ícones na raiz e na pasta `/corrida/`.
- **Evidência Preservada:** Foto do atalho do usuário no webOS da TV LG arquivada localmente em `evidencias/ATALHO_TELA_INICIAL_LG_WEBOS.png`.

## 02/11/2026 — publicação no GitHub Pages e criação do Portal de Jogos (ACKER PLAY)

- **Repositório Centralizado:** Criado o repositório público `https://github.com/Ackerss/jogos` para colaboração contínua entre Antigravity, Claude e Codex.
- **Portal de Jogos:** Criado `index.html` e `portal.css` na raiz para servir como launcher na TV LG, listando os jogos criados e futuros em cards/lista navegável.
- **Deploy Automatizado (GitHub Actions):** Criado `.github/workflows/deploy.yml` que compila os jogos, roda testes automatizados e publica no GitHub Pages (`https://ackerss.github.io/jogos/`).
- **Navegação Integrada:** Adicionado atalho `‹ Jogos` no cabeçalho da Corrida dos Toques para permitir retornar ao portal a qualquer momento.
- **Proteção contra Saída Acidental no Celular:** Adicionado `overscroll-behavior: none` e `touch-action: manipulation` para prevenir disparos acidentais de pull-to-refresh e gestos de retorno de página nos navegadores mobile durante toques rápidos.
- **Preservação de Evidências:** Pasta `evidencias/` mantida estritamente local via `.gitignore`.
- **Compatibilidade Redundante:** Configuração do ChatGPT Sites (`.openai/hosting.json`) mantida intacta caso o Codex deseje usar para testes específicos.

## 02/11/2026 — retorno do teste físico

- Usuário confirmou comandos funcionando na TV LG com dois celulares; fotos mostram jogadores distintos, sala e resultados.
- Relatou saída acidental durante toques com vários dedos e dificuldade para voltar. Gesto/botão exato e causa não confirmados; reconexão física permanece pendente. Nenhuma alteração do jogo ou republicação nesta anotação.

## 02/11/2026 — primeira entrega

- Decisão por Doot após pesquisa e comandos confirmados pelo usuário na LG em HexStacker e Pit Party.
- Clone integral do Doot fixado em commit; motor real copiado com proveniência e licença para uma aplicação leve separada.
- Corrida dos Toques, 1–4 participantes, 20 s de disputa, 3 s de contagem, resultado e empate.
- Entrada por QR ou código, nomes separados, primeiro participante inicia, revanche na mesma sala.
- Autoridade de tempo/placar da TV, contadores cumulativos e identificador por partida para rejeitar mensagens antigas.
- Correção de conexão duplicada na integração de entrada para manter assinaturas atualizadas em revanche.
- Correção do layout da TV para caber em 1280×720.
- Verificação de tipos, bundle e 5 testes de lógica passaram.
- Mudança de prioridade solicitada pelo usuário durante o trabalho: acesso online gratuito em vez de depender do PC ligado. Servidor local mantido apenas como alternativa técnica.
- Publicação Sites v1 confirmada no endereço registrado em ESTADO_ATUAL.md; arquivos de evidência/histórico ficaram locais.
- Preparados AGENTS.md e orientações de continuidade no Antigravity/Gemini.
