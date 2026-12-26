-- =====================================================================
-- WARKOP SEMESTA — backend web (Supabase / Postgres)
-- Semua tabel diawali ws_. Pengunjung (anon) TIDAK bisa baca/tulis tabel
-- langsung; semuanya lewat fungsi ws_* di bawah. Fungsi admin hanya bisa
-- dipanggil service_role (connector Supabase / routine), bukan pengunjung.
--
-- Alur klaim:
--   1. Pengunjung pilih meja, ketik username IG, minuman, rakit karakter
--      -> ws_klaim() kasih kode MEJA-XXX + token rahasia (disimpan di browser).
--   2. Pengunjung komen kode itu di postingan Warkop Semesta.
--   3. Routine baca komentar (Tebar) -> ws_verifikasi(kode, username_komentator).
--      Kalau username cocok, meja aktif atas nama username itu.
--   Klaim "menunggu" TIDAK mengunci meja: beberapa orang boleh nunggu meja
--   yang sama, yang kodenya duluan terverifikasi yang dapat.
-- =====================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------- data ----------
create table if not exists ws_meja (
  no        int primary key,
  zona      text not null,
  catatan   text,              -- mis. meja tetap karakter
  karakter  text               -- preset pemeran (lastri) kalau meja milik karakter
);

create table if not exists ws_klaim (
  id          uuid primary key default gen_random_uuid(),
  meja        int  not null references ws_meja(no),
  username    text not null,
  kode        text not null,
  token_hash  text not null,
  minuman     text not null,
  avatar      jsonb not null default '{}'::jsonb,
  status      text not null default 'menunggu'
              check (status in ('menunggu','aktif','kalah','kedaluwarsa','dilepas')),
  catatan     text,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '72 hours',
  verified_at timestamptz,
  updated_at  timestamptz not null default now()
);
create unique index if not exists ws_klaim_kode_hidup on ws_klaim (kode) where status = 'menunggu';
create unique index if not exists ws_klaim_meja_aktif on ws_klaim (meja) where status = 'aktif';
create unique index if not exists ws_klaim_user_aktif on ws_klaim (username) where status = 'aktif';
create index if not exists ws_klaim_token on ws_klaim (token_hash);

create table if not exists ws_voting (
  id         serial primary key,
  judul      text not null,
  opsi       jsonb not null,          -- [{"id":"a","label":"..."}]
  status     text not null default 'draf' check (status in ('draf','buka','tutup')),
  catatan    text,                    -- mis. "sumber keputusan: situs"
  created_at timestamptz not null default now(),
  tutup_at   timestamptz
);

create table if not exists ws_suara (
  voting_id  int  not null references ws_voting(id) on delete cascade,
  username   text not null,
  opsi       text not null,
  created_at timestamptz not null default now(),
  primary key (voting_id, username)
);

alter table ws_meja   enable row level security;
alter table ws_klaim  enable row level security;
alter table ws_voting enable row level security;
alter table ws_suara  enable row level security;
revoke all on ws_meja, ws_klaim, ws_voting, ws_suara from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on ws_meja, ws_klaim, ws_voting, ws_suara from anon, authenticated';
  end if;
end $$;

-- ---------- meja awal: 50 meja, 5 zona ----------
insert into ws_meja (no, zona, catatan, karakter) values (1, 'Meja Panjang', 'Meja tetap Nenek Lastri', 'lastri')
on conflict (no) do nothing;
insert into ws_meja (no, zona)
select g, case
  when g between 2 and 16  then 'Meja Panjang'
  when g between 17 and 24 then 'Dekat Etalase Gorengan'
  when g between 25 and 30 then 'Teras Parkiran'
  when g between 31 and 40 then 'Panggung Akustik'
  else 'Rooftop' end
from generate_series(2, 50) g
on conflict (no) do nothing;

