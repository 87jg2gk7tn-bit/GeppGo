/* IL RECUPERO DELLA PASSWORD, CON GLI ERRORI VERI DI SUPABASE (dicembre 2026).

   Provato da iPhone: «Password dimenticata?» diceva che non ci riusciva, e
   la password si e' dovuta rimettere a mano nel database. Il servizio email
   di serie di Supabase scrive solo agli indirizzi del team del progetto (e
   due email all'ora): la risposta e' un errore col suo codice, e l'app lo
   faceva finire in una regola fatta per altro («Questa email non sembra
   valida»).

   Qui supabase-js e' quello vero, la stessa versione dell'app (dal
   pacchetto installato): e' lui a leggere le risposte e a fare gli errori,
   con codice e stato, come sul telefono. Finto e' il servizio (GoTrue):
   risponde come quello vero, errori compresi, con le stesse intestazioni.
   1. ogni errore dell'invio ha la sua frase, nelle cinque lingue: il servizio
      email che non puo' scrivere a quell'indirizzo («email_address_not_
      authorized») e l'invio fallito, senza dare la colpa a chi usa l'app; il
      limite di invio («email rate limit exceeded»): fra un'ora; la richiesta
      ripetuta entro un minuto: fra N secondi; troppe richieste: fra qualche
      minuto; l'email non valida; il servizio giu'; la rete assente;
   2. e in console resta il perche' intero (codice, stato, messaggio);
   3. un'email senza account non si distingue da un invio riuscito (anche se
      il servizio rispondesse «user_not_found»);
   4. il percorso col codice a 6 cifre: invio, «Ho un codice o un link di
      recupero», verifica, il foglio «Nuova password» obbligatorio, la
      password salvata (e l'uscita dagli altri dispositivi), poi fuori e
      dentro con la password nuova (quella vecchia non va piu');
   5. il percorso col link della mail, aperto in Safari: dentro, il foglio
      obbligatorio, la password salvata;
   6. il link d'accesso e la conferma: gli stessi errori dell'invio, e
      un'email senza account va avanti come le altre.

   `node test/prova-recupero.js` (o solo alcune: `node test/prova-recupero.js 1 4`) */
const fs = require('fs');
const path = require('path');
const { apriBrowser, APP, RADICE } = require('./browser');

/* Il file e' quello indicato da APP_URL, se c'e': cosi' la controprova sul
   codice vecchio prova davvero il codice vecchio. */
const FILE_APP = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
const HTML = fs.readFileSync(FILE_APP, 'utf8');
const SUPA_JS = fs.readFileSync(require.resolve('@supabase/supabase-js/dist/umd/supabase.js'));
const SUPA = 'https://cyolhqndurgwbivxcssf.supabase.co';
const PAGES = 'https://87jg2gk7tn-bit.github.io';
const PERCORSO = '/GeppGo/Index%202.1.html';
const EMAIL = 'gepp@esempio.it';
const VECCHIA = 'vecchia123', NUOVA = 'nuova4567', CODICE = '482913';
const OGGI = new Date().toISOString().split('T')[0];
const LINGUE = ['it', 'en', 'es', 'fr', 'pt'];
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));

const r = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const errori = [];
const prova = async (nome, fn) => { try { await fn(); } catch (e) { ok(nome, false, 'si è fermata: ' + e.message.split('\n')[0]); } };

/* Un JWT come quelli di Supabase: supabase-js lo apre per leggerne la
   scadenza, e vuole le tre parti in base64url (la firma la guarda il
   server, che qui e' finto). */
const b64u = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const jwt = () => { const t = Math.floor(Date.now() / 1000); return b64u({ alg: 'HS256', typ: 'JWT' }) + '.' + b64u({ sub: 'u-1', email: EMAIL, role: 'authenticated', aud: 'authenticated', exp: t + 3600, iat: t, session_id: 's-1' }) + '.' + Buffer.from('firma finta').toString('base64url'); };
const UTENTE = { id: 'u-1', aud: 'authenticated', role: 'authenticated', email: EMAIL, email_confirmed_at: '2026-01-01T00:00:00Z', app_metadata: { provider: 'email', providers: ['email'] }, user_metadata: {}, identities: [{ id: 'i-1', user_id: 'u-1', provider: 'email', identity_data: { email: EMAIL } }], created_at: '2026-01-01T00:00:00Z' };
const sessione = () => ({ access_token: jwt(), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: 'rt-' + Math.random().toString(36).slice(2), user: UTENTE });

