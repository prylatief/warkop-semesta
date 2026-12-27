/* Warkop Semesta — layar penuh: sambutan (isi username di atas peta) + panel di atas peta */
{
  'use strict';
  const $ = (id) => document.getElementById(id);
  const KEY_NAMA = 'ws_nama_v1', KEY_SAMBUT = 'ws_sambut_v1';
  const bersih = (u) => String(u || '').trim().replace(/^@+/, '').toLowerCase();
  const sah = (u) => /^[a-z0-9._]{1,30}$/.test(u) && !/^\.|\.$|\.\./.test(u);
  const baca = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const tulis = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  window.WS_NAMA = {
    get: () => baca(KEY_NAMA) || '',
    set: (u) => { u = bersih(u); if (!sah(u)) return false; tulis(KEY_NAMA, u); document.dispatchEvent(new CustomEvent('ws:nama', { detail: u })); return true; },
  };

  // ---- sambutan ----
  const sambut = $('sambut');
  function bukaSambut() {
    sambut.hidden = false;
    const v = window.WS_NAMA.get(); if (v) $('sambutUser').value = v;
    setTimeout(() => $('sambutUser').focus({ preventScroll: true }), 60);
  }
  function tutupSambut() { sambut.hidden = true; tulis(KEY_SAMBUT, '1'); }
  $('sambutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = bersih($('sambutUser').value), err = $('sambutErr');
    if (!sah(u)) { err.textContent = 'Username cuma boleh huruf, angka, titik, dan garis bawah. Contoh: warkop.semesta'; err.hidden = false; return; }
    window.WS_NAMA.set(u); tutupSambut();
    const app = window.WS_APP; if (app) app.toast(`Halo @${u}! Ketuk meja yang nomornya putih buat ambil meja.`);
  });
  $('sambutLewat').addEventListener('click', () => { tutupSambut(); const app = window.WS_APP; if (app) app.toast('Silakan lihat-lihat. Ketuk meja kosong kalau mau ambil.'); });
  if (!baca(KEY_SAMBUT) && !window.WS_NAMA.get()) bukaSambut();

  // ---- panel ----
  const JUDUL = { peta: 'Daftar meja', voting: 'Voting kejadian besok', papan: 'Pelanggan tetap', cara: 'Cara dapat meja' };
  const panel = $('panel');
  let fokusLama = null;
  function bukaPanel(id) {
    fokusLama = document.activeElement;
    for (const s of panel.querySelectorAll('.panel-isi > section')) s.hidden = s.id !== id;
    $('panelJudul').textContent = JUDUL[id] || 'Warkop';
    panel.hidden = false; panel.querySelector('.panel-isi').scrollTop = 0;
    setTimeout(() => $('panelTutup').focus({ preventScroll: true }), 30);
  }
  function tutupPanel() { panel.hidden = true; if (fokusLama && fokusLama.focus) fokusLama.focus({ preventScroll: true }); }
  window.WS_PANEL = { buka: bukaPanel, tutup: tutupPanel };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-panel]'); if (b) { bukaPanel(b.dataset.panel); return; }
    // ketuk meja dari daftar: panel ditutup dulu biar lembar meja kelihatan
    const m = e.target.closest('#panel [data-meja]'); if (m) tutupPanel();
  }, true);
  $('panelTutup').addEventListener('click', tutupPanel);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('lembar').hidden) return;
    if (!panel.hidden) tutupPanel(); else if (!sambut.hidden) tutupSambut();
  });
}
