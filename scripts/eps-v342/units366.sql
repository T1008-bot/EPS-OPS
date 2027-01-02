-- AINO · Réserve extérieure (1) vers intérieur côté piste (2).
-- Aucun coefficient initial, aucune réécriture des mouvements antérieurs.
-- Appliquer en une migration atomique. Les formules n'utilisent jamais les
-- déductions de texte libre ou les choix d'unité globaux du catalogue.
create schema eps_units366;
revoke all on schema eps_units366 from public,anon,authenticated;
create table eps_units366.formats(
  revision bigint generated always as identity primary key,
  article_id integer not null references public.articles(id),
  unite_sortie text not null, unite_entree text not null, conditionnements jsonb not null,
  facteur integer not null check(facteur between 1 and 9999),
  confirme_par uuid not null, confirme_le timestamptz not null default now()
);
create index formats_article366 on eps_units366.formats(article_id,revision desc);
create table eps_units366.transferts(
  id uuid primary key, auteur uuid not null, donnees jsonb not null, cree_le timestamptz not null default now()
);
create unique index transferts_reference366 on eps_units366.transferts(lower(btrim(donnees->>'ref')));
alter table eps_units366.formats enable row level security;
alter table eps_units366.transferts enable row level security;
revoke all on all tables in schema eps_units366 from public,anon,authenticated;

create function eps_units366.habilitation() returns boolean language plpgsql stable
set search_path = '' as $$
declare r text := public.mon_role();
begin
 if auth.uid() is null or r is null or r not in ('direction','responsable_ops','coordinateur_ops','approvisionnement','superviseur_principal','superviseur_nettoyage','superviseur_bagages','chef_nettoyage','chef_bagages')
   or not exists(select from public.profiles where id=auth.uid() and actif and not sans_acces_app)
   or public.magasin_visible(1) is not true or public.magasin_visible(2) is not true
   or (select count(*) from public.magasins where id in (1,2) and actif and not central) <> 2
 then raise exception 'Transfert réservé aux comptes habilités dans les deux magasins de l’aéroport.';end if;
 return r in ('direction','responsable_ops','approvisionnement','superviseur_principal','superviseur_nettoyage','superviseur_bagages');
end $$;

create function eps_units366.catalogue() returns table(
  a integer,nom text,u text,v text,conditionnements jsonb,identique boolean,f integer,rev bigint,fraction boolean
) language sql stable set search_path = '' as $$
 with produits as (
   select ar.id::integer a,ar.nom::text nom,
    coalesce(nullif(btrim(r.unite),''),btrim(ar.unite),'') u,
    coalesce(nullif(btrim(p.unite),''),btrim(ar.unite),'') v,
    jsonb_build_array(ar.conditionnement,r.conditionnement,p.conditionnement) cond
   from public.articles ar
   left join public.magasin_seuils r on r.magasin_id=1 and r.article_id=ar.id
   left join public.magasin_seuils p on p.magasin_id=2 and p.article_id=ar.id
   where ar.actif
 )
 select x.a,x.nom,x.u,x.v,x.cond,lower(x.u)=lower(x.v) and x.u<>'',
    case when x.u='' or x.v='' then null when lower(x.u)=lower(x.v) then 1
      when t.unite_sortie=x.u and t.unite_entree=x.v and t.conditionnements=x.cond then t.facteur end,
    coalesce(t.revision,0),
    lower(x.u)=lower(x.v) and lower(x.u) in ('litre','litres','l','ml','cl','kg','g','gramme','kilogramme','m','mètre')
 from produits x left join lateral (
   select * from eps_units366.formats ff where ff.article_id=x.a order by revision desc limit 1
 ) t on true
$$;

