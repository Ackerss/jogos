import '@fontsource/baloo-2/latin-600.css'; import '@fontsource/baloo-2/latin-800.css'; import './estilo.css';
import FALAS from './falas.json';
import { Jogo } from './jogo.js'; import { Movimento } from './movimento.js'; import { abreCorpo } from './corpo.js'; import { BICHOS, deCorpo } from './bicho.js';
import { Cena, coreografia, CHAO } from './cena.js'; import { Sensor } from './camera.js'; import { Direto } from './rtc.js'; import { Som, Narrador } from './som.js';
const $ = id => document.getElementById(id), q = new URLSearchParams(location.search), now = () => performance.now(), mostra = (id, v = true) => { if ($(id).hidden === v) $(id).hidden = !v; }, texto = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; }, R = Math.random, espera = ms => new Promise(r => setTimeout(r, ms));
const cfg = { plugin: 'acker-estatua', prefixo: 'estatua', titulo: 'Estátua dos Bichos', cap: 4 };
const rede = () => window.Rede ? Promise.resolve(window.Rede) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = './rede.js'; s.onload = () => ok(window.Rede); s.onerror = no; document.head.append(s); });
if (q.get('sala') !== null) celular(); else tv();

async function tv() {
  mostra('jogo'); for (const n of ['dia', 'noite']) $(n).style.backgroundImage = `url(${new URL(`arte/fundo_${n}.webp`, document.baseURI).href})`;
  const P = { bichos: ['leao', 'sapo'], quantos: 0, musica: true, jogos: 0 }; try { Object.assign(P, JSON.parse(localStorage.getItem('estatua-bichos') || '{}')); } catch { /* */ } if (!P.bichos.every(b => BICHOS.includes(b)) || P.bichos.length !== 2) P.bichos = ['leao', 'sapo'];
  const grava = () => { try { localStorage.setItem('estatua-bichos', JSON.stringify(P)); } catch { /* */ } };
  const ehTV = /Web0S|WebOS|SmartTV|SMART-TV|Tizen/i.test(navigator.userAgent), TAM = [480, 600, 720, 900, 1080]; let tam = q.has('q') ? +q.get('q') : ehTV ? 2 : Math.min(4, TAM.findIndex(v => v >= Math.min(1080, innerHeight * (devicePixelRatio || 1))));
  const cena = new Cena($('tela')), som = new Som(), nar = new Narrador(som, FALAS), mov = [new Movimento(), new Movimento()]; cena.gs = []; som.musica = P.musica; cena.alt = TAM[tam];
  let fase = 'carregando', jogo = null, slots = [0, 1], viaDir = -1e9, vistoCel = -1e9, pertoAte = 0, pertoFala = -1e9, sensorLocal = null, temCorpo = false, estLoc = '', erroLoc = '', anel = 0, tFase = 0, ato = 0, disseVejo = 0, falouVejo = false, semAuto = false, soltou = true, trocou = 0, ligouSom = false, perdido = 0, pausa = false, conta = 0, contaDesde = 0, estilo = 'livre', avisoAte = 0, tremeu = [0, 0], tic = 0, fez = {}, grilo = 0, notaT = [0, 0], musIni = Math.floor(R() * 3), novoDesde = 0;
  const vivo = i => mov[i].vivo(now(), 900), firme = i => vivo(i) && now() - mov[i].desde > 900, camera = () => temCorpo;
  const recebe = (txt, perto, dir) => { const t = now(); vistoCel = t; if (dir) viaDir = t; else if (t - viaDir < 400) return; if (perto) pertoAte = t + 900; String(txt).split('|').slice(0, 2).forEach((p, i) => { const s = p && abreCorpo(p); if (s) { mov[i].le(s, t); temCorpo = true; } }); };

  // ---- telas
  const aviso = (t, ms = 400) => { texto('aviso', t); mostra('aviso'); $('aviso').classList.toggle('alto', fase === 'titulo'); avisoAte = now() + ms; };
  const grande = t => { const g = $('grande'); g.classList.remove('p'); g.textContent = t; void g.offsetWidth; g.classList.add('p'); };
  const foca = id => setTimeout(() => $(id).offsetParent && $(id).focus({ preventScroll: true }), 30);
  const pinta = () => { texto('b-musica', P.musica ? 'Música ligada' : 'Música desligada'); texto('b-quantos', ['Quantos: automático', 'Só 1 criança', '2 crianças'][P.quantos]); };
  const classe = (n, v) => $('jogo').classList.toggle(n, v);
  const ICONE = { e: '<svg viewBox="0 0 32 32"><use href="#i-estrela"/></svg>', g: '<svg viewBox="0 0 32 32"><use href="#i-gota"/></svg>' };
  const hud = () => { [0, 1].forEach(i => { mostra('f' + i, i < jogo.n); $('f' + i).innerHTML = jogo.rodadas.map(() => '<i></i>').join(''); (jogo.p[i]?.hist || []).forEach((h, k) => marca(i, k, h)); }); };
  const marca = (i, k, h) => { const e = $('f' + i).children[k]; if (e && e.className !== h) { e.className = h; e.innerHTML = ICONE[h] || ''; } };
  let dicaAte = 0, dicaTipo = ''; const DICA = { livre: 'Dança!', bracos: 'Braços para cima!', rebola: 'Rebola!', pula: 'Abaixa e sobe!', voa: 'Voa, passarinho!', maluca: 'Dança maluca!' }; const dica = (tipo, ms) => { dicaTipo = tipo; texto('dica-txt', DICA[tipo]); mostra('dica'); dicaAte = now() + ms; };
  const desenhaDica = () => { const p = coreografia(dicaTipo, som.batida, 0), k = 46, cx = 100 + p.x * 40, cy = 62 + p.drop * 46 - p.sobe * 20, n = [cx, cy + 40], S = l => [n[0] + l * 4, n[1] + 2]; $('b-cab').setAttribute('cx', cx + p.tilt * 30); $('b-cab').setAttribute('cy', cy); $('b-tronco').setAttribute('d', `M${n} L100 165`); [['b-be', 0, -1], ['b-bd', 1, 1]].forEach(([id, i, l]) => { const m = p.maos[i], s = S(l); $(id).setAttribute('d', `M${s}L${s[0] + m.ex * k + l * 8} ${s[1] + m.ey * k}L${s[0] + m.x * k + l * 8} ${s[1] + m.y * k}`); }); };

  // ---- quantas crianças
  const quantas = () => P.quantos || (camera() ? Math.max(1, [0, 1].filter(firme).length) : 2);
  function arruma(n) { slots = n > 1 ? [0, 1] : [firme(0) || !firme(1) ? 0 : 1]; const nomes = n > 1 ? P.bichos : [P.bichos[slots[0]]]; cena.elenco(nomes); }
  const avisaCel = () => sala?.pessoas?.forEach(p => sala.tela(p.pid, { dois: P.quantos !== 1, rtc: rtcs[p.pid] }));
  function troca(pos) { const i = slots[pos] ?? 0, livre = BICHOS.filter(b => !P.bichos.includes(b)), ord = [...BICHOS, ...BICHOS], a = BICHOS.indexOf(P.bichos[i]); P.bichos[i] = ord.slice(a + 1).find(b => livre.includes(b)); grava(); arruma(cena.bichos.length); som.ef('troca'); cena.bichos[pos] && (cena.bichos[pos].cara = 'rindo'); nar.fala(P.bichos[i], 5); }

  async function titulo() {
    ato++; fase = 'titulo'; cena.pertoAlvo = .74; jogo = null; nar.cala(); ['hud', 'fim', 'dica', 'aviso'].forEach(i => mostra(i, false)); classe('parou', false); classe('noite', false); cena.tr.modo = 'dj'; cena.gs = []; cena.fila = []; cena.bichos.forEach(b => { b.pedraAlvo = 0; b.tampa = null; b.cara = 'feliz'; }); mov.forEach(m => m.solta()); arruma(quantas()); mostra('titulo'); anel = 0; falouVejo = false; disseVejo = 0; soltou = false; tFase = now(); som.toca('forro', .8); pinta(); foca('b-jogar');
  }
  async function comeca() {
    if (fase === 'intro') return; const meu = ++ato; fase = 'intro'; cena.pertoAlvo = 1; semAuto = false; mostra('titulo', false); mostra('fim', false); classe('noite', false); nar.cala(); arruma(quantas()); jogo = new Jogo(slots.length); jogo.p.forEach(p => { p.hist = []; }); musIni = (musIni + 1) % 3; mov.forEach(m => { m.solta(); m.jeito = 1; }); cena.ele.cara = 'feliz'; cena.bichos.forEach(b => { b.tampa = null; b.cara = 'rindo'; }); hud(); mostra('hud'); document.activeElement?.blur(); P.jogos++; grava(); som.freia();
    nar.prepara(Object.keys(FALAS)); cena.tr.modo = 'ameaca'; let d = 0; if (P.jogos <= 3 || !camera()) d = await nar.fala('regra', 8); if (meu !== ato) return; await espera(d ? d * 1000 : 900); if (meu !== ato) return; if (!camera()) { d = await nar.fala('juiz', 8); aviso('Mexeu? Aperte ◀ ou ▶ para molhar', 7000); await espera(d * 1000); if (meu !== ato) return; } fase = 'jogo'; perdido = 0; pausa = false; jogo.comeca().forEach(evento);
  }

  // ---- o que acontece no baile
  const LIQ = { agua: 'agua', gosma: 'gosma', espuma: 'espuma', pato: 'pato' };
  cena.aoCair = (k, tipo) => { som.ef(tipo); cena.ultLiq ||= []; cena.ultLiq[k] = LIQ[tipo]; if (k < 0) { som.ef('tromba'); return; } nar.fala(tipo, 6); };
  function evento(e) {
    const t = now(), r = jogo.r, i = jogo.i;
    if (e.t === 'danca') {
      estilo = r.d[0]; fez = {}; classe('parou', false); classe('noite', i >= 3); cena.tr.modo = 'dj'; cena.gs = []; som.toca(['baile', 'forro', 'disco'][(i + musIni) % 3]); cena.bichos.forEach(b => { b.pedraAlvo = 0; b.cara = 'feliz'; b.olha = { x: 0, y: 0 }; }); mov.forEach(m => m.solta()); nar.fala(estilo, 5, { fila: true }); dica(estilo, 5200);
    }
    if (e.t === 'para') { mostra('dica', false); som.freia(); nar.cala(); nar.fala('estatua', 9); grande('ESTÁTUA!'); classe('parou', true); cena.tr.modo = 'ameaca'; cena.bichos.forEach(b => { b.cara = 'susto'; b.tampa = null; }); tremeu = [0, 0]; }
    if (e.t === 'estatua') { som.ef('estatua'); slots.forEach(s => mov[s].prende()); cena.bichos.forEach((b, k) => { b.cara = 'segura'; b.pedraAlvo = 1; b.pulso = 1; cena.poeira(b.px, CHAO - 260, 8); }); tic = 0; fez = {}; }
    if (e.t === 'banho') { cena.banho(e.k, e.tipo); som.ef('ergue'); jogo.p[e.k].hist[i] = 'g'; cena.bichos[e.k].cara = 'susto'; const eu = ato; setTimeout(() => eu === ato && marca(e.k, i, 'g'), 700); }
    if (e.t === 'resultado') {
      classe('parou', false); const eu = ato, ult = jogo; slots.forEach((s, k) => { if (!mov[s].vivo(t, 3000) && camera()) return; mov[s].ajusta(ult.p[k].molhado); mov[s].solta(); });
      e.salvos.forEach((s, k) => { if (!s) return; jogo.p[k].hist[i] = 'e'; marca(k, i, 'e'); const b = cena.bichos[k]; b.pedraAlvo = 0; b.cara = 'rindo'; b.pulso = 1; cena.poeira(b.px, CHAO - 420, 30); som.ef('estrela', k); });
      const n = e.salvos.filter(Boolean).length, mol = jogo.p.filter(p => p.molhado).length; setTimeout(() => { if (eu !== ato) return; nar.fala(n === 2 ? 'salvo2' : n && mol ? 'um_so' : n ? 'salvo1' : mol > 1 ? 'dois_molhados' : '', 5, { fila: true }); if (!cena.fila.length) cena.tr.modo = 'solto'; }, mol ? 1500 : 250);
    }
    if (e.t === 'fim') acabou();
  }
  async function acabou() {
    const meu = ++ato; fase = 'fim'; tFase = now(); anel = 0; soltou = false; classe('noite', true); mostra('hud', false); mostra('dica', false); cena.tr.modo = 'dj'; som.toca('baile'); som.ef('fanfarra'); som.ef('palmas'); cena.confete(90); const T = jogo.titulos(), NOME = { pedra: 'Estátua de Pedra', campeao: 'Campeão do Congela', banho: 'Rei do Banho', danca: 'Pé de Valsa' };
    [0, 1].forEach(i => { const p = jogo.p[i]; $('p' + i).innerHTML = p ? `<b>${NOME[T[i]]}</b><span><svg class="e" viewBox="0 0 32 32"><use href="#i-estrela"/></svg>${p.estrelas}<svg class="g" viewBox="0 0 32 32"><use href="#i-gota"/></svg>${p.banhos}</span>` : ''; }); mostra('fim'); foca('b-denovo'); cena.bichos.forEach(b => { b.pedraAlvo = 0; b.cara = 'rindo'; });
    await nar.fala('fim', 7, { fila: true }); for (const t of [...new Set(T)]) { if (meu !== ato) return; await nar.fala('t_' + t, 7, { fila: true }); } await espera(3200); if (meu !== ato) return; cena.confete(60);
    const d = await nar.fala('elefante', 7, { fila: true }); cena.tr.modo = 'ameaca'; await espera(Math.max(1200, d * 1000 - 500)); if (meu !== ato) return; cena.banhoElefante(); await espera(2600); if (meu !== ato) return; cena.ele.cara = 'feliz'; cena.tr.modo = 'dj'; cena.confete(60); som.ef('palmas'); if (camera()) nar.fala('denovo', 5, { fila: true });
  }

  // ---- botões, controle e teclado
  $('b-jogar').onclick = $('b-denovo').onclick = () => { som.acorda(); som.ef('clique'); comeca(); }; $('b-inicio').onclick = () => { semAuto = true; titulo(); }; $('b-trocar').onclick = () => { P.bichos = [...BICHOS].sort(() => R() - .5).slice(0, 2); grava(); arruma(cena.bichos.length); som.ef('troca'); nar.fala('troca', 5); };
  $('b-quantos').onclick = () => { P.quantos = (P.quantos + 1) % 3; grava(); pinta(); mov.forEach(m => m.zera()); if (sensorLocal) sensorLocal.dois = P.quantos !== 1; sala?.reenviarTudo?.(); avisaCel(); arruma(quantas()); }; $('b-musica').onclick = () => { P.musica = som.musica = !P.musica; grava(); pinta(); };
  mostra('b-camera', !ehTV && !!navigator.mediaDevices?.getUserMedia); $('b-camera').onclick = () => { som.ef('clique'); if (sensorLocal) { sensorLocal.para(); sensorLocal = null; temCorpo = false; mostra('v-local', false); texto('b-camera', 'Usar a câmera deste aparelho'); return; } texto('b-camera', 'Desligar a câmera'); mostra('v-local'); erroLoc = ''; sensorLocal = new Sensor($('v-local'), null, { leve: true, manda: (t, p) => recebe(t, p, true), estado: (e, m) => { estLoc = e; erroLoc = e === 'erro' ? m : ''; if (e === 'erro') { sensorLocal = null; mostra('v-local', false); texto('b-camera', 'Ligar câmera de novo'); } } }); sensorLocal.dois = P.quantos !== 1; sensorLocal.liga(); };
  document.addEventListener('pointerdown', () => som.acorda(), true); const volta = () => { if (fase === 'titulo') { if (now() - tFase > 1200) location.href = '../?lista=camera'; } else { semAuto = true; titulo(); } };
  const med = { n: 0, t: now(), ruim: 0, bom: 0 }; let verMed = q.has('fps'); mostra('medidor', verMed);
  document.addEventListener('keydown', e => {
    const k = e.key, mudo = som.mudo; som.acorda(); if (k === '0' || e.keyCode === 403) { if (!e.repeat) { verMed = !verMed; mostra('medidor', verMed); } return; } if (k === 'Escape' || k === 'Backspace' || k === 'GoBack' || e.keyCode === 461) { e.preventDefault(); if (!e.repeat) volta(); return; }
    if (mudo && !ligouSom && fase === 'titulo' && k === 'Enter') { ligouSom = true; e.preventDefault(); mostra('aviso', false); setTimeout(() => { som.toca('forro', .8); nar.prepara(['vejo1', 'vejo2', 'levanta', 'regra', 'troca', ...BICHOS]); if (fase === 'titulo') nar.fala('oi', 3); }, 250); return; }
    if (fase === 'jogo' || fase === 'intro') { if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); if (jogo && fase === 'jogo' && !e.repeat) jogo.molha(jogo.n > 1 && k === 'ArrowRight' ? 1 : 0).forEach(evento); } return; }
    if (k.startsWith('Arrow')) { const bs = [...document.querySelectorAll('#titulo button,#fim button')].filter(b => b.offsetParent), i = bs.indexOf(document.activeElement); e.preventDefault(); bs[i < 0 ? 0 : (i + (k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 1) + bs.length) % bs.length]?.focus({ preventScroll: true }); tFase = Math.max(tFase, now() - 3000); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { som.c?.suspend(); nar.cala(); } else { ult = now(); som.c?.resume().catch(() => {}); } }); addEventListener('resize', () => cena.ajusta());

  // ---- sala para o celular
  let sala = null, peer = null, direto = null; const rtcs = {};
  (async () => { for (let n = 0; n < 6; n++) { try { const Rd = await rede(); sala = Rd.criarSala(cfg); direto = Direto.tv(d => recebe(d.slice(1), d[0] === '1', true)); const meu = pid => { if (peer === pid) return true; if (peer && now() - vistoCel < 4800) return false; peer = pid; return true; }; sala.aoMudar(() => { if (sala.qr && $('codigo').textContent !== sala.codigo) { $('qr').innerHTML = sala.qr; texto('codigo', sala.codigo); } avisaCel(); }); sala.ouvir('corpo/*', (v, k) => { const pid = k.split('/')[1]; if (typeof v === 'string' && meu(pid)) recebe(v.slice(1), v[0] === '1', false); }); sala.aoAcao((pid, d) => { if (!d || !meu(pid)) return; vistoCel = now(); if (d.a === 'rtc') direto.oferta(d.sdp, sdp => { rtcs[pid] = sdp; sala.tela(pid, { dois: P.quantos !== 1, rtc: sdp }); }); }); await sala.iniciar(); if (!sala.erro) return; } catch (e) { console.warn('sala', e); } texto('codigo', 'sem internet'); await espera(4000); } })();

  // ---- laço
  let ult = now();
  function quadro() {
    requestAnimationFrame(quadro); if (document.hidden) return; const t = now(), ms = t - ult; ult = t; const dt = Math.min(.25, ms / 1000), cel = t - vistoCel < 4500 || !!sensorLocal; cena.batida = som.batida; if (t > avisoAte) mostra('aviso', false);
    if (temCorpo && !sensorLocal && t - vistoCel > 6500) { temCorpo = false; pausa = false; aviso('O celular desligou. Agora o controle molha: ◀ ou ▶', 6000); }
    if (t < pertoAte) { aviso('Um passinho para trás!'); if (t - pertoFala > 9000 && fase !== 'jogo') { pertoFala = t; nar.fala('perto', 4); } }
    const B2 = cena.bichos, parado = fase === 'jogo' && (jogo.fase === 'para' || jogo.fase === 'estatua');
    // cada bichinho copia a sua criança; sem câmera, dança sozinho
    B2.forEach((b, i) => { const m = mov[slots[i]], v = camera() && m.s && m.vivo(t, 900); if (v) b.segue(deCorpo(m.s, m.c0), dt); else if (!parado) { const e = fase === 'titulo' ? ['livre', 'bracos', 'rebola', 'voa'][Math.floor(cena.batida / 16 + i) % 4] || 'livre' : fase === 'fim' ? 'bracos' : fase === 'intro' ? 'livre' : jogo.fase === 'resultado' ? 'livre' : estilo; b.segue(coreografia(e, cena.batida, i), dt, .09); } b.treme = parado ? cena.nivel[i] : 0; });
    if (fase === 'titulo' || fase === 'fim') {
      const ve = camera() && [0, 1].some(firme), n = quantas(); if (fase === 'titulo') { if (n !== B2.length) { conta = conta || t; if (t - conta > (n > B2.length ? 350 : 1800)) { conta = 0; arruma(n); } } else { conta = 0; if (n === 1 && !vivo(slots[0]) && firme(1 - slots[0])) arruma(1); }
        mostra('c-qr', !cel); mostra('c-ok', cel); texto('ok-t', ve ? B2.length > 1 ? 'Vejo dois amigos!' : 'Estou vendo você!' : sensorLocal ? 'Câmera ligada' : 'Celular conectado!'); texto('ok-p', erroLoc || (ve ? 'Dois braços para cima: começar. Um braço só: trocar de bicho.' : sensorLocal && estLoc !== 'pronta' ? 'Preparando a câmera. Na primeira vez demora um pouco.' : 'Apareçam na câmera, da cintura para cima.'));
        if (ve && !disseVejo) { disseVejo = t; tFase = t; } if (ve && !falouVejo && !som.mudo && t - disseVejo > 900) { falouVejo = true; nar.fala(B2.length > 1 ? 'vejo2' : 'vejo1', 4, { fila: true }).then(d => setTimeout(() => fase === 'titulo' && nar.fala('levanta', 4, { fila: true }), d * 1000 + 100)); } if (!ve) tFase = t;
        slots.forEach((s, i) => { if (camera() && mov[s].um > .6 && vivo(s) && t - trocou > 1500) { trocou = t; tFase = t; mov[s].um = 0; troca(i); } });
      }
      const dois = camera() && slots.some(s => vivo(s) && mov[s].dois > 0); if (!dois) soltou = true; mostra('f-gesto', camera()); const pode = ve && t - tFase > (fase === 'titulo' ? 900 : 6000); anel = pode && soltou && dois ? Math.min(1, anel + dt / .8) : Math.max(0, anel - dt * 2); $('anel').style.strokeDashoffset = $('anel2').style.strokeDashoffset = 327 * (1 - anel); if (anel >= 1 || pode && !semAuto && t - tFase > (fase === 'titulo' ? 16000 : 32000)) { anel = 0; comeca(); }
    }
    if (fase === 'jogo') {
      const fora = slots.map(s => camera() && !mov[s].vivo(t, 900)); let d = dt; if (jogo.n === 1 && fora[0] && firme(1 - slots[0]) && jogo.fase === 'danca') slots = [1 - slots[0]];
      if (camera() && fora.every(Boolean)) { perdido += dt; if (perdido > 1) aviso('Cadê você? Volta para a câmera!'); if (perdido > 1.8 && !pausa) { pausa = true; nar.fala('cade', 5); } if (perdido > 1.8) d = 0; } else { perdido = 0; pausa = false; }
      // chegou mais um amigo no meio da música
      if (!P.quantos && camera() && jogo.n === 1 && jogo.fase === 'danca' && mov[1 - slots[0]].vivo(t) && t - mov[1 - slots[0]].desde > 2500) { const nv = 1 - slots[0]; jogo.entra(); jogo.p[1].hist = []; if (nv === 0) { jogo.p.reverse(); cena.bichos.unshift(null); cena.bichos.length = 1; } slots = [0, 1]; const velho = B2[0]; cena.elenco(P.bichos); if (nv === 0 && velho) { cena.bichos[1].px = velho.px; cena.bichos[0].px = -300; } hud(); nar.fala('chegou', 6); }
      cena.nivel = slots.map((s, k) => jogo.p[k].molhado || !jogo.p[k].dentro || fora[k] || jogo.fase !== 'estatua' ? 0 : mov[s].nivel); const quieto = slots.every((s, k) => fora[k] || !camera() || mov[s].vel < .55);
      if (d) jogo.passo(d, { quieto, mexeu: slots.map((s, k) => camera() && mov[s].mexeu), fora }).forEach(evento);
      if (jogo && fase === 'jogo') { const jt = jogo.t, r = jogo.r;
        if (jogo.fase === 'danca') {
          const E = slots.map((s, k) => camera() && !fora[k] ? mov[s].danca : .55), md = Math.max(...E); cena.bichos.forEach((b, k) => { b.cara = b.molhado > .75 ? 'molhado' : E[k] > .45 ? 'rindo' : 'feliz'; if (b.tampa && b.tampaT > 11) b.tampa = null; notaT[k] -= dt * E[k]; if (notaT[k] < 0 && E[k] > .12 && !som.mudo) { notaT[k] = .16; const m = b.pontos(cena.U, CHAO).maos[Math.floor(R() * 2)]; cena.nota(m.x, m.y - 30); } });
          if (!fez.meio && jt > 6 && d) { fez.meio = 1; nar.fala(md < .16 ? 'mais' : 'boa_danca', 3); if (md < .16) dica(estilo, 2500); }
        }
        if (jogo.fase === 'estatua') {
          cena.bichos.forEach((b, k) => { if (jogo.p[k].molhado) return; const n = cena.nivel[k]; b.pedraAlvo = n > .62 ? .3 : 1; if (!cena.gs.length) { const T = cena.tr; b.olha = { x: Math.max(-1, Math.min(1, (T.x - b.px) / 300)), y: -.9 }; } if (n > .6 && t - tremeu[k] > 1100) { tremeu[k] = t; som.ef('treme', n); nar.fala('treme', 3); } });
          if (Math.floor(jt / .5) !== tic) { tic = Math.floor(jt / .5); som.ef('tic', tic % 2); if (tic % 3 === 1) som.ef('grilo'); }
          const gr = r.graca === 'todas' ? [['pum', .7], ['galinha', 1.6], ['mosca', 2.6]] : r.graca ? [[r.graca, .8]] : []; gr.forEach(([g, q]) => { if (jt > q && !fez[g]) { fez[g] = 1; cena.poeGraca(g); som.ef(g); if (r.graca !== 'todas') nar.fala(g, 4); } }); if (!gr.length && jt > .9 && !fez.q) { fez.q = 1; nar.fala('quieto', 3); } if (gr.length && jt > 3.2 && !fez.r) { fez.r = 1; nar.fala('naoria', 2); }
        }
      }
    } else cena.nivel = [0, 0];
    if (t > dicaAte) mostra('dica', false); else desenhaDica(); som.move(nar.falando);
    const aro = fase === 'jogo' && jogo.fase === 'estatua' ? cena.bichos.map((b, k) => jogo.p[k].molhado ? null : cena.nivel[k]) : null; cena.quadro(dt, { aro, pulo: fase === 'jogo' && jogo.fase === 'danca' || fase === 'titulo' || fase === 'fim' ? 1 : .25 });
    // se a TV não der conta, desenha com menos pontos
    med.n++; if (t - med.t > 1000) { const f = med.n * 1000 / (t - med.t); med.ult = f; if (verMed) texto('medidor', `${Math.round(f)} quadros por segundo · ${TAM[tam]} linhas`); if (!q.has('q')) { med.ruim = f < 40 ? med.ruim + 1 : 0; if (med.ruim >= 3 && tam > 0 && !parado) { tam--; med.ruim = 0; cena.ajusta(TAM[tam]); } } med.n = 0; med.t = t; }
  }
  window.__jogo = { get fase() { return fase; }, get jogo() { return jogo; }, get slots() { return slots; }, cena, mov, P, nar, som, med, get sala() { return sala; }, get direta() { return now() - viaDir < 500; }, comeca, titulo, get tam() { return tam; }, get camera() { return temCorpo; } };
  try { await cena.carrega(p => { $('k-barra').style.transform = `scaleX(${p})`; }); } catch (e) { console.error(e); texto('k-sub', 'Sem internet. Confira e abra de novo.'); return; }
  await document.fonts?.load('800 20px "Baloo 2"').catch(() => {}); cena.ajusta(); await titulo(); cena.ex = cena.exAlvo; cena.perto = .74; cena.bichos.forEach(b => { b.px = b.alvoX; }); requestAnimationFrame(quadro); setTimeout(() => $('cortina').classList.add('abre'), 120);
  setInterval(() => { if (som.mudo && fase === 'titulo' && now() > avisoAte) aviso('Aperte OK no controle para ligar o som', 1200); }, 1000);
}

