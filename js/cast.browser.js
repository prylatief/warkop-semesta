/* DIBANGUN OTOMATIS dari warkop/cast.js oleh web/build.cjs. Jangan diedit di sini. */
(function () {
  var module = { exports: {} };
  var require = function () { return window.Asep; };
/* =====================================================================
   WARKOP SEMESTA — pemeran tetap
   Semua pemeran manusia pakai rig dan wajah Asep yang sama (asep.js),
   jadi gayanya pasti seragam. File ini cuma MENAMBAH entri ke registry
   Asep (rambut/topi, atasan, barang, preset) dan menggambar Kucing Semesta.
   asep.js tidak diubah.

   Pemeran:
     sinta   Mbak Sinta, pemilik. Rambut dicepol, apron hijau, buku bon.
     asep    Asep, pegawai: kurir antar-meja + tukang gorengan (ganti Darto).
     komar   Bang Komar, barista sok profesional. Dasi kupu-kupu, kumis tipis.
     lastri  Nenek Lastri, pelanggan Meja 1. Kerudung, kacamata, gelas teh.
     bimo    Pak Bimo, satpam parkiran. Topi satpam, kumis tebal.
     kucing  Kucing Semesta, oranye, tidur di atas etalase.
   ===================================================================== */
(function () {
  'use strict';
  const Asep = require('../asep/asep.js');
  const { HEAD, TOP, PROPS, PRESETS, shade, INK, OL, OL3 } = Asep;
  const n = (v) => Math.round(v * 10) / 10;
  const TORSO = 'M152,432 L146,304 Q144,270 178,266 L222,266 Q256,270 254,304 L248,432 Z';

  /* ---------- palet warkop ---------- */
  const PAL = {
    kayu: '#8A5A36', kayuTua: '#5C3A22', kayuMuda: '#B07A4C',
    hijau: '#2F7D4F', kuning: '#F2B705', lampu: '#FFD36B', oren: '#E8892B', krem: '#F4E6CC',
  };

  /* ---------- detail wajah tambahan (dibungkus ke semua kepala) ---------- */
  // field karakter: lashes, kumis ('tipis'|'tebal'), jenggot, wrinkles, soot
  function faceExtras(c) {
    let s = '';
    if (c.lashes) s += `<path d="M161,172 L152,165 M160,179 L150,177 M239,172 L248,165 M240,179 L250,177" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
    if (c.wrinkles) s += `<path d="M146,182 Q141,189 146,196 M254,182 Q259,189 254,196 M168,230 Q163,238 169,245 M232,230 Q237,238 231,245" fill="none" stroke="${shade(c.skinColor, -0.3)}" stroke-width="2.5" stroke-linecap="round"/>`;
    if (c.kumis === 'tipis') s += `<path d="M174,215 Q187,205 200,212 Q213,205 226,215 Q213,212 200,216 Q187,212 174,215 Z" fill="${c.hairColor}" ${OL3}/>`;
    if (c.kumis === 'tebal') s += `<path d="M164,218 Q172,202 200,208 Q228,202 236,218 Q232,226 220,220 Q210,216 200,218 Q190,216 180,220 Q168,226 164,218 Z" fill="${c.hairColor}" ${OL3}/>`;
    if (c.jenggot) s += `<path d="M190,244 Q200,262 210,244 Q200,250 190,244 Z" fill="${c.hairColor}" ${OL3}/>`;
    if (c.soot) s += `<g opacity="0.85"><ellipse cx="168" cy="196" rx="30" ry="18" fill="#3A3330"/><ellipse cx="236" cy="150" rx="26" ry="14" fill="#3A3330"/><ellipse cx="214" cy="232" rx="18" ry="10" fill="#3A3330"/></g>
      <circle cx="160" cy="178" r="5" fill="#FFFFFF"/><circle cx="228" cy="178" r="5" fill="#FFFFFF"/>`;
    return s;
  }
  for (const k of Object.keys(HEAD)) {
    if (HEAD[k].__wrapped) continue;
    const orig = HEAD[k].svg;
    HEAD[k].svg = (c) => faceExtras(c) + orig(c);
    HEAD[k].__wrapped = true;
  }
  function addHead(key, def) { const orig = def.svg; def.svg = (c) => faceExtras(c) + orig(c); def.__wrapped = true; HEAD[key] = def; }

  /* ---------- rambut & penutup kepala baru ---------- */
  addHead('cepol', {
    label: 'Rambut dicepol (Mbak Sinta)', hideHairTop: true,
    svg: (c) => { const h = c.hairColor, band = c.headColor || PAL.hijau; return `
      <path d="M233,34 L256,98" stroke="#F2B705" stroke-width="9" stroke-linecap="round"/><path d="M233,34 L238,48" stroke="#E86A6A" stroke-width="9" stroke-linecap="round"/>
      <circle cx="200" cy="64" r="36" fill="${h}" ${OL}/>
      <path d="M176,52 Q200,36 222,50 M178,74 Q200,90 224,72" fill="none" stroke="${shade(h, 0.3)}" stroke-width="4" stroke-linecap="round"/>
      <rect x="176" y="92" width="48" height="14" rx="6" fill="${band}" ${OL3}/>
      <path d="M124,180 Q110,96 200,88 Q290,96 276,180 Q272,140 252,124 Q226,116 204,130 Q200,118 196,130 Q174,116 148,124 Q128,140 124,180 Z" fill="${h}" ${OL3}/>
      <path d="M150,108 Q172,98 192,104" fill="none" stroke="${shade(h, 0.3)}" stroke-width="4" stroke-linecap="round"/>
      <path d="M128,176 Q120,206 132,232" fill="none" stroke="${h}" stroke-width="7" stroke-linecap="round"/>`; },
  });
  addHead('kerudung', {
    label: 'Kerudung', hideHairTop: true,
    svg: (c) => { const col = c.headColor || '#8C3B4A', d = shade(col, -0.2); return `
      <path fill-rule="evenodd" d="M200,76 Q294,78 294,196 Q294,248 268,270 Q304,292 304,334 Q200,356 96,334 Q96,292 132,270 Q106,248 106,196 Q106,78 200,76 Z M136,186 a64,66 0 1,0 128,0 a64,66 0 1,0 -128,0 Z" fill="${col}" ${OL}/>
      <path d="M140,150 Q200,112 260,150" fill="none" stroke="${shade(col, 0.35)}" stroke-width="6" stroke-linecap="round"/>
      <path d="M132,272 Q200,300 268,272" fill="none" stroke="${d}" stroke-width="4"/>
      <path d="M150,300 Q170,322 164,340 M250,300 Q230,322 236,340" fill="none" stroke="${d}" stroke-width="3"/>`; },
  });
  addHead('klimis', {
    label: 'Rambut klimis jambul (Bang Komar)', hideHairTop: true,
    svg: (c) => { const h = c.hairColor; return `
      <path d="M124,172 Q108,102 166,82 Q204,60 252,76 Q292,94 278,172 Q272,132 250,120 Q210,108 170,120 Q140,128 124,172 Z" fill="${h}" ${OL3}/>
      <path d="M150,104 Q196,42 262,80 Q236,78 220,94 Q196,82 150,104 Z" fill="${h}" ${OL3}/>
      <path d="M176,82 Q204,60 236,70" fill="none" stroke="${shade(h, 0.4)}" stroke-width="5" stroke-linecap="round"/>`; },
  });
  addHead('topi_satpam', {
    label: 'Topi satpam', hideHairTop: true,
    svg: (c) => { const col = c.headColor || '#1F2A44'; return `
      <path d="M122,118 Q118,66 200,58 Q282,66 278,118 Z" fill="${col}" ${OL}/>
      <rect x="128" y="108" width="144" height="22" rx="6" fill="${shade(col, -0.25)}" ${OL3}/>
      <path d="M132,128 Q200,116 268,128 Q262,150 200,150 Q138,150 132,128 Z" fill="#141418" ${OL3}/>
      <path d="M200,72 L214,80 L212,98 L200,106 L188,98 L186,80 Z" fill="${PAL.kuning}" ${OL3}/>
      <path d="M130,108 Q200,96 270,108" fill="none" stroke="${PAL.kuning}" stroke-width="3"/>`; },
  });

  /* ---------- atasan baru ---------- */
  TOP.celemek_sinta = {
    label: 'Baju + apron hijau (Mbak Sinta)', sleeve: 'long', color: '#E9C46A',
    svg: (c) => { const a = c.apronColor || PAL.hijau, d = shade(a, -0.22); return `<path d="${TORSO}" fill="${c.topColor}" ${OL}/>
      <path d="M180,268 Q200,288 220,268" fill="none" stroke="${shade(c.topColor, -0.3)}" stroke-width="4"/>
      <path d="M170,302 L182,268 M230,302 L218,268" stroke="${d}" stroke-width="7" stroke-linecap="round"/>
      <path d="M164,302 L236,302 L240,360 Q256,366 258,420 L266,524 Q200,538 134,524 L142,420 Q144,366 160,360 Z" fill="${a}" ${OL}/>
      <rect x="146" y="372" width="108" height="14" rx="5" fill="${d}" ${OL3}/>
      <rect x="174" y="430" width="52" height="40" rx="6" fill="${d}" ${OL3}/>
      <path d="M212,442 L222,404" stroke="${PAL.kuning}" stroke-width="6" stroke-linecap="round"/>
      <path d="M188,318 Q200,312 212,318 L210,336 Q200,342 190,336 Z" fill="${shade(a, 0.25)}" ${OL3}/>
      <path d="M194,322 L206,322 L205,330 L195,330 Z M206,324 Q211,325 209,329" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5"/>`; },
  };
  TOP.kemeja_barista = {
    label: 'Kemeja putih + apron hitam (Bang Komar)', sleeve: 'long', color: '#F7F5EF',
    svg: (c) => `<path d="${TORSO}" fill="${c.topColor}" ${OL}/>
      <path d="M176,266 L190,288 L200,276 L210,288 L224,266" fill="${shade(c.topColor, -0.08)}" ${OL3}/>
      <path d="M168,304 L180,276 M232,304 L220,276" stroke="#1E1E22" stroke-width="7" stroke-linecap="round"/>
      <path d="M162,304 L238,304 L242,362 Q256,368 256,420 L262,520 Q200,532 138,520 L144,420 Q144,368 158,362 Z" fill="#1E1E22" ${OL}/>
      <rect x="176" y="324" width="48" height="16" rx="3" fill="#F4F1E8" stroke="${INK}" stroke-width="2"/>
      <text x="200" y="336" font-family="Inter, sans-serif" font-weight="800" font-size="11" text-anchor="middle" fill="${INK}">KOMAR</text>
      <path d="M182,268 L200,280 L182,292 Z M218,268 L200,280 L218,292 Z" fill="#C0392B" ${OL3}/><circle cx="200" cy="280" r="6" fill="#922B21" ${OL3}/>
      <rect x="150" y="380" width="100" height="10" rx="4" fill="#2E2E34"/>`,
  };
  TOP.kaos_warkop = {
    label: 'Kaos krem + celemek pinggang (Asep kurir)', sleeve: 'short', color: '#F2E3C6',
    svg: (c) => { const ap = c.apronColor || '#7A4A2A'; return `<path d="${TORSO}" fill="${c.topColor}" ${OL}/>
      <path d="M180,268 Q200,290 220,268" fill="none" stroke="${shade(c.topColor, -0.3)}" stroke-width="5"/>
      <path d="M206,316 L232,316 L230,340 Q219,346 208,340 Z" fill="${PAL.hijau}" ${OL3}/>
      <path d="M232,322 Q240,324 237,332 Q235,336 230,334" fill="none" stroke="${INK}" stroke-width="2.5"/>
      <path d="M212,310 Q216,302 212,296 M222,310 Q226,302 222,296" fill="none" stroke="${shade(c.topColor, -0.35)}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M148,392 L252,392 L258,500 Q200,512 142,500 Z" fill="${ap}" ${OL}/>
      <rect x="146" y="388" width="108" height="12" rx="4" fill="${shade(ap, -0.25)}" ${OL3}/>
      <rect x="164" y="420" width="34" height="30" rx="4" fill="${shade(ap, -0.15)}" ${OL3}/>
      <path d="M148,268 Q138,300 146,336 L162,336 Q158,302 172,270 Z" fill="#FFFFFF" ${OL3}/>
      <path d="M144,300 L160,300 M144,316 L160,316" stroke="#4F8FD1" stroke-width="3"/>`; },
  };
  TOP.seragam_satpam = {
    label: 'Seragam satpam (Pak Bimo)', sleeve: 'short', color: '#E9EEF3',
    svg: (c) => { const nv = '#1F2A44'; return `<path d="${TORSO}" fill="${c.topColor}" ${OL}/>
      <path d="M176,266 L190,290 L200,278 L210,290 L224,266" fill="${shade(c.topColor, -0.1)}" ${OL3}/>
      <path d="M194,282 L206,282 L210,350 L200,362 L190,350 Z" fill="${nv}" ${OL3}/>
      <rect x="146" y="272" width="34" height="12" rx="4" fill="${nv}" ${OL3}/><rect x="220" y="272" width="34" height="12" rx="4" fill="${nv}" ${OL3}/>
      <path d="M162,312 L184,312 L186,330 L173,338 L160,330 Z" fill="${PAL.kuning}" ${OL3}/>
      <rect x="214" y="312" width="32" height="10" rx="2" fill="${nv}" stroke="${INK}" stroke-width="2"/>
      <rect x="214" y="328" width="32" height="26" rx="3" fill="${shade(c.topColor, -0.08)}" ${OL3}/>
      <path d="M178,272 Q168,320 200,372 Q232,320 222,272" fill="none" stroke="#9AA3AD" stroke-width="2"/>
      <path d="M200,372 L200,384" stroke="#9AA3AD" stroke-width="2"/><rect x="192" y="382" width="16" height="10" rx="4" fill="#C9CCD1" ${OL3}/>
      <rect x="148" y="414" width="104" height="18" fill="#141418" ${OL3}/><rect x="190" y="412" width="20" height="22" rx="3" fill="${PAL.kuning}" ${OL3}/>`; },
  };
  TOP.kebaya_lastri = {
    label: 'Kebaya (Nenek Lastri)', sleeve: 'long', color: '#EBD9B4',
    svg: (c) => { const f = c.flowerColor || '#8C3B4A'; let dots = '';
      [[170, 360], [226, 352], [190, 400], [236, 404], [164, 412], [210, 380]].forEach(([x, y]) => { dots += `<g transform="translate(${x},${y})"><circle r="4" fill="${f}"/><circle cx="6" r="3" fill="${f}"/><circle cx="-6" r="3" fill="${f}"/><circle cy="6" r="3" fill="${f}"/><circle cy="-6" r="3" fill="${f}"/><circle r="2" fill="${PAL.kuning}"/></g>`; });
      return `<path d="${TORSO}" fill="${c.topColor}" ${OL}/>${dots}
      <path d="M200,330 L200,432" stroke="${shade(c.topColor, -0.3)}" stroke-width="3"/>
      <circle cx="200" cy="340" r="9" fill="${PAL.kuning}" ${OL3}/>`; },
  };

  /* ---------- barang baru ---------- */
  PROPS.nampan = {
    label: 'Nampan isi kopi + gorengan', hold: [44, -128], front: true,
    svg: () => `<g transform="translate(-14,-2)">
      <path d="M-40,-34 L-16,-34 L-19,-2 L-37,-2 Z" fill="#F4F1E8" ${OL3}/><path d="M-39,-24 L-17,-24 L-18,-12 L-38,-12 Z" fill="#7A4A2A"/>
      <path d="M-6,-46 L18,-46 L15,-2 L-3,-2 Z" fill="#E6F4FA" ${OL3}/><path d="M-5,-32 L17,-32 L15,-4 L-3,-4 Z" fill="#C0642A" opacity="0.85"/>
      <ellipse cx="44" cy="-6" rx="26" ry="7" fill="#FFFFFF" ${OL3}/>
      <path d="M26,-10 Q34,-26 44,-14 Q52,-28 62,-10 Z" fill="#D9A04A" ${OL3}/><path d="M34,-14 L40,-20 M48,-16 L54,-22" stroke="#9C6A22" stroke-width="2"/>
      <rect x="-60" y="-4" width="132" height="12" rx="6" fill="#9AA3AD" ${OL}/>
      <rect x="-56" y="-2" width="124" height="3" fill="#D5DADF"/></g>`,
  };
  PROPS.buku_bon = {
    label: 'Buku bon', hold: [22, -98], front: true,
    svg: () => `<g transform="rotate(-8)"><rect x="-42" y="-34" width="58" height="74" rx="4" fill="#F4E6CC" ${OL}/>
      <rect x="-42" y="-34" width="58" height="16" rx="3" fill="${PAL.hijau}" ${OL3}/>
      <text x="-13" y="-22" font-family="Inter, sans-serif" font-weight="800" font-size="12" text-anchor="middle" fill="#FFFFFF">BON</text>
      <path d="M-34,-6 L8,-6 M-34,6 L8,6 M-34,18 L0,18 M-34,30 L4,30" stroke="#B9A98A" stroke-width="2.5"/></g>`,
  };
  PROPS.pitcher = {
    label: 'Milk jug barista', hold: [16, -102], front: true,
    svg: () => `<path d="M-24,-28 L14,-28 L20,26 Q-2,34 -26,26 Z" fill="#C9CCD1" ${OL}/>
      <path d="M-24,-28 L-36,-40 L-18,-30" fill="#C9CCD1" ${OL3}/>
      <path d="M14,-18 Q32,-14 28,10 L18,12" fill="none" ${OL}/>
      <path d="M-16,-20 L-14,20" stroke="#EEF1F4" stroke-width="5" stroke-linecap="round"/>`,
  };
  PROPS.gelas_teh = {
    label: 'Gelas teh', hold: [16, -102], front: true,
    svg: () => `<path d="M-22,-30 L14,-30 L10,30 L-18,30 Z" fill="#E6F4FA" ${OL}/>
      <path d="M-21,-16 L13,-16 L10,27 L-18,27 Z" fill="#B5532A" opacity="0.85"/>
      <path d="M-14,-12 L-12,22" stroke="#FFFFFF" stroke-width="3" opacity="0.6"/>`,
  };

  /* ---------- preset pemeran ---------- */
  Object.assign(PRESETS, {
    // DIKUNCI 26 Des 2026 (pilihan Pry): rambut cepol. Jangan diganti tanpa alasan cerita.
    sinta: { head: 'cepol', top: 'celemek_sinta', bottom: 'celana_bahan', bottomColor: '#5A3B2A', shoes: 'sandal', acc: [], prop: 'buku_bon', expression: 'senyum', skin: 'sawo', lashes: true, hair: 'hitam' },
    asep_warkop: { head: 'none', top: 'kaos_warkop', bottom: 'celana_bahan', bottomColor: '#3E3A36', shoes: 'sandal', acc: [], prop: 'nampan', expression: 'senang' },
    komar: { head: 'klimis', top: 'kemeja_barista', bottom: 'celana_bahan', shoes: 'pantofel', acc: [], prop: 'pitcher', expression: 'ngedip', skin: '#B57A50', kumis: 'tipis', jenggot: true },
    lastri: { head: 'kerudung', headColor: '#8C3B4A', top: 'kebaya_lastri', bottom: 'sarung', bottomColor: '#6B4A2B', shoes: 'sandal', acc: ['kacamata'], prop: 'gelas_teh', expression: 'senyum', skin: 'terang', hair: '#B8B2AA', wrinkles: true, lashes: false },
    bimo: { head: 'topi_satpam', top: 'seragam_satpam', bottom: 'celana_bahan', bottomColor: '#1F2A44', shoes: 'pantofel', acc: [], prop: 'none', expression: 'kesel', pose: 'pinggang', skin: 'gelap', kumis: 'tebal' },
  });

  // skala tubuh per pemeran (dipakai renderer adegan + sheet)
  const CAST = {
    sinta: { name: 'Mbak Sinta', role: 'Pemilik warkop', preset: 'sinta', scale: 1.0 },
    asep: { name: 'Asep', role: 'Kurir antar-meja & gorengan', preset: 'asep_warkop', scale: 1.0 },
    komar: { name: 'Bang Komar', role: 'Barista "signature"', preset: 'komar', scale: 1.04 },
    lastri: { name: 'Nenek Lastri', role: 'Pelanggan Meja 1', preset: 'lastri', scale: 0.9 },
    bimo: { name: 'Pak Bimo', role: 'Satpam parkiran', preset: 'bimo', scale: 1.1 },
    kucing: { name: 'Kucing Semesta', role: 'Pemilik sebenarnya', cat: true, scale: 1.0 },
  };

  /* ---------- Kucing Semesta ---------- */
  // origin: tengah bawah (lantai/etalase). mode: tidur | duduk | kaget
  function cat(st) {
    const s = Object.assign({ mode: 'tidur', t: 0, blink: 0, tail: 0, look: [0, 0] }, st || {});
    const O = PAL.oren, D = shade(O, -0.25), L = shade(O, 0.45), t = s.t;
    const sw = Math.sin(t * 2.2 + s.tail) * 14;
    let g = '';
    if (s.mode === 'tidur') {
      const br = 1 + Math.sin(t * Math.PI * 2 * 0.35) * 0.03;
      g += `<path d="M70,-14 Q118,-8 112,-40 Q${n(106 + sw * 0.3)},-58 ${n(92 + sw * 0.4)},-50" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M70,-14 Q118,-8 112,-40 Q${n(106 + sw * 0.3)},-58 ${n(92 + sw * 0.4)},-50" fill="none" stroke="${O}" stroke-width="14" stroke-linecap="round"/>`;
      g += `<g transform="scale(1,${n(br * 100) / 100})"><ellipse cx="10" cy="-44" rx="84" ry="46" fill="${O}" ${OL}/>`;
      g += `<path d="M-10,-88 Q-4,-70 -12,-56 M18,-90 Q24,-72 16,-58 M46,-84 Q50,-68 42,-54" fill="none" stroke="${D}" stroke-width="7" stroke-linecap="round"/>`;
      g += `<ellipse cx="-4" cy="-6" rx="54" ry="10" fill="${L}" ${OL3}/></g>`;
      // kepala rebah
      g += `<g transform="translate(-62,-40)"><path d="M-34,-24 L-40,-62 L-12,-38 Z M18,-36 L34,-64 L38,-24 Z" fill="${O}" ${OL}/><path d="M-32,-32 L-34,-52 L-20,-38 Z M22,-38 L30,-54 L32,-32 Z" fill="#F7B3A4"/>
        <ellipse cx="0" cy="0" rx="46" ry="38" fill="${O}" ${OL}/>
        <path d="M-6,-36 L-2,-22 M8,-36 L6,-22" stroke="${D}" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="0" cy="14" rx="22" ry="14" fill="${L}"/>
        <path d="M-26,0 Q-18,6 -10,0 M10,0 Q18,6 26,0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <path d="M-4,10 L4,10 L0,15 Z" fill="#E86A6A" stroke="${INK}" stroke-width="2"/>
        <path d="M-30,14 L-52,10 M-30,20 L-52,22 M30,14 L52,10 M30,20 L52,22" stroke="${INK}" stroke-width="2"/></g>`;
      const z = (t * 0.7) % 1;
      g += `<g opacity="${n((1 - z) * 100) / 100}" font-family="Inter, sans-serif" font-weight="800" fill="#FFFFFF" stroke="${INK}" stroke-width="3"><text x="${n(-40 + z * 20)}" y="${n(-110 - z * 60)}" font-size="${n(26 + z * 18)}">z</text><text x="${n(-10 + z * 30)}" y="${n(-150 - z * 70)}" font-size="${n(18 + z * 14)}">z</text></g>`;
      return g;
    }
    const kaget = s.mode === 'kaget';
    const puff = kaget ? 1.12 : 1;
    // ekor
    const tail = kaget ? `M40,-40 L60,-110 L48,-150 L70,-190` : `M44,-12 Q96,-10 ${n(92 + sw)},-60 Q${n(90 + sw * 1.4)},-96 ${n(70 + sw * 1.2)},-104`;
    g += `<path d="${tail}" fill="none" stroke="${INK}" stroke-width="${kaget ? 30 : 22}" stroke-linecap="round" stroke-linejoin="round"/><path d="${tail}" fill="none" stroke="${O}" stroke-width="${kaget ? 22 : 14}" stroke-linecap="round" stroke-linejoin="round"/>`;
    // badan duduk / melengkung
    if (kaget) g += `<path d="M-60,0 L-54,-60 Q-40,-128 10,-128 Q60,-128 62,-60 L58,0 L40,0 L36,-50 L-30,-50 L-36,0 Z" fill="${O}" ${OL}/>
      <path d="M-40,-118 L-46,-134 L-30,-124 L-28,-142 L-14,-128 L-6,-146 L4,-130 L16,-146 L22,-128 L36,-142 L38,-124 L54,-132 L48,-112" fill="${O}" ${OL3}/>`;
    else g += `<path d="M-52,0 Q-64,-60 -40,-104 Q0,-126 36,-104 Q60,-60 48,0 Z" fill="${O}" ${OL}/>
      <path d="M-30,-70 Q-20,-62 -30,-52 M30,-70 Q20,-62 30,-52" fill="none" stroke="${D}" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="-4" cy="-48" rx="22" ry="34" fill="${L}"/>
      <ellipse cx="-22" cy="-6" rx="16" ry="10" fill="${L}" ${OL3}/><ellipse cx="16" cy="-6" rx="16" ry="10" fill="${L}" ${OL3}/>`;
    // kepala
    const hy = kaget ? -150 : -138;
    const ex = s.blink > 0.85 && !kaget
      ? `<path d="M-30,0 Q-20,6 -10,0 M10,0 Q20,6 30,0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
      : kaget ? `<circle cx="-20" cy="-2" r="13" fill="#FFFFFF" ${OL3}/><circle cx="20" cy="-2" r="13" fill="#FFFFFF" ${OL3}/><circle cx="-20" cy="-2" r="4" fill="${INK}"/><circle cx="20" cy="-2" r="4" fill="${INK}"/>`
      : `<ellipse cx="${-20 + s.look[0]}" cy="${-2 + s.look[1]}" rx="8" ry="${n(11 * (1 - s.blink))}" fill="#3B7A3B" ${OL3}/><ellipse cx="${20 + s.look[0]}" cy="${-2 + s.look[1]}" rx="8" ry="${n(11 * (1 - s.blink))}" fill="#3B7A3B" ${OL3}/><ellipse cx="${-20 + s.look[0]}" cy="${-2 + s.look[1]}" rx="3" ry="${n(8 * (1 - s.blink))}" fill="${INK}"/><ellipse cx="${20 + s.look[0]}" cy="${-2 + s.look[1]}" rx="3" ry="${n(8 * (1 - s.blink))}" fill="${INK}"/>`;
    g += `<g transform="translate(0,${hy}) scale(${puff})">
      <path d="M-38,-18 L-44,-62 L-12,-38 Z M12,-38 L44,-62 L38,-18 Z" fill="${O}" ${OL}/><path d="M-36,-28 L-38,-50 L-22,-38 Z M22,-38 L38,-50 L36,-28 Z" fill="#F7B3A4"/>
      <ellipse cx="0" cy="0" rx="48" ry="40" fill="${O}" ${OL}/>
      <path d="M-8,-38 L-4,-22 M8,-38 L5,-22" stroke="${D}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="0" cy="18" rx="24" ry="15" fill="${L}"/>${ex}
      <path d="M-4,12 L4,12 L0,17 Z" fill="#E86A6A" stroke="${INK}" stroke-width="2"/>
      ${kaget ? `<ellipse cx="0" cy="28" rx="7" ry="8" fill="#5A1E1E" ${OL3}/>` : `<path d="M-8,22 Q-4,27 0,22 Q4,27 8,22" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`}
      <path d="M-30,16 L-56,12 M-30,22 L-56,26 M30,16 L56,12 M30,22 L56,26" stroke="${INK}" stroke-width="2"/></g>`;
    return g;
  }

  module.exports = { Asep, CAST, PAL, cat, faceExtras };
})();

  window.Warkop = module.exports;
})();
