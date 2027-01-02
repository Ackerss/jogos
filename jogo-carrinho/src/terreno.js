// Relevo do mundo: uma grade de alturas que acompanha a pista. Conta pura, sem desenho.
export const PASSO = 4;
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const h2 = (x, y, s) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 974711); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function ruido(x, y, s = 1) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(h2(i, j, s), h2(i + 1, j, s), a), mix(h2(i, j + 1, s), h2(i + 1, j + 1, s), a), b); }
export const fbm = (x, y, s = 1, n = 4) => { let v = 0, a = .5, t = 0; for (let i = 0; i < n; i++) { v += ruido(x, y, s + i) * a; t += a; a *= .5; x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; } return v / t; };
const crista = (x, y, s) => { let v = 0, a = .5, t = 0; for (let i = 0; i < 4; i++) { const n = 1 - Math.abs(ruido(x, y, s + i) * 2 - 1); v += n * n * a; t += a; a *= .5; x = x * 2.1 + 5; y = y * 2.1 + 9; } return v / t; };

export function criaTerreno(pi, mundo, semente = 1, margem = 330) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < pi.N; i++) { x0 = Math.min(x0, pi.pos[i * 3]); x1 = Math.max(x1, pi.pos[i * 3]); z0 = Math.min(z0, pi.pos[i * 3 + 2]); z1 = Math.max(z1, pi.pos[i * 3 + 2]); }
  const arr = v => Math.ceil(v / (PASSO * 16)) * PASSO * 16; x0 = Math.floor((x0 - margem) / 64) * 64; z0 = Math.floor((z0 - margem) / 64) * 64; const NX = arr(x1 + margem - x0) / PASSO + 1, NZ = arr(z1 + margem - z0) / PASSO + 1, n = NX * NZ;
  // altura mínima da pista por perto: o chão segue os vales, e os morros da pista ficam no ar
  const J = 45, ym = new Float32Array(pi.N); for (let i = 0; i < pi.N; i++) { let m = 1e9; for (let j = Math.max(0, i - J); j <= Math.min(pi.N - 1, i + J); j += 2) m = Math.min(m, pi.pos[j * 3 + 1]); ym[i] = m; }
  const ys = new Float32Array(pi.N); for (let i = 0; i < pi.N; i++) { let q = 0, t = 0; for (let j = Math.max(0, i - 24); j <= Math.min(pi.N - 1, i + 24); j += 3) { t += ym[j]; q++; } ys[i] = t / q; }
  const D = new Float32Array(n).fill(999), S = new Float32Array(n), T = new Float32Array(n).fill(999), W = new Float32Array(n), Y = new Float32Array(n), LG = new Float32Array(n).fill(999), LY = new Float32Array(n);
  const agua = i => pi.zonas.some(z => (z.z === 'agua') && i >= z.a - 6 && i <= z.b + 6), lago = pi.zonas.filter(z => z.z === 'lago').map(z => { let m = 1e9; for (let i = z.a; i <= z.b; i++) m = Math.min(m, pi.pos[i * 3 + 1]); return { ...z, nivel: m - 2.1 }; });
  // lagos vizinhos na pista viram um só, com o mesmo nível
  for (let k = 1; k < lago.length; k++) if (lago[k].a - lago[k - 1].b < 12) lago[k].nivel = lago[k - 1].nivel = Math.min(lago[k].nivel, lago[k - 1].nivel);
  for (let k = lago.length - 1; k > 0; k--) if (lago[k].a - lago[k - 1].b < 12) lago[k - 1].nivel = lago[k].nivel;
  for (const l of lago) l.nivel = Math.fround(l.nivel);
  const R = 84, C = Math.ceil(R / PASSO);
  for (let i = 0; i < pi.N; i += 2) {
    const px = pi.pos[i * 3], py = pi.pos[i * 3 + 1], pz = pi.pos[i * 3 + 2], ci = Math.round((px - x0) / PASSO), cj = Math.round((pz - z0) / PASSO), ag = agua(i), lg = lago.find(l => i >= l.a + 6 && i <= l.b - 6);
    for (let b = Math.max(0, cj - C); b <= Math.min(NZ - 1, cj + C); b++) for (let a = Math.max(0, ci - C); a <= Math.min(NX - 1, ci + C); a++) {
      const dx = x0 + a * PASSO - px, dz = z0 + b * PASSO - pz, d = Math.sqrt(dx * dx + dz * dz); if (d > R) continue; const k = b * NX + a;
      if (d < D[k]) { D[k] = d; S[k] = i; }
      const te = py - 2.7 + Math.max(0, d - 10) * (ag ? .1 : .62); if (te < T[k]) T[k] = te;
      const w = 1 / ((d * d + 60) * (d * d + 60)) * (1 - d / R + .001); W[k] += w; Y[k] += w * ys[i];
      if (lg && d < LG[k]) { LG[k] = d; LY[k] = lg.nivel; }
    }
  }
  // de longe basta uma grade grossa
  const g = 8, NA = Math.ceil(NX / g) + 1, NB = Math.ceil(NZ / g) + 1, DL = new Float32Array(NA * NB), YL = new Float32Array(NA * NB);
  for (let b = 0; b < NB; b++) for (let a = 0; a < NA; a++) { let m = 1e9, w = 0, y = 0; for (let i = 0; i < pi.N; i += 8) { const dx = x0 + a * g * PASSO - pi.pos[i * 3], dz = z0 + b * g * PASSO - pi.pos[i * 3 + 2], d2 = dx * dx + dz * dz; if (d2 < m) m = d2; const q = 1 / (d2 + 3000) ** 2; w += q; y += q * ys[i]; } DL[b * NA + a] = Math.sqrt(m); YL[b * NA + a] = y / w; }
  const bil = (A, a, b) => { const u = a / g, v = b / g, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, k = j * NA + i; return mix(mix(A[k], A[k + 1], s), mix(A[k + NA], A[k + NA + 1], s), t); };
  const H = new Float32Array(n), sd = semente * 13;
  for (let b = 0; b < NZ; b++) for (let a = 0; a < NX; a++) {
    const k = b * NX + a, x = x0 + a * PASSO, z = z0 + b * PASSO; if (D[k] > 80) D[k] = Math.max(80, bil(DL, a, b)); const d = D[k], yl = bil(YL, a, b), seg = W[k] > 0 ? mix(Y[k] / W[k], yl, sm(50, 80, d)) : yl;
    let h;
    if (mundo === 'vale') h = seg - 2.9 + (fbm(x / 46, z / 46, sd) - .5) * 3.4 * sm(4, 30, d) + sm(46, 260, d) * (fbm(x / 150, z / 150, sd + 5) * 62 - 14);
    else if (mundo === 'neve') h = seg - 2.9 + (fbm(x / 40, z / 40, sd) - .5) * 4 * sm(4, 30, d) + sm(40, 280, d) * (crista(x / 210, z / 210, sd + 5) * 150 - 30);
    else if (mundo === 'praia') { const il = fbm(x / 95, z / 95, sd); h = mix(Math.min(seg - 2.5, 1.3) + (fbm(x / 20, z / 20, sd + 2) - .5) * 1.2, -7 + (il - .38) * 34, sm(9, 50, d)) ; h += sm(150, 330, d) * Math.max(0, il - .5) * 130; }
    else if (mundo === 'canion') { const c = fbm(x / 120, z / 120, sd) * .75 + fbm(x / 28, z / 28, sd + 9) * .25, f = sm(20, 70, d), m = c * f + f * .1 + sm(100, 320, d) * .16; h = seg - 2.9 + (fbm(x / 30, z / 30, sd + 3) - .5) * 2.6 + (sm(.47, .5, m) * 17 + sm(.545, .575, m) * 16 + sm(.63, .66, m) * 20) + sm(.47, .7, m) * 8; }
    else if (mundo === 'cidade') h = Math.min(seg - 2.9, 0);
    else { h = Math.min(seg - 2.9, 1) + (fbm(x / 60, z / 60, sd) - .5) * 5 * sm(4, 40, d) + sm(90, 300, d) * crista(x / 170, z / 170, sd + 4) * 46;
      for (let q = 0; q < 2; q++) { const e = q ? 34 : 78, ci = Math.floor(x / e), cj = Math.floor(z / e); for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const r1 = h2(ci + u, cj + v, sd + q), r2 = h2(ci + u, cj + v, sd + 7 + q), rr = e * (.16 + .26 * h2(ci + u, cj + v, sd + 11 + q)), dd = Math.hypot(x - (ci + u + r1) * e, z - (cj + v + r2) * e) / rr; if (dd < 1.5) h += (dd < 1 ? (dd * dd - 1) * .32 + .09 : .09 * (1 - sm(1, 1.5, dd))) * rr * sm(5, 30, d); } } }
    if (LG[k] < 84) { const l = LG[k], nv = LY[k]; h = mix(nv - 2.6 + (fbm(x / 14, z / 14, sd) - .5), Math.max(h, nv + .7 + (l - 44) * .05), sm(26, 44, l + (fbm(x / 24, z / 24, sd + 6) - .5) * 12)); }
    H[k] = Math.min(h, T[k] + (T[k] < 900 ? 0 : 0));
  }
  const le = (A, x, z) => { const u = lim((x - x0) / PASSO, 0, NX - 1.001), v = lim((z - z0) / PASSO, 0, NZ - 1.001), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, k = j * NX + i; return s + t < 1 ? A[k] + (A[k + 1] - A[k]) * s + (A[k + NX] - A[k]) * t : A[k + NX + 1] + (A[k + NX] - A[k + NX + 1]) * (1 - s) + (A[k + 1] - A[k + NX + 1]) * (1 - t); };
  return { x0, z0, NX, NZ, H, D, S, LG, LY, lagos: lago, alt: (x, z) => le(H, x, z), dist: (x, z) => le(D, x, z), lago: (x, z) => le(LG, x, z), seg: (x, z) => S[Math.round((z - z0) / PASSO) * NX + Math.round((x - x0) / PASSO)] || 0 };
}
