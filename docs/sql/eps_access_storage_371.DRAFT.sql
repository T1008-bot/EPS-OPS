-- REVIEW ONLY. Preserve unrelated buckets and existing grants.
begin;
create policy access371_archives_finance on public.archives_docs as restrictive for all to authenticated using(classeur<>'paie' or eps_access371.accounting()) with check(classeur<>'paie' or eps_access371.accounting());
-- Operational procurement and dotation proofs remain on commandes-pj. Only
-- explicitly financial path classes are restricted; unknown historical paths
-- need read-only classification before release.
create function eps_access371.storage_scope(p_bucket text,p_name text) returns boolean language sql stable security definer set search_path='' as $$
 select case
 when p_bucket='wch-cartes' then eps_access371.pmr_read()
 when p_bucket='archives' and split_part(p_name,'/',1)='paie' then eps_access371.accounting()
 when p_bucket='commandes-pj' and split_part(p_name,'/',1) in ('carburant','depenses','factures','paie','compta') then eps_access371.accounting()
 else true end
$$;
revoke all on function eps_access371.storage_scope(text,text) from public,anon;
grant execute on function eps_access371.storage_scope(text,text) to authenticated;
create policy access371_storage on storage.objects as restrictive for all to authenticated
 using(eps_access371.storage_scope(bucket_id,name))
 with check(eps_access371.storage_scope(bucket_id,name));
rollback; -- hard guard
