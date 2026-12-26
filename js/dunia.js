/* =====================================================================
   WARKOP SEMESTA — dunia 2D yang bisa dijelajahi
   Satuan dunia = satuan karakter Asep (tinggi badan 640). Kamera = viewBox.
   Lantai 0: parkiran, pos satpam, teras, meja panjang, etalase, bar, dapur.
   Lantai 1: panggung akustik. Lantai 2: rooftop. Tangga di ujung kanan.
   Pengunjung lain yang lagi buka web kelihatan lewat Supabase Realtime
   (presence buat siapa yang online, broadcast buat tujuan jalan).
   ===================================================================== */
{
  'use strict';
  const A = window.Asep, WK = window.Warkop, WD = window.WarkopDunia, C = window.WS_CONFIG || {};
  const INK = A.INK, PAL = WK.PAL, shade = A.shade;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = (v) => Math.round(v * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const S4 = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const S6 = `stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;
  const T = (x, y, t, size, fill, w) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter, sans-serif" font-weight="${w || 900}" font-size="${size}" fill="${fill || INK}">${t}</text>`;

  /* ---------- geometri ---------- */
  const W = 13000, GH = 4000, VIEW_H = 2450;
  const FY = [3750, 2500, 1250];                 // garis kaki tiap lantai
  const FX = [[120, 12420], [4980, 12420], [4980, 12420]];
  const SEG = [{ a: [12470, FY[0]], b: [12880, FY[1]] }, { a: [12880, FY[1]], b: [12470, FY[2]] }];
  const ZONA = [
    ['Parkiran', 1700, 0], ['Teras', 4300, 0], ['Meja Panjang', 6600, 0], ['Etalase', 9200, 0],
    ['Bar', 10750, 0], ['Dapur', 11850, 0], ['Panggung', 6000, 1], ['Rooftop', 8200, 2],
  ];
  function kursi(no) {
    if (no <= 16) return { x: 5160 + (no - 1) * 190, f: 0 };
    if (no <= 24) return { x: 8830 + (no - 17) * 172, f: 0 };
    if (no <= 30) return { x: 3880 + (no - 25) * 170, f: 0 };
    if (no <= 40) return { x: 6250 + (no - 31) * 610, f: 1 };
    return { x: 5250 + (no - 41) * 720, f: 2 };
  }
  function slotMotor(no) {
    const r = Math.floor((no - 1) / 10), c = (no - 1) % 10;
    return { x: 260 + c * 320 + r * 26, y: FY[0] - 250 + r * 58, s: 0.6 + r * 0.075 };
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

  /* ---------- gambar latar (statis) ---------- */
  function lampu(x, top, y) { return `<g class="lampu"><path d="M${x},${top} L${x},${y - 40}" stroke="${INK}" stroke-width="5"/>
      <circle class="glow" cx="${x}" cy="${y + 30}" r="260" fill="${PAL.lampu}" opacity="0.16"/><circle class="glow" cx="${x}" cy="${y + 20}" r="130" fill="${PAL.lampu}" opacity="0.22"/>
      <path d="M${x - 18},${y - 46} L${x + 18},${y - 46} L${x + 15},${y - 30} L${x - 15},${y - 30} Z" fill="#3A2A1E" ${S4}/>
      <path d="M${x - 15},${y - 30} L${x + 15},${y - 30} L${x + 60},${y + 10} L${x - 60},${y + 10} Z" fill="${PAL.hijau}" ${S4}/>
      <ellipse cx="${x}" cy="${y + 16}" rx="20" ry="15" fill="#FFF3C4" ${S4}/></g>`; }
  function papan(x, y, w, h, isi, warna) { return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${warna || PAL.hijau}" ${S6}/>${isi}`; }
  function planks(x, y, w, h, base, step) {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${base}"/>`;
    for (let j = y + step; j < y + h; j += step) s += `<path d="M${x},${j} L${x + w},${j}" stroke="${shade(base, -0.22)}" stroke-width="6"/>`;
    return s;
  }
  function mejaKecil(x, y) {
    return `<path d="M${x - 70},${y - 200} L${x + 70},${y - 200} L${x + 60},${y - 175} L${x - 60},${y - 175} Z" fill="${PAL.kayuMuda}" ${S6}/>
      <rect x="${x - 50}" y="${y - 178}" width="100" height="118" fill="${PAL.kayu}" ${S6}/>`;
  }

  function latar() {
    let s = `<defs>
      <linearGradient id="dLangit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--l1)"/><stop offset="1" style="stop-color:var(--l2)"/></linearGradient>
    </defs>`;
    s += `<rect width="${W}" height="${GH}" fill="url(#dLangit)"/>`;
    // bintang + bulan + matahari
    let bt = ''; for (let i = 0; i < 90; i++) { const x = (i * 977) % W, y = 80 + ((i * 431) % 2300); bt += `<circle cx="${x}" cy="${y}" r="${4 + (i % 3) * 2}" fill="#FFFFFF"/>`; }
    s += `<g class="bintang">${bt}</g>`;
    s += `<g class="bulan"><circle cx="2200" cy="600" r="150" fill="#FFF6D8"/><circle cx="2270" cy="560" r="135" fill="var(--l1)"/></g>`;
    s += `<g class="matahari"><circle cx="2200" cy="600" r="170" fill="#FFD36B" ${S6}/></g>`;
    // gedung kota jauh
    let kota = ''; for (let i = 0; i < 16; i++) { const x = i * 320 - 40, h = 600 + ((i * 263) % 900); kota += `<rect x="${x}" y="${FY[0] - h}" width="${260 + (i % 3) * 40}" height="${h}" fill="var(--kota)"/>`; for (let j = 0; j < 6; j++) kota += `<rect class="jendela" x="${x + 40 + (j % 2) * 110}" y="${FY[0] - h + 80 + Math.floor(j / 2) * 160}" width="60" height="80" fill="#FFD36B"/>`; }
    s += `<g opacity="0.9">${kota}</g>`;
    // tanah parkiran + trotoar
    s += `<rect x="0" y="${FY[0] - 330}" width="4900" height="${GH - FY[0] + 330}" fill="#4A4F58"/>`;
    s += `<rect x="0" y="${FY[0] - 340}" width="4900" height="22" fill="#6B717C"/>`;
    for (let r = 0; r < 5; r++) for (let c = 0; c <= 10; c++) { const y = FY[0] - 250 + r * 58, x = 100 + c * 320 + r * 26; s += `<path d="M${x},${y + 8} L${x + 26},${y - 40}" stroke="#E9EDF2" stroke-width="${5 + r}" opacity="0.6"/>`; }
    for (let no = 1; no <= 50; no++) { const p = slotMotor(no); s += `<text x="${p.x}" y="${p.y + 6}" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="${n(22 * p.s)}" fill="#E9EDF2" opacity="0.55">${no}</text>`; }
    s += `<rect x="0" y="${FY[0]}" width="${W}" height="${GH - FY[0]}" fill="#2B2F36"/>`;
    s += `<path d="M0,${FY[0] + 110} L4900,${FY[0] + 110}" stroke="${PAL.kuning}" stroke-width="12" stroke-dasharray="120 90"/>`;
    s += T(1650, FY[0] + 230, 'PARKIRAN WARKOP', 70, '#E9EDF2');
    // lampu jalan
    s += `<path d="M3300,${FY[0]} L3300,${FY[0] - 1100} Q3300,${FY[0] - 1180} 3220,${FY[0] - 1180} L3140,${FY[0] - 1180}" fill="none" stroke="#2A2A30" stroke-width="22"/><rect x="3080" y="${FY[0] - 1196}" width="110" height="30" rx="10" fill="#FFF3C4" ${S4}/><circle class="glow" cx="3135" cy="${FY[0] - 1000}" r="420" fill="${PAL.lampu}" opacity="0.18"/>`;
    // pos satpam
    s += `<rect x="3430" y="${FY[0] - 560}" width="360" height="560" fill="#E9EEF3" ${S6}/><rect x="3400" y="${FY[0] - 620}" width="420" height="70" rx="10" fill="#1F2A44" ${S6}/>`;
    s += T(3610, FY[0] - 568, 'POS', 46, '#FFFFFF') + `<rect x="3470" y="${FY[0] - 480}" width="180" height="150" fill="#9FD3F0" ${S4}/><rect class="jendela" x="3470" y="${FY[0] - 480}" width="180" height="150" fill="#FFD36B" opacity="0.5"/>`;
    // teras: kanopi
    s += `<path d="M3830,${FY[0] - 980} L4900,${FY[0] - 1080} L4900,${FY[0] - 900} L3830,${FY[0] - 840} Z" fill="${PAL.hijau}" ${S6}/>`;
    for (let i = 0; i < 6; i++) s += `<path d="M${3830 + i * 178},${FY[0] - 980 - i * 16} L${3920 + i * 178},${FY[0] - 990 - i * 16} L${3920 + i * 178},${FY[0] - 850 - i * 9} L${3830 + i * 178},${FY[0] - 840 - i * 9} Z" fill="#F4E6CC"/>`;
    s += `<path d="M3850,${FY[0] - 840} L3850,${FY[0]}" stroke="${INK}" stroke-width="14"/>`;
    s += T(4360, FY[0] - 1120, 'TERAS', 54, '#F4E6CC');
    for (let no = 25; no <= 30; no++) s += mejaKecil(kursi(no).x, FY[0] - 40);

    // ===== gedung =====
    const X0 = 4900, X1 = 13000;
    // lantai 0 dinding belakang
    s += planks(X0, FY[1] + 70, X1 - X0, FY[0] - FY[1] - 70, PAL.kayuMuda, 110);
    // lantai 1 dinding belakang
    s += planks(X0, FY[2] + 70, X1 - X0, FY[1] - FY[2] - 70, '#9C6A3F', 110);
    // pelat lantai
    s += `<rect x="${X0}" y="${FY[1]}" width="${12440 - X0}" height="70" fill="${PAL.kayuTua}" ${S6}/>`;
    s += `<rect x="${X0}" y="${FY[2]}" width="${12440 - X0}" height="70" fill="${PAL.kayuTua}" ${S6}/>`;
    s += `<rect x="${X0}" y="${FY[0]}" width="${X1 - X0}" height="40" fill="${PAL.kayuTua}"/>`;
    // tiang depan + pintu
    s += `<rect x="${X0 - 40}" y="${FY[2]}" width="80" height="${FY[0] - FY[2] - 760}" fill="${PAL.kayuTua}" ${S6}/>`;
    s += `<rect x="${X0 - 40}" y="${FY[0] - 760}" width="80" height="30" fill="${PAL.kayuTua}" ${S6}/>`;
    // papan nama
    s += papan(5300, FY[1] + 140, 1500, 260, T(6050, FY[1] + 270, 'WARKOP SEMESTA', 120, '#FFFFFF') + T(6050, FY[1] + 360, 'BUKA 24 JAM', 62, PAL.kuning, 800));
    // papan menu + papan bon
    s += papan(7150, FY[1] + 150, 560, 520, T(7430, FY[1] + 240, 'MENU', 70, '#F4E6CC') +
      [['Kopi Hitam', '5rb'], ['Kopi Susu', '8rb'], ['Es Teh', '4rb'], ['Gorengan', '1rb']].map(([a, b], i) => `<text x="7190" y="${FY[1] + 330 + i * 80}" font-family="Inter,sans-serif" font-weight="800" font-size="46" fill="#F4E6CC">${a}</text><text x="7670" y="${FY[1] + 330 + i * 80}" text-anchor="end" font-family="Inter,sans-serif" font-weight="800" font-size="46" fill="${PAL.kuning}">${b}</text>`).join(''), '#24402F');
    s += papan(7850, FY[1] + 150, 520, 420, T(8110, FY[1] + 240, 'PAPAN BON', 54) + [0, 1, 2, 3, 4].map((i) => `<rect x="${7890 + (i % 3) * 150}" y="${FY[1] + 280 + Math.floor(i / 3) * 130}" width="120" height="100" fill="#FFFDF6" stroke="${INK}" stroke-width="3" transform="rotate(${(i % 2 ? 3 : -3)} ${7950 + (i % 3) * 150} ${FY[1] + 330})"/><circle cx="${7950 + (i % 3) * 150}" cy="${FY[1] + 290 + Math.floor(i / 3) * 130}" r="9" fill="#D64541"/>`).join(''), '#C49A6C');
    // jendela ke parkiran
    s += `<rect x="8500" y="${FY[1] + 170}" width="520" height="420" fill="#1C2547" ${S6}/><rect class="jendela-siang" x="8500" y="${FY[1] + 170}" width="520" height="420" fill="#9FD3F0"/><path d="M8760,${FY[1] + 170} L8760,${FY[1] + 590} M8500,${FY[1] + 380} L9020,${FY[1] + 380}" stroke="${PAL.kayuTua}" stroke-width="16"/>`;
    // lampu gantung lantai 0
    for (let x = 5400; x < 12300; x += 900) s += lampu(x, FY[1] + 70, FY[1] + 520);
    // meja panjang
    s += `<rect x="5050" y="${FY[0] - 300}" width="3100" height="34" rx="8" fill="${PAL.kayuMuda}" ${S6}/>`;
    s += T(6600, FY[0] - 330, 'MEJA PANJANG', 40, PAL.kayuTua, 800);
    // etalase gorengan (gambar asli dari world.js)
    if (WD && WD.etalase) s += `<g transform="translate(8270,${FY[0] - 40 - 1622})">${WD.etalase()}</g>`;
    // dapur
    s += papan(11520, FY[1] + 180, 640, 160, T(11840, FY[1] + 285, 'DAPUR', 80, '#FFF3C4'), PAL.merah || '#B23A3A');
    s += `<rect x="11500" y="${FY[0] - 520}" width="720" height="480" rx="14" fill="#9AA3AD" ${S6}/><rect x="11540" y="${FY[0] - 560}" width="640" height="50" rx="10" fill="#5E6670" ${S6}/>`;
    s += `<path d="M11620,${FY[0] - 560} Q11700,${FY[0] - 640} 11800,${FY[0] - 560} Z" fill="#2A2A30" ${S6}/><path d="M11960,${FY[0] - 560} L11960,${FY[0] - 680} L12100,${FY[0] - 680} L12100,${FY[0] - 560}" fill="#C9CCD1" ${S6}/>`;
    s += `<g class="uap"><circle cx="11700" cy="${FY[0] - 700}" r="40" fill="#FFFFFF" opacity="0.6"/><circle cx="11730" cy="${FY[0] - 790}" r="55" fill="#FFFFFF" opacity="0.4"/><circle cx="12030" cy="${FY[0] - 770}" r="45" fill="#FFFFFF" opacity="0.5"/></g>`;
    // tangga
    for (const g of SEG) {
      const [ax, ay] = g.a, [bx, by] = g.b, k = 9;
      s += `<path d="M${ax},${ay} L${bx},${by}" stroke="${PAL.kayuTua}" stroke-width="40"/>`;
      for (let i = 1; i < k; i++) { const x = ax + (bx - ax) * i / k, y = ay + (by - ay) * i / k; s += `<rect x="${x - 60}" y="${y - 12}" width="120" height="24" rx="5" fill="${PAL.kayuMuda}" ${S4}/>`; }
    }
    s += T(12680, FY[0] - 1000, 'TANGGA', 46, '#F4E6CC');
    // lantai 1: panggung akustik
    s += `<rect x="5000" y="${FY[1] - 140}" width="950" height="140" fill="#5C2A2A" ${S6}/>`;
    s += `<path d="M5000,${FY[2] + 80} Q5120,${FY[1] - 500} 5050,${FY[1] - 140} L5000,${FY[1] - 140} Z" fill="#B23A3A" ${S6}/><path d="M5950,${FY[2] + 80} Q5830,${FY[1] - 500} 5900,${FY[1] - 140} L5950,${FY[1] - 140} Z" fill="#B23A3A" ${S6}/>`;
    s += `<g transform="translate(5330,${FY[1] - 140})"><path d="M0,0 L0,-420" stroke="#2A2A30" stroke-width="10"/><rect x="-16" y="-470" width="32" height="60" rx="14" fill="#9AA3AD" ${S4}/></g>`;
    s += `<g transform="translate(5640,${FY[1] - 150}) rotate(-18)"><path d="M0,-80 Q-90,-80 -90,-10 Q-90,60 0,60 Q90,60 90,-10 Q90,-80 0,-80 Z" fill="${PAL.oren}" ${S6}/><circle cx="0" cy="-10" r="26" fill="${INK}"/><rect x="-14" y="-420" width="28" height="340" fill="${PAL.kayuTua}" ${S4}/></g>`;
    s += T(5475, FY[2] + 260, 'PANGGUNG AKUSTIK', 62, '#FFD9A0');
    for (let x = 6400; x < 12300; x += 1000) s += lampu(x, FY[2] + 70, FY[2] + 460);
    for (let no = 31; no <= 40; no++) s += mejaKecil(kursi(no).x, FY[1] - 40);
    // lantai 2: rooftop
    s += `<rect x="${X0}" y="${FY[2] - 40}" width="${12440 - X0}" height="40" fill="#C08A57"/>`;
    for (let x = 5000; x <= 12400; x += 300) s += `<path d="M${x},${FY[2] - 40} L${x},${FY[2] - 330}" stroke="${INK}" stroke-width="10"/>`;
    s += `<path d="M5000,${FY[2] - 330} L12400,${FY[2] - 330}" stroke="${INK}" stroke-width="14"/>`;
    let lam = '<path d="M5000,250 '; for (let x = 5000; x <= 12400; x += 740) lam += `Q${x + 370},420 ${x + 740},250 `; lam += `" fill="none" stroke="${INK}" stroke-width="5"/>`;
    for (let x = 5000; x <= 12400; x += 185) { const ph = ((x - 5000) % 740) / 740, y = 250 + Math.sin(ph * Math.PI) * 125; lam += `<circle cx="${x}" cy="${n(y + 18)}" r="18" fill="#FFE9A6" ${S4}/><circle class="glow" cx="${x}" cy="${n(y + 18)}" r="60" fill="${PAL.lampu}" opacity="0.35"/>`; }
    s += lam;
    s += `<g transform="translate(12000,${FY[2] - 40})"><rect x="-150" y="-520" width="300" height="420" rx="40" fill="#E9EEF3" ${S6}/><path d="M-120,-100 L-140,0 M120,-100 L140,0" stroke="${INK}" stroke-width="14"/></g>`;
    s += T(5600, FY[2] - 420, 'ROOFTOP', 70, PAL.kuning);
    for (let no = 41; no <= 50; no++) s += mejaKecil(kursi(no).x, FY[2] - 40);
    // gelap malam (luar ruangan)
    s += `<rect class="gelap" x="0" y="0" width="4900" height="${GH}" fill="#0B1030"/>`;
    s += `<rect class="gelap" x="4900" y="0" width="${X1 - 4900}" height="${FY[2] - 40}" fill="#0B1030"/>`;
    s += `<rect class="redup" x="4900" y="${FY[2]}" width="${X1 - 4900}" height="${FY[0] - FY[2]}" fill="#1A0E05"/>`;
    return s;
  }

  // bagian depan meja bar (digambar di atas Komar)
  function barDepan() {
    let s = `<rect x="10250" y="${FY[0] - 420}" width="1150" height="40" rx="8" fill="${PAL.kayuMuda}" ${S6}/><rect x="10265" y="${FY[0] - 380}" width="1120" height="380" fill="${PAL.kayu}" ${S6}/>`;
    for (let x = 10330; x < 11380; x += 80) s += `<path d="M${x},${FY[0] - 372} L${x},${FY[0]}" stroke="${shade(PAL.kayu, -0.22)}" stroke-width="5"/>`;
    s += papan(10320, FY[0] - 330, 220, 90, T(10430, FY[0] - 270, 'KASIR', 44, '#FFF3C4'));
    if (WD && WD.espresso) s += WD.espresso(10950, FY[0] - 420, { t: 0 });
    return s;
  }

  /* ---------- motor ---------- */
  function motor(x, y, s, warna, no, pemilik) {
    const w = warna || '#D64541';
    return `<g class="motor" data-meja="${no}" transform="translate(${x},${y}) scale(${s})" style="cursor:pointer">
      <ellipse cx="0" cy="6" rx="150" ry="16" fill="#000" opacity="0.25"/>
      <circle cx="-95" cy="-40" r="44" fill="#1E1E22" ${S4}/><circle cx="-95" cy="-40" r="16" fill="#9AA3AD"/>
      <circle cx="95" cy="-40" r="44" fill="#1E1E22" ${S4}/><circle cx="95" cy="-40" r="16" fill="#9AA3AD"/>
      <path d="M-140,-70 Q-130,-140 -40,-140 L40,-140 Q70,-140 80,-110 L120,-70 Q90,-40 60,-60 L-80,-60 Q-120,-40 -140,-70 Z" fill="${w}" ${S4}/>
      <rect x="-70" y="-170" width="110" height="32" rx="14" fill="#2A2A30" ${S4}/>
      <path d="M80,-110 L110,-210 L140,-210" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <rect x="-40" y="-104" width="80" height="34" rx="6" fill="#FFFFFF" ${S4}/><text x="0" y="-78" text-anchor="middle" font-family="Inter,sans-serif" font-weight="900" font-size="24" fill="${INK}">${no}</text>
      <title>Motor meja ${no}${pemilik ? ' · @' + esc(pemilik) : ''}</title></g>`;
  }
  function sepeda(x, y, s) {
    return `<g class="motor" data-meja="1" transform="translate(${x},${y}) scale(${s})"><circle cx="-80" cy="-50" r="50" fill="none" ${S6}/><circle cx="80" cy="-50" r="50" fill="none" ${S6}/>
      <path d="M-80,-50 L-20,-140 L60,-140 L80,-50 M-20,-140 L10,-50 L60,-140 M60,-140 L70,-180 L100,-180 M-30,-150 L0,-150" fill="none" stroke="#8C3B4A" stroke-width="10" stroke-linecap="round"/>
      <path d="M90,-120 L140,-120 L140,-80 L90,-80 Z" fill="#C49A6C" ${S4}/><title>Sepeda ontel Nenek Lastri</title></g>`;
  }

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

  /* ---------- aktor ---------- */
  const SPEED = 520;
  let aktorEl, belakangEl, svg, wrap;
  const AKTOR = [];
  function buatAktor(o) {
    const a = Object.assign({ x: 5000, y: FY[0], f: 0, path: [], dir: 1, frame: -1, t0: Math.random() * 10, s: 1, label: '', moving: false, wait: 0 }, o);
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'aktor' + (a.cls ? ' ' + a.cls : ''));
    if (a.npc) g.dataset.npc = a.npc;
    g.innerHTML = `<ellipse cx="0" cy="4" rx="${n(95 * a.s)}" ry="${n(14 * a.s)}" fill="#000" opacity="0.18"/><g class="badan" transform="scale(${a.s})"><use href="#${a.key}-4"/></g>${a.label ? `<g class="label" transform="translate(0,${n(-700 * a.s)})"><rect x="-${a.label.length * 17 + 24}" y="-40" width="${a.label.length * 34 + 48}" height="56" rx="28" fill="${a.labelBg || '#FFF8EC'}" ${S4}/><text x="0" y="0" text-anchor="middle" font-family="Inter,sans-serif" font-weight="900" font-size="34" fill="${INK}">${esc(a.label)}</text></g>` : ''}<g class="gelembung"></g>`;
    (a.layer || aktorEl).appendChild(g);
    a.el = g; a.badan = g.querySelector('.badan'); a.use = g.querySelector('use'); a.bubble = g.querySelector('.gelembung');
    AKTOR.push(a);
    return a;
  }
  function hapusAktor(a) { a.el.remove(); const i = AKTOR.indexOf(a); if (i >= 0) AKTOR.splice(i, 1); }
  function gantiKarakter(a, key) { a.key = key; a.frame = -1; }
  function rencana(a, tx, tf) {
    tf = clamp(tf | 0, 0, 2);
    const wp = []; let f = a.f;
    while (f !== tf) {
      if (tf > f) { const g = SEG[f]; wp.push({ x: g.a[0], y: g.a[1] }); wp.push({ x: g.b[0], y: g.b[1], f: f + 1 }); f++; }
      else { const g = SEG[f - 1]; wp.push({ x: g.b[0], y: g.b[1] }); wp.push({ x: g.a[0], y: g.a[1], f: f - 1 }); f--; }
    }
    wp.push({ x: clamp(tx, FX[tf][0], FX[tf][1]), y: FY[tf] });
    a.path = wp; a.wait = 0;
  }
  function gelembung(a, teks, dtk) {
    const w = Math.min(900, teks.length * 30 + 80), y = -760 * a.s - 80;
    a.bubble.innerHTML = `<g transform="translate(0,${n(y)})"><rect x="${-w / 2}" y="-70" width="${w}" height="100" rx="40" fill="#FFFFFF" ${S4}/><path d="M-20,28 L0,64 L20,28 Z" fill="#FFFFFF" ${S4}/><rect x="-24" y="20" width="48" height="12" fill="#FFFFFF"/><text x="0" y="-6" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="38" fill="${INK}">${esc(teks)}</text></g>`;
    clearTimeout(a.bt); a.bt = setTimeout(() => { a.bubble.innerHTML = ''; }, (dtk || 3) * 1000);
  }
  function langkah(a, dt, now) {
    if (a.wait > 0) a.wait -= dt;
    let moving = false;
    if (a.path.length && a.wait <= 0) {
      const p = a.path[0], dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy), st = (a.speed || SPEED) * dt;
      if (Math.abs(dx) > 2) a.dir = dx > 0 ? 1 : -1;
      if (d <= st) { a.x = p.x; a.y = p.y; if (p.f != null) a.f = p.f; a.path.shift(); if (!a.path.length && a.tiba) a.tiba(a); }
      else { a.x += dx / d * st; a.y += dy / d * st; }
      moving = true;
    }
    const fr = moving ? Math.floor((now / 1000 + a.t0) * 7) % 4 : 4;
    if (fr !== a.frame) { a.frame = fr; a.use.setAttribute('href', `#${a.key}-${fr}`); }
    const bob = moving ? -Math.abs(Math.sin((now / 1000 + a.t0) * 7 * Math.PI / 2)) * 12 * a.s : 0;
    a.el.setAttribute('transform', `translate(${n(a.x)},${n(a.y + bob)})`);
    if (a.dir !== a.lastDir) { a.lastDir = a.dir; a.badan.setAttribute('transform', `scale(${a.dir * a.s},${a.s})`); }
    a.moving = moving;
  }

  /* ---------- pelanggan duduk + motor (dari data peta) ---------- */
  let dudukEl, motorEl;
  function renderPelanggan() {
    const app = window.WS_APP; if (!app || !app.S.peta) return;
    let d = '', m = '';
    for (const t of app.S.peta.meja) {
      const k = kursi(t.no), y = FY[k.f] - 40;
      if (t.status === 'aktif' || t.status === 'karakter') {
        const o = t.status === 'karakter' ? { preset: t.karakter, uid: 'dk' + t.no, noShadow: true } : Object.assign(opsiDariAvatar(t.avatar), { uid: 'dk' + t.no });
        d += `<g class="duduk" data-meja="${t.no}" transform="translate(${k.x},${y - 30}) scale(0.86)" style="cursor:pointer"><g transform="translate(-200,-600)">${A.group(o)}</g></g>`;
      }
      // meja depan (nutup kaki)
      const top = k.f === 0 && t.no <= 16 ? null : true;
      if (top) d += `<g data-meja="${t.no}" style="cursor:pointer">${mejaKecil(k.x, y)}<circle cx="${k.x}" cy="${y - 120}" r="34" fill="${t.status === 'aktif' || t.status === 'karakter' ? '#7FD9A0' : t.status === 'menunggu' ? PAL.kuning : '#FFF8EC'}" ${S4}/>${T(k.x, y - 107, t.no, 34)}</g>`;
      else d += `<g data-meja="${t.no}" style="cursor:pointer"><circle cx="${k.x}" cy="${FY[0] - 190}" r="32" fill="${t.status === 'aktif' || t.status === 'karakter' ? '#7FD9A0' : t.status === 'menunggu' ? PAL.kuning : '#FFF8EC'}" ${S4}/>${T(k.x, FY[0] - 178, t.no, 32)}</g>`;
      if (t.status === 'aktif') { const p = slotMotor(t.no); m += motor(p.x, p.y, p.s, (t.avatar && t.avatar.topColor) || ['#D64541', '#2F80ED', '#2F7D4F', '#F2B705', '#5B5F97'][t.no % 5], t.no, t.username); }
      if (t.status === 'karakter') { const p = slotMotor(t.no); m += sepeda(p.x, p.y, p.s); }
    }
    // depan meja panjang (nutup kaki pelanggan meja 1-16)
    d += `<rect x="5065" y="${FY[0] - 268}" width="3070" height="228" fill="${PAL.kayu}" ${S6}/>`;
    for (let no = 1; no <= 16; no++) { const t = app.S.peta.meja[no - 1]; const x = kursi(no).x; d += `<g data-meja="${no}" style="cursor:pointer"><circle cx="${x}" cy="${FY[0] - 150}" r="32" fill="${t && (t.status === 'aktif' || t.status === 'karakter') ? '#7FD9A0' : t && t.status === 'menunggu' ? PAL.kuning : '#FFF8EC'}" ${S4}/>${T(x, FY[0] - 138, no, 32)}</g>`; }
    dudukEl.innerHTML = d; motorEl.innerHTML = m;
  }

  /* ---------- NPC ---------- */
  const KATA = {
    sinta: ['Meja nomor berapa? Komen dulu, baru ngopi.', 'Aduh, bon siapa lagi ini...', 'Selamat datang di Warkop Semesta!'],
    asep: ['Permisi, gorengan anget!', 'Awas, nampan penuh nih.', 'Kopinya meja berapa ya tadi?'],
    komar: ['Kopi signature, Kak?', 'Ini bukan sachet, ini seni.', 'Latte art-nya lagi belajar.'],
    bimo: ['Motor aman, saya jaga.', 'Helmnya jangan ditinggal ya.', 'Parkir yang rapi, Mas!'],
    kucing: ['Miaw.', 'Mrrr...', 'Zzz...'],
  };
  const NPC = {};
  function lepasNPC() {
    const L = belakangEl;
    NPC.komar = buatAktor({ key: siapkanFrame('npc-komar', { preset: 'komar' }), x: 10700, y: FY[0] - 70, f: 0, s: 0.95, npc: 'komar', layer: L });
    NPC.sinta = buatAktor({ key: siapkanFrame('npc-sinta', { preset: 'sinta' }), x: 11800, y: FY[0], f: 0, npc: 'sinta', speed: 380 });
    NPC.asep = buatAktor({ key: siapkanFrame('npc-asep', { preset: 'asep_warkop' }), x: 10500, y: FY[0], f: 0, npc: 'asep', speed: 650 });
    NPC.bimo = buatAktor({ key: siapkanFrame('npc-bimo', { preset: 'bimo' }), x: 900, y: FY[0], f: 0, npc: 'bimo', s: 1.06, speed: 300 });
    NPC.sinta.tiba = (a) => { rencana(a, a.x > 11000 ? 10420 : 11800, 0); a.wait = 3 + Math.random() * 3; };
    NPC.bimo.tiba = (a) => { rencana(a, a.x > 2000 ? 400 : 3350, 0); a.wait = 2 + Math.random() * 2; };
    NPC.asep.tiba = (a) => {
      if (Math.abs(a.x - 10600) < 30 && a.f === 0) {
        const app = window.WS_APP, aktif = app && app.S.peta ? app.S.peta.meja.filter((m) => m.status === 'aktif' || m.status === 'karakter') : [];
        const no = aktif.length && Math.random() < 0.8 ? aktif[Math.floor(Math.random() * aktif.length)].no : 1 + Math.floor(Math.random() * 30);
        const k = kursi(no); rencana(a, k.x, k.f);
      } else rencana(a, 10600, 0);
      a.wait = 1.6;
    };
    rencana(NPC.sinta, 10420, 0); rencana(NPC.bimo, 3350, 0); rencana(NPC.asep, 6000, 0);
  }
  let kucingEl, modeKucing = '';
  function renderKucing(mode) {
    if (mode === modeKucing) return; modeKucing = mode;
    kucingEl.innerHTML = `<g data-npc="kucing" transform="translate(8440,${FY[0] - 40 - 1622 + 1234}) scale(0.95)" style="cursor:pointer">${WK.cat({ mode, t: 0.3 })}</g>`;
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
    if (!aku) aku = buatAktor({ key, x: 4980, y: FY[0], f: 0, label: 'Kamu', labelBg: PAL.kuning, cls: 'aku' });
    else gantiKarakter(aku, key);
    return true;
  }

  /* ---------- kamera ----------
     Ikut karakter (pan halus + lihat ke depan arah jalan), bisa digeser bebas
     (seret), dan bisa di-zoom (cubit, Ctrl/trackpad + scroll, tombol +/-). */
  const ZMIN = 0.65, ZMAX = 1.9;
  const kam = { x: 5200, y: FY[0] - VIEW_H * 0.34 };
  let vw = 1500, vh = VIEW_H, asp = 0.6, zoom = 1, zoomMau = 1, depan = 0, bebas = null, seret = false;
  function ukur() { const r = svg.getBoundingClientRect(); asp = r.width / Math.max(1, r.height); vh = VIEW_H / zoom; vw = vh * asp; }
  function jepit(cx, cy) {
    return [vw >= W ? W / 2 : clamp(cx, vw / 2, W - vw / 2), vh >= GH ? GH / 2 : clamp(cy, vh / 2, GH - vh / 2)];
  }
  function aturZoom(z) { zoomMau = clamp(z, ZMIN, ZMAX); if (typeof tutupHint === 'function') tutupHint(); }
  function tombolIkut() { const b = $('btnIkut'); if (b) b.hidden = !bebas; if (bebas && typeof tutupHint === 'function') tutupHint(); }
  function lepasBebas() { if (bebas) { bebas = null; tombolIkut(); } }
  function kamera(dt, paksa) {
    zoom += (zoomMau - zoom) * (paksa || seret ? 1 : 1 - Math.pow(0.0004, dt));
    vh = VIEW_H / zoom; vw = vh * asp;
    let tx, ty;
    if (bebas) { [bebas.x, bebas.y] = jepit(bebas.x, bebas.y); tx = bebas.x; ty = bebas.y; }
    else {
      const w = aku.path[0], arah = w && Math.abs(w.x - aku.x) > 40 ? Math.sign(w.x - aku.x) : 0;
      depan += (arah * vw * 0.16 - depan) * (paksa ? 1 : 1 - Math.pow(0.08, dt));
      [tx, ty] = jepit(aku.x + depan, aku.y - vh * 0.34);
    }
    const k = paksa || seret ? 1 : 1 - Math.pow(0.002, dt);
    kam.x += (tx - kam.x) * k; kam.y += (ty - kam.y) * k;
    svg.setAttribute('viewBox', `${n(kam.x - vw / 2)} ${n(kam.y - vh / 2)} ${n(vw)} ${n(vh)}`);
  }

  /* ---------- input ---------- */
  function keDunia(e) {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const m = svg.getScreenCTM(); if (!m) return null;
    return pt.matrixTransform(m.inverse());
  }
  function lantaiDari(p) {
    if (p.x < 4900) return 0;
    if (p.y > FY[1] + 60) return 0;
    if (p.y > FY[2] + 60) return 1;
    return 2;
  }
  let hint = true;
  function tutupHint() { if (hint) { hint = false; const h = $('duniaHint'); if (h) h.hidden = true; } }
  function jalanKe(x, f) {
    lepasBebas(); rencana(aku, x, f); kirimGerak(); tutupHint();
  }
  function pasangInput() {
    let down = null; const jari = new Map(); let cubit = null;
    const skala = () => vw / Math.max(1, svg.getBoundingClientRect().width);
    svg.addEventListener('pointerdown', (e) => {
      jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (jari.size === 2) {
        const [a, b] = [...jari.values()]; cubit = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: zoomMau }; down = null; return;
      }
      down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: e.target, geser: false };
    });
    svg.addEventListener('pointermove', (e) => {
      if (!jari.has(e.pointerId)) return;
      jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (cubit && jari.size >= 2) {
        const [a, b] = [...jari.values()]; aturZoom(cubit.z * Math.hypot(a.x - b.x, a.y - b.y) / cubit.d); seret = true; return;
      }
      if (!down) return;
      if (!down.geser && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 14) {
        down.geser = true; if (!bebas) { bebas = { x: kam.x, y: kam.y }; tombolIkut(); }
        try { svg.setPointerCapture(e.pointerId); } catch (er) {}
      }
      if (down.geser) {
        const s = skala(); bebas.x -= (e.clientX - down.lx) * s; bebas.y -= (e.clientY - down.ly) * s; seret = true;
      }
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
      jalanKe(p.x, lantaiDari(p));
    });
    svg.addEventListener('wheel', (e) => {
      const penuh = wrap.classList.contains('penuh');
      if (e.ctrlKey || (penuh && Math.abs(e.deltaY) >= Math.abs(e.deltaX))) { e.preventDefault(); aturZoom(zoomMau * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015))); return; }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault(); if (!bebas) { bebas = { x: kam.x, y: kam.y }; tombolIkut(); } bebas.x += e.deltaX * skala();
      }
    }, { passive: false });
    for (const b of document.querySelectorAll('[data-zoom]')) b.addEventListener('click', () => aturZoom(zoomMau * (b.dataset.zoom === 'masuk' ? 1.25 : 0.8)));
    $('btnIkut').addEventListener('click', () => { lepasBebas(); });
    const hold = (dir) => () => { jalanKe(dir > 0 ? FX[aku.f][1] : FX[aku.f][0], aku.f); };
    const stop = () => { if (aku.path.length && aku.path.every((w) => w.f == null)) { aku.path = [{ x: aku.x, y: aku.y }]; kirimGerak(); } };
    for (const b of document.querySelectorAll('[data-gerak]')) {
      const g = b.dataset.gerak;
      if (g === 'kiri' || g === 'kanan') {
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); hold(g === 'kanan' ? 1 : -1)(); });
        for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, stop);
        b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jalanKe(aku.x + (g === 'kanan' ? 600 : -600), aku.f); } });
      } else b.addEventListener('click', () => { const tf = clamp(aku.f + (g === 'naik' ? 1 : -1), 0, 2); if (tf !== aku.f) jalanKe(aku.x, tf); });
    }
    $('zonaChip').innerHTML = ZONA.map(([nm, x, f]) => `<button type="button" data-zx="${x}" data-zf="${f}">${nm}</button>`).join('');
    $('zonaChip').addEventListener('click', (e) => { const b = e.target.closest('[data-zx]'); if (b) jalanKe(+b.dataset.zx, +b.dataset.zf); });
    document.addEventListener('keydown', (e) => {
      if (!wrap.classList.contains('penuh') && document.activeElement !== svg) return;
      if (e.key === 'ArrowLeft') jalanKe(aku.x - 700, aku.f); else if (e.key === 'ArrowRight') jalanKe(aku.x + 700, aku.f);
      else if (e.key === 'ArrowUp') jalanKe(aku.x, aku.f + 1); else if (e.key === 'ArrowDown') jalanKe(aku.x, aku.f - 1);
      else if (e.key === '+' || e.key === '=') aturZoom(zoomMau * 1.25); else if (e.key === '-' || e.key === '_') aturZoom(zoomMau * 0.8);
      else return; e.preventDefault();
    });
    $('btnPenuh').addEventListener('click', () => {
      const on = !wrap.classList.contains('penuh'); wrap.classList.toggle('penuh', on); document.body.classList.toggle('kunci', on);
      $('btnPenuh').textContent = on ? 'Tutup' : 'Layar penuh'; setTimeout(() => { ukur(); kamera(0, true); }, 50);
    });
  }
  let kucingBubbleT;
  function gelembungKucing(t) {
    const g = kucingEl.querySelector('g'); if (!g) return;
    let b = kucingEl.querySelector('.kb'); if (!b) { b = document.createElementNS('http://www.w3.org/2000/svg', 'g'); b.setAttribute('class', 'kb'); kucingEl.appendChild(b); }
    b.innerHTML = `<g transform="translate(8440,${FY[0] - 40 - 1622 + 1234 - 220})"><rect x="-110" y="-60" width="220" height="90" rx="40" fill="#FFFFFF" ${S4}/><text x="0" y="0" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="40" fill="${INK}">${esc(t)}</text></g>`;
    clearTimeout(kucingBubbleT); kucingBubbleT = setTimeout(() => { b.innerHTML = ''; }, 2500);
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
    chan = client.channel('warkop-lobby', { config: { presence: { key: MY_ID }, broadcast: { self: false, ack: false } } });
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
    try { await chan.track({ av: avKirim(), x: Math.round(aku.x), f: aku.f }); } catch (e) {}
  }
  function hentikanRealtime() {
    if (!chan) return; try { client.removeChannel(chan); } catch (e) {}
    chan = null; rtStatus = 'mati'; for (const a of LAIN.values()) hapusAktor(a); LAIN.clear(); tulisOnline();
  }
  function sinkron() {
    const st = chan.presenceState(); const ada = new Set();
    for (const [key, metas] of Object.entries(st)) {
      if (key === MY_ID || !Array.isArray(metas) || !metas.length) continue;
      if (ada.size >= 30) break;
      ada.add(key);
      if (LAIN.has(key)) continue;
      const mt = metas[metas.length - 1] || {};
      const av = avBersih(mt.av) || {};
      const f = angkaOk(mt.f, 0, 2); const ff = f == null ? 0 : Math.round(f);
      const x = angkaOk(mt.x, FX[ff][0], FX[ff][1]) || 5000;
      const a = buatAktor({ key: siapkanFrame('rt' + hashAv(av), opsiDariAvatar(av)), x, y: FY[ff], f: ff, cls: 'lain', s: 0.97 });
      LAIN.set(key, a);
    }
    for (const [key, a] of LAIN) if (!ada.has(key)) { hapusAktor(a); LAIN.delete(key); }
    tulisOnline();
  }
  function terimaGerak(p) {
    if (!p || typeof p.id !== 'string' || p.id.length > 20) return;
    const a = LAIN.get(p.id); if (!a) return;
    const f = angkaOk(p.f, 0, 2), tf = angkaOk(p.tf, 0, 2), x = angkaOk(p.x, 0, W), tx = angkaOk(p.tx, 0, W);
    if (f == null || tf == null || x == null || tx == null) return;
    const fi = Math.round(f), ti = Math.round(tf);
    if (fi !== a.f || Math.abs(x - a.x) > 900) { a.f = fi; a.x = clamp(x, FX[fi][0], FX[fi][1]); a.y = FY[fi]; a.path = []; }
    rencana(a, tx, ti);
  }
  function kirimGerak(paksa) {
    if (!chan || rtStatus !== 'nyala') return;
    const jeda = LAIN.size > 15 ? 4000 : 1500, now = Date.now();
    const go = () => {
      lastKirim = Date.now(); kirimT = 0;
      const tujuan = aku.path.length ? aku.path[aku.path.length - 1] : { x: aku.x, y: aku.y };
      const tf = FY.indexOf(tujuan.y) >= 0 ? FY.indexOf(tujuan.y) : aku.f;
      chan.send({ type: 'broadcast', event: 'gerak', payload: { id: MY_ID, x: Math.round(aku.x), f: aku.f, tx: Math.round(tujuan.x), tf } }).catch(() => {});
    };
    if (paksa || now - lastKirim >= jeda) go();
    else if (!kirimT) kirimT = setTimeout(go, jeda - (now - lastKirim));
  }

  /* ---------- mulai ---------- */
  let jalan = false, lastT = 0, terlihat = true, sembunyiSejak = 0;
  function loop(t) {
    if (!jalan) return;
    const dt = Math.min(0.05, (t - lastT) / 1000 || 0); lastT = t;
    for (const a of AKTOR) langkah(a, dt, t);
    kamera(dt);
    requestAnimationFrame(loop);
  }
  function nyalakan() { if (jalan || !terlihat || document.hidden) return; jalan = true; lastT = performance.now(); requestAnimationFrame(loop); }
  function matikan() { jalan = false; }

  function init() {
    wrap = $('duniaWrap'); svg = $('dunia'); if (!svg || !A || !WK) return;
    svg.innerHTML = `<defs id="dDefs" aria-hidden="true"></defs><g aria-hidden="true">${latar()}</g><g id="dMotor"></g><g id="dKucing"></g><g id="dBelakang"></g><g id="dBar">${barDepan()}</g><g id="dDuduk"></g><g id="dAktor"></g>`;
    defsEl = $('dDefs'); motorEl = $('dMotor'); kucingEl = $('dKucing'); belakangEl = $('dBelakang'); dudukEl = $('dDuduk'); aktorEl = $('dAktor');
    aturWaktu(); setInterval(aturWaktu, 30000);
    lepasNPC(); pasangAku(); ukur(); kamera(0, true); pasangInput();
    new ResizeObserver(() => { ukur(); kamera(0, true); }).observe(svg);
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { terlihat = es[0].isIntersecting; if (terlihat) nyalakan(); else matikan(); }).observe(wrap);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { matikan(); sembunyiSejak = Date.now(); setTimeout(() => { if (document.hidden && Date.now() - sembunyiSejak >= 110000) hentikanRealtime(); }, 120000); }
      else { nyalakan(); if (!chan) mulaiRealtime(); }
    });
    document.addEventListener('ws:data', () => { renderPelanggan(); if (pasangAku()) trackAku(true); if (!chan) mulaiRealtime(); });
    tulisOnline(); nyalakan();
    if (window.WS_APP && window.WS_APP.S.peta) { renderPelanggan(); mulaiRealtime(); }
  }
  init();
}
