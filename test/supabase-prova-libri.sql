-- Prove sui fotolibri nel cloud (tabella libri).
--
-- Ognuno fa il suo libro di un viaggio. Le promesse che queste prove
-- tengono vere:
-- - il libro lo legge, lo scrive e lo cancella solo chi l'ha fatto;
-- - i compagni dello stesso viaggio lo leggono solo se l'autore l'ha
--   condiviso, e non lo cambiano mai;
-- - chi non e' nel viaggio non lo vede mai, nemmeno condiviso;
-- - l'admin del viaggio puo' togliere un libro condiviso (come le foto);
-- - chi esce dal viaggio smette di condividere il suo;
-- - se ne va col viaggio e con l'account.
--
-- Tre persone. Anna crea il viaggio (e ne e' admin). Bruno e' un compagno
-- di Anna. Carla e' un'estranea.

\set ON_ERROR_STOP on
\pset pager off

create temp table esito(n text, ok boolean, nota text);
create or replace function pg_temp.prova(p_nome text, p_ok boolean, p_nota text default '')
returns void language sql as $$ insert into esito values (p_nome, p_ok, p_nota); $$;

create or replace function pg_temp.sono(p_uid uuid) returns void
language plpgsql as $$
begin
  execute 'reset role';
  perform set_config('request.jwt.claim.sub', coalesce(p_uid::text,''), false);
  if p_uid is null then execute 'set role anon'; else execute 'set role authenticated'; end if;
end $$;
create or replace function pg_temp.torno_admin() returns void
language plpgsql as $$ begin execute 'reset role'; end $$;

truncate public.trips cascade;
delete from public.libri;
delete from auth.users;
insert into auth.users(id,email) values
  ('11111111-1111-1111-1111-111111111111','anna@x.it'),
  ('22222222-2222-2222-2222-222222222222','bruno@x.it'),
  ('33333333-3333-3333-3333-333333333333','carla@x.it');

do $$
declare
  anna  uuid := '11111111-1111-1111-1111-111111111111';
  bruno uuid := '22222222-2222-2222-2222-222222222222';
  carla uuid := '33333333-3333-3333-3333-333333333333';
  v_trip uuid; v_altro uuid; v_code text; v_n int; v_txt text;
begin

  -- ── il viaggio di Anna, con Bruno dentro; e uno di Carla ─────────────────
  perform pg_temp.sono(anna);
  insert into public.trips(owner, data) values (anna, '{"name":"Giappone"}'::jsonb)
    returning id, invite_code into v_trip, v_code;
  insert into public.trip_members(trip_id,user_id,member_name) values (v_trip, anna, 'Anna');
  perform pg_temp.torno_admin();
  perform pg_temp.sono(bruno); perform public.join_trip(v_trip, v_code); perform pg_temp.torno_admin();
  perform pg_temp.sono(carla);
  insert into public.trips(owner, data) values (carla, '{"name":"Islanda"}'::jsonb) returning id into v_altro;
  insert into public.trip_members(trip_id,user_id,member_name) values (v_altro, carla, 'Carla');
  perform pg_temp.torno_admin();

  -- ── Anna fa il suo libro, ancora non condiviso ───────────────────────────
  perform pg_temp.sono(anna);
  insert into public.libri(trip_id,autore,dati) values (v_trip, anna, '{"pagine":[{"id":"p1","tipo":"copertina"}],"t":1}');
  select count(*) into v_n from public.libri;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('chi ha l''account scrive e rilegge il suo libro', v_n = 1, v_n||' libri');

  perform pg_temp.sono(anna);
  insert into public.libri(trip_id,autore,dati) values (v_trip, anna, '{"pagine":[],"t":2}')
    on conflict (trip_id,autore) do update set dati = excluded.dati, aggiornato_il = now();
  select (dati->>'t') into v_txt from public.libri where trip_id = v_trip;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('e lo aggiorna sopra: un libro per persona e per viaggio', v_txt = '2', v_txt);

  perform pg_temp.sono(bruno);
  select count(*) into v_n from public.libri;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('un compagno non vede un libro non condiviso', v_n = 0, v_n||' libri visti');

  -- ── Anna lo condivide ────────────────────────────────────────────────────
  perform pg_temp.sono(anna);
  update public.libri set condiviso = true where trip_id = v_trip and autore = anna;
  perform pg_temp.torno_admin();

  perform pg_temp.sono(bruno);
  select count(*) into v_n from public.libri where autore = anna;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('condiviso, il compagno del viaggio lo vede', v_n = 1, v_n||' libri visti');

  perform pg_temp.sono(carla);
  select count(*) into v_n from public.libri;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('chi non e'' nel viaggio non lo vede, nemmeno condiviso', v_n = 0, v_n||' libri visti');

  perform pg_temp.sono(bruno);
  update public.libri set dati = '{"rubato":true}' where autore = anna;
  get diagnostics v_n = row_count;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('il compagno non lo cambia', v_n = 0, v_n||' righe cambiate');

  perform pg_temp.sono(bruno);
  begin
    insert into public.libri(trip_id,autore,dati) values (v_trip, anna, '{}')
      on conflict (trip_id,autore) do update set dati = excluded.dati;
    v_txt := 'PASSATA';
  exception when others then v_txt := 'respinta'; end;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('e non lo riscrive a nome di Anna, nemmeno passando dall''inserimento', v_txt = 'respinta', v_txt);

  perform pg_temp.sono(bruno);
  delete from public.libri where autore = anna;
  get diagnostics v_n = row_count;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('e non lo cancella (non e'' admin)', v_n = 0, v_n||' righe tolte');

  -- ── Bruno fa il suo ──────────────────────────────────────────────────────
  perform pg_temp.sono(bruno);
  insert into public.libri(trip_id,autore,dati,condiviso) values (v_trip, bruno, '{"pagine":[],"t":5}', true);
  select count(*) into v_n from public.libri;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('un compagno fa il suo libro dello stesso viaggio, e vede anche quello condiviso di Anna', v_n = 2, v_n||' libri');

  perform pg_temp.sono(carla);
  begin
    insert into public.libri(trip_id,autore,dati) values (v_trip, carla, '{}');
    v_txt := 'PASSATA';
  exception when others then v_txt := 'respinta'; end;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('non si fa un libro di un viaggio di altri', v_txt = 'respinta', v_txt);

  perform pg_temp.sono(null);
  begin
    perform count(*) from public.libri;
    v_txt := 'PASSATA';
  exception when others then v_txt := 'respinta'; end;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('senza account non si legge niente', v_txt = 'respinta', v_txt);

  perform pg_temp.sono(anna);
  begin
    insert into public.libri(trip_id,autore,dati) values (v_trip, anna, jsonb_build_object('x', repeat(md5(random()::text), 12000)))
      on conflict (trip_id,autore) do update set dati = excluded.dati;
    v_txt := 'PASSATA';
  exception when others then v_txt := 'respinta'; end;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('un libro non diventa un magazzino (oltre 256 KB no)', v_txt = 'respinta', v_txt);

  -- ── l'admin del viaggio toglie un libro condiviso ────────────────────────
  perform pg_temp.sono(anna);
  delete from public.libri where autore = bruno and trip_id = v_trip;
  get diagnostics v_n = row_count;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('l''admin del viaggio toglie un libro condiviso', v_n = 1, v_n||' righe tolte');

  perform pg_temp.sono(bruno);
  insert into public.libri(trip_id,autore,dati) values (v_trip, bruno, '{"pagine":[],"t":6}');
  perform pg_temp.torno_admin();
  perform pg_temp.sono(anna);
  delete from public.libri where autore = bruno and trip_id = v_trip;
  get diagnostics v_n = row_count;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('ma non uno che l''autore non ha condiviso (non lo vede nemmeno)', v_n = 0, v_n||' righe tolte');

  -- ── chi esce dal viaggio smette di condividere ───────────────────────────
  perform pg_temp.sono(bruno);
  update public.libri set condiviso = true where autore = bruno;
  perform pg_temp.torno_admin();
  perform pg_temp.sono(anna);
  perform public.togli_dal_viaggio(v_trip, bruno);
  select count(*) into v_n from public.libri where autore = bruno;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('tolto Bruno dal viaggio, Anna non vede piu'' il suo libro', v_n = 0, v_n||' libri di Bruno visti');

  select count(*) into v_n from public.libri where autore = bruno and not condiviso;
  perform pg_temp.prova('e il libro resta di Bruno, non condiviso', v_n = 1, v_n||'');

  perform pg_temp.sono(bruno);
  begin
    update public.libri set dati = '{"t":9}' where autore = bruno;
    get diagnostics v_n = row_count;
    v_txt := 'PASSATA ' || v_n;
  exception when others then v_txt := 'respinta'; end;
  perform pg_temp.torno_admin();
  perform pg_temp.prova('fuori dal viaggio non lo riscrive su quel viaggio', v_txt = 'respinta', v_txt);

  -- ── se ne va col viaggio e con l'account ─────────────────────────────────
  perform pg_temp.sono(carla);
  insert into public.libri(trip_id,autore,dati) values (v_altro, carla, '{"t":1}');
  perform pg_temp.torno_admin();
  delete from public.trips where id = v_trip;
  select count(*) into v_n from public.libri where trip_id = v_trip;
  perform pg_temp.prova('cancellando il viaggio spariscono i suoi libri', v_n = 0, v_n||' rimasti');

  perform pg_temp.sono(carla);
  perform public.elimina_account();
  perform pg_temp.torno_admin();
  select count(*) into v_n from public.libri where autore = carla;
  perform pg_temp.prova('cancellando l''account spariscono i suoi libri', v_n = 0, v_n||' rimasti');

end $$;

reset role;

select case when ok then '  OK  ' else ' FALLITO ' end || ' ' || n ||
       case when nota <> '' then '  — '||nota else '' end as "risultato"
from esito;
select count(*) filter (where ok) || '/' || count(*) || ' passati' as "totale" from esito;
select 'CI SONO PROVE FALLITE' as "attenzione" where exists(select 1 from esito where not ok);
