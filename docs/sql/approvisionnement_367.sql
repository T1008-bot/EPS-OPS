-- EPS 367. Aucun rattrapage des anciens bons. Une transaction pour toute la migration.
create schema eps_appro367;
revoke all on schema eps_appro367 from public,anon,authenticated;
create table eps_appro367.bons(
 bon bigint primary key references public.dotations(id),
 version integer not null default 0,
 restant jsonb not null default '{}',
 expedie boolean not null default false
);
create table eps_appro367.requetes(
 par uuid not null, cle uuid not null, requete jsonb not null, bon bigint not null references eps_appro367.bons(bon),
 primary key(par,cle)
);
create table eps_appro367.imputations(
 bon bigint references eps_appro367.bons(bon), besoin bigint references public.besoins(id),
 article int not null, quantite numeric not null check(quantite>=0), primary key(bon,besoin)
);
create table eps_appro367.decharges(
 bon bigint references eps_appro367.bons(bon), rang integer not null,
 par uuid not null, nom text not null, signe_le timestamptz not null, reception timestamptz not null,
 signature text not null, photo text, etat text, observation text, lignes jsonb not null,
 primary key(bon,rang)
);
create table eps_appro367.ecarts(
 bon bigint, rang int, article int, nature text not null check(nature in ('manquant','refus','surplus')),
 quantite numeric not null check(quantite>0), decision text, decide_par uuid,decide_nom text,decide_le timestamptz,
 motif text, impute numeric, primary key(bon,rang,article),
 foreign key(bon,rang) references eps_appro367.decharges(bon,rang) deferrable initially deferred
);
alter table eps_appro367.bons enable row level security;
alter table eps_appro367.requetes enable row level security;
alter table eps_appro367.imputations enable row level security;
alter table eps_appro367.decharges enable row level security;
alter table eps_appro367.ecarts enable row level security;

create function eps_appro367.autoriser(ville boolean) returns void language plpgsql stable set search_path='' as $$
declare r text;
begin
 select role into r from public.profiles where id=auth.uid() and actif and not sans_acces_app;
 if r is null or not coalesce(public.magasin_visible(1),false) or
 (r not in ('direction','responsable_ops','approvisionnement','responsable_comptabilite') and
 (ville or r not in ('coordinateur_ops','superviseur_principal','superviseur_nettoyage','superviseur_bagages','chef_nettoyage','chef_bagages')))
 then raise exception 'Accès au magasin non autorisé';end if;
end $$;

create function eps_appro367.unite(m int,a int) returns text language sql stable set search_path='' as $$
 select lower(coalesce(nullif(trim(ms.unite),''),nullif(trim(ar.unite),''))) from public.articles ar
 left join public.magasin_seuils ms on ms.article_id=ar.id and ms.magasin_id=m where ar.id=a and ar.actif
$$;
create function eps_appro367.controler(a int, u text) returns void language plpgsql set search_path='' as $$
begin
 if nullif(trim(u),'') is null or lower(trim(u)) is distinct from eps_appro367.unite(1,a)
 or lower(trim(u)) is distinct from eps_appro367.unite(3,a)
 then raise exception 'Unités à harmoniser entre Ville et réserve pour l’article %. Aucun mouvement enregistré.',a; end if;
end $$;

