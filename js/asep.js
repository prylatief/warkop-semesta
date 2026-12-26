/* =====================================================================
   ASEP — karakter sebagai kode
   Disalin dari Asep Studio (channel studio, asep-studio/asep/asep.js v1.0.0).
   Bagian karakter (rig, outfit, wajah, animasi) sama persis. Yang dibuang
   cuma latar besar studio (kamar_kos, masjid, proyek, kampus, danau),
   karena Warkop Semesta punya latar sendiri di warkop/world.js.
   Koordinat karakter: viewBox 0 0 400 640, tanah di y=600.
   ===================================================================== */
(function (root) {
  'use strict';

  const INK = '#2B1D14';
  const OL = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const OL3 = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const n = (v) => Math.round(v * 10) / 10;
  const rad = (d) => (d * Math.PI) / 180;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  function shade(hex, amt) {
    // amt -1..1 (negatif = lebih gelap)
    const h = hex.replace('#', '');
    const v = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
    let r = (v >> 16) & 255, g = (v >> 8) & 255, b = v & 255;
    const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
    r = f(r); g = f(g); b = f(b);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------------- rig ---------------- */
  const RIG = {
    head: { cx: 200, cy: 170, rx: 76, ry: 80 },
    shoulderL: { x: 152, y: 290 }, shoulderR: { x: 248, y: 290 },
    hipL: { x: 178, y: 420 }, hipR: { x: 222, y: 420 },
    upper: 70, fore: 64, leg: 150, armW: 26,
  };

  const SKIN = { terang: '#EBC096', sawo: '#C98E62', gelap: '#9A6440' };
  const HAIR = { hitam: '#1E1612', cokelat: '#4A2E1E' };

  /* ---------------- ekspresi ---------------- */
  const EXPRESSIONS = {
    senyum: { eyes: 'normal', brows: 'neutral', mouth: 'smile' },
    senang: { eyes: 'normal', brows: 'up', mouth: 'grin' },
    ketawa: { eyes: 'happy', brows: 'up', mouth: 'open', open: 0.75 },
    kaget: { eyes: 'wide', brows: 'high', mouth: 'o' },
    mikir: { eyes: 'look', look: [5, -4], brows: 'quirk', mouth: 'side' },
    sedih: { eyes: 'look', look: [0, 4], brows: 'sad', mouth: 'frown' },
    kesel: { eyes: 'normal', brows: 'angry', mouth: 'flat' },
    ngedip: { eyes: 'wink', brows: 'quirk', mouth: 'smirk' },
    datar: { eyes: 'normal', brows: 'neutral', mouth: 'flat' },
  };

  /* ---------------- pose (sudut bahu a, siku e; 0 = lurus ke bawah, + = keluar) ---------------- */
  const POSES = {
    auto: null, // pakai pose bawaan barang di tangan
    diam: { L: [8, -6], R: [8, -6] },
    dadah: { L: [8, -6], R: [150, 25] },
    tunjuk: { L: [8, -6], R: [88, 2], handR: 'point' },
    pinggang: { L: [38, -82], R: [38, -82] },
    jempol: { L: [8, -6], R: [52, 78], handR: 'thumb' },
    mikir: { L: [30, -95], R: [-6, -166] },
    hore: { L: [160, 12], R: [160, 12] },
    doa: { L: [12, -128], R: [12, -128] },
    pegang: { L: [8, -6], R: [22, -98] },
  };

  /* ---------------- kepala / topi ---------------- */
  const HEAD = {
    none: { label: 'Tanpa topi', svg: () => '' },
    peci: {
      label: 'Peci hitam', hideHairTop: true,
      svg: () => `<path d="M128,122 L132,82 Q200,70 268,82 L272,122 Q200,112 128,122 Z" fill="#1A1A1F" ${OL}/>
        <path d="M140,92 Q200,82 260,92" fill="none" stroke="#3B3B46" stroke-width="5" stroke-linecap="round"/>`,
    },
    kopiah_putih: {
      label: 'Kopiah putih', hideHairTop: true,
      svg: (c) => `<path d="M128,124 Q128,74 200,72 Q272,74 272,124 Q200,114 128,124 Z" fill="#F6F3EA" ${OL}/>
        ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${146 + i * 18}" cy="104" r="3" fill="#C9BFA4"/>`).join('')}
        ${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${155 + i * 18}" cy="90" r="3" fill="#C9BFA4"/>`).join('')}`,
    },
    helm_proyek: {
      label: 'Helm proyek', hideHairTop: true,
      svg: (c) => { const col = c.headColor || '#F5C518'; return `<path d="M120,134 Q118,56 200,54 Q282,56 280,134 Z" fill="${col}" ${OL}/>
        <path d="M200,56 L200,132" stroke="${shade(col, -0.2)}" stroke-width="10"/>
        <path d="M104,136 Q200,120 296,136 L294,148 Q200,134 106,148 Z" fill="${shade(col, -0.08)}" ${OL}/>`; },
    },
    topi_ember: {
      label: 'Topi ember (mancing)', hideHairTop: true,
      svg: (c) => { const col = c.headColor || '#8A8F5C'; return `<path d="M136,124 Q138,66 200,64 Q262,66 264,124 Z" fill="${col}" ${OL}/>
        <path d="M100,142 Q120,116 136,118 L264,118 Q280,116 300,142 Q200,128 100,142 Z" fill="${shade(col, -0.12)}" ${OL}/>
        <path d="M138,112 L262,112" stroke="${shade(col, -0.3)}" stroke-width="6"/>`; },
    },
    topi: {
      label: 'Topi baseball', hideHairTop: true,
      svg: (c) => { const col = c.headColor || '#D64541'; return `<path d="M126,128 Q124,62 200,60 Q276,62 274,128 Z" fill="${col}" ${OL}/>
        <path d="M150,124 Q200,108 250,124 Q252,142 200,146 Q148,142 150,124 Z" fill="${shade(col, -0.18)}" ${OL}/>
        <circle cx="200" cy="62" r="6" fill="${shade(col, -0.2)}" ${OL3}/>`; },
    },
    kupluk: {
      label: 'Kupluk', hideHairTop: true,
      svg: (c) => { const col = c.headColor || '#2E5E8C'; return `<path d="M128,126 Q124,58 200,56 Q276,58 272,126 Z" fill="${col}" ${OL}/>
        <rect x="122" y="108" width="156" height="26" rx="12" fill="${shade(col, -0.15)}" ${OL}/>
        <circle cx="200" cy="52" r="14" fill="${shade(col, 0.25)}" ${OL}/>`; },
    },
    toga: {
      label: 'Topi toga wisuda', hideHairTop: true,
      svg: () => `<path d="M136,126 L138,92 Q200,84 262,92 L264,126 Q200,116 136,126 Z" fill="#15151A" ${OL}/>
        <path d="M200,52 L300,80 L200,108 L100,80 Z" fill="#22222A" ${OL}/>
        <path d="M200,80 Q262,84 280,118 L280,150" fill="none" stroke="#F2B705" stroke-width="5" stroke-linecap="round"/>
        <rect x="273" y="146" width="14" height="22" rx="4" fill="#F2B705" ${OL3}/>`,
    },
  };

  /* ---------------- atasan ---------------- */
  const TORSO = 'M152,432 L146,304 Q144,270 178,266 L222,266 Q256,270 254,304 L248,432 Z';
  const TOP = {
    kaos: {
      label: 'Kaos', sleeve: 'short', color: '#E4572E',
      svg: (c) => `<path d="${TORSO}" fill="${c.topColor}" ${OL}/>
        <path d="M180,268 Q200,290 220,268" fill="none" stroke="${shade(c.topColor, -0.3)}" stroke-width="5"/>`,
    },
    koko: {
      label: 'Baju koko', sleeve: 'long', color: '#F4F1E8',
      svg: (c) => { const d = shade(c.topColor, -0.25); return `<path d="${TORSO}" fill="${c.topColor}" ${OL}/>
        <path d="M182,266 L182,280 Q200,286 218,280 L218,266" fill="${shade(c.topColor, -0.08)}" ${OL3}/>
        <path d="M200,284 L200,372" stroke="${d}" stroke-width="3"/>
        <path d="M190,290 L190,368 M210,290 L210,368" stroke="${d}" stroke-width="2" stroke-dasharray="4 4"/>
        ${[302, 322, 342].map((y) => `<circle cx="200" cy="${y}" r="3.5" fill="${d}"/>`).join('')}
        <path d="M156,420 Q200,412 244,420" fill="none" stroke="${d}" stroke-width="2" stroke-dasharray="5 4"/>`; },
    },
    batik: {
      label: 'Batik', sleeve: 'short', color: '#7A3B12',
      svg: (c) => `<path d="${TORSO}" fill="url(#${c.uid}batik)" ${OL}/>
        <path d="M178,266 L200,300 L222,266" fill="none" ${OL3}/>
        <path d="M200,300 L200,430" stroke="${INK}" stroke-width="2"/>`,
    },
    seragam_kerja: {
      label: 'Seragam kerja (wearpack)', sleeve: 'long', color: '#24407A', stripe: true,
      svg: (c) => { const s = '#E8E35A'; return `<path d="${TORSO}" fill="${c.topColor}" ${OL}/>
        <path d="M176,266 L200,296 L224,266" fill="${shade(c.topColor, -0.2)}" ${OL3}/>
        <path d="M200,296 L200,432" stroke="${shade(c.topColor, -0.35)}" stroke-width="4"/>
        <rect x="147" y="360" width="106" height="14" fill="${s}" stroke="${INK}" stroke-width="2"/>
        <rect x="147" y="366" width="106" height="3" fill="#C9CCD1"/>
        <rect x="212" y="310" width="30" height="26" rx="3" fill="${shade(c.topColor, -0.12)}" ${OL3}/>
        <rect x="160" y="312" width="32" height="12" rx="2" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
        <text x="176" y="322" font-family="Inter, sans-serif" font-weight="800" font-size="9" text-anchor="middle" fill="${INK}">ASEP</text>`; },
    },
    almamater: {
      label: 'Jaket almamater (kuliah)', sleeve: 'long', color: '#1F5FAD',
      svg: (c) => `<path d="${TORSO}" fill="#FFFFFF" ${OL}/>
        <path d="M200,272 L190,300 L200,360 L210,300 Z" fill="#B23A3A" ${OL3}/>
        <path d="M152,432 L146,304 Q144,270 178,266 L186,266 L196,330 L186,432 Z" fill="${c.topColor}" ${OL}/>
        <path d="M248,432 L254,304 Q256,270 222,266 L214,266 L204,330 L214,432 Z" fill="${c.topColor}" ${OL}/>
        <path d="M178,266 L192,300 L176,306 Z M222,266 L208,300 L224,306 Z" fill="${shade(c.topColor, -0.2)}" ${OL3}/>
        <circle cx="228" cy="330" r="9" fill="#F2B705" ${OL3}/>`,
    },
    rompi_mancing: {
      label: 'Rompi mancing', sleeve: 'short', color: '#6E7F4E', under: '#E9E2CF',
      svg: (c) => { const v = c.topColor, d = shade(v, -0.2); return `<path d="${TORSO}" fill="${c.underColor || '#E9E2CF'}" ${OL}/>
        <path d="M152,432 L146,304 Q144,270 178,266 L188,266 L194,432 Z" fill="${v}" ${OL}/>
        <path d="M248,432 L254,304 Q256,270 222,266 L212,266 L206,432 Z" fill="${v}" ${OL}/>
        ${[[156, 320], [212, 320], [156, 372], [212, 372]].map(([x, y]) => `<rect x="${x}" y="${y}" width="30" height="34" rx="4" fill="${d}" ${OL3}/><path d="M${x},${y + 10} L${x + 30},${y + 10}" stroke="${INK}" stroke-width="2"/>`).join('')}
        <circle cx="171" cy="296" r="4" fill="#C9CCD1" ${OL3}/>`; },
    },
    hoodie: {
      label: 'Hoodie', sleeve: 'long', color: '#5B5F97', hood: true,
      svg: (c) => { const d = shade(c.topColor, -0.2); return `<path d="${TORSO}" fill="${c.topColor}" ${OL}/>
        <path d="M176,266 Q200,300 224,266" fill="${d}" ${OL3}/>
        <path d="M190,288 L188,330 M210,288 L212,330" stroke="#F4F1E8" stroke-width="3" stroke-linecap="round"/>
        <path d="M168,382 L232,382 L240,420 L160,420 Z" fill="${d}" ${OL3}/>`; },
    },
    kemeja_flanel: {
      label: 'Kemeja flanel', sleeve: 'long', color: '#B0302E',
      svg: (c) => `<path d="${TORSO}" fill="url(#${c.uid}plaid)" ${OL}/>
        <path d="M176,266 L190,290 L200,276 L210,290 L224,266" fill="${shade(c.topColor, -0.2)}" ${OL3}/>
        <path d="M200,280 L200,432" stroke="${INK}" stroke-width="2.5"/>
        ${[304, 332, 360, 388].map((y) => `<circle cx="206" cy="${y}" r="3" fill="#F4F1E8" stroke="${INK}" stroke-width="1.5"/>`).join('')}`,
    },
  };

  /* ---------------- bawahan ---------------- */
  const BOTTOM = {
    jeans: { label: 'Jeans', color: '#3D6AA2', seam: true },
    celana_bahan: { label: 'Celana bahan hitam', color: '#2A2A30' },
    kargo: { label: 'Celana kargo', color: '#A38A62', pocket: true },
    celana_pendek: { label: 'Celana pendek', color: '#8B6B4A', short: true },
    training: { label: 'Celana training', color: '#22303F', stripe: '#FFFFFF' },
    wearpack: { label: 'Celana wearpack', color: '#24407A', reflect: true },
    sarung: { label: 'Sarung', color: '#2F6B4F', sarung: true },
  };

  /* ---------------- alas kaki ---------------- */
  const SHOES = {
    nyeker: { label: 'Nyeker' },
    sandal: { label: 'Sandal jepit', color: '#2F80ED' },
    sneakers: { label: 'Sneakers', color: '#FFFFFF' },
    safety: { label: 'Sepatu safety', color: '#5A3A22' },
    pantofel: { label: 'Pantofel', color: '#18181C' },
  };

  /* ---------------- aksesori ---------------- */
  const ACC = {
    kacamata: { label: 'Kacamata', layer: 'face' },
    kacamata_hitam: { label: 'Kacamata hitam', layer: 'face' },
    ransel: { label: 'Ransel', layer: 'both' },
    lanyard: { label: 'Lanyard / ID card', layer: 'front' },
    sorban: { label: 'Sorban di bahu', layer: 'front' },
    jam: { label: 'Jam tangan', layer: 'arm' },
  };

  /* ---------------- barang di tangan kanan ---------------- */
  // digambar di posisi tangan (koordinat dunia), x+ = ke luar badan
  const PROPS = {
    none: { label: 'Kosong', hold: null },
    joran: {
      label: 'Joran pancing', hold: [24, 30], front: false,
      svg: () => `<path d="M-4,26 L64,-300" stroke="#3A2A1C" stroke-width="7" stroke-linecap="round"/>
        <path d="M-4,26 L8,-34" stroke="#1A1A1F" stroke-width="11" stroke-linecap="round"/>
        <circle cx="-8" cy="6" r="11" fill="#9AA3AD" ${OL3}/>
        <path d="M64,-300 Q112,-140 104,60" fill="none" stroke="#5A6470" stroke-width="2.5"/>
        <circle cx="104" cy="64" r="7" fill="#E4572E" ${OL3}/>`,
    },
    buku: {
      label: 'Buku', hold: [22, -98], front: true,
      svg: () => `<g transform="rotate(-8)"><rect x="-44" y="-30" width="62" height="78" rx="4" fill="#1F7A5C" ${OL}/>
        <rect x="-38" y="-24" width="6" height="66" fill="#145641"/>
        <rect x="-26" y="-10" width="36" height="8" rx="2" fill="#F2E6C9"/></g>`,
    },
    hp: {
      label: 'HP', hold: [14, -122], front: true,
      svg: () => `<g transform="rotate(-12)"><rect x="-22" y="-40" width="34" height="62" rx="7" fill="#1A1A1F" ${OL3}/>
        <rect x="-18" y="-34" width="26" height="48" rx="3" fill="#6FC3F7"/></g>`,
    },
    kopi: {
      label: 'Gelas kopi', hold: [16, -102], front: true,
      svg: () => `<path d="M-22,-26 L16,-26 L12,30 L-18,30 Z" fill="#F4F1E8" ${OL}/>
        <path d="M-21,-12 L15,-12 L14,4 L-20,4 Z" fill="#7A4A2A"/>
        <path d="M16,-14 Q32,-12 28,6 Q26,16 14,14" fill="none" ${OL3}/>
        <path d="M-10,-40 Q-4,-52 -10,-62 M4,-40 Q10,-52 4,-62" fill="none" stroke="#C9CCD1" stroke-width="3" stroke-linecap="round"/>`,
    },
    kunci: {
      label: 'Kunci inggris', hold: [50, 70], front: true,
      svg: () => `<g transform="rotate(20)"><rect x="-7" y="-70" width="14" height="80" rx="6" fill="#B8C0C8" ${OL3}/>
        <path d="M-18,-96 Q-20,-70 0,-68 Q20,-70 18,-96 L8,-96 L8,-80 L-8,-80 L-8,-96 Z" fill="#B8C0C8" ${OL3}/></g>`,
    },
    tasbih: {
      label: 'Tasbih', hold: [10, -34], front: true,
      svg: () => { let s = ''; for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2; s += `<circle cx="${n(Math.sin(a) * 14)}" cy="${n(24 + Math.cos(a) * 22)}" r="4" fill="#6B3E26" stroke="${INK}" stroke-width="1.5"/>`; } return s + `<path d="M0,46 L0,62" stroke="#E0B341" stroke-width="3"/><circle cx="0" cy="64" r="4" fill="#E0B341"/>`; },
    },
    ikan: {
      label: 'Ikan hasil mancing', hold: [58, 62], front: true,
      svg: () => `<path d="M0,6 Q-30,40 -2,110 Q26,40 0,6 Z" fill="#7FB3D5" ${OL}/>
        <path d="M-2,106 L-20,138 L16,136 Z" fill="#5B8DB0" ${OL3}/>
        <circle cx="-4" cy="26" r="4" fill="${INK}"/>
        <path d="M-10,60 Q0,66 10,58" fill="none" stroke="#5B8DB0" stroke-width="3"/>`,
    },
  };

  /* ---------------- preset outfit ---------------- */
  const PRESETS = {
    santri: { head: 'peci', top: 'koko', bottom: 'sarung', shoes: 'sandal', acc: [], prop: 'tasbih', expression: 'senyum' },
    jumatan: { head: 'kopiah_putih', top: 'koko', topColor: '#DDEBDC', bottom: 'sarung', bottomColor: '#6B2E3A', shoes: 'sandal', acc: [], prop: 'none', expression: 'senang' },
    kerja: { head: 'helm_proyek', top: 'seragam_kerja', bottom: 'wearpack', shoes: 'safety', acc: [], prop: 'kunci', expression: 'senang' },
    kuliah: { head: 'none', top: 'almamater', bottom: 'jeans', shoes: 'sneakers', acc: ['ransel', 'kacamata'], prop: 'buku', expression: 'senyum' },
    mancing: { head: 'topi_ember', top: 'rompi_mancing', bottom: 'kargo', shoes: 'sandal', acc: [], prop: 'joran', expression: 'senang' },
    anak_kos: { head: 'none', top: 'kaos', bottom: 'celana_pendek', shoes: 'sandal', acc: [], prop: 'kopi', expression: 'ngedip' },
    wisuda: { head: 'toga', top: 'almamater', topColor: '#15151A', bottom: 'celana_bahan', shoes: 'pantofel', acc: [], prop: 'none', expression: 'ketawa', pose: 'hore' },
    nongkrong: { head: 'kupluk', top: 'hoodie', bottom: 'jeans', shoes: 'sneakers', acc: [], prop: 'hp', expression: 'senyum' },
    kondangan: { head: 'peci', top: 'batik', bottom: 'celana_bahan', shoes: 'pantofel', acc: ['jam'], prop: 'none', expression: 'senang', pose: 'jempol' },
  };

  const DEFAULT = {
    skin: 'sawo', hair: 'hitam', head: 'none', headColor: null,
    top: 'kaos', topColor: null, underColor: null,
    bottom: 'jeans', bottomColor: null, shoes: 'sneakers', acc: [], prop: 'none',
    expression: 'senyum', pose: 'auto',
    // animasi
    blink: 0, mouthOpen: 0, headTilt: 0, headY: 0, bob: 0, breath: 0,
    legLift: [0, 0], legSwing: [0, 0], arms: null, armOffset: null, look: null,
  };

  function resolve(opts) {
    let o = Object.assign({}, DEFAULT);
    if (opts && opts.preset && PRESETS[opts.preset]) Object.assign(o, PRESETS[opts.preset]);
    Object.assign(o, opts || {});
    o.uid = o.uid || 'asp';
    o.skinColor = SKIN[o.skin] || o.skin;
    o.hairColor = HAIR[o.hair] || o.hair;
    const top = TOP[o.top] || TOP.kaos;
    o.topColor = o.topColor || top.color;
    const bot = BOTTOM[o.bottom] || BOTTOM.jeans;
    o.bottomColor = o.bottomColor || bot.color;
    o.acc = Array.isArray(o.acc) ? o.acc : (o.acc ? [o.acc] : []);
    return o;
  }

  /* ---------------- pose → sudut lengan ---------------- */
  function armAngles(o) {
    if (o.arms) return o.arms;
    const p = POSES[o.pose];
    const prop = PROPS[o.prop] || PROPS.none;
    let L = [8, -6], R = [8, -6], handR = 'fist';
    if (p) { L = p.L; R = p.R; handR = p.handR || 'fist'; }
    else if (prop.hold) { R = prop.hold; }
    return { L: L.slice(), R: R.slice(), handR };
  }

  function fk(side, a, e) {
    const s = side === 'L' ? RIG.shoulderL : RIG.shoulderR;
    const dir = side === 'L' ? -1 : 1;
    const el = { x: s.x + dir * Math.sin(rad(a)) * RIG.upper, y: s.y + Math.cos(rad(a)) * RIG.upper };
    const th = a + e;
    const h = { x: el.x + dir * Math.sin(rad(th)) * RIG.fore, y: el.y + Math.cos(rad(th)) * RIG.fore };
    return { s, el, h, dir, a, th };
  }

  /* ---------------- gambar bagian ---------------- */
  function defs(o) {
    const u = o.uid, b = o.bottomColor, t = o.topColor;
    return `<defs>
      <pattern id="${u}sarung" width="34" height="34" patternUnits="userSpaceOnUse">
        <rect width="34" height="34" fill="${b}"/>
        <rect width="17" height="34" fill="${shade(b, -0.22)}" opacity="0.8"/>
        <rect width="34" height="17" fill="${shade(b, 0.18)}" opacity="0.45"/>
        <path d="M0,8 L34,8 M8,0 L8,34" stroke="${shade(b, 0.5)}" stroke-width="2" opacity="0.7"/>
      </pattern>
      <pattern id="${u}batik" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <rect width="40" height="40" fill="${t}"/>
        <path d="M0,10 Q10,0 20,10 T40,10 M0,30 Q10,20 20,30 T40,30" fill="none" stroke="#E0B341" stroke-width="4"/>
        <circle cx="20" cy="20" r="3" fill="#F4E3B5"/>
      </pattern>
      <pattern id="${u}plaid" width="36" height="36" patternUnits="userSpaceOnUse">
        <rect width="36" height="36" fill="${t}"/>
        <rect x="0" y="12" width="36" height="10" fill="${INK}" opacity="0.35"/>
        <rect x="12" y="0" width="10" height="36" fill="${INK}" opacity="0.35"/>
        <path d="M0,28 L36,28 M28,0 L28,36" stroke="#F4F1E8" stroke-width="1.5" opacity="0.6"/>
      </pattern>
    </defs>`;
  }

  function foot(o, dir) {
    const sk = o.skinColor, sh = SHOES[o.shoes] || SHOES.nyeker;
    const bare = `<ellipse cx="${dir * 7}" cy="154" rx="22" ry="11" fill="${sk}" ${OL}/>`;
    switch (o.shoes) {
      case 'sandal': return `<ellipse cx="${dir * 7}" cy="160" rx="26" ry="8" fill="${sh.color}" ${OL3}/>${bare}
        <path d="M${dir * 2},146 L${dir * -6},158 M${dir * 2},146 L${dir * 14},158" stroke="${shade(sh.color, -0.3)}" stroke-width="4" stroke-linecap="round"/>`;
      case 'sneakers': return `<path d="M${dir * -18},140 Q${dir * -20},166 ${dir * 6},166 L${dir * 30},166 Q${dir * 36},150 ${dir * 16},142 Z" fill="${sh.color}" ${OL}/>
        <path d="M${dir * -19},158 L${dir * 33},158" stroke="#E4572E" stroke-width="5"/>`;
      case 'safety': return `<path d="M-18,118 L18,118 L20,148 Q${dir * 38},148 ${dir * 34},164 L${dir * -20},166 Q-22,150 -18,118 Z" fill="${sh.color}" ${OL}/>
        <path d="M${dir * -22},162 L${dir * 36},162" stroke="#F2B705" stroke-width="5"/>`;
      case 'pantofel': return `<path d="M${dir * -18},142 Q${dir * -20},164 ${dir * 6},164 L${dir * 30},164 Q${dir * 34},148 ${dir * 14},142 Z" fill="${sh.color}" ${OL}/>
        <path d="M${dir * 2},148 Q${dir * 12},146 ${dir * 20},150" stroke="#55555F" stroke-width="3" fill="none"/>`;
      default: return bare;
    }
  }

  function leg(o, side) {
    const hip = side === 'L' ? RIG.hipL : RIG.hipR, dir = side === 'L' ? -1 : 1;
    const i = side === 'L' ? 0 : 1;
    const lift = o.legLift[i] || 0, sw = o.legSwing[i] || 0;
    const bot = BOTTOM[o.bottom] || BOTTOM.jeans, c = o.bottomColor, sk = o.skinColor;
    let s = '';
    if (bot.sarung) {
      s = `<rect x="-14" y="80" width="28" height="74" rx="12" fill="${sk}" ${OL}/>`;
    } else if (bot.short) {
      s = `<rect x="-14" y="40" width="28" height="114" rx="12" fill="${sk}" ${OL}/>
        <path d="M-20,-14 L20,-14 L22,74 L-22,74 Z" fill="${c}" ${OL}/>`;
    } else {
      s = `<path d="M-19,-14 L19,-14 L17,150 L-17,150 Z" fill="${c}" ${OL}/>`;
      if (bot.seam) s += `<path d="M${dir * 10},0 L${dir * 9},146" stroke="${shade(c, 0.25)}" stroke-width="2" stroke-dasharray="5 4"/>`;
      if (bot.pocket) s += `<rect x="${dir > 0 ? 2 : -20}" y="58" width="18" height="24" rx="3" fill="${shade(c, -0.12)}" ${OL3}/>`;
      if (bot.stripe) s += `<path d="M${dir * 15},-10 L${dir * 14},148" stroke="${bot.stripe}" stroke-width="4"/>`;
      if (bot.reflect) s += `<rect x="-18" y="104" width="36" height="12" fill="#E8E35A" stroke="${INK}" stroke-width="2"/>`;
    }
    s += foot(o, dir);
    return `<g transform="translate(${hip.x},${n(hip.y - lift)}) rotate(${n(-dir * sw)})">${s}</g>`;
  }

  function hips(o) {
    const bot = BOTTOM[o.bottom] || BOTTOM.jeans;
    if (bot.sarung) return '';
    return `<path d="M152,404 L248,404 L246,440 Q200,446 154,440 Z" fill="${o.bottomColor}" ${OL}/>
      <rect x="152" y="404" width="96" height="10" fill="${shade(o.bottomColor, -0.25)}"/>`;
  }

  function sarung(o) {
    const sw = (o.legSwing[1] - o.legSwing[0]) * 0.6;
    const lb = 134 + sw, rb = 266 + sw;
    return `<path d="M150,410 L250,410 L${n(rb)},568 Q200,576 ${n(lb)},568 Z" fill="url(#${o.uid}sarung)" ${OL}/>
      <path d="M148,404 Q200,396 252,404 L252,428 Q200,420 148,428 Z" fill="${shade(o.bottomColor, -0.3)}" ${OL3}/>
      <path d="M200,428 L${n(196 + sw)},566" stroke="${shade(o.bottomColor, -0.4)}" stroke-width="3"/>`;
  }

  function arm(o, side, A) {
    const [a, e] = side === 'L' ? A.L : A.R;
    const k = fk(side, a + ((o.armOffset && o.armOffset[side]) ? o.armOffset[side][0] : 0), e + ((o.armOffset && o.armOffset[side]) ? o.armOffset[side][1] : 0));
    const top = TOP[o.top] || TOP.kaos, sk = o.skinColor, c = o.topColor;
    const sleeveCol = top.under && false ? top.under : c;
    const W = RIG.armW;
    const up = `translate(${n(k.s.x)},${n(k.s.y)}) rotate(${n(-k.dir * k.a)})`;
    const fo = `translate(${n(k.el.x)},${n(k.el.y)}) rotate(${n(-k.dir * k.th)})`;
    const isPattern = o.top === 'batik' ? `url(#${o.uid}batik)` : o.top === 'kemeja_flanel' ? `url(#${o.uid}plaid)` : null;
    const sc = isPattern || (o.top === 'rompi_mancing' ? (o.underColor || '#E9E2CF') : sleeveCol);
    let s = '';
    // lengan atas (kulit)
    s += `<g transform="${up}"><rect x="${-W / 2}" y="-8" width="${W}" height="${RIG.upper + 16}" rx="13" fill="${sk}" ${OL}/>`;
    if (top.sleeve === 'short') s += `<path d="M${-W / 2 - 4},-14 L${W / 2 + 4},-14 L${W / 2 + 2},40 L${-W / 2 - 2},40 Z" fill="${sc}" ${OL}/>`;
    if (top.sleeve === 'long') s += `<rect x="${-W / 2 - 2}" y="-14" width="${W + 4}" height="${RIG.upper + 22}" rx="14" fill="${sc}" ${OL}/>`;
    if (top.stripe) s += `<rect x="${-W / 2 - 2}" y="30" width="${W + 4}" height="10" fill="#E8E35A" stroke="${INK}" stroke-width="2"/>`;
    s += `</g><g transform="${fo}">`;
    s += `<rect x="${-W / 2 + 1}" y="-6" width="${W - 2}" height="${RIG.fore + 6}" rx="12" fill="${sk}" ${OL}/>`;
    if (top.sleeve === 'long') s += `<rect x="${-W / 2 - 2}" y="-10" width="${W + 4}" height="${RIG.fore - 6}" rx="13" fill="${sc}" ${OL}/>
      <rect x="${-W / 2 - 1}" y="${RIG.fore - 22}" width="${W + 2}" height="8" rx="3" fill="${isPattern ? INK : shade(c, -0.2)}" stroke="${INK}" stroke-width="2"/>`;
    if (side === 'L' && o.acc.includes('jam')) s += `<rect x="${-W / 2 - 1}" y="${RIG.fore - 16}" width="${W + 2}" height="10" rx="3" fill="#18181C"/><rect x="-6" y="${RIG.fore - 18}" width="12" height="13" rx="3" fill="#C9CCD1" stroke="${INK}" stroke-width="2"/>`;
    s += `</g>`;
    return { svg: s, k };
  }

  function hand(o, k, shape) {
    const sk = o.skinColor;
    let s = `<circle cx="${n(k.h.x)}" cy="${n(k.h.y)}" r="15" fill="${sk}" ${OL}/>`;
    if (shape === 'thumb') s += `<g transform="translate(${n(k.h.x)},${n(k.h.y)})"><rect x="-6" y="-34" width="12" height="24" rx="6" fill="${sk}" ${OL3}/></g>`;
    if (shape === 'point') s += `<g transform="translate(${n(k.h.x)},${n(k.h.y)}) rotate(${n(-k.dir * k.th)})"><rect x="-5" y="4" width="10" height="26" rx="5" fill="${sk}" ${OL3}/></g>`;
    return s;
  }

  function prop(o, k) {
    const p = PROPS[o.prop];
    if (!p || !p.svg) return { back: '', front: '' };
    const g = `<g transform="translate(${n(k.h.x)},${n(k.h.y)}) scale(${k.dir},1)">${p.svg(o)}</g>`;
    return p.front ? { back: '', front: g } : { back: g, front: '' };
  }

  function eyes(o, ex) {
    const bl = clamp(o.blink, 0, 1);
    const L = { x: 172, y: 180 }, R = { x: 228, y: 180 };
    const look = o.look || ex.look || [0, 0];
    const one = (p, mode) => {
      if (mode === 'happy') return `<path d="M${p.x - 12},${p.y + 4} Q${p.x},${p.y - 12} ${p.x + 12},${p.y + 4}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
      if (mode === 'closed' || bl > 0.85) return `<path d="M${p.x - 11},${p.y + 2} Q${p.x},${p.y + 8} ${p.x + 11},${p.y + 2}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
      const h = 1 - bl;
      if (mode === 'wide') return `<ellipse cx="${p.x}" cy="${p.y}" rx="13" ry="${n(15 * h)}" fill="#FFFFFF" ${OL3}/><circle cx="${p.x + look[0]}" cy="${p.y + look[1]}" r="${n(6 * Math.min(1, h * 1.4))}" fill="${INK}"/>`;
      return `<ellipse cx="${p.x + look[0]}" cy="${p.y + look[1]}" rx="8" ry="${n(12 * h)}" fill="${INK}"/>
        <circle cx="${p.x + look[0] + 3}" cy="${n(p.y + look[1] - 4 * h)}" r="${n(3 * h)}" fill="#FFFFFF"/>`;
    };
    const mode = ex.eyes;
    if (mode === 'wink') return one(L, 'normal') + one(R, 'happy');
    return one(L, mode) + one(R, mode);
  }

  function brows(o, ex) {
    const c = o.hairColor;
    const B = {
      neutral: [[156, 156, 186, 154], [214, 154, 244, 156]],
      up: [[156, 150, 186, 146], [214, 146, 244, 150]],
      high: [[156, 140, 186, 136], [214, 136, 244, 140]],
      sad: [[156, 152, 186, 144], [214, 144, 244, 152]],
      angry: [[156, 146, 186, 158], [214, 158, 244, 146]],
      quirk: [[156, 156, 186, 154], [214, 142, 244, 148]],
    }[ex.brows] || [[156, 156, 186, 154], [214, 154, 244, 156]];
    return B.map(([x1, y1, x2, y2]) => `<path d="M${x1},${y1} Q${(x1 + x2) / 2},${Math.min(y1, y2) - 5} ${x2},${y2}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`).join('');
  }

  function mouth(o, ex) {
    const m = clamp(Math.max(o.mouthOpen, ex.open || 0), 0, 1);
    const x = 200, y = 222;
    if (m > 0.06 || ex.mouth === 'open') {
      const mm = Math.max(m, 0.3), w = 15 + 4 * mm, h = 4 + 18 * mm;
      return `<path d="M${x - w},${y - 2} Q${x},${y - 6} ${x + w},${y - 2} Q${x + w * 0.8},${n(y + h)} ${x},${n(y + h + 2)} Q${x - w * 0.8},${n(y + h)} ${x - w},${y - 2} Z" fill="#5A1E1E" ${OL3}/>
        <ellipse cx="${x}" cy="${n(y + h * 0.7)}" rx="${n(w * 0.55)}" ry="${n(Math.max(2, h * 0.28))}" fill="#E86A6A"/>`;
    }
    switch (ex.mouth) {
      case 'grin': return `<path d="M${x - 20},${y - 4} Q${x},${y + 22} ${x + 20},${y - 4} Z" fill="#5A1E1E" ${OL3}/><path d="M${x - 16},${y - 2} L${x + 16},${y - 2} L${x + 12},${y + 4} L${x - 12},${y + 4} Z" fill="#FFFFFF"/>`;
      case 'o': return `<ellipse cx="${x}" cy="${y + 4}" rx="9" ry="12" fill="#5A1E1E" ${OL3}/>`;
      case 'side': return `<path d="M${x - 8},${y + 4} Q${x + 8},${y + 2} ${x + 18},${y - 4}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
      case 'frown': return `<path d="M${x - 16},${y + 8} Q${x},${y - 6} ${x + 16},${y + 8}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
      case 'flat': return `<path d="M${x - 14},${y + 2} L${x + 14},${y + 2}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
      case 'smirk': return `<path d="M${x - 14},${y} Q${x + 2},${y + 12} ${x + 18},${y - 6}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
      default: return `<path d="M${x - 17},${y - 2} Q${x},${y + 16} ${x + 17},${y - 2}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    }
  }

  function headGroup(o) {
    const H = RIG.head, sk = o.skinColor, hc = o.hairColor;
    const hw = HEAD[o.head] || HEAD.none;
    const ex = EXPRESSIONS[o.expression] || EXPRESSIONS.senyum;
    let s = '';
    // telinga
    s += `<circle cx="126" cy="182" r="15" fill="${sk}" ${OL}/><circle cx="274" cy="182" r="15" fill="${sk}" ${OL}/>`;
    s += `<path d="M126,176 Q120,182 126,190 M274,176 Q280,182 274,190" fill="none" stroke="${shade(sk, -0.3)}" stroke-width="3"/>`;
    // kepala
    s += `<ellipse cx="${H.cx}" cy="${H.cy}" rx="${H.rx}" ry="${H.ry}" fill="${sk}" ${OL}/>`;
    // rambut (cambang + atas)
    s += `<path d="M126,176 Q124,150 132,136 L140,168 Z M274,176 Q276,150 268,136 L260,168 Z" fill="${hc}"/>`;
    if (!hw.hideHairTop) {
      s += `<path d="M126,168 Q114,96 196,86 Q250,82 274,116 Q284,138 276,168 Q268,134 246,126 Q232,142 206,134 Q216,124 214,118 Q188,138 160,130 Q140,136 126,168 Z" fill="${hc}" ${OL3}/>`;
      s += `<path d="M168,98 Q190,90 214,96" fill="none" stroke="${shade(hc, 0.25)}" stroke-width="4" stroke-linecap="round"/>`;
    } else {
      s += `<path d="M128,150 Q132,126 150,122 L250,122 Q268,126 272,150 Q262,132 240,134 Q200,140 160,134 Q138,134 128,150 Z" fill="${hc}"/>`;
    }
    // pipi, mata, alis, hidung, mulut
    s += `<circle cx="154" cy="206" r="11" fill="#F07C7C" opacity="0.35"/><circle cx="246" cy="206" r="11" fill="#F07C7C" opacity="0.35"/>`;
    s += eyes(o, ex) + brows(o, ex);
    s += `<path d="M198,196 Q204,206 196,208" fill="none" stroke="${shade(sk, -0.35)}" stroke-width="4" stroke-linecap="round"/>`;
    s += mouth(o, ex);
    if (o.acc.includes('kacamata')) s += `<g fill="none" stroke="${INK}" stroke-width="4"><rect x="150" y="164" width="44" height="34" rx="12"/><rect x="206" y="164" width="44" height="34" rx="12"/><path d="M194,178 Q200,172 206,178 M150,176 L130,172 M250,176 L270,172"/></g>`;
    if (o.acc.includes('kacamata_hitam')) s += `<g stroke="${INK}" stroke-width="4"><path d="M148,166 L196,166 L192,190 Q172,202 152,188 Z" fill="#1A1A1F"/><path d="M204,166 L252,166 L248,188 Q228,202 208,190 Z" fill="#1A1A1F"/><path d="M196,170 L204,170 M148,168 L130,172 M252,168 L270,172" fill="none"/></g><path d="M158,172 L168,172" stroke="#FFFFFF" stroke-width="3" opacity="0.6"/>`;
    s += hw.svg(o);
    const pivot = '200,250';
    return `<g transform="translate(0,${n(o.headY)}) rotate(${n(o.headTilt)},${pivot})">${s}</g>`;
  }

  /* ---------------- render karakter ---------------- */
  function group(opts) {
    const o = resolve(opts);
    const A = armAngles(o);
    const top = TOP[o.top] || TOP.kaos, bot = BOTTOM[o.bottom] || BOTTOM.jeans;
    let back = '', body = '';
    // bayangan
    if (!o.noShadow) back += `<ellipse cx="200" cy="598" rx="110" ry="14" fill="#000000" opacity="0.15"/>`;
    // kaki
    let legs = leg(o, 'L') + leg(o, 'R') + hips(o);
    if (bot.sarung) legs += sarung(o);
    // badan atas
    if (o.acc.includes('ransel')) body += `<rect x="134" y="286" width="132" height="130" rx="22" fill="#3A3F58" ${OL}/>`;
    if (top.hood) body += `<ellipse cx="200" cy="268" rx="62" ry="22" fill="${shade(o.topColor, -0.15)}" ${OL}/>`;
    body += `<rect x="184" y="236" width="32" height="40" rx="8" fill="${o.skinColor}" ${OL}/>`;
    body += top.svg(o);
    if (o.acc.includes('ransel')) body += `<path d="M166,268 Q158,330 166,400 M234,268 Q242,330 234,400" fill="none" stroke="#2A2E42" stroke-width="12" stroke-linecap="round"/>`;
    if (o.acc.includes('lanyard')) body += `<path d="M184,270 L196,330 M216,270 L204,330" stroke="#1F5FAD" stroke-width="5"/><rect x="184" y="326" width="32" height="42" rx="4" fill="#FFFFFF" ${OL3}/><rect x="184" y="326" width="32" height="12" rx="3" fill="#1F5FAD"/><circle cx="200" cy="352" r="6" fill="#C9CCD1"/>`;
    if (o.acc.includes('sorban')) body += `<path d="M168,270 Q200,292 232,270 Q246,272 250,286 L240,300 Q200,316 158,300 L150,286 Q154,272 168,270 Z" fill="#EDEBE3" ${OL3}/><path d="M154,292 L146,392 L170,394 L172,300 Z" fill="#EDEBE3" ${OL3}/><path d="M150,350 L170,352 M148,372 L170,374 M162,282 Q200,300 238,282" fill="none" stroke="#3E8E5E" stroke-width="4"/><path d="M146,392 L144,406 M154,393 L153,407 M162,394 L162,408" stroke="#EDEBE3" stroke-width="3"/>`;
    const head = headGroup(o);
    const aL = arm(o, 'L', A), aR = arm(o, 'R', A);
    const pr = prop(o, aR.k);
    const arms = aL.svg + hand(o, aL.k, 'fist') + pr.back + aR.svg + hand(o, aR.k, A.handR) + pr.front;
    const upper = `<g transform="translate(0,${n(o.bob)})">${body}${head}${arms}</g>`;
    return defs(o) + back + `<g>${legs}</g>` + upper;
  }

  function svg(opts, size) {
    const w = (size && size.width) || 400, h = (size && size.height) || 640;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -40 400 680" width="${w}" height="${h}">${group(opts)}</svg>`;
  }

  /* =====================================================================
     SCENE: latar + karakter + caption, ukuran 1080x1920 (Reels/TikTok)
     ===================================================================== */
  const W = 1080, Hh = 1920, GROUND = 1700;

  const BACKGROUNDS = {
    polos: { label: 'Polos', svg: (c) => `<rect width="${W}" height="${Hh}" fill="${c || '#FCE9C8'}"/>` },
    gradasi: { label: 'Gradasi', svg: (c) => `<defs><linearGradient id="bgg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD7A8"/><stop offset="1" stop-color="#F59E8C"/></linearGradient></defs><rect width="${W}" height="${Hh}" fill="url(#bgg)"/>` },
  };

  function wrap(text, max) {
    const words = String(text).split(/\s+/); const lines = []; let cur = '';
    for (const w of words) { if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
    if (cur) lines.push(cur); return lines;
  }
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function caption(text, style) {
    if (!text) return '';
    const st = Object.assign({ y: 170, size: 76, max: 18, color: '#1A1A1F', box: '#FFFFFF', accent: '#F2B705' }, style || {});
    const lines = wrap(text, st.max), lh = st.size * 1.18;
    const bw = Math.min(980, Math.max(...lines.map((l) => l.length)) * st.size * 0.6 + 90), bh = lines.length * lh + 60;
    let s = `<g><rect x="${n(540 - bw / 2 + 10)}" y="${n(st.y + 12)}" width="${n(bw)}" height="${n(bh)}" rx="34" fill="${INK}"/>
      <rect x="${n(540 - bw / 2)}" y="${st.y}" width="${n(bw)}" height="${n(bh)}" rx="34" fill="${st.box}" stroke="${INK}" stroke-width="8"/>`;
    lines.forEach((l, i) => { s += `<text x="540" y="${n(st.y + 30 + lh * (i + 0.8))}" text-anchor="middle" font-family="Inter, sans-serif" font-weight="800" font-size="${st.size}" fill="${st.color}">${esc(l)}</text>`; });
    return s + '</g>';
  }

  function sceneSVG(state) {
    const st = Object.assign({ background: 'polos', bgColor: null, x: 540, y: 0, scale: 2.05, flip: false, caption: '', flash: 0, squash: 0 }, state);
    const bg = BACKGROUNDS[st.background] || BACKGROUNDS.polos;
    const s = st.scale, sx = st.flip ? -1 : 1;
    const sq = st.squash || 0;
    const tx = st.x, ty = GROUND + st.y;
    // pivot di kaki (200,600)
    const charT = `translate(${n(tx)},${n(ty)}) scale(${n(s * sx * (1 + sq * 0.15))},${n(s * (1 - sq * 0.15))}) translate(-200,-600)`;
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}">`;
    out += bg.svg(st.bgColor);
    const lift = Math.max(0, -st.y), sh = Math.max(0.4, 1 - lift / 400);
    out += `<ellipse cx="${n(tx)}" cy="${GROUND - 4}" rx="${n(110 * s * sh)}" ry="${n(14 * s * sh)}" fill="#000000" opacity="${n(15 * sh) / 100}"/>`;
    out += `<g transform="${charT}">${group(Object.assign({}, st.character, { uid: 'sc', noShadow: true }))}</g>`;
    if (st.flash > 0) {
      const r = 200 + 500 * st.flash;
      out += `<circle cx="${n(tx)}" cy="${n(ty - 700)}" r="${n(r)}" fill="#FFFFFF" opacity="${n(Math.sin(st.flash * Math.PI) * 0.95 * 100) / 100}"/>`;
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; const d = 300 + 300 * st.flash; out += `<circle cx="${n(tx + Math.cos(a) * d)}" cy="${n(ty - 700 + Math.sin(a) * d)}" r="${n(26 * (1 - st.flash))}" fill="#F2B705"/>`; }
    }
    out += caption(st.caption, st.captionStyle);
    if (st.watermark) out += `<text x="540" y="1860" text-anchor="middle" font-family="Inter, sans-serif" font-weight="800" font-size="40" fill="#FFFFFF" stroke="${INK}" stroke-width="6" paint-order="stroke">${esc(st.watermark)}</text>`;
    return out + '</svg>';
  }

  /* =====================================================================
     ANIMASI: timeline → state per frame
     scene = { duration, fps, background, character:{...}, tracks:[...] }
     track: pose | expr | talk | wave | walk | jump | nod | shake | outfit | prop | caption | turn
     ===================================================================== */
  function hash(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function ramp(t, tr, fade) {
    const f = fade == null ? 0.2 : fade;
    const end = tr.end == null ? Infinity : tr.end;
    if (t < tr.start || t > end) return 0;
    return Math.min(smooth((t - tr.start) / f), end === Infinity ? 1 : smooth((end - t) / f));
  }

  function sample(scene, t, env) {
    const tracks = scene.tracks || [];
    let ch = Object.assign({}, scene.character || {});
    if (ch.preset && PRESETS[ch.preset]) ch = Object.assign({}, PRESETS[ch.preset], ch);
    let x = scene.x == null ? 540 : scene.x, y = 0, flash = 0, squash = 0, flip = false, cap = '';
    let mouthOpen = 0, headTilt = 0, headY = 0, legLift = [0, 0], legSwing = [0, 0];
    let armOff = { L: [0, 0], R: [0, 0] };

    // ganti outfit / barang pada waktu tertentu (diurut)
    const switches = tracks.filter((k) => k.type === 'outfit' || k.type === 'prop').sort((a, b) => a.at - b.at);
    for (const k of switches) {
      if (t >= k.at) {
        if (k.type === 'prop') ch.prop = k.prop;
        else { const pre = k.preset && PRESETS[k.preset] ? PRESETS[k.preset] : {}; ch = Object.assign({}, ch, pre, k.outfit || {}); }
      }
      if (k.type === 'outfit' && k.poof !== false) {
        const d = t - k.at + 0.25;
        if (d >= 0 && d <= 0.6) { flash = Math.max(flash, d / 0.6); }
        const d2 = t - k.at;
        if (d2 >= 0 && d2 < 0.35) squash = Math.sin((d2 / 0.35) * Math.PI) * -1;
      }
    }
    // ekspresi
    for (const k of tracks) if (k.type === 'expr' && t >= k.start && (k.end == null || t < k.end)) ch.expression = k.name;

    // pose dasar
    const base = armAngles(resolve(ch));
    let L = base.L.slice(), R = base.R.slice(), handR = base.handR;
    for (const k of tracks) {
      if (k.type !== 'pose' && k.type !== 'wave') continue;
      const w = ramp(t, k, k.fade);
      if (w <= 0) continue;
      const P = POSES[k.type === 'wave' ? 'dadah' : k.name] || POSES.diam;
      let pr = P.R.slice(), pl = P.L.slice();
      if (k.type === 'wave') { const side = k.side || 'R'; const osc = 26 * Math.sin((t - k.start) * Math.PI * 2 * (k.speed || 2.2)); if (side === 'R') pr[1] += osc; else { pl = [150, 25 + osc]; pr = R.slice(); } }
      if (k.hold !== false && k.type === 'pose' && ['dadah', 'tunjuk', 'jempol', 'mikir'].includes(k.name) === false && (PROPS[ch.prop] || {}).hold && !k.dropProp) { /* pose dua tangan, barang tetap */ }
      L = [lerp(L[0], pl[0], w), lerp(L[1], pl[1], w)];
      R = [lerp(R[0], pr[0], w), lerp(R[1], pr[1], w)];
      if (w > 0.5 && P.handR) handR = P.handR;
    }

    // bicara
    let talking = false;
    for (const k of tracks) {
      if (k.type !== 'talk') continue;
      if (t >= k.start && t < k.end) {
        talking = true;
        const f = (k.intensity || 1);
        const v = 0.5 + 0.5 * Math.sin(t * 23) * Math.sin(t * 9.3 + 1.2);
        mouthOpen = Math.max(mouthOpen, clamp(v * f, 0, 1));
        headY += Math.sin(t * 7) * 2;
      }
    }
    if (env && scene.lipsync) {
      const idx = Math.floor(t * (scene.fps || 30));
      const v = env[Math.min(idx, env.length - 1)] || 0;
      mouthOpen = Math.max(mouthOpen, clamp(v, 0, 1));
    }

    // jalan
    for (const k of tracks) {
      if (k.type !== 'walk') continue;
      const end = k.end;
      if (t < k.start) { if (k === tracks.find((q) => q.type === 'walk')) x = k.from == null ? x : k.from; continue; }
      const p = clamp((t - k.start) / (end - k.start), 0, 1);
      x = lerp(k.from == null ? x : k.from, k.to == null ? x : k.to, p);
      if (t <= end) {
        const ph = (t - k.start) * Math.PI * 2 * (k.steps || 1.8);
        legLift = [Math.max(0, Math.sin(ph)) * 22, Math.max(0, -Math.sin(ph)) * 22];
        legSwing = [Math.sin(ph) * 6, Math.sin(ph) * 6];
        armOff = { L: [Math.sin(ph) * 14, 0], R: [-Math.sin(ph) * 14, 0] };
        y -= Math.abs(Math.sin(ph)) * 10;
        if (k.to != null && k.from != null) flip = k.to < k.from && k.flip !== false ? false : false;
      }
    }
    // lompat
    for (const k of tracks) {
      if (k.type !== 'jump' || t < k.start || t > k.end) continue;
      const p = (t - k.start) / (k.end - k.start);
      y -= Math.sin(p * Math.PI) * (k.height || 160);
      if (p < 0.12) squash = Math.max(squash, Math.sin(p / 0.12 * Math.PI) * 0.6);
      legLift = [Math.sin(p * Math.PI) * 18, Math.sin(p * Math.PI) * 18];
    }
    // angguk / geleng
    for (const k of tracks) {
      const w = ramp(t, k, 0.1);
      if (k.type === 'nod' && w) headY += Math.max(0, Math.sin((t - k.start) * Math.PI * 2 * 2)) * 10 * w;
      if (k.type === 'shake' && w) headTilt += Math.sin((t - k.start) * Math.PI * 2 * 3) * 8 * w;
      if (k.type === 'tilt' && w) headTilt += (k.angle || 10) * w;
    }
    // caption
    for (const k of tracks) if (k.type === 'caption' && t >= k.start && t < k.end) cap = k.text;

    // idle: napas + kedip otomatis
    const breath = Math.sin(t * Math.PI * 2 * 0.45) * 3;
    let blink = 0;
    const seed = scene.seed || 7;
    for (let i = 0; i < 40; i++) {
      const bt = 0.8 + i * 2.6 + hash(i + seed) * 1.6;
      const d = t - bt;
      if (d >= 0 && d < 0.16) blink = Math.sin((d / 0.16) * Math.PI);
    }
    if (ch.expression === 'ketawa') mouthOpen = Math.max(mouthOpen, 0.6 + 0.25 * Math.sin(t * 18));

    return {
      background: scene.background, bgColor: scene.bgColor, x, y, scale: scene.scale || 2.05, flip, flash, squash,
      caption: cap, captionStyle: scene.captionStyle, watermark: scene.watermark,
      character: Object.assign({}, ch, {
        arms: { L, R, handR }, armOffset: armOff, blink, mouthOpen, headTilt, headY: headY + breath * 0.4, bob: breath, legLift, legSwing,
      }),
    };
  }

  function frameSVG(scene, t, env) { return sceneSVG(sample(scene, t, env)); }

  const Asep = {
    version: '1.0.0', RIG, SKIN, HAIR, EXPRESSIONS, POSES, HEAD, TOP, BOTTOM, SHOES, ACC, PROPS, PRESETS, BACKGROUNDS,
    resolve, group, svg, sceneSVG, sample, frameSVG, shade, SCENE: { W, H: Hh, GROUND },
    INK, OL, OL3,
    // daftar opsi buat UI
    options() {
      const m = (o) => Object.keys(o).map((k) => ({ id: k, label: o[k].label || k }));
      return { head: m(HEAD), top: m(TOP), bottom: m(BOTTOM), shoes: m(SHOES), acc: m(ACC), prop: m(PROPS), background: m(BACKGROUNDS),
        expression: Object.keys(EXPRESSIONS).map((k) => ({ id: k, label: k })), pose: Object.keys(POSES).map((k) => ({ id: k, label: k })),
        preset: Object.keys(PRESETS).map((k) => ({ id: k, label: k })), skin: Object.keys(SKIN).map((k) => ({ id: k, label: k })) };
    },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Asep;
  else root.Asep = Asep;
})(typeof globalThis !== 'undefined' ? globalThis : this);
