// Abre a câmera, acha o corpo (MediaPipe, tudo no próprio aparelho) e devolve só números. Nenhuma imagem sai daqui.
import { Corpo, quem, dupla, muitoPerto, escreveCorpo } from './corpo.js';
const B = new URL('./', document.baseURI).href, now = () => performance.now();
export class Sensor {
  constructor(video, desenho, { manda, estado, leve = false }) { this.v = video; this.cv = desenho; this.c = desenho?.getContext('2d'); this.manda = manda; this.estado = estado; this.modelo = leve ? 'lite' : 'full'; this.vez = 0; this.corpos = [new Corpo(), new Corpo()]; this.antes = null; this.par = [null, null]; this.dois = false; this.preso = false; this.lado = 'user'; this.toque = null; this.quer = false; this.fps = 0; this.colou = 0; }
  async carrega() {
    const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision'), w = await FilesetResolver.forVisionTasks(B + 'mp');
    const faz = (m, delegate) => PoseLandmarker.createFromOptions(w, { baseOptions: { modelAssetPath: B + 'modelo/' + m + '.task', delegate }, runningMode: 'VIDEO', numPoses: 2, minPoseDetectionConfidence: .45, minTrackingConfidence: .45, minPosePresenceConfidence: .45 });
    try { return await faz(this.modelo, 'GPU'); } catch { this.modelo = 'lite'; try { return await faz('lite', 'GPU'); } catch { return faz('lite', 'CPU'); } }
  }
  para() { this.vez++; this.stream?.getTracks().forEach(t => t.stop()); this.stream = null; this.v.srcObject = null; this.wake?.release?.().catch(() => {}); this.wake = null; this.corpos.forEach(c => c.zera()); this.antes = null; this.par = [null, null]; }
  async liga() {
    this.para(); this.quer = true; const eu = this.vez; this.estado('abrindo');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(Error('sem câmera'), { name: 'SemCamera' });
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: this.lado }, width: { ideal: 960 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } }); if (eu !== this.vez) { s.getTracks().forEach(t => t.stop()); return; }
      this.stream = s; this.v.srcObject = s; await this.v.play(); this.estado('preparando'); this.tarefa ||= await this.carrega(); if (eu !== this.vez) return;
      this.gasto = this.med = this.q = 0; this.marca = now(); navigator.wakeLock?.request('screen').then(w => { this.wake = w; }).catch(() => {}); this.estado('pronta'); this.laco(eu);
    } catch (e) { if (eu !== this.vez) return; this.para(); this.quer = false; console.warn('camera', e.name, e.message); this.estado('erro', e.name === 'NotAllowedError' ? 'Permita o uso da câmera e toque em Ligar câmera.' : e.name === 'NotReadableError' ? 'Outro programa está usando a câmera. Feche e tente de novo.' : e.name === 'SemCamera' ? 'Abra este link no Chrome.' : e.name === 'NotFoundError' ? 'Não achei uma câmera neste aparelho.' : 'Não consegui ligar a câmera. Confira a internet e tente de novo.'); }
  }
  laco(eu) { if (eu !== this.vez || !this.stream) return; const f = () => this.le(eu); this.v.requestVideoFrameCallback ? this.v.requestVideoFrameCallback(f) : requestAnimationFrame(f); }
  le(eu) {
    if (eu !== this.vez || !this.stream) return; const v = this.v, t = now(); if (v.readyState < 2 || v.currentTime === this.ult || !v.videoWidth) return this.laco(eu); this.ult = v.currentTime;
    let poses; try { poses = this.tarefa.detectForVideo(v, t).landmarks; } catch (e) { console.warn(e); this.tarefa = null; this.erros = (this.erros || 0) + 1; if (this.erros < 4) this.liga(); else this.estado('erro', 'A leitura da câmera parou. Toque em Ligar câmera.'); return; }
    const g = now() - t; if (++this.med > 8) this.gasto += g; if (this.med === 50 && this.modelo === 'full' && this.gasto / 42 > 40) { this.modelo = 'lite'; const velha = this.tarefa; this.tarefa = null; this.liga().then(() => velha.close?.()); return; }
    const asp = v.videoWidth / v.videoHeight; let gente; if (this.dois) { this.par = dupla(poses, this.par, t, asp); gente = this.par.map(o => o && o.t === t ? o.p : null); } else { const a = quem(poses, this.antes, t, asp, this.toque, this.preso); this.toque = null; if (a) this.antes = a; gente = [a?.p || null]; }
    this.colou = muitoPerto(poses, asp) ? this.colou || t : 0; const perto = this.colou && t - this.colou > 1200; const R = gente.map((p, i) => this.corpos[i].le(p, t, asp)), txt = R.map(r => r.s && r.estado === 'vendo' ? escreveCorpo(r.s) : '').join('|'); this.manda(txt, perto ? 1 : 0);
    if (++this.q && t - this.marca > 1000) { this.fps = Math.round(this.q * 1000 / (t - this.marca)); this.q = 0; this.marca = t; } this.vendo = R.some(r => r.estado === 'vendo' && r.s); this.perto = perto; if (this.cv) this.desenha(gente, R); this.cada?.(); this.laco(eu);
  }
  desenha(G, R) {
    const { cv, c, v } = this; if (cv.width !== v.videoWidth || cv.height !== v.videoHeight) { cv.width = v.videoWidth; cv.height = v.videoHeight; } c.clearRect(0, 0, cv.width, cv.height); G.forEach((p, k) => { if (!p) return; const x = i => p[i].x * cv.width, y = i => p[i].y * cv.height, L = cv.width / 110; c.lineWidth = L; c.lineCap = 'round'; c.strokeStyle = k ? '#58c8ff' : '#ffd23a'; for (const [a, b] of [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24]]) { if (p[a].visibility < .35 || p[b].visibility < .35) continue; c.beginPath(); c.moveTo(x(a), y(a)); c.lineTo(x(b), y(b)); c.stroke(); } c.fillStyle = '#ff5f7a'; for (const i of [15, 16]) if (p[i].visibility > .35) { c.beginPath(); c.arc(x(i), y(i), L * 2.2, 0, 7); c.fill(); } });
  }
}