-- Verrouiller le besoin et répartir, par identifiant, les lignes d’un même article.
create function eps_appro367.imputer(d public.dotations,a int,q numeric,plus boolean) returns numeric
language plpgsql set search_path='' as $$
declare b public.besoins; v numeric; reste numeric:=q; dispo numeric; en_attente numeric;
begin
 if d.eb_groupe is null then return 0;end if;
 for b in select * from public.besoins x where coalesce(x.groupe,x.id::text)=d.eb_groupe and x.article_id=a
   and x.magasin_id in (1,2,4) and x.statut='approuve' and x.modif_attente is null
   and lower(coalesce(nullif(trim(x.unite),''),eps_appro367.unite(3,a)))=eps_appro367.unite(3,a)
   order by x.id for update loop
  exit when reste<=0;
  select coalesce(sum(i.quantite),0) into en_attente from eps_appro367.imputations i join public.dotations t on t.id=i.bon
    where i.besoin=b.id and i.bon<>d.id and t.statut in ('valide','a_valider');
  if b.qte_servie<(select coalesce(sum(i.quantite),0) from eps_appro367.imputations i join eps_appro367.bons z on z.bon=i.bon where i.besoin=b.id and z.expedie)
   then raise exception 'Quantité servie modifiée, rapprochement requis';end if;
  dispo:=greatest(0,b.quantite-b.qte_servie-en_attente);v:=least(reste,dispo);
  if v<=0 then continue;end if;
  insert into eps_appro367.imputations as i(bon,besoin,article,quantite) values(d.id,b.id,a,v)
    on conflict(bon,besoin) do update set quantite=i.quantite+excluded.quantite;
  if plus then perform public.besoin_suivi(b.id,'servir',v,null,null,d.numero||' · complément');end if;
  reste:=reste-v;
 end loop;
 if reste>0 and not plus then raise exception 'Solde approuvé insuffisant ou unité incompatible pour l’article %. Actualisez le besoin.',a;end if;
 return q-reste;
end $$;

create function eps_appro367.preparer(p_id bigint,p jsonb,p_soumettre boolean) returns bigint
language plpgsql security definer set search_path='' as $$
declare k uuid:=(p->>'request_id')::uuid; req jsonb:=jsonb_build_array(p_id,p,p_soumettre);
 r eps_appro367.requetes; d public.dotations; g text; b bigint:=nullif(p->>'besoin_id','')::bigint;
 v bigint; l jsonb; solde jsonb:='{}';a int;q numeric;
begin
 perform eps_appro367.autoriser(true);
 if not exists(select from public.magasins where id=3 and actif and central) then raise exception 'Magasin Ville inactif';end if;
 if k is null or (p->>'source_id')::int is distinct from 3 or (p->>'dest_id')::int is distinct from 1
 or p_soumettre is null or jsonb_typeof(p->'lignes') is distinct from 'array' or jsonb_array_length(p->'lignes')>500
 then raise exception 'Bon Ville → réserve incomplet';end if;
 perform pg_advisory_xact_lock(366,1);
 select * into r from eps_appro367.requetes where par=auth.uid() and cle=k;
 if found then
  if r.requete<>req then raise exception 'Cette référence correspond à une autre préparation';end if;
  return r.bon;
 end if;
 if p_id is not null then
  select * into d from public.dotations where id=p_id for update;
  if not found or d.source_id<>3 or d.dest_id<>1 or d.statut not in ('brouillon','refuse') or d.expedie_le is not null
   then raise exception 'Brouillon absent ou déjà traité';end if;
 end if;
 if b is not null then
  select coalesce(groupe,id::text) into g from public.besoins where id=b and magasin_id in (1,2,4) and statut in ('approuve','servi');
  if not found then raise exception 'Expression de besoin indisponible';end if;
  perform pg_advisory_xact_lock(hashtext('bon:'||g));
  if exists(select from public.besoin_receptions where groupe=g and statut='signe') or
   exists(select from public.dotations t where t.eb_groupe=g and t.id is distinct from p_id
    and (t.statut in ('brouillon','valide','a_valider') or (t.statut='en_transit' and not exists(select from eps_appro367.bons z where z.bon=t.id))))
   then raise exception 'Un bon existe déjà pour ce besoin. Ouvrez le suivi.';end if;
 end if;
 if exists(select 1 from jsonb_array_elements(p->'lignes') j group by (j->>'a')::int having count(*)>1)
 then raise exception 'Article répété dans le bon';end if;
 for l in select value from jsonb_array_elements(p->'lignes') loop
   if jsonb_typeof(l->'acc') is distinct from 'number' or jsonb_typeof(l->'dem') is distinct from 'number'
    or (l->>'acc')::numeric not between 0 and 100000000 or (l->>'dem')::numeric not between 0 and 100000000
    or (l->>'a')::int is null then raise exception 'Ligne de bon invalide';end if;
   perform 1 from public.articles where id=(l->>'a')::int for share;
   perform 1 from public.magasin_seuils where magasin_id in (1,3) and article_id=(l->>'a')::int for share;
   perform eps_appro367.controler((l->>'a')::int,l->>'unite');
 end loop;
 -- Le contrôle du groupe et de son solde ci-dessus autorise plusieurs voyages.
 -- La procédure existante conserve la numérotation, les seuils, les quotas et le visa.
 perform set_config('eps.preparation367',coalesce(p_id::text,''),true);
 v:=public.dotation_enregistrer(p_id,p-'besoin_id',p_soumettre);
 perform set_config('eps.preparation367','',true);
 -- La dotation historique emploie l’unité du catalogue. Figer ici l’unité
 -- commune aux deux stocks vérifiée ci-dessus, sans convertir les quantités.
 update public.dotations t set eb_groupe=g,besoin_id=b,lignes=(
  select jsonb_agg(j||jsonb_build_object('unite',coalesce(nullif(trim(ms.unite),''),j->>'unite')) order by ord)
  from jsonb_array_elements(t.lignes) with ordinality ql(j,ord)
  left join public.magasin_seuils ms on ms.magasin_id=3 and ms.article_id=(j->>'a')::int
 ) where t.id=v returning * into strict d;
 insert into eps_appro367.bons(bon) values(v) on conflict do nothing;
 -- Seuls les brouillons non expédiés peuvent être recomposés.
 update eps_appro367.imputations set quantite=0 where bon=v;
 for l in select value from jsonb_array_elements(d.lignes) loop
  a:=(l->>'a')::int;q:=(l->>'acc')::numeric;
  if q<=0 then continue;end if;
  perform eps_appro367.controler(a,l->>'unite');
  if p_soumettre then perform eps_appro367.imputer(d,a,q,false);end if;
  solde:=solde||jsonb_build_object(a::text,q);
 end loop;
 update eps_appro367.bons set restant=solde where bon=v;
 insert into eps_appro367.requetes values(auth.uid(),k,req,v);
 return v;
