-- Struktur organisasi yang dapat dikelola administrator (nama pejabat per bidang).
-- Aditif: halaman publik tetap memakai daftar statis sebagai fallback bila tabel kosong.

create table if not exists public.org_positions (
  id uuid primary key default gen_random_uuid(),
  unit text not null,
  officer_name text,
  period_label text,
  order_idx int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.org_positions enable row level security;

drop policy if exists "public read active org_positions" on public.org_positions;
create policy "public read active org_positions" on public.org_positions
  for select using (active = true);

drop policy if exists "administrator manage org_positions" on public.org_positions;
create policy "administrator manage org_positions" on public.org_positions
  for all using (public.auth_role() = 'administrator') with check (public.auth_role() = 'administrator');

-- Benih awal = label bidang yang sudah tampil di halaman publik (tanpa nama pejabat karangan).
insert into public.org_positions (unit, order_idx)
select v.unit, v.order_idx
from (values
  ('Waka Kurikulum', 1),
  ('Waka Kesiswaan', 2),
  ('Waka Sarana dan Prasarana', 3),
  ('Tata Usaha', 4),
  ('Bidang Keagamaan', 5),
  ('Bidang Kokurikuler', 6),
  ('Bidang Olahraga', 7),
  ('UKS', 8)
) as v(unit, order_idx)
where not exists (select 1 from public.org_positions);
