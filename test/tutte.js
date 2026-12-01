#!/usr/bin/env node
/* Lancia tutte le prove di GeppGo e dice come è andata.
 *
 * Prima ogni prova si lanciava a mano, una per volta, ricordandosi quali
 * esistevano. Funziona finché c'è qualcuno che se le ricorda tutte — cioè
 * finché non ci si dimentica, che è il momento in cui una prova serviva.
 *
 *   npm test              tutte
 *   npm run test:app      solo quelle sull'app (servono Node e Chromium)
 *   npm run test:db       solo quelle sul database (serve Postgres)
 *
 * Su GitHub le prove dell'app girano in parti, insieme (vedi LE PARTI qui
 * sotto e .github/workflows/prove.yml):
 *
 *   node test/tutte.js --solo-app --parte 2/4 --esito esiti/lavoro-2.json
 *   node test/tutte.js --riassunto esiti --attese app,db
 *
 * Le prove sul database vogliono un Postgres. Si dice dove sta con le
 * variabili di sempre (PGHOST, PGPORT, PGUSER, PGDATABASE): se non risponde,
 * quelle prove vengono saltate e detto chiaramente, invece di far finta che
 * sia andato tutto bene.
 *
 * Su una macchina di sviluppo saltare va bene. Sui server delle prove
 * automatiche no: li' un Postgres configurato male passerebbe verde senza che
 * i permessi siano mai stati controllati, che e' peggio di una prova rossa
 * perche' non lo si viene a sapere. Percio' li' si mette PROVE_TUTTE=1, e una
 * prova saltata conta come una prova andata male.
 */
const pretendiTutte = !!process.env.PROVE_TUTTE;
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const QUI = __dirname;
const soloApp = process.argv.includes('--solo-app');
const soloDb  = process.argv.includes('--solo-db');
const opzione = nome => { const i = process.argv.indexOf(nome); return i >= 0 ? process.argv[i + 1] : null; };

/* LE PARTI (dicembre 2026). Su GitHub la batteria intera durava 102 minuti
   su un limite di 120: con la prossima funzione grossa non ci sarebbe piu'
   stata. Le prove dell'app si dividono in parti che girano insieme, ognuna
   su una macchina sua: `--parte 2/4` fa la seconda di quattro. Le parti si
   fanno con le durate misurate su GitHub (test/durate.json, in secondi): la
   prova piu' lunga va alla parte che ha meno lavoro, poi la seguente, e cosi'
   via, perche' le parti finiscano insieme. Una prova nuova, che nelle durate
   non c'e', conta DURATA_IGNOTA finche' le durate non si rifanno (le stampa
   --riassunto). Ogni prova sta in una parte sola e tutte stanno in qualcuna:
   lo garantisce il modo in cui si fanno, e lo controlla --riassunto, che
   legge l'esito di ogni parte (--esito) e vuole ogni prova una volta sola.
   La sintassi e i percorsi a mano li guarda la prima parte, e basta. */
const DURATA_IGNOTA = 90;
function lePartiDi(file, n) {
  let durate = {};
  try { durate = JSON.parse(fs.readFileSync(path.join(QUI, 'durate.json'), 'utf8')); } catch (e) {}
  const dura = f => { const d = durate[f.replace(/^prova-|\.js$/g, '')]; return typeof d === 'number' ? d : DURATA_IGNOTA; };
  const ordine = file.slice().sort((a, b) => dura(b) - dura(a) || a.localeCompare(b));
  const pile = Array.from({ length: n }, () => ({ s: 0, file: [] }));
  for (const f of ordine) { const p = pile.reduce((m, x) => x.s < m.s ? x : m); p.s += dura(f); p.file.push(f); }
  return pile.map(p => ({ stimati: p.s, file: p.file.sort() }));
}
let parte = null;
if (opzione('--parte')) {
  const m = /^(\d+)\/(\d+)$/.exec(opzione('--parte'));
  if (!m || +m[1] < 1 || +m[1] > +m[2]) { console.log('--parte vuole «k/n», per esempio 2/4'); process.exit(2); }
  parte = { k: +m[1], n: +m[2] };
}
const senzaSintassi = process.argv.includes('--senza-sintassi') || (parte && parte.k > 1);
const fileEsito = opzione('--esito');
const inizio = Date.now();

