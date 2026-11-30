-- ============================================================================
--  GeppGo — schema e permessi del database
-- ============================================================================
--  Questo file è la verità su com'è fatto il cloud di GeppGo. Prima viveva
--  solo dentro il pannello di Supabase: se quel progetto si perdeva non
--  restava niente per rifarlo, e nessuno poteva controllare se i permessi
--  fossero scritti bene. Ora sta qui, versionato insieme all'app.
--
--  COME SI USA: Supabase → SQL Editor → incolla tutto → Run.
--  Si può rilanciare quante volte si vuole: non distrugge niente e non
--  duplica niente (le tabelle si creano solo se mancano, le regole si
--  riscrivono sopra a quelle vecchie).
--
--  PERCHÉ I PERMESSI SONO LA PARTE IMPORTANTE
--  L'app chiede i viaggi così, senza nessun filtro:
--      sb.from('trips').select('*')
--  Non dice "dammi i miei": dice "dammi tutto", e si fida che sia il
--  database a consegnare solo quelli a cui hai diritto. Finché ogni gruppo
--  aveva il suo progetto separato era una fiducia a basso costo. Da quando
--  il progetto è uno solo per tutti, quelle poche righe di "policy" qui
--  sotto sono l'unica parete tra i dati di una persona e quelli di tutte
--  le altre. Vanno lette con attenzione, non copiate a fiducia.
-- ============================================================================


-- gen_random_uuid() e gen_random_bytes() per gli id e i codici invito
create extension if not exists pgcrypto;


-- ────────────────────────────────────────────────────────────────────────────
--  TABELLE
-- ────────────────────────────────────────────────────────────────────────────

--  Un viaggio. Tutto il contenuto (giorni, attività, spese, biglietti...)
--  sta dentro un unico jsonb: l'app lavora su quell'oggetto in memoria e lo
--  rimanda intero, quindi al database non serve conoscerne la forma. Restano
--  fuori dal json solo i campi che servono a decidere CHI può vederlo.
create table if not exists public.trips (
  id          uuid        primary key default gen_random_uuid(),
  owner       uuid        not null references auth.users(id) on delete cascade,
  data        jsonb       not null default '{}'::jsonb,
  -- Il codice invito lo genera il database, non l'app: così non può essere
  -- scelto da chi crea il viaggio e non è indovinabile. L'app lo rilegge
  -- subito dopo l'insert e lo mostra nel tasto Condividi.
  invite_code text        not null default encode(gen_random_bytes(9), 'hex'),
  updated_at  timestamptz not null default now(),
  updated_by  uuid,
  created_at  timestamptz not null default now()
);

--  Chi partecipa a quale viaggio. Una riga per (viaggio, account).
--
--  participant_id è BIGINT e non text di proposito: gli id dei partecipanti
--  li fa uid() dentro l'app, che restituisce un numero (Date.now() + caso).
--  L'app poi confronta con === per capire quale partecipante sei tu; se
--  questa colonna fosse text, il database restituirebbe "1756..." e il
--  confronto con 1756... sarebbe sempre falso: dopo ogni sincronizzazione
--  l'app non saprebbe più chi sei, e i conti delle spese ne risentirebbero.
--
--  ruolo dice cosa può fare questa persona dentro questo viaggio:
--    'admin'    — chi l'ha creato, e chiunque lui abbia promosso. Può
--                 eliminare il viaggio per tutti (con le cautele più sotto)
--                 e nominare altri admin.
--    'compagno' — costruisce la giornata insieme agli altri, ma non può
--                 far sparire il viaggio dai telefoni di nessuno.
--  Chi entra con un invito parte sempre come compagno.
create table if not exists public.trip_members (
  trip_id        uuid        not null references public.trips(id) on delete cascade,
  user_id        uuid        not null references auth.users(id)   on delete cascade,
  participant_id bigint,
  member_name    text,
  ruolo          text        not null default 'compagno'
                             check (ruolo in ('admin','compagno')),
  joined_at      timestamptz not null default now(),
  primary key (trip_id, user_id)
);

-- Per i database nati prima che i ruoli e la richiesta di eliminazione
-- esistessero: le colonne si aggiungono senza toccare quello che c'è già.
alter table public.trip_members add column if not exists ruolo text not null default 'compagno';
do $$ begin
  alter table public.trip_members add constraint trip_members_ruolo_ck check (ruolo in ('admin','compagno'));
exception when duplicate_object then null; end $$;

