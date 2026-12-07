/* DENTRO FINCHE' NON SI ESCE (dicembre 2026).

   Preparando il fotolibro sull'iPhone (l'app sulla Home) compariva la
   schermata di accesso. Il perche', nel codice di supabase-js: all'avvio il
   biglietto d'accesso (dura un'ora) se e' scaduto si rinnova, e se il
   rinnovo non riesce per la rete o per il tempo la libreria risponde
   «nessuna sessione» (la sessione resta nel telefono): l'app la prendeva
   per un'uscita. E un rinnovo che trova troppe richieste (429) o, al posto
   del server, la pagina di una rete d'albergo, la libreria lo prende per un
   no e toglie la sessione dal telefono. iPhone ricarica la pagina quando la
   chiude per la memoria, e dopo un'ora in tasca: proprio quando il
   biglietto e' scaduto.

   Qui WebKit (il motore di Safari) fa l'iPhone: 390 × 844, densita' 3, il
   tocco. supabase-js e' quello vero, la stessa versione dell'app; finto e'
   il server delle sessioni (GoTrue), che risponde al rinnovo come gli si
   chiede: bene, senza rete, dopo troppo tempo, con un errore 500, con una
   pagina d'errore (520), con troppe richieste (429), con la pagina di una
   rete d'albergo al suo posto (403, HTML), o con un no chiaro (il biglietto
   non vale piu').
   1. riaperta col biglietto scaduto e il rinnovo che non riesce (senza
      rete, tempo scaduto, errore 500, pagina d'errore, troppe richieste,
      rete d'albergo): dentro, coi viaggi e l'account, la sessione resta nel
      telefono; e appena la rete torna il rinnovo riprova da solo e il
      cloud riparte;
   2. col no chiaro del server (il biglietto non vale piu') la schermata di
      accesso compare, dice perche', con l'email gia' scritta, e i viaggi del
      telefono restano;
   3. ricaricata a meta' del libro (una scritta appena cambiata, il biglietto
      scaduto, la rete che non va): dentro, il libro riaperto alla pagina che
      si stava cambiando, con la scritta;
   4. chiusa da iPhone senza preavviso (nessun evento: la pagina riparte da
      quello che c'era nel telefono un attimo dopo l'ultima lettera): lo
      stesso, con l'ultima lettera;
   5. in sottofondo per piu' di un'ora (il biglietto scade, e al ritorno il
      rinnovo trova troppe richieste, una rete d'albergo, il server in
      difficolta' o la rete giu'): dentro, col libro aperto com'era;
   6. «Esci» mentre il rinnovo aspetta la rete: fuori davvero, senza il
      messaggio della sessione scaduta;
   7. nessun errore in pagina.

   `node test/prova-sessione.js` (o solo alcune: `node test/prova-sessione.js 1 3`).
   Controprova: APP_URL col file del codice di prima (file:// e il suo
   percorso intero) e `node test/prova-sessione.js`. */
const fs = require('fs');
const path = require('path');
const { apriWebKit, recinta, APP, RADICE } = require('./browser');
const { instrada, semina } = require('./fotolibro-aiuti');

const FILE_APP = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
const HTML = fs.readFileSync(FILE_APP, 'utf8');
const SUPA_JS = fs.readFileSync(require.resolve('@supabase/supabase-js/dist/umd/supabase.js'));
const SUPA = 'https://cyolhqndurgwbivxcssf.supabase.co';
const CHIAVE_SB = 'sb-cyolhqndurgwbivxcssf-auth-token';
const PAGES = 'https://87jg2gk7tn-bit.github.io';
const PERCORSO = '/GeppGo/Index%202.1.html';
const EMAIL = 'gepp@esempio.it';
const IPHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block', locale: 'it-IT' };
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const giorno = n => { const d = new Date(); d.setDate(d.getDate() - 10 + n); return d.toISOString().split('T')[0]; };

const r = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const errori = [];
let caricamentiFermati = 0;
const prova = async (nome, fn) => { try { await fn(); } catch (e) { ok(nome, false, 'si è fermata: ' + String(e && e.message || e).split('\n')[0]); } };