const V = '\x1b[32m', R = '\x1b[31m', G = '\x1b[90m', B = '\x1b[1m', Z = '\x1b[0m';
const esiti = [];

function titolo(t) { console.log(`\n${B}${t}${Z}`); }

/* Ogni prova stampa in fondo "N/M passati": è l'unica cosa che serve leggere
   da fuori. Se non c'è, qualcosa è andato storto prima di arrivare in fondo. */
function conta(uscita) {
  /* Il totale è l'ultimo: una prova può citarne un'altra nelle sue note
     (prova-cloud-personale scrive il «18/18 passati» del database), e
     prendendo il primo che capitava si stampava quello al posto suo. */
  const tutti = [...uscita.matchAll(/(\d+)\/(\d+) passati/g)];
  const m = tutti[tutti.length - 1];
  return m ? { passate: +m[1], tutte: +m[2] } : null;
}

function riga(nome, esito, nota, altro = {}) {
  if (esito === 'saltata' && pretendiTutte) {
    esito = 'male';
    nota += ' — e qui non si puo\' saltare (PROVE_TUTTE)';
  }
  const segno = esito === 'ok' ? `${V}✓${Z}` : esito === 'saltata' ? `${G}–${Z}` : `${R}✗${Z}`;
  console.log(`  ${segno} ${nome.padEnd(26)} ${nota}`);
  esiti.push(Object.assign({ nome, esito, nota }, altro));
}

// ── le prove sull'app ───────────────────────────────────────────────────────
function proveApp() {
  const tutteLeProve = fs.readdirSync(QUI)
    .filter(f => /^prova-.*\.js$/.test(f))
    .sort();
  let file = tutteLeProve;
  if (parte) {
    const pp = lePartiDi(tutteLeProve, parte.n);
    file = pp[parte.k - 1].file;
    titolo(`Le prove sull'app, parte ${parte.k} di ${parte.n}: ${file.length} su ${tutteLeProve.length} (stimati ${Math.round(pp[parte.k - 1].stimati / 60)} minuti)`);
  } else titolo("Le prove sull'app");
  for (const f of file) {
    const nome = f.replace(/^prova-|\.js$/g, '');
    const t0 = Date.now();
    const res = spawnSync(process.execPath, [path.join(QUI, f)], {
      encoding: 'utf8', timeout: 15 * 60 * 1000,
      env: Object.assign({}, process.env)
    });
    const uscita = (res.stdout || '') + (res.stderr || '');
    const c = conta(uscita), altro = { file: f, secondi: Math.round((Date.now() - t0) / 1000), passate: c ? c.passate : null, tutte: c ? c.tutte : null };
    if (res.status === 0 && c) riga(nome, 'ok', `${c.passate}/${c.tutte}`, altro);
    else {
      const falliti = uscita.split('\n').filter(l => l.includes('FALLITO'));
      riga(nome, 'male', c ? `${c.passate}/${c.tutte}` : 'non è arrivata in fondo', altro);
      /* Quando la prova non arriva in fondo si stampa molto di piu': sei
         righe di coda mostravano il nome dell'errore e non che cosa lo aveva
         causato, e da un guasto sul server delle prove - dove non si puo'
         rilanciare a mano - quelle sei righe non bastavano a capire niente. */
      const dettaglio = falliti.length ? falliti.slice(0, 10)
                                       : uscita.trim().split('\n').slice(-40);
      dettaglio.forEach(l => console.log(`      ${G}${l.replace(/\s+$/, '')}${Z}`));
    }
  }
}