/* Le risposte di GoTrue a un invio di email, caso per caso (il formato
   dell'API 2024-01-01: code e message, e l'intestazione con la versione). */
const INVII = {
  ok: [200, {}],
  nessuno: [200, {}],
  sconosciuto: [404, { code: 'user_not_found', message: 'User not found' }],
  servizio: [400, { code: 'email_address_not_authorized', message: `Email address "${EMAIL}" cannot be used as it is not authorized` }],
  invio: [500, { code: 'unexpected_failure', message: 'Error sending recovery email' }],
  limite: [429, { code: 'over_email_send_rate_limit', message: 'email rate limit exceeded' }],
  attesa: [429, { code: 'over_email_send_rate_limit', message: 'For security purposes, you can only request this after 37 seconds.' }],
  troppe: [429, { code: 'over_request_rate_limit', message: 'Request rate limit reached' }],
  email: [400, { code: 'email_address_invalid', message: `Email address "${EMAIL}" is invalid` }],
  giu: [503, { message: 'Service Unavailable' }],
  rete: null
};
/* La frase che l'app deve dire, in italiano (la chiave del dizionario): le
   altre lingue le da' l'app con la sua traduzione, e la prova guarda che
   siano davvero tradotte. null: la stessa schermata di un invio riuscito. */
const FRASI = {
  ok: null, nessuno: null, sconosciuto: null,
  servizio: 'Per ora le email di GeppGo non riescono ad arrivare a questo indirizzo. Non dipende da te né dalla tua email: riprova più tardi.',
  invio: 'Per ora le email di GeppGo non riescono ad arrivare a questo indirizzo. Non dipende da te né dalla tua email: riprova più tardi.',
  limite: 'Troppe richieste: riprova fra un\'ora.',
  attesa: ['Hai appena chiesto un\'email: riprova fra {1} secondo.', 'Hai appena chiesto un\'email: riprova fra {1} secondi.', 37],
  troppe: 'Troppe richieste: riprova fra qualche minuto.',
  email: 'Questa email non sembra valida: ricontrollala.',
  giu: 'Il servizio non risponde: riprova fra qualche minuto.',
  rete: 'Senza rete non posso mandare l\'email: controlla la connessione e riprova.'
};
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'access-control-expose-headers': 'x-supabase-api-version' };

/* GoTrue finto (e quanto basta del resto: le tabelle vuote). st: il caso
   degli invii, la password, il codice buono, le chiamate. */
