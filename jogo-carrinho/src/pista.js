// Traçado da montanha-russa. Conta pura (sem desenho), para dar para testar.
// A pista é uma lista de pedaços; aqui vira uma fila de pontos a cada 1 m, com frente, cima e lado.
export const MEIA = 3.1;        // até onde o carrinho vai para cada lado (m)
export const BORDA = 3.95;      // metade da largura do piso
const lisa = u => u * u * u * (u * (u * 6 - 15) + 10);
const lim = (v, a, b) => Math.max(a, Math.min(b, v));

// Pedaços: ['reto',comp,dy] ['curva',graus(+direita),raio,dy] ['morro',comp,altura] ['ondas',comp,altura,quantas] ['loop',raio,lado]
// Um objeto no fim marca a zona: {z:'tunel'} | {z:'agua'} | {z:'caverna'} ...
export function criaPista(pedacos, y0 = 3) {
  const P = [], U = [], K = [], zonas = [], loops = [];
  let x = 0, z = 0, y = y0, yaw = 0, s = 0;
  const poe = (px, py, pz, up, k) => { P.push([px, py, pz]); U.push(up); K.push(k); };
  poe(x, y, z, null, 0);
  for (const ped of pedacos) {
    const extra = typeof ped[ped.length - 1] === 'object' ? ped[ped.length - 1] : null, [tipo, a, b = 0, c = 0] = ped;
    const ini = P.length - 1;
    if (tipo === 'loop') {
      const R = a, lado = typeof b === 'number' && b ? Math.sign(b) : 1, n = Math.ceil(2 * Math.PI * R / .5);
      const f = [Math.sin(yaw), 0, Math.cos(yaw)], r = [-Math.cos(yaw), 0, Math.sin(yaw)], larg = (BORDA * 2 + 1.6) * lado, av = R * .9;
      for (let i = 1; i <= n; i++) {
        const u = i / n, t = u * 2 * Math.PI, l = lisa(u) * larg, fr = Math.sin(t) * R + av * u, h = (1 - Math.cos(t)) * R;
        poe(x + f[0] * fr + r[0] * l, y + h, z + f[2] * fr + r[2] * l, [-Math.sin(t) * f[0], Math.cos(t), -Math.sin(t) * f[2]], 0);
      }
      x += f[0] * av + r[0] * larg; z += f[2] * av + r[2] * larg;
      loops.push([ini, P.length - 1]);
    } else {
      const comp = tipo === 'curva' ? Math.abs(a) * Math.PI / 180 * b : a, n = Math.max(2, Math.ceil(comp / .5)), d = comp / n;
      const ang = tipo === 'curva' ? -a * Math.PI / 180 : 0, dy = tipo === 'curva' ? c : tipo === 'reto' ? b : 0, yi = y, e = .3;
      for (let i = 1; i <= n; i++) {
        const u = i / n, m = (i - .5) / n, w = Math.min(1, lisa(Math.min(1, m / e)), lisa(Math.min(1, (1 - m) / e))) / (1 - e), k = ang / comp * w;
        yaw += k * d; x += Math.sin(yaw) * d; z += Math.cos(yaw) * d;
        y = yi + dy * lisa(u);
        if (tipo === 'morro') y = yi + b * Math.sin(Math.PI * u) ** 2;
        if (tipo === 'ondas') y = yi + b * Math.sin(Math.PI * u * c) ** 2;
        poe(x, y, z, null, k);
      }
    }
    if (extra) zonas.push({ ...extra, a: ini, b: P.length - 1 });
  }
  // refaz os pontos a cada 1 m exato
  const ac = [0]; for (let i = 1; i < P.length; i++) ac.push(ac[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
  const L = Math.floor(ac[ac.length - 1]), N = L + 1, pos = new Float32Array(N * 3), up = new Float32Array(N * 3), fwd = new Float32Array(N * 3), lad = new Float32Array(N * 3), curv = new Float32Array(N), noLoop = new Uint8Array(N);
  let j = 0;
  const upb = new Array(N);
  for (let i = 0; i < N; i++) {
    while (j < ac.length - 2 && ac[j + 1] < i) j++;
    const t = lim((i - ac[j]) / (ac[j + 1] - ac[j] || 1), 0, 1);
    for (let q = 0; q < 3; q++) pos[i * 3 + q] = P[j][q] + (P[j + 1][q] - P[j][q]) * t;
    curv[i] = K[j + 1];
    const ua = U[j] || U[j + 1], ub = U[j + 1]; upb[i] = ub ? [0, 1, 2].map(q => ua[q] + (ub[q] - ua[q]) * t) : null;
    noLoop[i] = ub ? 1 : 0;
  }
  const conv = idx => Math.round(ac[idx]);
  for (const zo of zonas) { zo.a = conv(zo.a); zo.b = conv(zo.b); }
  // inclina nas curvas, bem suave
  let bank = new Float32Array(N); for (let i = 0; i < N; i++) bank[i] = lim(curv[i] * 13, -.55, .55);
  for (let v = 0; v < 2; v++) { const o = new Float32Array(N), w = 7; let soma = 0, q = 0; for (let i = -w; i < N; i++) { if (i + w < N) { soma += bank[i + w]; q++; } if (i - w - 1 >= 0) { soma -= bank[i - w - 1]; q--; } if (i >= 0) o[i] = soma / q; } bank = o; }
  for (let i = 0; i < N; i++) {
    const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), f = nrm([pos[b * 3] - pos[a * 3], pos[b * 3 + 1] - pos[a * 3 + 1], pos[b * 3 + 2] - pos[a * 3 + 2]]);
    let u = upb[i] || [0, 1, 0], r = nrm(cruz(f, u)); u = cruz(r, f);
    if (!noLoop[i]) { const c = Math.cos(bank[i]), sn = Math.sin(bank[i]); const r2 = [0, 1, 2].map(q => r[q] * c + u[q] * sn); u = [0, 1, 2].map(q => u[q] * c - r[q] * sn); r = r2; }
    fwd.set(f, i * 3); up.set(u, i * 3); lad.set(r, i * 3);
  }
  return { L, N, pos, up, fwd, lad, curv, bank, noLoop, zonas, loops: loops.map(l => l.map(conv)) };
}
const nrm = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Lê a pista num ponto qualquer. o = {p,f,u,r} (vetores com x,y,z)
export function le(pi, s, o) {
  s = lim(s, 0, pi.L - .001); const i = Math.floor(s), t = s - i, a = i * 3, b = a + 3;
  const m = (arr, v) => { v.x = arr[a] + (arr[b] - arr[a]) * t; v.y = arr[a + 1] + (arr[b + 1] - arr[a + 1]) * t; v.z = arr[a + 2] + (arr[b + 2] - arr[a + 2]) * t; };
  m(pi.pos, o.p); m(pi.fwd, o.f); m(pi.up, o.u); m(pi.lad, o.r); return o;
}
export const zonaEm = (pi, s, nome) => pi.zonas.find(z => s >= z.a && s <= z.b && (!nome || z.z === nome));
export const emLoop = (pi, s, folga = 0) => pi.loops.some(l => s > l[0] - folga && s < l[1] + folga);
// Confere se a pista não passa por dentro dela mesma. Devolve os encontros.
export function cruzamentos(pi, lado = 11, alto = 7.5) {
  const ruins = []; for (let i = 0; i < pi.N; i += 3) for (let j = i + 40; j < pi.N; j += 3) {
    const l = pi.loops.find(l => i >= l[0] - 30 && j <= l[1] + 30); if (l) continue;
    if (Math.hypot(pi.pos[i * 3] - pi.pos[j * 3], pi.pos[i * 3 + 2] - pi.pos[j * 3 + 2]) < lado && Math.abs(pi.pos[i * 3 + 1] - pi.pos[j * 3 + 1]) < alto) ruins.push([i, j]);
  } return ruins;
}
