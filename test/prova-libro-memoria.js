/* IL FOTOLIBRO CON DUECENTO FOTO, E LA MEMORIA (dicembre 2026).

   Sull'iPhone la pagina che usa troppa memoria si chiude (e alla riapertura
   riparte da capo): preparando il libro succedeva. Qui un libro di 200 foto
   da 12 milioni di pixel (come quelle di un iPhone) fatto col percorso vero
   «Crea un fotolibro dalle tue foto» (libroRullinoScelte: le foto lette,
   messe da parte intere, la miniatura, il libro impaginato), poi la griglia
   delle pagine scorsa tutta, il libro sfogliato pagina per pagina (le foto
   ridotte a schermo) e il PDF da stampare.

   LA MISURA. La memoria dei processi che fanno la pagina (quello della
   pagina e quello che disegna), dal sistema (/proc, VmRSS), quattro volte
   al secondo: il punto piu' alto di ogni fase. In Chromium, perche' li' la
   memoria lasciata torna davvero al sistema; WebKit su Linux (provato) la
   tiene per se' anche quando non serve piu', e la misura cresce comunque.
   Con la pulizia della memoria (il garbage collector) una volta al secondo:
   cosi' si misura quello che l'app tiene vivo insieme, non quanto il
   motore JavaScript aspetta prima di buttare (Chromium aspetta molto: le
   foto lette dal magazzino sono stringhe da cinque mega, e senza pulizia
   il PDF di 200 foto arrivava a 1,7 GB di roba gia' lasciata). iPhone,
   quando la memoria scarseggia, fa pulizia prima di chiudere la pagina:
   e' quello che resta dopo la pulizia che decide. Nessuno dei due e'
   l'iPhone: i numeri sono una misura di quanto l'app chiede, non quelli
   del telefono.
   E, insieme alla pulizia, l'avviso della memoria che scarseggia
   (Memory.simulatePressureNotification, «critical»): e' quello che iOS
   manda prima di chiudere una pagina, e WebKit allora butta le immagini
   decodificate che tiene da parte; Chromium fa lo stesso. Senza, la misura
   contava anche quella scorta del motore, che non e' dell'app: con le
   pagine nello stile della copertina (dicembre 2026) le foto a schermo sono
   piu' grandi, e la scorta delle immagini decodificate (fino a 128 MB in
   Chromium) portava lo sfogliare da 442 a 555 MB e il PDF a 640; con
   l'avviso 349 e 409 (il codice di prima 292 e 370). Il codice di prima
   delle correzioni della memoria (7fcdd14), anche con l'avviso, arriva a
   1,3 GB: quello che l'app tiene vivo si vede ancora tutto.
   IL LIMITE: 600 MB per la pagina e il disegno insieme, nel momento
   peggiore. Su iPhone il limite della pagina dipende dal modello e da
   quanto e' occupato il telefono (intorno a 1,4 GB sui modelli da 4 GB,
   meno sui piu' vecchi): 600 lascia piu' della meta'.
   E tre cose che su iPhone contano piu' del totale, guardate dentro l'app:
   la foto piena letta una alla volta (non una per ogni foto della pagina),
   le tele (canvas) liberate subito (iPhone ne somma la memoria, con un
   tetto, finche' il telefono non fa pulizia), e a schermo mai una foto
   oltre il gradino piu' grande (2160 px).

   1. le 200 foto entrano nel libro (tutte, nelle pagine giuste);
   2. la griglia delle pagine, scorsa tutta, resta sotto il limite;
   3. sfogliando tutto il libro, sotto il limite, una foto piena per volta,
      mai oltre i 2160 px a schermo;
   4. il PDF con tutte le pagine si fa, sotto il limite;
   5. le tele lasciate piene restano poche (mai piu' di 64 milioni di byte);
   6. nessun errore in pagina.

   `node test/prova-libro-memoria.js` (LIBRO_FOTO=50 per una prova corta). */
