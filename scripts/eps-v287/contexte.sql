-- Le responsable de la remise peut lire la MAP sans avoir accès au texte de la DE.
-- Projection strictement limitée à la date et au type de suite, pour le même agent.
create function public.eps_map_contexte_287(p_id bigint)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
   'remise', (coalesce(e.remise_app_le,e.signe_le) at time zone 'Africa/Nouakchott')::date,
   'suite', case when e.de_etape='refus' then 'refus'
                 when e.de_etape='signee' and nullif(btrim(e.reponse),'') is not null then 'reponse'
                 else 'inconnue' end)
 from public.discipline m
 join public.discipline e on e.type='DE' and e.matricule=m.matricule and e.ref=m.de_ref
   and m.parent_id=e.id
 where m.id=p_id and m.type='MAP' and auth.uid() is not null
   and public.mon_role() is not null
   and (auth.uid() in (m.propose_par,m.etabli_par,m.delegue_uid)
     or public.mon_role() in ('direction','responsable_ops','coordinateur_ops','responsable_rh',
       'assistante_rh','approvisionnement','responsable_comptabilite','superviseur_principal'))
$$;
revoke all on function public.eps_map_contexte_287(bigint) from public,anon;
grant execute on function public.eps_map_contexte_287(bigint) to authenticated;
notify pgrst,'reload schema';