-- joined_at serve a elimina_account() per scegliere a chi lasciare il viaggio
-- (chi c'è da più tempo). Sulle tabelle già esistenti il "create table" non
-- l'aggiunge: va chiesto a parte, come per ruolo. Senza, la cancellazione
-- dell'account fallisce con "column m.joined_at does not exist" — ed è
-- successo, provando lo schema sul database vero invece che su uno vuoto.
alter table public.trip_members add column if not exists joined_at timestamptz not null default now();
alter table public.trips        add column if not exists created_at timestamptz not null default now();

-- Chi ha già creato dei viaggi era admin di fatto: lo diventa anche di nome.
update public.trip_members m set ruolo = 'admin'
  from public.trips t
 where t.id = m.trip_id and t.owner = m.user_id and m.ruolo <> 'admin';

--  Eliminare un viaggio per tutti, quando gli admin sono più di uno, non
--  succede al primo tocco: resta in sospeso finché un secondo admin non
--  conferma. Queste due colonne sono quella sospensione.
alter table public.trips add column if not exists canc_chiesta_da uuid;
alter table public.trips add column if not exists canc_chiesta_il timestamptz;

-- Le due domande che l'app fa più spesso: "i membri di questo account" e
-- "i viaggi di cui sono proprietario".
create index if not exists trip_members_user_idx on public.trip_members(user_id);
create index if not exists trips_owner_idx       on public.trips(owner);


-- ────────────────────────────────────────────────────────────────────────────
--  PULIZIA: via i permessi delle versioni precedenti
-- ────────────────────────────────────────────────────────────────────────────
--  Su un progetto vissuto i permessi si stratificano: se ne aggiunge uno,
--  poi lo si riscrive con un altro nome, e i vecchi restano sotto. Nel
--  progetto vero di GeppGo ce n'erano quindici, due generazioni sovrapposte
--  ("owner delete trips" accanto a "trips_delete_owner", e cosi' via).
--
--  Non e' una questione di ordine. In Postgres i permessi si SOMMANO: per
--  fare una cosa basta che UNO solo la conceda. Quindi un permesso vecchio
--  dimenticato riapre quello che qui sotto viene chiuso — e il caso peggiore
--  e' proprio il DELETE sui viaggi, che questo schema toglie a tutti apposta
--  per far rispettare la conferma del secondo admin. Lasciandolo li', la
--  conferma si salta con un DELETE diretto.
--
--  Si toglie tutto e si rimette solo quello che c'e' scritto qui: cosi' il
--  risultato dipende da questo file e non da cosa e' passato di li' prima.
--
--  Le tabelle sono TUTTE quelle che questo file governa, non solo le prime
--  due. Il motivo e' preciso: qui sotto si buttano via anche le funzioni
--  is_trip_member e is_trip_admin, e i permessi di foto, segnalazioni,
--  raccolte, dati personali (la valigia), link del calendario e fotolibri ci
--  si appoggiano. Lasciandoli in piedi, Postgres rifiuta di
--  togliere la funzione ("cannot drop function ... because other objects
--  depend on it") e il file si ferma a meta'.
--  Non e' un caso di scuola: succede la SECONDA volta che si lancia questo
--  file su un progetto vero, cioe' esattamente quello che c'e' scritto in
--  cima che si puo' fare. Per un po' non e' stato vero.
do $$
declare p record;
begin
  for p in select policyname, tablename from pg_policies
            where schemaname='public'
              and tablename in ('trips','trip_members','foto','segnalazioni','raccolte','dati_personali','calendari','libri')
  loop
    execute format('drop policy if exists %I on public.%I', p.policyname, p.tablename);
  end loop;
end;
$$;

--  Stesso discorso per le funzioni: se una versione precedente ne ha lasciata
--  una con gli stessi nomi ma parametri diversi, "create or replace" non la
--  sostituirebbe, ne creerebbe una seconda accanto — e la chiamata dall'app
--  diventerebbe ambigua. Si tolgono per nome, qualunque forma abbiano.
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as firma
             from pg_proc p join pg_namespace n on n.oid=p.pronamespace
            where n.nspname='public'
              and p.proname in ('join_trip','is_trip_member','is_trip_owner',
                                'is_trip_admin','elimina_viaggio',
                                'conferma_eliminazione','annulla_eliminazione',
                                'togli_dal_viaggio','elimina_account')
  loop
    execute format('drop function if exists %s', f.firma);
  end loop;
end;
$$;


-- ────────────────────────────────────────────────────────────────────────────
--  DUE AIUTANTI, PER NON MORDERSI LA CODA
-- ────────────────────────────────────────────────────────────────────────────
--  Il permesso di leggere un viaggio dipende da trip_members; se il permesso
--  su trip_members dipendesse a sua volta da trips, Postgres girerebbe in
--  tondo e fallirebbe ("infinite recursion detected in policy"). È l'errore
--  classico di questo tipo di schema.
--
--  Queste due funzioni sono SECURITY DEFINER: girano con i diritti di chi le
--  ha create, quindi leggono le tabelle senza far scattare di nuovo i
--  permessi, e il cerchio si spezza. Non espongono nulla: rispondono solo
--  sì/no su chi sta chiamando in quel momento (auth.uid()).

create or replace function public.is_trip_member(p_trip uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.trip_members m
    where m.trip_id = p_trip and m.user_id = auth.uid()
  );
$$;

create or replace function public.is_trip_admin(p_trip uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.trip_members m
    where m.trip_id = p_trip and m.user_id = auth.uid() and m.ruolo = 'admin'
  );
$$;

create or replace function public.is_trip_owner(p_trip uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.trips t
    where t.id = p_trip and t.owner = auth.uid()
  );
$$;


-- ────────────────────────────────────────────────────────────────────────────
--  ENTRARE IN UN VIAGGIO CON IL CODICE INVITO
-- ────────────────────────────────────────────────────────────────────────────
--  Chi riceve un invito non può ancora vedere il viaggio: non è membro, e
--  quindi non può nemmeno leggere il codice per confrontarlo. Il controllo
--  deve farlo il database al posto suo — ed è tutto quello che questa
--  funzione concede: se il codice combacia, ti iscrive; altrimenti no.
--  Non restituisce mai il viaggio, così non si può usare per indovinare
--  codici a tentativi leggendo le risposte.
create or replace function public.join_trip(p_trip uuid, p_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'serve un account';
  end if;

  if not exists (
    select 1 from public.trips t
    where t.id = p_trip and t.invite_code = p_code
  ) then
    raise exception 'codice non valido';
  end if;

  insert into public.trip_members (trip_id, user_id)
  values (p_trip, auth.uid())
  on conflict (trip_id, user_id) do nothing;
end;
$$;

-- Solo chi ha fatto l'accesso può provare a entrare: a chi non ha un account
-- la funzione non è nemmeno offerta.
revoke all on function public.join_trip(uuid, text) from public, anon;
grant execute on function public.join_trip(uuid, text) to authenticated;

revoke all on function public.is_trip_member(uuid) from public, anon;
revoke all on function public.is_trip_owner(uuid)  from public, anon;
revoke all on function public.is_trip_admin(uuid)  from public, anon;
grant execute on function public.is_trip_member(uuid) to authenticated;
grant execute on function public.is_trip_owner(uuid)  to authenticated;
grant execute on function public.is_trip_admin(uuid)  to authenticated;


-- ────────────────────────────────────────────────────────────────────────────
--  ELIMINARE UN VIAGGIO — a quattro mani quando gli admin sono più di uno
-- ────────────────────────────────────────────────────────────────────────────
--  Non esiste un DELETE diretto sui viaggi: la regola più sotto non lo
--  concede a nessuno. Si passa solo da qui, altrimenti basterebbe una
--  chiamata fatta a mano per saltare la conferma del secondo admin.
--
--  Con un solo admin il viaggio se ne va subito (l'avviso serio lo fa
--  l'app prima di arrivare qui). Con due o più resta in sospeso: chi ha
--  chiesto viene segnato, e serve che un ALTRO admin confermi. Chi ha
--  chiesto non può confermarsi da solo.

create or replace function public.elimina_viaggio(p_trip uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare n_admin int;
begin
  if auth.uid() is null then
    raise exception 'serve un account';
  end if;
  if not public.is_trip_admin(p_trip) then
    raise exception 'solo un admin puo eliminare il viaggio per tutti';
  end if;

  select count(*) into n_admin
    from public.trip_members where trip_id = p_trip and ruolo = 'admin';

  if n_admin <= 1 then
    delete from public.trips where id = p_trip;
    return 'eliminato';
  end if;

  update public.trips
     set canc_chiesta_da = auth.uid(), canc_chiesta_il = now()
   where id = p_trip;
  return 'in-attesa';
end;
$$;

create or replace function public.conferma_eliminazione(p_trip uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare chi uuid;
begin
  if not public.is_trip_admin(p_trip) then
    raise exception 'solo un admin puo confermare';
  end if;

  select canc_chiesta_da into chi from public.trips where id = p_trip;

  if chi is null then
    raise exception 'nessuna eliminazione in corso su questo viaggio';
  end if;
  -- Il senso di tutto il meccanismo: due teste, non una due volte.
  if chi = auth.uid() then
    raise exception 'la conferma deve venire da un altro admin';
  end if;

  delete from public.trips where id = p_trip;
end;
$$;

create or replace function public.annulla_eliminazione(p_trip uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_trip_admin(p_trip) then
    raise exception 'solo un admin puo annullare';
  end if;
  update public.trips
     set canc_chiesta_da = null, canc_chiesta_il = null
   where id = p_trip;
end;
$$;

revoke all on function public.elimina_viaggio(uuid)       from public, anon;
revoke all on function public.conferma_eliminazione(uuid) from public, anon;
revoke all on function public.annulla_eliminazione(uuid)  from public, anon;
grant execute on function public.elimina_viaggio(uuid)       to authenticated;
grant execute on function public.conferma_eliminazione(uuid) to authenticated;
grant execute on function public.annulla_eliminazione(uuid)  to authenticated;


-- ────────────────────────────────────────────────────────────────────────────
--  I PERMESSI (RLS) — la parete
-- ────────────────────────────────────────────────────────────────────────────

alter table public.trips        enable row level security;
alter table public.trip_members enable row level security;

-- Nessuno entra senza account: il ruolo "anon" (chi apre l'app senza aver
-- fatto l'accesso) non ha proprio i diritti sulle tabelle.
revoke all on public.trips        from anon;
revoke all on public.trip_members from anon;
grant select, insert, update, delete on public.trips        to authenticated;
grant select, insert, update, delete on public.trip_members to authenticated;

-- ── trips ───────────────────────────────────────────────────────────────────

-- LEGGERE: il viaggio è tuo, oppure sei stato invitato dentro.
drop policy if exists trips_select on public.trips;
create policy trips_select on public.trips
  for select to authenticated
  using (owner = auth.uid() or public.is_trip_member(id));

-- CREARE: puoi creare viaggi solo a nome tuo. Senza questo controllo si
-- potrebbero creare viaggi intestati ad altri.
drop policy if exists trips_insert on public.trips;
create policy trips_insert on public.trips
  for insert to authenticated
  with check (owner = auth.uid());

-- MODIFICARE: anche i compagni di viaggio, non solo chi l'ha creato — è il
-- senso dell'app: si costruisce la giornata in sei.
--
-- ATTENZIONE a cosa NON fa il "with check" qui sotto. In un UPDATE, "using"
-- guarda la riga vecchia e "with check" quella nuova: la riga vecchia, nel
-- with check, non è proprio disponibile. Quindi questa regola da sola NON
-- impedisce a un compagno di scriversi owner = sé stesso, perché a quel punto
-- "owner = auth.uid()" è vera e lo lascia passare — e da proprietario potrebbe
-- poi cancellare il viaggio a tutti. Le prove automatiche l'hanno beccato.
-- A tenere fermo il proprietario ci pensa il guardiano più sotto
-- (trips_campi_bloccati), che è l'unico posto in cui si può confrontare il
-- prima con il dopo.
drop policy if exists trips_update on public.trips;
create policy trips_update on public.trips
  for update to authenticated
  using      (owner = auth.uid() or public.is_trip_member(id))
  with check (owner = auth.uid() or public.is_trip_member(id));

-- CANCELLARE: nessuno, direttamente. Nemmeno chi l'ha creato.
-- Non è una svista: se il DELETE fosse concesso all'app, la conferma del
-- secondo admin si salterebbe con una chiamata fatta a mano. Si passa da
-- elimina_viaggio() / conferma_eliminazione(), che quella regola la fanno
-- rispettare. Un compagno che vuole togliersi il viaggio non cancella
-- niente: toglie la propria riga da trip_members ed esce.
drop policy if exists trips_delete on public.trips;

-- ── trip_members ────────────────────────────────────────────────────────────

-- LEGGERE: le proprie righe, e quelle dei compagni dei viaggi in cui sei.
-- Servono per mostrare chi è admin nella scheda delle persone. Fuori dai
-- tuoi viaggi non vedi niente: l'elenco di chi viaggia con chi non gira.
drop policy if exists members_select on public.trip_members;
create policy members_select on public.trip_members
  for select to authenticated
  using (user_id = auth.uid() or public.is_trip_member(trip_id));

-- ISCRIVERSI DA SÉ: solo al proprio viaggio, quello appena creato.
-- Senza la seconda condizione basterebbe indovinare l'id di un viaggio per
-- infilarcisi dentro: per entrare in quello di qualcun altro esiste
-- join_trip, che pretende il codice invito.
drop policy if exists members_insert on public.trip_members;
create policy members_insert on public.trip_members
  for insert to authenticated
  with check (user_id = auth.uid() and public.is_trip_owner(trip_id));

-- MODIFICARE: la propria riga (serve a dire "nel viaggio io sono questo
-- partecipante qui"), e — se sei admin — anche quella dei compagni, che è
-- il modo in cui si promuove qualcuno ad admin.
--
-- Da sola questa regola lascerebbe però a chiunque la possibilità di
-- scriversi ruolo = 'admin' sulla PROPRIA riga: è lo stesso inganno del
-- proprietario, che il with check non vede. Chi custodisce il ruolo è il
-- guardiano membri_ruolo_custodito, più sotto.
drop policy if exists members_update on public.trip_members;
create policy members_update on public.trip_members
  for update to authenticated
  using      (user_id = auth.uid() or public.is_trip_admin(trip_id))
  with check (user_id = auth.uid() or public.is_trip_admin(trip_id));

-- USCIRE: si toglie solo sé stessi.
drop policy if exists members_delete on public.trip_members;
create policy members_delete on public.trip_members
  for delete to authenticated
  using (user_id = auth.uid());


-- ────────────────────────────────────────────────────────────────────────────
--  IL GUARDIANO: tre campi che non si cambiano modificando un viaggio
-- ────────────────────────────────────────────────────────────────────────────
--  Le regole qui sopra dicono CHI può modificare un viaggio, ma non possono
--  dire QUALI campi. Questo è l'unico posto in cui si vede la riga com'era
--  prima (old) accanto a com'è diventata (new), e quindi l'unico in cui si
--  può impedire che un compagno di viaggio, con un normale aggiornamento, si
--  scriva proprietario e da lì cancelli il viaggio a tutti.
--
--  L'app non tocca mai questi tre campi: manda solo data, updated_at e
--  updated_by. Se un giorno un aggiornamento fallisce qui, è perché qualcosa
--  sta facendo quello che non dovrebbe.
create or replace function public.trips_campi_bloccati()
returns trigger
language plpgsql
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'l''id di un viaggio non si cambia';
  end if;

  -- Il proprietario non si cambia dall'app: e' il modo in cui un compagno
  -- proverebbe a intestarsi il viaggio degli altri. L'unico posto che puo'
  -- cambiarlo e' elimina_account(), quando passa il viaggio a chi resta invece
  -- di portarselo via - e quella gira con i diritti pieni, quindi qui dentro
  -- current_user non e' piu' 'authenticated'.
  if new.owner is distinct from old.owner and current_user in ('authenticated', 'anon') then
    raise exception 'il proprietario di un viaggio non si cambia';
  end if;

  -- La richiesta di eliminazione la muovono solo elimina_viaggio(),
  -- conferma_eliminazione() e annulla_eliminazione(). Quelle girano con i
  -- diritti di chi le ha create, quindi qui dentro current_user non è più
  -- "authenticated": è così che si distingue una chiamata regolare da un
  -- aggiornamento mandato a mano dall'app per cancellare la richiesta di
  -- un altro admin.
  if (new.canc_chiesta_da is distinct from old.canc_chiesta_da
      or new.canc_chiesta_il is distinct from old.canc_chiesta_il)
     and current_user in ('authenticated', 'anon') then
    raise exception 'la richiesta di eliminazione si muove solo dalle sue funzioni';
  end if;

  -- Il codice invito può rigenerarlo solo chi ha creato il viaggio: serve per
  -- chiudere fuori qualcuno a cui il codice vecchio è arrivato per sbaglio.
  -- Un compagno no, altrimenti potrebbe tagliare fuori gli altri.
  if new.invite_code is distinct from old.invite_code and auth.uid() <> old.owner then
    raise exception 'solo chi ha creato il viaggio può cambiarne il codice invito';
  end if;

  return new;
end;
$$;

drop trigger if exists trips_campi_bloccati_trg on public.trips;
create trigger trips_campi_bloccati_trg
  before update on public.trips
  for each row execute function public.trips_campi_bloccati();


-- ────────────────────────────────────────────────────────────────────────────
--  I TETTI DI SPESA DEL GRUPPO: li cambiano gli admin (miglioria 13a)
-- ────────────────────────────────────────────────────────────────────────────
--  Stanno dentro data: «tetto» (tutto il viaggio) e «tettoCat_<categoria>».
--  Le regole su trips dicono chi puo' modificare un viaggio - tutti i
--  compagni: spese e tappe le scrivono tutti - ma non quali campi.
--
--  Qui non si rifiuta niente: nello stesso aggiornamento c'e' anche quello
--  che un compagno ha tutto il diritto di mandare (una spesa, una tappa), e
--  rifiutarlo intero lo terrebbe fuori dal viaggio. Si rimettono i tetti
--  com'erano, e il resto passa.
--
--  E' un guardiano a se', separato da quello qui sopra, perche' si possa
--  posare anche da solo (supabase/migrazioni/2026-10-19-tetti-di-spesa.sql)
--  su un database che non ha tutte le colonne di adesso. Per lo stesso
--  motivo, se il controllo degli admin non si puo' fare (un database senza
--  i ruoli), lascia passare: un guardiano che si rompe fermerebbe ogni
--  aggiornamento di ogni viaggio, cioe' la sincronizzazione di tutti.
create or replace function public.trips_tetti_custoditi()
returns trigger
language plpgsql
as $$
declare
  k text;
  admin boolean;
begin
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;
  begin
    admin := public.is_trip_admin(old.id) or old.owner = auth.uid();
  exception when others then
    return new;
  end;
  if admin then
    return new;
  end if;
  for k in
    select c from (
      select jsonb_object_keys(coalesce(old.data, '{}'::jsonb)) as c
      union
      select jsonb_object_keys(coalesce(new.data, '{}'::jsonb))
      union
      select jsonb_object_keys(case when jsonb_typeof(old.data -> '_ct') = 'object' then old.data -> '_ct' else '{}'::jsonb end)
      union
      select jsonb_object_keys(case when jsonb_typeof(new.data -> '_ct') = 'object' then new.data -> '_ct' else '{}'::jsonb end)
    ) chiavi
    where c = 'tetto' or c like 'tettoCat\_%'
  loop
    if coalesce(old.data, '{}'::jsonb) ? k then
      new.data := jsonb_set(coalesce(new.data, '{}'::jsonb), array[k], old.data -> k);
    else
      new.data := coalesce(new.data, '{}'::jsonb) - k;
    end if;
    -- Anche l'ora della modifica (in _ct, vedi I CAMPI DEL VIAGGIO nell'app)
    -- torna quella di prima: un'ora nuova su un tetto rimasto com'era
    -- vincerebbe sulla modifica vera di un admin arrivata dopo, da un
    -- telefono rimasto senza rete.
    if jsonb_typeof(old.data -> '_ct') = 'object' and (old.data -> '_ct') ? k then
      new.data := jsonb_set(new.data, array['_ct'],
        (case when jsonb_typeof(new.data -> '_ct') = 'object' then new.data -> '_ct' else '{}'::jsonb end)
        || jsonb_build_object(k, old.data -> '_ct' -> k));
    elsif jsonb_typeof(new.data -> '_ct') = 'object' then
      new.data := jsonb_set(new.data, array['_ct'], (new.data -> '_ct') - k);
    end if;
  end loop;
  return new;
end;
$$;

drop trigger if exists trips_tetti_custoditi_trg on public.trips;
create trigger trips_tetti_custoditi_trg
  before update on public.trips
  for each row execute function public.trips_tetti_custoditi();


-- ────────────────────────────────────────────────────────────────────────────
--  IL GUARDIANO DEI RUOLI
-- ────────────────────────────────────────────────────────────────────────────
--  Chi entra: admin se sta creando il proprio viaggio, compagno in tutti gli
--  altri casi. Il ruolo non lo sceglie chi arriva — nemmeno passando per
--  join_trip con un codice valido.
create or replace function public.membri_ruolo_all_ingresso()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.trips t where t.id = new.trip_id and t.owner = new.user_id) then
    new.ruolo := 'admin';
  else
    new.ruolo := 'compagno';
  end if;
  return new;
end;
$$;

drop trigger if exists membri_ruolo_ingresso_trg on public.trip_members;
create trigger membri_ruolo_ingresso_trg
  before insert on public.trip_members
  for each row execute function public.membri_ruolo_all_ingresso();

--  E dopo: il ruolo lo cambia solo un admin di quel viaggio. Senza questo,
--  la regola members_update lascerebbe a chiunque la possibilità di
--  promuoversi da solo scrivendosi sulla propria riga — il with check vede
--  la riga nuova, dove "sono admin" è già vero, e la lascia passare.
--
--  In più: l'ultimo admin non si può togliere il ruolo. Un viaggio senza
--  nessun admin non lo potrebbe più eliminare nessuno, e resterebbe lì per
--  sempre sui telefoni di tutti.
create or replace function public.membri_ruolo_custodito()
returns trigger
language plpgsql
as $$
declare n_admin int;
begin
  if new.trip_id is distinct from old.trip_id or new.user_id is distinct from old.user_id then
    raise exception 'una iscrizione non si sposta su un altro viaggio o un altro account';
  end if;

  if new.ruolo is distinct from old.ruolo then
    if not public.is_trip_admin(old.trip_id) then
      raise exception 'solo un admin del viaggio puo cambiare i ruoli';
    end if;

    if old.ruolo = 'admin' and new.ruolo <> 'admin' then
      select count(*) into n_admin
        from public.trip_members where trip_id = old.trip_id and ruolo = 'admin';
      if n_admin <= 1 then
        raise exception 'un viaggio deve restare con almeno un admin';
      end if;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists membri_ruolo_custodito_trg on public.trip_members;
create trigger membri_ruolo_custodito_trg
  before update on public.trip_members
  for each row execute function public.membri_ruolo_custodito();

--  Uscire da un viaggio è sempre permesso — tranne all'ultimo admin, che
--  lascerebbe il viaggio orfano sui telefoni degli altri, senza più nessuno
--  in grado di eliminarlo. Prima promuove qualcuno, o lo elimina lui.
create or replace function public.membri_ultimo_admin_non_esce()
returns trigger
language plpgsql
as $$
declare n_admin int;
begin
  -- Quando è il viaggio intero a sparire, le iscrizioni se ne vanno con lui
  -- per forza: qui non c'è niente da difendere. A quel punto la riga in
  -- trips è già stata tolta, ed è così che si riconosce il caso.
  if not exists (select 1 from public.trips where id = old.trip_id) then
    return old;
  end if;

  if old.ruolo = 'admin' then
    select count(*) into n_admin
      from public.trip_members where trip_id = old.trip_id and ruolo = 'admin';
    if n_admin <= 1 then
      raise exception 'sei l''unico admin: prima nomina un altro admin, oppure elimina il viaggio';
    end if;
  end if;

  return old;
end;
$$;

drop trigger if exists membri_ultimo_admin_trg on public.trip_members;
create trigger membri_ultimo_admin_trg
  before delete on public.trip_members
  for each row execute function public.membri_ultimo_admin_non_esce();


-- ════════════════════════════════════════════════════════════════════════════
--  LE FOTO DEL DIARIO
-- ════════════════════════════════════════════════════════════════════════════
--  Le foto stavano solo dentro il telefono: cambi telefono e le perdi. Da qui
--  vanno anche nel cloud — ma le foto sono la cosa piu' delicata che un'app
--  possa custodire, quindi la parte che segue e' fatta piu' di limiti che di
--  funzioni.
--
--  Il principio che regge tutto: GeppGo non e' un posto dove si pubblica.
--  Una foto vive dentro un viaggio e la vedono soltanto le persone di quel
--  viaggio. Non esiste una bacheca, non esiste una ricerca, non esiste un
--  indirizzo pubblico. Un gruppo chiuso di sei amici che si conoscono non e'
--  un canale di distribuzione, ed e' questa la difesa piu' solida che ci sia:
--  vale piu' di qualsiasi controllo messo dopo.
--
--  Il resto sono i meccanismi che la legge chiede a chi ospita contenuti
--  altrui (DSA, Reg. UE 2022/2065, art. 16) e che l'App Store pretende alla
--  linea guida 1.2: poter essere avvisati, poter rimuovere, sapere chi ha
--  caricato cosa.

--  Il magazzino delle foto. Non e' pubblico: senza permesso non si legge
--  niente, nemmeno conoscendo l'indirizzo esatto.
--
--  Due limiti che valgono piu' di molto codice: accetta SOLO immagini JPEG e
--  SOLO fino a 12 MB. Chi provasse a caricare altro - un video, un archivio,
--  un file qualsiasi travestito - viene respinto qui, prima ancora che i
--  permessi entrino in gioco.
--
--  Il tetto era 4 MB, e bastava finche' l'app rimpiccioliva tutto a 1000
--  pixel. Ora la qualita' si sceglie, e al massimo (4096 pixel) una foto puo'
--  arrivare a qualche megabyte: con 4 MB verrebbe respinta proprio la foto a
--  cui si tiene di piu'. Dodici lasciano margine restando lontanissimi da
--  qualunque cosa che non sia una fotografia.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-viaggi', 'foto-viaggi', false, 12582912, array['image/jpeg'])
on conflict (id) do update
  set public             = false,
      file_size_limit    = 12582912,
      allowed_mime_types = array['image/jpeg'];

--  Il registro: chi ha caricato cosa, quando e in quale viaggio. Serve a
--  rispondere a una segnalazione e, se mai servisse, a un'autorita'. Senza
--  questo, una foto nel magazzino e' un file senza storia.
create table if not exists public.foto (
  id          uuid        primary key default gen_random_uuid(),
  trip_id     uuid        not null references public.trips(id) on delete cascade,
  caricata_da uuid        not null references auth.users(id)   on delete cascade,
  giorno      date,
  percorso    text        not null unique,
  creata_il   timestamptz not null default now(),
  -- Una foto bloccata sparisce dalla vista di tutti restando nel registro:
  -- si toglie l'accesso senza cancellare la traccia di cosa e' successo.
  bloccata    boolean     not null default false,
  bloccata_il timestamptz
);
create index if not exists foto_trip_idx on public.foto(trip_id);
create index if not exists foto_chi_idx  on public.foto(caricata_da);

--  L'indirizzo della miniatura, accanto a quello della foto piena.
--
--  Prima ogni telefono si scaricava ogni foto di ogni viaggio a grandezza
--  naturale, per sempre: con l'"Alta" sono circa 1,5 MB a foto, e un viaggio
--  di sei persone con duecento foto voleva dire trecento megabyte scaricati
--  da ognuno per guardare una striscia di immagini alta sessanta pixel.
--  Adesso viaggia la miniatura - una quarantina di kilobyte - e la foto
--  piena si scarica solo quando qualcuno la apre davvero.
--
--  Sta fuori dal create table apposta: chi ha gia' lanciato lo schema una
--  volta la colonna non ce l'ha, e "create table if not exists" non torna
--  indietro ad aggiungerla. E' vuota per le foto caricate prima di oggi: per
--  quelle l'app continua a scaricare la foto piena, come faceva.
alter table public.foto add column if not exists percorso_mini text;

--  Le segnalazioni. E' il canale con cui si viene a sapere: chi ospita non
--  risponde di quello che non sa, ma risponde di quello che sa e lascia li'.
--  Averlo, e tenerlo funzionante, e' meta' della tutela.
--
--  percorso_copia tiene l'indirizzo del file anche dopo che la foto e' stata
--  cancellata: una segnalazione che perde l'oggetto di cui parla non serve a
--  niente ne' a chi indaga ne' a chi deve difendersi.
create table if not exists public.segnalazioni (
  id             uuid        primary key default gen_random_uuid(),
  foto_id        uuid        references public.foto(id) on delete set null,
  trip_id        uuid,
  percorso_copia text,
  segnalata_da   uuid        references auth.users(id) on delete set null,
  motivo         text        not null
                 check (motivo in ('minori','illegale','violenza','privacy','altro')),
  nota           text,
  creata_il      timestamptz not null default now(),
  stato          text        not null default 'aperta'
                 check (stato in ('aperta','chiusa'))
);
create index if not exists segn_stato_idx on public.segnalazioni(stato, creata_il);

-- Per i database in cui le segnalazioni sparivano insieme a chi le aveva
-- fatte: adesso restano, senza piu' il nome di chi ha segnalato.
--
-- Non e' un dettaglio. Una persona che cancella il proprio account ha diritto
-- che i suoi dati se ne vadano, ma una segnalazione su un contenuto grave non
-- e' un suo dato: e' la traccia di una cosa successa, e serve a chi deve
-- rispondere di quel contenuto. Sparendo insieme all'account, chiunque
-- avrebbe potuto far pulizia segnalando e poi cancellandosi.
do $$ begin
  alter table public.segnalazioni alter column segnalata_da drop not null;
  alter table public.segnalazioni drop constraint if exists segnalazioni_segnalata_da_fkey;
  alter table public.segnalazioni
    add constraint segnalazioni_segnalata_da_fkey
    foreign key (segnalata_da) references auth.users(id) on delete set null;
exception when others then null; end $$;

alter table public.foto         enable row level security;
alter table public.segnalazioni enable row level security;
revoke all on public.foto         from anon;
revoke all on public.segnalazioni from anon;
grant select, insert, delete on public.foto         to authenticated;
grant select, insert         on public.segnalazioni to authenticated;

-- Chi e' del viaggio vede le foto del viaggio. Le bloccate non le vede
-- nessuno, nemmeno chi le aveva caricate.
drop policy if exists foto_select on public.foto;
create policy foto_select on public.foto
  for select to authenticated
  using (public.is_trip_member(trip_id) and not bloccata);

-- Si carica solo a nome proprio e solo nei viaggi di cui si fa parte.
drop policy if exists foto_insert on public.foto;
create policy foto_insert on public.foto
  for insert to authenticated
  with check (caricata_da = auth.uid() and public.is_trip_member(trip_id));

-- Si cancella la propria, oppure - se sei admin del viaggio - quella di
-- chiunque: e' il "poter rimuovere" che l'App Store pretende e che serve a
-- dar seguito a una segnalazione senza aspettare nessuno.
drop policy if exists foto_delete on public.foto;
create policy foto_delete on public.foto
  for delete to authenticated
  using (caricata_da = auth.uid() or public.is_trip_admin(trip_id));

-- Nessuno modifica una riga del registro dall'app: niente policy di UPDATE.
-- Bloccare una foto e' un gesto di chi amministra il servizio, non un tasto
-- che sta dentro l'app.
drop policy if exists foto_update on public.foto;

-- Segnalare puo' chiunque sia nel viaggio, a nome proprio.
drop policy if exists segn_insert on public.segnalazioni;
create policy segn_insert on public.segnalazioni
  for insert to authenticated
  with check (segnalata_da = auth.uid());

-- Si rivedono solo le proprie: una segnalazione non e' un cartello appeso
-- addosso a qualcuno, e chi viene segnalato non deve poterlo scoprire da qui.
drop policy if exists segn_select on public.segnalazioni;
create policy segn_select on public.segnalazioni
  for select to authenticated
  using (segnalata_da = auth.uid());


-- ── i file veri, dentro il magazzino ────────────────────────────────────────
--  Il percorso di ogni file e' "<id del viaggio>/<id della foto>.jpg", e
--  quello della sua miniatura "<id del viaggio>/<id della foto>-mini.jpg".
--  La prima cartella dice a quale viaggio appartiene, ed e' su quella che si
--  decide chi puo' leggerlo: la miniatura sta nella stessa cartella della
--  foto proprio per questo, cosi' e' protetta dalle stesse regole senza
--  doverne scrivere di nuove.
--
--  Il confronto e' fatto fra testo e testo, non convertendo la cartella in
--  uuid: un file con un nome storto farebbe fallire la conversione e, con
--  essa, il permesso di tutti gli altri.
drop policy if exists foto_file_select on storage.objects;
create policy foto_file_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'foto-viaggi'
    and exists (
      select 1 from public.trip_members m
      where m.user_id = auth.uid()
        and m.trip_id::text = (storage.foldername(name))[1]
    )
  );

drop policy if exists foto_file_insert on storage.objects;
create policy foto_file_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'foto-viaggi'
    and owner = auth.uid()
    and exists (
      select 1 from public.trip_members m
      where m.user_id = auth.uid()
        and m.trip_id::text = (storage.foldername(name))[1]
    )
  );

drop policy if exists foto_file_delete on storage.objects;
create policy foto_file_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'foto-viaggi'
    and (
      owner = auth.uid()
      or exists (
        select 1 from public.trip_members m
        where m.user_id = auth.uid() and m.ruolo = 'admin'
          and m.trip_id::text = (storage.foldername(name))[1]
      )
    )
  );

-- Un file caricato non si riscrive: si cancella e se ne mette un altro. Cosi'
-- il registro non puo' raccontare una foto diversa da quella che c'e'.
drop policy if exists foto_file_update on storage.objects;


-- ────────────────────────────────────────────────────────────────────────────
--  A RACCOLTA
-- ────────────────────────────────────────────────────────────────────────────
--  Sei persone in una citta' che non conoscono, e bisogna ripartire. Chi
--  organizza schiaccia un tasto e sul telefono degli altri arriva "Marco
--  chiama a raccolta", col punto dove sta e la strada per arrivarci. E' la
--  cosa che in viaggio si fa venti volte al giorno a voce, urlando, o con
--  otto messaggi che nessuno legge.
--
--  Qui dentro finisce una posizione, e le posizioni sono la cosa piu'
--  delicata che ci sia. Percio' e' fatta cosi', e non altrimenti:
--
--  - e' la posizione di CHI CHIAMA, non di chi riceve. Nessuno viene
--    localizzato: uno dice dove sta, gli altri decidono se andarci.
--  - e' presa in QUELL'ISTANTE, quando si schiaccia il tasto. Non c'e' niente
--    che segua nessuno nel tempo, e non c'e' nessuna riga che si aggiorni:
--    una chiamata si fa, non si modifica (nessuna policy di update).
--  - la puo' fare solo un ADMIN del viaggio. Non e' un tasto che chiunque usa
--    per far correre gli altri.
--  - SCADE. Dopo due ore il database non la mostra piu' a nessuno, ed e' la
--    regola di lettura a dirlo - non la buona volonta' dell'app.
create table if not exists public.raccolte (
  id          uuid             primary key default gen_random_uuid(),
  trip_id     uuid             not null references public.trips(id) on delete cascade,
  chiamata_da uuid             not null references auth.users(id)   on delete cascade,
  -- Il nome di chi chiama viaggia con la chiamata: chi la riceve deve poter
  -- leggere "Marco chiama a raccolta" anche prima che l'elenco dei compagni
  -- sia arrivato.
  nome        text,
  lat         double precision not null,
  lng         double precision not null,
  nota        text,
  creata_il   timestamptz      not null default now(),
  scade_il    timestamptz      not null default now() + interval '2 hours'
);
create index if not exists raccolte_trip_idx on public.raccolte(trip_id);

--  Le due ore non sono un valore di partenza che si puo' riscrivere: sono un
--  limite. Senza questo, chi chiama potrebbe mettere una scadenza fra un anno
--  e lasciare in giro per un anno il posto dove si trovava - e la privacy
--  policy direbbe una cosa falsa. Sta in un blocco a parte perche' su un
--  database dove la tabella c'e' gia' il create non tornerebbe ad aggiungerlo.
do $$
begin
  alter table public.raccolte
    add constraint raccolte_scadenza check (scade_il <= creata_il + interval '2 hours');
exception
  when duplicate_object then null;  -- c'e' gia': va bene cosi'
end;
$$;

alter table public.raccolte enable row level security;
revoke all on public.raccolte from anon;
grant select, insert, delete on public.raccolte to authenticated;

-- La leggono i compagni di quel viaggio, e solo finche' non e' scaduta. La
-- scadenza sta qui dentro apposta: se un giorno l'app si dimenticasse di
-- controllarla, la posizione resterebbe comunque invisibile.
drop policy if exists racc_select on public.raccolte;
create policy racc_select on public.raccolte
  for select to authenticated
  using (
    scade_il > now()
    and exists (
      select 1 from public.trip_members m
      where m.trip_id = raccolte.trip_id and m.user_id = auth.uid()
    )
  );

-- La fa un admin, a nome proprio. "A nome proprio" non e' un dettaglio:
-- senza, chiunque potrebbe mandare in giro una chiamata firmata da un altro.
drop policy if exists racc_insert on public.raccolte;
create policy racc_insert on public.raccolte
  for insert to authenticated
  with check (
    chiamata_da = auth.uid()
    and exists (
      select 1 from public.trip_members m
      where m.trip_id = raccolte.trip_id and m.user_id = auth.uid()
        and m.ruolo = 'admin'
    )
  );

-- Si annulla: chi l'ha fatta, o un altro admin. Una chiamata partita per
-- sbaglio deve potersi ritirare subito, senza aspettare due ore.
drop policy if exists racc_delete on public.raccolte;
create policy racc_delete on public.raccolte
  for delete to authenticated
  using (
    chiamata_da = auth.uid()
    or exists (
      select 1 from public.trip_members m
      where m.trip_id = raccolte.trip_id and m.user_id = auth.uid()
        and m.ruolo = 'admin'
    )
  );

-- Una chiamata non si riscrive: se il punto cambia, se ne fa un'altra. Cosi'
-- nessuna riga puo' diventare un puntino che si muove.
drop policy if exists racc_update on public.raccolte;


-- ── togliere qualcuno dal viaggio ───────────────────────────────────────────
--  Un admin puo' rimuovere un compagno. Serve al viaggio (chi non parte piu')
--  e serve alla tutela: e' il "poter bloccare chi si comporta male" che l'App
--  Store chiede alla linea guida 1.2. Fuori dal viaggio, quella persona non
--  vede piu' niente - ne' foto ne' altro.
--
--  Un admin non si puo' togliere da solo un altro admin: fra pari non si
--  decide a maggioranza di uno. Prima gli si toglie il ruolo, e per farlo
--  bisogna essere d'accordo di fatto.
create or replace function public.togli_dal_viaggio(p_trip uuid, p_utente uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_trip_admin(p_trip) then
    raise exception 'solo un admin puo togliere qualcuno dal viaggio';
  end if;
  if p_utente = auth.uid() then
    raise exception 'per uscire tu usa il tasto per uscire dal viaggio';
  end if;
  if exists (select 1 from public.trip_members m
             where m.trip_id = p_trip and m.user_id = p_utente and m.ruolo = 'admin') then
    raise exception 'e'' un altro admin: prima togligli il ruolo';
  end if;
  delete from public.trip_members where trip_id = p_trip and user_id = p_utente;
end;
$$;

revoke all on function public.togli_dal_viaggio(uuid, uuid) from public, anon;
grant execute on function public.togli_dal_viaggio(uuid, uuid) to authenticated;


-- ════════════════════════════════════════════════════════════════════════════
--  CANCELLARE IL PROPRIO ACCOUNT
-- ════════════════════════════════════════════════════════════════════════════
--  Apple lo pretende da ogni app in cui ci si registra: si deve poter
--  cancellare l'account da dentro l'app, non scrivendo una mail. E' anche il
--  diritto alla cancellazione che il GDPR riconosce a chiunque.
--
--  La parte difficile non e' cancellare: e' NON portarsi via i viaggi degli
--  altri. Le tabelle hanno "on delete cascade" sul proprietario, quindi
--  togliere l'utente e basta cancellerebbe i viaggi che ha creato - anche
--  quelli dove altre cinque persone stanno ancora viaggiando. Sarebbe un modo
--  perfetto per far sparire il viaggio a tutti per ripicca.
--
--  Quindi, viaggio per viaggio:
--    - se non c'e' nessun altro dentro, il viaggio se ne va insieme a te;
--    - se c'e' qualcun altro, il viaggio resta a loro. Se eri l'admin, il
--      ruolo passa a chi c'era prima (a un altro admin, se c'e'); se eri il
--      proprietario, passa la proprieta'.
--
--  Le tue foto se ne vanno anche dai telefoni dei compagni: sono roba tua, e
--  cancellare l'account vuol dire cancellarle. L'app toglie i file dal
--  magazzino prima di chiamare qui.
--
--  Le segnalazioni che hai fatto restano, senza piu' il tuo nome: vedi sopra.
create or replace function public.elimina_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  io         uuid := auth.uid();
  v_trip     uuid;
  successore uuid;
begin
  if io is null then
    raise exception 'serve un account';
  end if;

  for v_trip in
      select id from public.trips where owner = io
      union
      select trip_id from public.trip_members where user_id = io
  loop
    -- Chi resta, e a chi tocca: prima un altro admin, se c'e'; altrimenti chi
    -- e' nel viaggio da piu' tempo.
    select m.user_id into successore
      from public.trip_members m
     where m.trip_id = v_trip and m.user_id <> io
     order by (m.ruolo = 'admin') desc, m.joined_at asc
     limit 1;

    if successore is null then
      delete from public.trips where id = v_trip;
    else
      if exists (select 1 from public.trip_members
                  where trip_id = v_trip and user_id = io and ruolo = 'admin') then
        update public.trip_members set ruolo = 'admin'
         where trip_id = v_trip and user_id = successore;
      end if;
      if exists (select 1 from public.trips where id = v_trip and owner = io) then
        update public.trips set owner = successore where id = v_trip;
      end if;
    end if;
  end loop;

  delete from public.foto        where caricata_da = io;
  -- Anche le chiamate a raccolta fatte da te: dentro c'e' un posto in cui sei
  -- stato, e cancellare l'account vuol dire cancellare anche quello.
  delete from public.raccolte    where chiamata_da = io;
  delete from public.trip_members where user_id    = io;
  delete from auth.users         where id          = io;
end;
$$;

revoke all on function public.elimina_account() from public, anon;
grant execute on function public.elimina_account() to authenticated;


-- ────────────────────────────────────────────────────────────────────────────
--  AGGIORNAMENTI IN TEMPO REALE
-- ────────────────────────────────────────────────────────────────────────────
--  L'app resta in ascolto sui viaggi (canale 'trips-rt') per vedere comparire
--  le modifiche dei compagni senza ricaricare. Realtime rispetta le regole
--  qui sopra: ognuno riceve solo gli avvisi sui viaggi che può leggere.
do $$
begin
  alter publication supabase_realtime add table public.trips;
exception
  when duplicate_object then null;  -- già inclusa: va bene così
end;
$$;

--  E sulle chiamate a raccolta, che senza il tempo reale non servirebbero a
--  niente: una chiamata che arriva dopo dieci minuti e' gente che ti aspetta
--  in piazza.
do $$
begin
  alter publication supabase_realtime add table public.raccolte;
exception
  when duplicate_object then null;
end;
$$;

-- ────────────────────────────────────────────────────────────────────────────
--  LA MEMORIA CONDIVISA DELLE RICERCHE «QUI INTORNO»
-- ────────────────────────────────────────────────────────────────────────────
--  Overpass e Nominatim sono tenuti su da volontari, e le loro regole dicono
--  che un'app diffusa non deve chiamarli da ogni telefono. Con l'app sullo
--  store sarebbero migliaia di telefoni alla stessa porta, e la porta si
--  chiude — per tutti.
--
--  Qui si tiene la risposta UNA VOLTA SOLA, per tutti. Chi cerca un bagno a
--  Muggiò dopo di te non fa nessuna chiamata: legge la tua. In una città dove
--  l'app la usano in cento, le chiamate verso l'esterno non sono cento: una.
--
--  Dentro non c'è NIENTE di nessuno. La chiave è l'impronta della domanda, e
--  la domanda arriva col centro già arrotondato a circa duecento metri dal
--  telefono che la fa: non c'è chi ha chiesto, non c'è quando l'ha chiesto
--  lui, non c'è dove fosse di preciso. È un pezzo di mappa pubblica messo da
--  parte, non un registro di movimenti.
create table if not exists public.vicini_cache (
  chiave   text primary key,          -- impronta SHA-256 della domanda
  risposta jsonb not null,            -- quello che ha risposto Overpass
  quando   timestamptz not null default now()
);

--  Per fare pulizia delle righe vecchie senza leggere tutta la tabella.
create index if not exists vicini_cache_quando on public.vicini_cache (quando);

--  NESSUNO CI ARRIVA DA FUORI. Le regole sono accese e non c'è nessuna
--  politica che permetta qualcosa: né chi non ha fatto l'accesso né chi l'ha
--  fatto può leggere o scrivere qui. L'unica che ci entra è la funzione
--  `vicini`, che gira sul server con la chiave di servizio e salta le regole
--  per come è fatto Postgres.
--  Il motivo non è il segreto — sono pezzi di mappa pubblica — è che una
--  tabella scrivibile da fuori diventa il posto dove qualcuno scarica quello
--  che vuole a spese nostre.
alter table public.vicini_cache enable row level security;

--  Le righe vecchie si buttano. Senza questo la tabella cresce per sempre, e
--  una mappa di tre mesi fa non serve a nessuno.
create or replace function public.pulisci_vicini_cache()
returns void language sql security definer set search_path = public as $$
  delete from public.vicini_cache where quando < now() - interval '30 days';
$$;


-- ════════════════════════════════════════════════════════════════════════════
--  LA VALIGIA E LE IMPOSTAZIONI, PRIVATE
-- ════════════════════════════════════════════════════════════════════════════
--  La valigia è personale: non sta dentro il viaggio, che vedono tutti i
--  compagni. Prima restava su un telefono solo, e cambiando telefono
--  spariva. Qui ognuno tiene la sua, e le impostazioni che sono sue e non
--  del telefono (il navigatore, la qualità delle foto, gli avvisi, il tema,
--  il proprio nome).
--
--  Una riga per cosa: chiave = 'impostazioni', oppure 'valigia:<id del
--  viaggio>', oppure 'tetto:<id del viaggio>' (il proprio tetto di spesa,
--  dalla miglioria 13a). Dentro, il contenuto con l'ora di ogni modifica:
--  l'app unisce due telefoni voce per voce, e al database non serve
--  conoscerne la forma.
--
--  Fatta così, e non altrimenti:
--  - ogni riga è di una persona sola, e solo lei la legge e la scrive. Non
--    c'è nessuna regola che apra le righe ai compagni di viaggio;
--  - una valigia si lega solo a un viaggio di cui si fa parte;
--  - se ne va da sola: cancellando l'account (on delete cascade dagli
--    utenti, quindi anche da elimina_account) e cancellando il viaggio;
--  - non è un magazzino: una riga non supera i 256 KB.
create table if not exists public.dati_personali (
  user_id       uuid        not null default auth.uid()
                            references auth.users(id) on delete cascade,
  chiave        text        not null,
  trip_id       uuid        references public.trips(id) on delete cascade,
  dati          jsonb       not null default '{}'::jsonb,
  aggiornato_il timestamptz not null default now(),
  primary key (user_id, chiave),
  constraint dati_personali_chiave check (
    (chiave = 'impostazioni' and trip_id is null)
    or (trip_id is not null and chiave in ('valigia:' || trip_id::text, 'tetto:' || trip_id::text))
  ),
  constraint dati_personali_peso check (pg_column_size(dati) <= 262144)
);
create index if not exists dati_personali_trip_idx on public.dati_personali(trip_id);

-- Dalla miglioria 13a la tabella tiene anche il tetto di spesa di ognuno, uno
-- per viaggio ('tetto:<id del viaggio>'): e' privato come la valigia. Il
-- vincolo si rifa' da capo perche' su un database che la tabella ce l'ha
-- gia', «create table if not exists» qui sopra non lo cambierebbe.
alter table public.dati_personali drop constraint if exists dati_personali_chiave;
alter table public.dati_personali add constraint dati_personali_chiave check (
  (chiave = 'impostazioni' and trip_id is null)
  or (trip_id is not null and chiave in ('valigia:' || trip_id::text, 'tetto:' || trip_id::text))
);

alter table public.dati_personali enable row level security;
revoke all on public.dati_personali from anon;
grant select, insert, update, delete on public.dati_personali to authenticated;

-- LEGGERE: solo le proprie righe.
drop policy if exists pers_select on public.dati_personali;
create policy pers_select on public.dati_personali
  for select to authenticated
  using (user_id = auth.uid());

-- SCRIVERE: a nome proprio, e la valigia solo di un viaggio in cui si è.
-- Senza la seconda condizione si potrebbe appendere una riga a un viaggio
-- altrui, solo per sapere se quell'id esiste.
drop policy if exists pers_insert on public.dati_personali;
create policy pers_insert on public.dati_personali
  for insert to authenticated
  with check (user_id = auth.uid()
              and (trip_id is null or public.is_trip_member(trip_id)));

drop policy if exists pers_update on public.dati_personali;
create policy pers_update on public.dati_personali
  for update to authenticated
  using      (user_id = auth.uid())
  with check (user_id = auth.uid()
              and (trip_id is null or public.is_trip_member(trip_id)));

drop policy if exists pers_delete on public.dati_personali;
create policy pers_delete on public.dati_personali
  for delete to authenticated
  using (user_id = auth.uid());


-- ════════════════════════════════════════════════════════════════════════════
--  IL CALENDARIO CHE SI AGGIORNA (miglioria 13b)
-- ════════════════════════════════════════════════════════════════════════════
--  Il calendario del telefono si iscrive a un indirizzo e lo riscarica da
--  solo, ogni tanto: le tappe cambiate nel viaggio cambiano anche li'.
--  Quell'indirizzo lo serve la funzione «calendario»
--  (supabase/functions/calendario), e il calendario del telefono non manda
--  nessuna chiave: la protezione e' il codice dentro il link, lungo e a caso.
--  Chi ha il link vede l'itinerario, e l'app lo dice.
--
--  Fatta cosi', e non altrimenti:
--  - un codice per persona e per viaggio: ognuno ha il suo link, e spegnere
--    il proprio non spegne quello degli altri;
--  - il codice lo sceglie il database, mai il telefono (due gen_random_uuid:
--    244 bit a caso), e non si cambia: un link nuovo e' una riga nuova;
--  - ognuno vede, crea e cancella solo le sue righe, e solo per un viaggio di
--    cui fa parte; della riga si cambia solo la lingua del calendario;
--  - uscendo dal viaggio il link smette di funzionare: la funzione che lo
--    legge controlla ogni volta che la persona sia ancora dentro, e in piu'
--    la riga se ne va (calendari_fuori);
--  - se ne va col viaggio e con l'account;
--  - dalla tabella si legge solo per codice, e solo dalla funzione: chi ha la
--    chiave pubblica dell'app non puo' chiamare calendario_per_codice.
create table if not exists public.calendari (
  codice    text        primary key,
  user_id   uuid        not null default auth.uid()
                        references auth.users(id) on delete cascade,
  trip_id   uuid        not null references public.trips(id) on delete cascade,
  lingua    text        not null default 'it'
                        check (lingua in ('it', 'en', 'es', 'fr', 'pt')),
  creato_il timestamptz not null default now(),
  constraint calendari_uno unique (user_id, trip_id)
);
create index if not exists calendari_trip_idx on public.calendari(trip_id);

-- Il codice e l'ora li mette il database, qualunque cosa mandi il telefono:
-- un codice scelto da fuori potrebbe essere corto, o uguale a uno che
-- qualcuno ha visto. La persona invece no: chi ne manda un'altra viene
-- respinto dalla regola qui sotto, invece di ritrovarsi un link suo senza
-- averlo chiesto.
create or replace function public.calendari_codice()
returns trigger
language plpgsql
as $$
begin
  new.codice := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  new.creato_il := now();
  return new;
end;
$$;
drop trigger if exists calendari_codice_trg on public.calendari;
create trigger calendari_codice_trg
  before insert on public.calendari
  for each row execute function public.calendari_codice();

alter table public.calendari enable row level security;
revoke all on public.calendari from anon, authenticated;
grant select, insert, delete on public.calendari to authenticated;
grant update (lingua) on public.calendari to authenticated;

drop policy if exists cal_select on public.calendari;
create policy cal_select on public.calendari
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists cal_insert on public.calendari;
create policy cal_insert on public.calendari
  for insert to authenticated
  with check (user_id = auth.uid() and public.is_trip_member(trip_id));

drop policy if exists cal_update on public.calendari;
create policy cal_update on public.calendari
  for update to authenticated
  using      (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists cal_delete on public.calendari;
create policy cal_delete on public.calendari
  for delete to authenticated
  using (user_id = auth.uid());

-- Chi esce dal viaggio (da solo, o tolto da un admin) perde il suo link.
create or replace function public.calendari_fuori()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.calendari where trip_id = old.trip_id and user_id = old.user_id;
  return old;
end;
$$;
drop trigger if exists calendari_fuori_trg on public.trip_members;
create trigger calendari_fuori_trg
  after delete on public.trip_members
  for each row execute function public.calendari_fuori();

-- Quello che la funzione «calendario» legge: il viaggio di quel codice, se
-- il codice c'e' e chi l'ha fatto e' ancora nel viaggio. Altrimenti niente,
-- e la funzione risponde «non c'e'» (sbagliato, spento o uscito: la
-- risposta e' la stessa, e non dice quale dei tre).
create or replace function public.calendario_per_codice(p_codice text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object('trip_id', t.id, 'lingua', c.lingua, 'data', t.data, 'aggiornato_il', t.updated_at)
    from public.calendari c
    join public.trips t on t.id = c.trip_id
   where c.codice = p_codice
     and exists (select 1 from public.trip_members m
                  where m.trip_id = c.trip_id and m.user_id = c.user_id);
$$;
revoke all on function public.calendario_per_codice(text) from public;
do $$ begin
  revoke all on function public.calendario_per_codice(text) from anon, authenticated;
  -- su Supabase la funzione la chiama con la sua chiave di servizio; nel
  -- database delle prove quel ruolo non c'e'
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.calendario_per_codice(text) to service_role;
  end if;
end $$;


-- ════════════════════════════════════════════════════════════════════════════
--  I FOTOLIBRI
-- ════════════════════════════════════════════════════════════════════════════
--  Ognuno fa il suo libro di un viaggio: le pagine, le foto scelte (solo le
--  loro chiavi: le foto stanno nel magazzino delle foto, con le loro regole)
--  e le frasi. Il libro si puo' far vedere ai compagni del viaggio.
--
--  Fatta cosi', e non altrimenti:
--  - una riga per persona e per viaggio;
--  - ognuno legge, scrive e cancella solo il suo libro, e lo lega solo a un
--    viaggio di cui fa parte;
--  - i compagni dello stesso viaggio leggono un libro solo se l'autore l'ha
--    condiviso (condiviso = true); chi non e' nel viaggio non lo vede mai;
--  - l'admin del viaggio puo' togliere un libro condiviso, come con le foto:
--    e' il modo di dare seguito a una segnalazione senza aspettare nessuno;
--  - chi esce dal viaggio (da solo, o tolto da un admin) smette di
--    condividere il suo (libri_fuori): il libro resta suo;
--  - se ne va col viaggio e con l'account;
--  - non e' un magazzino: una riga non supera i 256 KB.
create table if not exists public.libri (
  trip_id       uuid        not null references public.trips(id) on delete cascade,
  autore        uuid        not null default auth.uid()
                            references auth.users(id) on delete cascade,
  dati          jsonb       not null default '{}'::jsonb,
  condiviso     boolean     not null default false,
  aggiornato_il timestamptz not null default now(),
  primary key (trip_id, autore),
  constraint libri_peso check (pg_column_size(dati) <= 262144)
);
create index if not exists libri_autore_idx on public.libri(autore);

alter table public.libri enable row level security;
revoke all on public.libri from anon;
grant select, insert, update, delete on public.libri to authenticated;

-- LEGGERE: il proprio, e quelli condivisi dei viaggi in cui si è.
drop policy if exists libri_select on public.libri;
create policy libri_select on public.libri
  for select to authenticated
  using (autore = auth.uid() or (condiviso and public.is_trip_member(trip_id)));

-- SCRIVERE: solo il proprio, e solo per un viaggio in cui si è.
drop policy if exists libri_insert on public.libri;
create policy libri_insert on public.libri
  for insert to authenticated
  with check (autore = auth.uid() and public.is_trip_member(trip_id));

drop policy if exists libri_update on public.libri;
create policy libri_update on public.libri
  for update to authenticated
  using      (autore = auth.uid())
  with check (autore = auth.uid() and public.is_trip_member(trip_id));

-- CANCELLARE: il proprio; o, da admin del viaggio, uno condiviso.
drop policy if exists libri_delete on public.libri;
create policy libri_delete on public.libri
  for delete to authenticated
  using (autore = auth.uid() or (condiviso and public.is_trip_admin(trip_id)));

-- Chi esce dal viaggio smette di condividere il suo libro.
create or replace function public.libri_fuori()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.libri set condiviso = false
   where trip_id = old.trip_id and autore = old.user_id and condiviso;
  return old;
end;
$$;
drop trigger if exists libri_fuori_trg on public.trip_members;
create trigger libri_fuori_trg
  after delete on public.trip_members
  for each row execute function public.libri_fuori();