end $$;

create function eps_appro367.avant_depart(d public.dotations) returns void language plpgsql set search_path='' as $$
declare l jsonb;b public.besoins;a int;v numeric;attendu numeric;
begin
 if not exists(select from eps_appro367.bons where bon=d.id) then return;end if;
 perform eps_appro367.autoriser(true);
 if d.source_id<>3 or d.dest_id<>1
    or not exists(select from public.magasins where id=3 and actif and central)
    or not exists(select from public.magasins where id=1 and actif and not central)
    or (select jsonb_object_agg(j->>'a',j->'acc') from jsonb_array_elements(d.lignes) j where (j->>'acc')::numeric>0)
       is distinct from (select restant from eps_appro367.bons where bon=d.id and not expedie)
 then raise exception 'Quantités ou destination du bon modifiées';end if;
 perform pg_advisory_xact_lock(366,1);
 for l in select value from jsonb_array_elements(d.lignes) loop
  a:=(l->>'a')::int;v:=(l->>'acc')::numeric;
  if v<=0 then continue;end if;
  perform eps_appro367.controler(a,l->>'unite');
  if d.eb_groupe is null then continue;end if;
  for b in select t.* from public.besoins t where coalesce(t.groupe,t.id::text)=d.eb_groupe and t.article_id=a
   and t.magasin_id in (1,2,4) and t.statut='approuve' and lower(coalesce(nullif(trim(t.unite),''),eps_appro367.unite(3,a)))=eps_appro367.unite(3,a)
   order by t.id for update loop
   exit when v<=0;
   attendu:=least(v,b.quantite-b.qte_servie);
   if attendu<=0 then continue;end if;
   if b.qte_servie<(select coalesce(sum(i.quantite),0) from eps_appro367.imputations i join eps_appro367.bons z on z.bon=i.bon where i.besoin=b.id and z.expedie)
    or b.modif_attente is not null or attendu is distinct from (select quantite from eps_appro367.imputations where bon=d.id and besoin=b.id and article=a)
   then raise exception 'Le besoin a changé depuis la préparation. Vérifiez le solde.';end if;
   v:=v-attendu;
  end loop;
  if v>0 then raise exception 'Solde approuvé insuffisant. Expédition annulée.';end if;
 end loop;
 update eps_appro367.bons set expedie=true where bon=d.id;