-- La fonction publique n'a aucun droit spécial. Le schéma privé n'est pas exposé
-- par PostgREST et seul le point d'accès contrôlé est accordé à authenticated.
create function eps_units366.interface(p jsonb) returns jsonb language plpgsql security definer
set search_path = '' as $$
declare cfg boolean:=eps_units366.habilitation(); c record; f integer; v bigint;
begin
 if p->>'action'='format' then
   if not cfg or p->'confirme' is distinct from 'true'::jsonb then raise exception 'Confirmation par un responsable habilité requise.';end if;
   if coalesce(p->>'f','') !~ '^[1-9][0-9]{0,3}$' then raise exception 'Équivalence entière de 1 à 9999 requise.';end if;
   f:=(p->>'f')::integer;
   perform pg_advisory_xact_lock(366,1);
   select * into c from eps_units366.catalogue() where a=(p->>'a')::integer;
   if not found or c.identique or c.u='' or c.v='' then raise exception 'Article ou unités non configurables.';end if;
   if c.rev is distinct from (p->>'rev')::bigint or c.u is distinct from p->>'u' or c.v is distinct from p->>'v'
     or c.conditionnements is distinct from p->'conditionnements' then raise exception 'Unités ou format modifiés. Rouvrez le transfert.';end if;
   insert into eps_units366.formats(article_id,unite_sortie,unite_entree,conditionnements,facteur,confirme_par)
   values(c.a,c.u,c.v,c.conditionnements,f,auth.uid()) returning revision into v;
   return jsonb_build_object('f',f,'rev',v);
 end if;
 if p->>'action' is distinct from 'lire' then raise exception 'Action inconnue.';end if;
 return jsonb_build_object('config',cfg,'articles',coalesce((
   select jsonb_agg(to_jsonb(product)||jsonb_build_object('reserve',coalesce(r.stock,0),'piste',coalesce(pst.stock,0)) order by product.nom)
   from eps_units366.catalogue() product
   left join public.stock_actuel r on r.article_id=product.a and r.magasin_id=1
   left join public.stock_actuel pst on pst.article_id=product.a and pst.magasin_id=2
 ),'[]'::jsonb));
end $$;

create function public.eps_unites366(p jsonb) returns jsonb
language sql security invoker set search_path = '' as $$select eps_units366.interface(p)$$;
revoke all on function public.eps_unites366(jsonb) from public,anon,authenticated;
grant execute on function public.eps_unites366(jsonb) to authenticated;

-- Appelé uniquement depuis mouvement_saisir après son contrôle d'accès.
-- Un ancien client peut encore transférer une unité strictement identique.
-- Tout format divergent nécessite les deux quantités et la révision validée.
create function eps_units366.preparer(p jsonb) returns jsonb language plpgsql
set search_path = '' as $$
declare cle uuid:=(p->>'transfert366')::uuid; ligne jsonb; c record; sortie numeric; entree numeric;
 ids integer[]:='{}'; precedent eps_units366.transferts;
 lignes jsonb:='[]'::jsonb; inverse boolean := (p->>'sens')='entree';
