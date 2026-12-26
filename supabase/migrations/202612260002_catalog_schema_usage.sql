-- Some deployments revoke default schema USAGE. Table grants and RLS still apply.
grant usage on schema public to service_role, authenticated;
