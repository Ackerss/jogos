import '@fontsource/baloo-2/latin-600.css'; import '@fontsource/baloo-2/latin-800.css'; import './estilo.css';
import { FASES } from './fases.js';
import FALAS from './falas.json';
import { Jogo, H } from './jogo.js';
import { Tela, proximoFundo } from './tela.js';
import { abreCorpo } from './corpo.js';
import { Sensor } from './camera.js';
import { Direto } from './rtc.js';
import { Som, Narrador } from './som.js';
const $ = id => document.getElementById(id), q = new URLSearchParams(location.search), now = () => performance.now(), mostra = (id, v = true) => { if ($(id).hidden === v) $(id).hidden = !v; }, texto = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
const cfg = { plugin: 'acker-bolhas', prefixo: 'bolhas', titulo: 'Estoura Bolhas', cap: 4 };
const rede = () => window.Rede ? Promise.resolve(window.Rede) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = './rede.js'; s.onload = () => ok(window.Rede); s.onerror = no; document.head.append(s); });
if (q.get('sala') !== null) celular(); else tv();

async function tv() {
  mostra('jogo'); const ehTV = /Web0S|WebOS|SmartTV|SMART-TV|Tizen/i.test(navigator.userAgent), T = new Tela($('tela'), [...document.querySelectorAll('.fundo')], q.has('q') ? +q.get('q') : ehTV ? 1280 : 1600), J = new Jogo(), som = new Som(), nar = new Narrador(som, FALAS);
  const guarda = (() => { try { return localStorage; } catch { return null; } })(); try { som.musica = guarda?.getItem('bolhas.musica') !== '0'; } catch { /* */ }
  let pronto = false, vistoCel = -1e9, viaDir = -1e9, pertoAte = 0, pertoFala = -1e9, temCorpo = false, sensorLocal = null, estLoc = '', erroLoc = '', ult = now(), sumiu = 0, avisou = false, ultMexe = now(), falouVejo = false, falouComecar = false, ponteiro = null, ladoT = 0, troca = false, tDica = 0, boas = 0, dois = false;

  // ---- corpo que chega da câmera
  const recebe = (txt, perto, dir) => { const t = now(); vistoCel = t; if (dir) viaDir = t; else if (t - viaDir < 400) return; if (perto) pertoAte = t + 900; String(txt).split('|').slice(0, 2).forEach((p, i) => { const s = p && abreCorpo(p); if (s) { J.jog[i].corpo(s, t, dois); temCorpo = true; } }); };
  function quemJoga(t) {
    const A = J.jog.map(j => t - j.visto < 1300), pt = ponteiro && t - ponteiro.t < (temCorpo ? 2500 : 9000) && !A[0]; A.forEach((a, i) => { const j = J.jog[i], v = a || i === 0 && !!pt; if (v && !j.ativo) { som.ef('entra'); if (i === 1 || A[1]) { if (J.estado !== 'titulo' || A[0] && A[1]) { nar.fala('entrou', 4); T.diz('Oba!', i ? 11.5 : 4.5, 5, i ? '#69b4ff' : '#ff7a63', 1.2); } } } j.ativo = v; if (!v) for (const M of j.maos) { M.ok = false; M.ty = H + 2; } });
    if (pt) { const j = J.jog[0], M = j.maos[1]; j.alvoX = 8; j.tilt = 0; j.pulo = 0; M.ok = true; M.tx = ponteiro.x; M.ty = ponteiro.y; M.tex = (ponteiro.x + 8.5) / 2 + .8; M.tey = (ponteiro.y + 8) / 2 + .4; }
    const d = A[0] && A[1]; if (d !== dois) { dois = T.dois = d; J.jog[0].casa = d ? 4.7 : 8; J.jog[1].casa = d ? 11.3 : 8; troca = false; ladoT = t; }
    // cada um fica do lado da tela em que está de verdade
    if (d) { const inv = J.jog[0].cx - J.jog[1].cx > .4, cert = J.jog[1].cx - J.jog[0].cx > .4; if (troca ? cert : inv) { if (t - ladoT > 500) { troca = !troca; J.jog[0].casa = troca ? 11.3 : 4.7; J.jog[1].casa = troca ? 4.7 : 11.3; } } else ladoT = t; }
  }

  // ---- telas
  const grande = t => { const g = $('grande'); g.classList.remove('p'); g.textContent = t; void g.offsetWidth; g.classList.add('p'); };
  let avisoAte = 0; const aviso = (t, ms = 500) => { texto('aviso', t); mostra('aviso'); $('aviso').classList.toggle('alto', J.estado === 'titulo'); avisoAte = now() + ms; };
  const pinta = () => texto('b-musica', som.musica ? 'Música ligada' : 'Música desligada');
  const foca = id => setTimeout(() => $(id).offsetParent && $(id).focus({ preventScroll: true }), 30);
  const prepara = f => { const d = FASES[f]; if (!som.c) return; nar.prepara([d.id, 'pum', 'meleca', 'limpou', 'elogio', 'chefe', 'chefe_ok', 'chuva', 'coracao1', 'coracao2', 'coracao_ok', 'magica', 'fujona', 'gelo', 'fim_' + d.id]); [...new Set([...d.bichos, d.chefe])].forEach(b => [0, 1].forEach(i => som.carrega(`voz/b_${b}_${i}.mp3`).catch(() => {}))); };
  function titulo() { J.recomeca(0, 'titulo'); T.limpa(); nar.cala(); T.fundo('quintal'); som.toca('festa'); mostra('titulo'); mostra('hud', false); mostra('fim', false); mostra('aviso', false); falouComecar = false; ultMexe = now(); foca('b-jogar'); }
  async function comeca(f = 0) { mostra('titulo', false); mostra('fim', false); document.activeElement?.blur(); nar.cala(); J.comeca(f); T.limpa(); const d = FASES[f]; T.fundo(d.fundo); T.prefundo(proximoFundo(f)); som.toca(d.musica); texto('h-nome', d.nome); texto('n-bichos', String(J.tudo.bichos)); mostra('hud'); grande(d.nome); boas = 0; tDica = 0; avisou = false; sumiu = 0; prepara(f); await new Promise(r => setTimeout(r, 350)); nar.fala(d.id, 6); }

  // ---- o que acontece no jogo
  const GRITO = { pum: ['PUM!', '#c9e34a'], meleca: ['ECA!', '#9be86a'], magica: ['LUVÃO!', '#ffc21f'], estrela: ['', ''] }, POP = ['PLOC!', 'POP!', 'PLOFT!', 'BLOP!'];
  const bate = id => { const e = $(id); e.classList.remove('bate'); void e.offsetWidth; e.classList.add('bate'); };
  function evento(e) {
    if (e.t === 'pop') {
      if (e.tipo === 'mini') { som.ef('mini'); T.gotas(e.x, e.y, e.r, 4); if (e.j >= 0) J.jog[e.j].maos.forEach(M => { if (Math.hypot(M.x - e.x, M.y - e.y) < 2) M.pe = 1; }); if (e.seq === 18) nar.fala('seq', 2); return; }
      T.gotas(e.x, e.y, e.r); if (e.j >= 0) J.jog[e.j].maos.forEach(M => { if (Math.hypot(M.x - e.x, M.y - e.y) < 2.4) M.pe = 1; }); som.ef('pop', e.seq);
      if (e.tipo === 'inicio') { T.confete(e.x, e.y, 40); setTimeout(() => comeca(0), 450); return; }
      if (e.q) { som.bicho(e.q); texto('n-bichos', String(J.tudo.bichos)); if (J.estado !== 'titulo') bate('h-bichos'); T.brilho(e.x, e.y, 5); if (e.modo !== 'cadeia' && Math.random() < .35) T.diz(POP[Math.floor(Math.random() * 4)], e.x, e.y - .7, '#ffffff', .75); if (++boas % 7 === 0) nar.fala('elogio', 1); }
      if (e.tipo === 'estrela') { som.ef('estrela'); T.brilho(e.x, e.y, 16); T.estrelas.push({ x: e.x, y: e.y, t: 0 }); }
      if (e.tipo === 'pum') { som.ef('pum'); T.gas(e.x, e.y); T.treme = .9; nar.fala('pum', 3); } if (e.tipo === 'meleca') { som.ef('meleca'); nar.fala('meleca', 4); T.treme = .5; } if (e.tipo === 'magica') { som.ef('magica'); T.confete(e.x, e.y, 24); nar.fala('magica', 4); }
      if (e.tipo === 'coracao') { som.ef('coracao'); T.confete(e.x, e.y, 40, 9); T.flash = .5; T.diz('UAU!', e.x, e.y, '#ff6fa5', 1.6); nar.fala('coracao_ok', 5); } const g = GRITO[e.tipo]; if (g?.[0]) T.diz(g[0], e.x, e.y - .6, g[1], 1.25);
    }
    if (e.t === 'suja') T.melecada(e.x, e.y, e.r); if (e.t === 'esfrega') som.ef('esfrega'); if (e.t === 'limpou') { som.ef('limpou'); nar.fala('limpou', 3); T.diz('LIMPINHO!', 8, 4, '#8ff0ff', 1.2); }
    if (e.t === 'gelo') { som.ef('gelo'); T.brilho(e.x, e.y, 10, '#e8fbff'); T.diz('CREC!', e.x, e.y - .6, '#bfeaff', .9); nar.fala('gelo', 2); } if (e.t === 'foge') { som.ef('foge'); nar.fala('fujona', 2); } if (e.t === 'quica') som.ef('quica', e.v); if (e.t === 'tapa') { som.ef('tapa'); if (Math.random() < .5) som.bicho(e.q); if (J.estado !== 'titulo' && Math.random() < .2) nar.fala('tapa', 1); }
    if (e.t === 'coracao_vem') nar.fala(dois ? 'coracao2' : 'coracao1', 4); if (e.t === 'coracao_um') { som.ef('um'); T.diz(dois ? 'Os dois juntos!' : 'As duas mãos!', e.x, e.y - 1.7, '#ff9ac0', .8); nar.fala(dois ? 'coracao2' : 'coracao1', 2); }
    if (e.t === 'chuva') { som.ef('chuva'); nar.fala('chuva', 5); grande('Chuva de bolhinhas!'); } if (e.t === 'chefe') { som.ef('chefe'); nar.fala('chefe', 6); grande('Bolha gigante!'); }
    if (e.t === 'chefe_toque') { som.ef('boing', J.chefe.max - e.vida); T.gotas(e.x, e.y, .3, 5); T.treme = .45; if (e.j >= 0) J.jog[e.j].maos.forEach(M => { if (Math.hypot(M.x - e.x, M.y - e.y) < .6) M.pe = 1; }); if (e.vida === Math.ceil(J.chefe.max / 2)) nar.fala('chefe_meio', 3); }
    if (e.t === 'chefe_pop') { som.ef('bum'); som.bicho(e.q); T.flash = 1; T.treme = 1.5; T.confete(e.x, e.y, 90, 12); T.gotas(e.x, e.y, e.r, 24); T.diz('CABUM!', 8, 3, '#ffc21f', 2.1); texto('n-bichos', String(J.tudo.bichos)); const eu = J.fase; setTimeout(() => { som.ef('fim'); nar.fala('chefe_ok', 6); }, 700); setTimeout(() => { if (J.estado !== 'festa' || J.fase !== eu) return; placar(); nar.fala('fim_' + FASES[eu].id, 6, { fila: true }); }, 3600); }
    if (e.t === 'fim_fase') { if (J.fase + 1 < FASES.length) comeca(J.fase + 1); else titulo(); }
  }
  function placar() { const [a, b] = J.jog, B = b.pops > 3, A = a.pops > 3 || !B, f = J.fase, ult = f === FASES.length - 1, tit = j => j.limpou > 60 ? 'Mão limpadora' : j.puns > 1 ? 'Nariz de ferro' : j.bichos > 14 ? 'Amigo dos bichos' : 'Mão de foguete'; texto('f-nome', FASES[f].nome); texto('f-titulo', `${J.soltos} bichos soltos!`); $('f-a').hidden = !A; $('f-b').hidden = !B; for (const [id, j] of [['f-a', a], ['f-b', b]]) { const e = $(id).children; e[1].textContent = `${j.pops} bolhas`; e[2].textContent = tit(j); } if (A && B && tit(a) === tit(b)) $('f-b').children[2].textContent = 'Braço de mola'; texto('f-prox', ult ? 'Fim da viagem! Que estouradores!' : `Próxima parada: ${FASES[f + 1].nome}`); mostra('fim'); T.confete(8, 3, 50, 10); }

  // ---- botões, controle remoto, ponteiro
  FASES.forEach((d, i) => { const e = document.createElement('button'); e.style.backgroundImage = `url(./fundo/${d.fundo}.webp)`; e.innerHTML = `<span>${d.nome.replace(/^[OA] /, '')}</span>`; e.setAttribute('aria-label', 'Começar em ' + d.nome); e.onclick = () => { som.acorda(); som.ef('clique'); J.tudo.pops = J.tudo.bichos = 0; comeca(i); }; $('fases').append(e); });
  $('b-jogar').onclick = () => { som.acorda(); som.ef('clique'); comeca(0); }; $('b-musica').onclick = () => { som.musica = !som.musica; try { guarda?.setItem('bolhas.musica', som.musica ? '1' : '0'); } catch { /* */ } pinta(); }; mostra('b-camera', !ehTV && !!navigator.mediaDevices?.getUserMedia);
  $('b-camera').onclick = () => { som.acorda(); som.ef('clique'); if (sensorLocal) { sensorLocal.para(); sensorLocal = null; temCorpo = false; mostra('v-local', false); texto('b-camera', 'Usar a câmera deste aparelho'); return; } texto('b-camera', 'Desligar a câmera'); mostra('v-local'); erroLoc = ''; sensorLocal = new Sensor($('v-local'), null, { leve: true, manda: (t, p) => recebe(t, p, true), estado: (e, m) => { estLoc = e; erroLoc = e === 'erro' ? m : ''; if (e === 'erro') { sensorLocal = null; mostra('v-local', false); texto('b-camera', 'Ligar câmera de novo'); } } }); sensorLocal.liga(); };
  const ligaSom = () => { const mudo = som.mudo; som.acorda(); if (mudo) setTimeout(() => { if (!som.mudo && J.estado === 'titulo') { nar.prepara(['oi', 'vejo', 'comecar', 'entrou']); nar.fala('oi', 3); prepara(0); } }, 250); return mudo; };
  document.addEventListener('pointerdown', ligaSom, true); addEventListener('pointermove', e => { const r = $('tela').getBoundingClientRect(); ponteiro = { x: (e.clientX - r.left) / r.width * 16, y: (e.clientY - r.top) / r.height * 9, t: now() }; });
  let ligou = false; const volta = () => { if (J.estado === 'titulo') location.href = '../?lista=camera'; else titulo(); }, med = { n: 0, t: now() }; let verMed = q.has('fps'); mostra('medidor', verMed);
  document.addEventListener('keydown', e => { const k = e.key, tit = J.estado === 'titulo'; const mudo = ligaSom(); if (k === '0' || e.keyCode === 403) { if (!e.repeat) { verMed = !verMed; med.n = 0; med.t = now(); texto('medidor', 'Medindo'); mostra('medidor', verMed); } return; } if (k === 'Escape' || k === 'Backspace' || k === 'GoBack' || e.keyCode === 461) { e.preventDefault(); if (!e.repeat) volta(); return; }
    if (mudo && !ligou && tit && k === 'Enter') { ligou = true; e.preventDefault(); mostra('aviso', false); return; } if (!k.startsWith('Arrow')) return; e.preventDefault(); const dx = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, dy = k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0;
    if (!tit) { const p = ponteiro && now() - ponteiro.t < 9000 ? ponteiro : { x: 8, y: 5 }; ponteiro = { x: Math.max(.6, Math.min(15.4, p.x + dx * .95)), y: Math.max(.6, Math.min(8.4, p.y + dy * .95)), t: now() }; return; }
    const bs = [...document.querySelectorAll('#titulo button')].filter(b => b.offsetParent), a = document.activeElement; if (!bs.includes(a)) { bs[0]?.focus(); return; } const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let m = null, md = 1e9; for (const b of bs) { if (b === a) continue; const s = b.getBoundingClientRect(), x = s.left + s.width / 2 - cx, y = s.top + s.height / 2 - cy, f = x * dx + y * dy, l = Math.abs(x * dy) + Math.abs(y * dx); if (f < 6) continue; const n = f + l * (dx ? 6 : .6); if (n < md) { md = n; m = b; } } m?.focus({ preventScroll: true }); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { som.c?.suspend(); nar.cala(); } else { ult = now(); som.c?.resume().catch(() => {}); } });

  // ---- sala para o celular
  let sala = null, peer = null, direto = null; const rtcs = {}, avisaCel = () => sala?.pessoas?.forEach(p => sala.tela(p.pid, { rtc: rtcs[p.pid] }));
  (async () => { for (let n = 0; n < 6; n++) { try { const R = await rede(); sala = R.criarSala(cfg); direto = Direto.tv(d => recebe(d.slice(1), d[0] === '1', true)); const meu = pid => { if (peer === pid) return true; if (peer && now() - vistoCel < 4800) return false; peer = pid; return true; }; sala.aoMudar(() => { if (sala.qr && $('codigo').textContent !== sala.codigo) { $('qr').innerHTML = sala.qr; texto('codigo', sala.codigo); } avisaCel(); }); sala.ouvir('corpo/*', (v, k) => { if (typeof v === 'string' && meu(k.split('/')[1])) recebe(v.slice(1), v[0] === '1', false); }); sala.aoAcao((pid, d) => { if (!d || !meu(pid)) return; vistoCel = now(); if (d.a === 'rtc') direto.oferta(d.sdp, sdp => { rtcs[pid] = sdp; sala.tela(pid, { rtc: sdp }); }); }); await sala.iniciar(); if (!sala.erro) return; } catch (e) { console.warn('sala', e); } texto('codigo', 'sem internet'); await new Promise(r => setTimeout(r, 4000)); } })();

  // ---- laço
  let ultTubo = -1;
  function quadro() {
    requestAnimationFrame(quadro); if (document.hidden || !pronto) return; const t = now(), ms = t - ult; ult = t; const dt = Math.min(.1, ms / 1000); quemJoga(t); const n = J.ativos.length, tit = J.estado === 'titulo'; if (n) ultMexe = t; if (t > avisoAte) mostra('aviso', false);
    for (let r = dt; r > 1e-4; r -= 1 / 45) { const E = J.passo(Math.min(r, 1 / 45)); for (const e of E) evento(e); }
    if (t < pertoAte) { aviso('Um passinho para trás!'); if (t - pertoFala > 9000) { pertoFala = t; nar.fala('perto', 4); } }
    const cel = t - vistoCel < 4500 || !!sensorLocal; if (temCorpo && !sensorLocal && t - vistoCel > 6500) { temCorpo = false; aviso('O celular desligou. Dá para usar o controle ou o mouse.', 6000); }
    if (tit) {
      mostra('c-qr', !cel); mostra('c-ok', cel); $('cartao').classList.toggle('perto', cel); texto('ok-t', temCorpo && n ? dois ? 'Estou vendo vocês dois!' : 'Estou vendo você!' : sensorLocal ? 'Câmera ligada' : 'Celular conectado!'); texto('ok-p', erroLoc || (temCorpo && n ? dois ? 'Estourem a bolha da estrela.' : 'Estoure a bolha da estrela. Mais alguém? Levante a mão!' : sensorLocal && estLoc !== 'pronta' ? 'Preparando a câmera. Na primeira vez demora um pouco.' : 'Apareça na câmera, da cintura para cima.'));
      if (n && temCorpo && !J.bolhas.some(b => b.tipo === 'inicio')) { J.bolhas = J.bolhas.filter(b => Math.hypot(b.x - 9, b.y - 4.3) > 3); const b = J.poe('inicio', { x: 9, y: 10.6 }); b.casa = 9; } if (n && temCorpo && !som.mudo) { if (!falouVejo) { falouVejo = true; nar.fala('vejo', 4, { fila: true }); } else if (!falouComecar && !nar.falando && t - nar.fim > 500) { falouComecar = true; nar.fala('comecar', 3); } }
      if (som.mudo && t > avisoAte && ehTV) aviso('Aperte OK no controle para ligar o som', 900);
    } else {
      if (temCorpo && !n) { sumiu += dt; if (sumiu > 2.5) aviso('Cadê você? Volta para a câmera!'); if (sumiu > 3.2 && !avisou) { avisou = true; nar.fala('perdi', 5); } } else if (sumiu) { sumiu = 0; if (avisou) { avisou = false; nar.fala('voltou', 4); } } if (t - ultMexe > 90000) titulo();
      if (n && J.estado === 'joga') { tDica += dt; if (J.jog.some(j => j.pops > 1)) tDica = -1e9; if (tDica > 9) { tDica = -8; nar.fala('dica', 3); aviso('Estique o braço e encoste nas bolhas!', 3500); } }
      const k = J.medida / J.meta; if (Math.abs(k - ultTubo) > .004) { ultTubo = k; $('h-tubo').style.transform = `scaleX(${Math.min(1, k)})`; $('h-estrela').parentNode.classList.toggle('cheio', k >= 1); }
    }
    T.pinta(J, dt, t / 1000);
    for (const e of T.estrelas) { e.t += dt * 1.5; const a = Math.min(1, e.t), x = e.x + (10.9 - e.x) * a * a, y = e.y + (.55 - e.y) * a - Math.sin(a * Math.PI) * 1; T.img('estrela0', x, y, .62 - a * .15, a * 6); if (a >= 1) { T.brilho(10.9, .7, 6); } } T.estrelas = T.estrelas.filter(e => e.t < 1);
    som.move(nar.falando, tit); T.mede(ms); if (verMed) { med.n++; if (t - med.t > 900) { texto('medidor', `${Math.round(med.n * 1000 / (t - med.t))} quadros por segundo · nitidez ${T.h} linhas`); med.n = 0; med.t = t; } }
  }
  window.__jogo = { J, T, som, nar, comeca, titulo, get sala() { return sala; }, get direta() { return now() - viaDir < 500; }, get dois() { return dois; } };
  requestAnimationFrame(quadro); await document.fonts?.load('800 20px "Baloo 2"').catch(() => {}); try { await T.carrega(k => { $('cortina').querySelector('i').style.transform = `scaleX(${k})`; }); } catch { texto('k-sub', 'Sem internet. Confira e abra de novo.'); return; } pinta(); titulo(); pronto = true; ult = now(); $('cortina').classList.add('abre');
}

