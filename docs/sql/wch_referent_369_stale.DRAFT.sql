-- REVIEW ONLY. Exact live publication audit. No change to existing policies or
-- ordinary permissions. Blocks an authenticated stale PMR/pending JWT at RLS.
begin;
do $$declare names text[]:=array['alertes','alertes_suivi','allocation_vol','messages','notifications','rapports_staff','renforts','statuts_jour','vols']; n text;
begin
 if (select coalesce(array_agg(tablename::text order by tablename),'{}') from pg_publication_tables where pubname='supabase_realtime' and schemaname='public') is distinct from names
 or exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname<>'public') then raise exception 'PMR publication changed: re-audit';end if;
 foreach n in array names loop
  if not exists(select 1 from pg_class c join pg_namespace ns on ns.oid=c.relnamespace where ns.nspname='public' and c.relname=n and c.relrowsecurity) then raise exception 'PMR publication RLS changed';end if;
  execute format('create policy pmr372_legacy_stale on public.%I as restrictive for all to authenticated using ((select pmr_gateway.pmr369_legacy_safe())) with check ((select pmr_gateway.pmr369_legacy_safe()))',n);
 end loop;
 if not exists(select 1 from pg_class c join pg_namespace ns on ns.oid=c.relnamespace where ns.nspname='storage' and c.relname='objects' and c.relrowsecurity) then raise exception 'PMR storage RLS changed';end if;
end $$;
create policy pmr372_legacy_stale on storage.objects as restrictive for all to authenticated using ((select pmr_gateway.pmr369_legacy_safe())) with check ((select pmr_gateway.pmr369_legacy_safe()));
rollback; -- hard guard