end $$;

-- La procédure de réception existante garde ses contrôles d’identité, de site,
-- de signature, de répartition et d’heure. Ce contrôle prépare seulement la tranche courante.
create function eps_appro367.tranche(d public.dotations,p jsonb,dt timestamptz,signature text,photo text,etat text,obs text)
returns jsonb language plpgsql set search_path='' as $$
declare
 z eps_appro367.bons; l jsonb; v jsonb; a int; k text; att numeric; q numeric; n numeric; motif text;
 reste jsonb:='{}'; log jsonb:='[]'; ajust jsonb:='{}'; dest jsonb; signe text; r int; traite boolean:=false;
begin
 perform eps_appro367.autoriser(false);
 select * into strict z from eps_appro367.bons where bon=d.id for update;
 if not z.expedie or d.dest_id<>1 or d.source_id<>3 or jsonb_typeof(p) is distinct from 'object'
   or (select count(*) from jsonb_object_keys(p))<>jsonb_array_length(d.lignes)
   then raise exception 'Bon de réception incompatible ou incomplet';end if;
 if dt<(select max(reception) from eps_appro367.decharges where bon=d.id) then raise exception 'Date antérieure à la décharge précédente';end if;
 r:=z.version+1;
 select nom into strict signe from public.profiles where id=auth.uid();
 for l in select value from jsonb_array_elements(d.lignes) loop
  a:=(l->>'a')::int;k:=a::text;v:=p->k;att:=coalesce((z.restant->>k)::numeric,0);
  if (v->>'version')::int is distinct from z.version or jsonb_typeof(v->'recu') is distinct from 'number'
    or jsonb_typeof(v->'parts') is distinct from 'array'
    then raise exception 'Décharge déjà traitée ou incomplète. Rouvrez le bon.';end if;
  q:=(v->>'recu')::numeric;
  if q<0 or q>100000000 or q<>round(q,3) or (att=0 and q<>0) then raise exception 'Quantité reçue invalide';end if;
  if att>0 then perform eps_appro367.controler(a,l->>'unite');end if;
  motif:=case when q<att then coalesce(v->>'motif','') when q>att then 'surplus' else 'conforme' end;
  if q<att and motif not in ('attente','manquant','refus') then raise exception 'Préciser le motif de chaque écart';end if;
  if motif='attente' then reste:=reste||jsonb_build_object(k,att-q);end if;
  if q>0 or motif in ('manquant','refus') then traite:=true;end if;
  if motif in ('manquant','refus','surplus') then
    insert into eps_appro367.ecarts(bon,rang,article,nature,quantite) values(d.id,r,a,motif,abs(q-att));
  end if;
  if q>att then
   if exists(select from jsonb_array_elements(v->'parts') j where (j->>'q')::numeric>0 and j->>'mode' is distinct from 'ext')
    then raise exception 'Isolez le surplus à la réserve avant toute autre affectation';end if;
   v:=v||jsonb_build_object('recu',att,'parts',jsonb_build_array(jsonb_build_object('mode','ext','q',att)));
  end if;
  for dest in select value from jsonb_array_elements(v->'parts') loop
    if dest->>'mode'='int' and (dest->>'q')::numeric>0 and eps_appro367.unite(2,a) is distinct from eps_appro367.unite(1,a)
    then raise exception 'Unités différentes. Réceptionnez en réserve puis utilisez le transfert vers la piste.'; end if;
  end loop;
  if att>0 then log:=log||jsonb_build_object('a',a,'attendu',att,'declare',q,'credite',least(q,att),'motif',motif,'parts',v->'parts');end if;
  ajust:=ajust||jsonb_build_object(k,v);
 end loop;
 if not traite then raise exception 'Aucune quantité réceptionnée et aucun écart définitif';end if;
 if etat in ('Conforme','Écart de quantité') and reste<>'{}'::jsonb and not exists(select from jsonb_array_elements(log) j where j->>'motif' not in ('attente','conforme')) then etat:='Livraison partielle';end if;
 if etat='Conforme' and exists(select from jsonb_array_elements(log) j where j->>'motif' not in ('attente','conforme')) then etat:='Écart de quantité';end if;
 insert into eps_appro367.decharges values(d.id,r,auth.uid(),signe,now(),dt,signature,nullif(photo,''),etat,nullif(trim(obs),''),log);
 update eps_appro367.bons set restant=reste,version=r where bon=d.id;
 return ajust;
