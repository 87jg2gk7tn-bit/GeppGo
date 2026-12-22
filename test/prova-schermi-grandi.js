/* GLI SCHERMI GRANDI (Layout 3): l'esterno e l'interno dell'iPhone Duo,
   l'iPad e il computer, con le decisioni del Passo 0.

   1. in francese a 320 px la barra dice «Accueil» e «Agenda», intere; le
      traduzioni confermate sono quelle in uso; la regola dei 2 e 3 tocchi
      sta in CLAUDE.md;
   2. la copia che va online (test/fai-il-sito.js) non ha commenti, tranne
      quelli di licenza, e il file di lavoro sì; nel browser si comporta come
      l'originale (stessi fogli di stile, stessa pagina, l'app parte senza
      errori); le prove principali passano anche su di lei; i KB compressi
      scendono; i flussi di GitHub la fanno, la provano e la pubblicano;
   3. nessun margine sicuro scritto in forma abbreviata per i due lati, e col
      margine di un lato solo (la fotocamera del Duo) il contenuto si sposta
      da quella parte e basta;
   4. alle larghezze del Passo 1 niente scorre di lato, niente esce dallo
      schermo, niente testo tagliato, in 5 lingue e nei due temi;
   5. da 900 px (o in orizzontale su uno schermo grande) la barra sta di lato
      con icona e parola; sotto resta in basso;
   6. sugli schermi larghi i fogli sono schede centrate, con l'azione
      principale visibile in fondo;
   7. il Programma largo: due colonne, la mappa ferma, la tappa e il suo
      segnaposto accesi insieme;
   8. a 385 px (Split View) e sull'esterno del Duo l'app e' quella del
      telefono;
   9. su un iPhone normale (390 x 844) l'aspetto non cambia: le schermate
      sono quelle di prima della Layout 3, pixel per pixel;
   10. nessuna violazione grave di axe sulle schermate larghe; il CSS in testa
       resta piccolo.

   `node test/prova-schermi-grandi.js 4 7` fa solo le prove 4 e 7. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');
const { spawnSync } = require('child_process');
const { apriBrowser, APP, RADICE } = require('./browser');
const { apriPagina, MISURA, NOMI, VIAGGIO, att } = require('./schermate');
const { misura } = require('./prova-accessibilita');
const sito = require('./fai-il-sito');

const r = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const errori = [];
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (nome, fn) => { try { await fn(); } catch (e) { ok(nome, false, 'si è fermata: ' + e.message.split('\n')[0]); } };
const primi = (l, n = 5) => l.slice(0, n).join(' | ') + (l.length > n ? ` (e altri ${l.length - n})` : '');
const kb = n => (n / 1024).toFixed(1).replace('.', ',') + ' KB';
const LINGUE = ['it', 'en', 'es', 'fr', 'pt'];
const LAVORO = fs.readFileSync(path.join(RADICE, 'Index 2.1.html'), 'utf8');
/* Le misure del Passo 1 */
const MISURE = [['Split View', 385, 800], ['esterno del Duo', 466, 678], ['interno del Duo in verticale', 670, 870],
  ['interno del Duo in orizzontale', 950, 585], ['iPad', 1024, 768], ['computer', 1280, 800]];
/* L'ultima versione prima della Layout 3 (la Layout 2): per la prova 9. */
const RIFERIMENTO = 'b8a2eb5';
const apri = (browser, o = {}) => apriPagina(browser, Object.assign({ errori, chiave: 'sg-' + Math.random(), attesa: 600 }, o));
const chiudiFogli = p => p.evaluate(() => document.querySelectorAll('.modal.active').forEach(m => { try { closeSheet(m.id); } catch (e) { m.classList.remove('active'); } }));
/* Le animazioni finite e i messaggi via: si misura una schermata ferma. */
const ferma = async (p, ms = 350) => {
  await p.waitForTimeout(ms);
  await p.evaluate(() => { document.getAnimations().forEach(a => { try { a.finish(); } catch (e) {} }); document.querySelectorAll('.toast').forEach(x => x.remove()); });
};
/* Il margine sicuro di un lato solo, come la fotocamera del Duo: Chromium lo
   finge con il suo protocollo (Emulation.setSafeAreaInsetsOverride). */
async function margini(page, insets) {
  const s = await page.context().newCDPSession(page);
  await s.send('Emulation.setSafeAreaInsetsOverride', { insets: Object.assign({ top: 0, bottom: 0, left: 0, right: 0 }, insets) });
  await page.waitForTimeout(250);
  return s;
}
/* I commenti di una pagina, contati con gli stessi lettori della copia. */
function contaCommenti(html) {
  const n = { js: 0, css: 0, html: 0 };
  for (const p of sito.pezziHtml(html)) {
    if (p.tipo === 'commento') { if (!p.testo.startsWith('!')) n.html++; continue; }
    if (/\bsrc\s*=/i.test(p.apertura)) continue;
    const dentro = html.slice(p.start, p.end);
    if (p.tipo === 'style') n.css += sito.commentiCss(dentro).filter(c => !c.testo.startsWith('!')).length;
    else if (sito.eJavaScript(p.apertura)) n.js += sito.commentiJs(dentro, 'script').filter(c => !(c.blocco && c.testo.startsWith('!'))).length;
  }
  return n;
}
/* Due foto uguali? Si confrontano nel browser, pixel per pixel: una
   differenza vera (un colore, un bordo, una scritta spostata) ne cambia
   centinaia; l'arrotondamento dei bordi delle lettere qualche decina. */
const CONFRONTA = async ([a, b]) => {
  const carica = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/png;base64,' + src; });
  const [ia, ib] = await Promise.all([carica(a), carica(b)]);
  if (ia.width !== ib.width || ia.height !== ib.height) return { diversi: -1, totale: 0 };
  const dati = img => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
  const da = dati(ia), db = dati(ib);
  let diversi = 0;
  for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) > 24 || Math.abs(da[i + 1] - db[i + 1]) > 24 || Math.abs(da[i + 2] - db[i + 2]) > 24) diversi++;
  return { diversi, totale: da.length / 4 };
};