const fs = require('fs');
const path = require('path');
const { apriBrowser, recinta, APP, RADICE } = require('./browser');
const { instrada } = require('./fotolibro-aiuti');

const FILE_APP = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
const HTML = fs.readFileSync(FILE_APP, 'utf8');
const PAGES = 'https://87jg2gk7tn-bit.github.io';
const PERCORSO = '/GeppGo/Index%202.1.html';
const IPHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block', locale: 'it-IT' };
const FOTO = +process.env.LIBRO_FOTO || 200;
const LIMITE_MB = 600, TELE_MB = 64;

const r = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const errori = [];
const MB = b => Math.round(b / 1048576);

/* I processi nati da questa prova (il browser e i suoi figli), dal sistema. */
function figli() {
  const info = new Map();
  for (const p of fs.readdirSync('/proc')) {
    if (!/^\d+$/.test(p)) continue;
    try {
      const st = fs.readFileSync(`/proc/${p}/stat`, 'utf8'), m = /^\d+ \((.*)\) \S (\d+)/s.exec(st);
      /* Chromium riscrive la sua riga di comando: un solo pezzo, con gli spazi */
      const cmd = fs.readFileSync(`/proc/${p}/cmdline`, 'utf8').replace(/\0/g, ' ');
      info.set(+p, { pp: +m[2], nome: ((/--type=([\w-]+)/.exec(cmd) || [])[1]) || 'browser' });
    } catch (e) {}
  }
  const out = [];
  for (const [p, x] of info) {
    let q = x.pp, n = 0;
    while (q > 1 && n++ < 64) { if (q === process.pid) { out.push({ pid: p, nome: x.nome }); break; } q = (info.get(q) || {}).pp || 0; }
  }
  return out;
}
const rss = pid => { try { const m = /VmRSS:\s+(\d+) kB/.exec(fs.readFileSync(`/proc/${pid}/status`, 'utf8')); return m ? +m[1] * 1024 : 0; } catch (e) { return 0; } };
/* La misura: la pagina (renderer) e il disegno (gpu-process) insieme; a
   parte il processo principale, dove Chromium tiene i file fatti dalla
   pagina (i blob del PDF). */
function misura() {
  const pp = figli();
  const somma = re => pp.filter(x => re.test(x.nome)).reduce((n, x) => n + rss(x.pid), 0);
  return { pagina: somma(/^(renderer|gpu-process)$/), rete: somma(/^browser$/), disegno: somma(/^gpu-process$/) };
}
const fasi = {};
let fase = 'avvio', campiona = null, pulisci = null;
function inizia(nome) { fase = nome; fasi[nome] = fasi[nome] || { pagina: 0, rete: 0, t0: Date.now() }; }
function sorveglia() {
  let k = 0;
  campiona = setInterval(() => {
    const m = misura(), f = fasi[fase] || (fasi[fase] = { pagina: 0, rete: 0, js: 0, t0: Date.now() });
    if (m.pagina > f.pagina) f.disegno = m.disegno;
    f.pagina = Math.max(f.pagina, m.pagina); f.rete = Math.max(f.rete, m.rete);
    if (pulisci && ++k % 4 === 0) pulisci().then(js => { const g = fasi[fase]; if (g) g.js = Math.max(g.js || 0, js || 0); }).catch(() => {});
  }, 250);
}