-- ---------- pilihan yang sah (sumber tunggal, dipakai web juga) ----------
create or replace function ws_opsi() returns jsonb language sql immutable as $$
  select '{
    "minuman": [
      {"id":"kopi_hitam","label":"Kopi Hitam"},
      {"id":"kopi_susu","label":"Kopi Susu"},
      {"id":"es_kopi_aren","label":"Es Kopi Susu Gula Aren"},
      {"id":"kopi_signature","label":"Kopi Sachet \"Signature\" Bang Komar"},
      {"id":"es_teh","label":"Es Teh Manis"},
      {"id":"teh_anget","label":"Teh Tawar Anget"},
      {"id":"wedang_jahe","label":"Wedang Jahe"},
      {"id":"susu_jahe","label":"Susu Jahe"},
      {"id":"cokelat_panas","label":"Cokelat Panas"},
      {"id":"es_jeruk","label":"Es Jeruk"},
      {"id":"air_putih","label":"Air Putih Aja"}
    ],
    "avatar": {
      "skin": ["terang","sawo","gelap"],
      "hair": ["hitam","cokelat","abu"],
      "head": ["none","peci","kopiah_putih","kerudung","klimis","kupluk","topi","topi_ember","helm_proyek","toga"],
      "top": ["kaos","koko","batik","hoodie","kemeja_flanel","almamater","rompi_mancing"],
      "bottom": ["jeans","celana_bahan","kargo","celana_pendek","training","sarung"],
      "shoes": ["sandal","sneakers","pantofel","safety","nyeker"],
      "acc": ["kacamata","kacamata_hitam","ransel","lanyard","sorban","jam"],
      "prop": ["kopi","gelas_teh","hp","buku","tasbih","kunci","joran","ikan","none"],
      "expression": ["senyum","senang","ketawa","ngedip","kaget","mikir","datar"],
      "kumis": ["none","tipis","tebal"],
      "warna": ["#E4572E","#F2B705","#2F7D4F","#1F5FAD","#5B5F97","#B0302E","#8C3B4A","#F4F1E8","#2A2A30","#7A3B12","#6E7F4E","#E8892B","#3D6AA2","#D98CB3"]
    }
  }'::jsonb
$$;