/* Un JWT come quelli di Supabase (supabase-js lo apre per la scadenza: le
   tre parti in base64url; la firma la guarda il server, qui finto). */
const b64u = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const UTENTE = { id: 'u-1', aud: 'authenticated', role: 'authenticated', email: EMAIL, email_confirmed_at: '2026-01-01T00:00:00Z', app_metadata: { provider: 'email', providers: ['email'] }, user_metadata: {}, identities: [], created_at: '2026-01-01T00:00:00Z' };
const sessione = (scadeFra = 3600) => {
  const t = Math.floor(Date.now() / 1000), exp = t + scadeFra;
  return { access_token: b64u({ alg: 'HS256', typ: 'JWT' }) + '.' + b64u({ sub: 'u-1', email: EMAIL, role: 'authenticated', aud: 'authenticated', exp, iat: exp - 3600, session_id: 's-1' }) + '.' + Buffer.from('firma finta').toString('base64url'),
    token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: 'rt-' + Math.random().toString(36).slice(2), user: UTENTE };
};
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'access-control-expose-headers': 'x-supabase-api-version' };

/* Il server delle sessioni finto. st.rinnovo: come risponde al rinnovo. */
const RINNOVI = {
  ok: null,
  rete: 'senza rete',
  tempo: 'nessuna risposta per 20 secondi',
  500: 'errore 500 del server',
  520: 'pagina d\'errore 520 (chi sta in mezzo)',
  troppe: 'troppe richieste (429)',
  portale: 'la pagina di una rete d\'albergo (403, non del server)',
  rifiutata: 'il biglietto non vale più (400 refresh_token_not_found)'
};
async function servizioFinto(page, st) {
  const json = (route, status, body) => route.fulfill({ status, contentType: 'application/json', headers: Object.assign({ 'x-supabase-api-version': '2024-01-01' }, CORS), body: JSON.stringify(body) });
  await page.route(SUPA + '/**', async route => {
    const q = route.request(), u = new URL(q.url()), p = u.pathname, metodo = q.method();
    if (metodo === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    st.chiamate.push({ metodo, p, q: u.search, t: Date.now() });
    if (p === '/auth/v1/token' && u.searchParams.get('grant_type') === 'refresh_token') {
      st.rinnovi.push({ come: st.rinnovo, t: Date.now() });
      const come = st.rinnovo;
      if (come === 'rete') return route.abort('internetdisconnected');
      if (come === 'tempo') { await new Promise(ok => setTimeout(ok, 20000)); return route.abort('timedout').catch(() => {}); }
      if (come === '500') return json(route, 500, { code: 'unexpected_failure', message: 'Database error granting user' });
      if (come === '520') return route.fulfill({ status: 520, contentType: 'text/html', headers: CORS, body: '<html><body>error code: 520</body></html>' });
      if (come === 'troppe') return json(route, 429, { code: 'over_request_rate_limit', message: 'Request rate limit reached' });
      if (come === 'portale') return route.fulfill({ status: 403, contentType: 'text/html', headers: CORS, body: '<html><body>Accedi alla rete dell\'albergo</body></html>' });
      if (come === 'rifiutata') return json(route, 400, { code: 'refresh_token_not_found', message: 'Invalid Refresh Token: Refresh Token Not Found' });
      return json(route, 200, sessione());
    }
    if (p === '/auth/v1/logout') return route.fulfill({ status: 204, headers: CORS });
    if (p === '/auth/v1/user') return json(route, 200, UTENTE);
    if (p.startsWith('/rest/v1/')) return json(route, metodo === 'GET' ? 200 : 201, metodo === 'GET' ? [] : null);
    if (p.startsWith('/storage/v1/')) return json(route, 200, []);
    if (p.startsWith('/functions/v1/')) return json(route, 200, {});
    return route.fulfill({ status: 404, headers: CORS, body: '' });
  });
  if (page.routeWebSocket) await page.routeWebSocket(/supabase\.co/, ws => ws.close());
}

const VIAGGIO = () => ({ id: 1, name: 'Kyoto', destination: 'Kyoto', currency: 'EUR', status: 'closed', start: giorno(0), end: giorno(2),
  participants: [{ id: 1, name: 'Gepp', isMe: true }], suggested: [], pois: [], hotels: [], tickets: [], weather: {}, createdAt: 1, expenses: [],
  days: [0, 1, 2].map(i => ({ id: 'd' + i, date: giorno(i), title: '', activities: [{ id: 100 + i, name: ['Fushimi Inari', 'Arashiyama', 'Nara'][i], time: '10:00', lat: 34.97 + i * 0.01, lng: 135.77, completed: true, booking: { needed: false, done: false } }] })) });

/* Un contesto come il telefono: la memoria (localStorage e IndexedDB) e' la
   sua, e le pagine aperte li' dentro la condividono, come la stessa app
   riaperta. Il seme si mette una volta sola (un segno nel telefono). */
async function telefono(browser, { ls = null, scadeFra = -600 } = {}) {
  const ctx = await browser.newContext(IPHONE);
  const stato = { trips: [VIAGGIO()], currentTripId: 1, settings: { proxRadius: 200 }, myName: 'Gepp', skipAuth: false, consentNotif: true, libri: {} };
  await ctx.addInitScript(([s, chiave, ses, x]) => {
    window.__toast = [];
    if (localStorage.getItem('prova-seme')) return;
    localStorage.clear();
    localStorage.setItem('geppgo2', JSON.stringify(s));
    localStorage.setItem('geppgo2_intro', '1');
    localStorage.setItem('geppgo2_avviso_account2', String(Date.now()));
    localStorage.setItem('geppgo2_uid', 'u-1');
    localStorage.setItem(chiave, JSON.stringify(ses));
    if (x) Object.keys(x).forEach(k => localStorage.setItem(k, x[k]));
    localStorage.setItem('prova-seme', '1');
  }, [stato, CHIAVE_SB, sessione(scadeFra), ls]);
  return ctx;
}
/* Una pagina dell'app in quel telefono: dall'indirizzo di Pages, con
   supabase-js vero e il servizio finto. */
async function apri(ctx, st, { aspetta = true } = {}) {
  const page = await recinta(await ctx.newPage());
  page.__console = [];
  page.on('console', m => page.__console.push(m.text()));
  /* WebKit scrive in console «… cannot load <indirizzo> due to access control
     checks.» per ogni caricamento che non riesce, anche quando l'app se ne
     accorge e va avanti, e Playwright la passa come errore della pagina. Qui
     i caricamenti che non riescono li fa la prova apposta: il rinnovo «senza
     rete», quello che il recinto ferma (le mappe), le pagine ricaricate o
     chiuse a meta' (un'immagine o il lavoratore di MapLibre, indirizzi blob).
     Non sono errori del codice dell'app: si contano a parte. Su GitHub
     arrivavano, qui no. */
  page.on('pageerror', e => {
    const riga = (e.name ? e.name + ': ' : '') + e.message.split('\n')[0];
    if (/due to access control checks\.?$/.test(riga)) { caricamentiFermati++; return; }
    errori.push('PAGEERROR: ' + riga);
  });
  await page.route(PAGES + '/**', ro => {
    const p = decodeURIComponent(new URL(ro.request().url()).pathname);
    if (/\.html$/.test(p) || p.endsWith('/')) return ro.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML });
    const rel = p.replace(/^\/GeppGo\//, '');
    const f = path.join(RADICE, path.normalize(rel).replace(/^(\.\.[/\\])+/, ''));
    if (f.startsWith(RADICE) && fs.existsSync(f) && fs.statSync(f).isFile()) return ro.fulfill({ status: 200, body: fs.readFileSync(f) });
    return ro.fulfill({ status: 404, body: '' });
  });
  await page.route('**/supabase-js@*/**', ro => ro.fulfill({ status: 200, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: SUPA_JS }));
  await instrada(page, {});
  await servizioFinto(page, st);
  await page.goto(PAGES + PERCORSO, { waitUntil: 'domcontentloaded' });
  if (aspetta) await avviata(page);
  return page;
}
async function avviata(page, ms = 2500) {
  await page.waitForFunction(() => typeof window.renderAll === 'function' && !document.getElementById('bootSplash'), null, { timeout: 40000 });
  await page.waitForFunction(() => typeof sb !== 'undefined' && !!sb, null, { timeout: 30000 });
  await page.waitForTimeout(ms);
}
/* Quello che si vede: la schermata di accesso (e cosa dice), l'account nel
   Profilo, i viaggi, la sessione nel telefono, il libro aperto. */