end $$;

create function eps_appro367.cumul(v bigint, lignes jsonb) returns jsonb language sql stable set search_path='' as $$
 select jsonb_agg(l||jsonb_build_object(
  'rec',coalesce((select sum((j->>'credite')::numeric) from eps_appro367.decharges h cross join lateral jsonb_array_elements(h.lignes) j where h.bon=v and j->>'a'=l->>'a'),0),
  'parts',coalesce((select jsonb_agg(x) from eps_appro367.decharges h cross join lateral jsonb_array_elements(h.lignes) j cross join lateral jsonb_array_elements(j->'parts') x
     where h.bon=v and j->>'a'=l->>'a' and (x->>'q')::numeric>0),'[]'::jsonb)) order by ord)
 from jsonb_array_elements(lignes) with ordinality t(l,ord)
$$;

create function eps_appro367.decider(p_id bigint,p_rang int,p_article int,p_action text,p_motif text) returns void
language plpgsql security definer set search_path='' as $$
declare
 d public.dotations; g eps_appro367.ecarts; nom_responsable text; u text; reste numeric; i record;
 part numeric; lie numeric:=0; quota numeric; env numeric;
begin
 perform eps_appro367.autoriser(true);
 if coalesce(length(trim(p_motif)),0) not between 2 and 380 or p_action is null then raise exception 'Justificatif de décision obligatoire';end if;
 perform pg_advisory_xact_lock(366,1);
 select * into strict d from public.dotations where id=p_id for update;
 if d.eb_groupe is not null then perform pg_advisory_xact_lock(hashtext('bon:'||d.eb_groupe));end if;
 perform pg_advisory_xact_lock(hashtext('eps-expedition-ville'));
 select * into g from eps_appro367.ecarts where bon=p_id and rang=p_rang and article=p_article for update;
 if not found or g.decision is not null then raise exception 'Écart absent ou déjà traité';end if;
 if (g.nature='manquant' and p_action not in ('reste_ville','perte')) or (g.nature='refus' and p_action<>'retour')
    or (g.nature='surplus' and p_action not in ('complement','comptage')) then raise exception 'Décision incompatible';end if;
 select nom into strict nom_responsable from public.profiles where id=auth.uid();
 select j->>'unite',(j->>'acc')::numeric into strict u,env from jsonb_array_elements(d.lignes) j where (j->>'a')::int=p_article;
 perform eps_appro367.controler(p_article,u);
 if p_action='complement' then
   select quantite into quota from public.dotation_quotas where magasin_id=1 and article_id=p_article;
   if coalesce(quota,0)>0 and env+g.quantite+(select coalesce(sum(e.quantite),0) from eps_appro367.ecarts e where e.bon=p_id and e.article=p_article and e.decision='complement')>quota
     and (public.mon_role() not in ('direction','approvisionnement','responsable_comptabilite') or
       (d.cree_par=auth.uid() and public.mon_role()<>'direction')) then raise exception 'Visa requis par un autre responsable habilité pour ce dépassement';end if;
   if coalesce((select stock from public.stock_actuel where magasin_id=3 and article_id=p_article),0)<g.quantite then raise exception 'Stock Ville insuffisant';end if;
   insert into public.mouvements_stock(magasin_id,article_id,type,quantite,jour,tiers,nature,ref,bon_id,note) values
    (3,p_article,'sortie',g.quantite,current_date,'Réserve extérieure','Complément Ville',d.numero,p_id,p_motif),
    (1,p_article,'entree',g.quantite,current_date,'Magasin Ville','Complément confirmé',d.numero,p_id,p_motif);
   lie:=eps_appro367.imputer(d,p_article,g.quantite,true);
 elsif g.nature<>'surplus' then
   if p_action in ('reste_ville','retour') then
     insert into public.mouvements_stock(magasin_id,article_id,type,quantite,jour,tiers,nature,ref,bon_id,note)
     values(3,p_article,'entree',g.quantite,current_date,'Réserve extérieure',case when p_action='retour' then 'Retour reçu' else 'Resté en Ville' end,d.numero,p_id,p_motif);
   end if;
   if d.eb_groupe is not null then
    reste:=g.quantite;
    for i in select x.besoin,x.quantite,b.qte_servie,b.statut,b.article_id,b.groupe,b.unite from eps_appro367.imputations x join public.besoins b on b.id=x.besoin
      where x.bon=p_id and x.article=p_article and x.quantite>0 order by x.besoin desc for update of b loop
      exit when reste=0;part:=least(reste,i.quantite);
      if i.qte_servie<part or i.qte_servie<(select coalesce(sum(j.quantite),0) from eps_appro367.imputations j join eps_appro367.bons z on z.bon=j.bon where j.besoin=i.besoin and z.expedie)
       or lower(trim(coalesce(nullif(trim(i.unite),''),u))) is distinct from lower(trim(u)) or i.statut not in ('servi','approuve') or i.article_id is distinct from p_article or coalesce(i.groupe,i.besoin::text)<>d.eb_groupe then raise exception 'Besoin modifié, rapprochement nécessaire';end if;
      update public.besoins set qte_servie=qte_servie-part,statut='approuve',servi_le=null,suivi_note=d.numero||' · '||trim(p_motif) where id=i.besoin;
      update eps_appro367.imputations set quantite=quantite-part where bon=p_id and besoin=i.besoin;
      reste:=reste-part;lie:=lie+part;
    end loop;
    if reste>0 then raise exception 'Rapprochement incomplet';end if;
   end if;
 end if;
 update eps_appro367.ecarts set decision=p_action,decide_par=auth.uid(),decide_nom=nom_responsable,decide_le=now(),motif=trim(p_motif),impute=lie
 where bon=p_id and rang=p_rang and article=p_article;