-- avatar sah? (kunci dan nilai harus dari daftar di atas)
create or replace function ws_avatar_sah(a jsonb) returns boolean language plpgsql immutable as $$
declare o jsonb := ws_opsi()->'avatar'; k text; v jsonb;
begin
  if a is null or jsonb_typeof(a) <> 'object' then return false; end if;
  for k, v in select * from jsonb_each(a) loop
    if k in ('skin','hair','head','top','bottom','shoes','prop','expression','kumis') then
      if jsonb_typeof(v) <> 'string' or not (o->k) ? (v#>>'{}') then return false; end if;
    elsif k in ('headColor','topColor','bottomColor') then
      if jsonb_typeof(v) <> 'string' or not (o->'warna') ? (v#>>'{}') then return false; end if;
    elsif k in ('jenggot','lashes') then
      if jsonb_typeof(v) <> 'boolean' then return false; end if;
    elsif k = 'acc' then
      if jsonb_typeof(v) <> 'array' or jsonb_array_length(v) > 3 then return false; end if;
      if exists (select 1 from jsonb_array_elements(v) e
                 where jsonb_typeof(e) <> 'string' or not (o->'acc') ? (e#>>'{}')) then return false; end if;
    else
      return false;
    end if;
  end loop;
  return true;
end $$;

create or replace function ws_username_bersih(u text) returns text language sql immutable as $$
  select lower(regexp_replace(trim(coalesce(u,'')), '^@+', ''))
$$;

create or replace function ws_username_sah(u text) returns boolean language sql immutable as $$
  select u ~ '^[a-z0-9._]{1,30}$' and u !~ '^\.' and u !~ '\.$' and u !~ '\.\.'
$$;

create or replace function ws_hash(t text) returns text language sql immutable
set search_path = public, extensions as $$
  select encode(extensions.digest(coalesce(t,''), 'sha256'), 'hex')
$$;

create or replace function ws_bersihkan() returns void language sql
set search_path = public, extensions as $$
  update ws_klaim set status = 'kedaluwarsa', updated_at = now()
  where status = 'menunggu' and expires_at < now();
$$;

-- ---------- fungsi publik (anon) ----------

-- Peta: semua meja + status. Username baru tampil kalau sudah aktif.
create or replace function ws_peta() returns jsonb language sql stable security definer
set search_path = public, extensions as $$
  select jsonb_build_object(
    'meja', coalesce(jsonb_agg(jsonb_build_object(
        'no', m.no, 'zona', m.zona, 'karakter', m.karakter, 'catatan', m.catatan,
        'status', case when m.karakter is not null then 'karakter'
                       when a.id is not null then 'aktif'
                       when p.n > 0 then 'menunggu' else 'kosong' end,
        'username', a.username, 'minuman', a.minuman, 'avatar', a.avatar,
        'menunggu', coalesce(p.n, 0)
      ) order by m.no), '[]'::jsonb),
    'jumlah_aktif', (select count(*) from ws_klaim where status = 'aktif'),
    'opsi', ws_opsi()
  )
  from ws_meja m
  left join ws_klaim a on a.meja = m.no and a.status = 'aktif'
  left join lateral (select count(*) n from ws_klaim k
                     where k.meja = m.no and k.status = 'menunggu' and k.expires_at > now()) p on true
$$;

-- Klaim meja: kasih kode + token. Belum mengunci meja.
create or replace function ws_klaim(p_meja int, p_username text, p_minuman text, p_avatar jsonb)
returns jsonb language plpgsql volatile security definer
set search_path = public, extensions as $$
declare
  u text := ws_username_bersih(p_username);
  abc text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  v_kode text; token text; i int; tries int := 0; exp timestamptz;
begin
  perform ws_bersihkan();
  if not ws_username_sah(u) then return jsonb_build_object('ok', false, 'error', 'username_tidak_sah'); end if;
  if not exists (select 1 from ws_meja where no = p_meja and karakter is null) then
    return jsonb_build_object('ok', false, 'error', 'meja_tidak_ada'); end if;
  if exists (select 1 from ws_klaim where meja = p_meja and status = 'aktif') then
    return jsonb_build_object('ok', false, 'error', 'meja_sudah_diambil'); end if;
  if exists (select 1 from ws_klaim where username = u and status = 'aktif') then
    return jsonb_build_object('ok', false, 'error', 'username_sudah_punya_meja'); end if;
  if not exists (select 1 from jsonb_array_elements(ws_opsi()->'minuman') e where e->>'id' = p_minuman) then
    return jsonb_build_object('ok', false, 'error', 'minuman_tidak_sah'); end if;
  if not ws_avatar_sah(coalesce(p_avatar, '{}'::jsonb)) then
    return jsonb_build_object('ok', false, 'error', 'avatar_tidak_sah'); end if;
  -- rem spam sederhana
  if (select count(*) from ws_klaim where username = u and status = 'menunggu') >= 3 then
    return jsonb_build_object('ok', false, 'error', 'terlalu_banyak_klaim_username'); end if;
  if (select count(*) from ws_klaim where meja = p_meja and status = 'menunggu') >= 5 then
    return jsonb_build_object('ok', false, 'error', 'meja_antre_penuh'); end if;
  if (select count(*) from ws_klaim where status = 'menunggu') >= 1000 then
    return jsonb_build_object('ok', false, 'error', 'antrean_penuh'); end if;

  loop
    v_kode := 'MEJA-';
    for i in 1..3 loop
      v_kode := v_kode || substr(abc, 1 + floor(random() * length(abc))::int, 1);
    end loop;
    exit when not exists (select 1 from ws_klaim k where k.kode = v_kode and k.status = 'menunggu');
    tries := tries + 1;
    if tries > 50 then return jsonb_build_object('ok', false, 'error', 'coba_lagi'); end if;
  end loop;
  token := encode(extensions.gen_random_bytes(24), 'hex');
  insert into ws_klaim (meja, username, kode, token_hash, minuman, avatar)
  values (p_meja, u, v_kode, ws_hash(token), p_minuman, coalesce(p_avatar, '{}'::jsonb))
  returning expires_at into exp;
  return jsonb_build_object('ok', true, 'kode', v_kode, 'token', token, 'meja', p_meja,
                            'username', u, 'expires_at', exp);
end $$;

-- Status klaim milik browser ini (token-token yang dia simpan).
create or replace function ws_status(p_tokens text[]) returns jsonb language plpgsql volatile security definer
set search_path = public, extensions as $$
begin
  perform ws_bersihkan();
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'token_hash', left(k.token_hash, 12), 'meja', k.meja, 'username', k.username, 'kode', k.kode,
      'status', k.status, 'minuman', k.minuman, 'avatar', k.avatar, 'catatan', k.catatan,
      'expires_at', k.expires_at, 'verified_at', k.verified_at) order by k.created_at desc)
    from ws_klaim k
    where k.token_hash in (select ws_hash(t) from unnest(coalesce(p_tokens, '{}')) t)
  ), '[]'::jsonb);
end $$;

