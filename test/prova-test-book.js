/* IL TEST BOOK E IL VIAGGIO DI PROVA.

   docs/TEST-BOOK.txt sono le prove da fare a mano, sul telefono, e
   docs/viaggio-di-prova.xlsx e' il viaggio che quelle prove usano. Servono
   solo finche' restano veri: un tasto che cambia nome, o un viaggio di
   prova che non si importa piu', e chi prova perde il tempo su un guasto
   che non c'e' (o non vede quello che c'e'). Qui:
   1. com'e' fatto il test book: la versione, gli indirizzi, i limiti noti,
      le 23 aree nell'ordine, ogni prova col suo codice, la priorita',
      «Prima:», i passi numerati, «Atteso:» e la riga dell'esito; le righe
      brevi; i codici citati che esistono; il giro rapido (al massimo 15
      prove A) e le funzioni senza prove automatiche;
   2. ogni nome fra «» (tasti, voci, messaggi) c'e' nell'app
      (nomi-test-book.js);
   3. il file Excel e' quello che scrive il generatore
      (fai-il-viaggio-di-prova.js), e i numeri del test book sono quelli
      delle sue righe;
   4. il viaggio di prova si importa senza errori incollando le celle: il
      riepilogo e' quello che dice IMP-01, alloggi e ore quelli di IMP-02;
   5. lo stesso dal file .xlsx, come lo sceglie chi prova (serve SheetJS,
      che `npm install` prende da cdn.sheetjs.com: senza, qui la parte si
      salta, sui server delle prove no). */
const fs = require('fs');
const path = require('path');
const { apriBrowser, APP, RADICE } = require('./browser');
const { serverFinti } = require('./rete-finta');
const { nomiMancanti } = require('./nomi-test-book');
const { viaggioDiProva, COLONNE, RIGHE, FILE: FILE_XLSX } = require('./fai-il-viaggio-di-prova');

const FILE_APP = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
const FILE_SW = fs.existsSync(path.join(path.dirname(FILE_APP), 'sw.js')) ? path.join(path.dirname(FILE_APP), 'sw.js') : path.join(RADICE, 'sw.js');
const HTML = fs.readFileSync(FILE_APP, 'utf8');
const SW = fs.readFileSync(FILE_SW, 'utf8');
const FILE_BOOK = path.join(RADICE, 'docs', 'TEST-BOOK.txt');
const BOOK = fs.existsSync(FILE_BOOK) ? fs.readFileSync(FILE_BOOK, 'utf8') : '';
let XLSX = null;
try { XLSX = require(path.join(RADICE, 'node_modules', 'xlsx')); } catch (e) {}

const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const r = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const primi = (a, n = 4) => a.slice(0, n).join(' | ') + (a.length > n ? ` (e altri ${a.length - n})` : '');
const errori = [];
const prova = async (nome, f) => { try { await f(); } catch (e) { ok(nome + ' — si è fermata', false, String((e && e.message) || e).split('\n')[0].slice(0, 240)); } };
/* il testo su una riga sola: le frasi del test book vanno a capo dove
   capita, e i controlli le leggono intere */
const piatto = s => s.replace(/\s+/g, ' ');

/* Le aree, nell'ordine d'uso chiesto (dicembre 2026). */
const AREE = ['AVVIO', 'ACC', 'VIAG', 'OGGI', 'TAPPA', 'PROG', 'MAPPA', 'SCOP', 'AI', 'SPESE', 'PREN', 'COMP', 'COND', 'VAL',
  'IMP', 'LIBRO', 'PDF', 'BACK', 'IMPO', 'RETE', 'PREM', 'LARGO', 'ACCE'];
/* Una riga sta sullo schermo del telefono, nel testo semplice di Safari:
   a 390 punti ci stanno circa 48 caratteri. Gli indirizzi non si spezzano. */
const RIGA_MAX = 46;

/* Le prove del test book: ogni intestazione «ID · priorita' · titolo», e il
   suo testo fino alla prossima intestazione o al prossimo titolo. */