(async () => {
  const wk = await apriBrowser();
  sorveglia();
  const ctx = await wk.newContext(IPHONE);
  /* le tele nate nella pagina, per contare quelle lasciate piene */
  await ctx.addInitScript(() => {
    const crea = Document.prototype.createElement;
    window.__tele = [];
    Document.prototype.createElement = function (t, ...a) { const el = crea.call(this, t, ...a); if (String(t).toLowerCase() === 'canvas') window.__tele.push(new WeakRef(el)); return el; };
    window.__telePiene = () => window.__tele.reduce((n, w) => { const c = w.deref(); return n + (c && !c.isConnected ? c.width * c.height * 4 : 0); }, 0);
    window.__telePicco = 0;
    setInterval(() => { window.__telePicco = Math.max(window.__telePicco, window.__telePiene()); }, 200);
  });
  await ctx.addInitScript(() => {
    if (localStorage.getItem('prova-seme')) return;
    localStorage.clear();
    localStorage.setItem('geppgo2', JSON.stringify({ trips: [], currentTripId: null, settings: { proxRadius: 200 }, myName: 'Gepp', skipAuth: true, consentNotif: true, premium: true, libri: {} }));
    localStorage.setItem('geppgo2_intro', '1');
    localStorage.setItem('geppgo2_avviso_account2', String(Date.now()));
    localStorage.setItem('prova-seme', '1');
  });
  const page = await recinta(await ctx.newPage());
  /* la pulizia della memoria ogni secondo (vedi LA MISURA) */
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Performance.enable');
  pulisci = async () => { const m = (await cdp.send('Performance.getMetrics')).metrics; const js = (m.find(x => x.name === 'JSHeapUsedSize') || {}).value || 0; await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('Memory.simulatePressureNotification', { level: 'critical' }).catch(() => {}); return js; };
  const diario = [];
  page.on('console', m => { const t = m.text(); if (/rullino|Spazio per le foto|non letta|quota/i.test(t)) diario.push(t.slice(0, 200)); });
  page.on('pageerror', e => errori.push('PAGEERROR: ' + e.message.split('\n')[0]));
  page.on('crash', () => errori.push('LA PAGINA SI È CHIUSA (crash)'));
  await page.route(PAGES + '/**', ro => {
    const p = decodeURIComponent(new URL(ro.request().url()).pathname);
    if (/\.html$/.test(p) || p.endsWith('/')) return ro.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML });
    const f = path.join(RADICE, path.normalize(p.replace(/^\/GeppGo\//, '')).replace(/^(\.\.[/\\])+/, ''));
    if (f.startsWith(RADICE) && fs.existsSync(f) && fs.statSync(f).isFile()) return ro.fulfill({ status: 200, body: fs.readFileSync(f) });
    return ro.fulfill({ status: 404, body: '' });
  });
  await instrada(page, {});
  await page.goto(PAGES + PERCORSO, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof window.renderAll === 'function' && !document.getElementById('bootSplash'), null, { timeout: 40000 });
  await page.waitForTimeout(1500);

  /* ── 1. le 200 foto, dal rullino ───────────────────────────────────── */
  inizia('rullino');
  const t0 = Date.now();
  /* Una foto da 12 milioni di pixel con la grana di una foto vera (un JPEG
     di qualche mega), fatta una volta; i 200 file sono quella, scattati in
     otto giorni. Il percorso dopo e' quello vero: le foto lette una per
     una, messe da parte intere, la miniatura, il viaggio, il libro. */
  const esito = await page.evaluate(async n => {
    const W = 4032, H = 3024, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#4a7fb0'); gr.addColorStop(.5, '#d9b26a'); gr.addColorStop(1, '#3d5a3a');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const tela = g.getImageData(0, 0, W, H), d = tela.data;
    let s = 12345; for (let i = 0; i < d.length; i += 4) { s = (s * 1103515245 + 12345) & 0x7fffffff; const v = (s >> 16) % 36 - 18; d[i] += v; d[i + 1] += v; d[i + 2] += v; }
    g.putImageData(tela, 0, 0);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.8));
    c.width = c.height = 0;
    const base = new Date(); base.setDate(base.getDate() - 30); base.setHours(9, 0, 0, 0);
    const files = [];
    /* foto tutte diverse, come quelle vere (un commento diverso in ognuna):
       la stessa foto duecento volte la pagina la terrebbe una volta sola */
    const com = i => { const t = new TextEncoder().encode('GeppGo prova ' + i), a = new Uint8Array(4 + t.length); a.set([0xFF, 0xFE, (t.length + 2) >> 8, (t.length + 2) & 255]); a.set(t, 4); return a; };
    for (let i = 0; i < n; i++) files.push(new File([blob.slice(0, 2), com(i), blob.slice(2)], 'IMG_' + (1000 + i) + '.JPG', { type: 'image/jpeg', lastModified: base.getTime() + Math.floor(i / (n / 8)) * 864e5 + (i % 25) * 15 * 6e4 }));
    apriLibroRullino();
    const nome = document.getElementById('lbrNome'); if (nome) nome.value = 'Giappone';
    await libroRullinoScelte({ files, value: '' });
    /* L'impaginazione da sola sceglie (fino a dodici foto per giorno): qui
       si aggiungono le pagine per tutte le altre, sei per pagina, come chi
       vuole proprio tutte le foto nel libro. */
    const t = app.trips.find(x => x.dalRullino), l = t && libroDi(t);
    if (l) {
      const ctx = await libroContesto(t, l), usate = new Set(libroFotoUsate(l, ctx));
      const resto = ctx.lista.filter(f => !usate.has(libroChiave(f))), dove = l.pagine.findIndex(p => p.tipo === 'numeri');
      const nuove = [];
      for (let i = 0; i < resto.length; i += 6) { const ff = resto.slice(i, i + 6); nuove.push({ id: libroNuovoId(), tipo: 'giorno', modello: 'sei', giorni: [...new Set(ff.map(f => f.date))], foto: ff.map(libroChiave), frase: '', nota: '', did: {}, seguito: true }); }
      l.pagine.splice(dove < 0 ? l.pagine.length : dove, 0, ...nuove);
      libroCambiato(t, l);
      libroAperto.ctx = null;
      await libroDisegnaSezione();
    }
    const usate = l ? new Set(l.pagine.flatMap(p => p.foto || []).filter(Boolean)).size : 0;
    return { mega: Math.round(blob.size / 1048576 * 10) / 10, viaggio: !!t, giorni: t ? t.days.length : 0, pagine: l ? l.pagine.length : 0, usate };
  }, FOTO);
  ok(`1. le ${FOTO} foto (12 milioni di pixel, ${esito.mega} MB l'una) entrano nel libro dal rullino`, esito.viaggio && esito.usate === FOTO,
    `${esito.giorni} giorni, ${esito.pagine} pagine, ${esito.usate} foto usate · ${Math.round((Date.now() - t0) / 1000)} s` + (diario.length ? ' · ' + diario.slice(0, 3).join(' | ') : ''));

  /* ── 2. la griglia delle pagine, scorsa tutta ──────────────────────── */
  inizia('griglia');
  await page.waitForFunction(() => document.getElementById('mLibro') && document.getElementById('mLibro').classList.contains('active'), null, { timeout: 30000 });
  await page.evaluate(async () => {
    const box = document.querySelector('#mLibro .sheet') || document.getElementById('lbBody');
    for (let y = 0; y < box.scrollHeight; y += 500) { box.scrollTop = y; await new Promise(r => setTimeout(r, 120)); }
    await Promise.all([...libroMeglioInCorso]);
  });
  await page.waitForTimeout(1500);

  /* ── 3. sfogliato tutto ─────────────────────────────────────────────── */
  inizia('sfoglia');
  const piene = await page.evaluate(async () => {
    /* quante foto piene si leggono insieme */
    let lette = 0, insieme = 0;
    const leggi = window.fotoUna;
    window.fotoUna = async id => { const v = await leggi(id); if (v && v.data && v.data.length > 1e6) { lette++; insieme = Math.max(insieme, lette); setTimeout(() => lette--, 0); } return v; };
    window.__insieme = () => insieme;
    await libroSfoglia(0);
    await new Promise(r => setTimeout(r, 600));
    let grandi = 0;
    const V = libroVista;
    for (let i = 0; i < V.viste.length; i++) {
      V.i = i; libroVistaDisegna();
      await new Promise(r => setTimeout(r, 150));
      await Promise.all([...libroMeglioInCorso]);
      for (const im of document.querySelectorAll('#lbsPalco image[href^="blob:"]')) {
        try { const b = await (await fetch(im.getAttribute('href'))).blob(), bm = await createImageBitmap(b); if (Math.max(bm.width, bm.height) > 2160) grandi++; bm.close && bm.close(); } catch (e) {}
      }
    }
    window.fotoUna = leggi;
    return { grandi, viste: V.viste.length, insieme: window.__insieme() };
  });
  await page.waitForTimeout(1000);

  /* ── 4. il PDF ──────────────────────────────────────────────────────── */
  inizia('pdf');
  const t1 = Date.now();
  const pdf = await page.evaluate(async () => {
    closeSheet('mLibroSfoglia');
    const t = app.trips.find(x => x.dalRullino), l = libroDi(t);
    const b = await libroCreaPdf(t, l, { parita: '2' });
    const testa = new TextDecoder('latin1').decode(new Uint8Array(await b.slice(0, 8).arrayBuffer()));
    return { mega: Math.round(b.size / 1048576), testa, pagine: libroPagineStampa(l, '2').length };
  }).catch(e => ({ errore: String(e && e.message || e) }));
  await page.waitForTimeout(1000);
  const tele = await page.evaluate(() => ({ picco: window.__telePicco, ora: window.__telePiene() }));
  inizia('fine');
  clearInterval(campiona);

  const f = k => fasi[k] || { pagina: 0, rete: 0 };
  const riga = k => `pagina ${MB(f(k).pagina)} MB (rete ${MB(f(k).rete)} MB)`;
  ok(`2. la griglia delle pagine, scorsa tutta: la pagina resta sotto ${LIMITE_MB} MB`, f('griglia').pagina > 0 && MB(f('griglia').pagina) <= LIMITE_MB, riga('griglia') + ` · importando le foto ${riga('rullino')}`);
  ok(`3. sfogliando tutto il libro (${piene.viste} viste) la pagina resta sotto ${LIMITE_MB} MB, una foto piena letta per volta, e a schermo mai una foto oltre i 2160 px`, MB(f('sfoglia').pagina) <= LIMITE_MB && !piene.grandi && piene.insieme <= 1,
    riga('sfoglia') + ` · foto piene lette insieme: al massimo ${piene.insieme}` + (piene.grandi ? ` · ${piene.grandi} foto a schermo oltre i 2160 px` : ''));
  ok(`4. il PDF con tutte le pagine si fa, e la pagina resta sotto ${LIMITE_MB} MB`, !pdf.errore && pdf.testa === '%PDF-1.6' && MB(f('pdf').pagina) <= LIMITE_MB,
    pdf.errore ? 'si è fermato: ' + pdf.errore : `${pdf.pagine} pagine, ${pdf.mega} MB · ${riga('pdf')} · ${Math.round((Date.now() - t1) / 1000)} s`);
  ok(`5. le tele lasciate piene restano poche: mai più di ${TELE_MB} MB insieme`, MB(tele.picco) <= TELE_MB, `al massimo ${MB(tele.picco)} MB, alla fine ${MB(tele.ora)} MB`);
  await wk.close();
  ok('6. nessun errore in pagina (e la pagina non si è mai chiusa)', !errori.length, errori.slice(0, 3).join(' | '));
  console.log(r.join('\n'));
  console.log('\nIl punto più alto, fase per fase: ' + Object.keys(fasi).filter(k => k !== 'fine').map(k => `${k} ${MB(fasi[k].pagina)} MB (il disegno ${MB(fasi[k].disegno || 0)} MB, JavaScript ${MB(fasi[k].js || 0)} MB prima della pulizia)`).join(' · '));
  const buoni = r.filter(x => x.startsWith('  OK')).length;
  console.log(`\n${buoni}/${r.length} passati`);
  process.exit(buoni === r.length ? 0 : 1);
})().catch(e => { if (campiona) clearInterval(campiona); console.log(r.join('\n')); console.log('si è fermata: ' + (e && e.stack || e)); process.exit(1); });
