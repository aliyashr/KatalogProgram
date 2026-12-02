-- Status pendaftaran bisa dipaksa admin. NULL = otomatis dari tanggal (perilaku lama).
-- Nilai: 'open' (Dibuka), 'soon' (Akan Dibuka), 'closed' (Ditutup).
alter table public.programs
  add column if not exists status_override text
  constraint programs_status_override_check
    check (status_override in ('open', 'soon', 'closed'));

comment on column public.programs.status_override is
  'Status yang dipaksa admin (open/soon/closed). NULL = dihitung dari open_date/close_date/is_always_open.';
