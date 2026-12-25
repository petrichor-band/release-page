-- Migration appliquée en deux étapes. Ne pas rejouer.
-- 1. release_attribution_and_reporting
begin;
set local lock_timeout = '5s';
alter table public.sessions add column release_id text
  check (release_id in ('stay', 'toyk'));
update public.sessions set release_id = 'stay' where release_id is null;

-- Schéma hors API publique, à consulter depuis un service autorisé.
create schema release_reporting;
revoke all on schema release_reporting from public, anon, authenticated;
create view release_reporting.acquisition with (security_invoker = true) as
select id as session_id, release_id, started_at, page_views,
       case when lower(trim(utm_source)) not in
           ('', 'unknown', 'inconnu', 'inconnue', 'null', '(not set)')
         then lower(trim(utm_source)) end as source,
       nullif(trim(utm_medium), '') as campaign,
       nullif(trim(utm_campaign), '') as music_part,
       nullif(trim(utm_content), '') as creative
from public.sessions;

create view release_reporting.outbound_clicks with (security_invoker = true) as
select c.id as click_id, c.clicked_at, c.platform, c.session_id,
       s.release_id, s.source, s.campaign, s.music_part, s.creative
from public.clicks c join release_reporting.acquisition s using (session_id);

-- Vérifier qu’aucun clic ne disparaît et qu’aucune session n’est dupliquée.
do $$
begin
  if (select count(*) from release_reporting.outbound_clicks) <>
     (select count(*) from public.clicks)
     or (select count(distinct session_id) from release_reporting.acquisition) <>
        (select count(*) from public.sessions) then
    raise exception 'Écart de volumes après rapprochement';
  end if;
end $$;
commit;

-- 2. require_release_on_sessions, après déploiement de track v6 et contrôle des valeurs.
begin;
set local lock_timeout = '5s';
alter table public.sessions alter column release_id set not null;
commit;

-- Exemple de filtre pour les clics attribués. Compter les visites séparément.
-- select campaign, music_part, creative, platform, count(*) as clicks
-- from release_reporting.outbound_clicks
-- where release_id = 'stay' and source is not null
-- group by campaign, music_part, creative, platform;