end $$;

create function eps_appro367.detail(p_id bigint) returns jsonb language plpgsql security definer stable set search_path='' as $$
declare z eps_appro367.bons;
begin
 perform eps_appro367.autoriser(false);
 select * into z from eps_appro367.bons where bon=p_id;
 if not found then return null;end if;
 return jsonb_build_object('version',z.version,'restant',z.restant,
 'decharges',coalesce((select jsonb_agg(to_jsonb(h)-'par' order by rang desc) from eps_appro367.decharges h where h.bon=p_id),'[]'),
 'ecarts',coalesce((select jsonb_agg(to_jsonb(g)-'decide_par' order by rang,article) from eps_appro367.ecarts g where g.bon=p_id),'[]'));
end $$;

create function eps_appro367.soldes() returns jsonb language plpgsql security definer stable set search_path='' as $$
begin
 perform eps_appro367.autoriser(true);
 return coalesce((with repartition as (
   select i.besoin,i.quantite q,d.statut,coalesce((z.restant->>i.article::text)::numeric,0) trajet,
   coalesce((select sum(g.quantite) from eps_appro367.ecarts g where g.bon=z.bon and g.article=i.article and g.decision is null and g.nature<>'surplus'),0) litige,
   coalesce(sum(i.quantite) over(partition by i.article,i.bon order by i.besoin desc rows between unbounded preceding and 1 preceding),0) prec
   from eps_appro367.imputations i join public.dotations d on d.id=i.bon join eps_appro367.bons z on z.bon=i.bon
   where i.quantite>0 and d.statut in ('valide','a_valider','en_transit','recu_ecart')
  ), synthese as (
   select besoin id, sum(case when statut in ('valide','a_valider') then q else 0 end) reserve,
    sum(case when statut='en_transit' then least(q,greatest(0,trajet-prec)) else 0 end) transit,
    sum(case when statut in ('en_transit','recu_ecart') then least(q,greatest(0,trajet+litige-prec))-least(q,greatest(0,trajet-prec)) else 0 end) ecart
   from repartition group by besoin)
   select jsonb_agg(to_jsonb(t)) from synthese t),'[]');