async function servizioFinto(page, st) {
  const json = (route, status, body) => route.fulfill({ status, contentType: 'application/json', headers: Object.assign({ 'x-supabase-api-version': '2024-01-01' }, CORS), body: JSON.stringify(body) });
  await page.route(SUPA + '/**', async route => {
    const q = route.request(), u = new URL(q.url()), p = u.pathname, metodo = q.method();
    if (metodo === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    let corpo = null; try { corpo = JSON.parse(q.postData() || 'null'); } catch (e) {}
    st.chiamate.push({ metodo, p, q: u.search, corpo });
    if (['/auth/v1/recover', '/auth/v1/otp', '/auth/v1/signup', '/auth/v1/resend'].includes(p)) {
      const caso = INVII[st.caso];
      if (!caso) return route.abort('internetdisconnected');
      if (p === '/auth/v1/signup' && caso[0] === 200) return json(route, 200, Object.assign({}, UTENTE, { id: 'u-2', email: corpo && corpo.email, identities: [{ id: 'i-2', provider: 'email' }] }));
      if (p === '/auth/v1/otp' && st.caso === 'nessuno') return json(route, 422, { code: 'otp_disabled', message: 'Signups not allowed for otp' });
      return json(route, caso[0], caso[1]);
    }
    if (p === '/auth/v1/verify') {
      const buono = corpo && ((corpo.token === CODICE && corpo.type === 'recovery' && corpo.email === EMAIL) || (corpo.token_hash && corpo.token_hash === st.hash));
      return buono ? json(route, 200, sessione()) : json(route, 403, { code: 'otp_expired', message: 'Token has expired or is invalid' });
    }
    if (p === '/auth/v1/user') {
      if (metodo === 'PUT' && corpo && corpo.password) st.password = corpo.password;
      return json(route, 200, UTENTE);
    }
    if (p === '/auth/v1/logout') return route.fulfill({ status: 204, headers: CORS });
    if (p === '/auth/v1/token') {
      const g = u.searchParams.get('grant_type');
      if (g === 'password') return corpo && corpo.password === st.password ? json(route, 200, sessione()) : json(route, 400, { code: 'invalid_credentials', message: 'Invalid login credentials' });
      return json(route, 200, sessione());
    }
    if (p.startsWith('/rest/v1/')) return json(route, metodo === 'GET' ? 200 : 201, metodo === 'GET' ? [] : null);
    if (p.startsWith('/storage/v1/')) return json(route, 200, []);
    if (p.startsWith('/functions/v1/')) return json(route, 200, {});
    return route.fulfill({ status: 404, headers: CORS, body: '' });
  });
  /* il canale in tempo reale: niente collegamento (al servizio vero mai) */
  if (page.routeWebSocket) await page.routeWebSocket(/supabase\.co/, ws => ws.close());
}

const stato0 = (lingua, extra = {}) => Object.assign({
  trips: [{ id: 1, name: 'Kyoto', destination: 'Kyoto', currency: 'EUR', status: 'open', start: OGGI, end: OGGI,
    participants: [{ id: 1, name: 'Gepp', isMe: true }], suggested: [], pois: [], hotels: [], tickets: [], weather: {}, createdAt: 1,
    expenses: [], days: [{ id: 'd1', date: OGGI, title: '', activities: [] }] }],
  currentTripId: 1, settings: Object.assign({ proxRadius: 200 }, lingua ? { lingua } : {}), myName: 'Gepp', skipAuth: false, consentNotif: true
}, extra);

/* L'app come la apre un telefono: dall'indirizzo di Pages, con supabase-js
   vero e il servizio finto; console e messaggi brevi raccolti. */
async function apri(browser, { lingua = null, hash = '', st, ls = null } = {}) {
  const page = await browser.newPage({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  page.__console = [];
  page.on('console', m => page.__console.push(m.text()));
  page.on('pageerror', e => errori.push('PAGEERROR: ' + e.message.split('\n')[0]));
  await page.route(PAGES + '/**', ro => {
    const p = decodeURIComponent(new URL(ro.request().url()).pathname);
    if (/\.html$/.test(p) || p.endsWith('/')) return ro.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML });
    const f = path.join(RADICE, path.basename(p));
    if (/\.(svg|webmanifest)$/.test(p) && fs.existsSync(f)) return ro.fulfill({ status: 200, body: fs.readFileSync(f) });
    return ro.fulfill({ status: 404, body: '' });
  });
  await page.route('**/supabase-js@*/**', ro => ro.fulfill({ status: 200, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: SUPA_JS }));
  await servizioFinto(page, st);
  await page.addInitScript(([s, x]) => {
    window.__toast = [];
    document.addEventListener('DOMContentLoaded', () => new MutationObserver(m => m.forEach(y => y.addedNodes.forEach(n => {
      if (n.classList && n.classList.contains('toast')) window.__toast.push(n.textContent);
    }))).observe(document.body, { childList: true }));
    if (sessionStorage.getItem('prova-recupero')) return;
    localStorage.clear();
    localStorage.setItem('geppgo2', JSON.stringify(s));
    localStorage.setItem('geppgo2_intro', '1');
    if (x) Object.keys(x).forEach(k => localStorage.setItem(k, x[k]));
    sessionStorage.setItem('prova-recupero', '1');
  }, [stato0(lingua), ls]);
  await page.goto(PAGES + PERCORSO + hash, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof window.renderAll === 'function' && !document.getElementById('bootSplash'), null, { timeout: 30000 });
  await page.waitForFunction(() => typeof sb !== 'undefined' && !!sb, null, { timeout: 20000 });
  await page.waitForTimeout(700);
  return page;
}
/* Il modulo d'accesso, con l'email scritta, come lo vede chi ha toccato
   «Accedi» */
async function modulo(page, email = EMAIL) {
  await page.evaluate(() => { document.getElementById('authGate').style.display = 'flex'; auVai('in'); });
  await page.fill('#auEmail', email);
}
const tocca = async (page, onclick) => { await page.locator(`#authGate button[onclick="${onclick}"]`).first().click(); await page.waitForTimeout(900); };
/* Quello che si vede dopo il tocco: il pannello del codice (e a chi) o il
   messaggio sotto il modulo */
const schermata = page => page.evaluate(() => {
  const vis = id => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none'; };
  return { pannello: vis('auRec'), mail: (document.getElementById('recMail') || {}).textContent || '', msg: (document.getElementById('auMsg') || {}).textContent || '', modulo: vis('auMain') };
});
const attesa = (page, lingua, frase) => page.evaluate(([f]) => Array.isArray(f) ? tp(f[2], f[0], f[1]) : tv(f), [frase]);

(async () => {
  const browser = await apriBrowser();

  /* ── 1, 2. gli errori dell'invio, nelle cinque lingue ──────────────── */
  if (fare(1)) await prova('1', async () => {
    const male = [], nonTradotte = [], console1 = [];
    for (const lingua of LINGUE) {
      const st = { caso: 'ok', password: VECCHIA, chiamate: [] };
      const page = await apri(browser, { lingua, st });
      const italiano = {};
      for (const caso of Object.keys(FRASI)) {
        if (!FRASI[caso]) continue;
        st.caso = caso;
        await page.evaluate(() => { document.getElementById('auMsg').textContent = ''; });
        await modulo(page);
        await tocca(page, 'authForgot()');
        const s = await schermata(page), voluta = await attesa(page, lingua, FRASI[caso]);
        if (s.msg !== voluta || s.pannello) male.push(`${lingua} ${caso}: «${s.msg}» invece di «${voluta}»${s.pannello ? ' (e il pannello del codice aperto)' : ''}`);
        if (lingua === 'it') italiano[caso] = voluta;
        else if (voluta === (Array.isArray(FRASI[caso]) ? FRASI[caso][1].replace('{1}', '37') : FRASI[caso])) nonTradotte.push(`${lingua} ${caso}`);
      }
      if (lingua === 'it') {
        const testi = page.__console.join('\n');
        if (!/email_address_not_authorized/.test(testi) || !/cannot be used as it is not authorized/.test(testi) || !/email rate limit exceeded/.test(testi)) console1.push(testi.slice(0, 300));
      }
      await page.close();
    }
    ok('1. ogni errore dell\'invio ha la sua frase: servizio email, invio fallito, limite (un\'ora), richiesta ripetuta (secondi), troppe richieste, email non valida, servizio giù, rete — nelle cinque lingue', !male.length, male.slice(0, 4).join(' | '));
    ok('1. e nelle altre quattro lingue le frasi sono tradotte', !nonTradotte.length, nonTradotte.join(', '));
    ok('2. in console resta il perché intero (codice, stato, messaggio di Supabase)', !console1.length, console1.join(' | '));
  });

  /* ── 3. l'email senza account: come un invio riuscito ──────────────── */
  if (fare(3)) await prova('3', async () => {
    const viste = {};
    for (const caso of ['ok', 'nessuno', 'sconosciuto']) {
      const st = { caso, password: VECCHIA, chiamate: [] };
      const page = await apri(browser, { st });
      await modulo(page);
      await tocca(page, 'authForgot()');
      viste[caso] = Object.assign(await schermata(page), { richiesta: await page.evaluate(() => (ultimaRichiesta() || {}).tipo || '') });
      await page.close();
    }
    const uguale = JSON.stringify(viste.ok) === JSON.stringify(viste.nessuno) && JSON.stringify(viste.ok) === JSON.stringify(viste.sconosciuto);
    ok('3. un\'email senza account non si distingue da un invio riuscito (anche con «user_not_found»): il pannello del codice, a quell\'indirizzo', uguale && viste.ok.pannello && viste.ok.mail === EMAIL && !viste.ok.msg, JSON.stringify(viste));
  });

  /* ── 4. il percorso col codice a 6 cifre ───────────────────────────── */
  if (fare(4)) await prova('4', async () => {
    const st = { caso: 'ok', password: VECCHIA, chiamate: [] };
    const page = await apri(browser, { st });
    await modulo(page);
    await tocca(page, 'authForgot()');
    const inviata = st.chiamate.find(c => c.p === '/auth/v1/recover');
    const rit = inviata && new URLSearchParams(inviata.q).get('redirect_to');
    ok('4. «Password dimenticata?» chiede il recupero per quell\'email, col ritorno all\'indirizzo pubblico, e apre il pannello del codice',
      !!inviata && inviata.corpo.email === EMAIL && rit === PAGES + PERCORSO && (await schermata(page)).pannello, JSON.stringify({ corpo: inviata && inviata.corpo, rit }));
    await page.fill('#auCode', CODICE);
    await page.locator('#auRec button[onclick="authVerifyCode()"]').click();
    await page.waitForTimeout(1200);
    const foglio = await page.evaluate(() => { const m = document.getElementById('mNewPass'); return { aperto: m.classList.contains('active'), obbligatorio: m.classList.contains('obbligatorio'), croce: !!m.querySelector('.x-close') && getComputedStyle(m.querySelector('.x-close')).display !== 'none', dentro: !!session }; });
    ok('4. il codice giusto fa entrare e apre il foglio «Nuova password», obbligatorio (senza croce)', foglio.aperto && foglio.obbligatorio && !foglio.croce && foglio.dentro, JSON.stringify(foglio));
    await page.fill('#npPass', NUOVA);
    await page.locator('#mNewPass button[onclick="saveNewPass()"]').click();
    await page.waitForTimeout(1200);
    const salvata = await page.evaluate(() => ({ chiuso: !document.getElementById('mNewPass').classList.contains('active'), toast: window.__toast.slice(), recupero: recuperoInCorso() }));
    const altri = st.chiamate.find(c => c.p === '/auth/v1/logout' && /scope=others/.test(c.q));
    ok('4. la password nuova si salva (e si esce dagli altri dispositivi): il foglio si chiude, il recupero è finito', st.password === NUOVA && salvata.chiuso && !salvata.recupero && !!altri && salvata.toast.some(t => /Password aggiornata/.test(t)), JSON.stringify({ salvata, altri: !!altri }));
    /* fuori, e dentro con la password nuova (la vecchia non va) */
    await page.evaluate(() => esciDavvero());
    await page.waitForTimeout(800);
    await page.evaluate(() => { document.getElementById('authGate').style.display = 'flex'; auVai('in'); });
    await page.fill('#auEmail', EMAIL); await page.fill('#auPass', VECCHIA);
    await page.locator('#auBtnIn').click(); await page.waitForTimeout(900);
    const vecchia = await page.evaluate(() => ({ dentro: !!session, msg: document.getElementById('auMsg').textContent }));
    await page.fill('#auPass', NUOVA);
    await page.locator('#auBtnIn').click(); await page.waitForTimeout(1200);
    const nuova = await page.evaluate(() => ({ dentro: !!session, porta: getComputedStyle(document.getElementById('authGate')).display }));
    ok('4. fuori e di nuovo dentro: la vecchia password non va, la nuova sì', !vecchia.dentro && /sbagliat/i.test(vecchia.msg) && nuova.dentro && nuova.porta === 'none', JSON.stringify({ vecchia, nuova }));
    await page.close();
  });

  /* ── 5. il percorso col link della mail ────────────────────────────── */
  if (fare(5)) await prova('5', async () => {
    const st = { caso: 'ok', password: VECCHIA, chiamate: [] };
    const s0 = sessione();
    const hash = `#access_token=${s0.access_token}&expires_at=${s0.expires_at}&expires_in=3600&refresh_token=${s0.refresh_token}&token_type=bearer&type=recovery`;
    const page = await apri(browser, { st, hash });
    await page.waitForTimeout(800);
    const dentro = await page.evaluate(() => { const m = document.getElementById('mNewPass'); return { dentro: !!session, aperto: m.classList.contains('active'), obbligatorio: m.classList.contains('obbligatorio'), barra: location.href }; });
    ok('5. il link della mail fa entrare e apre il foglio «Nuova password» obbligatorio; nella barra niente token', dentro.dentro && dentro.aperto && dentro.obbligatorio && !/access_token|refresh_token/.test(dentro.barra), JSON.stringify(dentro));
    await page.fill('#npPass', NUOVA);
    await page.locator('#mNewPass button[onclick="saveNewPass()"]').click();
    await page.waitForTimeout(1200);
    const fatto = await page.evaluate(() => ({ chiuso: !document.getElementById('mNewPass').classList.contains('active'), dentro: !!session, recupero: recuperoInCorso() }));
    ok('5. e la password nuova si salva: si resta dentro', st.password === NUOVA && fatto.chiuso && fatto.dentro && !fatto.recupero, JSON.stringify(fatto));
    await page.close();
  });

  /* ── 6. il link d'accesso e la conferma ────────────────────────────── */
  if (fare(6)) await prova('6', async () => {
    const st = { caso: 'servizio', password: VECCHIA, chiamate: [] };
    const page = await apri(browser, { st });
    const frase = await attesa(page, 'it', FRASI.servizio), limite = await attesa(page, 'it', FRASI.limite);
    await modulo(page);
    await tocca(page, 'authMagic()');
    const magia = await schermata(page);
    st.caso = 'limite';
    await tocca(page, 'authMagic()');
    const magiaLimite = await schermata(page);
    st.caso = 'nessuno';
    await tocca(page, 'authMagic()');
    const magiaNessuno = await schermata(page);
    st.caso = 'ok';
    await tocca(page, 'authMagic()');
    const magiaOk = await schermata(page);
    ok('6. il link d\'accesso: il servizio email e il limite con le loro frasi; un\'email senza account come un invio riuscito', magia.msg === frase && magiaLimite.msg === limite && magiaNessuno.msg === magiaOk.msg && /Link inviato/.test(magiaOk.msg), JSON.stringify({ magia: magia.msg, magiaLimite: magiaLimite.msg, magiaNessuno: magiaNessuno.msg }));
    /* la registrazione: la conferma e' un'email */
    st.caso = 'servizio';
    await page.evaluate(() => auVai('su'));
    await page.fill('#auEmail', 'nuovo@esempio.it'); await page.fill('#auPass', 'nuova4567'); await page.fill('#auPass2', 'nuova4567');
    await page.locator('#auBtnUp').click(); await page.waitForTimeout(900);
    const conferma = await schermata(page);
    ok('6. la registrazione: se la conferma non può partire lo si dice com\'è, senza colpa', conferma.msg === frase, conferma.msg);
    await page.close();
  });

  console.log('\n' + r.join('\n'));
  const falliti = r.filter(x => x.includes('FALLITO')).length;
  console.log(`\n${r.length - falliti}/${r.length} passati`);
  const veri = errori.filter(e => !/ERR_BLOCKED_BY_CLIENT|Failed to load resource/.test(e));
  if (veri.length) console.log('\nErrori in pagina:\n' + [...new Set(veri)].slice(0, 15).join('\n'));
  await browser.close();
  process.exit(falliti || veri.length ? 1 : 0);
})();
