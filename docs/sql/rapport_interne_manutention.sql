begin;
create table public.rapport_interne_manutention (
  tache_id bigint primary key references public.taches(id),
  contenu jsonb not null check (jsonb_typeof(contenu) = 'object'),
  valide_par uuid not null,
  valide_le timestamptz not null default now()
);
alter table public.rapport_interne_manutention enable row level security;
revoke all on public.rapport_interne_manutention from anon, authenticated;

create function public.rapport_manutention(p_jour date, p_contenu jsonb default null, p_jotform_attendu text default null)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  t taches%rowtype;
  f rapport_interne_manutention%rowtype;
  j rapports_staff%rowtype;
  a jsonb;
begin
  if not exists (
    select from profiles where id = auth.uid() and actif
      and role in ('direction','responsable_ops','coordinateur_ops','superviseur_principal','superviseur_bagages')
      and (role not in ('superviseur_principal','superviseur_bagages') or coalesce(site,'') in ('','aino'))
  ) then raise exception 'Rapport inaccessible'; end if;
  select * into t from taches where jour = p_jour and modele = 'rapport_shift' and statut <> 'annule'
    order by id desc limit 1 for update;
  if not found then return null; end if;
  select * into f from rapport_interne_manutention where tache_id = t.id;
  select rs.* into j from rapports_staff rs
    where rs.categorie = 'shift_ops'
      and exists (select from jsonb_each(case when jsonb_typeof(rs.brut->'answers') = 'object' then rs.brut->'answers' else '{}'::jsonb end) a
        where a.value->>'name' = 'de' and left(a.value->'answer'->>'datetime',10) = p_jour::text)
    order by jf_utc(rs.brut) desc nulls last, rs.recu_le desc, rs.submission_id desc limit 1;

  if p_contenu is not null and f.tache_id is null then
    if j.submission_id is distinct from p_jotform_attendu then
      raise exception 'La soumission Jotform a changé. Rouvrez le rapport avant de valider.';
    end if;
    if now() < (((p_jour + 1) + time '08:00') at time zone 'UTC') then
      raise exception 'Validation disponible à la relève de 08 h';
    end if;
    insert into rapport_interne_manutention(tache_id, contenu, valide_par)
      values(t.id, p_contenu, auth.uid()) returning * into f;
    if t.statut <> 'fait' then
      perform tache_cloturer(t.id, 'Rapport interne Manutention validé');
    end if;
  end if;
  select coalesce(jsonb_object_agg(v->>'name', v->'answer'), '{}'::jsonb) into a
    from jsonb_each(coalesce(j.brut->'answers','{}'::jsonb)) as e(k,v)
    where v->>'name' is not null;
  return jsonb_build_object('interne', f.contenu, 'valide_le', f.valide_le, 'jotform_le', coalesce(j.envoye_le,j.recu_le), 'soumission', j.submission_id, 'jotform', case when j.submission_id is not null then a end);
end;
$$;
revoke all on function public.rapport_manutention(date,jsonb,text) from public, anon;
grant execute on function public.rapport_manutention(date,jsonb,text) to authenticated;
create function public.rattacher_jotform_manutention() returns trigger
language plpgsql security definer set search_path = public
as $$
declare debut text;
begin
  if new.categorie is distinct from 'shift_ops' or jsonb_typeof(new.brut->'answers') is distinct from 'object' then
    return new;
  end if;
  select left(value->'answer'->>'datetime',10) into debut
    from jsonb_each(new.brut->'answers') where value->>'name' = 'de';
  update taches t set rapport_sub = new.submission_id, statut = 'fait',
    fait_le = coalesce(t.fait_le, now()),
    maj_nom = case when t.statut = 'fait' then t.maj_nom else 'Auto (Jotform)' end,
    maj_le = now()
  where t.modele = 'rapport_shift' and t.jour::text = debut and t.statut <> 'annule'
    and t.rapport_sub is distinct from new.submission_id
    and not exists (select from rapports_staff precedent where precedent.submission_id = t.rapport_sub
      and jf_utc(precedent.brut) > jf_utc(new.brut));
  return new;
end;
$$;
revoke all on function public.rattacher_jotform_manutention() from public, anon, authenticated;
create trigger rattacher_jotform_manutention
after insert or update of brut, categorie on public.rapports_staff
for each row execute function public.rattacher_jotform_manutention();
create function public.rapports_manutention_valides(p_depuis date)
returns table(jour date, valide_le timestamptz)
language plpgsql stable security definer set search_path = public
as $
begin
  if not exists (
    select from profiles where id = auth.uid() and actif
      and role in ('direction','responsable_ops','coordinateur_ops','superviseur_principal','superviseur_bagages')
      and (role not in ('superviseur_principal','superviseur_bagages') or coalesce(site,'') in ('','aino'))
  ) then raise exception 'Rapport inaccessible'; end if;
  return query select t.jour, r.valide_le
    from rapport_interne_manutention r join taches t on t.id = r.tache_id
    where t.modele = 'rapport_shift' and t.statut <> 'annule' and t.jour >= p_depuis
    order by t.jour desc, r.valide_le desc;
end;
$;
revoke all on function public.rapports_manutention_valides(date) from public, anon;
grant execute on function public.rapports_manutention_valides(date) to authenticated;
commit;
