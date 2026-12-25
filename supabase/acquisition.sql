-- Inventaire sans données. Vérifier les tables alimentées par track avant migration.
select table_name, column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and column_name in ('session_id','release_id','platform','utm_source',
                      'utm_medium','utm_campaign','utm_content')
order by table_name, column_name;

-- Renseigner uniquement les tables réservées aux pages Petrichor, dont tout
-- l'historique sans release_id correspond à Stay. Exécuter avant les liens TOYK.
begin;
do $migration$
declare
  targets regclass[] := array[]::regclass[]; -- ex. array['public.sessions'::regclass]
  target regclass;
  view_name text;
begin
  if cardinality(targets) = 0 then
    raise exception 'Confirmer les tables de track dans targets';
  end if;
  foreach target in array targets loop
    select relname || '_acquisition' into strict view_name
    from pg_class where oid = target and relnamespace = 'public'::regnamespace
      and relkind = 'r';

    execute format('alter table %s add column if not exists release_id text', target);
    execute format('update %s set release_id = ''stay'' where release_id is null', target);

    -- Les valeurs brutes, dont utm_medium, restent intactes.
    execute format($view$
      create or replace view public.%I with (security_invoker = true) as
        select session_id, release_id,
          case when lower(trim(utm_source)) not in
            ('', 'unknown', 'inconnu', 'inconnue', 'null', '(not set)')
            then lower(trim(utm_source)) end as utm_source,
          nullif(trim(utm_campaign), '') as utm_campaign,
          nullif(trim(utm_content), '') as utm_content
        from %s
    $view$, view_name, target);
    execute format('revoke all on public.%I from public, anon, authenticated', view_name);
  end loop;
end
$migration$;
commit;
