-- Bons fournisseur signés. Les commandes, leur preuve finale et la comptabilité
-- restent dans leurs circuits existants. Le stock passe par mouvement_saisir.
create schema if not exists eps_supply366;
revoke all on schema eps_supply366 from public, anon, authenticated;
grant usage on schema eps_supply366 to authenticated;

create table if not exists eps_supply366.bons(
  id uuid primary key,
  magasin_id integer not null check(magasin_id in (1,3)),
  fournisseur text not null,
  reference text not null,
  fournisseur_cle text not null,
  reference_cle text not null,
  commande_id bigint,
  par uuid not null,
  nom text not null,
  signe_le timestamptz not null default now(),
  signature text not null,
  observation text,
  lignes jsonb not null,
  unique(fournisseur_cle,reference_cle)
);
alter table eps_supply366.bons enable row level security;
revoke all on table eps_supply366.bons from public,anon,authenticated;
create index if not exists supply366_commande on eps_supply366.bons(commande_id) where commande_id is not null;
create index if not exists supply366_magasin on eps_supply366.bons(magasin_id,signe_le desc);

create or replace function eps_supply366.cle(s text) returns text language sql immutable strict
set search_path='' as $$select regexp_replace(lower(btrim(s)), '[^[:alnum:]]', '', 'g')$$;

create or replace function eps_supply366.autorise(m int) returns boolean
language sql stable set search_path='' as $$
  select coalesce(auth.uid() is not null and public.magasin_visible(m)
    and exists(select 1 from public.profiles p where p.id=auth.uid() and p.actif is true
      and not p.sans_acces_app)
    and exists(select 1 from public.magasins g where g.id=m and g.actif is not false and g.central=(m=3))
    and case m when 3 then public.mon_role() in ('direction','responsable_ops','approvisionnement','responsable_comptabilite')
      when 1 then public.mon_role() in ('direction','responsable_ops','approvisionnement','coordinateur_ops',
           'superviseur_principal','superviseur_nettoyage','chef_nettoyage')
      else false end, false)
$$;

-- Les seuls champs renvoyés sont les soldes de commande et les bons du magasin autorisé.
create or replace function eps_supply366.etat(m int) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare soldes jsonb; bons jsonb;
begin
 if auth.uid() is null or not eps_supply366.autorise(m) then raise exception 'Accès magasin refusé'; end if;
 if m=3 then
   select coalesce(jsonb_object_agg(t.l,jsonb_build_object('q',t.q,'a',t.a)),'{}') into soldes from (
    select k->>'l' as l,min((k->>'a')::int) as a,sum((k->>'q')::numeric) as q
    from eps_supply366.bons b join public.commandes c on c.id=b.commande_id
    cross join lateral jsonb_array_elements(b.lignes) k
    where b.magasin_id=m and c.magasin_id=m and public.cmd_voit(c) and c.statut in ('approuvee','commandee')
    group by k->>'l'
   ) t;
 end if;
 select coalesce(jsonb_agg(t order by t.signe_le desc),'[]') into bons from
  (select b.reference,b.fournisseur,b.nom,b.signe_le,b.commande_id,b.lignes,b.observation
     from eps_supply366.bons b where b.magasin_id=m order by b.signe_le desc limit 25)t;
 return jsonb_build_object('soldes',coalesce(soldes,'{}'),'bons',bons);
end$$;