const guarda = page => page.evaluate(([chiave, email]) => {
  const vis = id => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none'; };
  try { renderProfile(); } catch (e) {}
  const prof = (document.getElementById('profileCard') || {}).textContent || '';
  const pag = document.getElementById('mLibroPagina'), lib = document.getElementById('mLibro');
  let ses = null; try { ses = JSON.parse(localStorage.getItem(chiave) || 'null'); } catch (e) {}
  return { accesso: vis('authGate'), modulo: vis('auMain'), msg: (document.getElementById('auMsg') || {}).textContent || '', emailScritta: (document.getElementById('auEmail') || {}).value || '',
    account: prof.includes(email), viaggi: (app.trips || []).length, sessione: !!(ses && ses.refresh_token), cloud: typeof session !== 'undefined' && !!session,
    libro: !!(lib && lib.classList.contains('active')), pagina: !!(pag && pag.classList.contains('active')) ? (typeof libroPag !== 'undefined' ? libroPag : null) : null };
}, [CHIAVE_SB, EMAIL]);
const dentro = v => !v.accesso && v.account && v.viaggi === 1 && v.sessione;
const descrivi = v => `accesso ${v.accesso ? 'a schermo' : 'no'}, account ${v.account ? 'sì' : 'no'}, sessione nel telefono ${v.sessione ? 'sì' : 'no'}, viaggi ${v.viaggi}`;

