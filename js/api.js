/* Panggil fungsi ws_* di Supabase lewat REST (PostgREST rpc). */
(function () {
  'use strict';
  const C = window.WS_CONFIG || {};
  async function rpc(fn, args) {
    if (!C.supabaseUrl) throw new Error('backend_belum_disetel');
    const h = { 'Content-Type': 'application/json', apikey: C.supabaseKey };
    if (/^eyJ/.test(C.supabaseKey || '')) h.Authorization = 'Bearer ' + C.supabaseKey;
    const res = await fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, {
      method: 'POST', headers: h, body: JSON.stringify(args || {}),
    });
    if (!res.ok) { let m = res.status; try { m = (await res.json()).message || m; } catch (e) {} throw new Error('server_' + m); }
    return res.json();
  }
  window.WS_API = {
    peta: () => rpc('ws_peta'),
    klaim: (meja, username, minuman, avatar) => rpc('ws_klaim', { p_meja: meja, p_username: username, p_minuman: minuman, p_avatar: avatar }),
    status: (tokens) => rpc('ws_status', { p_tokens: tokens }),
    ubah: (token, minuman, avatar) => rpc('ws_ubah', { p_token: token, p_minuman: minuman, p_avatar: avatar }),
    voting: (token) => rpc('ws_voting_buka', { p_token: token || null }),
    pilih: (token, id, opsi) => rpc('ws_pilih', { p_token: token, p_voting: id, p_opsi: opsi }),
  };
})();