async function celular() {
  mostra('celular'); document.documentElement.style.fontSize = '16px'; const R = await rede().catch(() => null), info = (m, ok) => { texto('m-info', m); $('m-info').classList.toggle('ok', !!ok); }; if (!R) { info('Sem internet. Confira e abra de novo.'); return; }
  const C = R.entrar(cfg), direto = Direto.celular(sdp => C.acao({ a: 'rtc', sdp })); let est = '', msg = '', jaDir = false, env = 0, cod = q.get('sala') || '', tent = 0;
  const S = new Sensor($('m-video'), $('m-pontos'), { estado: (e, m) => { est = e; msg = m || ''; tela(); }, manda: (txt, perto) => { const t = now(), d = (perto ? '1' : '0') + txt; if (!direto.manda(d) && t - env >= 45 && C.conectado) { env = t; C.publicar('corpo/' + C.pid, d); } } });
  const tela = () => { mostra('m-form', !C.conectado && !C.ocupado && (!cod || !!C.erro)); mostra('m-ligar', est === 'erro'); texto('m-rede', C.conectado ? direto.aberto ? 'Ligado direto na TV' : 'Ligado na TV pela internet' : C.ocupado ? 'Conectando' : 'Sem TV'); if (est === 'erro') info(msg); else if (!C.conectado) info(C.erro && !C.ocupado ? C.erro : 'Conectando com a TV'); else if (est !== 'pronta') info(est === 'preparando' ? 'Preparando. Na primeira vez demora um pouco.' : 'Abrindo a câmera'); else info(S.perto ? 'Muito perto! Um passinho para trás.' : S.vendo > 1 ? 'Estou vendo os dois! Olhem para a TV.' : S.vendo ? 'Estou vendo! Agora olhe para a TV.' : 'Apareça na câmera, da cintura para cima.', S.vendo && !S.perto); };
  const entra = async () => { if (C.ocupado || C.conectado) return; tent = now(); await C.conectar(cod, 'Câmera', true); tela(); if (C.conectado && !jaDir) { jaDir = true; direto.tenta(); } };
  C.aoMudar(tela); C.aoTela(d => { if (d?.rtc) direto.resposta(d.rtc); }); $('m-codigo').value = cod; $('m-form').onsubmit = e => { e.preventDefault(); cod = $('m-codigo').value.trim().toUpperCase(); C.erro = ''; entra(); }; $('m-ligar').onclick = () => S.liga(); $('m-virar').onclick = () => { S.lado = S.lado === 'user' ? 'environment' : 'user'; $('m-quadro').classList.toggle('tras', S.lado !== 'user'); S.liga(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) S.para(); else if (est !== 'erro') S.liga(); }); addEventListener('pagehide', () => S.para()); setInterval(() => { if (!C.conectado && !C.ocupado && cod.length === 4 && document.activeElement !== $('m-codigo') && now() - tent > 4000) entra(); if (C.conectado) C.acao({ a: 'vivo' }); tela(); }, 1500);
  window.__cel = { S, C, direto }; S.liga(); if (cod) entra(); else tela();
}
