// Tela do celular: abre a câmera, lê o corpo aqui mesmo e manda só números para a TV.
import { Sensor } from './camera.js';
import { Direto } from './rtc.js';
const $ = id => document.getElementById(id), now = () => performance.now(), mostra = (id, v = true) => { $(id).hidden = !v; }, texto = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
export async function celular(cfg, rede, sala) {
  mostra('celular'); document.documentElement.style.fontSize = '16px'; const R = await rede().catch(() => null), info = (m, ok) => { texto('m-info', m); $('m-info').classList.toggle('ok', !!ok); }; if (!R) { info('Sem internet. Confira e abra de novo.'); return; }
  const C = R.entrar(cfg), direto = Direto.celular(sdp => C.acao({ a: 'rtc', sdp })); let est = '', msg = '', jaDir = false, env = 0, cod = sala || '', tent = 0;
  const S = new Sensor($('m-video'), $('m-pontos'), { estado: (e, m) => { est = e; msg = m || ''; tela(); }, manda: (txt, perto) => { const t = now(), d = (perto ? '1' : '0') + txt; if (!direto.manda(d) && t - env >= 45 && C.conectado) { env = t; C.publicar('corpo/' + C.pid, d); } } });
  const tela = () => {
    mostra('m-form', !C.conectado && !C.ocupado && (!cod || !!C.erro)); mostra('m-ligar', est === 'erro'); texto('m-rede', C.conectado ? direto.aberto ? 'Ligado direto na TV' : 'Ligado na TV pela internet' : C.ocupado ? 'Conectando' : 'Sem TV');
    if (est === 'erro') info(msg); else if (!C.conectado) info(C.erro && !C.ocupado ? C.erro : 'Conectando com a TV'); else if (est !== 'pronta') info(est === 'preparando' ? 'Preparando. Na primeira vez demora um pouco.' : 'Abrindo a câmera'); else info(S.perto ? 'Muito perto! Um passinho para trás.' : S.vendo ? 'Estou vendo! Agora olhe para a TV.' : 'Apareça na câmera, da cintura para cima.', S.vendo && !S.perto);
  };
  const entra = async () => { if (C.ocupado || C.conectado) return; tent = now(); await C.conectar(cod, 'Câmera', true); tela(); if (C.conectado && !jaDir) { jaDir = true; direto.tenta(); } };
  C.aoMudar(tela); C.aoTela(d => { if (d?.rtc) direto.resposta(d.rtc); if (typeof d?.dois === 'boolean') S.dois = d.dois; });
  $('m-codigo').value = cod; $('m-form').onsubmit = e => { e.preventDefault(); cod = $('m-codigo').value.trim().toUpperCase(); C.erro = ''; entra(); }; $('m-ligar').onclick = () => S.liga(); $('m-virar').onclick = () => { S.lado = S.lado === 'user' ? 'environment' : 'user'; $('m-quadro').classList.toggle('tras', S.lado !== 'user'); S.liga(); };
  // tocar numa pessoa na imagem escolhe quem joga
  $('m-quadro').onclick = e => { const v = S.v, r = v.getBoundingClientRect(), k = Math.min(r.width / (v.videoWidth || 1), r.height / (v.videoHeight || 1)), x = (e.clientX - r.left - r.width / 2) / ((v.videoWidth || 1) * k); S.toque = { x: .5 + (S.lado === 'user' ? -x : x), y: .5 + (e.clientY - r.top - r.height / 2) / ((v.videoHeight || 1) * k) }; };
  document.addEventListener('visibilitychange', () => { if (document.hidden) S.para(); else if (est !== 'erro') S.liga(); }); addEventListener('pagehide', () => S.para());
  setInterval(() => { if (!C.conectado && !C.ocupado && cod.length === 4 && document.activeElement !== $('m-codigo') && now() - tent > 4000) entra(); if (C.conectado) C.acao({ a: 'vivo' }); tela(); }, 1500);
  window.__cel = { S, C, direto }; S.liga(); if (cod) entra(); else tela();
}
