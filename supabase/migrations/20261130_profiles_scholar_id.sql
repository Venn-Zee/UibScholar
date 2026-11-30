-- Tambah kolom ID Google Scholar di tabel profiles.
alter table public.profiles
  add column if not exists scholar_id text;
