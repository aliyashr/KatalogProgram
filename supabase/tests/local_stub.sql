-- =============================================================================
-- local_stub.sql — Stub minimal lingkungan Supabase untuk menguji migrasi di
-- PostgreSQL biasa (tanpa Docker/Supabase CLI). JANGAN dijalankan di Supabase.
--
-- Menyediakan: role anon/authenticated/service_role, auth.users, auth.uid(),
-- storage.buckets, storage.objects (RLS aktif).
-- Lihat docs/supabase-setup.md bagian "Menguji SQL secara lokal".
-- =============================================================================

create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
grant usage on schema public to anon, authenticated, service_role;

create schema auth;
grant usage on schema auth to anon, authenticated;
create table auth.users (
  id    uuid primary key default gen_random_uuid(),
  email text
);
create function auth.uid() returns uuid
language sql stable as $$
  select nullif(
    coalesce(
      current_setting('request.jwt.claim.sub', true),
      (current_setting('request.jwt.claims', true)::jsonb ->> 'sub')
    ), ''
  )::uuid
$$;
grant execute on function auth.uid() to anon, authenticated;

create schema storage;
grant usage on schema storage to anon, authenticated;
create table storage.buckets (
  id     text primary key,
  name   text not null,
  public boolean default false
);
create table storage.objects (
  id        uuid primary key default gen_random_uuid(),
  bucket_id text references storage.buckets (id),
  name      text,
  owner     uuid
);
alter table storage.objects enable row level security;
grant select, insert, update, delete on storage.objects to anon, authenticated;