/* Il libro aperto alla prima pagina di un giorno, e una scritta cambiata */
async function libroAPagina(page) {
  await semina(page, [{ giorno: 0 }, { giorno: 0 }, { giorno: 1 }, { giorno: 1 }, { giorno: 2 }, { giorno: 2 }]);
  await page.evaluate(async () => { await apriLibro(1); });
  /* I casi girano insieme (una dozzina di pagine WebKit): su GitHub il foglio
     della pagina ha messo piu' di 10 secondi. Si aspetta quello che serve. */
  await page.waitForFunction(() => { const l = libroDi(T()); return !!(l && (l.pagine || []).some(p => p.tipo === 'giorno')); }, null, { timeout: 30000 });
  const pid = await page.evaluate(() => libroDi(T()).pagine.find(p => p.tipo === 'giorno').id);
  await page.evaluate(async pid => { await apriLibroPagina(pid); }, pid);
  await page.waitForSelector('#lbs0', { timeout: 30000 });
  return pid;
}
const scritta = (page, pid) => page.evaluate(pid => {
  const l = libroDi(T()), p = l && (l.pagine || []).find(x => x.id === pid);
  const campo = document.getElementById('lbs0');
  return { nelLibro: p && p.testi ? Object.values(p.testi).join('|') : '', nelCampo: campo ? campo.value : '' };
}, pid);
/* Un'ora che passa: il biglietto nel telefono diventa scaduto. */
const scade = page => page.evaluate(chiave => { const s = JSON.parse(localStorage.getItem(chiave)); s.expires_at = Math.floor(Date.now() / 1000) - 600; localStorage.setItem(chiave, JSON.stringify(s)); }, CHIAVE_SB);

/* Quanto aspettare perche' l'avvio abbia finito di provare il rinnovo:
   supabase-js lo riprova per mezzo minuto prima di arrendersi (col codice
   di prima la schermata di accesso arrivava li'); senza risposta, due
   tentativi interi. */
const FINE_RINNOVO = { rete: 34000, 500: 34000, 520: 34000, troppe: 34000, portale: 34000, tempo: 46000 };