end $$;
create function eps_appro367.ouverts() returns jsonb language plpgsql security definer stable set search_path='' as $$
begin
 perform eps_appro367.autoriser(false);
 return coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'numero',d.numero,'eb',d.eb_groupe,'statut',d.statut,'restant',z.restant,'rang',z.version,
 'ecarts',(select count(*) from eps_appro367.ecarts g where g.bon=d.id and decision is null)) order by d.id desc)
 from public.dotations d join eps_appro367.bons z on d.id=z.bon
 where d.statut in ('valide','en_transit','a_valider','brouillon') or exists(select from eps_appro367.ecarts g where g.bon=d.id and decision is null)),'[]');
end $$;

-- Extension locale et contrôlée des deux opérations signées, sans dupliquer les habilitations.
do $patch$
declare
 src text; ancre text; h text;
begin
 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.dotation_enregistrer(bigint,jsonb,boolean)'::regprocedure;
 if h<>'5951dc7b783094ab02db5ca407f2346e' then raise exception 'Procédure de préparation modifiée depuis la vérification';end if;
 ancre:='if v_id is not null then select * into r from dotations where id = v_id for update;';
 if strpos(src,ancre)=0 then raise exception 'Verrou de préparation absent';end if;
 src:=replace(src,ancre,ancre||$b$
  if exists(select from eps_appro367.bons where bon=v_id) and current_setting('eps.preparation367',true) is distinct from v_id::text
   then raise exception 'Ce bon nécessite le nouvel écran Approvisionnement';end if;
$b$);
 execute src;
 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.dotation_expedier(bigint,timestamptz,text,text,text)'::regprocedure;
 if h<>'5f64eefb82488d3ef0727ae6fe8937cf' then raise exception 'Procédure d’expédition modifiée depuis la vérification';end if;
 ancre:='  select * into r from dotations where id = p_id for update;';
 if strpos(src,ancre)=0 then raise exception 'Verrou d’expédition absent'; end if;
 src:=replace(src,ancre,$b$  if exists(select from eps_appro367.bons where bon=p_id) then perform pg_advisory_xact_lock(366,1);end if;
$b$||ancre);
 ancre:=$b$lower(coalesce(nullif(trim(t.unite),''),a.unite))=lower(a.unite)$b$;
 if strpos(src,ancre)=0 then raise exception 'Unité du besoin absente';end if;
 src:=replace(src,ancre,$b$(case when exists(select from eps_appro367.bons where bon=r.id) then
    exists(select from eps_appro367.imputations i where i.bon=r.id and i.besoin=t.id and i.article=t.article_id and i.quantite>0)
    and lower(coalesce(nullif(trim(t.unite),''),ln->>'unite'))=lower(ln->>'unite')
   else $b$||ancre||' end)');
 ancre:='  for ln in select * from jsonb_array_elements(r.lignes) loop';
 if strpos(src,ancre)=0 then raise exception 'Détail du bon absent';end if;
 src:=replace(src,ancre,$b$  if exists(select from eps_appro367.bons where bon=r.id) and (p_sig !~ '^data:image/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+=*$' or length(p_sig) not between 120 and 600000)
  then raise exception 'Signature PNG requise';end if;
  perform eps_appro367.avant_depart(r);
$b$||ancre);
 execute src;
 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.dotation_recevoir(bigint,jsonb,timestamptz,text,text,text,text,text)'::regprocedure;
 if h<>'36bee521687e45e40e172e71332a8d5c' then raise exception 'Procédure de réception modifiée depuis la vérification';end if;
 ancre:='  v:=p_recus->cle;';
 if strpos(src,ancre)=0 then raise exception 'Ligne de réception absente';end if;
 src:=replace(src,ancre,$b$  if exists(select from eps_appro367.bons where bon=b.id) then a.unite:=ln->>'unite';end if;
$b$||ancre);
 ancre:=' airport:=b.dest_id in (1,2,4);';
 if strpos(src,ancre)=0 then raise exception 'Destination de réception absente';end if;
 src:=replace(src,ancre,$b$
 if exists(select from eps_appro367.bons where bon=b.id) then
   if p_sig !~ '^data:image/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+=*$' or length(p_sig) not between 120 and 600000 then raise exception 'Signature PNG requise';end if;
   p_recus:=eps_appro367.tranche(b,p_recus,d,p_sig,p_photo,p_etat,p_obs);
 end if;
$b$||ancre);
 ancre:=' st:=case when ec or';
 if strpos(src,ancre)=0 then raise exception 'Clôture de réception absente';end if;
 src:=replace(src,ancre,$b$
 if exists(select from eps_appro367.bons where bon=b.id) then
   if exists(select from eps_appro367.bons where bon=b.id and restant<>'{}'::jsonb) then
     update public.dotations set etat='Livraison partielle' where id=b.id;
     perform public.notifier(null,array[b.remis_par],'magasin','Décharge partielle · '||b.numero,
       'Quantités reçues enregistrées. Le solde reste en transit.','mag','reception:'||p_id,null);
     return 'en_transit';
   end if;
   rx_lignes:=eps_appro367.cumul(b.id,rx_lignes);
   ec:=exists(select from eps_appro367.ecarts where bon=b.id) or exists(select from eps_appro367.decharges where bon=b.id and etat not in ('Conforme','Livraison partielle','Écart de quantité'))
      or coalesce(p_etat,'Conforme')='Écart de quantité';
   if ec and coalesce(p_etat,'Conforme')='Conforme' then p_etat:='Écart documenté';end if;
   msg:=(select string_agg((j->>'nom')||' '||(j->>'rec')||'/'||(j->>'acc')||' '||(j->>'unite'),' · ') from jsonb_array_elements(rx_lignes) j);
 end if;
$b$||ancre);
 execute src;
end $patch$;

create function public.appro_preparer366(p_id bigint,p jsonb,p_soumettre boolean) returns bigint language sql security invoker set search_path='' as $$select eps_appro367.preparer(p_id,p,p_soumettre)$$;
create function public.appro_soldes366() returns jsonb language sql stable security invoker set search_path='' as $$select eps_appro367.soldes()$$;
create function public.appro_bon367(p_id bigint) returns jsonb language sql stable security invoker set search_path='' as $$select eps_appro367.detail(p_id)$$;
create function public.appro_ouverts367() returns jsonb language sql stable security invoker set search_path='' as $$select eps_appro367.ouverts()$$;
create function public.appro_decider367(p_id bigint,p_rang integer,p_article integer,p_action text,p_motif text) returns void language sql security invoker set search_path='' as $$select eps_appro367.decider(p_id,p_rang,p_article,p_action,p_motif)$$;
revoke all on all tables in schema eps_appro367 from public,anon,authenticated;
revoke execute on all functions in schema eps_appro367 from public,anon,authenticated;
grant usage on schema eps_appro367 to authenticated;
grant execute on function eps_appro367.preparer(bigint,jsonb,boolean),eps_appro367.soldes(),eps_appro367.detail(bigint),eps_appro367.ouverts(),eps_appro367.decider(bigint,int,int,text,text) to authenticated;
revoke execute on function public.appro_preparer366(bigint,jsonb,boolean),public.appro_soldes366(),public.appro_bon367(bigint),public.appro_ouverts367(),public.appro_decider367(bigint,int,int,text,text) from public,anon;
grant execute on function public.appro_preparer366(bigint,jsonb,boolean),public.appro_soldes366(),public.appro_bon367(bigint),public.appro_ouverts367(),public.appro_decider367(bigint,int,int,text,text) to authenticated;
notify pgrst,'reload schema';