-- Ganti minuman / karakter (pemilik token, klaim menunggu atau aktif).
create or replace function ws_ubah(p_token text, p_minuman text, p_avatar jsonb)
returns jsonb language plpgsql volatile security definer
set search_path = public, extensions as $$
declare r ws_klaim;
begin
  select * into r from ws_klaim where token_hash = ws_hash(p_token) and status in ('menunggu','aktif')
  order by created_at desc limit 1;
  if r.id is null then return jsonb_build_object('ok', false, 'error', 'klaim_tidak_ketemu'); end if;
  if p_minuman is not null and not exists (select 1 from jsonb_array_elements(ws_opsi()->'minuman') e where e->>'id' = p_minuman) then
    return jsonb_build_object('ok', false, 'error', 'minuman_tidak_sah'); end if;
  if p_avatar is not null and not ws_avatar_sah(p_avatar) then
    return jsonb_build_object('ok', false, 'error', 'avatar_tidak_sah'); end if;
  update ws_klaim set minuman = coalesce(p_minuman, minuman), avatar = coalesce(p_avatar, avatar), updated_at = now()
  where id = r.id;
  return jsonb_build_object('ok', true);
end $$;

-- Voting yang lagi buka + hitungan + apakah browser ini sudah milih.
create or replace function ws_voting_buka(p_token text default null) returns jsonb language plpgsql stable security definer
set search_path = public, extensions as $$
declare v ws_voting; u text; pilih text;
begin
  select * into v from ws_voting where status = 'buka' and (tutup_at is null or tutup_at > now())
  order by created_at desc limit 1;
  if v.id is null then return jsonb_build_object('ada', false); end if;
  if p_token is not null then
    select username into u from ws_klaim where token_hash = ws_hash(p_token) and status = 'aktif' limit 1;
    if u is not null then select opsi into pilih from ws_suara where voting_id = v.id and username = u; end if;
  end if;
  return jsonb_build_object('ada', true, 'id', v.id, 'judul', v.judul, 'tutup_at', v.tutup_at,
    'opsi', (select jsonb_agg(jsonb_build_object('id', o->>'id', 'label', o->>'label',
               'suara', (select count(*) from ws_suara s where s.voting_id = v.id and s.opsi = o->>'id'))
             ) from jsonb_array_elements(v.opsi) o),
    'total', (select count(*) from ws_suara s where s.voting_id = v.id),
    'bisa_milih', u is not null, 'pilihanku', pilih);
end $$;

-- Satu username aktif = satu suara (bisa ganti pilihan selama voting buka).
create or replace function ws_pilih(p_token text, p_voting int, p_opsi text) returns jsonb language plpgsql volatile security definer
set search_path = public, extensions as $$
declare u text; v ws_voting;
begin
  select username into u from ws_klaim where token_hash = ws_hash(p_token) and status = 'aktif' limit 1;
  if u is null then return jsonb_build_object('ok', false, 'error', 'belum_punya_meja_aktif'); end if;
  select * into v from ws_voting where id = p_voting and status = 'buka' and (tutup_at is null or tutup_at > now());
  if v.id is null then return jsonb_build_object('ok', false, 'error', 'voting_tutup'); end if;
  if not exists (select 1 from jsonb_array_elements(v.opsi) o where o->>'id' = p_opsi) then
    return jsonb_build_object('ok', false, 'error', 'opsi_tidak_sah'); end if;
  insert into ws_suara (voting_id, username, opsi) values (v.id, u, p_opsi)
  on conflict (voting_id, username) do update set opsi = excluded.opsi, created_at = now();
  return jsonb_build_object('ok', true);
end $$;

-- ---------- fungsi admin (service_role saja) ----------

-- Dipanggil routine setelah baca komentar: kode + username yang komen.
create or replace function ws_verifikasi(p_kode text, p_username text) returns jsonb language plpgsql volatile security definer
set search_path = public, extensions as $$
declare r ws_klaim; u text := ws_username_bersih(p_username); k text := upper(trim(p_kode));
begin
  perform ws_bersihkan();
  select * into r from ws_klaim where kode = k and status = 'menunggu' limit 1;
  if r.id is null then return jsonb_build_object('ok', false, 'error', 'kode_tidak_ada_atau_kedaluwarsa', 'kode', k); end if;
  if r.username <> u then
    return jsonb_build_object('ok', false, 'error', 'username_beda', 'kode', k, 'diklaim_untuk', r.username, 'yang_komen', u);
  end if;
  if exists (select 1 from ws_klaim where username = u and status = 'aktif') then
    update ws_klaim set status = 'kalah', catatan = 'username sudah punya meja', updated_at = now() where id = r.id;
    return jsonb_build_object('ok', false, 'error', 'username_sudah_punya_meja', 'kode', k);
  end if;
  if exists (select 1 from ws_klaim where meja = r.meja and status = 'aktif') then
    update ws_klaim set status = 'kalah', catatan = 'meja keduluan orang lain', updated_at = now() where id = r.id;
    return jsonb_build_object('ok', false, 'error', 'meja_keduluan', 'kode', k, 'meja', r.meja);
  end if;
  update ws_klaim set status = 'aktif', verified_at = now(), updated_at = now() where id = r.id;
  update ws_klaim set status = 'kalah', catatan = 'meja keduluan orang lain', updated_at = now()
    where meja = r.meja and status = 'menunggu' and id <> r.id;
  update ws_klaim set status = 'kalah', catatan = 'username sudah dapat meja lain', updated_at = now()
    where username = u and status = 'menunggu' and id <> r.id;
  return jsonb_build_object('ok', true, 'kode', k, 'meja', r.meja, 'username', u);