(async () => {
  let wk;
  try { wk = await apriWebKit(); } catch (e) {
    ok('WebKit', !process.env.PROVE_TUTTE, 'saltata: WebKit non è installato (npx playwright install webkit)' + (process.env.PROVE_TUTTE ? ' — e qui non si può saltare' : ''));
    console.log(r.join('\n')); process.exit(process.env.PROVE_TUTTE ? 1 : 0);
  }
  const casi = [];

  /* ── 1. il biglietto scaduto e il rinnovo che non riesce ──────────── */
  if (fare(1)) casi.push(prova('1', async () => {
    const viste = await Promise.all(['rete', 'tempo', '500', '520', 'troppe', 'portale'].map(async come => {
      const st = { rinnovo: come, chiamate: [], rinnovi: [] };
      const ctx = await telefono(wk);
      const page = await apri(ctx, st, { aspetta: false });
      await avviata(page, 500);
      const presto = await guarda(page);
      await page.waitForTimeout(FINE_RINNOVO[come]);
      return { come, st, ctx, page, presto, v: await guarda(page) };
    }));
    const male = viste.filter(x => !dentro(x.v) || !dentro(x.presto) || !x.st.rinnovi.length)
      .map(x => `${RINNOVI[come(x)]}: ${descrivi(x.v)}${dentro(x.presto) ? '' : ' (e appena aperta: ' + descrivi(x.presto) + ')'}${x.st.rinnovi.length ? '' : ' (nessun rinnovo chiesto)'}`);
    function come(x) { return x.come; }
    ok('1. riaperta col biglietto scaduto e il rinnovo che non riesce (senza rete, tempo scaduto, errore 500, pagina d\'errore 520, troppe richieste, la pagina di una rete d\'albergo): dentro da subito e dopo, con l\'account e i viaggi, e la sessione resta nel telefono', !male.length, male.join(' | '));
    /* senza rete: quando torna, il rinnovo riprova da solo (supabase-js ogni
       mezzo minuto, un minuto dopo un rinnovo non riuscito) */
    const x = viste.find(y => y.come === 'rete');
    x.st.rinnovo = 'ok';
    const t0 = Date.now();
    await x.page.evaluate(() => window.dispatchEvent(new Event('online')));
    await x.page.waitForFunction(() => typeof session !== 'undefined' && !!session, null, { timeout: 100000 }).catch(() => {});
    await x.page.waitForTimeout(1500);
    const v2 = await guarda(x.page), letti = x.st.chiamate.filter(c => c.p === '/rest/v1/trips' && c.metodo === 'GET' && c.t > t0).length;
    ok('1. tornata la rete, il rinnovo riprova da solo e il cloud riparte (i viaggi chiesti al cloud)', v2.cloud && letti > 0 && dentro(v2),
      `${Math.round((Date.now() - t0) / 1000)} s · rinnovi ${x.st.rinnovi.length} · viaggi chiesti ${letti}`);
    for (const y of viste) await y.ctx.close();
  }));

  /* ── 2. il no chiaro del server ────────────────────────────────────── */
  if (fare(2)) casi.push(prova('2', async () => {
    const st = { rinnovo: 'rifiutata', chiamate: [], rinnovi: [] };
    const ctx = await telefono(wk);
    const page = await apri(ctx, st);
    const v = await guarda(page);
    const frase = await page.evaluate(() => tv('La sessione non vale più: accedi di nuovo. I viaggi su questo telefono restano.'));
    ok('2. col no chiaro del server (il biglietto non vale più) la schermata di accesso compare, e la sessione se ne va', v.accesso && !v.sessione, descrivi(v));
    ok('2. e dice perché, con l\'email già scritta, e i viaggi del telefono restano', v.modulo && v.msg === frase && v.emailScritta === EMAIL && v.viaggi === 1, `«${v.msg}» · email «${v.emailScritta}» · viaggi ${v.viaggi}`);
    await ctx.close();
  }));

  /* ── 3. ricaricata a metà del libro ────────────────────────────────── */
  if (fare(3)) casi.push(prova('3', async () => {
    const st = { rinnovo: 'ok', chiamate: [], rinnovi: [] };
    const ctx = await telefono(wk, { scadeFra: 3600 });
    const page = await apri(ctx, st);
    const pid = await libroAPagina(page);
    await page.fill('#lbs0', 'Il giorno delle mille porte');
    /* subito: nessun tempo per i salvataggi che aspettano */
    await scade(page);
    st.rinnovo = 'rete';
    await page.reload({ waitUntil: 'domcontentloaded' });
    await avviata(page, 500);
    await page.waitForTimeout(FINE_RINNOVO.rete);
    const v = await guarda(page), s = await scritta(page, pid);
    ok('3. ricaricata a metà del libro, col biglietto scaduto e la rete giù: dentro', dentro(v), descrivi(v));
    ok('3. il libro si riapre alla pagina che si stava cambiando', v.libro && v.pagina === pid, `libro ${v.libro ? 'aperto' : 'chiuso'}, pagina ${v.pagina || 'nessuna'} (era ${pid})`);
    ok('3. con la scritta appena cambiata', s.nelLibro.includes('Il giorno delle mille porte') && s.nelCampo === 'Il giorno delle mille porte', `nel libro «${s.nelLibro}», nel campo «${s.nelCampo}»`);
    await ctx.close();
  }));

  /* ── 4. chiusa da iPhone senza preavviso ───────────────────────────── */
  if (fare(4)) casi.push(prova('4', async () => {
    const st = { rinnovo: 'ok', chiamate: [], rinnovi: [] };
    const ctx = await telefono(wk, { scadeFra: 3600 });
    const page = await apri(ctx, st);
    const pid = await libroAPagina(page);
    /* L'ultima lettera, e la memoria del telefono un attimo dopo, nello
       stesso giro: quando iPhone chiude la pagina per la memoria non arriva
       nessun evento, e niente di quello che aspettava parte. */
    const memoria = await page.evaluate(() => {
      const c = document.getElementById('lbs0');
      c.value = 'Lanterne a Nara'; c.dispatchEvent(new Event('input', { bubbles: true }));
      const m = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); m[k] = localStorage.getItem(k); }
      return m;
    });
    await ctx.close();
    /* il telefono che riparte da quella memoria, un'ora dopo, con la rete giu' */
    const ses = JSON.parse(memoria[CHIAVE_SB]); ses.expires_at = Math.floor(Date.now() / 1000) - 600; memoria[CHIAVE_SB] = JSON.stringify(ses);
    const st2 = { rinnovo: 'rete', chiamate: [], rinnovi: [] };
    const ctx2 = await telefono(wk, { ls: memoria });
    /* le foto stanno in IndexedDB: si rimettono uguali (stessi nomi) prima che il libro le cerchi */
    const p2 = await apri(ctx2, st2, { aspetta: false });
    await p2.waitForFunction(() => typeof idbP === 'function' && typeof T === 'function' && !!T(), null, { timeout: 30000 });
    await semina(p2, [{ giorno: 0 }, { giorno: 0 }, { giorno: 1 }, { giorno: 1 }, { giorno: 2 }, { giorno: 2 }]);
    await avviata(p2, 500);
    await p2.waitForTimeout(FINE_RINNOVO.rete);
    const v = await guarda(p2), s = await scritta(p2, pid);
    ok('4. chiusa da iPhone un attimo dopo l\'ultima lettera, riaperta col biglietto scaduto e senza rete: dentro', dentro(v), descrivi(v));
    ok('4. il libro riaperto alla stessa pagina, con l\'ultima lettera', v.libro && v.pagina === pid && s.nelLibro.includes('Lanterne a Nara') && s.nelCampo === 'Lanterne a Nara',
      `libro ${v.libro ? 'aperto' : 'chiuso'}, pagina ${v.pagina || 'nessuna'} · nel libro «${s.nelLibro}», nel campo «${s.nelCampo}»`);
    await ctx2.close();
  }));

  /* ── 5. in sottofondo per più di un'ora ────────────────────────────── */
  if (fare(5)) casi.push(prova('5', async () => {
    const viste = await Promise.all(['troppe', 'portale', '500', 'rete'].map(async come => {
      const st = { rinnovo: 'ok', chiamate: [], rinnovi: [] };
      const ctx = await telefono(wk, { scadeFra: 3600 });
      const page = await apri(ctx, st);
      const pid = await libroAPagina(page);
      const prima = st.rinnovi.length;
      /* in tasca: la pagina nascosta, un'ora che passa (il biglietto scade),
         e al ritorno il rinnovo trova il server in difficolta' o la rete giu' */
      const visibile = v => page.evaluate(v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => v === 'hidden' }); document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); }, v);
      await visibile('hidden');
      await page.waitForTimeout(500);
      await scade(page);
      st.rinnovo = come;
      await visibile('visible');
      await page.waitForTimeout(FINE_RINNOVO[come]);
      return { come, st, ctx, pid, prima, v: await guarda(page) };
    }));
    const male = viste.filter(x => !dentro(x.v) || !(x.v.libro && x.v.pagina === x.pid) || x.st.rinnovi.length <= x.prima)
      .map(x => `${RINNOVI[x.come]}: ${descrivi(x.v)}, libro ${x.v.libro ? 'aperto' : 'chiuso'} pagina ${x.v.pagina || 'nessuna'}${x.st.rinnovi.length > x.prima ? '' : ' (nessun rinnovo chiesto al ritorno)'}`);
    ok('5. in sottofondo per più di un\'ora, e al ritorno il rinnovo trova troppe richieste, la pagina di una rete d\'albergo, il server in difficoltà o la rete giù: dentro, col libro aperto com\'era', !male.length, male.join(' | '));
    for (const y of viste) await y.ctx.close();
  }));

  /* ── 6. «Esci» mentre il rinnovo aspetta la rete ───────────────────── */
  if (fare(6)) casi.push(prova('6', async () => {
    const st = { rinnovo: 'rete', chiamate: [], rinnovi: [] };
    const ctx = await telefono(wk);
    const page = await apri(ctx, st);
    const v0 = await guarda(page);
    const t0 = Date.now();
    await page.evaluate(async () => { await authOut(); });
    const tempo = Date.now() - t0;
    await page.waitForTimeout(800);
    const v = await guarda(page);
    /* e anche quando supabase-js finisce il rinnovo e chiude la sua parte */
    await page.waitForTimeout(FINE_RINNOVO.rete);
    const v2 = await guarda(page);
    ok('6. «Esci» mentre il rinnovo aspetta la rete: fuori subito (la schermata di accesso, la sessione tolta dal telefono), e senza il messaggio della sessione scaduta neanche dopo',
      dentro(v0) && tempo < 3000 && v.accesso && !v.sessione && !v.account && v2.accesso && !v2.sessione && !/sessione non vale/i.test(v.msg + v2.msg),
      `prima: ${descrivi(v0)} · dopo ${Math.round(tempo / 100) / 10} s: ${descrivi(v)} · «${v2.msg}»`);
    await ctx.close();
  }));

  await Promise.all(casi);
  await wk.close();
  ok('7. nessun errore in pagina', !errori.length, errori.length ? errori.slice(0, 3).join(' | ') : (caricamentiFermati ? `${caricamentiFermati} caricamenti fermati dalla prova, a parte` : ''));
  /* in ordine di numero (i casi girano insieme) */
  const num = x => parseInt((x.match(/^\s*(?:OK|FALLITO)\s+(\d+)/) || [])[1] || '99', 10);
  r.sort((a, b) => num(a) - num(b));
  console.log(r.join('\n'));
  const buoni = r.filter(x => x.startsWith('  OK')).length;
  console.log(`\n${buoni}/${r.length} passati`);
  process.exit(buoni === r.length ? 0 : 1);
})().catch(e => { console.log(r.join('\n')); console.log('si è fermata: ' + (e && e.stack || e)); process.exit(1); });