// ── le prove sul database ───────────────────────────────────────────────────
function psql(args, opz = {}) {
  return spawnSync('psql', ['-v', 'ON_ERROR_STOP=1', '-q'].concat(args),
    Object.assign({ encoding: 'utf8' }, opz));
}

function postgresRisponde() {
  const r = spawnSync('psql', ['-tAc', 'select 1'], { encoding: 'utf8' });
  return r.status === 0 && /1/.test(r.stdout || '');
}

function proveDb() {
  titolo('Le prove sul database');

  if (spawnSync('psql', ['--version'], { encoding: 'utf8' }).status !== 0) {
    riga('(tutte)', 'saltata', 'psql non è installato');
    return;
  }
  if (!postgresRisponde()) {
    riga('(tutte)', 'saltata',
      `Postgres non risponde su ${process.env.PGHOST || 'host di sistema'}:${process.env.PGPORT || 5432}`);
    return;
  }

  /* Si riparte sempre da vuoto: una prova che eredita lo stato di quella
     prima non dice niente di affidabile. */
  const prep = psql(['-c', 'drop schema if exists storage cascade; drop schema public cascade; ' +
                           'create schema public; grant usage on schema public to anon, authenticated;']);
  if (prep.status !== 0) {
    // I ruoli anon/authenticated non ci sono ancora al primo giro: si crea
    // l'ambiente finto e si riprova.
    psql(['-c', 'drop schema if exists storage cascade; drop schema public cascade; create schema public;']);
  }
  const amb = psql(['-f', path.join(QUI, 'supabase-ambiente-finto.sql')]);
  if (amb.status !== 0) {
    riga('(tutte)', 'male', 'non riesco a preparare il finto Supabase');
    console.log(`      ${G}${(amb.stderr || '').trim().split('\n').slice(0, 4).join('\n      ')}${Z}`);
    return;
  }
  psql(['-c', 'grant usage on schema public to anon, authenticated;']);

  const schema = psql(['-f', path.join(QUI, '..', 'supabase-schema.sql')]);
  if (schema.status !== 0) {
    riga('schema', 'male', 'lo schema non si applica');
    console.log(`      ${G}${(schema.stderr || '').trim().split('\n').slice(0, 6).join('\n      ')}${Z}`);
    return;
  }
  riga('schema', 'ok', 'si applica su un database vuoto');

  const file = fs.readdirSync(QUI).filter(f => /^supabase-prova-.*\.sql$/.test(f)).sort();
  for (const f of file) {
    const nome = f.replace(/^supabase-prova-|\.sql$/g, '');
    const res = spawnSync('psql', ['-q', '-f', path.join(QUI, f)], { encoding: 'utf8' });
    const uscita = (res.stdout || '') + (res.stderr || '');
    const c = conta(uscita), altro = { file: f, db: true, passate: c ? c.passate : null, tutte: c ? c.tutte : null };
    const falliti = uscita.split('\n').filter(l => l.includes('FALLITO'));
    if (c && falliti.length === 0) riga(nome, 'ok', `${c.passate}/${c.tutte}`, altro);
    else {
      riga(nome, 'male', c ? `${c.passate}/${c.tutte}` : 'non è arrivata in fondo', altro);
      (falliti.length ? falliti : uscita.trim().split('\n').slice(-5))
        .slice(0, 8).forEach(l => console.log(`      ${G}${l.trim()}${Z}`));
    }
  }

  /* Lo schema non serve solo su un database vuoto: deve posarsi su quello
     vero, che ha già dei dati e magari dei permessi vecchi sotto. È il caso
     che ha già fatto trovare due guasti seri, quindi si prova sempre. */
  titolo('E lo schema sul database vero, non solo su uno vuoto');
  psql(['-c', 'drop schema if exists storage cascade; drop schema public cascade; create schema public;']);
  psql(['-f', path.join(QUI, 'supabase-ambiente-finto.sql')]);
  psql(['-c', 'grant usage on schema public to anon, authenticated;']);
  const comEra = psql(['-f', path.join(QUI, 'supabase-com-era.sql')]);
  if (comEra.status !== 0) { riga('aggiornamento', 'saltata', 'non riesco a ricostruire il database di prima'); return; }
  const sopra = psql(['-f', path.join(QUI, '..', 'supabase-schema.sql')]);
  if (sopra.status !== 0) {
    riga('aggiornamento', 'male', 'lo schema non si posa sul database di prima');
    console.log(`      ${G}${(sopra.stderr || '').trim().split('\n').slice(0, 6).join('\n      ')}${Z}`);
    return;
  }
  let tutteBene = true;
  for (const f of file) {
    const res = spawnSync('psql', ['-q', '-f', path.join(QUI, f)], { encoding: 'utf8' });
    const uscita = (res.stdout || '') + (res.stderr || '');
    if (!conta(uscita) || uscita.includes('FALLITO')) {
      tutteBene = false;
      riga(f.replace(/^supabase-prova-|\.sql$/g, '') + ' (aggiornato)', 'male',
        (conta(uscita) || { passate: '?', tutte: '?' }).passate + '/' + (conta(uscita) || {}).tutte);
    }
  }
  if (tutteBene) riga('aggiornamento', 'ok', 'si posa sul database vero, e regge');

  /* E si rilancia. In cima al file c'è scritto che si può fare quante volte
     si vuole, ed è l'istruzione che riceve chi deve aggiornare il progetto
     vero — ma per un po' non era vero: al secondo giro la pulizia provava a
     togliere is_trip_member mentre i permessi delle foto ci si appoggiavano,
     e il file si fermava a metà lasciando il database scoperto.
     Non lo prendeva nessuna prova, perché tutte partivano da un database
     dove quel file non era ancora passato. Qui si prova la cosa vera: due
     volte di fila, sullo stesso database. */
  const dinuovo = psql(['-f', path.join(QUI, '..', 'supabase-schema.sql')]);
  if (dinuovo.status !== 0) {
    riga('rilanciabile', 'male', 'al secondo lancio si rompe');
    console.log(`      ${G}${(dinuovo.stderr || '').trim().split('\n').slice(0, 6).join('\n      ')}${Z}`);
    return;
  }
  const terzo = psql(['-f', path.join(QUI, '..', 'supabase-schema.sql')]);
  if (terzo.status !== 0) { riga('rilanciabile', 'male', 'al terzo lancio si rompe'); return; }
  /* E dopo i rilanci i permessi devono essere ancora quelli giusti: un file
     che gira senza errori ma lascia il database aperto sarebbe peggio. */
  let reggeAncora = true;
  for (const f of file) {
    const res = spawnSync('psql', ['-q', '-f', path.join(QUI, f)], { encoding: 'utf8' });
    const uscita = (res.stdout || '') + (res.stderr || '');
    if (!conta(uscita) || uscita.includes('FALLITO')) {
      reggeAncora = false;
      riga(f.replace(/^supabase-prova-|\.sql$/g, '') + ' (rilanciato)', 'male',
        (conta(uscita) || { passate: '?', tutte: '?' }).passate + '/' + (conta(uscita) || {}).tutte);
    }
  }
  if (reggeAncora) riga('rilanciabile', 'ok', 'tre lanci di fila, e i permessi reggono');
}

