# Warkop Semesta

Warung kopi milik kita bersama. Ambil nomor meja, komen kodenya di Instagram, rakit karakter kamu, ikut voting kejadian berikutnya.

- Dunia 2D (`js/dunia.js`): tiga lantai (warkop, panggung akustik, rooftop) plus parkiran 50 slot. Siang dan malam ikut jam WIB (uji dengan `?jam=12`). Pengunjung yang lagi buka web kelihatan jalan lewat Supabase Realtime (presence + broadcast tujuan jalan), tanpa username.
- Halaman statis (GitHub Pages): `index.html`, `style.css`, `js/`, `img/`.
- Karakter digambar pakai kode (`js/asep.js`, `js/cast.browser.js`), sama dengan episode video.
- Data di Supabase. `js/config.js` cuma berisi URL project dan publishable key, yang memang dibuat untuk dipasang di web. Pengunjung hanya bisa memanggil fungsi publik `ws_*`; tabelnya terkunci (RLS) dan fungsi admin (verifikasi kode, voting) cuma bisa dijalankan pengelola.
- Skema database: `supabase/schema.sql`.

Yang disimpan dari pengunjung: username Instagram, nomor meja, minuman, dan pilihan karakter. Username baru tampil setelah kodenya terverifikasi.
