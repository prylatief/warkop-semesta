/* =====================================================================
   WARKOP SEMESTA — dunia isometrik yang bisa dijelajahi
   Ruangan digambar isometrik (lantai, meja, bar, parkiran, panggung,
   rooftop). Karakter tetap gaya Asep yang menghadap depan, cuma dibalik
   kiri-kanan pas jalan, biar sama persis dengan video episode.
   Satuan: 1 ubin = 400 x 200 di layar. Lantai atas tampil kalau kamu di sana.
   Pengunjung lain kelihatan lewat Supabase Realtime.
   ===================================================================== */
{
  'use strict';
  const A = window.Asep, WK = window.Warkop, WD = window.WarkopDunia, C = window.WS_CONFIG || {};
  const INK = A.INK, PAL = WK.PAL, shade = A.shade;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = (v) => Math.round(v * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const SW = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const S4 = SW(5), S6 = SW(7), S3 = SW(3);
  const T = (x, y, t, size, fill, w) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter, sans-serif" font-weight="${w || 900}" font-size="${size}" fill="${fill || INK}">${t}</text>`;

  /* ---------- proyeksi isometrik ---------- */
  const HW = 200, HH = 100, ZL = 1300, WH = 1150, BI = 14, BJ = 9;
  const X = (i, j) => (i - j) * HW;
  const Y = (i, j, z) => (i + j) * HH - (z || 0);
  const pt = (i, j, z) => `${n(X(i, j))},${n(Y(i, j, z))}`;
  const poli = (ps, fill, st) => `<path d="M${ps.map((p) => pt(p[0], p[1], p[2])).join(' L')} Z" fill="${fill}" ${st == null ? S3 : st}/>`;
  const datar = (i0, i1, j0, j1, z, fill, st) => poli([[i0, j0, z], [i1, j0, z], [i1, j1, z], [i0, j1, z]], fill, st);
  function kotak(i0, i1, j0, j1, z0, z1, w, o) {
    o = o || {};
    return poli([[i0, j1, z0], [i1, j1, z0], [i1, j1, z1], [i0, j1, z1]], o.kiri || w) +
      poli([[i1, j0, z0], [i1, j1, z0], [i1, j1, z1], [i1, j0, z1]], o.kanan || shade(w, -0.22)) +
      poli([[i0, j0, z1], [i1, j0, z1], [i1, j1, z1], [i0, j1, z1]], o.top || shade(w, 0.14));
  }
  // gambar datar ditempel ke dinding / lantai
  const diI = (i, j, z) => `matrix(1,0.5,0,1,${n(X(i, j))},${n(Y(i, j, z))})`;
  const diJ = (i, j, z) => `matrix(1,-0.5,0,1,${n(X(i, j))},${n(Y(i, j, z))})`;
  const diL = (i, j, z) => `matrix(0.894,0.447,-0.894,0.447,${n(X(i, j))},${n(Y(i, j, z))})`;

  const LANTAI = [
    { i0: -9.6, i1: 30.5, j0: -0.6, j1: 13.6, z: 0 },
    { i0: 0, i1: BI, j0: 0, j1: BJ, z: ZL },
    { i0: 0, i1: BI, j0: 0, j1: BJ, z: ZL * 2 },
  ];
  // tangga: naik dari "bawah" (lantai f) ke "atas" (lantai f+1); anak tangga dari jb ke ja
  const TANGGA = [
    { bawah: [1.0, 9.35], atas: [1.0, 5.65], jb: 9.0, ja: 6.0 },
    { bawah: [1.0, 4.75], atas: [1.0, 0.75], jb: 4.4, ja: 1.2 },
  ];
  const ZONA = [
    ['Parkiran', 22.5, 9.3, 0], ['Teras', 14.6, 5.0, 0], ['Meja Panjang', 8.5, 3.6, 0], ['Etalase', 6.6, 6.35, 0],
    ['Bar', 3.75, 2.8, 0], ['Dapur', 3.7, 0.7, 0], ['Panggung', 8.6, 2.6, 1], ['Rooftop', 7.0, 3.0, 2], ['Toko sebelah', -4.4, 4.8, 0], ['Martabak', 8.0, 12.1, 0],
  ];
  function kursi(no) {
    if (no <= 16) {
      const a = no <= 8, i = 5.0 + ((no - 1) % 8) * 1.15;
      return { i, j: a ? 1.85 : 4.45, f: 0, ti: i, tj: a ? 2.7 : 5.3, w: 1.15, d: 0.6, h: 220, panjang: true, di: i, dj: a ? 3.6 : 6.1 };
    }
    let ti, tj, f, w = 0.62, d = 0.5, h = 200;
    if (no <= 24) { ti = 7.25 + (no - 17) * 0.86; tj = 7.95; f = 0; }
    else if (no <= 30) { ti = 15.7; tj = 1.7 + (no - 25) * 1.45; f = 0; w = 0.7; d = 0.55; }
    else if (no <= 40) { const c = (no - 31) % 5, r = Math.floor((no - 31) / 5); ti = 3.8 + c * 2.1; tj = r ? 7.7 : 5.3; f = 1; w = 0.8; d = 0.6; }
    else { const c = (no - 41) % 5, r = Math.floor((no - 41) / 5); ti = 4.0 + c * 2.1; tj = r ? 7.6 : 5.0; f = 2; w = 0.8; d = 0.6; }
    const dj = no >= 25 && no <= 30 ? tj : tj + d / 2 + 0.45, di = no >= 25 && no <= 30 ? 16.55 : ti;
    return { i: ti, j: tj - d / 2 - 0.32, f, ti, tj, w, d, h, di, dj };
  }
  function slotMotor(no) { const r = Math.floor((no - 1) / 10), c = (no - 1) % 10; return { i: 17.8 + c * 1.07, j: 0.9 + r * 1.95 }; }
  const HALANG = [
    [[-0.2, 14, -0.6, 0], [-0.15, 0, 0, 9], [0, 1.5, 0, 2.4], [2.3, 3.0, 0.5, 5.3], [4.45, 13.65, 1.55, 3.0], [4.45, 13.65, 4.15, 5.6],
      [4.4, 6.2, 7.3, 8.4], [6.85, 13.6, 7.05, 8.2], [0, 2.0, 5.9, 9.05], [15.25, 16.15, 0.95, 9.25], [27.6, 29.3, -0.6, 1.3],
      // toko tetangga di seberang jalan samping: dinding, rak, etalase, ban
      [-9.6, -9.3, -0.6, 9.4], [-9.5, -4.6, 3.05, 3.35], [-9.5, -4.6, 6.25, 6.55],
      [-9.4, -8.7, -0.3, 2.8], [-6.6, -5.9, -0.1, 1.9], [-9.4, -8.7, 3.5, 6.0], [-6.6, -5.9, 3.6, 5.4],
      [-9.4, -8.6, 6.7, 9.2], [-7.3, -5.8, 7.2, 8.0],
      [7.2, 8.8, 12.55, 13.3], [2.8, 3.4, 12.9, 13.5], [20.8, 21.4, 12.9, 13.5], [12.6, 14.4, 12.9, 13.4]],
    [[9.5, 14, 0, 3.6], [0, 2.0, 5.9, 9], [0, 2.0, 1.1, 4.45]],
    [[11.5, 13.7, 0.2, 2.3], [0, 2.0, 1.1, 4.45]],
  ];
  for (let no = 31; no <= 50; no++) { const k = kursi(no); HALANG[k.f].push([k.ti - k.w / 2 - 0.05, k.ti + k.w / 2 + 0.05, k.j - 0.2, k.tj + k.d / 2]); }

  /* ---------- cari jalan (grid 0,5 ubin) ---------- */
  const GRID = LANTAI.map((L, f) => {
    const ni = Math.ceil((L.i1 - L.i0) * 2), nj = Math.ceil((L.j1 - L.j0) * 2), b = new Uint8Array(ni * nj), m = 0.18;
    for (let cj = 0; cj < nj; cj++) for (let ci = 0; ci < ni; ci++) {
      const i = L.i0 + (ci + 0.5) / 2, j = L.j0 + (cj + 0.5) / 2;
      for (const r of HALANG[f]) if (i > r[0] - m && i < r[1] + m && j > r[2] - m && j < r[3] + m) { b[cj * ni + ci] = 1; break; }
    }
    return { L, ni, nj, b };
  });
  function sel(f, i, j) { const g = GRID[f]; return [clamp(Math.floor((i - g.L.i0) * 2), 0, g.ni - 1), clamp(Math.floor((j - g.L.j0) * 2), 0, g.nj - 1)]; }
  function bebas(f, i, j) { const g = GRID[f], L = g.L; if (i < L.i0 || i > L.i1 || j < L.j0 || j > L.j1) return false; const [a, b] = sel(f, i, j); return !g.b[b * g.ni + a]; }
  function lurus(f, a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.ceil(d / 0.2); for (let s = 1; s <= k; s++) if (!bebas(f, a[0] + (b[0] - a[0]) * s / k, a[1] + (b[1] - a[1]) * s / k)) return false; return true; }
  function cariJalan(f, si, sj, ti, tj) {
    const g = GRID[f], ni = g.ni, nj = g.nj, N = ni * nj, ctr = (c) => [g.L.i0 + (c % ni + 0.5) / 2, g.L.j0 + (Math.floor(c / ni) + 0.5) / 2];
    let [a0, b0] = sel(f, si, sj), s0 = b0 * ni + a0;
    if (g.b[s0]) { let best = -1, bd = 1e9; for (let c = 0; c < N; c++) if (!g.b[c]) { const p = ctr(c), d = (p[0] - si) ** 2 + (p[1] - sj) ** 2; if (d < bd) { bd = d; best = c; } } if (best < 0) return []; s0 = best; }
    const prev = new Int32Array(N).fill(-1), q = new Int32Array(N); let qh = 0, qt = 0; q[qt++] = s0; prev[s0] = s0;
    let best = s0, bd = 1e9;
    while (qh < qt) {
      const c = q[qh++], cx = c % ni, cy = (c - cx) / ni, p = ctr(c), d = (p[0] - ti) ** 2 + (p[1] - tj) ** 2;
      if (d < bd) { bd = d; best = c; }
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue; const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= ni || y >= nj) continue;
        const k = y * ni + x; if (g.b[k] || prev[k] >= 0) continue;
        if (dx && dy && (g.b[cy * ni + x] || g.b[y * ni + cx])) continue;
        prev[k] = c; q[qt++] = k;
      }
    }
    const sel2 = []; for (let c = best; c !== s0; c = prev[c]) sel2.push(ctr(c)); sel2.reverse();
    if (bebas(f, ti, tj) && (sel2.length ? lurus(f, sel2[sel2.length - 1], [ti, tj]) : lurus(f, [si, sj], [ti, tj]))) sel2.push([ti, tj]);
    // tarik tali: buang titik yang bisa dilewati lurus
    const out = []; let cur = [si, sj], k = 0;
    while (k < sel2.length) { let far = k; for (let m = sel2.length - 1; m > k; m--) if (lurus(f, cur, sel2[m])) { far = m; break; } out.push(sel2[far]); cur = sel2[far]; k = far + 1; }
    return out;
  }

  /* ---------- waktu WIB ---------- */
  const JAM_UJI = (() => { const m = /[?&]jam=(\d{1,2})/.exec(location.search); return m ? clamp(+m[1], 0, 23) : null; })();
  function jamWIB() {
    if (JAM_UJI != null) return { h: JAM_UJI, m: 0 };
    try {
      const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      return { h: +p.find((x) => x.type === 'hour').value, m: +p.find((x) => x.type === 'minute').value };
    } catch (e) { const d = new Date(Date.now() + 7 * 3600e3); return { h: d.getUTCHours(), m: d.getUTCMinutes() }; }
  }
  function waktuMode(h) { return h >= 19 || h < 5 ? 'malam' : h < 6 ? 'subuh' : h < 17 ? 'siang' : 'senja'; }
  const NAMA_WAKTU = { malam: 'Malam', subuh: 'Subuh', siang: 'Siang', senja: 'Sore' };

  /* ---------- gambar statis ---------- */
  const KAYU = PAL.kayu, KMUDA = PAL.kayuMuda, KTUA = PAL.kayuTua;
  function papan(x, y, w, h, isi, warna) { return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${warna || PAL.hijau}" ${S6}/>${isi}`; }
  function lampu(i, j, z0, zT) {
    const x = n(X(i, j)), y = n(Y(i, j, z0)), yt = n(Y(i, j, zT));
    return `<path d="M${x},${yt} L${x},${y - 34}" stroke="${INK}" stroke-width="4"/>
      <path d="M${x - 14},${y - 38} L${x + 14},${y - 38} L${x + 12},${y - 26} L${x - 12},${y - 26} Z" fill="#3A2A1E" ${S3}/>
      <path d="M${x - 12},${y - 26} L${x + 12},${y - 26} L${x + 46},${y + 6} L${x - 46},${y + 6} Z" fill="${PAL.hijau}" ${S4}/>
      <ellipse cx="${x}" cy="${y + 12}" rx="15" ry="11" fill="#FFF3C4" ${S3}/>`;
  }
  const glow = (i, j, z, r) => `<circle class="glow" cx="${n(X(i, j))}" cy="${n(Y(i, j, z))}" r="${r}" fill="${PAL.lampu}" fill-opacity="0.16"/><circle class="glow" cx="${n(X(i, j))}" cy="${n(Y(i, j, z))}" r="${r * 0.5}" fill="${PAL.lampu}" fill-opacity="0.2"/>`;
  function dinding(z, warna, lubangJ) {
    // dinding belakang (j=0) dan kiri (i=0) + papan horizontal
    let s = poli([[0, 0, z], [BI, 0, z], [BI, 0, z + WH], [0, 0, z + WH]], warna);
    for (let h = 110; h < WH; h += 110) s += `<path d="M${pt(0, 0, z + h)} L${pt(BI, 0, z + h)}" stroke="${shade(warna, -0.2)}" stroke-width="5"/>`;
    s += poli([[0, 0, z], [0, BJ, z], [0, BJ, z + WH], [0, 0, z + WH]], shade(warna, -0.12));
    for (let h = 110; h < WH; h += 110) s += `<path d="M${pt(0, 0, z + h)} L${pt(0, BJ, z + h)}" stroke="${shade(warna, -0.3)}" stroke-width="5"/>`;
    s += poli([[0, 0, z + WH], [BI, 0, z + WH], [BI, -0.18, z + WH], [-0.18, -0.18, z + WH], [-0.18, BJ, z + WH], [0, BJ, z + WH]], KTUA);
    s += poli([[BI, -0.18, z], [BI, 0, z], [BI, 0, z + WH], [BI, -0.18, z + WH]], shade(KTUA, -0.2));
    s += poli([[-0.18, BJ, z], [0, BJ, z], [0, BJ, z + WH], [-0.18, BJ, z + WH]], KTUA);
    return s;
  }
  function lantaiKayu(z, warna, lubang) {
    // lubang = [i0,i1,j0,j1] (tangga), digambar bolong pakai evenodd
    const luar = [[0, 0, z], [BI, 0, z], [BI, BJ, z], [0, BJ, z]];
    let d = `M${luar.map((p) => pt(...p)).join(' L')} Z`;
    if (lubang) { const [a, b, c, e] = lubang; d += ` M${[[a, c, z], [b, c, z], [b, e, z], [a, e, z]].map((p) => pt(...p)).join(' L')} Z`; }
    let s = `<path d="${d}" fill="${warna}" fill-rule="evenodd" ${S4}/>`;
    for (let j = 0.5; j < BJ; j += 0.5) {
      const i0 = lubang && j > lubang[2] && j < lubang[3] ? lubang[1] : 0;
      s += `<path d="M${pt(i0, j, z)} L${pt(BI, j, z)}" stroke="${shade(warna, -0.14)}" stroke-width="4"/>`;
    }
    return s;
  }
  function pelat(z) { return poli([[0, BJ, z - 150], [BI, BJ, z - 150], [BI, BJ, z], [0, BJ, z]], KTUA) + poli([[BI, 0, z - 150], [BI, BJ, z - 150], [BI, BJ, z], [BI, 0, z]], shade(KTUA, -0.2)); }
  function tanggaUrut(f) {
    const t = TANGGA[f], z0 = f * ZL, k = 9, out = [];
    for (let s = 0; s < k; s++) {
      const a = t.jb + (t.ja - t.jb) * s / k, b = t.jb + (t.ja - t.jb) * (s + 1) / k, j0 = Math.min(a, b), j1 = Math.max(a, b);
      out.push({ d: 1.0 + (j0 + j1) / 2, h: kotak(0.2, 1.8, j0, j1, z0, z0 + ZL * (s + 1) / k, KMUDA, { top: shade(KMUDA, 0.2) }) });
    }
    return out;
  }
  function pagar(f, i0, j0, i1, j1, tinggi) {
    const z = f * ZL, L = Math.hypot(i1 - i0, j1 - j0), k = Math.max(1, Math.round(L * 2));
    let s = `<path d="M${pt(i0, j0, z + tinggi)} L${pt(i1, j1, z + tinggi)}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${pt(i0, j0, z + tinggi)} L${pt(i1, j1, z + tinggi)}" stroke="#6E7681" stroke-width="6" stroke-linecap="round"/>`;
    for (let q = 0; q <= k; q++) { const i = i0 + (i1 - i0) * q / k, j = j0 + (j1 - j0) * q / k; s += `<path d="M${pt(i, j, z)} L${pt(i, j, z + tinggi)}" stroke="${INK}" stroke-width="7"/>`; }
    return s;
  }
  function motor(i, j, warna, no, pemilik) {
    const w = warna || '#D64541';
    return `<g class="motor" data-meja="${no}" transform="translate(${n(X(i, j))},${n(Y(i, j, 0))}) scale(0.85)" style="cursor:pointer">
      <ellipse cx="0" cy="6" rx="160" ry="34" fill="#000" fill-opacity="0.22"/>
      <circle cx="-95" cy="-40" r="44" fill="#1E1E22" ${S4}/><circle cx="-95" cy="-40" r="16" fill="#9AA3AD"/>
      <circle cx="95" cy="-40" r="44" fill="#1E1E22" ${S4}/><circle cx="95" cy="-40" r="16" fill="#9AA3AD"/>
      <path d="M-140,-70 Q-130,-140 -40,-140 L40,-140 Q70,-140 80,-110 L120,-70 Q90,-40 60,-60 L-80,-60 Q-120,-40 -140,-70 Z" fill="${w}" ${S4}/>
      <rect x="-70" y="-170" width="110" height="32" rx="14" fill="#2A2A30" ${S4}/>
      <path d="M80,-110 L110,-210 L140,-210" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <rect x="-40" y="-104" width="80" height="34" rx="6" fill="#FFFFFF" ${S4}/><text x="0" y="-78" text-anchor="middle" font-family="Inter,sans-serif" font-weight="900" font-size="24" fill="${INK}">${no}</text>
      <title>Motor meja ${no}${pemilik ? ' · @' + esc(pemilik) : ''}</title></g>`;
  }
  function sepeda(i, j) {
    return `<g class="motor" data-meja="1" transform="translate(${n(X(i, j))},${n(Y(i, j, 0))}) scale(0.85)" style="cursor:pointer"><ellipse cx="0" cy="6" rx="140" ry="30" fill="#000" fill-opacity="0.2"/><circle cx="-80" cy="-50" r="50" fill="none" ${S6}/><circle cx="80" cy="-50" r="50" fill="none" ${S6}/>
      <path d="M-80,-50 L-20,-140 L60,-140 L80,-50 M-20,-140 L10,-50 L60,-140 M60,-140 L70,-180 L100,-180 M-30,-150 L0,-150" fill="none" stroke="#8C3B4A" stroke-width="10" stroke-linecap="round"/>
      <path d="M90,-120 L140,-120 L140,-80 L90,-80 Z" fill="#C49A6C" ${S4}/><title>Sepeda ontel Nenek Lastri</title></g>`;
  }


  /* ---------- toko tetangga (seberang jalan samping) ---------- */
  const TOKO = [
    { j0: -0.6, j1: 3.2, lantai: '#E3CFA8', dinding: '#E8B04A', nama: 'WARUNG BU IJAH', sub: 'Sembako · Jajanan · Es', warna: '#B23A3A' },
    { j0: 3.2, j1: 6.4, lantai: '#D5DEE3', dinding: '#5FA8D3', nama: 'KONTER ABADI', sub: 'Pulsa · Kuota · Aksesoris', warna: '#1F4E79' },
    { j0: 6.4, j1: 9.4, lantai: '#9AA0A8', dinding: '#8A8F96', nama: 'TAMBAL BAN', sub: 'Buka 24 Jam · Isi Angin', warna: '#2A2A30' },
  ];
  function tokoDasar() {
    let s = '';
    for (const t of TOKO) {
      s += datar(-9.5, -4.75, t.j0, t.j1, 0, t.lantai, S3);
      s += poli([[-9.5, t.j0, 0], [-9.5, t.j1, 0], [-9.5, t.j1, 900], [-9.5, t.j0, 900]], t.dinding);
      s += poli([[-9.5, t.j0, 0], [-4.75, t.j0, 0], [-4.75, t.j0, 900], [-9.5, t.j0, 900]], shade(t.dinding, -0.15));
      s += poli([[-9.5, t.j0, 900], [-4.75, t.j0, 900], [-4.75, t.j0 - 0.15, 900], [-9.65, t.j0 - 0.15, 900], [-9.65, t.j1, 900], [-9.5, t.j1, 900]], shade(t.dinding, -0.35));
      const w = (t.j1 - t.j0 - 0.5) * 200;
      s += `<g transform="${diJ(-9.5, t.j1 - 0.25, 860)}">${papan(0, 0, w, 190, T(w / 2, 92, t.nama, 66, '#FFFFFF') + T(w / 2, 154, t.sub, 36, PAL.kuning, 800), t.warna)}</g>`;
    }
    s += poli([[-9.5, 9.4, 0], [-4.75, 9.4, 0], [-4.75, 9.4, 900], [-9.5, 9.4, 900]], 'none', 'stroke="none"');
    return s;
  }
  function tokoUrut() {
    const o = [], add = (d, h) => o.push({ d, h });
    const titik = (i0, i1, j0, j1, z, warna) => { let h = ''; for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) { const i = i0 + (i1 - i0) * (a + 0.5) / 3, j = j0 + (j1 - j0) * (b + 0.5) / 4; h += `<rect x="${n(X(i, j) - 16)}" y="${n(Y(i, j, z) - 34)}" width="32" height="34" rx="5" fill="${warna[(a + b) % warna.length]}" ${S3}/>`; } return h; };
    // warung: rak penuh barang + meja kasir + toples
    for (let q = 0; q < 3; q++) { const j0 = -0.3 + q * 1.03, j1 = j0 + 1.03; add(-9.05 + (j0 + j1) / 2, kotak(-9.4, -8.7, j0, j1, 0, 620, '#9C6A3F', { top: KMUDA }) + titik(-9.3, -8.8, j0, j1, 620, ['#D64541', '#F2B705', '#2F80ED', '#2F7D4F'])); }
    for (let q = 0; q < 2; q++) { const j0 = -0.1 + q * 1.0, j1 = j0 + 1.0; add(-6.25 + (j0 + j1) / 2, kotak(-6.6, -5.9, j0, j1, 0, 300, KAYU, { top: KMUDA }) + (q ? `<g transform="translate(${n(X(-6.25, 1.4))},${n(Y(-6.25, 1.4, 300))})"><rect x="-34" y="-80" width="68" height="80" rx="12" fill="rgba(220,240,250,0.8)" ${S3}/><circle cx="-10" cy="-30" r="12" fill="#E8892B"/><circle cx="12" cy="-24" r="12" fill="#D9A24A"/></g>` : '')); }
    // konter: etalase kaca + rak hp
    for (let q = 0; q < 2; q++) { const j0 = 3.5 + q * 1.25, j1 = j0 + 1.25; add(-9.05 + (j0 + j1) / 2, kotak(-9.4, -8.7, j0, j1, 0, 560, '#E9EEF3') + titik(-9.3, -8.8, j0, j1, 560, ['#2A2A30', '#5B5F97', '#2F80ED'])); }
    for (let q = 0; q < 2; q++) { const j0 = 3.6 + q * 0.9, j1 = j0 + 0.9; add(-6.25 + (j0 + j1) / 2, kotak(-6.6, -5.9, j0, j1, 0, 160, '#9AA3AD') + kotak(-6.55, -5.95, j0 + 0.05, j1 - 0.05, 160, 300, '#BFE6F5', { top: 'rgba(221,243,251,0.6)', kiri: 'rgba(191,230,245,0.6)', kanan: 'rgba(160,205,225,0.6)' })); }
    // tambal ban: tumpukan ban, kompresor, motor yang lagi ditambal
    for (const [i, j] of [[-9.0, 7.0], [-9.0, 7.9], [-9.0, 8.8]]) add(i + j, `<g transform="translate(${n(X(i, j))},${n(Y(i, j, 0))})">${[0, 1, 2, 3].map((k) => `<ellipse cx="0" cy="${-30 - k * 62}" rx="78" ry="34" fill="#1E1E22" ${S4}/><ellipse cx="0" cy="${-30 - k * 62}" rx="34" ry="14" fill="#55595F"/>`).join('')}</g>`);
    add(-6.55 + 7.6, kotak(-7.3, -6.8, 7.25, 7.95, 0, 330, '#D64541') + `<path d="M${pt(-6.8, 7.6, 160)} Q${pt(-6.0, 8.6, 40)} ${pt(-5.6, 7.9, 0)}" fill="none" stroke="${INK}" stroke-width="8"/>`);
    add(-6.1 + 8.4, motor(-6.1, 8.4, '#2F80ED', '', '').replace(/data-meja="[^"]*"/, '').replace(/<title>[^<]*<\/title>/, '<title>Motor lagi ditambal</title>').replace(/style="cursor:pointer"/, ''));
    // gerobak martabak di trotoar seberang
    add(8.0 + 12.95, `<g transform="translate(${n(X(8.0, 12.95))},${n(Y(8.0, 12.95, 0))})"><circle cx="-110" cy="-50" r="50" fill="#1E1E22" ${S4}/><circle cx="110" cy="-50" r="50" fill="#1E1E22" ${S4}/><rect x="-190" y="-330" width="380" height="250" rx="16" fill="#F2B705" ${S6}/><rect x="-170" y="-300" width="340" height="110" rx="10" fill="#FFF3C4" ${S4}/>${T(0, -228, 'MARTABAK', 54, '#B23A3A')}<rect x="-150" y="-470" width="300" height="140" rx="10" fill="rgba(220,240,250,0.7)" ${S4}/><path d="M-200,-470 L200,-470 L170,-540 L-170,-540 Z" fill="#B23A3A" ${S4}/></g>`);
    // pohon + bangku di trotoar seberang
    for (const [i, j] of [[3.1, 13.2], [21.1, 13.2]]) add(i + j, `<g transform="translate(${n(X(i, j))},${n(Y(i, j, 0))})"><rect x="-22" y="-360" width="44" height="360" fill="#6B4A2E" ${S4}/><circle cx="0" cy="-470" r="170" fill="#2F7D4F" ${S6}/><circle cx="-90" cy="-380" r="110" fill="#3B8F5C" ${S4}/><circle cx="100" cy="-400" r="120" fill="#3B8F5C" ${S4}/></g>`);
    add(13.5 + 13.15, kotak(12.6, 14.4, 12.95, 13.35, 110, 160, KMUDA) + kotak(12.7, 12.85, 13.05, 13.25, 0, 110, KTUA) + kotak(14.15, 14.3, 13.05, 13.25, 0, 110, KTUA));
    return o;
  }
  function tokoAtas() {
    let s = '';
    for (const t of TOKO) {
      const pts = [[-4.75, t.j0, 980], [-4.75, t.j1, 980], [-4.75, t.j1, 900], [-4.75, t.j0, 900]];
      s += poli(pts, '#F4E6CC');
      const k = Math.round((t.j1 - t.j0) * 2);
      for (let q = 0; q < k; q += 2) { const a = t.j0 + (t.j1 - t.j0) * q / k, b = t.j0 + (t.j1 - t.j0) * (q + 1) / k; s += poli([[-4.75, a, 980], [-4.75, b, 980], [-4.75, b, 900], [-4.75, a, 900]], t.warna, 'stroke="none"'); }
      s += poli(pts, 'none');
      s += lampu(-7.2, (t.j0 + t.j1) / 2, 760, 900);
    }
    return s;
  }
  function tokoGlow() { return TOKO.map((t) => glow(-7.2, (t.j0 + t.j1) / 2, 740, 300)).join(''); }

  // langit, kota, matahari/bulan (paling belakang)
  const BX0 = -5000, BX1 = 6400, BY0 = -3900, BY1 = 4700;
  function langit() {
    let s = `<defs><linearGradient id="dLangit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--l1)"/><stop offset="1" style="stop-color:var(--l2)"/></linearGradient></defs>`;
    s += `<rect x="${BX0}" y="${BY0}" width="${BX1 - BX0}" height="${BY1 - BY0}" fill="url(#dLangit)"/>`;
    let bt = ''; for (let q = 0; q < 110; q++) { const x = BX0 + (q * 977) % (BX1 - BX0), y = BY0 + 100 + ((q * 431) % 4600); bt += `<circle cx="${x}" cy="${y}" r="${4 + (q % 3) * 2}" fill="#FFFFFF"/>`; }
    s += `<g class="bintang">${bt}</g>`;
    s += `<g class="bulan"><circle cx="4300" cy="500" r="150" fill="#FFF6D8"/><circle cx="4370" cy="460" r="135" fill="var(--l1)"/></g>`;
    s += `<g class="matahari"><circle cx="4300" cy="500" r="170" fill="#FFD36B" ${S6}/></g>`;
    let kota = '';
    for (let q = 0; q < 40; q++) {
      const x = BX0 + q * 290, h = 700 + ((q * 263) % 1100), bawah = 1500;
      kota += `<rect x="${x}" y="${bawah - h}" width="${240 + (q % 3) * 40}" height="${h}" fill="var(--kota)"/>`;
      for (let w = 0; w < 6; w++) kota += `<rect class="jendela" x="${x + 40 + (w % 2) * 110}" y="${bawah - h + 80 + Math.floor(w / 2) * 170}" width="60" height="80" fill="#FFD36B"/>`;
    }
    s += kota;
    return s;
  }

  // lantai 0: jalan, parkiran, teras, lantai warkop, dinding
  function dasar0() {
    let s = '';
    s += datar(-10, 31.5, 9.6, 12.4, 0, '#2B2F36', 'stroke="none"');
    s += datar(-4.2, -0.2, -0.6, 9.6, 0, '#30343B', 'stroke="none"');
    s += `<path d="M${pt(-10, 11, 0)} L${pt(31.5, 11, 0)}" stroke="${PAL.kuning}" stroke-width="14" stroke-dasharray="130 110"/>`;
    s += `<path d="M${pt(-2.2, -0.6, 0)} L${pt(-2.2, 9.6, 0)}" stroke="#E9EDF2" stroke-width="12" stroke-dasharray="110 110" stroke-opacity="0.7"/>`;
    for (let q = 0; q < 7; q++) s += datar(-3.9 + q * 0.5, -3.65 + q * 0.5, 9.75, 10.95, 0, '#E9EDF2', 'stroke="none" fill-opacity="0.8"');
    s += datar(-10, 31.5, 12.4, 13.6, 0, '#8D939C', S3);
    s += datar(-4.2, 31, 9.0, 9.6, 0, '#8D939C', S3);
    s += datar(-4.75, -4.2, -0.6, 9.0, 0, '#A3A9B1', S3);
    s += tokoDasar();
    s += datar(17, 31, -0.6, 9.0, 0, '#4A4F58', S3);
    for (let no = 1; no <= 50; no++) {
      const p = slotMotor(no);
      s += datar(p.i - 0.45, p.i + 0.45, p.j - 0.8, p.j + 0.8, 0, 'none', 'stroke="#9AA0A9" stroke-width="6"');
      s += `<text transform="${diL(p.i - 0.25, p.j + 0.72, 0)}" font-family="Inter,sans-serif" font-weight="900" font-size="64" fill="#E9EDF2" fill-opacity="0.6">${no}</text>`;
    }
    s += `<text transform="${diL(18.4, 10.55, 0)}" font-family="Inter,sans-serif" font-weight="900" font-size="120" fill="#E9EDF2" fill-opacity="0.75">PARKIRAN WARKOP</text>`;
    s += datar(14, 17, -0.6, 9.0, 0, KMUDA, S4);
    for (let i = 14.5; i < 17; i += 0.5) s += `<path d="M${pt(i, -0.6, 0)} L${pt(i, 9.0, 0)}" stroke="${shade(KMUDA, -0.18)}" stroke-width="4"/>`;
    s += `<text transform="${diL(14.25, 0.2, 0)}" font-family="Inter,sans-serif" font-weight="900" font-size="110" fill="${PAL.krem}" fill-opacity="0.8">TERAS</text>`;
    s += lantaiKayu(0, KMUDA);
    s += dinding(0, '#A8774A');
    // papan di dinding belakang
    s += `<g transform="${diI(4.6, 0, 1040)}">${papan(0, 0, 1000, 230, T(500, 120, 'WARKOP SEMESTA', 100, '#FFFFFF') + T(500, 196, 'BUKA 24 JAM', 52, PAL.kuning, 800))}</g>`;
    s += `<g transform="${diI(9.95, 0, 1010)}">${papan(0, 0, 420, 420, T(210, 80, 'MENU', 64, PAL.krem) +
      [['Kopi Hitam', '5rb'], ['Kopi Susu', '8rb'], ['Es Teh', '4rb'], ['Gorengan', '1rb']].map(([a, b], q) => `<text x="30" y="${160 + q * 70}" font-family="Inter,sans-serif" font-weight="800" font-size="40" fill="${PAL.krem}">${a}</text><text x="390" y="${160 + q * 70}" text-anchor="end" font-family="Inter,sans-serif" font-weight="800" font-size="40" fill="${PAL.kuning}">${b}</text>`).join(''), '#24402F')}</g>`;
    s += `<g transform="${diI(12.35, 0, 990)}">${papan(0, 0, 300, 340, T(150, 70, 'PAPAN BON', 42) + [0, 1, 2, 3].map((q) => `<rect x="${30 + (q % 2) * 130}" y="${110 + Math.floor(q / 2) * 110}" width="105" height="90" fill="#FFFDF6" stroke="${INK}" stroke-width="3"/><circle cx="${82 + (q % 2) * 130}" cy="${118 + Math.floor(q / 2) * 110}" r="8" fill="#D64541"/>`).join(''), '#C49A6C')}</g>`;
    s += `<g transform="${diJ(0, 2.55, 1010)}">${papan(0, 0, 400, 130, T(200, 90, 'DAPUR', 70, '#FFF3C4'), '#B23A3A')}</g>`;
    s += `<g transform="${diJ(0, 8.6, 1060)}">${papan(0, 0, 480, 120, T(240, 80, 'TANGGA ↑', 60, '#FFF3C4'), KTUA)}</g>`;
    return s;
  }
  function urut0() {
    const o = [];
    const add = (d, h) => o.push({ d, h });
    // dapur: kompor + wajan + uap
    add(0.75 + 0.6, kotak(0, 1.5, 0, 1.2, 0, 450, '#9AA3AD'));
    add(0.75 + 1.8, kotak(0, 1.5, 1.2, 2.4, 0, 450, '#9AA3AD') + `<g transform="translate(${n(X(0.75, 1.5))},${n(Y(0.75, 1.5, 450))})"><path d="M-70,0 Q0,60 70,0 Z" fill="#2A2A30" ${S4}/><path d="M60,-6 L130,-26" stroke="${INK}" stroke-width="12" stroke-linecap="round"/></g><g class="uap" transform="translate(${n(X(0.75, 1.5))},${n(Y(0.75, 1.5, 450))})"><circle cx="0" cy="-90" r="34" fill="#FFFFFF" fill-opacity="0.6"/><circle cx="24" cy="-170" r="46" fill="#FFFFFF" fill-opacity="0.4"/></g>`);
    // meja bar (dipotong per ubin biar urutan gambar benar)
    for (let q = 0; q < 5; q++) { const j0 = 0.5 + q * 0.96, j1 = j0 + 0.96; add(2.65 + (j0 + j1) / 2, kotak(2.3, 3.0, j0, j1, 0, 280, KAYU, { top: KMUDA })); }
    if (WD && WD.espresso) add(2.65 + 1.95, `<g transform="translate(${n(X(2.65, 1.75))},${n(Y(2.65, 1.75, 280))}) scale(0.65)">${WD.espresso(-100, 0, { t: 0 })}</g>`);
    add(2.65 + 4.7, `<g transform="translate(${n(X(2.65, 4.55))},${n(Y(2.65, 4.55, 280))})">${papan(-80, -86, 160, 70, T(0, -36, 'KASIR', 36, '#FFF3C4'))}</g>`);
    // meja panjang A & B
    for (let no = 1; no <= 16; no++) { const k = kursi(no); add(k.ti + k.tj, `<g data-meja="${no}" style="cursor:pointer">${kotak(k.ti - 0.575, k.ti + 0.575, k.tj - 0.3, k.tj + 0.3, 0, 220, KAYU, { top: KMUDA })}</g>`); }
    // etalase gorengan
    add(5.3 + 7.85, kotak(4.4, 6.2, 7.3, 8.4, 0, 250, KAYU, { top: KMUDA }) +
      [[4.75, 7.6], [5.15, 7.7], [5.55, 7.6], [5.9, 7.75], [4.9, 8.05], [5.35, 8.1], [5.8, 8.05]].map(([i, j], q) => `<ellipse cx="${n(X(i, j))}" cy="${n(Y(i, j, 262))}" rx="34" ry="18" fill="${q % 2 ? '#D9A24A' : '#C98A2E'}" ${S3}/>`).join('') +
      kotak(4.45, 6.15, 7.35, 8.35, 250, 420, '#BFE6F5', { top: 'rgba(221,243,251,0.55)', kiri: 'rgba(191,230,245,0.55)', kanan: 'rgba(160,205,225,0.55)' }) +
      `<text transform="${diI(4.55, 8.4, 70)}" x="170" y="0" text-anchor="middle" font-family="Inter,sans-serif" font-weight="900" font-size="48" fill="${PAL.kuning}">GORENGAN</text>`);
    // tiang depan
    // tangga ke lantai 1
    o.push(...tanggaUrut(0));
    // pos satpam
    add(28.45 + 0.35, kotak(27.7, 29.2, -0.5, 1.2, 0, 600, '#E9EEF3') + kotak(27.6, 29.3, -0.6, 1.3, 600, 660, '#1F2A44') +
      `<g transform="${diI(27.75, 1.2, 560)}"><rect x="30" y="0" width="220" height="70" rx="10" fill="#1F2A44" ${S4}/>${T(140, 52, 'POS', 46, '#FFFFFF')}<rect x="60" y="110" width="160" height="150" fill="#9FD3F0" ${S4}/><rect class="jendela" x="60" y="110" width="160" height="150" fill="#FFD36B" fill-opacity="0.5"/></g>`);
    // pot tanaman teras
    o.push(...tokoUrut());
    for (const [i, j] of [[14.4, 0.0], [16.7, 8.6]]) add(i + j, `<g transform="translate(${n(X(i, j))},${n(Y(i, j, 0))})"><path d="M-50,0 L-60,-90 L60,-90 L50,0 Z" fill="#B5523A" ${S4}/><path d="M0,-90 Q-80,-200 -40,-260 M0,-90 Q10,-240 30,-290 M0,-90 Q70,-190 80,-240" fill="none" stroke="#2F7D4F" stroke-width="26" stroke-linecap="round"/></g>`);
    return o;
  }
  function atas0() {
    let s = '';
    for (const [i, j] of [[6.0, 3.3], [9.2, 3.3], [12.4, 3.3], [6.0, 6.3], [9.2, 6.3], [12.4, 6.3], [3.8, 2.2]]) s += lampu(i, j, 880, WH);
    return s + tokoAtas();
  }
  function glow0() {
    let s = '';
    for (const [i, j] of [[6.0, 3.3], [9.2, 3.3], [12.4, 3.3], [6.0, 6.3], [9.2, 6.3], [12.4, 6.3], [3.8, 2.2]]) s += glow(i, j, 860, 260);
    s += glow(28.4, 1.4, 500, 420) + tokoGlow();
    return s;
  }

  // lantai 1: panggung akustik
  function dasar1() {
    const z = ZL;
    let s = pelat(z) + lantaiKayu(z, '#9C6A3F', [0, 2, 6, 9]) + dinding(z, '#8E5A35');
    s += datar(0.15, 1.85, 6.0, 8.95, z, 'rgba(20,10,5,0.35)', 'stroke="none"');
    // tirai merah di dinding belakang
    for (const i0 of [9.55, 13.25]) s += `<g transform="${diI(i0, 0, z + 1120)}"><path d="M0,0 L140,0 Q100,500 150,960 L-10,960 Q40,500 0,0 Z" fill="#B23A3A" ${S6}/></g>`;
    s += `<g transform="${diI(10.35, 0, z + 1060)}">${papan(0, 0, 560, 150, T(280, 98, 'PANGGUNG AKUSTIK', 58, '#FFD9A0'), '#5C2A2A')}</g>`;
    s += `<g transform="${diJ(0, 4.2, z + 1060)}">${papan(0, 0, 520, 120, T(260, 80, 'ROOFTOP ↑', 60, '#FFF3C4'), KTUA)}</g>`;
    return s;
  }
  function urut1() {
    const z = ZL, o = [], add = (d, h) => o.push({ d, h });
    add(11.75 + 1.8, kotak(9.5, 14, 0, 3.6, z, z + 150, '#6B2E2E', { top: '#8A3B3B' }));
    add(13.35 + 0.6 + 0.01, kotak(13.0, 13.7, 0.3, 0.9, z + 150, z + 470, '#2A2A30'));
    add(11.0 + 1.8 + 0.02, `<g transform="translate(${n(X(11.0, 1.8))},${n(Y(11.0, 1.8, z + 150))})"><path d="M0,0 L0,-430" stroke="#2A2A30" stroke-width="10"/><path d="M-60,0 L60,0" stroke="#2A2A30" stroke-width="10"/><rect x="-16" y="-480" width="32" height="60" rx="14" fill="#9AA3AD" ${S4}/></g>`);
    add(12.6 + 1.5 + 0.02, `<g transform="translate(${n(X(12.6, 1.5))},${n(Y(12.6, 1.5, z + 150))}) rotate(-14)"><path d="M0,-90 Q-90,-90 -90,-20 Q-90,40 0,40 Q90,40 90,-20 Q90,-90 0,-90 Z" fill="${PAL.oren}" ${S6}/><circle cx="0" cy="-20" r="26" fill="${INK}"/><rect x="-14" y="-420" width="28" height="330" fill="${KTUA}" ${S4}/></g>`);
    o.push(...tanggaUrut(1));
    add(2.0 + 7.5, pagar(1, 2.0, 6.0, 2.0, 9.0, 260));
    return o;
  }
  const LAMPU1 = [[5.0, 4.2], [8.2, 4.2], [11.4, 4.2], [5.0, 6.6], [8.2, 6.6], [11.4, 6.6], [11.6, 2.0]];
  function atas1() { return LAMPU1.map(([i, j]) => lampu(i, j, ZL + 880, ZL + WH)).join(''); }
  function glow1() { return LAMPU1.map(([i, j]) => glow(i, j, ZL + 860, 260)).join(''); }

  // lantai 2: rooftop
  function dasar2() {
    const z = ZL * 2;
    let s = pelat(z);
    const luar = [[0, 0, z], [BI, 0, z], [BI, BJ, z], [0, BJ, z]], lb = [[0, 1.2, z], [2, 1.2, z], [2, 4.4, z], [0, 4.4, z]];
    s += `<path d="M${luar.map((p) => pt(...p)).join(' L')} Z M${lb.map((p) => pt(...p)).join(' L')} Z" fill="#C9774E" fill-rule="evenodd" ${S4}/>`;
    for (let q = 1; q < BI; q++) s += `<path d="M${pt(q, q < 2 ? 4.4 : 0, z)} L${pt(q, BJ, z)}" stroke="#A85E3B" stroke-width="4"/>${q < 2 ? `<path d="M${pt(q, 0, z)} L${pt(q, 1.2, z)}" stroke="#A85E3B" stroke-width="4"/>` : ''}`;
    for (let q = 1; q < BJ; q++) s += `<path d="M${pt(q > 1.2 && q < 4.4 ? 2 : 0, q, z)} L${pt(BI, q, z)}" stroke="#A85E3B" stroke-width="4"/>`;
    s += datar(0.15, 1.85, 1.2, 4.35, z, 'rgba(20,10,5,0.35)', 'stroke="none"');
    s += pagar(2, 0, 0, BI, 0, 300) + pagar(2, 0, 0, 0, BJ, 300);
    s += `<text transform="${diL(4.6, 0.35, z)}" font-family="Inter,sans-serif" font-weight="900" font-size="150" fill="${PAL.kuning}" fill-opacity="0.75">ROOFTOP</text>`;
    return s;
  }
  function urut2() {
    const z = ZL * 2, o = [], add = (d, h) => o.push({ d, h });
    add(12.6 + 1.25, `<g transform="translate(${n(X(12.6, 1.25))},${n(Y(12.6, 1.25, z))}) scale(0.95)"><rect x="-150" y="-560" width="300" height="420" rx="40" fill="#E9EEF3" ${S6}/><path d="M-120,-140 L-140,0 M120,-140 L140,0 M-130,-70 L130,-70" stroke="${INK}" stroke-width="14"/></g>`);
    add(2.0 + 2.8, pagar(2, 2.0, 1.2, 2.0, 4.4, 260));
    add(1.0 + 4.4, pagar(2, 0, 4.4, 2.0, 4.4, 260));
    for (let q = 0; q < BI; q++) add(q + 0.5 + BJ + 0.4, pagar(2, q, BJ, q + 1, BJ, 220));
    for (let q = 0; q < BJ; q++) add(BI + q + 0.5 + 0.4, pagar(2, BI, q, BI, q + 1, 220));
    for (const [i, j] of [[13.4, 8.4], [0.5, 8.5]]) add(i + j, `<g transform="translate(${n(X(i, j))},${n(Y(i, j, z))})"><path d="M-50,0 L-60,-90 L60,-90 L50,0 Z" fill="#B5523A" ${S4}/><path d="M0,-90 Q-80,-200 -40,-260 M0,-90 Q10,-240 30,-290 M0,-90 Q70,-190 80,-240" fill="none" stroke="#2F7D4F" stroke-width="26" stroke-linecap="round"/></g>`);
    return o;
  }
  const BOHLAM = (() => {
    const z = ZL * 2, out = [], tiang = [[0, BJ], [0, 0], [BI, 0], [BI, BJ]];
    for (let s = 0; s < 3; s++) { const [a, b] = [tiang[s], tiang[s + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.round(L * 1.4); for (let q = 0; q <= k; q++) { const t = q / k; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z + 900 - Math.sin(t * Math.PI * Math.round(L / 3.5)) ** 2 * 140]); } }
    return out;
  })();
  function atas2() {
    let s = `<path d="M${BOHLAM.map((p) => pt(...p)).join(' L')}" fill="none" stroke="${INK}" stroke-width="5"/>`;
    for (const [i, j] of [[0, BJ], [0, 0], [BI, 0], [BI, BJ]]) s += `<path d="M${pt(i, j, ZL * 2)} L${pt(i, j, ZL * 2 + 920)}" stroke="${INK}" stroke-width="10"/>`;
    for (const p of BOHLAM) s += `<circle cx="${n(X(p[0], p[1]))}" cy="${n(Y(p[0], p[1], p[2]) + 16)}" r="15" fill="#FFE9A6" ${S3}/>`;
    return s;
  }
  function glow2() { return BOHLAM.map((p) => `<circle class="glow" cx="${n(X(p[0], p[1]))}" cy="${n(Y(p[0], p[1], p[2]) + 16)}" r="60" fill="${PAL.lampu}" fill-opacity="0.32"/>`).join(''); }

  /* ---------- karakter → frame jalan ---------- */
  const DEFS = new Map(); let defsEl;
  function frameJalan(k) {
    if (k === 4) return {};
    const ph = k * Math.PI / 2 + Math.PI / 4, sn = Math.sin(ph);
    return { legLift: [Math.max(0, sn) * 24, Math.max(0, -sn) * 24], legSwing: [sn * 6, sn * 6], armOffset: { L: [sn * 16, 0], R: [-sn * 16, 0] } };
  }
  function siapkanFrame(key, opsi) {
    if (DEFS.has(key)) return key;
    let s = '';
    for (let k = 0; k < 5; k++) {
      const o = Object.assign({}, opsi, frameJalan(k), { uid: key + 'f' + k, noShadow: true });
      s += `<g id="${key}-${k}"><g transform="translate(-200,-600)">${A.group(o)}</g></g>`;
    }
    defsEl.insertAdjacentHTML('beforeend', s);
    DEFS.set(key, true);
    return key;
  }
  function opsiDariAvatar(av) { const app = window.WS_APP; return app ? app.keOpsiAsep(av) : Object.assign({}, av, { noShadow: true }); }
  function hashAv(av) { return 'av' + Math.abs([...JSON.stringify(av || {})].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)).toString(36); }

  /* ---------- lapisan + urutan gambar ---------- */
  let svg, wrap, URUT = [], LT = [], GL = [];
  const STATIK = [[], [], []], DINAMIS = [[], [], []];
  const dep = (el) => (el._d !== undefined ? el._d : (el._d = parseFloat(el.getAttribute('data-d')) || 0));
  function bangunUrut(f) {
    const items = STATIK[f].concat(DINAMIS[f]).sort((a, b) => a.d - b.d);
    URUT[f].innerHTML = items.map((x) => `<g data-d="${n(x.d * 1000) / 1000}">${x.h}</g>`).join('');
    for (const a of AKTOR) if (a.g === f) sisipkan(a);
  }
  function sisipkan(a) {
    const L = URUT[a.g]; let ref = null;
    for (const c of L.children) if (c !== a.el && dep(c) > a.d) { ref = c; break; }
    L.insertBefore(a.el, ref);
  }
  function geserUrut(a) {
    const el = a.el, P = el.parentNode; if (!P) return;
    let p = el.previousElementSibling; while (p && dep(p) > a.d) { P.insertBefore(el, p); p = el.previousElementSibling; }
    let q = el.nextElementSibling; while (q && dep(q) < a.d) { P.insertBefore(q, el); q = el.nextElementSibling; }
  }
  function pindahLapis(a, g) { a.g = g; sisipkan(a); }

  /* ---------- aktor ---------- */
  const SPEED = 1.7, SKALA = 0.8;
  const AKTOR = [];
  function buatAktor(o) {
    const a = Object.assign({ i: 5, j: 5, z: 0, f: 0, path: [], dir: 1, frame: -1, t0: Math.random() * 10, s: SKALA, label: '', moving: false, wait: 0 }, o);
    a.z = a.f * ZL; a.g = a.f; a.d = a.i + a.j;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'aktor' + (a.cls ? ' ' + a.cls : ''));
    if (a.npc) { g.dataset.npc = a.npc; g.style.cursor = 'pointer'; }
    g.innerHTML = `<ellipse cx="0" cy="2" rx="${n(110 * a.s)}" ry="${n(34 * a.s)}" fill="#000" fill-opacity="0.2"/><g class="badan" transform="scale(${a.s})"><use href="#${a.key}-4"/></g>${a.label ? `<g class="label" transform="translate(0,${n(-700 * a.s)})"><rect x="-${a.label.length * 17 + 24}" y="-40" width="${a.label.length * 34 + 48}" height="56" rx="28" fill="${a.labelBg || '#FFF8EC'}" ${S4}/><text x="0" y="0" text-anchor="middle" font-family="Inter,sans-serif" font-weight="900" font-size="34" fill="${INK}">${esc(a.label)}</text></g>` : ''}<g class="gelembung"></g>`;
    a.el = g; g._d = a.d; a.badan = g.querySelector('.badan'); a.use = g.querySelector('use'); a.bubble = g.querySelector('.gelembung');
    AKTOR.push(a); sisipkan(a); tempatkan(a, 0);
    return a;
  }
  function hapusAktor(a) { a.el.remove(); const k = AKTOR.indexOf(a); if (k >= 0) AKTOR.splice(k, 1); }
  function gantiKarakter(a, key) { a.key = key; a.frame = -1; }
  function rencana(a, ti, tj, tf) {
    tf = clamp(tf | 0, 0, 2);
    const wp = []; let f = a.f, ci = a.i, cj = a.j;
    const jalanDi = (ff, i, j) => { for (const p of cariJalan(ff, ci, cj, i, j)) wp.push({ i: p[0], j: p[1], z: ff * ZL }); };
    while (f !== tf) {
      if (tf > f) { const t = TANGGA[f]; jalanDi(f, t.bawah[0], t.bawah[1]); wp.push({ i: t.bawah[0], j: t.bawah[1], z: f * ZL }); wp.push({ i: t.atas[0], j: t.atas[1], z: (f + 1) * ZL, f: f + 1 }); [ci, cj] = t.atas; f++; }
      else { const t = TANGGA[f - 1]; jalanDi(f, t.atas[0], t.atas[1]); wp.push({ i: t.atas[0], j: t.atas[1], z: f * ZL }); wp.push({ i: t.bawah[0], j: t.bawah[1], z: (f - 1) * ZL, f: f - 1 }); [ci, cj] = t.bawah; f--; }
    }
    jalanDi(f, ti, tj);
    a.path = wp; a.wait = 0;
  }
  function gelembung(a, teks, dtk) {
    const w = Math.min(900, teks.length * 30 + 80), y = -760 * a.s - 80;
    a.bubble.innerHTML = `<g transform="translate(0,${n(y)})"><rect x="${-w / 2}" y="-70" width="${w}" height="100" rx="40" fill="#FFFFFF" ${S4}/><path d="M-20,28 L0,64 L20,28 Z" fill="#FFFFFF" ${S4}/><rect x="-24" y="20" width="48" height="12" fill="#FFFFFF"/><text x="0" y="-6" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="38" fill="${INK}">${esc(teks)}</text></g>`;
    clearTimeout(a.bt); a.bt = setTimeout(() => { a.bubble.innerHTML = ''; }, (dtk || 3) * 1000);
  }
  function tempatkan(a, bob) {
    a.el.setAttribute('transform', `translate(${n(X(a.i, a.j))},${n(Y(a.i, a.j, a.z) + bob)})`);
    if (a.dir !== a.lastDir) { a.lastDir = a.dir; a.badan.setAttribute('transform', `scale(${a.dir * a.s},${a.s})`); }
  }
  function langkah(a, dt, now) {
    if (a.wait > 0) a.wait -= dt;
    let moving = false;
    if (a.path.length && a.wait <= 0) {
      const p = a.path[0], di = p.i - a.i, dj = p.j - a.j, dz = (p.z - a.z) / ZL * 1.4, d = Math.hypot(di, dj, dz), st = (a.speed || SPEED) * dt;
      const sx = di - dj; if (Math.abs(sx) > 0.01) a.dir = sx > 0 ? 1 : -1;
      if (p.f != null && p.f > a.f && a.g !== p.f) pindahLapis(a, p.f);
      if (d <= st) {
        a.i = p.i; a.j = p.j; a.z = p.z;
        if (p.f != null) { a.f = p.f; if (a.g !== a.f) pindahLapis(a, a.f); }
        a.path.shift(); if (!a.path.length && a.tiba) a.tiba(a);
      } else { const k = st / d; a.i += di * k; a.j += dj * k; a.z += (p.z - a.z) * k; }
      moving = true;
    }
    const fr = moving ? Math.floor((now / 1000 + a.t0) * 7) % 4 : 4;
    if (fr !== a.frame) { a.frame = fr; a.use.setAttribute('href', `#${a.key}-${fr}`); }
    const bob = moving ? -Math.abs(Math.sin((now / 1000 + a.t0) * 7 * Math.PI / 2)) * 12 * a.s : 0;
    if (moving || a.moving) tempatkan(a, bob);
    const d = a.i + a.j + 0.001;
    if (Math.abs(d - a.d) > 0.01) { a.d = d; a.el._d = d; geserUrut(a); }
    a.moving = moving;
  }

  /* ---------- pelanggan duduk, meja, motor (dari data peta) ---------- */
  const warnaStatus = (t) => (t && (t.status === 'aktif' || t.status === 'karakter') ? '#7FD9A0' : t && t.status === 'menunggu' ? PAL.kuning : '#FFF8EC');
  function renderPelanggan() {
    const app = window.WS_APP, peta = app && app.S.peta;
    DINAMIS[0] = []; DINAMIS[1] = []; DINAMIS[2] = [];
    for (let no = 1; no <= 50; no++) {
      const t = peta ? peta.meja[no - 1] : null, k = kursi(no), z = k.f * ZL, L = DINAMIS[k.f];
      // bangku
      L.push({ d: k.i + k.j - 0.01, h: kotak(k.i - 0.16, k.i + 0.16, k.j - 0.13, k.j + 0.13, z, z + 150, '#7A4B2A') });
      if (t && (t.status === 'aktif' || t.status === 'karakter')) {
        const o = t.status === 'karakter' ? { preset: t.karakter, uid: 'dk' + no, noShadow: true } : Object.assign(opsiDariAvatar(t.avatar), { uid: 'dk' + no });
        L.push({ d: k.i + k.j + 0.01, h: `<g class="duduk" data-meja="${no}" transform="translate(${n(X(k.i, k.j))},${n(Y(k.i, k.j, z + 44))}) scale(0.7)" style="cursor:pointer"><g transform="translate(-200,-600)" clip-path="url(#dDuduk)">${A.group(o)}</g></g>` });
      }
      if (!k.panjang) L.push({ d: k.ti + k.tj, h: `<g data-meja="${no}" style="cursor:pointer">${kotak(k.ti - k.w / 2, k.ti + k.w / 2, k.tj - k.d / 2, k.tj + k.d / 2, z, z + k.h, KAYU, { top: KMUDA })}</g>` });
      const mx = n(X(k.ti, k.tj + k.d / 2)), my = n(Y(k.ti, k.tj + k.d / 2, z + k.h + 40));
      L.push({ d: k.ti + k.tj + k.d / 2 + 0.02, h: `<g data-meja="${no}" style="cursor:pointer"><circle cx="${mx}" cy="${my}" r="34" fill="${warnaStatus(t)}" ${S4}/>${T(mx, my + 12, no, 32)}</g>` });
      if (t && t.status === 'aktif') { const p = slotMotor(no); DINAMIS[0].push({ d: p.i + p.j + 0.3, h: motor(p.i, p.j, (t.avatar && t.avatar.topColor) || ['#D64541', '#2F80ED', '#2F7D4F', '#F2B705', '#5B5F97'][no % 5], no, t.username) }); }
      if (t && t.status === 'karakter') { const p = slotMotor(no); DINAMIS[0].push({ d: p.i + p.j + 0.3, h: sepeda(p.i, p.j) }); }
    }
    DINAMIS[0].push({ d: 5.3 + 7.85 + 0.02, h: `<g data-npc="kucing" transform="translate(${n(X(5.25, 7.85))},${n(Y(5.25, 7.85, 420))}) scale(0.85)" style="cursor:pointer">${WK.cat({ mode: modeKucing || 'duduk', t: 0.3 })}<g class="kb"></g></g>` });
    for (let f = 0; f < 3; f++) bangunUrut(f);
  }

  /* ---------- NPC ---------- */
  const KATA = {
    sinta: ['Meja nomor berapa? Komen dulu, baru ngopi.', 'Aduh, bon siapa lagi ini...', 'Selamat datang di Warkop Semesta!'],
    asep: ['Permisi, gorengan anget!', 'Awas, nampan penuh nih.', 'Kopinya meja berapa ya tadi?'],
    komar: ['Kopi signature, Kak?', 'Ini bukan sachet, ini seni.', 'Latte art-nya lagi belajar.'],
    bimo: ['Motor aman, saya jaga.', 'Helmnya jangan ditinggal ya.', 'Parkir yang rapi, Mas!'],
    kucing: ['Miaw.', 'Mrrr...', 'Zzz...'],
    ijah: ['Mau beli apa, Nak?', 'Es teh plastik dua ribu.', 'Kopi sachet abis, beli di warkop sebelah aja.'],
    konter: ['Pulsa berapa, Kak?', 'Kuota lagi promo nih.', 'Casing HP-nya mau yang mana?'],
    tambal: ['Bocor halus, Mas.', 'Lima belas menit beres.', 'Sambil nunggu, ngopi dulu di seberang.'],
    martabak: ['Manis apa telor?', 'Martabak keju cokelat, best seller.', 'Antre dulu ya, Kak.'],
    warga: ['Sore, Mas!', 'Warkopnya rame ya.', 'Numpang lewat.'],
  };
  const NPC = {};
  const RUMAH_ASEP = [3.75, 3.6];
  function lepasNPC() {
    NPC.komar = buatAktor({ key: siapkanFrame('npc-komar', { preset: 'komar' }), i: 1.75, j: 3.3, npc: 'komar' });
    NPC.sinta = buatAktor({ key: siapkanFrame('npc-sinta', { preset: 'sinta' }), i: 3.75, j: 0.9, npc: 'sinta', speed: 1.2 });
    NPC.asep = buatAktor({ key: siapkanFrame('npc-asep', { preset: 'asep_warkop' }), i: RUMAH_ASEP[0], j: RUMAH_ASEP[1], npc: 'asep', speed: 2.0 });
    NPC.bimo = buatAktor({ key: siapkanFrame('npc-bimo', { preset: 'bimo' }), i: 18.0, j: 10.2, npc: 'bimo', s: SKALA * 1.06, speed: 1.0 });
    NPC.sinta.tiba = (a) => { rencana(a, 3.75, a.j < 3 ? 6.3 : 0.9, 0); a.wait = 3 + Math.random() * 3; };
    NPC.bimo.tiba = (a) => { rencana(a, a.i > 23 ? 18.0 : 28.6, 10.2, 0); a.wait = 2 + Math.random() * 2; };
    NPC.asep.tiba = (a) => {
      if (a.f === 0 && Math.hypot(a.i - RUMAH_ASEP[0], a.j - RUMAH_ASEP[1]) < 0.3) {
        const app = window.WS_APP, aktif = app && app.S.peta ? app.S.peta.meja.filter((m) => m.status === 'aktif' || m.status === 'karakter') : [];
        const no = aktif.length && Math.random() < 0.8 ? aktif[Math.floor(Math.random() * aktif.length)].no : 1 + Math.floor(Math.random() * 30);
        const k = kursi(no); rencana(a, k.di, k.dj, k.f);
      } else rencana(a, RUMAH_ASEP[0], RUMAH_ASEP[1], 0);
      a.wait = 1.6;
    };
    NPC.ijah = buatAktor({ key: siapkanFrame('npc-ijah', { preset: 'lastri', headColor: '#3B7A57', topColor: '#E8892B', acc: [], prop: 'none', wrinkles: false, hair: '#2B1D14', pose: 'auto' }), i: -7.3, j: 0.9, npc: 'ijah' });
    NPC.konter = buatAktor({ key: siapkanFrame('npc-konter', { preset: 'nongkrong', topColor: '#2F80ED', pose: 'auto' }), i: -7.3, j: 4.5, npc: 'konter' });
    NPC.tambal = buatAktor({ key: siapkanFrame('npc-tambal', { preset: 'mancing', prop: 'none', pose: 'auto' }), i: -5.5, j: 8.9, npc: 'tambal' });
    NPC.martabak = buatAktor({ key: siapkanFrame('npc-martabak', { preset: 'anak_kos', pose: 'auto' }), i: 8.0, j: 12.6, npc: 'martabak' });
    NPC.warga = buatAktor({ key: siapkanFrame('npc-warga', { preset: 'santri', pose: 'auto' }), i: -3.0, j: 13.0, npc: 'warga', speed: 1.1 });
    NPC.warga.tiba = (a) => { rencana(a, a.i > 10 ? -3.0 : 29.5, 13.0, 0); a.wait = 3 + Math.random() * 4; };
    rencana(NPC.sinta, 3.75, 6.3, 0); rencana(NPC.bimo, 28.6, 10.2, 0); NPC.asep.tiba(NPC.asep); rencana(NPC.warga, 29.5, 13.0, 0);
  }
  let modeKucing = '';
  function renderKucing(mode) { if (mode === modeKucing) return; modeKucing = mode; renderPelanggan(); }
  let kucingBubbleT;
  function gelembungKucing(t) {
    const b = URUT[0].querySelector('[data-npc="kucing"] .kb'); if (!b) return;
    b.innerHTML = `<g transform="translate(0,-260)"><rect x="-110" y="-60" width="220" height="90" rx="40" fill="#FFFFFF" ${S4}/><text x="0" y="0" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="40" fill="${INK}">${esc(t)}</text></g>`;
    clearTimeout(kucingBubbleT); kucingBubbleT = setTimeout(() => { b.innerHTML = ''; }, 2500);
  }

  /* ---------- pemain ---------- */
  let aku = null, avAku = null;
  const KEY_TAMU = 'ws_tamu_av_v1';
  function avatarAku() {
    const app = window.WS_APP;
    const k = app && app.S.mine && app.S.mine.find((x) => x.status === 'aktif') || app && app.S.mine && app.S.mine.find((x) => x.status === 'menunggu');
    if (k && k.avatar) return { av: k.avatar, meja: k.status === 'aktif' ? k.meja : null };
    let av = null; try { av = JSON.parse(localStorage.getItem(KEY_TAMU) || 'null'); } catch (e) {}
    if (!av) {
      const ps = ['anak_kos', 'nongkrong', 'kuliah', 'santri', 'mancing', 'kondangan'];
      av = Object.assign({}, A.PRESETS[ps[Math.floor(Math.random() * ps.length)]]); delete av.pose;
      try { localStorage.setItem(KEY_TAMU, JSON.stringify(av)); } catch (e) {}
    }
    return { av, meja: null };
  }
  function pasangAku() {
    const { av } = avatarAku();
    const h = hashAv(av);
    if (aku && avAku === h) return false;
    avAku = h;
    const key = siapkanFrame('me' + h, opsiDariAvatar(av));
    if (!aku) aku = buatAktor({ key, i: 14.6, j: 8.7, label: namaLabel(), labelBg: PAL.kuning, cls: 'aku' });
    else gantiKarakter(aku, key);
    return true;
  }
  function namaLabel() { const u = window.WS_NAMA && window.WS_NAMA.get(); return u ? '@' + u.slice(0, 18) : 'Kamu'; }
  function gantiLabel(a, teks) {
    const g = a.el.querySelector('.label'); if (!g) return;
    g.querySelector('text').textContent = teks;
    const r = g.querySelector('rect'); r.setAttribute('x', -(teks.length * 17 + 24)); r.setAttribute('width', teks.length * 34 + 48);
  }
  let lantaiTampil = -1;
  function aturTampil() {
    let f = aku.f; const p = aku.path[0]; if (p && p.f != null && p.f > f) f = p.f;
    if (f === lantaiTampil) return; lantaiTampil = f;
    for (let q = 0; q < 3; q++) { const on = q <= f; LT[q].style.display = on ? '' : 'none'; GL[q].style.display = on ? '' : 'none'; LT[q].style.opacity = q < f ? '0.45' : ''; GL[q].style.opacity = q < f ? '0.4' : ''; }
  }

  /* ---------- kamera ----------
     Ikut karakter (pan halus + lihat ke depan arah jalan), bisa digeser bebas
     (seret), dan bisa di-zoom (cubit di layar penuh, Ctrl/trackpad + scroll, tombol +/-). */
  const VIEW_H = 3000, ZMIN = 0.55, ZMAX = 1.9;
  const kam = { x: 0, y: 0 }; let vbLama = '';
  let vw = 1500, vh = VIEW_H, asp = 0.6, zoom = 1, zoomMau = 1, depan = 0, bebasKam = null, seret = false;
  function ukur() { const r = svg.getBoundingClientRect(); asp = r.width / Math.max(1, r.height); vh = VIEW_H / zoom; vw = vh * asp; }
  function jepit(cx, cy) { return [vw >= BX1 - BX0 ? (BX0 + BX1) / 2 : clamp(cx, BX0 + vw / 2, BX1 - vw / 2), vh >= BY1 - BY0 ? (BY0 + BY1) / 2 : clamp(cy, BY0 + vh / 2, BY1 - vh / 2)]; }
  function aturZoom(z) { zoomMau = clamp(z, ZMIN, ZMAX); tutupHint(); }
  function tombolIkut() { const b = $('btnIkut'); if (b) b.hidden = !bebasKam; if (bebasKam) tutupHint(); }
  function lepasBebas() { if (bebasKam) { bebasKam = null; tombolIkut(); } }
  function kamera(dt, paksa) {
    zoom += (zoomMau - zoom) * (paksa || seret ? 1 : 1 - Math.pow(0.0004, dt));
    vh = VIEW_H / zoom; vw = vh * asp;
    let tx, ty;
    if (bebasKam) { [bebasKam.x, bebasKam.y] = jepit(bebasKam.x, bebasKam.y); tx = bebasKam.x; ty = bebasKam.y; }
    else {
      const w = aku.path[0], sx = w ? (w.i - w.j) - (aku.i - aku.j) : 0, arah = Math.abs(sx) > 0.1 ? Math.sign(sx) : 0;
      depan += (arah * vw * 0.14 - depan) * (paksa ? 1 : 1 - Math.pow(0.08, dt));
      [tx, ty] = jepit(X(aku.i, aku.j) + depan, Y(aku.i, aku.j, aku.z) - vh * 0.2);
    }
    const k = paksa || seret ? 1 : 1 - Math.pow(0.002, dt);
    kam.x += (tx - kam.x) * k; kam.y += (ty - kam.y) * k;
    const vb = `${n(kam.x - vw / 2)} ${n(kam.y - vh / 2)} ${n(vw)} ${n(vh)}`;
    if (vb !== vbLama) { vbLama = vb; svg.setAttribute('viewBox', vb); }
  }

  /* ---------- input ---------- */
  function keDunia(e) {
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    const m = svg.getScreenCTM(); if (!m) return null;
    return p.matrixTransform(m.inverse());
  }
  function dariLayar(p) {
    for (let f = Math.max(0, lantaiTampil); f >= 0; f--) {
      const L = LANTAI[f], a = p.x / HW, b = (p.y + L.z) / HH, i = (a + b) / 2, j = (b - a) / 2;
      if (i >= L.i0 && i <= L.i1 && j >= L.j0 && j <= L.j1) return { i, j, f };
    }
    return null;
  }
  let hint = true;
  function tutupHint() { if (hint) { hint = false; const h = $('duniaHint'); if (h) h.hidden = true; } }
  function jalanKe(i, j, f) { lepasBebas(); rencana(aku, i, j, f); kirimGerak(); tutupHint(); }
  let arahTahan = null, tahanT = 0;
  function pasangInput() {
    let down = null; const jari = new Map(); let cubit = null;
    const skala = () => vw / Math.max(1, svg.getBoundingClientRect().width);
    svg.addEventListener('pointerdown', (e) => {
      jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (jari.size === 2) { const [a, b] = [...jari.values()]; cubit = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: zoomMau }; down = null; return; }
      down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: e.target, geser: false };
    });
    svg.addEventListener('pointermove', (e) => {
      if (!jari.has(e.pointerId)) return;
      jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (cubit && jari.size >= 2) { const [a, b] = [...jari.values()]; aturZoom(cubit.z * Math.hypot(a.x - b.x, a.y - b.y) / cubit.d); seret = true; return; }
      if (!down) return;
      if (!down.geser && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 14) {
        down.geser = true; if (!bebasKam) { bebasKam = { x: kam.x, y: kam.y }; tombolIkut(); }
        try { svg.setPointerCapture(e.pointerId); } catch (er) {}
      }
      if (down.geser) { const s = skala(); bebasKam.x -= (e.clientX - down.lx) * s; bebasKam.y -= (e.clientY - down.ly) * s; seret = true; }
      down.lx = e.clientX; down.ly = e.clientY;
    });
    const selesai = (e) => { jari.delete(e.pointerId); if (jari.size < 2) cubit = null; if (!jari.size) seret = false; };
    svg.addEventListener('pointercancel', (e) => { selesai(e); down = null; });
    svg.addEventListener('pointerup', (e) => {
      selesai(e);
      if (!down) return; const d = down; down = null;
      if (d.geser) return;
      const app = window.WS_APP, tg = d.t;
      const mj = tg.closest && tg.closest('[data-meja]');
      if (mj && app && app.S.peta) return app.detailMeja(parseInt(mj.dataset.meja, 10));
      const np = tg.closest && tg.closest('[data-npc]');
      if (np) { const id = np.dataset.npc, L = KATA[id] || ['...']; const t = L[Math.floor(Math.random() * L.length)]; if (id === 'kucing') return gelembungKucing(modeKucing === 'tidur' ? 'Zzz...' : t); return gelembung(NPC[id], t, 3.2); }
      const p = keDunia(e); if (!p) return;
      const q = dariLayar(p); if (q) jalanKe(q.i, q.j, q.f);
    });
    svg.addEventListener('wheel', (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) >= Math.abs(e.deltaX)) { e.preventDefault(); aturZoom(zoomMau * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015))); return; }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); if (!bebasKam) { bebasKam = { x: kam.x, y: kam.y }; tombolIkut(); } bebasKam.x += e.deltaX * skala(); }
    }, { passive: false });
    for (const b of document.querySelectorAll('[data-zoom]')) b.addEventListener('click', () => aturZoom(zoomMau * (b.dataset.zoom === 'masuk' ? 1.25 : 0.8)));
    $('btnIkut').addEventListener('click', () => { lepasBebas(); });
    // ◀ ▶ ditahan = jalan ke kiri/kanan layar; ▲ ▼ = pindah lantai
    const stop = () => { if (!arahTahan) return; arahTahan = null; if (!aku.path.some((w) => w.f != null)) aku.path = []; kirimGerak(); };
    for (const b of document.querySelectorAll('[data-gerak]')) {
      const g = b.dataset.gerak;
      if (g === 'kiri' || g === 'kanan') {
        const ar = g === 'kanan' ? [0.707, -0.707] : [-0.707, 0.707];
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); arahTahan = ar; tahanT = 0; tutupHint(); lepasBebas(); });
        for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, stop);
        b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jalanKe(aku.i + ar[0] * 1.6, aku.j + ar[1] * 1.6, aku.f); } });
      } else b.addEventListener('click', () => { const tf = clamp(aku.f + (g === 'naik' ? 1 : -1), 0, 2); if (tf === aku.f) return; const z = ZONA.find((x) => x[3] === tf) || ZONA[2]; jalanKe(z[1], z[2], tf); });
    }
    $('zonaChip').innerHTML = ZONA.map(([nm, i, j, f]) => `<button type="button" data-zi="${i}" data-zj="${j}" data-zf="${f}">${nm}</button>`).join('');
    $('zonaChip').addEventListener('click', (e) => { const b = e.target.closest('[data-zi]'); if (b) jalanKe(+b.dataset.zi, +b.dataset.zj, +b.dataset.zf); });
    document.addEventListener('keydown', (e) => {
      const tg = e.target; if (tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable)) return;
      if (!$('lembar').hidden || !$('panel').hidden || !$('sambut').hidden) return;
      const m = { ArrowLeft: [-1.1, 1.1], ArrowRight: [1.1, -1.1], ArrowUp: [-1.1, -1.1], ArrowDown: [1.1, 1.1] }[e.key];
      if (m) jalanKe(aku.i + m[0], aku.j + m[1], aku.f);
      else if (e.key === 'PageUp') jalanKe(aku.i, aku.j, aku.f + 1); else if (e.key === 'PageDown') jalanKe(aku.i, aku.j, aku.f - 1);
      else if (e.key === '+' || e.key === '=') aturZoom(zoomMau * 1.25); else if (e.key === '-' || e.key === '_') aturZoom(zoomMau * 0.8);
      else return; e.preventDefault();
    });
    $('btnPenuh').addEventListener('click', () => {
      const on = !wrap.classList.contains('penuh'); wrap.classList.toggle('penuh', on); document.body.classList.toggle('kunci', on);
      $('btnPenuh').textContent = on ? 'Tutup' : 'Layar penuh'; setTimeout(() => { ukur(); kamera(0, true); }, 50);
    });
  }
  function tahan(dt) {
    if (!arahTahan) return; tahanT -= dt; if (tahanT > 0) return; tahanT = 0.25;
    rencana(aku, aku.i + arahTahan[0] * 1.4, aku.j + arahTahan[1] * 1.4, aku.f); kirimGerak();
  }

  /* ---------- siang / malam ---------- */
  const LANGIT = { malam: ['#0E1430', '#26305C', '#1A2140'], subuh: ['#3B3F7A', '#E8A87C', '#4A4F7A'], siang: ['#7EC8F2', '#D8F0FF', '#9BB3C9'], senja: ['#F28C5B', '#FFD08A', '#8A6A7A'] };
  let modeLama = '';
  function aturWaktu() {
    const { h, m } = jamWIB(), md = waktuMode(h);
    $('jamWIB').textContent = `${NAMA_WAKTU[md]} · ${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')} WIB`;
    if (md === modeLama) return; modeLama = md;
    const L = LANGIT[md]; svg.style.setProperty('--l1', L[0]); svg.style.setProperty('--l2', L[1]); svg.style.setProperty('--kota', L[2]);
    svg.setAttribute('class', 'dunia ' + md);
    renderKucing(md === 'malam' || md === 'subuh' ? 'tidur' : 'duduk');
  }

  /* ---------- pengunjung lain (Supabase Realtime) ---------- */
  const LAIN = new Map();
  let client = null, chan = null, rtStatus = 'mati', lastKirim = 0, kirimT = 0, lastTrack = 0;
  const MY_ID = (() => { try { let v = sessionStorage.getItem('ws_rt_id'); if (!v) { v = Math.random().toString(36).slice(2, 12); sessionStorage.setItem('ws_rt_id', v); } return v; } catch (e) { return Math.random().toString(36).slice(2, 12); } })();
  function avBersih(av) { const app = window.WS_APP; if (!app || !app.S.opsi || !av || typeof av !== 'object') return null; try { return app.saring(av); } catch (e) { return null; } }
  function avKirim() { const a = avatarAku().av; return avBersih(a) || {}; }
  function angkaOk(v, a, b) { return typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : null; }
  function tulisOnline() {
    const el = $('onlineN');
    if (rtStatus !== 'nyala') { el.textContent = rtStatus === 'nyambung' ? 'Nyambung…' : 'Mode sendiri'; return; }
    el.textContent = `${LAIN.size + 1} orang di warkop`;
  }
  function muatScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  async function mulaiRealtime() {
    if (chan || !C.supabaseUrl || !C.supabaseKey || /localhost/.test(C.supabaseUrl)) { tulisOnline(); return; }
    rtStatus = 'nyambung'; tulisOnline();
    try { if (!window.supabase) await muatScript('js/vendor/supabase-2.120.0.js'); } catch (e) { rtStatus = 'mati'; tulisOnline(); return; }
    if (!client) client = window.supabase.createClient(C.supabaseUrl, C.supabaseKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, realtime: { params: { eventsPerSecond: 4 } } });
    chan = client.channel('warkop-lobby-iso', { config: { presence: { key: MY_ID }, broadcast: { self: false, ack: false } } });
    chan.on('presence', { event: 'sync' }, sinkron)
      .on('presence', { event: 'join' }, ({ key }) => { if (key !== MY_ID) setTimeout(() => kirimGerak(true), 300 + Math.random() * 1500); })
      .on('broadcast', { event: 'gerak' }, ({ payload }) => terimaGerak(payload))
      .subscribe(async (st) => {
        if (st === 'SUBSCRIBED') { rtStatus = 'nyala'; tulisOnline(); await trackAku(true); kirimGerak(true); }
        else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') { rtStatus = 'mati'; tulisOnline(); }
      });
  }
  async function trackAku(paksa) {
    if (!chan || rtStatus !== 'nyala') return;
    const now = Date.now(); if (!paksa && now - lastTrack < 10000) return; lastTrack = now;
    try { await chan.track({ av: avKirim(), i: n(aku.i), j: n(aku.j), f: aku.f }); } catch (e) {}
  }
  function hentikanRealtime() {
    if (!chan) return; try { client.removeChannel(chan); } catch (e) {}
    chan = null; rtStatus = 'mati'; for (const a of LAIN.values()) hapusAktor(a); LAIN.clear(); tulisOnline();
  }
  function posisiAman(f, i, j) { const L = LANTAI[f]; return [clamp(i, L.i0, L.i1), clamp(j, L.j0, L.j1)]; }
  function sinkron() {
    const st = chan.presenceState(); const ada = new Set();
    for (const [key, metas] of Object.entries(st)) {
      if (key === MY_ID || !Array.isArray(metas) || !metas.length) continue;
      if (ada.size >= 30) break;
      ada.add(key);
      if (LAIN.has(key)) continue;
      const mt = metas[metas.length - 1] || {};
      const av = avBersih(mt.av) || {};
      const f = Math.round(angkaOk(mt.f, 0, 2) || 0);
      const [i, j] = posisiAman(f, angkaOk(mt.i, -5, 40) == null ? 14.6 : mt.i, angkaOk(mt.j, -5, 40) == null ? 8.7 : mt.j);
      const a = buatAktor({ key: siapkanFrame('rt' + hashAv(av), opsiDariAvatar(av)), i, j, f, cls: 'lain', s: SKALA * 0.97 });
      LAIN.set(key, a);
    }
    for (const [key, a] of LAIN) if (!ada.has(key)) { hapusAktor(a); LAIN.delete(key); }
    tulisOnline();
  }
  function terimaGerak(p) {
    if (!p || typeof p.id !== 'string' || p.id.length > 20) return;
    const a = LAIN.get(p.id); if (!a) return;
    const f = angkaOk(p.f, 0, 2), tf = angkaOk(p.tf, 0, 2), i = angkaOk(p.i, -5, 40), j = angkaOk(p.j, -5, 40), ti = angkaOk(p.ti, -5, 40), tj = angkaOk(p.tj, -5, 40);
    if (f == null || tf == null || i == null || j == null || ti == null || tj == null) return;
    const fi = Math.round(f), tfi = Math.round(tf);
    const [ci, cj] = posisiAman(fi, i, j);
    if (fi !== a.f || Math.hypot(ci - a.i, cj - a.j) > 3) { a.f = fi; a.i = ci; a.j = cj; a.z = fi * ZL; a.path = []; pindahLapis(a, fi); tempatkan(a, 0); }
    const [xi, xj] = posisiAman(tfi, ti, tj);
    rencana(a, xi, xj, tfi);
  }
  function kirimGerak(paksa) {
    if (!chan || rtStatus !== 'nyala') return;
    const jeda = LAIN.size > 15 ? 4000 : 1500, now = Date.now();
    const go = () => {
      lastKirim = Date.now(); kirimT = 0;
      let tf = aku.f; for (const w of aku.path) if (w.f != null) tf = w.f;
      const tujuan = aku.path.length ? aku.path[aku.path.length - 1] : aku;
      chan.send({ type: 'broadcast', event: 'gerak', payload: { id: MY_ID, i: n(aku.i), j: n(aku.j), f: aku.f, ti: n(tujuan.i), tj: n(tujuan.j), tf } }).catch(() => {});
    };
    if (paksa || now - lastKirim >= jeda) go();
    else if (!kirimT) kirimT = setTimeout(go, jeda - (now - lastKirim));
  }

  /* ---------- mulai ---------- */
  let jalan = false, lastT = 0, terlihat = true, sembunyiSejak = 0;
  function loop(t) {
    if (!jalan) return;
    const dt = Math.min(0.05, (t - lastT) / 1000 || 0); lastT = t;
    tahan(dt);
    for (const a of AKTOR) langkah(a, dt, t);
    aturTampil();
    kamera(dt);
    requestAnimationFrame(loop);
  }
  function nyalakan() { if (jalan || !terlihat || document.hidden) return; jalan = true; lastT = performance.now(); requestAnimationFrame(loop); }
  function matikan() { jalan = false; }

  function init() {
    wrap = $('duniaWrap'); svg = $('dunia'); if (!svg || !A || !WK) return;
    let h = `<defs id="dDefs" aria-hidden="true"><clipPath id="dDuduk"><rect x="-40" y="-120" width="480" height="540"/></clipPath></defs><g aria-hidden="true">${langit()}</g>`;
    const D = [dasar0, dasar1, dasar2], AT = [atas0, atas1, atas2], G = [glow0, glow1, glow2];
    for (let f = 0; f < 3; f++) h += `<g id="lt${f}"><g aria-hidden="true">${D[f]()}</g><g id="urut${f}"></g><g aria-hidden="true">${AT[f]()}</g></g>`;
    h += `<rect class="gelap" x="${BX0}" y="${BY0}" width="${BX1 - BX0}" height="${BY1 - BY0}" fill="#0B1030" pointer-events="none"/>`;
    for (let f = 0; f < 3; f++) h += `<g id="gl${f}" aria-hidden="true" pointer-events="none">${G[f]()}</g>`;
    svg.innerHTML = h;
    defsEl = $('dDefs');
    for (let f = 0; f < 3; f++) { URUT[f] = $('urut' + f); LT[f] = $('lt' + f); GL[f] = $('gl' + f); }
    STATIK[0] = urut0(); STATIK[1] = urut1(); STATIK[2] = urut2();
    aturWaktu(); setInterval(aturWaktu, 30000);
    renderPelanggan();
    lepasNPC(); pasangAku(); aturTampil(); ukur(); kamera(0, true); pasangInput();
    new ResizeObserver(() => { ukur(); kamera(0, true); }).observe(svg);
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { terlihat = es[0].isIntersecting; if (terlihat) nyalakan(); else matikan(); }).observe(wrap);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { matikan(); sembunyiSejak = Date.now(); setTimeout(() => { if (document.hidden && Date.now() - sembunyiSejak >= 110000) hentikanRealtime(); }, 120000); }
      else { nyalakan(); if (!chan) mulaiRealtime(); }
    });
    document.addEventListener('ws:nama', () => { if (aku) gantiLabel(aku, namaLabel()); });
    document.addEventListener('ws:data', () => { renderPelanggan(); if (pasangAku()) trackAku(true); if (!chan) mulaiRealtime(); });
    tulisOnline(); nyalakan();
    if (window.WS_APP && window.WS_APP.S.peta) { renderPelanggan(); mulaiRealtime(); }
  }
  init();
}