// ── e la sintassi dell'app, che è la prova più veloce che ci sia ────────────
function proveSintassi() {
  /* Con APP_URL le prove girano su un'altra copia (quella senza commenti
     che va online, Layout 3): la sintassi si guarda su quella. */
  const altrove = /^file:\/\//.test(process.env.APP_URL || '') ? decodeURIComponent(process.env.APP_URL.slice(7)) : '';
  const file = altrove || path.join(QUI, '..', 'Index 2.1.html');
  titolo("La sintassi dell'app" + (altrove ? ' (' + path.relative(path.join(QUI, '..'), altrove) + ')' : ''));
  const html = fs.readFileSync(file, 'utf8');
  const blocchi = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)];
  let rotti = 0;
  blocchi.forEach((b, i) => {
    try { new Function(b[1]); }
    catch (e) { rotti++; console.log(`      ${G}blocco ${i}: ${e.message}${Z}`); }
  });
  riga('Index 2.1.html', rotti ? 'male' : 'ok',
    rotti ? `${rotti} blocchi con errori` : `${blocchi.length} blocchi, nessun errore`);
}

/* ── e che nessuna prova sappia a memoria dov'è il progetto ────────────────
   Sei prove avevano scritto dentro "file:///home/user/GeppGo/...": giravano
   qui e fallivano sul server delle prove automatiche, dove il progetto sta
   altrove. Nessuno se n'era accorto perché in locale passavano. Il percorso
   si chiede a test/browser.js (APP, RADICE) e basta. */