create or replace function eps_supply366.credit(p jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 m integer:=(p->>'magasin')::int; uid uuid:=auth.uid(); who text;
 fournisseur text:=btrim(p->>'fournisseur'); ref_bon text:=btrim(p->>'reference');
 f text:=eps_supply366.cle(fournisseur); r text:=eps_supply366.cle(ref_bon);
 cid bigint:=(p->>'commande')::bigint; token uuid:=(p->>'id')::uuid;
 sig text:=p->>'signature'; obs text:=nullif(btrim(p->>'observation'),'');
 lignes jsonb:='[]'; x jsonb; a int; q numeric; u text;
 lid bigint; c public.commandes; l public.commande_lignes; deja numeric; prior eps_supply366.bons;
 n int; lib text;
begin
 if uid is null or not eps_supply366.autorise(m) then raise exception 'Accès magasin refusé'; end if;
 if token is null or coalesce(length(f),0)<1 or coalesce(length(r),0)<1 or length(fournisseur)>120 or length(ref_bon)>80
    or length(obs)>600 or f in ('magasincentralville','magasinville','ville','magasincentral','reserveexterieure','magasinexterieur')
    then raise exception 'Renseignez le fournisseur externe et la référence du bon'; end if;
 if coalesce(length(sig),0) not between 120 and 600000 or sig !~ '^data:image/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+=*$'
    then raise exception 'Signature requise'; end if;
 if jsonb_typeof(p->'lignes') is distinct from 'array' or jsonb_array_length(p->'lignes') not between 1 and 150
    then raise exception 'Vérifiez les lignes de la réception'; end if;
 perform pg_advisory_xact_lock(366,1);
 select * into prior from eps_supply366.bons b where b.id=token;
 if found then
   if prior.par=uid and prior.magasin_id=m and prior.fournisseur=fournisseur and prior.reference=ref_bon
      and prior.commande_id is not distinct from cid and prior.observation is not distinct from obs
      and prior.signature=sig and prior.lignes=p->'lignes'
   then return jsonb_build_object('id',token,'deja',true,'nombre',jsonb_array_length(prior.lignes));end if;
   raise exception 'Opération déjà traitée. Consultez le journal.';
 end if;
 if exists(select 1 from public.dotations d where eps_supply366.cle(d.numero)=r)
    then raise exception 'Bon Ville existant. Utilisez Réceptionner pour éviter une double entrée.'; end if;
 if exists(select 1 from eps_supply366.bons b where b.reference_cle=r and b.fournisseur_cle=f)
    or exists(select 1 from public.mouvements_stock s where s.type='entree' and s.ref is not null and
            eps_supply366.cle(s.ref)=r and (eps_supply366.cle(s.tiers)=f or (s.magasin_id=m and coalesce(btrim(s.tiers),'')='')))
    then raise exception 'Bon déjà enregistré. Consultez le journal.'; end if;
 if cid is not null then
    select * into c from public.commandes where id=cid for update;
    if not found or m<>3 or c.magasin_id is distinct from m or c.statut not in ('approuvee','commandee')
       or not coalesce(public.cmd_voit(c),false) or c.statut is null or c.compta_statut='refuse' or c.recue_le is not null
       then raise exception 'Cette commande ne peut plus être réceptionnée ici'; end if;
 end if;
 select nom into who from public.profiles where id=uid;
 for x in select * from jsonb_array_elements(p->'lignes') loop
   a:=(x->>'a')::int; q:=(x->>'q')::numeric; lid:=(x->>'l')::bigint;
   if a is null or q is null or q<=0 or q>999999999 or q<>round(q,3)
     then raise exception 'Quantité invalide'; end if;
   if (cid is null)<>(lid is null) or exists(select 1 from jsonb_array_elements(lignes) k
       where case when cid is null then (k->>'a')::int=a else (k->>'l')::bigint=lid end)
      then raise exception 'Article en double ou ligne de commande incohérente'; end if;
   perform 1 from public.magasin_seuils where magasin_id=m and article_id=a for share;
   select coalesce(nullif(btrim(s.unite),''),btrim(t.unite)) into u
     from public.articles t left join public.magasin_seuils s on s.article_id=t.id and s.magasin_id=m
     where t.id=a and t.actif is true for share of t;
   if not found or nullif(u,'') is null or x->>'u' is distinct from u
     then raise exception 'Article ou unité modifié. Rouvrez le bon.'; end if;
   if cid is not null then
     select * into l from public.commande_lignes where id=lid and commande_id=cid for update;
     if not found or (l.article_id is not null and l.article_id<>a) or l.livre_le is not null or l.quantite is null
        or lower(btrim(l.unite)) is distinct from lower(u)
        then raise exception 'Ligne de commande indisponible ou unité incompatible'; end if;
     if l.article_id is null and exists(select 1 from eps_supply366.bons b
       cross join lateral jsonb_array_elements(b.lignes) k where b.commande_id=cid and (k->>'l')::bigint=lid and (k->>'a')::int<>a)
       then raise exception 'Autre article déjà associé à cette ligne. Vérifiez le journal.'; end if;
     select coalesce(sum((k->>'q')::numeric),0) into deja
      from eps_supply366.bons b cross join lateral jsonb_array_elements(b.lignes) k
      where b.commande_id=cid and (k->>'l')::bigint=lid;
     if deja+q=l.quantite and c.statut='commandee' then perform public.da_ligne_livree(lid); end if;
     if deja+q>l.quantite then raise exception 'Quantité supérieure au solde fournisseur. Rouvrez la commande.'; end if;
   end if;
   lignes:=lignes||jsonb_build_array(jsonb_build_object('a',a,'u',u,'q',q,'l',lid));
 end loop;
 lib:=concat_ws(' · ',case when cid is not null then coalesce(c.ref,'Commande #'||cid) end,obs);
 n:=public.mouvement_saisir(jsonb_build_object('magasin_id',m,'sens','entree','tiers',fournisseur,
    'jour',(now() at time zone 'UTC')::date,'nature',case when m=3 then 'Réception fournisseur (achat)' else 'Alimentation (achat local)' end,
    'ref',ref_bon,'note',lib,'lignes',lignes));
 if n is distinct from jsonb_array_length(lignes) then raise exception 'Réception non intégrale. Aucune entrée enregistrée.';end if;
 insert into eps_supply366.bons(id,magasin_id,fournisseur,reference,fournisseur_cle,reference_cle,commande_id,par,nom,signature,observation,lignes)
 values(token,m,fournisseur,ref_bon,f,r,cid,uid,who,sig,obs,lignes);
 return jsonb_build_object('id',token,'deja',false,'nombre',n);
end$$;

revoke all on all functions in schema eps_supply366 from public,anon,authenticated;
grant execute on function eps_supply366.etat(integer),eps_supply366.credit(jsonb) to authenticated;
create or replace function public.supply366_etat(p_magasin int) returns jsonb
language sql stable security invoker set search_path='' as $$ select eps_supply366.etat(p_magasin) $$;
create or replace function public.supply366_credit(p jsonb) returns jsonb
language sql security invoker set search_path='' as $$select eps_supply366.credit(p)$$;
revoke all on function public.supply366_etat(integer),public.supply366_credit(jsonb) from public,anon;
grant execute on function public.supply366_etat(integer),public.supply366_credit(jsonb) to authenticated;