function leProve(testo) {
  const righe = testo.split('\n');
  const prove = [], sezioni = [];
  let area = null, cur = null;
  const chiudi = () => { if (cur) { prove.push(cur); cur = null; } };
  righe.forEach((l, i) => {
    if (/^=+$/.test(l)) { chiudi(); return; }
    const s = /^(\d+)\. ([A-Z]+)(?: · (.+))?$/.exec(l);
    if (s && /^=+$/.test(righe[i - 1] || '')) { chiudi(); area = s[2]; sezioni.push({ n: +s[1], area: s[2], riga: i + 1 }); return; }
    if (/^[A-Z' ÀÈÉÌÒÙ]{4,}$/.test(l) && /^=+$/.test(righe[i - 1] || '')) { chiudi(); area = null; return; }
    const h = /^([A-Z]+)-(\d\d) · ([ABC]) · (.+)$/.exec(l);
    if (h) { chiudi(); cur = { id: `${h[1]}-${h[2]}`, area: h[1], n: +h[2], pr: h[3], titolo: h[4], sezione: area, riga: i + 1, righe: [] }; return; }
    if (cur) cur.righe.push(l);
  });
  chiudi();
  prove.forEach(p => { while (p.righe.length && !p.righe[p.righe.length - 1].trim()) p.righe.pop(); });
  return { prove, sezioni };
}

/* Il riepilogo che IMP-01 promette, letto dal test book stesso: cosi' la
   prova e il libro non possono dire due cose diverse. */
function promesse(testo) {
  const { prove } = leProve(testo);
  const blocco = id => { const p = prove.find(x => x.id === id); return p ? piatto(p.righe.join('\n')) : ''; };
  const i1 = blocco('IMP-01'), i2 = blocco('IMP-02');
  const num = (rx, s) => { const m = rx.exec(s); return m ? +m[1] : null; };
  const alloggi = [...i2.matchAll(/"([^"]+)" \((\w+)\) con check-in il giorno (\d+) alle (\d\d:\d\d) e check-out il giorno (\d+) alle (\d\d:\d\d)/g)]
    .map(m => ({ nome: m[1], tipo: m[2], gIn: +m[3], oraIn: m[4], gOut: +m[5], oraOut: m[6] }));
  return {
    lette: num(/«Righe lette: (\d+)»/, i1), importa: num(/«Importa (\d+) righe»/, i1),
    giorni: num(/«Giorni» (\d+)/, i1), att: num(/«Attività» (\d+)/, i1), alloggi: num(/«Alloggi» (\d+)/, i1),
    spese: num(/«Spese previste» (\d+)/, i1), saltate: num(/«Righe saltate» (\d+)/, i1),
    luoghi: num(/«Cerco i luoghi sulla mappa: \d+ di (\d+)»/, i1), alloggiIn: alloggi
  };
}

/* ── l'app: com'e' servita, e la ricerca dei luoghi finta ──────────────── */
let srv, browser;
const OGGI = new Date().toISOString().slice(0, 10);
const piu = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
async function apri() {
  const page = await browser.newPage({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  page.on('pageerror', e => errori.push('PAGEERROR: ' + e.message.split('\n')[0]));
  await page.addInitScript(() => {
    if (localStorage.getItem('prova-test-book')) return;
    localStorage.clear();
    localStorage.setItem('geppgo2', JSON.stringify({ trips: [], settings: {}, myName: 'Gepp', skipAuth: true, consentNotif: true }));
    localStorage.setItem('geppgo2_intro', '1');
    localStorage.setItem('prova-test-book', '1');
  });
  await page.goto(srv.app + '/Index%202.1.html', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof window.renderAll === 'function' && !document.getElementById('bootSplash'), null, { timeout: 30000 });
  return page;
}
/* Nominatim trova tutto, vicino a Lisbona (Sintra a Sintra), e tiene il
   conto delle domande; Photon non trova niente. Il resto della rete lo
   chiude la rete finta. */
async function finteMappe(p) {
  const domande = [];
  await p.route('**/nominatim.openstreetmap.org/**', route => {
    const u = new URL(route.request().url()), q = u.searchParams.get('q') || '';
    domande.push(q);
    const sintra = /sintra|pena|regaleira/i.test(q);
    const k = domande.length;
    const lat = (sintra ? 38.79 : 38.71) + (k % 7) * 0.004, lon = (sintra ? -9.39 : -9.14) + (k % 5) * 0.004;
    const corpo = [{ display_name: q + ', Lisboa, Portugal', lat: String(lat), lon: String(lon), class: 'tourism', type: 'attraction', importance: 0.8,
      address: { country_code: 'pt', city: sintra ? 'Sintra' : 'Lisboa' }, boundingbox: [String(lat - 0.01), String(lat + 0.01), String(lon - 0.01), String(lon + 0.01)] }];
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(corpo) });
  });
  await p.route('**/photon.komoot.io/**', route => route.fulfill({ status: 200, contentType: 'application/json', body: '{"features":[]}' }));
  return domande;
}
/* Le celle come le copia Excel in italiano: tabulazioni, la virgola per i
   decimali. */
const celle = () => [COLONNE, ...RIGHE].map(r => r.map(v => typeof v === 'number' ? String(v).replace('.', ',') : String(v)).join('\t')).join('\n');

/* Dalla schermata di controllo in poi, come IMP-01: la data del primo
   giorno (oggi), «Un viaggio nuovo», il nome, «Importa N righe», la ricerca
   dei luoghi fino in fondo. Torna quello che si legge e il viaggio. */
async function importaEGuarda(p, domande) {
  const controllo = await p.evaluate(() => {
    const c = document.getElementById('impControlla');
    return { visibile: !!c && c.style.display !== 'none', testo: c ? c.innerText : '', inizio: !!document.getElementById('impInizioData'),
      nome: !!document.getElementById('impNomeViaggio'), msg: (document.getElementById('impMsg') || {}).textContent || '' };
  });
  if (!controllo.visibile) throw new Error('la schermata di controllo non c\'è: ' + controllo.msg.trim().slice(0, 120));
  if (controllo.inizio) { await p.fill('#impInizioData', OGGI); await p.dispatchEvent('#impInizioData', 'change'); await p.waitForTimeout(300); }
  const nuovo = p.locator('input[name="impDest"][value="nuovo"]');
  if (await nuovo.count()) { await nuovo.check(); await p.waitForTimeout(200); }
  await p.fill('#impNomeViaggio', 'Lisbona di prova');
  const tasto = (await p.textContent('#impControlla .imp-vai')).trim();
  const daSistemare = await p.evaluate(() => (document.getElementById('impControlla').innerText.match(/Righe da sistemare: \d+/) || [''])[0]);
  await p.click('#impControlla .imp-vai');
  await p.waitForFunction(() => document.getElementById('impFatto').style.display !== 'none', null, { timeout: 15000 });
  const subito = await p.evaluate(() => (document.getElementById('impGeoT') || {}).textContent || '');
  await p.waitForFunction(() => { const n = document.getElementById('impDaSistemare'); return n && /^\d+$/.test(n.textContent.trim()); }, null, { timeout: 120000 });
  const fatto = await p.evaluate(() => ({
    titolo: (document.querySelector('#impFatto .imp-ok-t') || {}).textContent || '',
    tab: Object.fromEntries([...document.querySelectorAll('#impFatto .imp-tab tr')].map(tr => [tr.cells[0].textContent.trim(), tr.cells[1].textContent.trim()])),
    geo: (document.getElementById('impGeoT') || {}).textContent || ''
  }));
  await p.click('#impFatto button.btn-primario');
  await p.waitForTimeout(800);
  const vg = await p.evaluate(() => {
    const t = T();
    const att = t.days.flatMap((d, gi) => d.activities.map(a => ({ g: gi + 1, n: a.name, o: a.time || '', f: a.timeEnd || '', lat: a.lat, senza: !!a.senzaPosizione, al: a.alloggio || '', hid: a.hotelId || null })));
    return { nome: t.name, cur: t.currency, giorni: t.days.map(d => d.date), multi: !!t.multiCity, dest: t.destination,
      att, alloggi: (t.hotels || []).map(h => ({ id: h.id, mostra: nomeAlloggio(h), tipo: tipoAlloggio(h), breve: ALLOGGI_TIPI[tipoAlloggio(h)].breve, ci: h.checkIn, co: h.checkOut, oi: h.oraCheckIn || '', oo: h.oraCheckOut || '', lat: h.lat })),
      spese: t.expenses.map(e => ({ d: e.desc, a: e.origAmount, c: e.origCurrency, pagata: !!e.paid })) };
  });
  return { controllo, tasto, daSistemare, subito, fatto, vg, domande: domande.slice() };
}

/* I controlli di un'importazione, uguali per le celle e per il file. */
function guardaImportazione(nome, x, P) {
  const lettoNel = /Righe lette: (\d+)/.exec(x.controllo.testo);
  ok(`${nome}: «Righe lette: ${P.lette}», la data del primo giorno, il nome, «Importa ${P.importa} righe», niente da sistemare`,
    !!lettoNel && +lettoNel[1] === P.lette && x.controllo.inizio && x.controllo.nome && x.tasto === `Importa ${P.importa} righe` && !x.daSistemare,
    `${lettoNel ? lettoNel[0] : 'nessun «Righe lette»'}, tasto «${x.tasto}»${x.daSistemare ? ', ' + x.daSistemare : ''}`);
  const tab = x.fatto.tab;
  const atteso = { Giorni: P.giorni, 'Attività': P.att, Alloggi: P.alloggi, 'Spese previste': P.spese, 'Righe saltate': P.saltate, 'Luoghi da sistemare': 0 };
  const diversi = Object.entries(atteso).filter(([k, v]) => String(tab[k]) !== String(v)).map(([k, v]) => `${k} ${tab[k]} invece di ${v}`);
  ok(`${nome}: il riepilogo è quello di IMP-01 (Giorni ${P.giorni}, Attività ${P.att}, Alloggi ${P.alloggi}, Spese previste ${P.spese}, Righe saltate ${P.saltate}) e alla fine non resta niente da sistemare`,
    /Lisbona di prova/.test(x.fatto.titolo) && !diversi.length, diversi.join(', ') || x.fatto.titolo);
  const cercati = new RegExp(`di ${P.luoghi}$`).test(x.subito.trim()) && x.fatto.geo.trim() === `Luoghi trovati: ${P.luoghi} di ${P.luoghi}`;
  ok(`${nome}: la ricerca cerca ${P.luoghi} luoghi, uno alla volta, e li trova tutti; «Pranzo libero» non si cerca e resta senza foto e senza segno finto`,
    cercati && !x.domande.some(q => /pranzo libero/i.test(q)) && x.vg.att.filter(a => a.n === 'Pranzo libero').every(a => a.lat == null),
    `«${x.subito.trim()}» → «${x.fatto.geo.trim()}», ${x.domande.length} domande`);
  const v = x.vg;
  const giorniOk = v.giorni.length === P.giorni && v.giorni[0] === OGGI && v.giorni[P.giorni - 1] === piu(OGGI, P.giorni - 1);
  ok(`${nome}: il viaggio «Lisbona di prova» in euro, ${P.giorni} giorni da oggi, su Lisbona e Sintra`,
    v.nome === 'Lisbona di prova' && v.cur === 'EUR' && giorniOk && v.multi && /Lisbona/.test(v.dest) && /Sintra/.test(v.dest),
    `${v.nome}, ${v.cur}, ${v.giorni[0]}…${v.giorni[v.giorni.length - 1]}, «${v.dest}»`);
  /* le attivita' con le ore delle righe, nel loro giorno */
  const male = [];
  RIGHE.forEach(([g, o, f, att, , , , tipo]) => {
    if (/^(hotel|casa)$/i.test(tipo)) return;
    const a = v.att.find(z => z.n === att && z.g === g && !z.al);
    if (!a) male.push(`manca «${att}» nel giorno ${g}`);
    else if (a.o !== o || (f && a.f !== f)) male.push(`«${att}» alle ${a.o}–${a.f} invece di ${o}–${f}`);
  });
  ok(`${nome}: le ${P.att} attività nei loro giorni, con le ore delle righe`, !male.length, primi(male));
  /* gli alloggi di IMP-02: nome a schermo, tipo, notti, ore e le tappe */
  const al = [];
  for (const a of P.alloggiIn) {
    const h = v.alloggi.find(z => z.mostra === a.nome);
    if (!h) { al.push(`manca «${a.nome}» (ci sono: ${v.alloggi.map(z => z.mostra).join(', ')})`); continue; }
    if (h.breve !== a.tipo) al.push(`«${a.nome}» è ${h.breve}, non ${a.tipo}`);
    if (h.ci !== v.giorni[a.gIn - 1] || h.co !== v.giorni[a.gOut - 1]) al.push(`«${a.nome}» dal ${h.ci} al ${h.co}`);
    if (h.oi !== a.oraIn || h.oo !== a.oraOut) al.push(`«${a.nome}» check-in ${h.oi}, check-out ${h.oo}`);
    const tin = v.att.find(z => z.hid === h.id && z.al === 'in'), tout = v.att.find(z => z.hid === h.id && z.al === 'out');
    if (!tin || tin.g !== a.gIn || tin.o !== a.oraIn) al.push(`la tappa del check-in di «${a.nome}»: ${tin ? 'giorno ' + tin.g + ' alle ' + tin.o : 'non c\'è'}`);
    if (!tout || tout.g !== a.gOut || tout.o !== a.oraOut) al.push(`la tappa del check-out di «${a.nome}»: ${tout ? 'giorno ' + tout.g + ' alle ' + tout.o : 'non c\'è'}`);
    if (h.lat == null) al.push(`«${a.nome}» senza posizione`);
  }
  ok(`${nome}: gli alloggi di IMP-02 (${P.alloggiIn.map(a => a.nome).join(', ')}), col tipo, le notti, le ore e le tappe di check-in e check-out`,
    P.alloggiIn.length === P.alloggi && v.alloggi.length === P.alloggi && !al.length, primi(al));
  /* le spese previste: una per riga col costo, nella sua valuta */
  const conCosto = RIGHE.filter(rr => rr[8] !== '');
  const sp = [];
  conCosto.forEach(([, , , att, luogo, , , , costo, valuta]) => {
    const e = v.spese.find(z => Math.abs(z.a - costo) < 0.001 && z.c === (valuta || 'EUR') && !z.pagata);
    if (!e) sp.push(`manca la spesa prevista di ${costo} ${valuta} («${att}»)`);
  });
  ok(`${nome}: ${conCosto.length} spese previste, due in dollari (Oceanário e tuk-tuk), nessuna già pagata`,
    v.spese.length === conCosto.length && !sp.length && v.spese.filter(e => e.c === 'USD').length === 2, primi(sp) || `${v.spese.length} spese`);
}

(async () => {
  /* ── 1. com'e' fatto il test book ─────────────────────────────────────── */
  if (fare(1)) await prova('1', async () => {
    ok('1. docs/TEST-BOOK.txt c\'è', !!BOOK);
    if (!BOOK) return;
    const ver = /^Versione dell'app: (\d{4}-\d\d-\d\d \d\d:\d\d)$/m.exec(BOOK);
    const app = /const VERSIONE_APP\s*=\s*'([^']+)'/.exec(HTML);
    ok('1. in cima la versione dell\'app a cui si riferisce (AAAA-MM-GG HH:MM), non più nuova di VERSIONE_APP',
      !!ver && !!app && ver[1] <= app[1], `test book ${ver ? ver[1] : 'senza versione'}, app ${app ? app[1] : '?'}`);
    const p = piatto(BOOK);
    /* e come la mostra il Profilo, in italiano: chi prova confronta quella */
    const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
    const leggibile = ver ? `${+ver[1].slice(8, 10)} ${MESI[+ver[1].slice(5, 7) - 1]} ${ver[1].slice(0, 4)}, ${ver[1].slice(11)}` : '?';
    ok(`1. e come la mostra il Profilo («Versione del ${leggibile}»)`, p.includes(`«Versione del ${leggibile}»`));
    ok('1. gli indirizzi diretti del test book e del viaggio di prova, e come preparare il telefono, caricare il viaggio, segnare l\'esito e riportare un problema',
      p.includes('https://raw.githubusercontent.com/87jg2gk7tn-bit/GeppGo/main/docs/TEST-BOOK.txt') &&
      p.includes('https://raw.githubusercontent.com/87jg2gk7tn-bit/GeppGo/main/docs/viaggio-di-prova.xlsx') &&
      ['PREPARARE IL TELEFONO', 'IL VIAGGIO DI PROVA', 'COME SEGNARE L\'ESITO', 'COME RIPORTARMI UN PROBLEMA', 'LIMITI NOTI'].every(s => p.includes(s)));
    ok('1. i limiti noti che non sono guasti: le email solo agli indirizzi del team di Supabase, le notifiche ad app chiusa con l\'app nativa, la mappa senza rete per il tempo di Esri',
      /team del progetto Supabase/.test(p) && /Ad app chiusa servirà l'app nativa/.test(p) && /solo per il tempo che Esri permette/.test(p));
    const { prove, sezioni } = leProve(BOOK);
    ok(`1. le ${AREE.length} aree nell'ordine d'uso (${AREE.join(', ')})`,
      sezioni.length === AREE.length && sezioni.every((s, i) => s.n === i + 1 && s.area === AREE[i]), sezioni.map(s => s.n + '.' + s.area).join(' '));
    const male = [], visti = new Set();
    for (const pr of prove) {
      const t = pr.righe;
      if (visti.has(pr.id)) male.push(`${pr.id} due volte`); visti.add(pr.id);
      if (pr.sezione !== pr.area) male.push(`${pr.id} sta nell'area ${pr.sezione}`);
      if (!t.some(l => l.startsWith('Prima: '))) male.push(`${pr.id} senza «Prima:»`);
      const passi = t.map(l => /^(\d+)\. /.exec(l)).filter(Boolean).map(m => +m[1]);
      if (!passi.length || passi.some((n, i) => n !== i + 1)) male.push(`${pr.id}: i passi ${passi.join(',') || 'mancano'}`);
      if (!t.some(l => /^Atteso[:,]/.test(l))) male.push(`${pr.id} senza «Atteso:»`);
      if (t[t.length - 1] !== 'Esito: OK / KO — note:') male.push(`${pr.id}: l'ultima riga non è l'esito`);
    }
    const perArea = AREE.map(a => prove.filter(pr => pr.area === a).map(pr => pr.n).sort((x, y) => x - y));
    perArea.forEach((ns, i) => { if (!ns.length || ns.some((n, j) => n !== j + 1)) male.push(`${AREE[i]}: i numeri ${ns.join(',') || 'mancano'}`); });
    const conta = k => prove.filter(pr => pr.pr === k).length;
    ok(`1. ogni prova ha il codice, la priorità A/B/C, «Prima:», i passi numerati, «Atteso:» e «Esito: OK / KO — note:» (${prove.length} prove: ${conta('A')} A, ${conta('B')} B, ${conta('C')} C)`,
      prove.length >= 100 && !male.length, primi(male));
    const lunghe = BOOK.split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => [...l].length > RIGA_MAX && !/https?:\/\//.test(l));
    ok(`1. righe brevi, da leggere sul telefono (al massimo ${RIGA_MAX} caratteri, gli indirizzi a parte)`, !lunghe.length, primi(lunghe.map(([n, l]) => `riga ${n}: ${l.length}`)));
    const ids = new Set(prove.map(pr => pr.id));
    const citati = [...BOOK.matchAll(/\b([A-Z]{2,6})-(\d\d)\b/g)].map(m => m[0]).filter(c => !ids.has(c));
    ok('1. ogni prova citata nel testo esiste', !citati.length, primi([...new Set(citati)]));
    const giro = /IL GIRO RAPIDO\n=+\n([\s\S]*?)\n=+\n/.exec(BOOK);
    const nelGiro = giro ? [...giro[1].matchAll(/^\s*\d+\.\s+([A-Z]+-\d\d)\b/gm)].map(m => m[1]) : [];
    const nonA = nelGiro.filter(id => !prove.some(pr => pr.id === id && pr.pr === 'A'));
    ok('1. il giro rapido: al massimo 15 prove, tutte A, ognuna una volta', nelGiro.length >= 5 && nelGiro.length <= 15 && !nonA.length && new Set(nelGiro).size === nelGiro.length,
      `${nelGiro.length} prove${nonA.length ? ', non A: ' + nonA.join(', ') : ''}`);
    const senza = /FUNZIONI SENZA PROVE AUTOMATICHE\n=+\n([\s\S]*)$/.exec(BOOK);
    const voci = senza ? (senza[1].match(/^- /gm) || []).length : 0;
    ok('1. in fondo le funzioni senza prove automatiche, con le prove a mano che le coprono', voci >= 8 && /[A-Z]+-\d\d/.test(senza ? senza[1] : ''), `${voci} voci`);
  });

  /* ── 2. i nomi ──────────────────────────────────────────────────────── */
  if (fare(2)) await prova('2', async () => {
    const n = nomiMancanti(BOOK, HTML);
    ok(`2. ogni nome fra «» c'è nell'app (${n.tutti.length} nomi), e ogni «» è chiusa`, n.tutti.length > 300 && !n.mancanti.length && !n.aperte,
      primi(n.mancanti.map(c => `riga ${c.riga}: «${c.nome}»`), 6));
  });

  /* ── 3. il file Excel e i numeri del test book ─────────────────────────── */
  if (fare(3)) await prova('3', async () => {
    const su = fs.existsSync(FILE_XLSX) ? fs.readFileSync(FILE_XLSX) : null;
    ok('3. docs/viaggio-di-prova.xlsx è quello del generatore, byte per byte (si rifà con node test/fai-il-viaggio-di-prova.js)',
      !!su && Buffer.compare(su, viaggioDiProva()) === 0, su ? `${su.length} byte` : 'il file non c\'è');
    const P = promesse(BOOK);
    const alloggio = rr => /^(hotel|casa)$/i.test(rr[7]);
    const righeAlloggio = RIGHE.filter(alloggio).length;
    const conti = { lette: RIGHE.length, importa: RIGHE.length, giorni: new Set(RIGHE.map(rr => rr[0])).size, att: RIGHE.length - righeAlloggio, alloggi: righeAlloggio / 2,
      spese: RIGHE.filter(rr => rr[8] !== '').length, saltate: 0,
      luoghi: RIGHE.filter(rr => !alloggio(rr) && (rr[4] || rr[5])).length + righeAlloggio / 2 };
    const diversi = Object.entries(conti).filter(([k, v]) => P[k] !== v).map(([k, v]) => `${k}: test book ${P[k]}, righe ${v}`);
    ok(`3. i numeri di IMP-01 sono quelli delle righe del viaggio di prova (${RIGHE.length} righe, ${conti.att} attività, ${conti.alloggi} alloggi, ${conti.spese} spese, ${conti.luoghi} luoghi)`,
      !diversi.length && P.alloggiIn.length === conti.alloggi, primi(diversi));
    const fra = /^Cinque giorni a Lisbona/m.test(BOOK) && conti.giorni === 5 && RIGHE.some(rr => /^casa$/i.test(rr[7]) && !rr[4] && rr[5]) &&
      RIGHE.some(rr => /^hotel$/i.test(rr[7]) && rr[4]) && RIGHE.some(rr => /treno/i.test(rr[7])) && new Set(RIGHE.map(rr => rr[9]).filter(Boolean)).size >= 2 &&
      RIGHE.some(rr => !rr[4] && !rr[5] && !/^(hotel|casa)$/i.test(rr[7]));
    ok('3. il viaggio di prova ha quello che le prove usano: 5 giorni a Lisbona, un hotel col nome e una casa con la sola via, il treno, due valute, un posto senza luogo', fra);
  });

  if (fare(4) || fare(5)) {
    srv = await serverFinti({ html: HTML, sw: SW });
    browser = await apriBrowser({ args: srv.args });
  }
  const P = promesse(BOOK);

  /* ── 4. l'importazione, incollando le celle ─────────────────────────── */
  if (fare(4)) await prova('4', async () => {
    const p = await apri();
    const domande = await finteMappe(p);
    await p.evaluate(() => openImport());
    await p.waitForTimeout(300);
    await p.fill('#impTripText', celle());
    await p.click('#impScegli button.btn-secondario');
    await p.waitForTimeout(500);
    guardaImportazione('4. incollando le celle', await importaEGuarda(p, domande), P);
    /* e il viaggio si apre: Oggi, il Programma del giorno 3 e gli alloggi */
    const vista = await p.evaluate(async () => {
      const aspetta = ms => new Promise(ok => setTimeout(ok, ms));
      const oggi = document.body.innerText;
      openDay(2); await aspetta(700);
      const prog = document.getElementById('mDay') ? document.getElementById('mDay').innerText : '';
      try { closeSheet('mDay'); } catch (e) {}
      await aspetta(300);
      apriPrenotazioni('hotel'); await aspetta(600);
      return { oggi: /Lisbona/.test(oggi), prog, pren: document.body.innerText };
    });
    ok('4. il viaggio si apre: Oggi su Lisbona, nel Programma del giorno 3 «Check-out» dell\'hotel e «Check-in» della casa, in Alloggi «Casa · Rua da Rosa 57»',
      vista.oggi && /Check-out/.test(vista.prog) && /Check-in/.test(vista.prog) && /Casa · Rua da Rosa 57/.test(vista.pren) && /Hotel Lisboa Plaza/.test(vista.pren));
    await p.close();
  });

  /* ── 5. l'importazione dal file .xlsx ───────────────────────────────── */
  if (fare(5)) await prova('5', async () => {
    if (!XLSX) {
      const msg = 'SheetJS non è installato (npm install lo prende da cdn.sheetjs.com)';
      if (process.env.PROVE_TUTTE) ok('5. dal file viaggio-di-prova.xlsx', false, msg); else console.log('  (5 saltata: ' + msg + ')');
      return;
    }
    const p = await apri();
    const domande = await finteMappe(p);
    await p.evaluate(() => openImport());
    await p.waitForTimeout(300);
    await p.setInputFiles('#impFile', FILE_XLSX);
    await p.waitForFunction(() => document.getElementById('impControlla').style.display !== 'none' || ((document.getElementById('impMsg') || {}).textContent || '').trim() && !/Apro il file/.test(document.getElementById('impMsg').textContent), null, { timeout: 30000 });
    await p.waitForTimeout(300);
    const nome = await p.evaluate(() => (document.getElementById('impNomeViaggio') || {}).value || '');
    guardaImportazione('5. dal file viaggio-di-prova.xlsx', await importaEGuarda(p, domande), P);
    ok('5. il nome che l\'app propone viene dal file («viaggio-di-prova»), e IMP-01 dice di scriverlo', nome === 'viaggio-di-prova' && /«Nome del viaggio» "Lisbona di prova"/.test(piatto(BOOK)), `«${nome}»`);
    await p.close();
  });

  ok('nessun errore in pagina', !errori.length, primi(errori, 3));
  console.log('\nIL TEST BOOK E IL VIAGGIO DI PROVA');
  console.log(r.join('\n'));
  const falliti = r.filter(x => x.includes('FALLITO')).length;
  console.log(`\n${r.length - falliti}/${r.length} passati`);
  if (browser) await browser.close();
  if (srv) srv.chiudi();
  process.exit(falliti ? 1 : 0);
})();