(async () => {
  const browser = await apriBrowser();

  /* ── 1. Passo 0: il francese, le traduzioni, la regola dei tocchi ───────── */
  if (fare(1)) await prova('1', async () => {
    const p = await apri(browser, { lingua: 'fr', larghezza: 320 });
    const b = await p.evaluate(async () => {
      await document.fonts.ready; navAdatta();
      const pista = document.querySelector('.nav .nav-track');
      const voci = [...pista.querySelectorAll('.ni-tx')].map(t => {
        const rg = document.createRange(); rg.selectNodeContents(t);
        const q = t.getBoundingClientRect();
        return { testo: t.textContent.trim(), intera: t.scrollWidth <= t.clientWidth + 0.5 && rg.getBoundingClientRect().width <= q.width + 0.5, dentro: q.left >= 0 && q.right <= innerWidth };
      });
      const scorre = pista.scrollWidth > pista.clientWidth + 1;
      openDay(0); await new Promise(r => setTimeout(r, 400));
      /* il nome della schermata apre l'occhiello in maiuscolo («AGENDA · JOUR 1 SUR 4») */
      return { voci, scorre, vero: document.fonts.check('600 12px "Plus Jakarta Sans"'), titolo: document.getElementById('ttEyebrow').textContent.split(' · ')[0].trim() };
    });
    await p.close();
    const acc = b.voci.find(v => v.testo === 'Accueil'), age = b.voci.find(v => v.testo === 'Agenda');
    ok('1. in francese a 320 px la barra dice «Accueil» e «Agenda», intere e a schermo, e la barra non scorre',
      !!acc && !!age && acc.intera && age.intera && acc.dentro && age.dentro && !b.scorre,
      b.voci.map(v => v.testo + (v.intera ? '' : ' (tagliata)')).join(' · ') + (b.vero ? ', caratteri veri' : ', caratteri di riserva'));
    ok('1. e la schermata si chiama «Agenda» anche nel titolo', b.titolo === 'AGENDA', b.titolo);
    const q = await apri(browser);
    const d = await q.evaluate(() => {
      const voce = k => ['en', 'es', 'fr', 'pt'].map(l => DIZIONARIO[l][k]);
      const fr = Object.entries(DIZIONARIO.fr).filter(([k, v]) => /Programma/.test(k) && /programme/i.test(v)).map(([k, v]) => v);
      return { programma: voce('Programma'), prenotazioni: voce('Prenotazioni'), oggi: DIZIONARIO.fr.Oggi, fr,
        mappa: MAPPA_APP.split('\n').find(l => l.startsWith('- La barra in basso')) || '' };
    });
    await q.close();
    ok('1. «Programma» = Schedule / Programa / Agenda / Roteiro', JSON.stringify(d.programma) === '["Schedule","Programa","Agenda","Roteiro"]', d.programma.join(' / '));
    ok('1. «Prenotazioni» = Bookings / Reservas / Réservations / Reservas', JSON.stringify(d.prenotazioni) === '["Bookings","Reservas","Réservations","Reservas"]', d.prenotazioni.join(' / '));
    ok('1. «Oggi» in francese è «Accueil»', d.oggi === 'Accueil', d.oggi);
    ok('1. in francese nessuna frase chiama più la schermata «programme» («au programme», che vuol dire previsto, resta)', !d.fr.length, primi(d.fr, 3));
    ok('1. l\'assistente riceve i nomi della barra in ogni lingua (MAPPA_APP): in francese Accueil · Agenda',
      /francese Accueil · Agenda · Découvrir · Dépenses · Réservations/.test(d.mappa) && /inglese Today · Schedule/.test(d.mappa));
    const claude = fs.readFileSync(path.join(RADICE, 'CLAUDE.md'), 'utf8').replace(/\s+/g, ' ');
    ok('1. CLAUDE.md: 2 tocchi per le funzioni d\'uso frequente, 3 per impostazioni e azioni rare, sempre con voci scritte',
      /Le funzioni d'uso frequente si raggiungono dalla Home o dalla barra in basso in al massimo 2 tocchi; impostazioni e azioni rare \(per esempio rinominare, cambiare i giorni o eliminare un viaggio\) in al massimo 3\. Sempre tramite voci con un testo leggibile, mai solo icone o gesti\./.test(claude));
  });

  /* ── 2. la copia che va online ─────────────────────────────────────────── */
  if (fare(2)) await prova('2', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'geppgo-sito-'));
    try {
      const { misure } = sito.faiIlSito(dir, { zitto: true });
      const copia = fs.readFileSync(path.join(dir, 'Index 2.1.html'), 'utf8');
      const nL = contaCommenti(LAVORO), nC = contaCommenti(copia);
      ok('2. la copia non ha commenti (JavaScript, CSS e HTML), il file di lavoro sì',
        nC.js === 0 && nC.css === 0 && nC.html === 0 && nL.js > 500 && nL.css > 100 && nL.html > 20,
        `lavoro ${nL.js} JS, ${nL.css} CSS, ${nL.html} HTML — copia ${nC.js}, ${nC.css}, ${nC.html}`);
      const altre = sito.PAGINE.filter(f => f !== 'Index 2.1.html').map(f => [f, contaCommenti(fs.readFileSync(path.join(dir, f), 'utf8'))])
        .concat([['sw.js', { js: sito.commentiJs(fs.readFileSync(path.join(dir, 'sw.js'), 'utf8'), 'script').filter(c => !(c.blocco && c.testo.startsWith('!'))).length, css: 0, html: 0 }]])
        .filter(([, n]) => n.js || n.css || n.html).map(([f, n]) => `${f}: ${n.js + n.css + n.html}`);
      ok('2. e nemmeno le altre pagine e la service worker', !altre.length, altre.join(', '));
      /* Le cartelle arrivano intere, sottocartelle comprese: le anteprime di
         stile hanno le foto in anteprime/foto, e una copia a un livello solo
         le lasciava a casa. */
      const tutti = (d, pre = '') => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? tutti(path.join(d, e.name), pre + e.name + '/') : [pre + e.name]);
      const mancano = sito.CARTELLE.flatMap(c => tutti(path.join(RADICE, c), c + '/')).filter(f => !fs.existsSync(path.join(dir, f)));
      ok('2. le cartelle che vanno online arrivano nella copia intere, con le sottocartelle (' + sito.CARTELLE.join(', ') + ')', !mancano.length, mancano.slice(0, 5).join(', '));
      const js = sito.senzaCommentiJs('a=1;/*! licenza MIT */\n// via\nb=2/* via */+3\n'), css = sito.senzaCommentiCss('a{margin:1px/**/2px}/*! licenza */');
      ok('2. restano solo i commenti di licenza (/*! … */), e dove un commento separava due pezzi resta uno spazio',
        /\/\*! licenza MIT \*\//.test(js) && !/via/.test(js) && /\/\*! licenza \*\//.test(css) && /1px 2px/.test(css), JSON.stringify([js, css]));
      /* I token della copia sono quelli dell'originale, a capo compresi: lo
         controlla la copia stessa mentre si fa, qui lo si rifà da fuori. */
      const scr = h => sito.pezziHtml(h).filter(p => p.tipo === 'script' && !/\bsrc\s*=/i.test(p.apertura)).map(p => h.slice(p.start, p.end));
      const sL = scr(LAVORO), sC = scr(copia);
      const eL = sL.map(s => sito.staccaDizionari(s)), eC = sL.map((s, i) => sito.staccaDizionari(sC[i] || ''));
      const diversi = eL.map((s, i) => JSON.stringify(sito.tokenJs(s.js, 'script')) === JSON.stringify(sito.tokenJs(eC[i].js, 'script')) ? null : i).filter(x => x !== null);
      ok(`2. negli script della copia i token sono gli stessi dell'originale (${sL.length} script, i dizionari a parte)`, sL.length === sC.length && !diversi.length, diversi.join(', '));
      /* I dizionari nella copia sono tabelle, ogni frase una volta sola: letti,
         devono essere quelli di prima, con le frasi nello stesso ordine. */
      const dL = Object.assign({}, ...eL.map(x => x.dizionari)), dC = Object.assign({}, ...eC.map(x => x.dizionari)), tab = eC.flatMap(x => x.tabelle);
      const cambiati = Object.keys(dL).filter(k => JSON.stringify(dL[k]) !== JSON.stringify(dC[k]));
      const frasi = Object.values(dL).reduce((n, d) => n + Object.keys(d.en).length, 0);
      ok(`2. i dizionari della copia sono in tabella e, letti, uguali a quelli del file di lavoro (${tab.length} dizionari, ${frasi} frasi)`,
        Object.keys(dL).length > 30 && frasi > 2500 && !cambiati.length && Object.keys(dC).length === Object.keys(dL).length && tab.length === Object.keys(dL).length,
        cambiati.join(', ') || Object.keys(dL).filter(k => !tab.includes(k)).join(', '));
      const inTab = s => sito.dizionariInTabella(s), prova1 = inTab("const DIZIONARIO={en:{'Sì':'Yes','L\\'ora':\"It's\"},fr:{'Sì':'Oui','L\\'ora':'L\\'heure'}};x=1;");
      const comEra = ["const DIZIONARIO={en:{'a':'b'},fr:{'c':'d'}};", "const DIZIONARIO={en:{'a':'b','c':'d'},fr:{'c':'d','a':'b'}};", "const DIZIONARIO={en:{'a':f()},fr:{'a':'b'}};", "const DIZIONARIO={};", "const ALTRO={en:{'a':'b'},fr:{'a':'c'}};"];
      let nome = null; try { inTab("const DIZIONARIO={en:{'a':'b'},fr:{'a':'c'}},dizTabella=1;"); } catch (e) { nome = e.message; }
      ok('2. un dizionario fatto in un altro modo resta com\'è, e il nome di chi li rilegge non si può usare',
        /^function dizTabella/.test(prova1) && JSON.stringify(vm.runInNewContext(prova1.replace('const ', 'var ') + 'DIZIONARIO')) === JSON.stringify({ en: { 'Sì': 'Yes', "L'ora": "It's" }, fr: { 'Sì': 'Oui', "L'ora": "L'heure" } }) &&
        comEra.every(s => inTab(s) === s) && /dizTabella/.test(nome || ''), JSON.stringify([prova1, comEra.filter(s => inTab(s) !== s), nome]));
      /* Nel browser: i fogli di stile e la pagina (senza JavaScript) uguali, e
         l'app che parte e si usa senza errori. */
      const leggi = async u => {
        const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
        const pg = await ctx.newPage(); await pg.goto(u);
        const x = await pg.evaluate(() => {
          const css = [...document.styleSheets].map(s => { try { return [...s.cssRules].map(r => r.cssText).join('\n'); } catch (e) { return '?'; } });
          const c = document.documentElement.cloneNode(true);
          const w = document.createTreeWalker(c, NodeFilter.SHOW_COMMENT), via = [];
          while (w.nextNode()) via.push(w.currentNode);
          via.forEach(n => n.remove());
          c.querySelectorAll('script,style').forEach(n => { n.textContent = ''; });
          return { css, html: c.outerHTML.replace(/>\s+</g, '> <').replace(/\s+/g, ' ') };
        });
        await ctx.close(); return x;
      };
      const a = await leggi(pathToFileURL(path.join(RADICE, 'Index 2.1.html')).href), c = await leggi(pathToFileURL(path.join(dir, 'Index 2.1.html')).href);
      ok(`2. nel browser la copia ha gli stessi fogli di stile (${a.css.map(x => x.split('\n').length).join(' + ')} regole) e la stessa pagina`,
        JSON.stringify(a.css) === JSON.stringify(c.css) && a.html === c.html);
      const errCopia = [];
      const pg = await apriPagina(browser, { errori: errCopia, chiave: 'copia', attesa: 600, indirizzo: pathToFileURL(path.join(dir, 'Index 2.1.html')).href });
      const giro = await pg.evaluate(async () => {
        const fatto = [];
        for (const p of ['discover', 'money', 'prenotazioni', 'trips', 'plan']) { go(p); fatto.push(document.getElementById(p).classList.contains('active')); }
        openDay(0); await new Promise(r => setTimeout(r, 500));
        fatto.push(document.querySelectorAll('#ttBody .pl-voce[data-id], #ttBody .tt-block[data-id]').length === 3);
        openExpense(); await new Promise(r => setTimeout(r, 400));
        fatto.push(document.getElementById('mExpense').classList.contains('active'));
        return fatto;
      });
      await pg.close();
      ok('2. e la copia si apre e si usa senza errori (pagine, Programma, un foglio)', giro.every(Boolean) && !errCopia.length, JSON.stringify(giro) + ' ' + primi(errCopia, 2));
      /* Le prove principali, sulla copia. Tutta la batteria la girano le
         parti «copia» di prove.yml, a ogni modifica. */
      const PRINCIPALI = ['prova-versione.js', 'prova-nav.js', 'prova-giornata.js', 'prova-spese.js', 'prova-undo.js', 'prova-prenotazioni.js'];
      const esiti = PRINCIPALI.map(f => {
        const res = spawnSync(process.execPath, [path.join(__dirname, f)], { encoding: 'utf8', timeout: 6 * 60 * 1000,
          env: Object.assign({}, process.env, { APP_URL: pathToFileURL(path.join(dir, 'Index 2.1.html')).href }) });
        const uscita = (res.stdout || '') + (res.stderr || '');
        const m = [...uscita.matchAll(/(\d+)\/(\d+) passati/g)].pop();
        /* le righe FALLITO della prova, perche' si sappia quale controllo:
           il 1° dicembre 2026 qui c'era solo «prenotazioni 57/58», e su
           GitHub non si puo' rilanciare a mano per vederlo */
        return { f, bene: res.status === 0 && !!m && m[1] === m[2], conto: m ? m[1] + '/' + m[2] : 'non arrivata in fondo',
          falliti: uscita.split('\n').filter(l => l.includes('FALLITO')).map(l => l.trim().slice(0, 300)).slice(0, 3) };
      });
      ok(`2. le prove principali passano anche sulla copia: ${esiti.map(e => e.f.replace(/^prova-|\.js$/g, '') + ' ' + e.conto).join(', ')}`, esiti.every(e => e.bene),
        esiti.flatMap(e => e.falliti.map(l => e.f.replace(/^prova-|\.js$/g, '') + ': ' + l)).join(' | '));
      const g = misure.find(x => x.nome === 'Index 2.1.html');
      ok(`2. compressi, i KB dell'app scendono: ${kb(g.gzPrima)} → ${kb(g.gzDopo)} (−${Math.round((1 - g.gzDopo / g.gzPrima) * 100)}%)`, g.gzDopo < g.gzPrima * 0.85);
      const pub = fs.readFileSync(path.join(RADICE, '.github', 'workflows', 'pubblica.yml'), 'utf8');
      const prv = fs.readFileSync(path.join(RADICE, '.github', 'workflows', 'prove.yml'), 'utf8');
      ok('2. pubblica.yml fa la copia a ogni push su main e pubblica _site su Pages (solo se Pages pubblica da GitHub Actions)',
        /push:\s*\n\s*branches: \[main\]/.test(pub) && /npm run sito/.test(pub) && /upload-pages-artifact/.test(pub) && /path: _site/.test(pub) && /deploy-pages/.test(pub) && /build_type/.test(pub));
      ok('2. prove.yml gira le prove dell\'app anche sulla copia', /npm run sito/.test(prv) && /APP_URL="file:\/\/\$GITHUB_WORKSPACE\/_site\/Index%202\.1\.html"/.test(prv));
      ok('2. la copia non va nel repo (_site/ in .gitignore)', /^_site\/$/m.test(fs.readFileSync(path.join(RADICE, '.gitignore'), 'utf8')));
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });

  /* ── 3. i margini sicuri, un lato alla volta ───────────────────────────── */
  if (fare(3)) await prova('3', async () => {
    /* Nel foglio di stile (senza i commenti, che ne parlano): nessuna forma
       abbreviata con il margine di sinistra o di destra, e nessun lato che
       prende il margine dell'altro. */
    const css = sito.pezziHtml(LAVORO).filter(p => p.tipo === 'style').map(p => sito.senzaCommentiCss(LAVORO.slice(p.start, p.end))).join('\n');
    const ABBREVIATE = /^(padding|margin|inset|border|border-width|padding-inline|margin-inline|inset-inline|scroll-padding|scroll-margin|gap)$/;
    const male = [], usi = [];
    for (const m of css.matchAll(/([a-z-]+)\s*:\s*([^;{}]*safe-area-inset-(?:left|right)[^;{}]*)/g)) {
      const prop = m[1], val = m[2], sx = /inset-left/.test(val), dx = /inset-right/.test(val);
      usi.push(prop);
      if (ABBREVIATE.test(prop)) male.push(`${prop}: ${val.slice(0, 60)}`);
      else if (/(^|-)left$/.test(prop) && dx && !sx) male.push(`${prop} prende il margine di destra`);
      else if (/(^|-)right$/.test(prop) && sx && !dx) male.push(`${prop} prende il margine di sinistra`);
    }
    const inLinea = [...LAVORO.matchAll(/(?:padding|margin|inset)\s*:[^;"'`{}]*safe-area-inset-(?:left|right)/g)].map(x => x[0].slice(0, 60));
    ok(`3. nessun margine sicuro di lato in forma abbreviata (${usi.length} regole con i margini di sinistra e di destra)`, usi.length > 20 && !male.length && !inLinea.length, primi(male.concat(inLinea), 3));
    /* E dal vero: la fotocamera da una parte sola. Il contenuto si sposta da
       quella parte e basta: dall'altra non si aggiungono i suoi 48 px (con
       una forma abbreviata ci sarebbero da tutte e due). Le distanze si
       misurano dentro il contenitore delle pagine, cosi' la barra laterale
       non conta. */
    const fuori = [];
    for (const [w, h] of [[466, 678], [670, 870], [950, 585]]) for (const lato of ['left', 'right']) {
      const p = await apri(browser, { larghezza: w, altezza: h });
      await margini(p, { [lato]: 48 });
      await p.evaluate(() => { misuraBordi(); navAdatta(); });
      await ferma(p);
      const misure = async () => p.evaluate(lato => {
        const W = innerWidth, cam = 48;
        const box = el => el && el.getClientRects().length ? el.getBoundingClientRect() : null;
        const testi = sel => [...document.querySelectorAll(sel)].filter(el => box(el) && box(el).width > 0);
        const sotto = [];
        /* scritte e tasti che devono restare fuori dalla fotocamera */
        const controlla = (nome, el) => { const q = box(el); if (!q || !q.width) return; if (lato === 'left' ? q.left < cam - 0.5 : q.right > W - cam + 0.5) sotto.push(`${nome} ${Math.round(lato === 'left' ? q.left : W - q.right)} px dal bordo`); };
        testi('.topbar button, .topbar .mv-nome').forEach(el => controlla('barra in alto', el));
        testi('.nav .nav-item').forEach(el => controlla('barra delle sezioni', el));
        testi('.page.active .hh-eyebrow, .page.active .hh-city, .page.active .card, .page.active .pl-citta, .page.active .pl-scheda, .page.active .tt-block').forEach(el => controlla(el.className.split(' ')[0], el));
        /* le schede della pagina: dalla parte della fotocamera la distanza
           comprende i suoi 48 px, dall'altra no */
        const sc = document.querySelector('main.scroll').getBoundingClientRect();
        const schede = testi('.page.active .card').map(el => { const q = box(el); return { sx: q.left - sc.left, dx: sc.right - q.right }; });
        const asim = schede.length ? schede.map(g => lato === 'left' ? g.sx - g.dx : g.dx - g.sx) : [];
        /* con la barra di lato, la fotocamera di sinistra la copre la barra:
           si guarda che la barra se la prenda, e le pagine restano al centro */
        if (barraLaterale() && lato === 'left') {
          const nav = document.querySelector('.nav').getBoundingClientRect();
          if (nav.width < 96 + cam - 1) sotto.push(`la barra laterale non si allarga per la fotocamera (${Math.round(nav.width)} px)`);
          return { sotto, asim: null };
        }
        return { sotto, asim: asim.length ? Math.min(...asim) : null };
      }, lato);
      const casa = await misure();
      await p.evaluate(() => openDay(0)); await ferma(p, 600);
      const prog = await misure();
      await p.evaluate(() => openExpense()); await ferma(p, 500);
      const foglio = await p.evaluate(lato => {
        const m = document.querySelector('.modal.active .sheet'); if (!m) return ['il foglio non si apre'];
        const W = innerWidth, el = [...m.querySelectorAll('.sheet-t, input, .btn-primario')].filter(x => x.getClientRects().length);
        return el.filter(x => { const q = x.getBoundingClientRect(); return lato === 'left' ? q.left < 48 - 0.5 : q.right > W - 48 + 0.5; }).map(x => (x.className || x.tagName).toString().split(' ')[0] + ' sotto la fotocamera');
      }, lato);
      await p.close();
      const dove = `${w}×${h}, fotocamera a ${lato === 'left' ? 'sinistra' : 'destra'}`;
      casa.sotto.concat(prog.sotto, foglio).forEach(x => fuori.push(`${dove}: ${x}`));
      if (casa.asim != null && casa.asim < 40) fuori.push(`${dove}: le schede hanno la stessa aria dalle due parti (${Math.round(casa.asim)} px di differenza), come se la fotocamera fosse anche dall'altra`);
    }
    ok('3. con la fotocamera da una parte sola (466, 670, 950 px, a sinistra e a destra) niente ci finisce sotto, e l\'altro lato tiene il suo margine', !fuori.length, primi(fuori, 4));
  });

  /* ── 4. alle larghezze del Passo 1: niente fuori, niente tagliato ──────── */
  if (fare(4)) await prova('4', async () => {
    const SCHERMATE = [['Oggi', "go('plan')"], ['Programma', 'openDay(0)'], ['Scopri', "go('discover');setDiscover('search')"], ['Spese', "go('money')"],
      ['Prenotazioni', "apriPrenotazioni('biglietti')"], ['Hotel', "apriPrenotazioni('hotel')"], ['Profilo', "go('trips')"], ['menu dei viaggi', 'apriViaggi()'], ['Nuova spesa', 'openExpense()']];
    const male = []; let misurate = 0;
    for (const [nome, w, h] of MISURE) for (const lingua of LINGUE) for (const tema of ['chiaro', 'scuro']) {
      const p = await apri(browser, { lingua, larghezza: w, altezza: h, tema, attesa: 400 });
      for (const [sn, js] of SCHERMATE) {
        await chiudiFogli(p); await p.waitForTimeout(60);
        await p.evaluate(js); await ferma(p, 300);
        const mm = await p.evaluate(MISURA, NOMI);
        misurate++;
        [...mm.fuori, ...mm.troncati, ...mm.sovrapposti].forEach(x => male.push(`${w}×${h} ${lingua} ${tema} ${sn}: ${x}`));
      }
      await p.close();
    }
    ok(`4. alle ${MISURE.length} larghezze del Passo 1 (${MISURE.map(m => m[1] + '×' + m[2]).join(', ')}), in 5 lingue e due temi, niente scorre di lato, esce dallo schermo o è tagliato (${misurate} schermate)`,
      misurate > 0 && !male.length, primi(male, 4));
  });

  /* ── 5. la barra di lato da 900 px, in basso sotto ────────────────────── */
  if (fare(5)) await prova('5', async () => {
    const CASI = [[385, 800, false, 'Split View'], [466, 678, false, 'esterno del Duo'], [670, 870, false, 'interno del Duo in verticale'], [768, 1024, false, 'iPad in verticale'],
      [844, 390, false, 'telefono in orizzontale'], [850, 600, true, 'orizzontale su uno schermo grande'], [950, 585, true, 'interno del Duo in orizzontale'],
      [900, 1200, true, '900 px in verticale'], [1024, 768, true, 'iPad'], [1280, 800, true, 'computer']];
    const male = [], aprono = [];
    for (const [w, h, diLato, nome] of CASI) {
      const p = await apri(browser, { larghezza: w, altezza: h });
      const b = await p.evaluate(async () => {
        await document.fonts.ready;
        const nav = document.querySelector('.nav'), q = nav.getBoundingClientRect();
        const voci = [...nav.querySelectorAll('.nav-item')].map(v => {
          const ic = v.querySelector('.ni-ic svg'), tx = v.querySelector('.ni-tx'), qv = v.getBoundingClientRect(), qi = ic.getBoundingClientRect(), qt = tx.getBoundingClientRect();
          const rg = document.createRange(); rg.selectNodeContents(tx);
          return { w: qv.width, h: qv.height, icona: qi.width >= 20, parola: tx.textContent.trim(), sotto: qt.top >= qi.bottom - 1, intera: tx.scrollWidth <= tx.clientWidth + 0.5 && rg.getBoundingClientRect().width <= qt.width + 0.5, px: parseFloat(getComputedStyle(tx).fontSize) };
        });
        return { q: { l: q.left, t: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height }, voci, js: barraLaterale(), W: innerWidth, H: innerHeight };
      });
      const lato = b.q.h > b.q.w && b.q.l <= 0.5 && b.q.t <= 0.5 && b.q.b >= b.H - 0.5;
      const basso = b.q.w > b.q.h && b.q.b >= b.H - 40 && b.q.b <= b.H + 0.5;
      if (diLato ? !lato : !basso) male.push(`${nome} (${w}×${h}): la barra ${lato ? 'sta di lato' : basso ? 'sta in basso' : 'è altrove'}`);
      if (b.js !== diLato) male.push(`${nome}: barraLaterale() dice ${b.js}`);
      b.voci.forEach(v => { if (!v.icona || !v.sotto || !v.intera || v.px < 12 || v.w < 44 || v.h < 44) male.push(`${nome}: «${v.parola}» ${!v.icona ? 'senza icona' : !v.sotto ? 'non sotto l\'icona' : !v.intera ? 'tagliata' : v.px < 12 ? 'sotto i 12 px' : Math.round(v.w) + '×' + Math.round(v.h)}`); });
      if (diLato) {
        /* ogni voce apre la sua schermata, toccandola davvero */
        const pagine = ['plan', 'mDay', 'discover', 'money', 'prenotazioni'];
        for (let i = 0; i < pagine.length; i++) {
          await p.locator('.nav .nav-item').nth(i).click(); await p.waitForTimeout(350);
          const att = await p.evaluate(() => (document.querySelector('main .page.active') || {}).id);
          if (att !== pagine[i]) aprono.push(`${nome}: voce ${i + 1} → ${att}`);
        }
      }
      await p.close();
    }
    ok('5. da 900 px, o in orizzontale su uno schermo grande (850×600, 950×585), la barra sta di lato, alta quanto lo schermo, con l\'icona e la parola sotto; sotto i 900 px, e in un telefono in orizzontale (844×390), resta in basso',
      !male.length, primi(male, 4));
    ok('5. di lato ogni voce apre la sua schermata', !aprono.length, primi(aprono, 3));
    /* le parole intere anche di lato, in cinque lingue */
    const parole = [];
    for (const lingua of LINGUE) {
      const p = await apri(browser, { lingua, larghezza: 1024, altezza: 768 });
      const t = await p.evaluate(async () => { await document.fonts.ready; return [...document.querySelectorAll('.nav .ni-tx')].filter(tx => { const rg = document.createRange(); rg.selectNodeContents(tx); return rg.getBoundingClientRect().width > tx.getBoundingClientRect().width + 0.5 || tx.getBoundingClientRect().right > document.querySelector('.nav').getBoundingClientRect().right; }).map(tx => tx.textContent); });
      t.forEach(x => parole.push(`${lingua} «${x}»`));
      await p.close();
    }
    ok('5. e le parole stanno intere nella barra di lato, in cinque lingue', !parole.length, parole.join(', '));
    /* le misure sono le stesse nel foglio di stile e in JavaScript */
    const norm = s => s.replace(/\s+/g, '');
    const lat = (LAVORO.match(/const LATERALE_MQ='([^']+)'/) || [])[1] || '', lar = (LAVORO.match(/const LARGO_MQ='([^']+)'/) || [])[1] || '';
    const cssLat = LAVORO.includes('@media ' + lat + '{') || norm(LAVORO).includes(norm('@media ' + lat + '{'));
    const cssLar = norm(LAVORO).includes(norm('@media ' + lar + '{'));
    ok('5. le soglie sono scritte uguali nel foglio di stile e in JavaScript (LARGO_MQ, LATERALE_MQ)', !!lat && !!lar && cssLat && cssLar, `${lar} · ${lat}`);
  });

  /* ── 6. i fogli, schede centrate ──────────────────────────────────────── */
  if (fare(6)) await prova('6', async () => {
    const FOGLI = [['Nuovo viaggio', 'openNewTrip()'], ['Nuova spesa', 'openExpense()'], ['Nuova tappa', 'openActDetail(0,null)'], ['Giorni', 'openTripDates()'],
      ['Aggiungi biglietto', 'openTicketSheet()'], ['Tetti di spesa', 'apriTetti()'], ['Meteo', 'apriMeteo()'], ['Scheda del viaggio', 'openTripZoom(T().id)'], ['Mappa del viaggio', 'apriMappaViaggio()']];
    const male = []; let visti = 0;
    for (const [w, h] of [[670, 870], [950, 585], [1024, 768], [1280, 800]]) {
      const p = await apri(browser, { larghezza: w, altezza: h });
      for (const [nome, js] of FOGLI) {
        await chiudiFogli(p); await p.waitForTimeout(80);
        const c = await p.evaluate(js => { try { eval(js); return true; } catch (e) { return e.message; } }, js);
        if (c !== true) { male.push(`${w}px ${nome}: ${c}`); continue; }
        await ferma(p, 500);
        const e = await p.evaluate(() => {
          const m = [...document.querySelectorAll('.modal.active')].pop(); if (!m) return { niente: true };
          const s = m.querySelector('.sheet'); s.scrollTop = 0;
          const q = s.getBoundingClientRect(), cs = getComputedStyle(s);
          const b = [...m.querySelectorAll('.sheet-piede .btn-primario, .btn-primario')].find(x => x.getBoundingClientRect().height > 0);
          const out = { sx: q.left, dx: innerWidth - q.right, w: q.width, sotto: innerHeight - q.bottom, raggio: parseFloat(cs.borderBottomLeftRadius), mappa: s.classList.contains('vm-sheet') };
          if (b) {
            const qb = b.getBoundingClientRect(), sopra = document.elementFromPoint(qb.left + qb.width / 2, qb.top + qb.height / 2);
            Object.assign(out, { tasto: b.innerText.trim(), dentro: qb.top >= Math.max(0, q.top) && qb.bottom <= Math.min(innerHeight, q.bottom) + 0.5, libero: !!sopra && (sopra === b || b.contains(sopra)), piede: !!b.closest('.sheet-piede') });
          }
          return out;
        });
        if (e.niente) { male.push(`${w}px ${nome}: il foglio non si apre`); continue; }
        visti++;
        if (Math.abs(e.sx - e.dx) > 2) male.push(`${w}px ${nome}: non è al centro (${Math.round(e.sx)} | ${Math.round(e.dx)})`);
        if (e.w > (e.mappa ? 641 : 561)) male.push(`${w}px ${nome}: largo ${Math.round(e.w)} px`);
        if (e.sotto < 4 || e.raggio < 8) male.push(`${w}px ${nome}: attaccato al fondo, non una scheda`);
        if (e.tasto !== undefined && e.piede && (!e.dentro || !e.libero)) male.push(`${w}px ${nome}: «${e.tasto}» ${!e.dentro ? 'fuori dallo schermo' : 'coperto'}`);
      }
      await p.close();
    }
    ok(`6. da 670 a 1280 px i fogli sono schede al centro, larghe al massimo 560 px (la mappa del viaggio 640), con l'azione principale in fondo e visibile (${visti} fogli)`, visti >= 30 && !male.length, primi(male, 4));
  });

  /* ── 7. il Programma largo ────────────────────────────────────────────── */
  if (fare(7)) await prova('7', async () => {
    const male = [];
    /* una giornata vera, con nove posti: coi tre di sempre l'elenco a 1280 ×
       800 sta quasi tutto in uno schermo, e la mappa non avrebbe niente da
       cui restare ferma */
    const lungo = JSON.parse(JSON.stringify(VIAGGIO));
    lungo.days[0].activities.push(...[['Gion', '17:30', 35.0037, 135.7751], ['Pontocho', '18:30', 35.005, 135.7708], ['Yasaka', '19:30', 35.0036, 135.7785],
      ['Heian', '20:15', 35.016, 135.7823], ['Ginkakuji', '21:00', 35.027, 135.7982], ['Kamogawa', '22:00', 35.0116, 135.772]].map(([n, o, la, lo], k) => att(14 + k, n, o, '', la, lo)));
    for (const [w, h] of [[670, 870], [950, 585], [1280, 800]]) {
      const p = await apri(browser, { larghezza: w, altezza: h, viaggi: [lungo] });
      await p.evaluate(() => openDay(0)); await ferma(p, 1100);
      const dove = `${w}×${h}`;
      const g = await p.evaluate(() => {
        const box = sel => { const q = document.querySelector(sel).getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height }; };
        return { largo: ttLargo(), mappa: box('#dayMapWrap'), col: box('.tt-colonna'), testa: box('#ttTestata'), fab: box('#ttAggiungi') };
      });
      if (!g.largo) male.push(`${dove}: le due colonne non ci sono`);
      if (g.mappa.l < g.col.r + 8 || g.col.w < 300 || g.mappa.w < 250) male.push(`${dove}: tappe ${Math.round(g.col.w)} px e mappa ${Math.round(g.mappa.w)} px non stanno affiancate`);
      if (g.mappa.t < g.testa.b - 1) male.push(`${dove}: la mappa sale sopra i giorni`);
      if (g.mappa.h < 200) male.push(`${dove}: la mappa è alta ${Math.round(g.mappa.h)} px`);
      /* «+ Aggiungi» sta nella testata, sopra le due colonne: mai sulla mappa */
      if (g.fab.l < g.mappa.r && g.mappa.l < g.fab.r && g.fab.t < g.mappa.b && g.mappa.t < g.fab.b) male.push(`${dove}: «Aggiungi» sta sopra la mappa`);
      /* la mappa resta ferma mentre la giornata scorre */
      const scorre = await p.evaluate(async () => {
        const sc = document.querySelector('main.scroll'); sc.scrollTop = 0; await new Promise(r => setTimeout(r, 200));
        const t0 = document.getElementById('dayMapWrap').getBoundingClientRect().top, c0 = document.querySelector('.tt-colonna').getBoundingClientRect().top;
        sc.scrollTop = 420; await new Promise(r => setTimeout(r, 250));
        const t1 = document.getElementById('dayMapWrap').getBoundingClientRect().top, c1 = document.querySelector('.tt-colonna').getBoundingClientRect().top;
        const testa = document.getElementById('ttTestata').getBoundingClientRect().bottom;
        sc.scrollTop = 0; await new Promise(r => setTimeout(r, 200));
        return { mosso: sc.scrollHeight > sc.clientHeight + 300, mappa: t1, colonna: c0 - c1, sotto: t1 >= testa - 1, t0 };
      });
      if (!scorre.mosso || scorre.colonna < 200 || !scorre.sotto) male.push(`${dove}: scorrendo la mappa non resta ferma sotto i giorni (${JSON.stringify(scorre)})`);
      /* un tocco vero su una tappa (il suo nome, nell'elenco): la tappa e il
         suo segnaposto si accendono */
      const blocco = p.locator('#ttBody .pl-voce[data-id="13"] .pl-nome');
      await blocco.scrollIntoViewIfNeeded(); await blocco.click(); await p.waitForTimeout(700);
      const t = await p.evaluate(() => {
        const el = document.querySelector('#ttBody .pl-voce[data-id="13"]'), mk = dayMapSegni[13] && dayMapSegni[13].getElement();
        return { tappa: el.classList.contains('scelta') && el.getAttribute('aria-current') === 'true', segno: !!mk && mk.matches('.pin.scelto'),
          altri: document.querySelectorAll('#dayMap .pin.scelto').length, scheda: !!document.querySelector('#dayMap .maplibregl-popup'),
          apri: (() => { const x = document.querySelector('#dayMap .maplibregl-popup .tt-apri-tappa'); return !!x && getComputedStyle(x).display !== 'none'; })(),
          menu: document.getElementById('mPosto').classList.contains('active') };
      });
      if (!t.tappa || !t.segno || t.altri !== 1 || !t.scheda || !t.apri || t.menu) male.push(`${dove}: toccando la tappa ${JSON.stringify(t)}`);
      await blocco.click(); await p.waitForTimeout(500);
      /* dal ridisegno di Oggi la tappa si apre nella scheda del posto (era il menu della tappa) */
      if (!await p.evaluate(() => document.getElementById('mPosto').classList.contains('active'))) male.push(`${dove}: il secondo tocco non apre la scheda della tappa`);
      await chiudiFogli(p); await p.waitForTimeout(400);
      /* «Apri» sulla scheda del segnaposto apre la scheda della tappa */
      await p.evaluate(() => { ttEvidenzia(12, true); }); await p.waitForTimeout(500);
      const tastoApri = p.locator('#dayMap .maplibregl-popup .tt-apri-tappa');
      if (await tastoApri.count()) { await tastoApri.click(); await p.waitForTimeout(500); }
      const daApri = await p.evaluate(() => document.getElementById('mPosto').classList.contains('active') && psRif && psRif.id === 12);
      if (!daApri) male.push(`${dove}: «Apri» sulla mappa non apre la tappa`);
      await chiudiFogli(p); await p.waitForTimeout(400);
      /* un tocco vero su un segnaposto: si accende la sua tappa, e la giornata ci va */
      await p.evaluate(() => { document.querySelector('main.scroll').scrollTop = 0; chiudiScheda(dayMapObj); dayMapObj.jumpTo({ center: dayMapSegni[11].getLngLat(), zoom: 14 }); }); await p.waitForTimeout(450);
      const xy = await p.evaluate(() => { const q = dayMapSegni[11].getElement().getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
      await p.mouse.click(xy.x, xy.y); await p.waitForTimeout(900);
      /* la giornata ci va scorrendo: si aspetta che lo scorrimento finisca
         (con WebGL fatto dal processore i fotogrammi possono rallentare), non
         un numero fisso di millisecondi */
      await p.waitForFunction(() => new Promise(fatto => {
        const sc = document.querySelector('main.scroll'), a = sc.scrollTop;
        setTimeout(() => fatto(Math.abs(sc.scrollTop - a) < 1), 150);
      }), null, { timeout: 4000, polling: 200 }).catch(() => {});
      const s = await p.evaluate(() => {
        const el = document.querySelector('#ttBody .pl-voce[data-id="11"]'), q = el.getBoundingClientRect(), sc = document.querySelector('main.scroll').getBoundingClientRect();
        const testa = document.getElementById('ttTestata').getBoundingClientRect().bottom;
        return { tappa: el.classList.contains('scelta'), segno: dayMapSegni[11].getElement().matches('.pin.scelto'), aVista: q.top >= testa - 1 && q.bottom <= sc.bottom + 1, scelta: ttScelta };
      });
      if (!s.tappa || !s.segno || !s.aVista) male.push(`${dove}: toccando il segnaposto ${JSON.stringify(s)}`);
      /* con la tastiera (o VoiceOver) la scheda si apre subito */
      await p.locator('#ttBody .pl-voce[data-id="12"] .pl-nome').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
      if (!await p.evaluate(() => document.getElementById('mPosto').classList.contains('active') && psRif && psRif.id === 12)) male.push(`${dove}: con la tastiera la scheda della tappa non si apre subito`);
      await chiudiFogli(p); await p.waitForTimeout(300);
      /* un giorno senza posizioni: una colonna sola, al centro */
      await p.evaluate(() => openDay(3)); await ferma(p, 700);
      const vuoto = await p.evaluate(() => { const c = document.querySelector('.tt-colonna').getBoundingClientRect(), pg = document.getElementById('mDay').getBoundingClientRect(); return { mappa: getComputedStyle(document.getElementById('dayMapWrap')).display, sx: c.left - pg.left, dx: pg.right - c.right }; });
      if (vuoto.mappa !== 'none' || Math.abs(vuoto.sx - vuoto.dx) > 2) male.push(`${dove}: il giorno senza mappa non è una colonna al centro (${JSON.stringify(vuoto)})`);
      await p.close();
    }
    ok('7. Programma largo (670, 950 e 1280 px): due colonne, i giorni sopra, la mappa ferma mentre si scorre, «Aggiungi» sotto le tappe', !male.filter(x => /colonne|affiancate|giorni|ferma|alta|Aggiungi/.test(x)).length, primi(male.filter(x => /colonne|affiancate|giorni|ferma|alta|Aggiungi/.test(x)), 3));
    ok('7. toccando una tappa si accende anche il suo segnaposto (e un altro tocco, o «Apri», apre la sua scheda); toccando un segnaposto si accende la sua tappa e la giornata ci va; con la tastiera la scheda si apre subito',
      !male.filter(x => /toccando|tocco|Apri|tastiera/.test(x)).length, primi(male.filter(x => /toccando|tocco|Apri|tastiera/.test(x)), 3));
    ok('7. un giorno senza posizioni resta una colonna sola, al centro', !male.filter(x => /senza mappa/.test(x)).length, primi(male.filter(x => /senza mappa/.test(x)), 2));
    /* sul telefono una colonna sola: la mappa, quando la si chiede con
       «Mappa», sta sopra la giornata */
    const p = await apri(browser);
    await p.evaluate(() => { app.settings.ttMappa = true; openDay(0); }); await ferma(p, 900);
    const tel = await p.evaluate(async () => {
      const m = document.getElementById('dayMapWrap').getBoundingClientRect(), b = document.getElementById('ttBody').getBoundingClientRect();
      const el = document.querySelector('#ttBody .pl-voce[data-id="13"]');
      return { largo: ttLargo(), sopra: m.bottom <= b.top + 1, alta: Math.round(document.getElementById('dayMap').getBoundingClientRect().height), id: !!el };
    });
    await p.locator('#ttBody .pl-voce[data-id="13"] .pl-nome').scrollIntoViewIfNeeded(); await p.locator('#ttBody .pl-voce[data-id="13"] .pl-nome').click(); await p.waitForTimeout(500);
    const menu = await p.evaluate(() => document.getElementById('mPosto').classList.contains('active'));
    await p.close();
    ok('7. sul telefono (390 px) una colonna sola, la mappa alta 130 px sopra la giornata, e il tocco apre la tappa come prima', !tel.largo && tel.sopra && tel.alta === 130 && menu, JSON.stringify(tel) + ' menu ' + menu);
  });

  /* ── 8. Split View e l'esterno del Duo: l'app del telefono ─────────────── */
  if (fare(8)) await prova('8', async () => {
    const male = [];
    for (const [w, h, nome] of [[385, 800, 'Split View'], [466, 678, 'esterno del Duo']]) {
      const p = await apri(browser, { larghezza: w, altezza: h });
      const a = await p.evaluate(async () => {
        const nav = document.querySelector('.nav').getBoundingClientRect(), pg = document.querySelector('.page.active'), cs = getComputedStyle(pg);
        openDay(0); await new Promise(r => setTimeout(r, 900));
        const m = document.getElementById('dayMapWrap').getBoundingClientRect(), b = document.getElementById('ttBody').getBoundingClientRect();
        openExpense(); await new Promise(r => setTimeout(r, 600));
        const s = document.querySelector('#mExpense .sheet').getBoundingClientRect();
        return { basso: nav.bottom > innerHeight - 40 && nav.width > nav.height, lato: barraLaterale(), largo: schermoLargo(), sx: parseFloat(cs.paddingLeft), dx: parseFloat(cs.paddingRight),
          prog: !ttLargo() && (!m.height || m.bottom <= b.top + 1), foglio: Math.abs(s.bottom - innerHeight) < 1 && s.width >= innerWidth - 1 };
      });
      if (!a.basso || a.lato || a.largo) male.push(`${nome}: la barra non è quella in basso del telefono`);
      if (a.sx !== 16 || a.dx !== 16) male.push(`${nome}: margini della pagina ${a.sx}/${a.dx}`);
      if (!a.prog) male.push(`${nome}: il Programma non è a una colonna`);
      if (!a.foglio) male.push(`${nome}: il foglio non sale dal basso, largo quanto lo schermo`);
      await chiudiFogli(p); await p.waitForTimeout(300);
      const pagine = ['plan', 'mDay', 'discover', 'money', 'prenotazioni'];
      for (let i = 0; i < pagine.length; i++) {
        await p.locator('.nav .nav-item').nth(i).click(); await p.waitForTimeout(350);
        const att = await p.evaluate(() => (document.querySelector('main .page.active') || {}).id);
        if (att !== pagine[i]) male.push(`${nome}: la voce ${i + 1} apre ${att}`);
      }
      await p.close();
    }
    ok('8. a 385 px (Split View) e sull\'esterno del Duo (466×678) è l\'app del telefono: barra in basso, margini da 16, Programma a una colonna, fogli dal basso, ogni voce apre la sua schermata', !male.length, primi(male, 4));
    /* Sull'esterno del Duo, basso, Oggi si stringe: il nome della citta' piu'
       piccolo, il palco (cielo, mappa, schede) piu' basso, e la scheda della
       tappa in mano (era «Fra poco») resta sopra la barra; il biglietto si
       affaccia sotto le schede. Nei due temi: in quello scuro la mappa
       riempie lo schermo. */
    const c = async p => p.evaluate(() => {
      const pal = document.querySelector('#plan .og-palco'), citta = document.querySelector('#plan .og-testa .hh-city');
      const fila = [...document.querySelectorAll('#plan .og-tappe .stampa')], mano = fila.find(x => x.classList.contains('prima')) || fila[0];
      const nav = document.querySelector('.nav').getBoundingClientRect();
      return { h: Math.round(pal.getBoundingClientRect().height), citta: parseFloat(getComputedStyle(citta).fontSize), mano: mano ? Math.round(mano.getBoundingClientRect().bottom) : 0, barra: Math.round(nav.top), H: innerHeight };
    });
    for (const tema of ['chiaro', 'scuro']) {
      const alto = await apri(browser, { larghezza: 466, altezza: 900, tema }), basso = await apri(browser, { larghezza: 466, altezza: 678, tema });
      await ferma(alto, 900); await ferma(basso, 900);
      const ca = await c(alto), cb = await c(basso);
      await alto.close(); await basso.close();
      ok(`8. sotto i 700 px di altezza Oggi è più bassa e la scheda della tappa in mano resta sopra la barra (${tema})`,
        cb.citta < ca.citta && cb.h < ca.h && cb.mano > 0 && cb.mano <= cb.barra - 4,
        `citta' ${ca.citta} → ${cb.citta} px, palco ${ca.h} → ${cb.h} px, la scheda in mano finisce a ${cb.mano} (la barra da ${cb.barra}, su ${cb.H})`);
    }
  });

  /* ── 9. un iPhone normale: com'era prima della Layout 3 ───────────────── */
  if (fare(9)) await prova('9', async () => {
    const git = spawnSync('git', ['-C', RADICE, 'show', `${RIFERIMENTO}:Index 2.1.html`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (git.status !== 0 || !git.stdout) {
      const msg = `manca la versione di riferimento ${RIFERIMENTO} (serve la storia del repo: fetch-depth 0)`;
      if (process.env.PROVE_TUTTE) ok('9. su un iPhone normale l\'aspetto non cambia', false, msg); else console.log('  (9 saltata: ' + msg + ')');
      return;
    }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'geppgo-prima-'));
    fs.writeFileSync(path.join(dir, 'Index 2.1.html'), git.stdout);
    const prima = pathToFileURL(path.join(dir, 'Index 2.1.html')).href;
    /* Oggi e la scheda di una tappa (era il menu della tappa) sono state
       ridisegnate apposta come le anteprime approvate (novembre 2026): il
       loro aspetto lo guardano prova-oggi e prova-posto. Qui restano le
       altre. E i caratteri di Google si fermano in tutte e due le versioni:
       dalle anteprime Fraunces arriva nella sua forma morbida (SOFT 100), e
       qui si confronta la disposizione, non il disegno delle lettere. */
    /* Il Programma, ridisegnato a linea del tempo (dicembre 2026), lo
       guardano prova-elenco, prova-stile e prova-carattere. */
    const SCHERMATE = [['Scopri', "go('discover');setDiscover('search')"], ['Spese', "go('money')"],
      ['Prenotazioni', "apriPrenotazioni('biglietti')"], ['menu dei viaggi', 'apriViaggi()'], ['Nuova spesa', 'openExpense()']];
    const foto = async (indirizzo, tema) => {
      const p = await apriPagina(browser, { errori, chiave: 'iph-' + Math.random(), attesa: 700, tema, indirizzo, senzaCaratteri: true });
      /* L'interno delle mappe si nasconde nelle due versioni: dalle mappe
         nuove (MapLibre ed Esri, novembre 2026) e' cambiato apposta, e la
         versione di riferimento ha ancora le mappe di prima, che per di piu'
         arrivano da una CDN (qui o ci sono o no). Resta tutto il resto, con i
         riquadri delle mappe al loro posto e delle loro misure. */
      /* E la voce «Fotolibro» del menu dei viaggi (novembre 2026), l'ultima
         del gruppo: e' nuova, e la guardano prova-fotolibro e
         prova-navigazione. Senza di lei il menu e' quello di prima. */
      await p.addStyleTag({ content: '*{caret-color:transparent!important}#homeMap,#dayMap,#map,#vmMappa,.mini-map{visibility:hidden!important}#homeMapWrap,#dayMapWrap{display:block!important}#ttTutto{display:none!important}#vgAzioni .vg-az[onclick*="apriLibro"]{display:none!important}' });
      const out = [];
      for (const [nome, js] of SCHERMATE) {
        await chiudiFogli(p); await p.waitForTimeout(80);
        await p.evaluate(js); await ferma(p, 900);
        await p.evaluate(() => { document.querySelectorAll('.toast,.tt-scorri').forEach(x => x.remove()); });
        /* Dagli alloggi (dicembre 2026) la categoria di spesa «Hotel» si legge
           «Alloggio», apposta (la guarda prova-alloggi): la pillola ha la
           stessa scritta nelle due versioni, e il resto si confronta. */
        await p.evaluate(() => { document.querySelectorAll('#expCatChips .chip[onclick*="\'Hotel\'"]').forEach(c => { c.textContent = '🏨 Hotel'; }); });
        out.push([nome, (await p.screenshot({ type: 'png' })).toString('base64')]);
      }
      await p.close();
      return out;
    };
    const diversi = [];
    try {
      for (const tema of ['chiaro', 'scuro']) {
        const a = await foto(prima, tema), b = await foto(APP, tema);
        const pg = await browser.newPage();
        for (let i = 0; i < a.length; i++) {
          const d = await pg.evaluate(CONFRONTA, [a[i][1], b[i][1]]);
          if (d.diversi < 0 || d.diversi > d.totale * 0.002) diversi.push(`${tema} ${a[i][0]}: ${d.diversi < 0 ? 'misure diverse' : (d.diversi / d.totale * 100).toFixed(2) + '% dei pixel'}`);
        }
        await pg.close();
      }
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
    ok(`9. su un iPhone normale (390×844) le schermate sono quelle di prima della Layout 3 (${SCHERMATE.length} schermate, due temi, confronto coi pixel)`, !diversi.length, primi(diversi, 4));
  });

  /* ── 10. axe sulle schermate larghe, e la testa leggera ───────────────── */
  if (fare(10)) await prova('10', async () => {
    const CASI = [[1280, 800, 'Oggi', "go('plan')"], [1280, 800, 'Programma con una tappa accesa', 'openDay(0);setTimeout(()=>ttEvidenzia(13,true),500)'], [1280, 800, 'un foglio', 'openExpense()'],
      [670, 870, 'Programma', 'openDay(0)'], [950, 585, 'Oggi', "go('plan')"], [950, 585, 'Spese', "go('money')"]];
    const viol = [];
    for (const tema of ['chiaro', 'scuro']) for (const [w, h, nome, js] of CASI) {
      const p = await apri(browser, { larghezza: w, altezza: h, tema });
      await p.evaluate(js); await ferma(p, 1100);
      const mm = await misura(p, { axe: true, contrasto: true, tocchi: true });
      [...(mm.axe || []), ...(mm.testi || []).map(x => `contrasto «${String(x.testo || '').slice(0, 16)}» ${Number(x.r).toFixed(2)}:1`), ...(mm.piccoli || []).map(x => 'tasto piccolo ' + (x.chi || x))]
        .forEach(v => viol.push(`${tema} ${w}px ${nome}: ${v}`));
      await p.close();
    }
    ok(`10. nessuna violazione grave di axe sulle schermate larghe (barra di lato, Programma a due colonne, fogli), contrasti a norma, tasti da 44, nei due temi`, !viol.length, primi(viol, 4));
    const testa = LAVORO.slice(0, LAVORO.indexOf('</head>'));
    const stili = [...testa.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('');
    const netto = sito.senzaCommentiCss(stili).length;
    ok(`10. il CSS in testa resta piccolo (${netto} byte senza commenti) e senza le regole degli schermi grandi`, netto < 1500 && !/@container|safe-area-inset-left|LATERALE|min-width:900px/.test(stili), netto + ' byte');
  });

  await browser.close();
  const nonCercati = errori.filter(e => !/ERR_BLOCKED|net::|Failed to load resource|tile\.openstreetmap/.test(e));
  ok('nessun errore in pagina durante le prove', !nonCercati.length, primi([...new Set(nonCercati)]));
  console.log('\nGLI SCHERMI GRANDI (Layout 3)\n' + r.join('\n'));
  const passati = r.filter(x => x.startsWith('  OK')).length;
  console.log(`\n${passati}/${r.length} passati`);
  process.exit(passati === r.length ? 0 : 1);
})();