function proveNienteScorciatoie() {
  const colpevoli = [];
  fs.readdirSync(QUI).filter(f => /^prova-.*\.js$/.test(f)).forEach(f => {
    const src = fs.readFileSync(path.join(QUI, f), 'utf8');
    /* Non solo /home e /Users: anche /tmp e /var. Due prove scrivevano le
       loro immagini dentro la cartella di lavoro di UNA sessione
       (/tmp/claude-0/...), che su qualunque altra macchina non esiste — e la
       guardia non le vedeva, perche' guardava solo le cartelle delle persone.
       Per le immagini c'e' cartellaFoto() in browser.js. */
    if (/file:\/\/\/|['"`]\/(home|Users|tmp|var)\//.test(src)) colpevoli.push(f);
  });
  riga('niente percorsi a mano', colpevoli.length ? 'male' : 'ok',
    colpevoli.length ? colpevoli.join(', ') : 'tutte passano da browser.js');
}

/* ── il riassunto delle parti ───────────────────────────────────────────────
   Il lavoro che su GitHub aspetta tutte le parti legge i loro esiti
   (--esito) e guarda che ogni prova sia girata una volta sola, che non ne
   manchi nessuna, che sia andata bene; e dice quanto e' durata ogni parte e
   quanti controlli ha fatto la batteria. Con --attese si dice cosa ci deve
   essere: le prove dell'app (app) e quelle sul database (db). */
function riassunto(cartella, attese) {
  titolo('Le parti');
  let file = [];
  try { file = fs.readdirSync(cartella).filter(f => /\.json$/.test(f)).sort(); } catch (e) {}
  const parti = file.map(f => { try { return JSON.parse(fs.readFileSync(path.join(cartella, f), 'utf8')); } catch (e) { return { rotto: f }; } });
  const rotti = parti.filter(p => p.rotto);
  const viste = {}, male = [], minuti = s => (s / 60).toFixed(1).replace('.', ',');
  let controlli = 0, prove = 0, piuLunga = 0;
  parti.filter(p => !p.rotto).forEach(p => {
    const app = p.esiti.filter(e => e.file && !e.db), db = p.esiti.filter(e => e.db);
    const c = p.esiti.reduce((n, e) => n + (e.tutte || 0), 0);
    controlli += c; prove += app.length + db.length; piuLunga = Math.max(piuLunga, p.secondi || 0);
    p.esiti.filter(e => e.file).forEach(e => { (viste[e.file] = viste[e.file] || []).push(p.nome); });
    p.esiti.filter(e => e.esito !== 'ok').forEach(e => male.push(`${p.nome}: ${e.nome} ${e.nota || ''}`));
    console.log(`  ${p.nome.padEnd(22)} ${String(app.length + db.length).padStart(3)} prove  ${minuti(p.secondi || 0).padStart(5)} minuti  ${String(c).padStart(5)} controlli`);
  });
  const deve = [];
  if (/app/.test(attese)) deve.push(...fs.readdirSync(QUI).filter(f => /^prova-.*\.js$/.test(f)));
  if (/db/.test(attese)) deve.push(...fs.readdirSync(QUI).filter(f => /^supabase-prova-.*\.sql$/.test(f)));
  const mancano = deve.filter(f => !viste[f]), doppie = Object.keys(viste).filter(f => viste[f].length > 1);
  /* e la sintassi dell'app e i percorsi a mano, guardati una volta (dalla
     prima parte) */
  const sempre = /app/.test(attese) ? ['Index 2.1.html', 'niente percorsi a mano'] : [];
  const unaVolta = sempre.filter(n => parti.filter(p => !p.rotto).reduce((k, p) => k + p.esiti.filter(e => e.nome === n).length, 0) !== 1);
  /* le durate vere, per rifare test/durate.json quando le parti si
     sbilanciano (e per le prove nuove, che li' non ci sono ancora) */
  const durate = {};
  parti.filter(p => !p.rotto).forEach(p => p.esiti.filter(e => e.file && !e.db && e.secondi != null).forEach(e => { durate[e.nome] = e.secondi; }));
  let note = {};
  try { note = JSON.parse(fs.readFileSync(path.join(QUI, 'durate.json'), 'utf8')); } catch (e) {}
  const nuove = Object.keys(durate).filter(n => note[n] == null);
  console.log('');
  console.log(`  ${prove} prove, ${controlli} controlli; la parte più lunga ${minuti(piuLunga)} minuti`);
  if (nuove.length) console.log(`  ${G}prove che in test/durate.json non ci sono ancora: ${nuove.map(n => n + ' ' + durate[n] + ' s').join(', ')}${Z}`);
  const problemi = [];
  if (rotti.length) problemi.push('esiti illeggibili: ' + rotti.map(p => p.rotto).join(', '));
  if (!parti.length) problemi.push('nessun esito in ' + cartella);
  if (mancano.length) problemi.push('prove che non sono girate: ' + mancano.join(', '));
  if (doppie.length) problemi.push('prove girate due volte: ' + doppie.join(', '));
  if (unaVolta.length) problemi.push('non guardati una volta sola: ' + unaVolta.join(', '));
  if (male.length) problemi.push('prove con qualcosa che non va: ' + male.join('; '));
  if (problemi.length) { problemi.forEach(x => console.log(`  ${R}✗${Z} ${x}`)); process.exit(1); }
  console.log(`  ${V}✓${Z} ogni prova è girata una volta sola, e tutte bene`);
  process.exit(0);
}

// ── via ─────────────────────────────────────────────────────────────────────
if (opzione('--riassunto')) riassunto(opzione('--riassunto'), opzione('--attese') || 'app,db');
if (!senzaSintassi) {
  proveSintassi();
  proveNienteScorciatoie();
}
if (!soloDb) proveApp();
if (!soloApp) proveDb();

/* l'esito di questa parte, per il riassunto */
if (fileEsito) {
  fs.mkdirSync(path.dirname(path.resolve(fileEsito)), { recursive: true });
  const nome = process.env.NOME_PARTE || (parte ? `parte ${parte.k} di ${parte.n}` : soloDb ? 'database' : 'tutte');
  fs.writeFileSync(fileEsito, JSON.stringify({ nome, parte, secondi: Math.round((Date.now() - inizio) / 1000), esiti }, null, 1));
}

const male = esiti.filter(e => e.esito === 'male');
const saltate = esiti.filter(e => e.esito === 'saltata');
console.log('');
if (male.length) {
  console.log(`${R}${B}${male.length} prove con qualcosa che non va:${Z} ${male.map(e => e.nome).join(', ')}`);
  process.exit(1);
}
console.log(`${V}${B}Tutto a posto${Z} — ${esiti.length - saltate.length} prove passate` +
  (saltate.length ? `, ${saltate.length} saltate` : ''));
