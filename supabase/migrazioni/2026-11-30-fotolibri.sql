-- ============================================================================
--  GeppGo — i fotolibri (30 novembre 2026)
-- ============================================================================
--  COME SI USA: Supabase → SQL Editor → New query → incolla tutto questo
--  file → Run. Deve finire con «Success. No rows returned».
--  Si può rilanciare quante volte si vuole: crea solo quello che manca e
--  riscrive le regole sopra a quelle vecchie. Lo stesso testo sta in fondo a
--  supabase-schema.sql: rilanciare tutto lo schema va bene uguale, ed è la
--  strada più sicura se questo file desse un errore.
--
--  Fa una cosa: la tabella dei fotolibri (un libro per persona e per
--  viaggio), con le sue regole.
--
--  Finché non lo si lancia, l'app funziona lo stesso: il libro si fa, si
--  sfoglia e si stampa sul telefono, e «Condividi coi compagni» dice che per
--  ora non si può.
-- ============================================================================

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
