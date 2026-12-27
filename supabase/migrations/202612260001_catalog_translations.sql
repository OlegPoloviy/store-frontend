create table public.catalog_translations (
  kind text not null check (kind in ('product','category')),
  item_id uuid not null,
  locale text not null check (locale in ('de','fr','pl','it')),
  source_hash text not null,
  fields jsonb not null check (jsonb_typeof(fields) = 'object'),
  primary key (item_id, kind, locale)
);
alter table public.catalog_translations enable row level security;
revoke all on public.catalog_translations from anon, authenticated;
grant select, insert, update on public.catalog_translations to authenticated;
create policy "Catalog editors" on public.catalog_translations for all to authenticated
  using ((select auth.jwt()->>'user_role') = 'ADMIN')
  with check ((select auth.jwt()->>'user_role') = 'ADMIN');
grant select on public.catalog_translations to service_role;
