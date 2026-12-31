-- Apply only with approved release. Seed assigned records separately in the database.
-- No payroll values, user IDs, employee IDs or private source details are committed.
begin;
create table if not exists eps_paie342.informations343 (
  id integer generated always as identity primary key,
  mois date not null check (mois=date_trunc('month',mois::timestamp)::date),
  assignee uuid not null,
  kind text not null check (kind in ('source','supplier','salary')),
  label text not null check (length(label) between 1 and 180),
  target text,
  confirmation_ref text,
  confirmation_le timestamptz,
  confirmation_par uuid,
  confirmation_revision integer,
  check ((kind='source' and target is null) or (kind<>'source' and target is not null)),
  check ((confirmation_le is null and confirmation_ref is null and confirmation_par is null and confirmation_revision is null)
      or (kind='source' and confirmation_le is not null and confirmation_ref is not null and confirmation_par is not null and confirmation_revision is not null)),
  unique (mois,assignee,kind)
);
alter table eps_paie342.informations343 enable row level security;
revoke all on eps_paie342.informations343 from public,anon,authenticated;

create or replace function public.paie_infos_manquantes343(p_mois date)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare u uuid := auth.uid(); result jsonb;
begin
  if u is null or not exists (select 1 from public.profiles p where p.id=u and p.actif and p.role='responsable_comptabilite') then
    raise exception 'Accès refusé' using errcode='42501';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
      'id',i.id,'kind',i.kind,'label',i.label,
      'target',case when i.kind='salary' then i.target else null end,
      'done',case i.kind
       when 'source' then i.confirmation_le is not null
       when 'supplier' then exists(select 1 from eps_paie342.modeles m where m.code=i.target and m.fournisseur_id is not null)
       when 'salary' then exists(select 1 from public.paie_ajustements a
         where a.cle=i.target and a.periode=(i.mois-interval '1 month')::date+25
           and a.salaire_base>0 and a.maj_par=u)
       else false end
    ) order by case i.kind when 'source' then 1 when 'supplier' then 2 else 3 end),'[]'::jsonb)
  into result
  from eps_paie342.informations343 i where i.assignee=u and i.mois=p_mois;
  return result;
end $$;
revoke all on function public.paie_infos_manquantes343(date) from public,anon,authenticated;
grant execute on function public.paie_infos_manquantes343(date) to authenticated;

create or replace function public.paie_infos_confirmer_source343(p_id integer,p_reference text)
returns void language plpgsql security definer set search_path=''
as $$
declare u uuid := auth.uid(); m date; rev integer;
begin
  if u is null or not exists (select 1 from public.profiles p where p.id=u and p.actif and p.role='responsable_comptabilite') then
    raise exception 'Accès refusé' using errcode='42501';
  end if;
  if p_reference is null or length(btrim(p_reference)) not between 1 and 180 then raise exception 'Référence obligatoire'; end if;
  select i.mois into m from eps_paie342.informations343 i
  where i.id=p_id and i.assignee=u and i.kind='source' and i.confirmation_le is null for update;
  if not found then raise exception 'Information indisponible'; end if;
  select x.revision into rev from eps_paie342.mois x where x.mois=m;
  if rev is null or rev<1 then raise exception 'Enregistrez les dépenses de la période avant de confirmer'; end if;
  -- A source confirmation is an explicit accountant attestation, not an automatic file import.
  update eps_paie342.informations343 set confirmation_ref=btrim(p_reference),confirmation_le=now(),
    confirmation_par=u,confirmation_revision=rev where id=p_id and assignee=u and kind='source';
end $$;
revoke all on function public.paie_infos_confirmer_source343(integer,text) from public,anon,authenticated;
grant execute on function public.paie_infos_confirmer_source343(integer,text) to authenticated;
commit;
