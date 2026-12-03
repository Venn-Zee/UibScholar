-- Tambah kolom bulan terbit dan biaya publikasi (IDR / USD) di tabel journals.
alter table public.journals
  add column if not exists publish_months text[] default '{}',
  add column if not exists fee_amount numeric default 0,
  add column if not exists fee_currency text default 'IDR';

update public.journals set publish_months = '{"Juni","Desember"}', fee_amount = 350000, fee_currency = 'IDR' where id = 'j1';
update public.journals set publish_months = '{"Maret","Juli","November"}', fee_amount = 500000, fee_currency = 'IDR' where id = 'j2';
update public.journals set publish_months = '{"April","Oktober"}', fee_amount = 400000, fee_currency = 'IDR' where id = 'j3';
update public.journals set publish_months = '{"Mei","November"}', fee_amount = 0, fee_currency = 'IDR' where id = 'j4';
update public.journals set publish_months = '{"Februari","Agustus"}', fee_amount = 300000, fee_currency = 'IDR' where id = 'j5';
update public.journals set publish_months = '{"Januari","Juli"}', fee_amount = 250000, fee_currency = 'IDR' where id = 'j6';
update public.journals set publish_months = '{"Maret","Juni","September","Desember"}', fee_amount = 750000, fee_currency = 'IDR' where id = 'j7';
update public.journals set publish_months = '{"Maret","Juni","September","Desember"}', fee_amount = 1000000, fee_currency = 'IDR' where id = 'j8';
update public.journals set publish_months = '{"Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"}', fee_amount = 1800, fee_currency = 'USD' where id = 'j9';
update public.journals set publish_months = '{"Januari","Maret","Mei","Juli","September","November"}', fee_amount = 950, fee_currency = 'USD' where id = 'j10';
update public.journals set publish_months = '{"Februari","Mei","Agustus","November"}', fee_amount = 450, fee_currency = 'USD' where id = 'j11';
update public.journals set publish_months = '{"April","Oktober"}', fee_amount = 250, fee_currency = 'USD' where id = 'j12';
