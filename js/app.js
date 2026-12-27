/* =====================================================================
   WARKOP SEMESTA — web peta meja
   Karakter digambar pakai kode yang sama dengan video (asep.js + cast.js).
   ===================================================================== */
{
  'use strict';
  const C = window.WS_CONFIG || {};
  const API = window.WS_API;
  const A = window.Asep;
  const INK = A.INK;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let uidN = 0;
  const uid = () => 'w' + (++uidN);

  /* ---------- simpanan di browser ini ---------- */
  const KEY = 'ws_klaimku_v1';
  function bacaKlaim() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function simpanKlaim(list) { try { localStorage.setItem(KEY, JSON.stringify(list.slice(-10))); } catch (e) {} }

  const S = { peta: null, opsi: null, mine: [], voting: null, sibuk: false };

  /* ---------- label ---------- */
  const LBL = {
    skin: { terang: 'Terang', sawo: 'Sawo matang', gelap: 'Gelap' },
    hair: { hitam: 'Hitam', cokelat: 'Cokelat', abu: 'Abu-abu' },
    kumis: { none: 'Tanpa kumis', tipis: 'Kumis tipis', tebal: 'Kumis tebal' },
    expression: { senyum: 'Senyum', senang: 'Senang', ketawa: 'Ketawa', ngedip: 'Ngedip', kaget: 'Kaget', mikir: 'Mikir', datar: 'Datar' },
  };
  const REG = { head: A.HEAD, top: A.TOP, bottom: A.BOTTOM, shoes: A.SHOES, acc: A.ACC, prop: A.PROPS };
  function label(grp, id) {
    if (LBL[grp] && LBL[grp][id]) return LBL[grp][id];
    const r = REG[grp] && REG[grp][id];
    if (r && r.label) return r.label.replace(/\s*\(.*\)\s*$/, '') || id;
    return id;
  }
  const PRESET_CEPAT = [
    ['anak_kos', 'Anak kos'], ['nongkrong', 'Nongkrong'], ['santri', 'Santri'], ['kuliah', 'Mahasiswa'],
    ['mancing', 'Pemancing'], ['kondangan', 'Kondangan'], ['jumatan', 'Habis Jumatan'], ['wisuda', 'Wisudawan'],
  ];
  const DASAR = { skin: 'sawo', hair: 'hitam', head: 'none', top: 'kaos', bottom: 'jeans', shoes: 'sandal', acc: [], prop: 'kopi', expression: 'senyum' };
  const MINUM_WARNA = { kopi_hitam: '#2B1A10', kopi_susu: '#9B6B43', es_kopi_aren: '#A9784C', kopi_signature: '#5A3A22', es_teh: '#C0682B', teh_anget: '#C98A3A', wedang_jahe: '#D9A441', susu_jahe: '#EAD7B0', cokelat_panas: '#5B3220', es_jeruk: '#F29A1F', air_putih: '#CFE8F5' };

  function minumLabel(id) {
    const m = S.opsi && S.opsi.minuman.find((x) => x.id === id);
    return m ? m.label : id;
  }

  /* ---------- karakter ---------- */
  function keOpsiAsep(av, u) {
    const o = Object.assign({}, DASAR, av || {});
    if (o.hair === 'abu') o.hair = '#B8B2AA';
    if (o.kumis === 'none') delete o.kumis;
    o.uid = u || uid(); o.noShadow = true; o.pose = 'auto';
    return o;
  }
  // saring avatar biar cuma isi yang sah menurut server
  function saring(av) {
    const o = S.opsi.avatar, out = {};
    for (const k of ['skin', 'hair', 'head', 'top', 'bottom', 'shoes', 'prop', 'expression', 'kumis']) if (av[k] != null && o[k].includes(av[k])) out[k] = av[k];
    for (const k of ['headColor', 'topColor', 'bottomColor']) if (av[k] && o.warna.includes(av[k])) out[k] = av[k];
    for (const k of ['jenggot', 'lashes']) if (typeof av[k] === 'boolean') out[k] = av[k];
    if (Array.isArray(av.acc)) out.acc = av.acc.filter((a) => o.acc.includes(a)).slice(0, 3);
    return out;
  }
  function badan(av, preset) {
    return preset ? A.group({ preset, uid: uid(), noShadow: true }) : A.group(keOpsiAsep(av));
  }
  const MEJA_SVG = (cup) => `<rect x="14" y="376" width="372" height="24" rx="8" fill="#C08A57" stroke="${INK}" stroke-width="7"/>
    <rect x="34" y="398" width="332" height="56" fill="#8A5A36" stroke="${INK}" stroke-width="7"/>
    <path d="M60,418 L340,418" stroke="#6E4528" stroke-width="5"/>
    ${cup ? `<path d="M286,330 L330,330 L325,378 L291,378 Z" fill="#F4F1E8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M288,342 L328,342 L326,356 L290,356 Z" fill="${cup}"/>` : ''}`;
  function svgMeja(m) {
    let isi = '';
    if (m.status === 'aktif') isi = badan(m.avatar) + MEJA_SVG(MINUM_WARNA[m.minuman] || '#7A4A2A');
    else if (m.status === 'karakter') isi = badan(null, m.karakter) + MEJA_SVG('#C0682B');
    else {
      isi = `<g opacity="${m.status === 'menunggu' ? 1 : 0.55}"><rect x="130" y="250" width="140" height="140" rx="18" fill="#D64541" stroke="${INK}" stroke-width="7"/><rect x="150" y="270" width="100" height="60" rx="10" fill="#E8716D"/></g>` + MEJA_SVG(null);
      if (m.status === 'kosong') isi += `<g transform="translate(200,170)"><circle r="64" fill="#FFF8EC" stroke="${INK}" stroke-width="7" stroke-dasharray="18 12"/><path d="M0,-30 L0,30 M-30,0 L30,0" stroke="${INK}" stroke-width="12" stroke-linecap="round"/></g>`;
      if (m.status === 'menunggu') isi += `<g transform="translate(200,170)"><circle r="70" fill="#F2B705" stroke="${INK}" stroke-width="7"/><path d="M-26,-40 L26,-40 L4,0 L26,40 L-26,40 L-4,0 Z" fill="#FFF8EC" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-14,30 L14,30 L0,14 Z" fill="#C0682B"/></g>`;
    }
    return `<svg viewBox="50 40 300 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${isi}</svg>`;
  }
  function svgBadan(av, preset, vb) {
    return `<svg viewBox="${vb || '30 30 340 600'}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${badan(av, preset)}</svg>`;
  }

  /* ---------- zona ---------- */
  const ZONA = [
    ['Meja Panjang', 'z-panjang', 'Tempat pelanggan tetap kumpul'],
    ['Dekat Etalase Gorengan', 'z-etalase', 'Dekat Kucing Semesta tidur'],
    ['Panggung Akustik', 'z-panggung', 'Lomba nyanyi dan pengamen sok jago'],
    ['Rooftop', 'z-rooftop', 'Tempat galau, hujan, dan kejadian malam'],
    ['Teras Parkiran', 'z-parkir', 'Dijaga Pak Bimo, motor aman'],
  ];
  function mejaku() { return new Set(S.mine.filter((k) => k.status === 'aktif' || k.status === 'menunggu').map((k) => k.meja)); }

  function renderPeta() {
    const p = S.peta; if (!p) return;
    const mine = mejaku();
    const aktif = p.meja.filter((m) => m.status === 'aktif').length;
    const kosong = p.meja.filter((m) => m.status === 'kosong' || m.status === 'menunggu').length;
    $('hitung').textContent = `${aktif} meja terisi, ${kosong} masih bisa diambil`;
    $('zona').innerHTML = ZONA.map(([nama, cls, desk]) => {
      const list = p.meja.filter((m) => m.zona === nama);
      if (!list.length) return '';
      return `<div class="zona ${cls}"><header><span>${esc(nama)}</span><small>${esc(desk)}</small></header><div class="grid">${list.map((m) => {
        const ket = m.status === 'aktif' ? `<span class="nama">@${esc(m.username)}</span>`
          : m.status === 'karakter' ? `<span class="nama">Nenek Lastri</span>`
          : m.status === 'menunggu' ? `<span class="ket">lagi diklaim</span>` : `<span class="ket">ambil</span>`;
        const aria = m.status === 'aktif' ? `Meja ${m.no}, punya @${m.username}` : m.status === 'karakter' ? `Meja ${m.no}, meja Nenek Lastri` : m.status === 'menunggu' ? `Meja ${m.no}, lagi diklaim` : `Meja ${m.no}, kosong`;
        return `<button type="button" class="meja ${m.status}${mine.has(m.no) ? ' punyaku' : ''}" data-meja="${m.no}" aria-label="${esc(aria)}"><span class="no">${m.no}</span>${svgMeja(m)}${ket}</button>`;
      }).join('')}</div></div>`;
    }).join('');
    const aktifList = p.meja.filter((m) => m.status === 'aktif');
    $('papanList').innerHTML = aktifList.length
      ? aktifList.map((m) => `<li><span class="nm">Meja ${m.no}</span><span class="un">@${esc(m.username)}</span><span class="mn">${esc(minumLabel(m.minuman))}</span></li>`).join('')
      : `<li class="kosong">Belum ada pelanggan tetap. Jadi yang pertama!</li>`;
  }

  function tokenAktif() {
    const k = S.mine.find((x) => x.status === 'aktif');
    if (!k) return null;
    const t = bacaKlaim().find((x) => x.kode === k.kode && x.meja === k.meja);
    return t ? t.token : null;
  }

  function renderVoting() {
    const v = S.voting, box = $('voteBox');
    if (!v || !v.ada) { box.innerHTML = `<div class="kosongan">Belum ada voting yang dibuka. Pantengin Instagram Warkop Semesta, voting berikutnya diumumin di sana.</div>`; return; }
    const tot = v.total || 0;
    box.innerHTML = `<div class="vote"><h3>${esc(v.judul)}</h3><div class="opsi">${v.opsi.map((o) => {
      const pct = tot ? Math.round((o.suara / tot) * 100) : 0;
      return `<button type="button" class="bar${v.pilihanku === o.id ? ' dipilih' : ''}" data-opsi="${esc(o.id)}" ${v.bisa_milih ? '' : 'disabled'} aria-pressed="${v.pilihanku === o.id}"><i class="isi" style="width:${pct}%"></i><span>${esc(o.label)}</span><b>${o.suara}</b></button>`;
    }).join('')}</div><p class="catat">${v.bisa_milih
      ? (v.pilihanku ? 'Suaramu udah masuk. Masih bisa ganti pilihan selama voting buka.' : 'Ketuk pilihanmu. Satu meja, satu suara.')
      : 'Yang bisa milih: pelanggan yang mejanya udah nyala. Satu username, satu suara.'} Total ${tot} suara.</p></div>`;
  }

  /* ---------- muat data ---------- */
  async function muat() {
    try {
      const [peta, voting] = await Promise.all([API.peta(), API.voting(null)]);
      S.peta = peta; S.opsi = peta.opsi; S.voting = voting;
      await muatMine();
      renderPeta(); renderVoting();
      document.dispatchEvent(new CustomEvent('ws:data'));
    } catch (e) {
      $('zona').innerHTML = `<div class="kosongan">${e.message === 'backend_belum_disetel' ? 'Warkop lagi disiapin. Balik lagi sebentar ya.' : 'Peta warkop belum kebuka. Coba muat ulang halaman ini.'}</div>`;
      $('voteBox').innerHTML = ''; $('hitung').textContent = 'buka 24 jam';
    }
  }
  async function muatMine() {
    const list = bacaKlaim();
    $('btnMejaku').hidden = !list.length;
    if (!list.length) { S.mine = []; return; }
    try { S.mine = await API.status(list.map((x) => x.token)); } catch (e) { S.mine = []; }
    $('btnMejaku').hidden = !S.mine.length;
    const t = tokenAktif();
    if (t && S.voting && S.voting.ada) { try { S.voting = await API.voting(t); } catch (e) {} }
  }

  /* ---------- lembar bawah ---------- */
  let fokusLama = null;
  function buka(judul, html) {
    fokusLama = document.activeElement;
    $('lembarJudul').textContent = judul;
    $('lembarIsi').innerHTML = html;
    $('lembar').hidden = false; $('tirai').hidden = false; document.body.classList.add('kunci');
    $('lembarIsi').scrollTop = 0;
    setTimeout(() => $('lembarTutup').focus(), 30);
  }
  function tutup() {
    $('lembar').hidden = true; $('tirai').hidden = true; document.body.classList.remove('kunci');
    S.draft = null;
    if (fokusLama && fokusLama.focus) fokusLama.focus();
  }
  $('lembarTutup').addEventListener('click', tutup);
  $('tirai').addEventListener('click', tutup);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('lembar').hidden) tutup(); });

  let toastT = 0;
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600); }

  const PESAN = {
    username_tidak_sah: 'Username Instagram-nya kurang pas. Pakai huruf, angka, titik, atau garis bawah, maksimal 30.',
    meja_tidak_ada: 'Meja itu nggak bisa diambil.',
    meja_sudah_diambil: 'Yah, meja ini barusan diambil orang. Pilih meja lain ya.',
    username_sudah_punya_meja: 'Username ini udah punya meja. Satu username satu meja.',
    minuman_tidak_sah: 'Pilih minuman dari daftar ya.',
    avatar_tidak_sah: 'Ada pilihan karakter yang nggak dikenal. Coba acak ulang.',
    terlalu_banyak_klaim_username: 'Username ini udah punya 3 kode yang belum dicek. Komen salah satunya dulu.',
    meja_antre_penuh: 'Meja ini lagi diklaim 5 orang. Coba meja lain.',
    antrean_penuh: 'Warkop lagi rame banget. Coba lagi nanti.',
    klaim_tidak_ketemu: 'Klaim kamu nggak ketemu di browser ini.',
    belum_punya_meja_aktif: 'Mejamu belum nyala, jadi belum bisa milih.',
    voting_tutup: 'Voting-nya udah tutup.',
    coba_lagi: 'Lagi sibuk, coba sekali lagi.',
  };
  const pesan = (e) => PESAN[e] || 'Ada yang macet. Coba sekali lagi ya.';

  async function salin(teks, el) {
    try { await navigator.clipboard.writeText(teks); toast('Kode disalin: ' + teks); return; } catch (e) {}
    try {
      const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      if (document.execCommand('copy')) { toast('Kode disalin: ' + teks); return; }
    } catch (e) {}
    toast('Tahan kodenya buat nyalin manual');
  }

  function waktu(iso) {
    try { return new Date(iso).toLocaleString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
  }

  /* ---------- detail meja ---------- */
  function detailMeja(no) {
    const m = S.peta.meja.find((x) => x.no === no); if (!m) return;
    // meja kosong: langsung ke langkah ambil meja (username udah diisi dari sambutan)
    if (m.status === 'kosong') return mulaiKlaim(no);
    let h = '';
    if (m.status === 'aktif') {
      const punyaku = S.mine.find((k) => k.meja === no && k.status === 'aktif');
      h = `<div class="detail">${svgBadan(m.avatar)}<div><h4>@${esc(m.username)}</h4><p>${esc(m.zona)}</p><p>Minuman favorit: <b>${esc(minumLabel(m.minuman))}</b></p></div></div>`;
      if (punyaku) h += `<div class="aksi"><button class="btn kuning" type="button" data-ubah="${esc(punyaku.kode)}">Ubah karakter</button></div>`;
    } else if (m.status === 'karakter') {
      h = `<div class="detail">${svgBadan(null, m.karakter)}<div><h4>Nenek Lastri</h4><p>Meja tetap sejak warkop buka. Paling tua, paling tahu semua gosip, dan sering nyelametin warkop pakai nasihat sederhana.</p></div></div>`;
    } else {
      h = `<p>${m.status === 'menunggu'
        ? `Ada ${m.menunggu} orang yang lagi nunggu kodenya dicek buat meja ini. Kamu masih boleh ikut klaim. Yang kodenya duluan dicek, dia yang dapat.`
        : 'Meja ini masih kosong. Ambil sekarang, kursinya udah anget.'}</p>
        <p class="bantu">${esc(m.zona)}</p>
        <div class="aksi"><button class="btn kuning lebar" type="button" data-ambil="${m.no}">Ambil meja ${m.no}</button></div>`;
    }
    buka(`Meja ${m.no}`, h);
  }

  /* ---------- alur klaim ---------- */
  function mejaBisa() { return S.peta.meja.filter((m) => m.status === 'kosong' || m.status === 'menunggu'); }
  function mulaiKlaim(no) {
    if (!S.peta) return;
    const bisa = mejaBisa();
    if (!bisa.length) { buka('Meja penuh', '<p>Semua meja udah ada orangnya. Tunggu warkopnya renovasi nambah meja ya.</p>'); return; }
    const pilih = bisa.find((m) => m.no === no) || bisa.find((m) => m.status === 'kosong') || bisa[0];
    S.draft = { mode: 'klaim', langkah: 1, meja: pilih.no, username: (window.WS_NAMA && window.WS_NAMA.get()) || '', minuman: '', avatar: saring(Object.assign({}, DASAR)), tab: 'head' };
    langkah1();
  }
  function tabLangkah(n, total) { return `<div class="langkah-tab" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`; }

  function langkah1() {
    const d = S.draft;
    const opsiMeja = mejaBisa().map((m) => `<option value="${m.no}" ${m.no === d.meja ? 'selected' : ''}>Meja ${m.no} · ${esc(m.zona)}${m.status === 'menunggu' ? ' (lagi diklaim)' : ''}</option>`).join('');
    buka('Ambil meja', `${tabLangkah(1, 3)}
      <label for="fMeja">Nomor meja</label>
      <select id="fMeja">${opsiMeja}</select>
      <label for="fUser">Username Instagram kamu</label>
      <div class="awalan"><span>@</span><input type="text" id="fUser" inputmode="text" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="31" placeholder="username" value="${esc(d.username)}"></div>
      <p class="bantu">Harus akun yang nanti kamu pakai buat komen kodenya. Username baru tampil di peta setelah kodenya dicek.</p>
      <label id="lMinum">Minuman favorit</label>
      <div class="minum" role="group" aria-labelledby="lMinum">${S.opsi.minuman.map((m) => `<button type="button" class="pil" data-minum="${esc(m.id)}" aria-pressed="${d.minuman === m.id}">${esc(m.label)}</button>`).join('')}</div>
      <p class="salah" id="err1" hidden></p>
      <div class="aksi"><button class="btn kuning lebar" type="button" id="lanjut1">Lanjut rakit karakter</button></div>`);
  }
  function bersihUser(u) { return String(u || '').trim().replace(/^@+/, '').toLowerCase(); }
  function userSah(u) { return /^[a-z0-9._]{1,30}$/.test(u) && !/^\.|\.$|\.\./.test(u); }

  function lanjut1() {
    const d = S.draft;
    d.meja = parseInt($('fMeja').value, 10);
    d.username = bersihUser($('fUser').value);
    const err = $('err1');
    if (!userSah(d.username)) { err.textContent = PESAN.username_tidak_sah; err.hidden = false; $('fUser').focus(); return; }
    if (!d.minuman) { err.textContent = 'Pilih dulu minuman favoritmu.'; err.hidden = false; return; }
    d.langkah = 2; rakit();
  }

  /* ---------- perakit karakter ---------- */
  const TAB = [
    ['head', 'Kepala'], ['top', 'Baju'], ['bottom', 'Bawahan'], ['shoes', 'Sepatu'], ['acc', 'Aksesori'], ['prop', 'Pegang'], ['face', 'Muka'], ['skin', 'Kulit'],
  ];
  function pilGrid(grp, cur, multi) {
    return `<div class="pilihan">${S.opsi.avatar[grp].map((id) => {
      const on = multi ? (cur || []).includes(id) : cur === id;
      return `<button type="button" class="pil" data-grp="${grp}" data-val="${esc(id)}" aria-pressed="${on}">${esc(label(grp, id))}</button>`;
    }).join('')}</div>`;
  }
  function warnaRow(key, cur) {
    return `<div class="warna" role="group" aria-label="Warna">${S.opsi.avatar.warna.map((w) => `<button type="button" data-warna="${key}" data-val="${w}" style="background:${w}" aria-label="Warna ${w}" aria-pressed="${cur === w}"></button>`).join('')}</div>`;
  }
  function isiTab(t, av) {
    if (t === 'head') return pilGrid('head', av.head || 'none') + (['kerudung', 'kupluk', 'topi', 'topi_ember', 'helm_proyek'].includes(av.head) ? `<p class="sublabel">Warna penutup kepala</p>${warnaRow('headColor', av.headColor)}` : '') + `<p class="sublabel">Warna rambut</p>${pilGrid('hair', av.hair || 'hitam')}`;
    if (t === 'top') return pilGrid('top', av.top || 'kaos') + `<p class="sublabel">Warna baju</p>${warnaRow('topColor', av.topColor)}`;
    if (t === 'bottom') return pilGrid('bottom', av.bottom || 'jeans') + `<p class="sublabel">Warna bawahan</p>${warnaRow('bottomColor', av.bottomColor)}`;
    if (t === 'shoes') return pilGrid('shoes', av.shoes || 'sandal');
    if (t === 'acc') return pilGrid('acc', av.acc || [], true) + `<p class="bantu">Boleh pilih sampai 3.</p>`;
    if (t === 'prop') return pilGrid('prop', av.prop || 'kopi');
    if (t === 'face') return pilGrid('expression', av.expression || 'senyum') + `<p class="sublabel">Kumis dan jenggot</p>${pilGrid('kumis', av.kumis || 'none')}
      <div class="pilihan" style="margin-top:8px"><button type="button" class="pil" data-bool="jenggot" aria-pressed="${!!av.jenggot}">Jenggot</button><button type="button" class="pil" data-bool="lashes" aria-pressed="${!!av.lashes}">Bulu mata lentik</button></div>`;
    if (t === 'skin') return pilGrid('skin', av.skin || 'sawo');
    return '';
  }
  function rakit() {
    const d = S.draft;
    const klaim = d.mode === 'klaim';
    buka(klaim ? 'Rakit karakter kamu' : 'Ubah karakter', `${klaim ? tabLangkah(2, 3) : ''}
      <div class="rakit">
        <div class="panggung" id="preview">${svgBadan(d.avatar, null, '20 20 360 620')}<button type="button" class="btn kayu acak" id="acak">Acak</button></div>
        <div><p class="sublabel">Mulai dari gaya</p><div class="preset">${PRESET_CEPAT.map(([k, l]) => `<button type="button" class="pil" data-preset="${k}">${l}</button>`).join('')}</div></div>
        <div class="tabs" role="tablist">${TAB.map(([k, l]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${d.tab === k}">${l}</button>`).join('')}</div>
        <div id="isiTab" role="tabpanel">${isiTab(d.tab, d.avatar)}</div>
        ${klaim ? '' : `<label id="lMinum2">Minuman favorit</label><div class="minum" role="group" aria-labelledby="lMinum2">${S.opsi.minuman.map((m) => `<button type="button" class="pil" data-minum="${esc(m.id)}" aria-pressed="${d.minuman === m.id}">${esc(m.label)}</button>`).join('')}</div>`}
      </div>
      <p class="salah" id="err2" hidden></p>
      <div class="aksi">${klaim ? `<button class="btn polos" type="button" id="kembali1">Kembali</button><button class="btn kuning" type="button" id="kirim">Ambil kodenya</button>` : `<button class="btn kuning lebar" type="button" id="simpanUbah">Simpan</button>`}</div>`);
  }
  function segarkanRakit(ulangTab) {
    const d = S.draft;
    const p = $('preview'); if (!p) return;
    p.querySelector('svg').outerHTML = svgBadan(d.avatar, null, '20 20 360 620');
    if (ulangTab) $('isiTab').innerHTML = isiTab(d.tab, d.avatar);
  }
  function acak() {
    const o = S.opsi.avatar, r = (a) => a[Math.floor(Math.random() * a.length)];
    const av = { skin: r(o.skin), hair: r(o.hair), head: r(o.head), top: r(o.top), topColor: r(o.warna), bottom: r(o.bottom), shoes: r(o.shoes), prop: r(o.prop), expression: r(o.expression), kumis: Math.random() < 0.25 ? r(['tipis', 'tebal']) : 'none', acc: o.acc.filter(() => Math.random() < 0.18).slice(0, 2) };
    if (Math.random() < 0.3) av.lashes = true;
    if (['kerudung', 'kupluk', 'topi', 'topi_ember'].includes(av.head)) av.headColor = r(o.warna);
    S.draft.avatar = saring(av);
  }

  async function kirimKlaim() {
    const d = S.draft, btn = $('kirim');
    btn.disabled = true; btn.textContent = 'Sebentar…';
    try {
      const r = await API.klaim(d.meja, d.username, d.minuman, d.avatar);
      if (!r.ok) { const e = $('err2'); e.textContent = pesan(r.error); e.hidden = false; btn.disabled = false; btn.textContent = 'Ambil kodenya'; return; }
      const list = bacaKlaim(); list.push({ token: r.token, kode: r.kode, meja: r.meja, username: r.username, t: Date.now() }); simpanKlaim(list);
      if (window.WS_NAMA) window.WS_NAMA.set(r.username);
      d.langkah = 3; tiket(r);
      muat();
    } catch (e) {
      const el = $('err2'); el.textContent = 'Koneksi lagi putus. Coba sekali lagi.'; el.hidden = false; btn.disabled = false; btn.textContent = 'Ambil kodenya';
    }
  }
  function linkIG() {
    return C.instagramUrl ? `<a href="${esc(C.instagramUrl)}" target="_blank" rel="noopener">postingan Warkop Semesta</a>` : 'postingan terbaru Warkop Semesta di Instagram';
  }
  function tiket(r) {
    buka('Kode mejamu', `${tabLangkah(3, 3)}
      <div class="tiket"><p>Meja ${r.meja} buat @${esc(r.username)}</p><p class="kode" id="kodeBesar">${esc(r.kode)}</p><p>Berlaku sampai ${esc(waktu(r.expires_at))}</p></div>
      <div class="aksi"><button class="btn kuning lebar" type="button" data-salin="${esc(r.kode)}">Salin kode</button></div>
      <ol class="lang">
        <li>Buka ${linkIG()}.</li>
        <li>Komen <b>${esc(r.kode)}</b> pakai akun <b>@${esc(r.username)}</b>.</li>
        <li>Begitu kodenya dicek, mejamu nyala di peta. Cek lagi lewat tombol Mejaku.</li>
      </ol>
      <p class="bantu">Kodenya nyimpen di browser ini. Kalau buka dari HP lain, kamu belum bisa ubah karakter.</p>
      ${C.instagramUrl ? `<div class="aksi"><a class="btn hijau lebar" style="text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center" href="${esc(C.instagramUrl)}" target="_blank" rel="noopener">Buka Instagram</a></div>` : ''}`);
  }

  /* ---------- mejaku ---------- */
  function teksStatus(k) {
    if (k.status === 'aktif') return 'Mejamu udah nyala! Kamu bisa ikut voting.';
    if (k.status === 'menunggu') return `Komen <b>${esc(k.kode)}</b> di ${linkIG()} pakai akun @${esc(k.username)}. Berlaku sampai ${esc(waktu(k.expires_at))}.`;
    if (k.status === 'kalah') return `${k.catatan ? esc(k.catatan.charAt(0).toUpperCase() + k.catatan.slice(1)) + '. ' : ''}Kamu bisa ambil meja lain.`;
    if (k.status === 'kedaluwarsa') return 'Kodenya habis sebelum dicek. Ambil lagi kalau masih mau.';
    if (k.status === 'dilepas') return 'Meja ini dilepas pengelola warkop.';
    return '';
  }
  const NAMA_STATUS = { aktif: 'Nyala', menunggu: 'Nunggu dicek', kalah: 'Keduluan', kedaluwarsa: 'Kedaluwarsa', dilepas: 'Dilepas' };
  async function bukaMejaku() {
    buka('Mejaku', '<p class="muat">Ngecek mejamu…</p>');
    await muatMine(); renderPeta(); renderVoting();
    if (!S.mine.length) { $('lembarIsi').innerHTML = '<p>Belum ada meja dari browser ini.</p><div class="aksi"><button class="btn kuning lebar" type="button" data-ambil="0">Ambil meja</button></div>'; return; }
    const adaAktif = S.mine.some((k) => k.status === 'aktif' || k.status === 'menunggu');
    $('lembarIsi').innerHTML = S.mine.map((k) => `<div class="kartu"><div class="baris">${svgBadan(k.avatar, null, '40 30 320 440')}<div>
        <h4>Meja ${k.meja} <span class="status ${esc(k.status)}">${esc(NAMA_STATUS[k.status] || k.status)}</span></h4>
        <p>@${esc(k.username)} · ${esc(minumLabel(k.minuman))}</p></div></div>
        <p>${teksStatus(k)}</p>
        <div class="aksi">${k.status === 'menunggu' ? `<button class="btn kuning" type="button" data-salin="${esc(k.kode)}">Salin ${esc(k.kode)}</button>` : ''}
        ${k.status === 'menunggu' || k.status === 'aktif' ? `<button class="btn kayu" type="button" data-ubah="${esc(k.kode)}">Ubah karakter</button>` : ''}</div></div>`).join('')
      + (adaAktif ? '' : '<div class="aksi"><button class="btn kuning lebar" type="button" data-ambil="0">Ambil meja lain</button></div>');
  }
  function mulaiUbah(kode) {
    const k = S.mine.find((x) => x.kode === kode); const t = bacaKlaim().find((x) => x.kode === kode && (!k || x.meja === k.meja));
    if (!k || !t) { toast('Klaim ini nggak ada di browser ini'); return; }
    S.draft = { mode: 'ubah', token: t.token, kode, avatar: saring(Object.assign({}, DASAR, k.avatar || {})), minuman: k.minuman, tab: 'head' };
    rakit();
  }
  async function simpanUbah() {
    const d = S.draft, btn = $('simpanUbah'); btn.disabled = true; btn.textContent = 'Nyimpen…';
    try {
      const r = await API.ubah(d.token, d.minuman, d.avatar);
      if (!r.ok) { const e = $('err2'); e.textContent = pesan(r.error); e.hidden = false; btn.disabled = false; btn.textContent = 'Simpan'; return; }
      toast('Karaktermu udah diganti'); await muat(); bukaMejaku();
    } catch (e) { const el = $('err2'); el.textContent = 'Koneksi lagi putus. Coba sekali lagi.'; el.hidden = false; btn.disabled = false; btn.textContent = 'Simpan'; }
  }

  async function pilihVote(opsi) {
    const t = tokenAktif(); if (!t || !S.voting) return;
    try {
      const r = await API.pilih(t, S.voting.id, opsi);
      if (!r.ok) { toast(pesan(r.error)); return; }
      S.voting = await API.voting(t); renderVoting(); toast('Suaramu masuk');
    } catch (e) { toast('Koneksi lagi putus. Coba lagi.'); }
  }

  /* ---------- event ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'btnAmbil') return mulaiKlaim(0);
    if (b.id === 'btnMejaku') return bukaMejaku();
    if (b.dataset.meja) return detailMeja(parseInt(b.dataset.meja, 10));
    if (b.dataset.ambil != null) return mulaiKlaim(parseInt(b.dataset.ambil, 10));
    if (b.dataset.salin) return salin(b.dataset.salin, $('kodeBesar') || b);
    if (b.dataset.ubah) return mulaiUbah(b.dataset.ubah);
    if (b.dataset.opsi && !b.disabled) return pilihVote(b.dataset.opsi);
    const d = S.draft; if (!d) return;
    if (b.dataset.minum) { d.minuman = b.dataset.minum; b.parentElement.querySelectorAll('.pil').forEach((x) => x.setAttribute('aria-pressed', x === b)); return; }
    if (b.id === 'lanjut1') return lanjut1();
    if (b.id === 'kembali1') return langkah1();
    if (b.id === 'kirim') return kirimKlaim();
    if (b.id === 'simpanUbah') return simpanUbah();
    if (b.id === 'acak') { acak(); return segarkanRakit(true); }
    if (b.dataset.preset) { const p = A.PRESETS[b.dataset.preset]; d.avatar = saring(Object.assign({}, DASAR, p, { skin: d.avatar.skin, hair: d.avatar.hair })); return segarkanRakit(true); }
    if (b.dataset.tab) { d.tab = b.dataset.tab; b.parentElement.querySelectorAll('[role=tab]').forEach((x) => x.setAttribute('aria-selected', x === b)); return segarkanRakit(true); }
    if (b.dataset.grp) {
      const g = b.dataset.grp, v = b.dataset.val;
      if (g === 'acc') {
        const cur = new Set(d.avatar.acc || []);
        if (cur.has(v)) cur.delete(v); else { if (cur.size >= 3) { toast('Aksesori maksimal 3'); return; } cur.add(v); }
        d.avatar.acc = [...cur];
      } else d.avatar[g] = v;
      return segarkanRakit(true);
    }
    if (b.dataset.warna) { d.avatar[b.dataset.warna] = b.dataset.val; return segarkanRakit(true); }
    if (b.dataset.bool) { d.avatar[b.dataset.bool] = !d.avatar[b.dataset.bool]; return segarkanRakit(true); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target && e.target.id === 'fUser') { e.preventDefault(); lanjut1(); } });

  window.WS_APP = { S, saring, keOpsiAsep, detailMeja, mulaiKlaim, bukaMejaku, minumLabel, toast, DASAR,
    acakAvatar: () => { const keep = S.draft; S.draft = { avatar: {} }; acak(); const a = S.draft.avatar; S.draft = keep; return a; } };
  muat();
  setInterval(() => { if (!document.hidden && $('lembar').hidden) muat(); }, Math.max(10, C.refreshDetik || 30) * 1000);
}