end $$;

-- Antrean kode yang belum terverifikasi (buat routine / cek manual).
create or replace view ws_antrean with (security_invoker = true) as
  select kode, username, meja, created_at, expires_at from ws_klaim
  where status = 'menunggu' and expires_at > now() order by created_at;
revoke all on ws_antrean from public;

create or replace function ws_lepas_meja(p_meja int, p_alasan text default null) returns jsonb language sql volatile security definer
set search_path = public, extensions as $$
  with x as (update ws_klaim set status = 'dilepas', catatan = coalesce(p_alasan, 'dilepas admin'), updated_at = now()
             where meja = p_meja and status = 'aktif' returning username)
  select jsonb_build_object('ok', true, 'dilepas', (select jsonb_agg(username) from x));
$$;

create or replace function ws_buat_voting(p_judul text, p_opsi text[], p_tutup timestamptz default null, p_buka boolean default false)
returns jsonb language plpgsql volatile security definer
set search_path = public, extensions as $$
declare vid int; j jsonb := '[]'::jsonb; i int;
begin
  for i in 1..coalesce(array_length(p_opsi, 1), 0) loop
    j := j || jsonb_build_array(jsonb_build_object('id', chr(96 + i), 'label', p_opsi[i]));
  end loop;
  if p_buka then update ws_voting set status = 'tutup' where status = 'buka'; end if;
  insert into ws_voting (judul, opsi, status, tutup_at) values (p_judul, j, case when p_buka then 'buka' else 'draf' end, p_tutup)
  returning id into vid;
  return jsonb_build_object('ok', true, 'id', vid);
end $$;

create or replace function ws_atur_voting(p_id int, p_status text) returns jsonb language plpgsql volatile security definer
set search_path = public, extensions as $$
begin
  if p_status = 'buka' then update ws_voting set status = 'tutup' where status = 'buka' and id <> p_id; end if;
  update ws_voting set status = p_status where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- hak akses fungsi ----------
-- hanya fungsi ws_*; fungsi lain di project ini tidak disentuh
do $$
declare f text;
begin
  foreach f in array array['ws_verifikasi(text,text)','ws_lepas_meja(int,text)','ws_buat_voting(text,text[],timestamptz,boolean)',
                           'ws_atur_voting(int,text)','ws_bersihkan()','ws_hash(text)','ws_avatar_sah(jsonb)'] loop
    execute format('revoke execute on function %s from public', f);
  end loop;
  if exists (select 1 from pg_roles where rolname = 'anon') then
    foreach f in array array['ws_verifikasi(text,text)','ws_lepas_meja(int,text)','ws_buat_voting(text,text[],timestamptz,boolean)',
                             'ws_atur_voting(int,text)','ws_bersihkan()','ws_hash(text)','ws_avatar_sah(jsonb)'] loop
      execute format('revoke execute on function %s from anon, authenticated, public', f);
    end loop;
    foreach f in array array['ws_peta()','ws_klaim(int,text,text,jsonb)','ws_status(text[])','ws_ubah(text,text,jsonb)',
                             'ws_voting_buka(text)','ws_pilih(text,int,text)'] loop
      execute format('grant execute on function %s to anon, authenticated', f);
    end loop;
    execute 'revoke all on ws_antrean from anon, authenticated';
  end if;
end $$;

-- search_path tetap untuk fungsi pembantu (saran linter Supabase)
alter function ws_opsi() set search_path = public, extensions;
alter function ws_username_bersih(text) set search_path = public, extensions;
alter function ws_username_sah(text) set search_path = public, extensions;
alter function ws_avatar_sah(jsonb) set search_path = public, extensions;
