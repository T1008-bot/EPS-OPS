-- REVIEW ONLY: preserve existing recipient roles but intersect with approved
-- accounting identities. Existing automated service-role flow unchanged.
begin;
create function public.eps_finance_recipients371() returns uuid[] language sql stable security definer set search_path='' as $$
 select coalesce(array_agg(p.id order by p.id),'{}'::uuid[]) from public.profiles p
 join eps_access371.principals g on g.user_id=p.id and g.capability='accounting'
 where p.actif and not coalesce(p.sans_acces_app,false) and not coalesce(p.must_change,false)
 and p.role in ('responsable_ops','direction','coordinateur_ops')
$$;
revoke all on function public.eps_finance_recipients371() from public,anon,authenticated;
grant execute on function public.eps_finance_recipients371() to service_role;
create policy access371_financial_notice on public.notifications as restrictive for select to authenticated using(coalesce(ref,'') not like 'rf:%' or eps_access371.accounting());
rollback; -- hard guard
