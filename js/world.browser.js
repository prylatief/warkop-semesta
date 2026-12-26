/* DIBANGUN OTOMATIS dari warkop/world.js oleh web/build.cjs. Jangan diedit di sini. */
(function () {
  var module = { exports: {} };
  var require = function () { return window.Warkop; };
/* =====================================================================
   WARKOP SEMESTA — dunia (interior master 1080x1920)
   Lapisan:
     back(st)   dinding, lantai atas (panggung akustik, rooftop), lampu,
                papan menu, jendela parkiran, meja panjang, papan bon,
                pintu belakang, rak biji kopi.
     counter(st) meja bar + mesin espresso tua + karung gudang biji.
     etalase(st) etalase gorengan (kucing digambar di atasnya oleh scene).
   Aktor "back" berdiri di belakang meja bar (tanah y=1560),
   aktor "front" di depan semuanya (tanah y=1760).
   st: { t, shake (0..1 getar mesin), gauge (0..1), boom (detik sejak
         ledakan atau null), broken (bool), lampSway (0..1) }
   ===================================================================== */
(function () {
  'use strict';
  const { Asep, PAL } = require('./cast.js');
  const { shade, INK } = Asep;
  const n = (v) => Math.round(v * 10) / 10;
  const W = 1080, H = 1920;
  const GROUND_BACK = 1560, GROUND_FRONT = 1760;
  const S = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const T = (x, y, txt, size, opt) => { const o = Object.assign({ fill: INK, anchor: 'middle', weight: 800, family: 'Inter, sans-serif' }, opt || {}); return `<text x="${x}" y="${y}" text-anchor="${o.anchor}" font-family="${o.family}" font-weight="${o.weight}" font-size="${size}" fill="${o.fill}"${o.extra || ''}>${txt}</text>`; };

  function planks(x, y, w, h, base, step, vertical) {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${base}"/>`;
    if (vertical) for (let i = x + step; i < x + w; i += step) s += `<path d="M${i},${y} L${i},${y + h}" stroke="${shade(base, -0.22)}" stroke-width="4"/>`;
    else for (let j = y + step; j < y + h; j += step) s += `<path d="M${x},${j} L${x + w},${j}" stroke="${shade(base, -0.22)}" stroke-width="4"/>`;
    return s;
  }

  function lamp(x, cordTop, y, t, sway, i) {
    const a = Math.sin(t * 1.4 + i * 1.7) * 3 * sway;
    return `<g transform="rotate(${n(a)},${x},${cordTop})">
      <path d="M${x},${cordTop} L${x},${y - 40}" stroke="${INK}" stroke-width="4"/>
      <circle cx="${x}" cy="${y + 18}" r="120" fill="${PAL.lampu}" opacity="0.13"/>
      <circle cx="${x}" cy="${y + 18}" r="70" fill="${PAL.lampu}" opacity="0.18"/>
      <path d="M${x - 16},${y - 44} L${x + 16},${y - 44} L${x + 14},${y - 30} L${x - 14},${y - 30} Z" fill="#3A2A1E" ${S(3)}/>
      <path d="M${x - 14},${y - 30} L${x + 14},${y - 30} L${x + 52},${y + 8} L${x - 52},${y + 8} Z" fill="${PAL.hijau}" ${S(4)}/>
      <ellipse cx="${x}" cy="${y + 14}" rx="18" ry="14" fill="#FFF3C4" ${S(3)}/></g>`;
  }

  function stool(x, y, col) {
    return `<path d="M${x - 34},${y} L${x - 26},${y - 70} L${x + 26},${y - 70} L${x + 34},${y} M${x - 14},${y} L${x - 10},${y - 70} M${x + 14},${y} L${x + 10},${y - 70}" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
      <path d="M${x - 34},${y} L${x - 26},${y - 70} L${x + 26},${y - 70} L${x + 34},${y}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="${x}" cy="${y - 74}" rx="40" ry="12" fill="${col}" ${S(4)}/>`;
  }

  /* ---------------- lapisan belakang ---------------- */
  function back(st) {
    const t = st.t || 0, sway = st.lampSway == null ? 1 : st.lampSway;
    let s = '';
    // langit-langit & lantai atas
    s += `<rect width="${W}" height="${H}" fill="#4A2F1E"/>`;
    s += planks(0, 0, W, 640, '#6E4429', 90, true);
    s += `<rect x="0" y="0" width="${W}" height="70" fill="#3E2716"/>`;
    s += `<path d="M0,70 L${W},70" ${S(6)}/>`;
    for (let i = 0; i < 4; i++) s += lamp(150 + i * 260, 70, 200, t, sway, i + 10);
    // panggung akustik (kiri atas)
    s += `<rect x="40" y="330" width="440" height="190" rx="10" fill="#5A3622" ${S(6)}/>`;
    s += `<path d="M60,330 Q260,280 460,330" fill="#9E2F2F" ${S(5)}/>`;
    s += `<path d="M40,330 L40,520 L80,520 Q70,420 92,330 Z M480,330 L480,520 L440,520 Q450,420 428,330 Z" fill="#B23A3A" ${S(5)}/>`;
    s += `<rect x="70" y="490" width="380" height="30" fill="${PAL.kayuTua}" ${S(4)}/>`;
    // gitar + stand mic
    s += `<g transform="translate(190,488) rotate(-14)"><rect x="-6" y="-150" width="12" height="90" fill="#3A2A1C" ${S(3)}/><rect x="-11" y="-172" width="22" height="26" rx="4" fill="#2A1E14" ${S(3)}/>
      <path d="M0,-70 Q-38,-72 -40,-36 Q-42,-16 -28,-8 Q-48,8 -40,30 Q-28,50 0,48 Q28,50 40,30 Q48,8 28,-8 Q42,-16 40,-36 Q38,-72 0,-70 Z" fill="#D9883A" ${S(4)}/>
      <circle cx="0" cy="-12" r="11" fill="#2A1E14"/><rect x="-14" y="24" width="28" height="7" fill="#2A1E14"/></g>`;
    s += `<path d="M330,488 L330,390 M300,488 L360,488" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><rect x="320" y="368" width="20" height="30" rx="10" fill="#9AA3AD" ${S(3)}/>`;
    s += T(260, 372, 'PANGGUNG AKUSTIK', 26, { fill: PAL.lampu });
    // rooftop (kanan atas): tangga + pintu langit malam
    s += `<rect x="640" y="250" width="200" height="270" rx="10" fill="#1E2A4A" ${S(6)}/>`;
    s += `<circle cx="790" cy="300" r="26" fill="#FFF3C4" ${S(3)}/><circle cx="780" cy="292" r="22" fill="#1E2A4A"/>`;
    [[680, 290], [720, 340], [760, 380], [700, 420], [810, 440]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="3" fill="#FFF3C4"/>`; });
    s += `<rect x="640" y="250" width="200" height="270" rx="10" fill="none" ${S(6)}/>`;
    for (let i = 0; i < 6; i++) s += `<rect x="${860 + i * 0}" y="${500 - i * 44}" width="${180 - i * 14}" height="22" fill="${PAL.kayuMuda}" ${S(4)} transform="translate(${i * 14},0)"/>`;
    s += `<rect x="864" y="196" width="190" height="54" rx="8" fill="${PAL.kuning}" ${S(5)}/>` + T(959, 234, 'ROOFTOP ↑', 32);
    // balkon lantai atas
    s += `<rect x="0" y="540" width="${W}" height="30" fill="${PAL.kayuMuda}" ${S(5)}/>`;
    for (let x = 20; x < W; x += 46) s += `<rect x="${x}" y="570" width="14" height="44" fill="${PAL.kayu}" ${S(3)}/>`;
    s += `<rect x="0" y="612" width="${W}" height="44" fill="${PAL.kayuTua}" ${S(6)}/>`;
    // dinding lantai bawah
    s += planks(0, 656, W, 900, '#A8703F', 70, false);
    s += `<rect x="0" y="656" width="${W}" height="14" fill="#7A4E2A"/>`;
    // papan nama
    s += `<path d="M390,656 L390,700 M690,656 L690,700" stroke="${INK}" stroke-width="5"/>`;
    s += `<rect x="300" y="690" width="480" height="112" rx="18" fill="${PAL.hijau}" ${S(7)}/>`;
    s += `<rect x="314" y="704" width="452" height="84" rx="12" fill="none" stroke="${PAL.lampu}" stroke-width="3"/>`;
    s += T(540, 754, 'WARKOP SEMESTA', 42, { fill: '#FFF3C4' }) + T(540, 784, 'BUKA 24 JAM', 22, { fill: PAL.kuning });
    // papan menu (kiri)
    s += `<rect x="40" y="740" width="240" height="330" rx="10" fill="#2C3A32" stroke="${PAL.kayuTua}" stroke-width="16"/><rect x="40" y="740" width="240" height="330" rx="10" fill="none" ${S(4)}/>`;
    s += T(160, 790, 'MENU', 36, { fill: '#FFF3C4' });
    [['Kopi Hitam', '5rb'], ['Kopi Susu', '8rb'], ['Es Teh', '4rb'], ['Mie Rebus', '10rb'], ['Gorengan', '1rb']].forEach(([a, b], i) => {
      s += T(62, 838 + i * 44, a, 22, { fill: '#F4F1E8', anchor: 'start', weight: 600 }) + T(260, 838 + i * 44, b, 22, { fill: PAL.kuning, anchor: 'end' });
    });
    s += T(160, 1052, '+ menu dari komen', 17, { fill: '#9FD3B8', weight: 600 });
    // jendela parkiran (tengah)
    s += `<rect x="330" y="840" width="300" height="230" rx="8" fill="#1B2440"/>`;
    s += `<circle cx="580" cy="880" r="20" fill="#FFF3C4"/><circle cx="571" cy="874" r="17" fill="#1B2440"/>`;
    s += `<rect x="330" y="1010" width="300" height="60" fill="#3A3F4A"/><path d="M330,1010 L630,1010" stroke="#E8E35A" stroke-width="3" stroke-dasharray="20 14"/>`;
    // motor siluet + plang P
    s += `<g transform="translate(420,1046)" fill="#0F1426"><circle cx="-34" cy="0" r="17"/><circle cx="38" cy="0" r="17"/><path d="M-34,0 L-10,-26 L24,-26 L38,0 Z M-6,-26 L-14,-44 L6,-44 M20,-26 L30,-40"/></g><circle cx="386" cy="1046" r="7" fill="#3A3F4A"/><circle cx="458" cy="1046" r="7" fill="#3A3F4A"/>`;
    s += `<rect x="560" y="930" width="8" height="90" fill="#9AA3AD"/><rect x="542" y="900" width="44" height="44" rx="6" fill="#2F80ED" ${S(3)}/>` + T(564, 934, 'P', 32, { fill: '#FFFFFF' });
    s += `<rect x="330" y="840" width="300" height="230" rx="8" fill="none" stroke="${PAL.kayuTua}" stroke-width="16"/><path d="M480,840 L480,1070 M330,955 L630,955" stroke="${PAL.kayuTua}" stroke-width="10"/><rect x="330" y="840" width="300" height="230" rx="8" fill="none" ${S(4)}/>`;
    s += T(480, 830, 'PARKIRAN', 20, { fill: '#FFF3C4' });
    // pintu belakang
    s += `<rect x="650" y="830" width="120" height="300" rx="8" fill="#5C3A22" ${S(6)}/>`;
    s += `<path d="M650,838 L658,838 L658,1130 L650,1130 Z" fill="#0E0A08"/><circle cx="752" cy="990" r="8" fill="${PAL.kuning}" ${S(3)}/>`;
    s += `<rect x="664" y="860" width="92" height="40" rx="4" fill="${PAL.krem}" ${S(3)}/>` + T(710, 878, 'PINTU', 15) + T(710, 895, 'BELAKANG', 15);
    s += `<circle cx="672" cy="1000" r="4" fill="#FFE08A"/><circle cx="688" cy="1000" r="4" fill="#FFE08A"/>`;
    // papan bon (kanan)
    s += `<rect x="800" y="700" width="250" height="200" rx="8" fill="#C79A63" stroke="${PAL.kayuTua}" stroke-width="12"/><rect x="800" y="700" width="250" height="200" rx="8" fill="none" ${S(4)}/>`;
    s += T(925, 744, 'PAPAN BON', 26, { fill: INK });
    [[826, 760, -4], [904, 766, 3], [976, 758, -2], [860, 830, 2], [950, 832, -3]].forEach(([x, y, r]) => {
      s += `<g transform="rotate(${r},${x + 30},${y + 26})"><rect x="${x}" y="${y}" width="62" height="54" fill="#FFF8EC" ${S(2)}/><circle cx="${x + 31}" cy="${y + 6}" r="5" fill="#D64541"/><path d="M${x + 10},${y + 22} L${x + 52},${y + 22} M${x + 10},${y + 34} L${x + 44},${y + 34}" stroke="#B9A98A" stroke-width="3"/></g>`;
    });
    // rak biji kopi
    s += `<rect x="790" y="984" width="270" height="16" fill="${PAL.kayuTua}" ${S(4)}/>`;
    [[808, 'BIJI'], [872, 'GULA'], [936, 'TEH'], [1000, 'BIJI']].forEach(([x, l], i) => {
      s += `<rect x="${x}" y="${916}" width="52" height="68" rx="8" fill="#E6F4FA" ${S(3)}/><rect x="${x + 3}" y="${936}" width="46" height="45" rx="5" fill="${['#5C3A22', '#F4F1E8', '#8F5A2A', '#5C3A22'][i]}"/><rect x="${x + 4}" y="908" width="44" height="12" rx="4" fill="#B23A3A" ${S(2)}/>`;
      s += `<rect x="${x + 6}" y="948" width="40" height="16" rx="3" fill="#FFF8EC"/>` + T(x + 26, 961, l, 12);
    });
        // meja panjang + bangku (di bawah jendela)
    s += `<rect x="300" y="1180" width="420" height="26" rx="6" fill="${PAL.kayuMuda}" ${S(5)}/><rect x="310" y="1206" width="400" height="14" fill="${PAL.kayuTua}"/>`;
    s += `<path d="M330,1220 L330,1330 M690,1220 L690,1330" stroke="${INK}" stroke-width="18"/><path d="M330,1220 L330,1330 M690,1220 L690,1330" stroke="${PAL.kayu}" stroke-width="10"/>`;
    s += T(510, 1200, 'MEJA PANJANG', 16, { fill: '#5C3A22' });
    [[360, '#F4F1E8'], [440, '#E6F4FA'], [600, '#F4F1E8']].forEach(([x, c]) => { s += `<path d="M${x},1180 L${x + 3},1152 L${x + 25},1152 L${x + 28},1180 Z" fill="${c}" ${S(3)}/>`; });
    s += stool(360, 1340, '#D64541') + stool(500, 1340, '#2F80ED') + stool(650, 1340, '#D64541');
    // lantai
    s += `<rect x="0" y="1340" width="${W}" height="${H - 1340}" fill="#6B4328"/>`;
    for (let i = -6; i < 14; i++) s += `<path d="M${540 + i * 40},1340 L${540 + i * 150},${H}" stroke="#57361F" stroke-width="5"/>`;
    [1420, 1530, 1660, 1810].forEach((y) => { s += `<path d="M0,${y} L${W},${y}" stroke="#57361F" stroke-width="4"/>`; });
    s += `<path d="M0,1340 L${W},1340" ${S(6)}/>`;
    return s;
  }

  /* ---------------- mesin espresso tua ---------------- */
  function espresso(x, y, st) {
    // x,y = kiri-bawah di atas meja bar
    const t = st.t || 0, sh = st.shake || 0, broken = !!st.broken, g = st.gauge || 0;
    const jx = sh ? Math.sin(t * 61) * 6 * sh : 0, jy = sh ? Math.cos(t * 47) * 3 * sh : 0;
    const tilt = broken ? -6 : 0;
    const body = broken ? '#7E2A22' : '#B5392F';
    const ang = -120 + 240 * Math.min(1, g) + (sh ? Math.sin(t * 40) * 8 * sh : 0);
    let s = `<g transform="translate(${n(x + jx)},${n(y + jy)}) rotate(${tilt},100,0)">`;
    // cangkir di atas
    s += `<rect x="20" y="-262" width="160" height="12" rx="4" fill="#C9CCD1" ${S(3)}/>`;
    [36, 76, 116].forEach((cx) => { s += `<path d="M${cx},-262 L${cx + 4},-290 L${cx + 26},-290 L${cx + 30},-262 Z" fill="#F4F1E8" ${S(3)}/>`; });
    // badan
    s += `<rect x="0" y="-250" width="200" height="190" rx="18" fill="${body}" ${S(6)}/>`;
    s += `<rect x="14" y="-236" width="172" height="34" rx="8" fill="#D5DADF" ${S(4)}/>`;
    s += T(100, -212, broken ? 'RUSAK' : 'TAHUN 1987', 18, { fill: broken ? '#B23A3A' : INK });
    // pengukur tekanan
    s += `<circle cx="100" cy="-150" r="36" fill="#F4F1E8" ${S(5)}/>`;
    s += `<path d="M100,-150 m-26,15 A30,30 0 0,1 74,-165" fill="none" stroke="#3E8E5E" stroke-width="6"/><path d="M122,-170 A30,30 0 0,1 126,-135" fill="none" stroke="#D64541" stroke-width="6"/>`;
    s += `<g transform="rotate(${n(ang)},100,-150)"><path d="M100,-150 L100,-178" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g><circle cx="100" cy="-150" r="6" fill="${INK}"/>`;
    if (broken) s += `<path d="M78,-170 L98,-150 L86,-132 M110,-176 L104,-158" fill="none" stroke="${INK}" stroke-width="3"/>`;
    // group head + portafilter
    s += `<rect x="40" y="-60" width="120" height="24" rx="6" fill="#9AA3AD" ${S(4)}/>`;
    s += `<rect x="70" y="-36" width="60" height="20" rx="6" fill="#C9CCD1" ${S(4)}/>`;
    s += `<rect x="128" y="-34" width="60" height="16" rx="8" fill="#1A1A1F" ${S(3)}/>`;
    // steam wand
    s += `<path d="M200,-120 Q228,-110 226,-40" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M200,-120 Q228,-110 226,-40" fill="none" stroke="#C9CCD1" stroke-width="6" stroke-linecap="round"/>`;
    s += `<circle cx="196" cy="-196" r="14" fill="#1A1A1F" ${S(3)}/>`;
    // tatakan
    s += `<rect x="30" y="-12" width="140" height="12" rx="3" fill="#9AA3AD" ${S(3)}/>`;
    if (broken) {
      s += `<path d="M-6,-180 Q30,-196 50,-176 M150,-250 L170,-280 L150,-292 L172,-310" fill="none" stroke="${INK}" stroke-width="5"/>`;
      s += `<ellipse cx="60" cy="-110" rx="34" ry="22" fill="#2B2320" opacity="0.6"/><ellipse cx="150" cy="-80" rx="26" ry="16" fill="#2B2320" opacity="0.6"/>`;
    }
    s += '</g>';
    // uap
    const steam = Math.max(sh, broken ? 0.6 : 0.15);
    for (let i = 0; i < 4; i++) {
      const p = ((t * (0.8 + steam) + i * 0.25) % 1);
      const sx = x + 226 + Math.sin(p * 6 + i) * 14 + p * 30, sy = y - 40 - p * 220;
      s += `<circle cx="${n(sx)}" cy="${n(sy)}" r="${n(10 + p * 30 * steam)}" fill="#FFFFFF" opacity="${n((1 - p) * 0.7 * steam * 100) / 100}"/>`;
      const sx2 = x + 100 + Math.sin(p * 5 + i * 2) * 20, sy2 = y - 290 - p * 160;
      s += `<circle cx="${n(sx2)}" cy="${n(sy2)}" r="${n(8 + p * 24 * steam)}" fill="${broken ? '#8D8580' : '#FFFFFF'}" opacity="${n((1 - p) * 0.6 * steam * 100) / 100}"/>`;
    }
    return s;
  }

  /* ---------------- meja bar + gudang ---------------- */
  const BAR = { x: 600, top: 1290, machineX: 868 };
  function counter(st) {
    let s = '';
    // karung gudang biji
    [[566, 1560, 1], [520, 1560, 0], [548, 1470, 0]].forEach(([x, y, k]) => {
      s += `<path d="M${x - 50},${y} Q${x - 60},${y - 80} ${x - 36},${y - 100} L${x + 36},${y - 100} Q${x + 60},${y - 80} ${x + 50},${y} Z" fill="#C8A878" ${S(5)}/>`;
      s += `<path d="M${x - 30},${y - 100} Q${x},${y - 116} ${x + 30},${y - 100}" fill="none" ${S(4)}/>`;
      if (y < 1500) s += `<rect x="${x - 34}" y="${y - 66}" width="68" height="30" rx="3" fill="#FFF8EC" ${S(2)}/>` + T(x, y - 45, 'BIJI', 16);
    });
    // meja bar
    s += `<rect x="${BAR.x}" y="${BAR.top}" width="${W - BAR.x + 20}" height="34" rx="6" fill="${PAL.kayuMuda}" ${S(6)}/>`;
    s += `<rect x="${BAR.x + 10}" y="${BAR.top + 34}" width="${W - BAR.x}" height="${GROUND_BACK - BAR.top - 30}" fill="${PAL.kayu}" ${S(6)}/>`;
    for (let x = BAR.x + 60; x < W; x += 70) s += `<path d="M${x},${BAR.top + 40} L${x},${GROUND_BACK}" stroke="${shade(PAL.kayu, -0.22)}" stroke-width="4"/>`;
    s += `<rect x="${BAR.x + 40}" y="${BAR.top + 70}" width="180" height="70" rx="10" fill="${PAL.hijau}" ${S(4)}/>` + T(BAR.x + 130, BAR.top + 115, 'KASIR', 28, { fill: '#FFF3C4' });
    s += espresso(BAR.machineX, BAR.top, st);
    // toples gula di meja
    s += `<rect x="${BAR.x + 30}" y="${BAR.top - 58}" width="50" height="58" rx="8" fill="#E6F4FA" ${S(3)}/><rect x="${BAR.x + 33}" y="${BAR.top - 36}" width="44" height="34" rx="5" fill="#F4F1E8"/>`;
    return s;
  }

  /* ---------------- etalase gorengan ---------------- */
  const ETALASE = { x: 30, w: 320, top: 1250 };
  function etalase() {
    const { x, w, top } = ETALASE;
    let s = '';
    s += `<rect x="${x}" y="${top + 170}" width="${w}" height="170" rx="10" fill="${PAL.hijau}" ${S(6)}/>`;
    s += `<rect x="${x + 20}" y="${top + 196}" width="${w - 40}" height="70" rx="8" fill="${shade(PAL.hijau, -0.2)}" ${S(3)}/>`;
    s += T(x + w / 2, top + 244, 'GORENGAN', 34, { fill: PAL.kuning });
    s += `<circle cx="${x + 50}" cy="${top + 350}" r="22" fill="#2A2A30" ${S(4)}/><circle cx="${x + w - 50}" cy="${top + 350}" r="22" fill="#2A2A30" ${S(4)}/>`;
    // kaca
    s += `<rect x="${x}" y="${top}" width="${w}" height="170" rx="8" fill="#DDF1F8" ${S(6)}/>`;
    s += `<path d="M${x + 6},${top + 90} L${x + w - 6},${top + 90}" stroke="${INK}" stroke-width="4"/>`;
    // gorengan
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
      const gx = x + 36 + i * 50, gy = top + 76 + r * 84;
      const k = (i + r) % 3;
      if (k === 0) s += `<ellipse cx="${gx}" cy="${gy - 10}" rx="22" ry="13" fill="#D9A04A" ${S(3)}/><path d="M${gx - 10},${gy - 14} L${gx - 4},${gy - 8} M${gx + 6},${gy - 16} L${gx + 10},${gy - 8}" stroke="#9C6A22" stroke-width="2"/>`;
      else if (k === 1) s += `<rect x="${gx - 20}" y="${gy - 24}" width="40" height="22" rx="5" fill="#C98A3A" ${S(3)}/><path d="M${gx - 12},${gy - 16} L${gx + 12},${gy - 16}" stroke="#F4E3B5" stroke-width="2"/>`;
      else s += `<path d="M${gx - 22},${gy - 6} Q${gx - 20},${gy - 28} ${gx + 4},${gy - 26} Q${gx + 24},${gy - 22} ${gx + 22},${gy - 6} Z" fill="#E8B04A" ${S(3)}/>`;
    }
    s += `<path d="M${x + 24},${top + 14} L${x + 64},${top + 150}" stroke="#FFFFFF" stroke-width="10" opacity="0.5"/>`;
    s += `<rect x="${x - 10}" y="${top - 16}" width="${w + 20}" height="20" rx="6" fill="${PAL.kayuMuda}" ${S(5)}/>`;
    return s;
  }

  module.exports = { W, H, GROUND_BACK, GROUND_FRONT, BAR, ETALASE, back, counter, etalase, espresso, T };
})();

  window.WarkopDunia = module.exports;
})();
