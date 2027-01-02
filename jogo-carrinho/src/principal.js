import { desafio } from './desafios.js';
import '@fontsource/baloo-2/latin-600.css'; import '@fontsource/baloo-2/latin-800.css'; import './estilo.css';
import { CARONA, MUNDOS, PISTAS } from './pistas.js';
import FALAS from './falas.json';
import { EFEITOS } from './jogo.js';
import { abreCorpo } from './corpo.js';
import { Controle, junta } from './controle.js';
import { Sensor } from './camera.js';
import { Direto } from './rtc.js';
import { Som, Narrador } from './som.js';
import * as Prog from './progresso.js';
const $ = id => document.getElementById(id), q = new URLSearchParams(location.search), now = () => performance.now(), mostra = (id, v = true) => { if ($(id).hidden === v) $(id).hidden = !v; }, texto = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
const cfg = { plugin: 'acker-carrinho', prefixo: 'carrinho', titulo: 'Voa Carrinho', cap: 4 };
const rede = () => window.Rede ? Promise.resolve(window.Rede) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = './rede.js'; s.onload = () => ok(window.Rede); s.onerror = no; document.head.append(s); });
if (q.get('sala') !== null) celular(); else tv();

async function tv() {
  mostra('jogo'); const { Cena } = await import('./cena.js'); let cena; try { cena = new Cena($('tela'), q.has('q') ? +q.get('q') : 2); } catch (e) { console.error(e); texto('k-sub', 'Este aparelho não consegue mostrar 3D. Tente em outro navegador.'); return; } if (q.has('q')) { cena.auto = false; cena.esc = [.45, .65, .85, 1][+q.get('q')] || 1; cena.ajusta(); }
  const P = Prog.le(), som = new Som(), nar = new Narrador(som, FALAS), ctl = [new Controle(), new Controle()]; som.musica = P.musica; som.ambiente = P.ambiente !== false; nar.liga = P.voz !== false; som.acorda();
  let alvo = null;
  const feitos = P.voltas ||= {};
  function marca() {
    const ganhou = alvo.total === alvo.meta;
    $('simbolo').setAttribute('d', ({
      estrela: 'M16 3l4 8 9 1-6 7 1 9-8-4-8 4 1-9-6-7 9-1z',
      bicho_ok: 'M4 13h6l12-7v20l-12-7H4z M26 12q4 4 0 8 M8 20l2 6',
      especial:'M4 12h24v5H4z M6 17v11h20V17 M16 28V12C1 11 9 -1 16 12C23 -1 31 11 16 12',
      curva_ok:'M4 26V16q0-6 7-6h15m-7-6 7 6-7 6',
      alta:'M15 28V5M7 13l8-8 8 8M3 18l4 4m20-4-4 4',
      baixo_ok:'M4 27V14a12 12 0 0 1 24 0v13M16 11v13m-6-6 6 6 6-6',
      bolha:'M20 19a8 8 0 1 1-16 0 8 8 0 1 1 16 0M28 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M9 17l2-2',
      turbo:'M18 3 5 19h10l-1 10 13-17H17z'
    })[alvo.tipo]);
    texto('alvo', ganhou ? 'Desafio completo!' : alvo.titulo);
    texto('placar', ganhou ? '✓' : alvo.total + ' / ' + alvo.meta);
    $('missao').classList.toggle('feita',ganhou);
    if (ganhou && !som.mudo) { som.sino(880,.10,.1); som.sino(1320,.09,.26); }
  }
  function opcoes() {
    for (const [id, nome, ativo] of [['b-voz','Voz',nar.liga],['b-amb','Ambiente',som.ambiente],['b-musica','Música',som.musica]]) {
      texto(id, nome + (ativo ? ' sim' : ' não')); $(id).setAttribute('aria-pressed',String(ativo));
    }
  }
  $('b-voz').onclick = () => { P.voz = nar.liga = !nar.liga; if (!nar.liga) nar.cala(); opcoes(); Prog.grava(P); };
  $('b-amb').onclick = () => { P.ambiente = som.ambiente = !som.ambiente; opcoes(); Prog.grava(P); };
  let fase = 'carregando', idx = Math.min(P.ultima, PISTAS.length - 1), vistoCel = -1e9, viaDir = -1e9, pertoAte = 0, sensorLocal = null, temCorpo = false, anel = 0, tFase = 0, teclaT = -1e9, mudando = false, perdido = 0, pausa = false, disseVejo = false, falouVejo = false, conta = -1, ato = 0, semAuto = false, soltou = false, tTit = 0, ligouSom = false, pertoFala = -1e9, ultSeq = 0, dicaAte = 0, erroLoc = ''; const tecla = { x: 0, asas: 0, baixo: 0 };
  if (!Prog.aberta(P, idx)) idx = 0;
  const recebe = (txt, perto, dir) => { const t = now(); vistoCel = t; if (dir) viaDir = t; else if (t - viaDir < 400) return; if (perto) pertoAte = t + 900; String(txt).split('|').slice(0, 2).forEach((p, i) => { const s = p && abreCorpo(p); if (s) { ctl[i].le(s, t); temCorpo = true; } }); };
  const vendo = () => ctl[0].vivo(now(), 900) || P.dois && ctl[1].vivo(now(), 900);

  // ---- telas
  const pinta = () => { texto('b-pilotos', P.dois ? '2 juntos no carrinho' : 'Um de cada vez'); pintaPilotos(); opcoes(); texto('b-tudo', P.tudo ? 'Abrir pistas aos poucos' : 'Abrir todas as pistas'); const b = Prog.aberta(P, idx), d = PISTAS[idx], m = P.melhor[d.id]; texto('t-pista', `${idx + 1}. ${d.nome}${m ? ` · recorde: ${m.p} estrelas` : ''}`); void b;
    if (!$('pistas').children.length) PISTAS.forEach((p, i) => { const e = document.createElement('button'); e.textContent = i + 1; e.onclick = () => escolhe(i); e.onfocus = () => { const ok = Prog.aberta(P, i), r = P.melhor[p.id]; texto('t-pista', ok ? `${i + 1}. ${p.nome}${r ? ` · recorde: ${r.p} estrelas` : ''}` : `${i + 1}. ${p.nome}: termine a pista anterior para abrir`); }; $('pistas').append(e); });
    [...$('pistas').children].forEach((e, i) => { const r = P.melhor[PISTAS[i].id]; e.className = (i === idx ? 'sel ' : '') + (Prog.aberta(P, i) ? '' : 'preso'); e.setAttribute('aria-label', `Pista ${i + 1}, ${PISTAS[i].nome}${Prog.aberta(P, i) ? '' : ', fechada'}`); if (r) e.dataset.m = r.m; }); cena.carro && (cena.carro.dois = P.dois, cena.carro.piloto = P.piloto); };
  // ---- quem pilota: menina ou menino. Escolhe no controle ou inclinando o corpo para o lado da figura
  const nome = (i = P.piloto) => P.nomes[i] || ['Menina', 'Menino'][i], rosto = []; let tInc = 0;
  function pintaPilotos() { for (const g of document.querySelectorAll('.pilotos')) { if (!g.children.length) for (const i of [0, 1]) { const b = document.createElement('button'); b.innerHTML = '<i></i><span></span>'; b.onclick = () => { piloto(i); foca(fase === 'chegada' ? 'b-prox' : 'b-jogar'); }; g.append(b); } g.hidden = P.dois; [...g.children].forEach((b, i) => { b.className = i === P.piloto ? 'sel' : ''; b.setAttribute('aria-pressed', i === P.piloto); if (b.lastChild.textContent !== nome(i)) b.lastChild.textContent = nome(i); if (rosto[i] && b.firstChild.tagName === 'I') { const m = new Image(); m.alt = ''; m.src = rosto[i]; b.firstChild.replaceWith(m); } }); } mostra('b-nomes', !P.dois); }
  function piloto(i) { if (P.piloto !== i) { P.piloto = i; Prog.grava(P); cena.carro.piloto = i; cena.carro.bate(2.5); cena.carro.capacete(3.2); ctl[0].zera(); } nar.cala(); nar.fala('trocou', 5); som.ef('estrela', i ? 5 : 2); tFase = Math.max(tFase, now() - 3000); pintaPilotos(); }
  const cortina = async (fecha, nome = '', sub = 'Montando a pista') => { if (fecha) { texto('k-nome', nome); texto('k-sub', sub); $('cortina').classList.remove('abre'); await new Promise(r => setTimeout(r, 620)); } else $('cortina').classList.add('abre'); };
  const POEIRA = { vale: ['#f0cd74', '#d3a144', '#ffffff'], praia: ['#ffe2a0', '#ff8a3d', '#12b3c4', '#ffffff'], neve: ['#ffffff', '#dfefff', '#bfe0ff'], canion: ['#f0cd74', '#d98a52', '#b47e2b'], cidade: ['#ff4b6b', '#ffd23a', '#37c9ef', '#ffffff'], espaco: ['#7be0ff', '#b46bff', '#ff7ad0', '#ffffff'] };
  const grande = (t, bum) => { const g = $('grande'); g.classList.toggle('bum', !!bum); g.classList.remove('p'); g.textContent = t; void g.offsetWidth; g.classList.add('p'); };
  const miniaturas = {}; import('./figuras.js').then(m => m.figuras(cena, MUNDOS).then(f => Object.assign(miniaturas, f)).then(() => m.retratos(cena)).then(f => { rosto[0] = f[0]; rosto[1] = f[1]; pintaPilotos(); })).catch(e => console.warn(e));
  const figuras = (id, n) => [...$(id).children].forEach((e, i) => { const tem = i < n; if (e.classList.contains('tem') !== tem || tem && !e.firstChild) { e.classList.toggle('tem', tem); e.innerHTML = tem && miniaturas[PISTAS[idx].mundo] ? `<img alt="" src="${miniaturas[PISTAS[idx].mundo]}">` : ''; } });

  async function monta(i, { nome, sub } = {}) { mudando = true; await cortina(true, nome || PISTAS[i].nome, sub); idx = i; P.ultima = i; Prog.grava(P); for (let n = 0; ; n++) { try { await cena.mostra(await cena.carrega(PISTAS[i])); break; } catch (e) { console.error(e); if (n > 3) { texto('k-sub', 'Sem internet. Tentando de novo'); } await new Promise(r => setTimeout(r, 1500 + n * 1500)); } } cena.carro.dois = P.dois; cena.carro.piloto = P.piloto; figuras('h-figuras', 0); texto('n-estrelas', '0'); texto('h-nome', `${i + 1}. ${PISTAS[i].nome}`); pinta(); ultQ = now(); mudando = false; }
  const soltaTeclas = () => { tecla.x = tecla.asas = tecla.baixo = 0; teclaT = -1e9; };
  async function titulo() { if (mudando) return; ato++; soltaTeclas(); tTit = now(); fase = 'titulo'; nar.cala(); cena.carro?.limpa(); nar.fino = som.fino = false; mostra('hud', false); mostra('fim', false); mostra('dica', false); mostra('aviso', false); if (!cena.mundo || cena.jogo.fase !== 'parado' || cena.def !== PISTAS[idx]) await monta(idx, { nome: 'Voa Carrinho' }); cena.modo = 'titulo'; cena.corte = true; mostra('titulo'); anel = 0; disseVejo = falouVejo = false; tFase = tTit = now(); som.toca('titulo'); await cortina(false); foca('b-jogar'); }
  async function escolhe(i) { if (mudando) return; if (!Prog.aberta(P, i)) { som.ef('clique'); aviso('Termine a pista anterior para abrir esta', 2600); return; } som.ef('clique'); if (i !== idx) { await monta(i); cena.modo = 'titulo'; cena.corte = true; cortina(false); } else comeca(); }
  async function comeca(i = idx) { if (mudando) return; const meu = ++ato; semAuto = false; soltaTeclas(); fase = 'preparando'; anel = 0; mostra('titulo', false); mostra('fim', false); nar.cala(); const d = PISTAS[i]; if (i !== idx || cena.jogo.fase !== 'parado') await monta(i); alvo = desafio(cena.jogo, i, feitos[d.id] || 0);
    nar.ritmo.limpa(); marca(); mostra('missao');
    cena.modo = 'corre'; cena.corte = true; cena.carro.limpa(); nar.fino = som.fino = false; boas = 0; for (const i of cena.jogo.itens) if (i.tipo === 'caixa') { if (!P.saco?.length) { P.saco = EFEITOS.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(a => a[1]); if (P.saco[0] === P.ultEf) P.saco.push(P.saco.shift()); } i.q = P.ultEf = P.saco.shift(); } Prog.grava(P); som.toca(d.mundo); await Promise.race([nar.prepara([d.id, 'tres', 'dois', 'um', 'vai']), new Promise(r => setTimeout(r, 3500))]); if (meu !== ato) return; nar.prepara(['batida', 'batida_0', 'batida_1', 'batida_2', 'bicho_' + d.mundo, 'curva_ok', 'carona_' + d.mundo, ...cena.jogo.itens.filter(i => i.tipo === 'caixa').map(i => i.q), 'buzina_dica', 'esquerda', 'direita', 'seq', 'loop', 'loop_ok', 'descida', 'bolhas', 'especial', 'fig_' + d.mundo, ...(d.poderes.includes('voar') ? ['voar', 'asas'] : []), ...(d.poderes.includes('turbo') ? ['turbo'] : []), ...(d.poderes.includes('obst') ? ['obst'] : []), ...(d.poderes.includes('baixo') ? ['baixo', 'baixo_ok', 'baixo_ops'] : [])]); mostra('hud'); await cortina(false); if (meu !== ato) return; fase = 'contagem'; conta = 3; contaT = now() + 9000; ultSeq = 0; perdido = 0; pausa = false; const dur = await Promise.race([nar.fala(d.id, 5), new Promise(r => setTimeout(r, 4000))]); // se o som travar, a corrida começa do mesmo jeito
     if (meu !== ato) return; contaT = now() + (dur ? dur * 1000 + 150 : 900); document.activeElement?.blur(); if (idx === 0 || !P.melhor[d.id]) dica('lado', 'Incline o corpo', 4200); }
  // tecla 0 (ou botão vermelho do controle da TV) mostra a velocidade de verdade deste aparelho
  const med = { n: 0, t: 0 }; let verMed = q.has('fps'); mostra('medidor', verMed);
  let contaT = 0, ultQ = now();
  function dica(tipo, txt, ms) { dicaTipo = tipo; texto('dica-txt', txt); mostra('dica'); dicaAte = now() + ms; } let dicaTipo = 'lado';
  function desenhaDica(t) { const a = Math.sin(t / 260), cab = { x: 100, y: 58 }; let tr, d, e; if (dicaTipo === 'lado') { const k = a * 30; cab.x += k * 1.25; cab.y += Math.abs(k) * .2; tr = `M100 155L${100 + k} 92`; d = `M${100 + k} 98L${142 + k} 122`; e = `M${100 + k} 98L${58 + k} 122`; } else if (dicaTipo === 'esq' || dicaTipo === 'dir') { const k = (dicaTipo === 'esq' ? -1 : 1) * (22 + Math.abs(a) * 20); cab.x += k * 1.25; cab.y += Math.abs(k) * .25; tr = `M100 155L${100 + k} 92`; d = `M${100 + k} 98L${142 + k} 118`; e = `M${100 + k} 98L${58 + k} 118`; } else if (dicaTipo === 'buzina') { const k = a * 12; tr = 'M100 92V155'; d = `M100 100L136 ${74 + k}L140 ${26 + k}`; e = 'M100 100L64 128L60 158'; } else if (dicaTipo === 'voar') { const k = a * 9; tr = 'M100 92V155'; d = `M100 100L138 ${72 + k}L${146 + k} 26`; e = `M100 100L62 ${72 + k}L${54 - k} 26`; } else { const k = 18 + a * 18; cab.y += k; tr = `M100 ${92 + k}V158`; d = `M100 ${102 + k}L138 ${126 + k * .6}`; e = `M100 ${102 + k}L62 ${126 + k * .6}`; } $('b-tronco').setAttribute('d', tr); $('b-bd').setAttribute('d', d); $('b-be').setAttribute('d', e); $('b-cab').setAttribute('cx', cab.x); $('b-cab').setAttribute('cy', cab.y); }
  let avisoAte = 0; function aviso(t, ms = 400) { texto('aviso', t); mostra('aviso'); $('aviso').classList.toggle('alto', fase === 'titulo'); avisoAte = now() + ms; }

  // ---- o que acontece na pista
  let boas = 0; const bichoDe = m => m === 'cidade' ? 'galinha' : CARONA[m];
  const senta = m => { cena.carro.pegaCarona(CARONA[m], 13); som.ef(m === 'vale' ? 'galinha' : 'squish'); nar.fala('carona_' + m, 5, { fila: true }); };
  const V = () => cena.it.pos;
  function evento(e) {
    const j = cena.jogo, d = cena.def;
    if (alvo?.conta(e)) marca();
    if (e.t === 'derrapa') { som.ef('derrapa'); nar.fala('derrapa', 5); dica(e.lado > 0 ? 'esq' : 'dir', 'Vira!', 2200); }
    if (e.t === 'curva_ok') { boas++; if (boas % 3 === 0 && !cena.carro.carona && !j.efeito) senta(d.mundo); else nar.fala('curva_ok', 2); }
    if (e.t === 'bicho' && !e.i.correu) { if (tBuzinaRecente() || ctl.some((c,i) => (!i || P.dois) && c.vivo(now()) && c.buzina)) { buzina(); if (!e.i.correu) for (const ev of j.buzinou()) evento(ev); return; } nar.fala('bicho_' + d.mundo, 5); dica('buzina', 'Buzina!', 3200); } if (e.t === 'bicho_ok') { som.ef(bichoDe(d.mundo) === 'galinha' ? 'galinha' : 'squish'); som.toim(.1, 1.5); nar.fala('bicho_ok', 5); cena.fx.confete(V()(e.i.s, e.i.x, 1.5), 24, .8); } if (e.t === 'bicho_pulo') { som.toim(0, 1.7); nar.fala('bicho_pulo', 4); } if (e.t === 'raspa') { som.ef('raspa'); cena.trem = .6; cena.fx.faisca(cena.carro.g.position.clone().addScaledVector(cena.o.r, e.lado * 1.6), cena.vel3, '#ffb13d', 14); }
    if (e.t === 'batida') { const P0 = cena.carro.g.position.clone().addScaledVector(cena.o.r, e.lado * 1.4), eu = ato, m = d.mundo; mostra('dica', false); som.ef('batida', e.jeito); cena.trem = 1.6; cena.it.estoura(j.s, e.lado); cena.fx.explode(P0, cena.vel3, POEIRA[m], 90); cena.carro.capacete(6.5 + e.jeito); grande(['BUM!', 'PÁ!', 'TÓIM!', 'POF!', 'CATAPLOFT!'][(e.n + idx) % 5], true); nar.fala(Math.random() < .5 ? 'batida' : 'batida_' + e.jeito, 7); setTimeout(() => { if (eu !== ato || cena.carro.carona) return; senta(m); }, 1250); }
    if (e.t === 'recupera') { som.ef('turbo'); if (!cena.carro.carona) nar.fala('recupera', 3); }
    if (e.t === 'caixa') { som.ef('caixa'); cena.fx.confete(V()(e.i.s, 0, 1.6), 60, 1); if (e.q === 'carona') senta(MUNDOS[Math.floor(Math.random() * 6)]); else { cena.carro.efeito(e.q); nar.fala(e.q, 5); } nar.fino = som.fino = e.q === 'esquilo'; } if (e.t === 'efeito_fim') { som.ef('fim_efeito'); cena.carro.efeito(''); nar.fino = som.fino = false; }
    if (e.t === 'estrela') { som.ef(e.i.tipo === 'alta' ? 'alta' : 'estrela', e.seq); cena.fx.faisca(V()(e.i.s, e.i.x, e.i.h + 1.2), cena.vel3, e.i.tipo === 'alta' ? '#6fd3ff' : '#ffc83a'); texto('n-estrelas', String(j.pontos)); const c = $('hud').firstElementChild; c.classList.remove('bate'); void c.offsetWidth; c.classList.add('bate'); if (e.seq >= ultSeq + 12) { ultSeq = e.seq; nar.fala('seq', 2); } }
    if (e.t === 'bolha') { som.ef('bolha'); cena.fx.estouro(V()(e.i.s, e.i.x, e.i.h + 1.3), cena.vel3); if (j.estouros % 5 === 3) nar.fala('bolhas', 2); }
    if (e.t === 'especial') { som.ef('especial'); cena.fx.confete(V()(e.i.s, e.i.x, 1.5), 30, .7); figuras('h-figuras', e.n); nar.fala(e.n === 3 ? 'fig3' : 'fig_' + d.mundo, 4); }
    if (e.t === 'turbo') { som.ef('turbo'); som.ef('pum'); cena.fx.explode(cena.carro.g.position.clone().addScaledVector(cena.o.f, -1.6), cena.vel3, ['#9be86a', '#ffd23a', '#ff8ad0'], 26); cena.trem = .8; nar.fala('turbo', 3); } if (e.t === 'obst') { som.ef('obst'); som.toim(.1, 1.3); cena.trem = 1; cena.carro.bate(4.5); cena.carro.capacete(4.5); cena.fx.explode(V()(e.i.s, e.i.x, .8), cena.vel3, POEIRA[d.mundo], 30); cena.it.arremessa(e.i, Math.sign(e.i.x - j.x) || 1); nar.fala('obst', 3); }
    if (e.t === 'asas') { som.ef('asas'); nar.fala('asas', 2); } if (e.t === 'pouso') { som.ef('pouso'); cena.carro.bate(2.6); cena.fx.poeira(cena.carro.g.position, cena.vel3, { neve: '#ffffff', canion: '#d99a6a', espaco: '#c9c9d8' }[d.mundo] || '#d9c7a4', 9); }
    if (e.t === 'baixo_ok') { som.ef('fitas'); nar.fala('baixo_ok', 3); } if (e.t === 'baixo_ops') { som.ef('fitas'); cena.carro.bate(1.5); nar.fala('baixo_ops', 3); }
    if (e.t === 'aviso') { const k = e.q; if (k === 'loop') nar.fala('loop', 4); else if (k.startsWith('zona_') || k === 'voar' || k === 'baixo') nar.fala(k, 3); else nar.fala(k, k === 'final' ? 3 : k === 'buzina_dica' ? 4 : k === 'esquerda' || k === 'direita' ? 6 : 1); if (k === 'esquerda') dica('esq', 'Vira!', 2600); if (k === 'direita') dica('dir', 'Vira!', 2600); if (k === 'buzina_dica') dica('buzina', 'Um braço: fom, fom!', 3600); if (k === 'voar') dica('voar', 'Braços para cima', 3300); if (k === 'baixo') dica('baixo', 'Abaixa', 2300); }
    if (e.t === 'chegada') { som.ef('chegada'); nar.fala('chegada', 6); cena.fx.confete(V()(cena.pi.L - 33, 0, 6.5), 130, 1.3); mostra('dica', false); }
    if (e.t === 'parou') chegou();
  }
  function chegou() {
    feitos[cena.def.id] = ((feitos[cena.def.id] || 0) + 1) % 840;
    fase = 'chegada'; tFase = now(); anel = 0; soltou = false; const j = cena.jogo, d = cena.def, r = { m: j.medalhas, p: j.pontos, f: j.figuras }, x = Prog.terminou(P, idx, d.id, r, PISTAS.length); Prog.grava(P); cena.modo = 'chegada'; mostra('hud', false); cena.carro.pegaCarona(cena.carro.carona || CARONA[d.mundo], 90); texto('f-nome', (P.nomes[P.piloto] && !P.dois ? nome() + ' · ' : '') + d.nome + (alvo?.total === alvo?.meta ? ' · Desafio completo!' : '') + (j.batidas ? ` · ${j.batidas} ${j.batidas > 1 ? 'batidas' : 'batida'}!` : ' · nenhuma batida!')); if (j.efeito) { j.efeito = null; cena.carro.efeito(''); nar.fino = som.fino = false; } texto('f-titulo', ['', 'Medalha de bronze!', 'Medalha de prata!', 'Medalha de ouro!'][r.m]); $('f-medalha').dataset.m = r.m; figuras('f-figuras', r.f); texto('f-estrelas', String(r.p)); const ult = idx === PISTAS.length - 1; texto('f-prox', ult ? 'Você venceu todas as pistas!' : x.novo ? `Pista nova: ${PISTAS[idx + 1].nome}` : `Próxima: ${PISTAS[idx + 1].nome}`); texto('b-prox', ult ? 'Voltar à primeira' : 'Próxima pista'); mostra('fim'); foca('b-prox');
    (async () => { const eu = tFase; await nar.fala('medalha' + r.m, 6, { fila: true }); if (ult && fase === 'chegada' && eu === tFase) await nar.fala('fim_tudo', 6, { fila: true }); if (fase === 'chegada' && eu === tFase) { cena.fx.confete(cena.carro.g.position.clone().addScaledVector(cena.o.u, 4), 80, 1); if (x.novo) await nar.fala('mundo_novo', 5, { fila: true }); if (temCorpo && fase === 'chegada' && eu === tFase) await nar.fala(!P.dois && Math.random() < .5 ? 'troca' : 'proxima', 5, { fila: true }); } })();
  }
  let ultBuz = -Infinity, nBuz = 0;
  const ouvidos = [0,0]; const tBuzinaRecente = () => now()-ultBuz < 520;
  let sinalId = 0, fimFom;
  function testaSom() {
    const id = ++sinalId;
    let mediu = false;
    const informa = (msg, falha=false) => {
      if (sinalId !== id) return;
      texto('sinal',msg); $('sinal').classList.toggle('atencao',falha); mostra('sinal');
    };
    informa('FOM FOM!');
    setTimeout(() => {
      if (!mediu) informa(som.mudo ? 'Aperte OK na TV para liberar o som' : 'Teste novamente',true);
    }, 1300);
    setTimeout(() => { if (sinalId === id) mostra('sinal',false); }, 5200);
    return ok => {
      mediu=true;
      informa(ok === true ? '✓ Sinal da buzina detectado' : ok === false ? 'Sem sinal. Tente de novo.' : 'Ouviu os dois toques?',ok === false);
    };
  }
  $('b-teste').onclick = () => { som.acorda(); tFase = now(); buzina(); };
  function buzina() { const t = now(); if (t - ultBuz < (fase === 'titulo' ? 750 : 520) || mudando || !['titulo','corre','chegada'].includes(fase)) return; ultBuz = t; som.ef('buzina', nBuz++, fase === 'titulo' ? testaSom() : undefined); if (dicaTipo === 'buzina') mostra('dica', false); if (fase === 'corre') for (const e of cena.jogo.buzinou()) evento(e); cena.buz = .9; if (fase === 'corre') {
      mostra('fom'); clearTimeout(fimFom);
      fimFom = setTimeout(() => mostra('fom',false), 690);
    } else if (fase === 'chegada') aviso('FOM FOM!',650); if (cena.carro.carona === 'galinha') setTimeout(() => som.ef('galinha'), 350);  cena.carro.bate(2.2); cena.carro.capacete(2.8); const g = cena.carro.g.position; cena.fx.explode(g.clone().addScaledVector(cena.o.f, 1.9).addScaledVector(cena.o.u, 1), cena.vel3, ['#ffd23a', '#ff8ad0', '#37c9ef'], 9); }
  const prox = () => comeca((idx + 1) % PISTAS.length);

  // ---- botões, controle remoto e teclado
  const foca = id => { const b = $(id); setTimeout(() => b.offsetParent && b.focus({ preventScroll: true }), 30); };
  $('b-jogar').onclick = () => { som.acorda(); som.ef('clique'); comeca(); }; $('b-prox').onclick = prox; $('b-denovo').onclick = () => comeca(idx); $('b-inicio').onclick = () => titulo();
  $('b-pilotos').onclick = () => { P.dois = !P.dois; Prog.grava(P); ctl.forEach(c => c.zera()); pinta(); if (sensorLocal) sensorLocal.dois = P.dois; sala?.reenviarTudo?.(); avisaCel(); if (P.dois) nar.fala('dupla', 4); }; $('b-nomes').onclick = () => { som.ef('clique'); const v = $('nomes').hidden; mostra('nomes', v); if (v) { for (const i of [0, 1]) $('n-' + i).value = P.nomes[i]; foca('n-0'); } }; $('nomes').onsubmit = e => { e.preventDefault(); P.nomes = [0, 1].map(i => $('n-' + i).value.trim().slice(0, 12)); Prog.grava(P); mostra('nomes', false); pintaPilotos(); foca('b-jogar'); }; $('b-musica').onclick = () => { P.musica = som.musica = !P.musica; Prog.grava(P); pinta(); }; $('b-tudo').onclick = () => { P.tudo = !P.tudo; Prog.grava(P); pinta(); };
  const ehTV = /Web0S|WebOS|SmartTV|SMART-TV|Tizen/i.test(navigator.userAgent); mostra('b-camera', !ehTV && !!navigator.mediaDevices?.getUserMedia);
  $('b-camera').onclick = () => { som.ef('clique'); if (sensorLocal) { sensorLocal.para(); sensorLocal = null; temCorpo = false; mostra('v-local', false); texto('b-camera', 'Câmera daqui'); return; } texto('b-camera', 'Desligar a câmera'); mostra('v-local'); erroLoc = ''; sensorLocal = new Sensor($('v-local'), null, { leve: true, manda: (t, p) => recebe(t, p, true), estado: (e, m) => { estLoc = e; erroLoc = e === 'erro' ? m : ''; if (e === 'erro') { sensorLocal = null; mostra('v-local', false); texto('b-camera', 'Ligar câmera de novo'); } } }); sensorLocal.dois = P.dois; sensorLocal.liga(); }; let estLoc = '';
  for (const g of ['pointerup', 'click', 'keyup', 'touchend']) document.addEventListener(g, () => som.acorda(), true); document.addEventListener('pointerdown', () => { som.acorda(); if (fase === 'titulo') tFase = now(); }, true); addEventListener('blur', soltaTeclas);
  const volta = () => { if (mudando) return; if (fase === 'titulo') { if (now() - tTit > 1500) location.href = '../'; } else { semAuto = true; titulo(); } };
  document.addEventListener('keydown', e => { const k = e.key, mudo = som.mudo; som.acorda(); if (e.target?.tagName === 'INPUT') { tFase = now() + 20000; if (k === 'ArrowDown' || k === 'ArrowUp' || e.keyCode === 461 || k === 'Escape') { e.preventDefault(); foca(k === 'ArrowUp' ? 'b-jogar' : e.target.id === 'n-0' ? 'n-1' : 'b-jogar'); } return; } if (k === '0' || e.keyCode === 403) { if (!e.repeat) { verMed = !verMed; med.n = 0; med.t = now(); texto('medidor', 'Medindo'); mostra('medidor', verMed); } return; } if (k === 'Escape' || k === 'Backspace' || k === 'GoBack' || e.keyCode === 461) { e.preventDefault(); if (!e.repeat) volta(); return; } if (fase === 'titulo' || fase === 'chegada') tFase = Math.max(tFase, now() - 2400);
    if (mudo && !ligouSom && fase === 'titulo' && k === 'Enter' && e.target !== $('b-teste')) { ligouSom = true; e.preventDefault(); mostra('aviso', false); setTimeout(() => { nar.prepara(['vejo', 'levanta', 'escolhe', 'trocou']); if (fase === 'titulo') nar.fala('oi', 3); }, 250); return; } const correndo = fase === 'corre' || fase === 'contagem'; if (correndo && (k === 'Enter' || e.keyCode === 13 || k === 'b' || k === 'B' || e.keyCode === 404)) { e.preventDefault(); if (!e.repeat) buzina(); return; } if (correndo && (k.startsWith('Arrow') || k === ' ')) { e.preventDefault(); teclaT = now(); if (k === 'ArrowLeft') tecla.x = -1; if (k === 'ArrowRight') tecla.x = 1; if (k === 'ArrowUp' || k === ' ') tecla.asas = 1; if (k === 'ArrowDown') tecla.baixo = 1; return; }
    if (k.startsWith('Arrow')) { const bs = [...document.querySelectorAll('#titulo button,#fim button')].filter(b => b.offsetParent), a = document.activeElement, i = bs.indexOf(a); e.preventDefault(); if (i < 0) { bs[0]?.focus(); return; } const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let m = null, md = 1e9; for (const b of bs) { if (b === a) continue; const s = b.getBoundingClientRect(), dx = s.left + s.width / 2 - cx, dy = s.top + s.height / 2 - cy, [f, l] = k === 'ArrowLeft' ? [-dx, dy] : k === 'ArrowRight' ? [dx, dy] : k === 'ArrowUp' ? [-dy, dx] : [dy, dx]; if (f < 6) continue; const n = f + Math.abs(l) * (k === 'ArrowLeft' || k === 'ArrowRight' ? 6 : .6); if (n < md) { md = n; m = b; } } m?.focus({ preventScroll: true }); } });
  // OK do Magic Remote também pode chegar como clique no canvas.
  document.addEventListener('click', e => {
    if (fase === 'corre' && !e.target.closest('button,input')) buzina();
  });
  document.addEventListener('keyup', e => { if (e.key === 'ArrowLeft' && tecla.x < 0 || e.key === 'ArrowRight' && tecla.x > 0) tecla.x = 0; if (e.key === 'ArrowUp' || e.key === ' ') tecla.asas = 0; if (e.key === 'ArrowDown') tecla.baixo = 0; if (e.key.startsWith('Arrow') || e.key === ' ') teclaT = now(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { som.c?.suspend(); nar.cala(); } else { ultQ = now(); if (som.c) som.c.resume().catch(() => {}); } });

  // ---- sala para o celular
  let sala = null, peer = null, direto = null; const avisaCel = () => sala?.pessoas?.forEach(p => sala.tela(p.pid, { dois: P.dois, preso: correndo(), rtc: rtcs[p.pid] })), correndo = () => fase === 'corre' || fase === 'contagem', rtcs = {};
  (async () => { for (let n = 0; n < 6; n++) { try { const R = await rede(); sala = R.criarSala(cfg); direto = Direto.tv(d => { const [p, t] = [d[0] === '1', d.slice(1)]; recebe(t, p, true); }); const meu = pid => { if (peer === pid) return true; if (peer && now() - vistoCel < 4800) return false; peer = pid; return true; }; sala.aoMudar(() => { if (sala.qr && $('codigo').textContent !== sala.codigo) { $('qr').innerHTML = sala.qr; texto('codigo', sala.codigo); } avisaCel(); }); sala.ouvir('corpo/*', (v, k) => { const pid = k.split('/')[1]; if (typeof v === 'string' && meu(pid)) recebe(v.slice(1), v[0] === '1', false); }); sala.aoAcao((pid, d) => { if (!d || !meu(pid)) return; vistoCel = now(); if (d.a === 'buz') { if (fase === 'titulo') tFase = now(); buzina(); return; } if (d.a === 'rtc') direto.oferta(d.sdp, sdp => { rtcs[pid] = sdp; sala.tela(pid, { dois: P.dois, preso: correndo(), rtc: sdp }); }); }); await sala.iniciar(); if (!sala.erro) return; } catch (e) { console.warn('sala', e); } texto('codigo', 'sem internet'); await new Promise(r => setTimeout(r, 4000)); } })();

  // ---- laço do jogo
  function comando(t) { if (t - teclaT > 1800) tecla.x = tecla.asas = tecla.baixo = 0; const k = t - teclaT < (temCorpo ? 2200 : 4000) || tecla.x || tecla.asas || tecla.baixo; if (k) return { ...tecla, x: tecla.x * .8, vivo: true, tecla: true }; const c = junta(P.dois ? ctl : [ctl[0]], t); return c || { x: 0, asas: 0, baixo: 0, vivo: !temCorpo }; }
  const poses = c => c.tecla || !temCorpo ? (() => { const p = { x: c.x, baixo: c.baixo, maos: c.asas ? [{ x: -.7, y: -1.35 }, { x: .7, y: -1.35 }] : [{ x: -.3, y: 1.1 }, { x: .3, y: 1.1 }] }; return [p, p]; })() : [ctl[0].pose, P.dois && ctl[1].visto > 0 ? ctl[1].pose : ctl[0].pose];
  let estavaC = false; function quadro(ti) {
    requestAnimationFrame(quadro); if (document.hidden || mudando || !cena.mundo) return; const t = now(), ms = t - ultQ; if (cena.leve && cena.meta === 30 && ms < 25) return; ultQ = t; const dt = Math.min(.12, ms / 1000), c = comando(t), ve = (ctl.forEach(q => { q.aprende = fase !== 'corre' && !q.asas && (fase !== 'contagem' || q.podeAprender()); }), vendo()), cel = t - vistoCel < 4500 || !!sensorLocal; let dj = dt;
    if (t > avisoAte) mostra('aviso', false); if (correndo() !== estavaC) { estavaC = correndo(); avisaCel(); if (sensorLocal) sensorLocal.preso = estavaC; }
    if (temCorpo && !sensorLocal && t - vistoCel > 6500) { temCorpo = false; pausa = false; perdido = 0; aviso('O celular desligou. Dá para usar o controle.', 6000); } if (t < pertoAte) { aviso('Um passinho para trás!'); if (t - pertoFala > 9000 && fase !== 'contagem') { pertoFala = t; nar.fala('perto', 4); } } if (fase === 'titulo' || fase === 'chegada') {
      if (fase === 'titulo') { mostra('c-qr', !cel); mostra('c-ok', cel); texto('ok-t', ve ? 'Estou vendo você!' : sensorLocal ? 'Câmera ligada' : 'Celular conectado!'); texto('ok-p', erroLoc || (ve ? 'Levante os braços para começar.' : sensorLocal && estLoc !== 'pronta' ? 'Preparando a câmera. Na primeira vez demora um pouco.' : 'Apareça na câmera, da cintura para cima.')); if (ve && !disseVejo) { disseVejo = true; tFase = t; } if (ve && !falouVejo && !som.mudo) { falouVejo = true; nar.fala('vejo', 4, { fila: true }).then(() => fase === 'titulo' && nar.fala(P.dois ? 'levanta' : 'escolhe', 4, { fila: true })); } if (!ve) tFase = t; }
      const espera = fase === 'titulo' ? 11000 : 17000, pode = temCorpo && ve && t - tFase > (fase === 'titulo' ? 900 : 3200); if (fase === 'titulo' || ve && !c.asas) soltou = true; mostra('f-gesto', temCorpo); anel = pode && soltou && c.asas && !c.tecla ? Math.min(1, anel + dt / .75) : Math.max(0, anel - dt * 2); const auto = pode && !semAuto && t - tFase > espera; $('anel').style.strokeDashoffset = $('anel2').style.strokeDashoffset = 327 * (1 - anel); if (!P.dois && temCorpo && ve && !c.asas && Math.abs(ctl[0].x) > .7 && (ctl[0].x < 0 ? 0 : 1) !== P.piloto) { if ((tInc += dt) > .4) { tInc = 0; piloto(ctl[0].x < 0 ? 0 : 1); } } else tInc = 0; if (anel >= 1 || auto) { anel = 0; fase === 'titulo' ? comeca() : prox(); }
    }
    if (fase === 'contagem') { if (t > contaT) { if (conta > 0) { grande(String(conta)); nar.cala(); nar.fala(['', 'um', 'dois', 'tres'][conta], 7); som.ef('bip'); conta--; contaT = t + 1060; } else { grande('Já!'); som.ef('vai'); nar.cala(); nar.fala('vai', 7); cena.jogo.larga(); cena.trem = .5; fase = 'corre'; } } for (const e of cena.jogo.passo(dt, c)) evento(e); }
    else if (fase === 'corre') {
      if (temCorpo && !c.vivo && cena.jogo.fase === 'indo') { perdido += dt; if (perdido > .9) aviso('Cadê você? Volta para a câmera!'); if (perdido > 1.6 && !pausa) { pausa = true; nar.fala('perdi', 5); } if (perdido > 4) dj = 0; else if (perdido > 1.6) dj = dt * .45; } else if (perdido) { perdido = 0; if (pausa) { pausa = false; mostra('aviso', false); nar.fala('voltou', 4); } }
      if (dj) for (let r = dj; r > 1e-4; r -= 1 / 60) for (const e of cena.jogo.passo(Math.min(r, 1 / 60), c)) evento(e); const j = cena.jogo; if (!mudando) { const p = j.progresso; $('h-barra').style.transform = `scaleX(${p})`; $('h-carro').style.left = `calc(${p * 100}% - 2rem)`; if (j.turbo > 0 && Math.random() < .5) cena.fx.poeira(cena.carro.g.position, cena.vel3, '#ffb13d', 1, 150); if (j.pontos < 3 && j.t > 14 && !j.animou) { j.animou = 1; nar.fala('anima', 4); dica('lado', 'Incline o corpo', 3500); } }
    }
    // Lê cada gesto uma vez mesmo se a TV perder um quadro. Um piloto não bloqueia o outro.
    for (let i=0; i<2; i++) {
      const a = ctl[i];
      if (a.pulsos !== ouvidos[i]) {
        ouvidos[i] = a.pulsos;
        if (a.pulsos && a.vivo(t) && (!i || P.dois)) buzina();
      }
    } if (cena.jogo.efeito?.q === 'arco' && fase === 'corre') { const g = cena.carro.g.position, o = cena.o; for (let i = 0; i < 4; i++) { const k = Math.floor(Math.random() * 6); cena.fx.solta(g.x - o.f.x * 1.7 + o.r.x * (k - 2.5) * .42, g.y + .5 + o.u.y * .2, g.z - o.f.z * 1.7 + o.r.z * (k - 2.5) * .42, 0, .2, 0, 620, ['#ff4b5b', '#ff9a2b', '#ffe03a', '#58dd6a', '#38b6ff', '#a566ff'][k], .95, 2); } }
    if (mudando) return; if (t > dicaAte) mostra('dica', false); else desenhaDica(t); $('vento').style.opacity = cena.jogo.turbo > 0 ? .8 : 0;
    const mol = cena.molhado; cena.quadro(dt, { poses: poses(c), asas: c.asas, asasLivre: (fase === 'titulo' || fase === 'chegada') && c.asas }); if (cena.molhado !== mol && fase === 'corre') som.ef('mergulho'); const j = cena.jogo; som.move(dt, { vel: fase === 'corre' && dj ? j.v : 0, falando: nar.falando, agua: !!cena.molhado, turbo: j.turbo > 0, corre: fase === 'corre', dentro: cena.dentro, torcida: fase === 'chegada' ? .5 : j.s > cena.pi.L - 120 ? .9 : 0 }); cena.mede(ms); if (verMed) { med.n++; if (t - med.t > 900) { const i = cena.r.info.render; texto('medidor', `${Math.round(med.n * 1000 / (t - med.t))} quadros por segundo · nitidez ${Math.round(cena.r.domElement.height / 10.8)}% · modo ${cena.leve ? 'leve' : 'cheio'}${cena.meta === 30 && cena.leve ? ' 30' : ''} · ${i.calls} peças · som ${som.mudo ? 'parado' : 'ligado'}`); med.n = 0; med.t = t; } }
  }
  window.__jogo = { get fase() { return fase; }, get cena() { return cena; }, ctl, P, nar, som, get sala() { return sala; }, get direta() { return now() - viaDir < 500; }, comeca, titulo, pula: s => { cena.jogo.s = s; cena.corte = true; } };
  await document.fonts?.load('800 20px "Baloo 2"').catch(() => {}); await titulo(); pinta(); requestAnimationFrame(quadro);
  const ligaSom = () => { som.vigia(); mostra('semsom', som.mudo); }; setInterval(ligaSom, 1000); setTimeout(ligaSom, 2500);
}

async function celular() {
  mostra('celular'); document.documentElement.style.fontSize = '16px'; const R = await rede().catch(() => null), info = (m, ok) => { texto('m-info', m); $('m-info').classList.toggle('ok', !!ok); }; if (!R) { info('Sem internet. Confira e abra de novo.'); return; }
  // Opção de emparelhamento para conferir o som antes de liberar a câmera.
  let manual = q.get('controle') === '1';
  const C = R.entrar(cfg), direto = Direto.celular(sdp => C.acao({ a: 'rtc', sdp })); let est = '', msg = '', jaDir = false, env = 0, cod = q.get('sala') || '', tent = 0;
  const S = new Sensor($('m-video'), $('m-pontos'), { estado: (e, m) => { est = e; msg = m || ''; tela(); }, manda: (txt, perto) => { const t = now(), d = (perto ? '1' : '0') + txt; if (!direto.manda(d) && t - env >= 45 && C.conectado) { env = t; C.publicar('corpo/' + C.pid, d); } } });
  const tela = () => {
    const pronta = C.conectado && !!C.sessao && C.tvPresente !== false;
    mostra('m-manual',manual); mostra('m-video',!manual); mostra('m-pontos',!manual);
    mostra('m-virar',!manual); mostra('m-buz',pronta); mostra('m-form', !C.conectado && !C.ocupado && (!cod || !!C.erro)); mostra('m-ligar', manual || est === 'erro'); texto('m-rede', C.conectado ? direto.aberto ? 'Ligado direto na TV' : 'Ligado na TV pela internet' : C.ocupado ? 'Conectando' : 'Sem TV'); if (C.conectado && !pronta) info('Aguardando a TV'); else if (est === 'erro') info(msg); else if (!C.conectado) info(C.erro && !C.ocupado ? C.erro : 'Conectando com a TV'); else if (manual) info('Teste a buzina ou ligue a câmera.',true); else if (est !== 'pronta') info(est === 'preparando' ? 'Preparando. Na primeira vez demora um pouco.' : 'Abrindo a câmera'); else info(S.perto ? 'Muito perto! Um passinho para trás.' : S.vendo ? 'Estou vendo! Agora olhe para a TV.' : 'Apareça na câmera, da cintura para cima.', S.vendo && !S.perto); };
  const entra = async () => { if (C.ocupado || C.conectado) return; tent = now(); await C.conectar(cod, 'Câmera', true); tela(); if (C.conectado && !manual && !jaDir) { jaDir = true; direto.tenta(); } };
  $('m-buz').onclick = () => { if (C.conectado && C.sessao) C.acao({ a:'buz' }); };
  C.aoMudar(tela); C.aoTela(d => { if (d?.rtc) direto.resposta(d.rtc); if (typeof d?.dois === 'boolean') S.dois = d.dois; S.preso = !!d?.preso; }); $('m-codigo').value = cod; $('m-form').onsubmit = e => { e.preventDefault(); cod = $('m-codigo').value.trim().toUpperCase(); C.erro = ''; entra(); }; $('m-ligar').onclick = () => {
    manual = false;
    if (C.conectado && !jaDir) { jaDir=true; direto.tenta(); }
    S.liga(); tela();
  }; $('m-virar').onclick = () => { S.lado = S.lado === 'user' ? 'environment' : 'user'; $('m-quadro').classList.toggle('tras', S.lado !== 'user'); S.liga(); };
  $('m-quadro').onclick = e => { const v = S.v, r = v.getBoundingClientRect(), k = Math.min(r.width / (v.videoWidth || 1), r.height / (v.videoHeight || 1)), x = (e.clientX - r.left - r.width / 2) / ((v.videoWidth || 1) * k); S.toque = { x: .5 + (S.lado === 'user' ? -x : x), y: .5 + (e.clientY - r.top - r.height / 2) / ((v.videoHeight || 1) * k) }; };
  document.addEventListener('visibilitychange', () => { if (document.hidden) S.para(); else if (!manual && est !== 'erro') S.liga(); }); addEventListener('pagehide', () => S.para()); setInterval(() => { if (!C.conectado && !C.ocupado && cod.length === 4 && document.activeElement !== $('m-codigo') && now() - tent > 4000) entra(); if (C.conectado) C.acao({ a: 'vivo' }); tela(); }, 2500);
  window.__cel = { S, C, direto }; if (!manual) S.liga(); if (cod) entra(); else tela();
}
