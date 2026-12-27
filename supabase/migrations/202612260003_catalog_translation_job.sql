-- A single checkpoint and lease prevent overlapping catalog runs.
create table public.catalog_translation_job (
  id boolean primary key default true check (id),
  revision uuid not null default gen_random_uuid(),
  lease_until timestamptz,
  state jsonb not null default '{"status":"idle"}'::jsonb
);
alter table public.catalog_translation_job enable row level security;
revoke all on public.catalog_translation_job from public, anon, authenticated, service_role;
grant select, update on public.catalog_translation_job to service_role;
insert into public.catalog_translation_job (id) values (true);

-- The worker has no browser cookies. Only the server can claim jobs.
grant insert, update on public.catalog_translations to service_role;