begin
 perform eps_units366.habilitation();
 perform pg_advisory_xact_lock(366,1);
 if jsonb_typeof(p->'lignes') is distinct from 'array' or jsonb_array_length(p->'lignes') not between 1 and 300
   or octet_length(p::text)>250000 then raise exception 'Liste de transfert invalide.';end if;
 if cle is not null then
   select * into precedent from eps_units366.transferts where id=cle;
   if found then
     if precedent.auteur=auth.uid() and precedent.donnees=p then return null;end if;
     raise exception 'Référence de transfert déjà utilisée.';
   end if;
   if p->>'nature' is distinct from 'Ravitaillement du magasin intérieur' or inverse
     or nullif(btrim(p->>'ref'),'') is null or p->>'jour' is null then raise exception 'Bon de transfert incomplet.';end if;
   if exists(select from eps_units366.transferts x where lower(btrim(x.donnees->>'ref'))=lower(btrim(p->>'ref'))) then
     raise exception 'Ce bon de transfert a déjà été enregistré.';
   end if;
 end if;
 for ligne in select * from jsonb_array_elements(p->'lignes') loop
   if coalesce(ligne->>'a','') !~ '^[1-9][0-9]*$' or ligne->>'retour' is not null then raise exception 'Article de transfert invalide.';end if;
   perform 1 from public.articles where id=(ligne->>'a')::integer for share;
   perform 1 from public.magasin_seuils where article_id=(ligne->>'a')::integer and magasin_id in (1,2) for share;
   select * into c from eps_units366.catalogue() where a=(ligne->>'a')::integer;
   if not found or c.u='' or c.v='' or c.a=any(ids) then raise exception 'Article indisponible, répété ou sans unité.';end if;
   ids:=array_append(ids,c.a);
   if cle is null then
      if not c.identique then raise exception 'Unités différentes pour %. Mettez EPS à jour puis ouvrez Transfert réserve → piste.',c.nom;end if;
   elsif c.f is null or (ligne->>'f')::integer is distinct from c.f or (ligne->>'rev')::bigint is distinct from c.rev
      or ligne->>'u' is distinct from c.u or ligne->>'v' is distinct from c.v then
      raise exception 'Équivalence absente ou modifiée pour %. Rouvrez le transfert.',c.nom;
   end if;
   if coalesce(ligne->>'q','') !~ '^[0-9]+([.][0-9]{1,3})?$' then raise exception 'Quantité de transfert invalide.';end if;
   sortie:=(ligne->>'q')::numeric;
   entree:=sortie*c.f;
   if sortie<=0 or sortie>999999 or (not c.fraction and sortie<>trunc(sortie)) or entree>999999 then
      raise exception 'Quantité invalide ou emballage incomplet pour %. Aucun arrondi.',c.nom;
   end if;
   if cle is not null and entree is distinct from (ligne->>'entree')::numeric then
      raise exception 'Les deux quantités ne correspondent pas pour %.',c.nom;
   end if;
   lignes:=lignes||jsonb_build_array(ligne||jsonb_build_object('entree',entree));
 end loop;
 if cle is not null then
   insert into eps_units366.transferts(id,auteur,donnees) values(cle,auth.uid(),p);
 end if;
 return jsonb_set(p,'{lignes}',lignes);
end $$;

revoke all on all functions in schema eps_units366 from public,anon,authenticated;
grant usage on schema eps_units366 to authenticated;
grant execute on function eps_units366.interface(jsonb) to authenticated;

-- Deux changements ciblés du RPC existant, avec arrêt si sa structure a évolué.
-- La sortie de réserve, le contrôle physique et les alertes suivent les règles EPS.
do $do$
declare
 def text := pg_get_functiondef('public.mouvement_saisir(jsonb)'::regprocedure);
 rep text := $s$  v_site := case when v_sens = 'entree' then null$s$;
 quant text := $s$values (2, (ln->>'a')::int, 'entree', (ln->>'q')::numeric, v_j, 'Magasin extérieur', v_note,$s$;
begin
 if position($s$v_tr := v_sens = 'sortie' and m.id = 1 and v_dest = 'Magasin intérieur (côté piste)'$s$ in def)=0
    or position($s$if v_src = 1 then insert into mouvements_stock$s$ in def)=0
    or array_length(string_to_array(def,rep),1)<>2 or array_length(string_to_array(def,quant),1)<>2
    or position('eps_units366' in def)>0 then
   raise exception 'mouvement_saisir a changé. Contrôler les deux chemins de transfert avant la migration.';
 end if;
 def:=replace(def,rep,$s$  if v_tr or v_src=1 then
    p:=eps_units366.preparer(p);
    if p is null then
      if v_force then perform set_config('eps.force_sortie','',true); end if;
      return 0;
    end if;
  elsif p ? 'transfert366' then raise exception 'Trajet du transfert incorrect.';
  end if;
$s$||rep);
 def:=replace(def,quant,$s$values (2, (ln->>'a')::int, 'entree', (ln->>'entree')::numeric, v_j, 'Magasin extérieur', coalesce(nullif(trim(ln->>'obs'),''),v_note),$s$);
 execute def;
end $do$;