async function celular() {
  mostra('celular'); document.documentElement.style.fontSize = '16px'; const R = await rede().catch(() => null), info = (m, ok) => { texto('m-info', m); $('m-info').classList.toggle('ok', !!ok); }; if (!R) { info('Sem internet. Confira e abra de novo.'); return; }
  const C = R.entrar(cfg), direto = Direto.celular(sdp => C.acao({ a: 'rtc', sdp })); let est = '', msg = '', jaDir = false, env = 0, cod = q.get('sala') || '', tent = 0;
  const S = new Sensor($('m-video'), $('m-pontos'), { estado: (e, m) => { est = e; msg = m || ''; tela(); }, manda: (txt, perto) => { const t = now(), d = (perto ? '1' : '0') + txt; if (!direto.manda(d) && t - env >= 45 && C.conectado) { env = t; C.publicar('corpo/' + C.pid, d); } } });
  const tela = () => { mostra('m-form', !C.conectado && !C.ocupado && (!cod || !!C.erro)); mostra('m-ligar', est === 'erro'); texto('m-rede', C.conectado ? direto.aberto ? 'Ligado direto na TV' : 'Ligado na TV pela internet' : C.ocupado ? 'Conectando' : 'Sem TV'); if (est === 'erro') info(msg); else if (!C.conectado) info(C.erro && !C.ocupado ? C.erro : 'Conectando com a TV'); else if (est !== 'pronta') info(est === 'preparando' ? 'Preparando. Na primeira vez demora um pouco.' : 'Abrindo a câmera'); else info(S.perto ? 'Muito perto! Um passinho para trás.' : S.vendo ? S.par?.every(p => p && performance.now() - p.t < 900) ? 'Vejo duas crianças! Agora olhem para a TV.' : 'Estou vendo uma criança. Agora olhe para a TV.' : 'Apareça na câmera, da cintura para cima.', S.vendo && !S.perto); };
  const entra = async () => { if (C.ocupado || C.conectado) return; tent = now(); await C.conectar(cod, 'Câmera', true); tela(); if (C.conectado && !jaDir) { jaDir = true; direto.tenta(); } };
  C.aoMudar(tela); C.aoTela(d => { if (d?.rtc) direto.resposta(d.rtc); if (typeof d?.dois === 'boolean') S.dois = d.dois; }); $('m-codigo').value = cod; $('m-form').onsubmit = e => { e.preventDefault(); cod = $('m-codigo').value.trim().toUpperCase(); C.erro = ''; entra(); }; $('m-ligar').onclick = () => S.liga(); $('m-virar').onclick = () => { S.lado = S.lado === 'user' ? 'environment' : 'user'; $('m-quadro').classList.toggle('tras', S.lado !== 'user'); S.liga(); };
  $('m-quadro').onclick = e => { const v = S.v, r = v.getBoundingClientRect(), k = Math.min(r.width / (v.videoWidth || 1), r.height / (v.videoHeight || 1)), x = (e.clientX - r.left - r.width / 2) / ((v.videoWidth || 1) * k); S.toque = { x: .5 + (S.lado === 'user' ? -x : x), y: .5 + (e.clientY - r.top - r.height / 2) / ((v.videoHeight || 1) * k) }; };
  document.addEventListener('visibilitychange', () => { if (document.hidden) S.para(); else if (est !== 'erro') S.liga(); }); addEventListener('pagehide', () => S.para()); setInterval(() => { if (!C.conectado && !C.ocupado && cod.length === 4 && document.activeElement !== $('m-codigo') && now() - tent > 4000) entra(); if (C.conectado) C.acao({ a: 'vivo' }); tela(); }, 1500);
  S.dois = true; window.__cel = { S, C, direto }; S.liga(); if (cod) entra(); else tela();
}
