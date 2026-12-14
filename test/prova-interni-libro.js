/* LE PAGINE DENTRO IL FOTOLIBRO NELLO STILE DELLA COPERTINA, E LE FOTO
   MESSE DIRETTAMENTE NEL LIBRO (dicembre 2026).

   1. le pagine dell'app accanto all'anteprima approvata
      (anteprime/interni-libro.html), nei cinque stili, col viaggio
      dell'anteprima (viaggio-interni.js): l'apertura del giorno 14, la sua
      pagina e le due pagine di foto. Ogni pagina e' vicina alla sua
      anteprima, a quadretti di 2 mm, e piu' vicina a lei che a quella di
      ogni altro stile;
   2. i tre formati e il PDF: niente scritte fuori dalla pagina, nessun
      tratto sotto il mezzo punto, le scatole giuste, e il PDF disegnato da
      Poppler (pdftoppm) e' lo schermo;
   3. Gratis e Premium: col piano gratuito una copertina del Premium si
      disegna come Mappa d'oro, e con lei tutte le pagine dentro; un modello
      del Premium come quello di base; Mappa d'oro e La tua foto restano
      loro;
   4. l'impaginazione: ogni giorno con la sua apertura e la pagina di
      fronte, i giorni senza foto vicini insieme (al massimo tre), col Gratis
      dentro le 20 pagine; un libro automatico fatto prima si rifa', uno
      cambiato a mano resta com'e' (la pagina del giorno prende la sua
      testa) e «Aggiungi l'apertura del giorno» la mette davanti; cambiando
      stile la foto dell'apertura passa nella pagina di fronte, e torna;
   5. le foto messe direttamente: «Dal rullino» e «Scatta una foto» nella
      pagina, in «Scegli una foto» e nel foglio «Le foto»; la foto va nella
      pagina (prima i posti liberi, poi un modello con piu' foto), resta
      intera sul telefono, va nel giorno in cui e' stata scattata, e quella
      che non ci sta resta nel viaggio e lo si dice;
   6. cinque lingue, 320 e 430 px e largo: le pagine e i fogli tradotti,
      niente di lato, tasti da 44, axe senza violazioni gravi;
   7. i colori dalla foto di copertina (La tua foto): con tre foto dai
      colori noti (il mare con la barca rossa, il bosco con le foglie
      arancio, una grigia) il cielo e gli adesivi prendono le loro tinte, o
      quelle dell'anteprima se la foto non ne ha; l'occhiello sul cielo si
      legge a 4,5:1, misurato sui pixel della pagina; le saturazioni restano
      da stampa; il PDF fatto subito ha gia' i colori; un libro automatico
      li prende all'apertura e resta automatico; scegliendo un'altra foto i
      colori cambiano.

   `node test/prova-interni-libro.js 1 5` fa solo le prove 1 e 5. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const { execFileSync } = require('child_process');
const { apriBrowser, RADICE } = require('./browser');
const { apriPagina } = require('./schermate');
const { instrada, leggiPdf, conExif, jpegDalBrowser } = require('./fotolibro-aiuti');
const { misura } = require('./prova-accessibilita');
const { seminaGiappone } = require('./viaggio-copertine');
const { GIAPPONE_INTERNI, seminaInterni, libroInterni, svgPagina } = require('./viaggio-interni');

const r = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const errori = [];
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (nome, fn) => { try { await fn(); } catch (e) { ok(nome, false, 'si è fermata: ' + e.message.split('\n')[0]); if (process.env.PROVA_DETTAGLI) console.log(e.stack); } };
const tocca = async loc => { try { await loc.click({ timeout: 10000 }); } catch (e) { throw new Error(`non si tocca ${loc}: ${e.message.split('\n')[0]}`); } };
const PX = 3;
const FORMATI = { quadrato: [200, 200], verticale: [210, 297], orizzontale: [280, 210] };
const STILI = ['mappa', 'biglietto', 'passaporto', 'manifesto', 'foto'];
const NOMI = { mappa: "Mappa d'oro", biglietto: 'Biglietto', passaporto: 'Passaporto', manifesto: 'Manifesto', foto: 'La tua foto' };
const PAGINE = ['ap', 'gi', 'f1', 'f2'];
const NARA = '2026-08-20';

async function apriI(browser, opz = {}) {
  const page = await apriPagina(browser, Object.assign({ viaggi: [GIAPPONE_INTERNI], errori, larghezza: 900, altezza: 900 }, opz));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_BLOCKED_BY_CLIENT|Failed to load resource/.test(m.text())) errori.push('CONSOLE: ' + m.text()); });
  await instrada(page, {});
  const cop = await seminaGiappone(page);
  const chiavi = await seminaInterni(page);
  return { page, cop, chiavi };
}
/* una pagina del libro a schermo, a 3 punti per mm, con le foto e i
   caratteri arrivati */
async function fotoPagina(page, id, formato = 'quadrato') {
  const [W, H] = FORMATI[formato];
  const svg = await svgPagina(page, id);
  await page.evaluate(async ([svg, w, h]) => {
    let c = document.getElementById('provaPag'); if (!c) { c = document.createElement('div'); c.id = 'provaPag'; document.body.appendChild(c); }
    c.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:99999;background:#fff`;
    c.innerHTML = svg; c.querySelector('svg').style.cssText = 'display:block;width:100%;height:100%';
    const t = app.trips.find(x => x.id === 1), ctx = await libroContesto(t, libroDi(t));
    await libroRiempi(c, ctx, true);
    await Promise.all([...libroMeglioInCorso]);
    await Promise.all([...c.querySelectorAll('image')].map(im => new Promise(ok => { const u = im.getAttribute('href'); if (!u) return ok(); const i = new Image(); i.onload = i.onerror = ok; i.src = u; })));
    await Promise.all([...document.fonts].filter(f => /^Libro /.test(f.family)).map(f => f.load().catch(() => {})));
    await document.fonts.ready;
  }, [svg, W * PX, H * PX]);
  await page.waitForTimeout(250);
  const png = await page.screenshot({ clip: { x: 0, y: 0, width: W * PX, height: H * PX } });
  await page.evaluate(() => { const c = document.getElementById('provaPag'); if (c) c.remove(); });
  return png;
}
/* le doppie pagine dell'anteprima, ognuna divisa nelle sue due pagine */
async function fotoAnteprime(browser) {
  const p = await browser.newPage({ viewport: { width: 1300, height: 700 } });
  await p.goto(pathToFileURL(path.join(RADICE, 'anteprime', 'interni-libro.html')).href, { waitUntil: 'load' });
  await p.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load().catch(() => {}))); await document.fonts.ready; });
  await p.waitForTimeout(400);
  const out = {};
  for (const s of STILI) for (const [parola, a, b] of [[', un giorno', 'ap', 'gi'], [', una pagina di foto', 'f1', 'f2']]) {
    await p.evaluate(sel => {
      document.querySelectorAll('.provaFisso').forEach(e => { e.classList.remove('provaFisso'); e.style.cssText = ''; });
      const e = document.querySelector(sel); e.classList.add('provaFisso'); e.style.cssText = 'position:fixed;left:0;top:0;width:1200px;height:600px;z-index:9999';
    }, `svg[aria-label^="${NOMI[s]}${parola}"]`);
    await p.waitForTimeout(120);
    out[s + a] = await p.screenshot({ clip: { x: 0, y: 0, width: 200 * PX, height: 200 * PX } });
    out[s + b] = await p.screenshot({ clip: { x: 200 * PX, y: 0, width: 200 * PX, height: 200 * PX } });
  }
  await p.close();
  return out;
}
/* Due immagini a quadretti di 2 mm: la quota di quadretti che
   differiscono piu' di soglia (su 255) in un colore, e dove (in mm). Come
   in prova-copertine-libro: a quadretti di 2 mm il disegno delle lettere
   (che cambia un po' da macchina a macchina) non conta, una scritta
   spostata, un colore sbagliato o un pezzo che manca si'. taglia: i punti
   da togliere in cima e a sinistra alla seconda (l'abbondanza del PDF). */
let tela = null;
async function confronta(browser, a, b, { taglia = 0, blocco = 2 * PX, soglia = 40 } = {}) {
  if (!tela) tela = await browser.newPage();
  return tela.evaluate(async ([a, b, taglia, blocco, soglia, pxmm]) => {
    const img = s => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + s; });
    const A = await img(a), B = await img(b), w = A.width, h = A.height;
    const dati = (I, dx) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(I, dx, dx, w, h, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
    const da = dati(A, 0), db = dati(B, taglia);
    let n = 0, diversi = 0, box = null;
    for (let y = 0; y + blocco <= h; y += blocco) for (let x = 0; x + blocco <= w; x += blocco) {
      let d = 0;
      for (let c = 0; c < 3; c++) { let sa = 0, sb = 0; for (let j = 0; j < blocco; j++) for (let i = 0; i < blocco; i++) { const o = ((y + j) * w + x + i) * 4 + c; sa += da[o]; sb += db[o]; } d = Math.max(d, Math.abs(sa - sb) / (blocco * blocco)); }
      n++; if (d > soglia) { diversi++; box = box ? [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x + blocco), Math.max(box[3], y + blocco)] : [x, y, x + blocco, y + blocco]; }
    }
    return { quota: diversi / Math.max(1, n), dove: box ? box.map(v => Math.round(v / pxmm)).join(',') + ' mm' : '' };
  }, [a.toString('base64'), b.toString('base64'), taglia, blocco, soglia, PX]);
}
/* il PDF del libro intero, fatto dall'app */
async function pdfLibro(page) {
  const b64 = await page.evaluate(async () => {
    const t = app.trips.find(x => x.id === 1), l = libroDi(t);
    const b = await libroCreaPdf(t, l, { parita: '' });
    const buf = new Uint8Array(await b.arrayBuffer()); let s = '';
    for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode.apply(null, buf.subarray(i, i + 8192));
    return btoa(s);
  });
  return Buffer.from(b64, 'base64');
}
/* le pagine n (contate da 1) del PDF, disegnate da Poppler a 3 punti per mm */
function rasterizza(pdf, nn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'interni-'));
  try {
    fs.writeFileSync(path.join(dir, 'l.pdf'), pdf);
    return nn.map(n => {
      execFileSync('pdftoppm', ['-r', String(PX * 25.4), '-f', String(n), '-l', String(n), '-png', '-singlefile', path.join(dir, 'l.pdf'), path.join(dir, 'p' + n)]);
      return fs.readFileSync(path.join(dir, 'p' + n + '.png'));
    });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const haPoppler = (() => { try { execFileSync('pdftoppm', ['-v'], { stdio: 'ignore' }); return true; } catch (e) { return false; } })();
/* i disegni (SVG) delle pagine, per vedere se due modi di fare il libro
   danno lo stesso disegno */
const disegni = async (page, ids = PAGINE) => (await Promise.all(ids.map(id => svgPagina(page, id)))).map(senzaId);
/* i nomi dei filtri e dei ritagli dentro un disegno hanno un contatore che
   cresce a ogni disegno: per confrontare due disegni si tolgono */
const senzaId = svg => svg.replace(/\b(lb[a-z]*)\d+/g, '$1');
/* Il libro di prova del viaggio intero, fatto dall'app */
const libroAuto = (page, premium) => page.evaluate(async premium => {
  app.premium = premium;
  const t = app.trips.find(x => x.id === 1);
  const l = await libroPrepara(t, { rifai: true });
  return { pagine: l.pagine.map(p => ({ id: p.id, tipo: p.tipo, modello: p.modello || '', seguito: !!p.seguito, giorni: p.giorni || [], foto: (p.foto || []).filter(Boolean) })), impronta: l.impronta, contate: libroContate(l), giorni: t.days.map(d => d.date) };
}, premium);

(async () => {
  const browser = await apriBrowser();

  if (fare(1)) await prova('1. le pagine accanto all\'anteprima', async () => {
    const ante = await fotoAnteprime(browser);
    const { page, cop, chiavi } = await apriI(browser);
    const app = {};
    for (const s of STILI) {
      await libroInterni(page, { stile: s, chiavi, cop });
      for (const id of PAGINE) app[s + id] = await fotoPagina(page, id);
    }
    /* Quanto puo' scostarsi una pagina: quasi niente, tranne dove l'app fa
       da se' quello che l'anteprima aveva disposto a mano. La cartina della
       Mappa d'oro mette le tappe dove sono davvero; il percorso del giorno
       del Manifesto lo traccia dalle tappe; la sua pagina di foto taglia la
       foto sulla misura vera del file. */
    const LIMITE = { mappaap: 0.12, manifestoap: 0.07, manifestof2: 0.14 };
    for (const s of STILI) {
      const righe = [], male = [];
      for (const id of PAGINE) {
        const suo = await confronta(browser, app[s + id], ante[s + id]);
        const altri = [];
        for (const t of STILI.filter(x => x !== s)) altri.push([t, (await confronta(browser, app[s + id], ante[t + id])).quota]);
        const vicino = altri.reduce((m, x) => x[1] < m[1] ? x : m);
        righe.push(`${id} ${(suo.quota * 100).toFixed(1)}% (il piu' vicino degli altri: ${vicino[0]} ${(vicino[1] * 100).toFixed(0)}%)`);
        if (suo.quota > (LIMITE[s + id] || 0.04)) male.push(`${id}: ${(suo.quota * 100).toFixed(1)}% in ${suo.dove}`);
        if (vicino[1] < suo.quota + 0.05) male.push(`${id}: somiglia a ${vicino[0]} quasi quanto alla sua`);
      }
      ok(`1. ${NOMI[s]}: le quattro pagine come nell'anteprima, e diverse da quelle degli altri stili`, !male.length, male.length ? male.join(' · ') : righe.join(' · '));
    }
    await page.close();
  });

  if (fare(2)) await prova('2. i tre formati e il PDF', async () => {
    const { page, cop, chiavi } = await apriI(browser);
    const fuori = [], sottili = [], pdfMale = [], scatole = [];
    let piu = 0, minimo = Infinity;
    for (const formato of Object.keys(FORMATI)) for (const stile of STILI) {
      await libroInterni(page, { stile, formato, chiavi, cop });
      const [W, H] = FORMATI[formato];
      /* il tratto piu' sottile, nel disegno della pagina (in mm) */
      const min = await page.evaluate(async ids => {
        const t = app.trips.find(x => x.id === 1), l = libroDi(t), ctx = await libroContesto(t, l);
        let min = Infinity;
        for (const id of ids) {
          const p = l.pagine.find(x => x.id === id);
          const d = libroDisegno(p, Object.assign({}, ctx, { numero: libroNumeroDi(l, p), firma: false }));
          const giro = (els, k) => els.forEach(e => {
            if (e.k === 'gruppo' || e.k === 'ritaglio') return giro(e.figli || [], e.m ? k * Math.sqrt(Math.abs(e.m[0] * e.m[3] - e.m[1] * e.m[2])) : k);
            if (e.k === 'tracciato' && e.tratto) min = Math.min(min, e.tratto.w * k);
            if (e.k === 'linea') min = Math.min(min, e.s * k);
            if ((e.k === 'cerchio' || e.k === 'rett') && e.tratto) min = Math.min(min, (typeof e.tratto === 'number' ? e.tratto : e.tratto.w) * k);
          });
          giro(d.els, 1);
        }
        return min;
      }, PAGINE);
      minimo = Math.min(minimo, min);
      if (min < 0.176) sottili.push(`${stile} ${formato} ${min.toFixed(3)} mm`);
      const schermo = [];
      for (const id of PAGINE) {
        /* le scritte stanno nella pagina: al massimo 2 mm oltre il taglio,
           la discesa delle cifre grandi (il numero del giorno del Manifesto),
           che le cifre non usano */
        const svg = await svgPagina(page, id);
        const f = await page.evaluate(async ([svg, W, H]) => {
          let c = document.getElementById('provaPag'); if (!c) { c = document.createElement('div'); c.id = 'provaPag'; document.body.appendChild(c); }
          c.style.cssText = `position:fixed;left:0;top:0;width:${W * 3}px;height:${H * 3}px;z-index:99999;background:#fff`;
          c.innerHTML = svg; const s = c.querySelector('svg'); s.style.cssText = 'display:block;width:100%;height:100%';
          await document.fonts.ready;
          const R = s.getBoundingClientRect();
          const out = [...s.querySelectorAll('text')].map(t => { const b = t.getBoundingClientRect(); return { t: t.textContent.slice(0, 24), d: Math.max(R.left - b.left, b.right - R.right, R.top - b.top, b.bottom - R.bottom) / 3 }; }).filter(x => x.d > 2).map(x => `«${x.t}» ${x.d.toFixed(1)} mm`);
          c.remove();
          return out;
        }, [svg, W, H]);
        f.forEach(x => fuori.push(`${stile} ${formato} ${id}: ${x}`));
        schermo.push(await fotoPagina(page, id, formato));
      }
      if (!haPoppler) continue;
      const pdf = await pdfLibro(page);
      const nn = await page.evaluate(ids => { const l = libroDi(app.trips.find(x => x.id === 1)); return ids.map(id => l.pagine.findIndex(p => p.id === id) + 1); }, PAGINE);
      const carta = rasterizza(pdf, nn);
      for (let i = 0; i < PAGINE.length; i++) {
        const c = await confronta(browser, schermo[i], carta[i], { taglia: 3 * PX });
        piu = Math.max(piu, c.quota);
        /* al 3%: Poppler cambia un poco da una versione all'altra (qui la
           24.02 da' al massimo lo 0,25%; la 26.01 di GitHub disegna il
           percorso tratteggiato dell'apertura del Manifesto al 2,03%). Un
           pezzo che manca o un colore sbagliato stanno ben sopra. */
        if (c.quota > 0.03) pdfMale.push(`${stile} ${formato} ${PAGINE[i]} ${(c.quota * 100).toFixed(2)}% (${c.dove})`);
      }
      const L = leggiPdf(pdf), pt = v => Math.round(v * 72 / 25.4);
      nn.forEach((n, i) => {
        const p = L.pagine[n - 1]; if (!p) { scatole.push(`${stile} ${formato} ${PAGINE[i]}: manca`); return; }
        const m = p.media.map(Math.round), t = p.trim.map(Math.round);
        if (m[2] !== pt(W + 6) || m[3] !== pt(H + 6) || t[0] !== pt(3) || t[2] !== pt(W + 3)) scatole.push(`${stile} ${formato} ${PAGINE[i]} ${JSON.stringify({ m, t })}`);
      });
    }
    ok('2. nei tre formati e nei cinque stili nessuna scritta esce dalla pagina', !fuori.length, fuori.slice(0, 5).join(' | '));
    ok(`2. nessun tratto sotto il mezzo punto (0,18 mm; il piu' sottile ${minimo.toFixed(2)} mm)`, !sottili.length, sottili.slice(0, 4).join(' | '));
    if (!haPoppler) ok('2. manca pdftoppm (poppler-utils): il PDF non si puo\' guardare', false);
    else {
      ok(`2. il PDF disegnato da Poppler e' lo schermo, pagina per pagina (al massimo ${(piu * 100).toFixed(2)}% di quadretti diversi)`, !pdfMale.length, pdfMale.slice(0, 4).join(' | '));
      ok('2. ogni pagina ha 3 mm di abbondanza e il taglio segnato', !scatole.length, scatole.slice(0, 3).join(' | '));
    }
    await page.close();
  });

  if (fare(3)) await prova('3. Gratis e Premium', async () => {
    const { page, cop, chiavi } = await apriI(browser);
    const stile = st => page.evaluate(st => { const t = app.trips.find(x => x.id === 1), l = libroDi(t); l.pagine[0].stile = st; libroCambiato(t, l); }, st);
    await libroInterni(page, { stile: 'mappa', chiavi, cop, premium: false });
    const mappa = await disegni(page);
    const come = {};
    for (const st of ['biglietto', 'passaporto', 'manifesto']) { await stile(st); come[st] = (await disegni(page)).every((d, i) => d === mappa[i]); }
    ok('3. col piano gratuito Biglietto, Passaporto e Manifesto disegnano le pagine dentro come la Mappa d\'oro', Object.values(come).every(Boolean), JSON.stringify(come));
    await page.evaluate(() => { app.premium = true; });
    const loro = {};
    for (const st of ['biglietto', 'passaporto', 'manifesto']) { await stile(st); const d = await disegni(page); loro[st] = d.every((x, i) => x !== mappa[i]); }
    ok('3. col Premium hanno le loro', Object.values(loro).every(Boolean), JSON.stringify(loro));
    /* La tua foto e' del piano gratuito: col Gratis resta sua */
    await page.evaluate(() => { app.premium = false; });
    await stile('foto');
    const foto = await disegni(page);
    ok('3. col piano gratuito La tua foto ha le sue', foto.every((x, i) => x !== mappa[i]));
    /* un modello del Premium col Gratis: come quello di base (la pagina di
       quattro foto si disegna con due) */
    await stile('mappa');
    const m = await page.evaluate(async () => {
      const t = app.trips.find(x => x.id === 1), l = libroDi(t), p = l.pagine.find(x => x.id === 'f2'), ctx = await libroContesto(t, l);
      const disegno = mod => { p.modello = mod; return libroHtml(p, Object.assign({}, ctx, { numero: libroNumeroDi(l, p), firma: false }), 'f2').replace(/\b(lb[a-z]*)\d+/g, '$1'); };
      const r = { quattro: disegno('quattro'), due: disegno('due'), foto: p.foto.length };
      app.premium = true; const ctx2 = await libroContesto(t, l); p.modello = 'quattro';
      r.premium = libroHtml(p, Object.assign({}, ctx2, { numero: libroNumeroDi(l, p), firma: false }), 'f2').replace(/\b(lb[a-z]*)\d+/g, '$1');
      return { uguali: r.quattro === r.due, premiumDiversa: r.premium !== r.quattro, foto: r.foto };
    });
    ok('3. col piano gratuito una pagina di quattro foto si disegna come una di due; col Premium con quattro', m.uguali && m.premiumDiversa && m.foto === 4, JSON.stringify(m));
    await page.close();
  });

  if (fare(4)) await prova('4. l\'impaginazione', async () => {
    const { page } = await apriI(browser);
    for (const premium of [true, false]) {
      const L = await libroAuto(page, premium), pp = L.pagine, male = [];
      const conFoto = new Set(pp.flatMap(p => p.foto).map(() => null));
      const giorniFoto = await page.evaluate(async () => { const t = app.trips.find(x => x.id === 1); return [...new Set((await libroFotoDelViaggio(t.id)).map(f => f.date))]; });
      if (pp[0].tipo !== 'copertina') male.push('prima non c\'e\' la copertina');
      pp.forEach((p, i) => {
        if (p.tipo === 'apertura') { const g = pp[i + 1]; if (!g || g.tipo !== 'giorno' || g.giorni[0] !== p.giorni[0]) male.push(`l'apertura del ${p.giorni[0]} non ha di fronte la sua pagina`); }
        if (p.tipo === 'giorno' && !p.seguito) { const a = pp[i - 1]; if (!a || a.tipo !== 'apertura' || a.giorni[0] !== p.giorni[0]) male.push(`la pagina del ${p.giorni[0]} non ha davanti la sua apertura`); }
        if (p.tipo === 'apertura' && p.giorni.length > 1) {
          if (p.giorni.length > 3 && premium) male.push(`${p.giorni.length} giorni insieme`);
          if (p.giorni.some(g => giorniFoto.includes(g)) && premium) male.push(`insieme anche un giorno con le foto (${p.giorni.join(',')})`);
        }
        if (p.modello && !premium && !['una', 'due', 'frase'].includes(p.modello)) male.push(`col Gratis il modello ${p.modello}`);
      });
      const coperti = pp.filter(p => p.tipo === 'apertura').flatMap(p => p.giorni);
      if (coperti.join() !== L.giorni.join()) male.push('i giorni non ci sono tutti, una volta sola e in ordine: ' + coperti.map(g => g.slice(-2)).join(','));
      if (!/^c3\|/.test(L.impronta)) male.push('impronta ' + L.impronta.slice(0, 6));
      if (premium && (pp[1].tipo !== 'percorso' || pp[pp.length - 1].tipo !== 'numeri')) male.push(`in testa ${pp[1].tipo}, in fondo ${pp[pp.length - 1].tipo}`);
      if (!premium && L.contate > 20) male.push(`${L.contate} pagine col piano gratuito`);
      ok(`4. ${premium ? 'col Premium' : 'col piano gratuito'}: ogni giorno con la sua apertura e la pagina di fronte, i giorni tutti e in ordine${premium ? ', quelli senza foto vicini insieme (al massimo tre)' : ', dentro le 20 pagine e coi modelli di base'}`, !male.length,
        male.length ? male.slice(0, 4).join(' · ') : `${L.contate} pagine: ` + pp.map(p => p.tipo[0] + (p.giorni.length ? p.giorni.map(g => g.slice(-2)).join('+') : '')).join(' '));
    }
    /* un libro appena nato resta lui alla prossima apertura (la sua impronta
       era diversa da quella di dopo, e si rifaceva: la pagina aperta non
       c'era piu') */
    const nato = await page.evaluate(async () => {
      const t = app.trips.find(x => x.id === 1); delete app.libri[t.id];
      const a = (await libroPrepara(t)).pagine.map(p => p.id).join(), b = (await libroPrepara(t)).pagine.map(p => p.id).join();
      return a === b;
    });
    ok('4. un libro appena nato non si rifa\' da solo alla prossima apertura', nato);
    /* un libro automatico fatto prima degli interni si rifa' una volta,
       con le aperture */
    const rifatto = await page.evaluate(async () => {
      const t = app.trips.find(x => x.id === 1), l = libroDi(t);
      l.pagine = l.pagine.filter(p => p.tipo !== 'apertura'); l.impronta = 'c2|' + l.impronta.slice(3); l.auto = true;
      const n = await libroPrepara(t);
      return { aperture: n.pagine.filter(p => p.tipo === 'apertura').length, impronta: n.impronta.slice(0, 3) };
    });
    ok('4. un libro automatico fatto prima si rifa\' con le aperture', rifatto.aperture > 3 && rifatto.impronta === 'c3|', JSON.stringify(rifatto));
    /* uno cambiato a mano resta com'e': la pagina del giorno senza apertura
       prende la testa del giorno, e «Aggiungi l'apertura del giorno» la mette */
    const vecchio = await page.evaluate(async nara => {
      const t = app.trips.find(x => x.id === 1), l = libroDi(t);
      l.pagine = l.pagine.filter(p => !(p.tipo === 'apertura' && p.giorni[0] === nara)); libroCambiato(t, l);
      await libroPrepara(t);
      const p = libroDi(t).pagine.find(x => x.tipo === 'giorno' && x.giorni[0] === nara);
      const c = document.createElement('div'); c.innerHTML = libroHtml(p, await libroContesto(t, libroDi(t)), 'v');
      return { id: p.id, aperture: libroDi(t).pagine.filter(x => x.tipo === 'apertura').length, testo: c.textContent };
    }, NARA);
    ok('4. un libro cambiato a mano non si rifa\', e la pagina del giorno senza apertura ha in cima il giorno e la citta\'', /GIORNO 14 DI 15/i.test(vecchio.testo) && /Nara/.test(vecchio.testo), vecchio.testo.slice(0, 80));
    await page.evaluate(async id => { await apriLibro(1); await apriLibroPagina(id); }, vecchio.id);
    await page.waitForTimeout(500);
    const tasto = page.locator('#lbpBody .lbp-apertura');
    const c0 = await tasto.count();
    if (c0) await tocca(tasto);
    await page.waitForTimeout(500);
    const dopo = await page.evaluate(([id, nara]) => { const l = libroDi(app.trips.find(x => x.id === 1)), i = l.pagine.findIndex(p => p.id === id); return { prima: (l.pagine[i - 1] || {}).tipo, giorno: ((l.pagine[i - 1] || {}).giorni || [])[0] === nara, tasto: document.querySelectorAll('#lbpBody .lbp-apertura').length }; }, [vecchio.id, NARA]);
    ok('4. «Aggiungi l\'apertura del giorno» la mette davanti alla pagina, e poi non c\'e\' piu\'', c0 === 1 && dopo.prima === 'apertura' && dopo.giorno, JSON.stringify(Object.assign({ c0 }, dopo)));
    await page.evaluate(() => document.querySelectorAll('.modal.active').forEach(m => closeSheet(m.id)));
    /* cambiando stile la foto dell'apertura passa di fronte, e torna */
    const giro = await page.evaluate(async nara => {
      app.premium = true;
      const t = app.trips.find(x => x.id === 1);
      let l = await libroPrepara(t, { rifai: true });
      const ap = () => libroDi(t).pagine.find(p => p.tipo === 'apertura' && p.giorni[0] === nara), gi = () => libroDi(t).pagine.find(p => p.tipo === 'giorno' && !p.seguito && p.giorni[0] === nara);
      const f0 = (ap().foto || [])[0];
      await apriLibro(1); await apriLibroPagina(libroDi(t).pagine[0].id);
      libroStile('biglietto');
      const via = { ap: (ap().foto || []).length, gi: (gi().foto || [])[0] === f0 };
      libroStile('mappa');
      const torna = { ap: (ap().foto || [])[0] === f0, gi: !(gi().foto || []).includes(f0) };
      return { f0: !!f0, via, torna };
    }, NARA);
    ok('4. passando al Biglietto la foto dell\'apertura va in cima alla pagina di fronte, e con la Mappa d\'oro torna', giro.f0 && giro.via.ap === 0 && giro.via.gi && giro.torna.ap && giro.torna.gi, JSON.stringify(giro));
    /* tutte le pagine del libro in tutti gli stili, anche con un giorno senza
       tappe e uno con una tappa senza ora ne' posto: niente «undefined»,
       «NaN» o «null» scritti, nessun errore */
    const tutte = await page.evaluate(async stili => {
      const t = app.trips.find(x => x.id === 1);
      t.days.find(d => d.date === '2026-08-15').activities = [];
      t.days.find(d => d.date === '2026-08-18').activities = [{ id: 990, name: 'Passeggiata', time: '', type: 'any', who: [1] }];
      app.premium = true;
      const l = await libroPrepara(t, { rifai: true }), male = [];
      for (const st of stili) {
        l.pagine[0].stile = st;
        const ctx = await libroContesto(t, l);
        for (const p of l.pagine) {
          try {
            const svg = libroHtml(p, Object.assign({}, ctx, { numero: libroNumeroDi(l, p) }), 'z'), c = document.createElement('div'); c.innerHTML = svg;
            if (/undefined|NaN|null/.test(c.textContent) || /="[^"]*(NaN|undefined)/.test(svg)) male.push(`${st} ${p.tipo} ${(p.giorni || []).join('+')}`);
          } catch (e) { male.push(`${st} ${p.tipo}: ${e.message}`); }
        }
      }
      return { male, pagine: l.pagine.length };
    }, STILI);
    ok(`4. tutte le pagine nei cinque stili (${tutte.pagine} pagine), anche un giorno senza tappe e una tappa senza ora: niente «undefined» o «NaN»`, !tutte.male.length, tutte.male.slice(0, 5).join(' | '));
    await page.close();
  });

  if (fare(5)) await prova('5. le foto messe direttamente', async () => {
    const { page } = await apriI(browser, { larghezza: 390, altezza: 844 });
    await libroAuto(page, false);
    const jpeg = await jpegDalBrowser(page, { w: 1600, h: 1200, colore: '#4a7' });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dirette-'));
    const file = (nome, buf) => { const f = path.join(dir, nome); fs.writeFileSync(f, buf); return f; };
    const senzaData = file('senza-data.jpg', jpeg), senzaData2 = file('senza-data-2.jpg', await jpegDalBrowser(page, { colore: '#a47' }));
    const del16 = file('del-16.jpg', conExif(await jpegDalBrowser(page, { colore: '#47a' }), { quando: '2026:08:16 10:30:00' }));
    const del17 = file('del-17.jpg', conExif(await jpegDalBrowser(page, { colore: '#7a4' }), { quando: '2026:08:17 11:00:00' }));
    const testo = file('appunti.txt', Buffer.from('non una foto'));
    /* una pagina di un giorno con una foto sola (Una foto) */
    const pid = await page.evaluate(() => { const l = libroDi(app.trips.find(x => x.id === 1)); const p = l.pagine.find(x => x.tipo === 'giorno' && x.modello === 'una' && (x.foto || []).filter(Boolean).length === 1); return p && p.id; });
    const stato = id => page.evaluate(async id => {
      const t = app.trips.find(x => x.id === 1), l = libroDi(t), p = l.pagine.find(x => x.id === id);
      const db = await idbP(), tutte = await new Promise(ok => { const q = db.transaction('ph').objectStore('ph').getAll(); q.onsuccess = () => ok(q.result); });
      const rec = k => { const r = tutte.find(x => 'l:' + x.id === k); return r ? { date: r.date, originale: !!r.originale, soloQui: !!r.soloQui } : null; };
      return { modello: p.modello, foto: (p.foto || []).filter(Boolean), giorno: (p.giorni || [])[0], rec: (p.foto || []).filter(Boolean).map(rec), tutte: tutte.filter(x => x.tripId === 1).length, auto: l.auto };
    }, id);
    const ultimoToast = () => page.evaluate(() => { const t = [...document.querySelectorAll('.toast')].pop(); return t ? t.textContent.trim() : ''; });
    const scegli = async (tasto, files) => {
      const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 10000 }), tocca(tasto)]);
      const capture = await chooser.element().evaluate(e => ({ capture: e.getAttribute('capture'), accept: e.accept, multiple: e.multiple }));
      await chooser.setFiles(files);
      await page.waitForFunction(() => !document.querySelector('.lbp-dirette button[disabled]'), null, { timeout: 30000 });
      await page.waitForTimeout(700);
      return capture;
    };
    await page.evaluate(async id => { await apriLibro(1); await apriLibroPagina(id); }, pid);
    await page.waitForTimeout(600);
    const s0 = await stato(pid);
    /* «Dal rullino»: una foto senza data, in una pagina da una foto: col
       piano gratuito la pagina diventa «Due foto» */
    const c1 = await scegli(page.locator('#lbpBody .lbp-dirette button').first(), [senzaData]);
    const s1 = await stato(pid), t1 = await ultimoToast();
    const nuova = s1.foto.find(k => !s0.foto.includes(k)), r1 = s1.rec[s1.foto.indexOf(nuova)];
    ok('5. «Dal rullino» nella pagina: la foto entra, e col piano gratuito la pagina passa a «Due foto»', !!nuova && s1.modello === 'due' && s1.foto.length === 2 && /1 foto nella pagina/.test(t1) && !s1.auto, JSON.stringify({ prima: s0.modello, dopo: s1.modello, foto: s1.foto.length, toast: t1 }));
    ok('5. resta intera sul telefono, e senza la data dello scatto va nel giorno della pagina', !!r1 && r1.originale && r1.soloQui && r1.date === s1.giorno, JSON.stringify(r1) + ' · pagina ' + s1.giorno);
    ok('5. dal rullino se ne prendono anche tante insieme, solo immagini', c1.multiple && /image/.test(c1.accept) && !c1.capture, JSON.stringify(c1));
    /* «Scatta una foto», con la pagina gia' piena: la foto resta nel viaggio,
       nel giorno in cui e' stata scattata, e lo si dice */
    const c2 = await scegli(page.locator('#lbpBody .lbp-dirette button').nth(1), [del16]);
    const s2 = await stato(pid), t2 = await ultimoToast();
    const nel16 = await page.evaluate(async () => { const db = await idbP(); const tutte = await new Promise(ok => { const q = db.transaction('ph').objectStore('ph').getAll(); q.onsuccess = () => ok(q.result); }); return tutte.filter(x => x.tripId === 1 && x.originale && x.date === '2026-08-16' && !/^interni_/.test(x.id)).length; });
    ok('5. «Scatta una foto» apre la fotocamera (capture), e a pagina piena la foto resta nel viaggio, nel giorno dello scatto, e lo si dice', c2.capture === 'environment' && s2.foto.join() === s1.foto.join() && nel16 === 1 && /nel viaggio/.test(t2) && /Scegli una foto/.test(t2), JSON.stringify({ capture: c2.capture, nel16, toast: t2 }));
    /* in «Scegli una foto» (il posto 1): la foto nuova prende il posto di quella toccata */
    await tocca(page.locator('#lbpBody .lbp-foto').first());
    await page.waitForTimeout(600);
    const c3 = await scegli(page.locator('#lbcBody .lbc-dirette button').first(), [senzaData2]);
    const s3 = await stato(pid);
    const chiuso = await page.evaluate(() => !document.getElementById('mLibroScegli').classList.contains('active'));
    ok('5. da «Scegli una foto» la foto nuova prende il posto di quella toccata', s3.foto.length === 2 && s3.foto[0] !== s2.foto[0] && s3.foto[1] === s2.foto[1] && chiuso && c3.multiple, JSON.stringify({ prima: s2.foto, dopo: s3.foto, chiuso }));
    /* un file che non e' un'immagine non fa niente */
    await scegli(page.locator('#lbpBody .lbp-dirette button').first(), [testo]);
    const s4 = await stato(pid);
    ok('5. un file che non e\' un\'immagine non entra', s4.foto.join() === s3.foto.join() && s4.tutte === s3.tutte, JSON.stringify({ prima: s3.tutte, dopo: s4.tutte }));
    /* dal foglio «Le foto»: «Scatta una foto» con la data del 17 va nella
       pagina del 17 (Una foto → Due foto) */
    await page.evaluate(() => { document.querySelectorAll('.modal.active').forEach(m => closeSheet(m.id)); });
    await page.waitForTimeout(300);
    const p17 = await page.evaluate(() => { const l = libroDi(app.trips.find(x => x.id === 1)); const p = l.pagine.find(x => x.tipo === 'giorno' && (x.giorni || []).includes('2026-08-17')); return p && p.id; });
    const a17 = await stato(p17);
    await page.evaluate(async () => { await apriLibro(1); await apriLibroFoto(); });
    await page.waitForTimeout(600);
    const c5 = await scegli(page.locator('#lbfBody .lbf-scatta'), [del17]);
    const d17 = await stato(p17), t5 = await ultimoToast();
    ok('5. da «Le foto», «Scatta una foto» va nella pagina del giorno dello scatto', c5.capture === 'environment' && d17.foto.length === a17.foto.length + 1 && /1 foto nel libro/.test(t5), JSON.stringify({ prima: a17, dopo: { modello: d17.modello, foto: d17.foto.length }, toast: t5 }));
    /* col Premium una pagina piena prende un modello con piu' foto (fino a
       sei); «A tutta pagina» resta com'e' */
    const prem = await page.evaluate(() => {
      app.premium = true;
      const p = { tipo: 'giorno', modello: 'quattro', foto: ['a', 'b', 'c', 'd'] }, q = { tipo: 'giorno', modello: 'piena', foto: ['a'] }, ap = { tipo: 'apertura', foto: ['a'] };
      const n1 = libroMettiNellaPagina(p, ['e', 'f'], null), n2 = libroMettiNellaPagina(q, ['b'], null), n3 = libroMettiNellaPagina(ap, ['z'], 0);
      app.premium = false;
      const g = { tipo: 'giorno', modello: 'due', foto: ['a', 'b'] }, n4 = libroMettiNellaPagina(g, ['c'], null);
      return { sei: [p.modello, p.foto.length, n1], piena: [q.modello, q.foto.length, n2], apertura: [ap.foto.join(), n3], gratis: [g.modello, g.foto.length, n4] };
    });
    ok('5. col Premium la pagina passa a «Sei foto», «A tutta pagina» resta sua, nell\'apertura la foto nuova prende il posto; col Gratis non oltre «Due foto»', prem.sei.join() === 'sei,6,2' && prem.piena.join() === 'piena,1,0' && prem.apertura.join() === 'z,1' && prem.gratis.join() === 'due,2,0', JSON.stringify(prem));
    /* in un libro ancora automatico la foto scattata entra da sola */
    const { page: p2 } = await apriI(browser, { larghezza: 390, altezza: 844 });
    await libroAuto(p2, true);
    const del16b = file('del-16-b.jpg', conExif(await jpegDalBrowser(p2, { colore: '#a74' }), { quando: '2026:08:16 18:00:00' }));
    await p2.evaluate(async () => { await apriLibro(1); await apriLibroFoto(); });
    await p2.waitForTimeout(600);
    const [ch] = await Promise.all([p2.waitForEvent('filechooser', { timeout: 10000 }), tocca(p2.locator('#lbfBody .lbf-scatta'))]);
    await ch.setFiles([del16b]);
    await p2.waitForFunction(() => /foto nel libro/.test([...document.querySelectorAll('.toast')].map(t => t.textContent).join(' ')), null, { timeout: 30000 }).catch(() => {});
    const auto = await p2.evaluate(() => { const l = libroDi(app.trips.find(x => x.id === 1)); return { auto: l.auto, n: l.pagine.filter(p => (p.giorni || []).includes('2026-08-16')).reduce((s, p) => s + (p.foto || []).length, 0) }; });
    ok('5. in un libro ancora automatico la foto scattata entra da sola nel suo giorno', auto.auto && auto.n >= 2, JSON.stringify(auto));
    await p2.close();
    fs.rmSync(dir, { recursive: true, force: true });
    await page.close();
  });

  if (fare(6)) await prova('6. lingue, misure e accessibilita\'', async () => {
    const problemi = [], italiano = [], pagine = [];
    const ITALIANO = ['Questa pagina apre il giorno', 'Dal rullino', 'Scatta una foto', 'Aggiungi l\'apertura del giorno', 'La riga sotto il titolo', 'Una foto che non è nel viaggio'];
    /* nelle pagine: le parole che l'app scrive da se' (le note delle tappe
       sono di chi usa l'app, e restano com'erano) */
    const ITALIANO_PAGINE = ['giorno 14', 'giovedì', 'partenza', 'arrivo', 'convalidato', 'orario del giorno', 'biglietto del giorno', 'visto d\'ingresso', 'ingressi del giorno', 'col treno', 'da kyoto', 'in viaggio', 'classe amici', 'posti'];
    for (const lingua of ['it', 'en', 'es', 'fr', 'pt']) for (const larghezza of [320, 430, 1024]) {
      const { page } = await apriI(browser, { lingua, larghezza, altezza: larghezza > 640 ? 800 : 844 });
      await libroAuto(page, true);
      if (larghezza === 430 && lingua !== 'it') {
        /* le pagine dell'apertura e del giorno del 20 nei cinque stili */
        const testi = await page.evaluate(async ([stili, nara]) => {
          const t = app.trips.find(x => x.id === 1), l = libroDi(t), out = {};
          for (const st of stili) {
            l.pagine[0].stile = st;
            const ctx = await libroContesto(t, l);
            out[st] = l.pagine.filter(p => (p.giorni || [])[0] === nara).map(p => { const c = document.createElement('div'); c.innerHTML = libroHtml(p, Object.assign({}, ctx, { numero: libroNumeroDi(l, p) }), 'x'); return c.textContent; }).join(' ');
          }
          l.pagine[0].stile = 'mappa';
          return out;
        }, [STILI, NARA]);
        for (const [st, tx] of Object.entries(testi)) ITALIANO_PAGINE.filter(f => tx.toLowerCase().includes(f)).forEach(f => pagine.push(`${lingua} ${st}: «${f}»`));
      }
      for (const quale of ['apertura', 'giorno']) {
        await page.evaluate(async ([quale, nara]) => {
          document.querySelectorAll('.modal.active').forEach(m => closeSheet(m.id));
          const t = T(), l = libroDi(t);
          if (quale === 'giorno') { const i = l.pagine.findIndex(p => p.tipo === 'apertura' && p.giorni[0] === nara); if (i > 0) { l.pagine.splice(i, 1); libroCambiato(t, l); } }
          const p = l.pagine.find(x => x.tipo === quale && (x.giorni || [])[0] === nara && !x.seguito);
          await apriLibro(1); await apriLibroPagina(p.id); await new Promise(r => setTimeout(r, 500));
        }, [quale, NARA]);
        const largo = await page.evaluate(() => document.scrollingElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('#lbpBody *')].filter(e => !(e instanceof SVGElement) || e.tagName === 'svg').some(e => { const b = e.getBoundingClientRect(); return b.width && b.right > innerWidth + 1; }));
        if (largo) problemi.push(`${lingua} ${larghezza} ${quale}: qualcosa esce di lato`);
        const tagliati = await page.evaluate(() => [...document.querySelectorAll('#lbpBody .lbp-dirette .btn, #lbpBody .lbp-apertura')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent.trim()));
        tagliati.forEach(x => problemi.push(`${lingua} ${larghezza} ${quale}: «${x}» tagliato`));
        const mm = await misura(page, { axe: true, contrasto: true, tocchi: true });
        mm.axe.forEach(x => problemi.push(`${lingua} ${larghezza} ${quale}: axe ${x}`));
        (mm.testi || []).forEach(x => problemi.push(`${lingua} ${larghezza} ${quale}: contrasto «${x.testo}» ${x.r}`));
        (mm.piccoli || []).filter(x => /lbp|lbs|chip|dirette/.test(JSON.stringify(x))).forEach(x => problemi.push(`${lingua} ${larghezza} ${quale}: tasto piccolo ${JSON.stringify(x).slice(0, 80)}`));
        if (lingua !== 'it') {
          const testo = await page.evaluate(() => document.getElementById('lbpBody').innerText);
          ITALIANO.filter(f => testo.includes(f)).forEach(f => italiano.push(`${lingua} ${quale}: «${f}»`));
        }
        if (quale === 'giorno' && larghezza === 430) {
          /* la scelta di una foto, coi due tasti in cima */
          await tocca(page.locator('#lbpBody .lbp-foto').first()); await page.waitForTimeout(500);
          const ms = await misura(page, { axe: true, contrasto: true, tocchi: true });
          ms.axe.forEach(x => problemi.push(`${lingua} scegli: axe ${x}`));
          (ms.piccoli || []).filter(x => /lbc|dirette/.test(JSON.stringify(x))).forEach(x => problemi.push(`${lingua} scegli: tasto piccolo ${JSON.stringify(x).slice(0, 80)}`));
          if (lingua !== 'it') { const tx = await page.evaluate(() => document.getElementById('lbcBody').innerText); ITALIANO.filter(f => tx.includes(f)).forEach(f => italiano.push(`${lingua} scegli: «${f}»`)); }
        }
      }
      await page.close();
    }
    ok('6. i fogli dell\'apertura, della pagina e della scelta delle foto in cinque lingue, a 320 e 430 px e largo: niente di lato o tagliato, tasti da 44, axe e contrasti a posto', !problemi.length, problemi.slice(0, 5).join(' | '));
    ok('6. niente rimasto in italiano nei fogli', !italiano.length, italiano.slice(0, 6).join(' | '));
    ok('6. e nelle pagine dei cinque stili (le note delle tappe restano di chi le ha scritte)', !pagine.length, pagine.slice(0, 6).join(' | '));
  });

  /* ── 7. i colori dalla foto di copertina ─────────────────────────────── */
  if (fare(7)) await prova('7. i colori dalla foto di copertina', async () => {
    const { page, cop, chiavi } = await apriI(browser);
    await libroInterni(page, { stile: 'foto', chiavi, cop, premium: false });
    /* le foto dai colori noti, a rettangoli [colore, x, y, w, h] */
    const FOTO = {
      mare: [['#5B9BD5', 0, 0, 1, .5], ['#2E6DA4', 0, .5, 1, .2], ['#C0392B', .4, .55, .14, .1], ['#DCC9A0', 0, .7, 1, .3]],
      bosco: [['#3E7B3A', 0, 0, 1, .7], ['#D9782D', .1, .1, .25, .2], ['#6B4F2E', 0, .7, 1, .3]],
      grigia: [['#7F7F7F', 0, 0, 1, .5], ['#9A9A9A', 0, .5, 1, .5]]
    };
    const k = await page.evaluate(async FOTO => {
      const db = await idbP(), out = {};
      for (const [nome, rett] of Object.entries(FOTO)) {
        const c = document.createElement('canvas'); c.width = 1600; c.height = 1200; const g = c.getContext('2d');
        rett.forEach(([col, x, y, w, h]) => { g.fillStyle = col; g.fillRect(x * c.width, y * c.height, w * c.width, h * c.height); });
        const rec = { id: 'colori_' + nome, tripId: 1, date: '2026-08-20', data: c.toDataURL('image/jpeg', 0.9), ts: Date.now(), chi: null };
        await new Promise(ok => { const q = db.transaction('ph', 'readwrite').objectStore('ph').put(rec); q.onsuccess = ok; q.onerror = ok; });
        out[nome] = 'l:' + rec.id;
      }
      return out;
    }, FOTO);
    /* i conti dei colori, fatti qui (non quelli dell'app) */
    const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const Y = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
    const contrasto = (a, b) => { const x = Y(a), y = Y(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const lch = c => {
      const [r, g, b] = c.map(lin), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
      const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
      return { L: 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, C: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
    };
    const vicine = (a, b, gradi) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d) <= gradi; };
    /* il colore di un pezzo della pagina disegnata (la mediana, in mm) */
    const campiona = (png, [x0, y0, x1, y1]) => page.evaluate(async ([b64, q, PX]) => {
      const bm = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob());
      const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; const g = c.getContext('2d'); g.drawImage(bm, 0, 0);
      const s = bm.width / (200 * PX), d = g.getImageData(Math.round(q[0] * PX * s), Math.round(q[1] * PX * s), Math.max(1, Math.round((q[2] - q[0]) * PX * s)), Math.max(1, Math.round((q[3] - q[1]) * PX * s))).data, px = [];
      for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2]]);
      const med = j => px.map(p => p[j]).sort((a, b) => a - b)[px.length >> 1];
      return [med(0), med(1), med(2)];
    }, [png.toString('base64'), [x0, y0, x1, y1], PX]);
    const ORO = '#7A541E', INK = '#1E1A12';
    const attese = { mare: { freddo: lch(rgb('#5B9BD5')).h, caldo: lch(rgb('#C0392B')).h }, bosco: { freddo: lch(rgb('#3E7B3A')).h, caldo: lch(rgb('#D9782D')).h } };
    const colori = {}, problemi = [];
    for (const nome of Object.keys(FOTO)) {
      const a = await page.evaluate(async key => {
        const t = app.trips.find(x => x.id === 1), l = libroDi(t), p = l.pagine.find(x => x.tipo === 'copertina');
        p.stile = 'foto'; p.mia = key; p.foto = [key]; p.taglio = { fx: .5, fy: .5, z: 1 }; delete p.accenti;
        const fatto = await libroAccentiSeMancano(t, l, await libroContesto(t, l));
        return Object.assign({ fatto }, p.accenti);
      }, k[nome]);
      colori[nome] = a;
      if (!a.fatto || !a.freddo) { problemi.push(`${nome}: colori non calcolati ${JSON.stringify(a)}`); continue; }
      /* l'apertura del giorno (il cielo in cima) e la pagina di foto (la
         striscia): il fondo a sinistra dell'occhiello, all'altezza della
         cima delle sue lettere, e la cima del cielo */
      const ap = await fotoPagina(page, 'ap'), f1 = await fotoPagina(page, 'f1');
      const svgAp = await svgPagina(page, 'ap'), svgF1 = await svgPagina(page, 'f1');
      if (!new RegExp(ORO, 'i').test(svgAp) || !new RegExp(ORO, 'i').test(svgF1)) problemi.push(`${nome}: l'occhiello non e' piu' ${ORO}`);
      const sottoAp = await campiona(ap, [7, 17, 14, 18]), sottoF1 = await campiona(f1, [7, 13.4, 14, 14.4]), cima = await campiona(ap, [7, 0.4, 14, 1.4]);
      a.misure = { apertura: +contrasto(rgb(ORO), sottoAp).toFixed(2), foto: +contrasto(rgb(ORO), sottoF1).toFixed(2), cima: '#' + cima.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase() };
      if (a.misure.apertura < 4.5) problemi.push(`${nome}: occhiello sul cielo dell'apertura ${a.misure.apertura}:1`);
      if (a.misure.foto < 4.5) problemi.push(`${nome}: occhiello sulla striscia delle foto ${a.misure.foto}:1`);
      /* il cielo in cima e' il colore preso dalla foto */
      const d = lch(cima), f = lch(rgb(a.freddo));
      if (Math.hypot(d.L - f.L, d.C * Math.cos(d.h * Math.PI / 180) - f.C * Math.cos(f.h * Math.PI / 180), d.C * Math.sin(d.h * Math.PI / 180) - f.C * Math.sin(f.h * Math.PI / 180)) > 0.03) problemi.push(`${nome}: in cima al cielo ${a.misure.cima}, non ${a.freddo}`);
      /* gli adesivi: inchiostro sul colore, a 4,5:1, e disegnati con lui */
      [['freddoChiaro', svgAp + svgF1], ['caldoChiaro', svgAp + svgF1]].forEach(([q]) => { const x = contrasto(rgb(INK), rgb(a[q])); if (x < 4.5) problemi.push(`${nome}: inchiostro su ${q} ${x.toFixed(2)}:1`); });
      if (!new RegExp(a.caldoChiaro, 'i').test(svgAp + svgF1)) problemi.push(`${nome}: nessun adesivo col ${a.caldoChiaro}`);
      /* la stampa: saturazioni da quadricromia (quelle dell'anteprima, con
         un margine) */
      const tetti = { freddo: .08, freddoChiaro: .05, caldo: .155, caldoChiaro: .095 };
      Object.entries(tetti).forEach(([q, max]) => { const c = lch(rgb(a[q])).C; if (c > max) problemi.push(`${nome}: ${q} ${a[q]} troppo saturo per la stampa (${c.toFixed(3)})`); });
    }
    ok('7. l\'occhiello sul cielo e sulla striscia si legge a 4,5:1 (misurato sui pixel della pagina), il cielo e gli adesivi sono i colori calcolati, l\'inchiostro sugli adesivi a 4,5:1 e le saturazioni da stampa',
      !problemi.length, problemi.slice(0, 4).join(' | ') + ' · ' + JSON.stringify(Object.fromEntries(Object.entries(colori).map(([n, a]) => [n, a.misure]))));
    const tinte = n => colori[n] && colori[n].freddo ? { freddo: lch(rgb(colori[n].freddo)).h, caldo: lch(rgb(colori[n].caldo)).h, dalla: colori[n].dallaFoto } : {};
    const mare = tinte('mare'), bosco = tinte('bosco'), grigia = tinte('grigia');
    ok('7. dal mare il cielo azzurro e il rosso della barca, dal bosco il verde e l\'arancio delle foglie',
      vicine(mare.freddo, attese.mare.freddo, 15) && vicine(mare.caldo, attese.mare.caldo, 15) && vicine(bosco.freddo, attese.bosco.freddo, 15) && vicine(bosco.caldo, attese.bosco.caldo, 15) && mare.dalla.freddo && mare.dalla.caldo && bosco.dalla.freddo && bosco.dalla.caldo,
      JSON.stringify({ mare, bosco, attese }));
    ok('7. una foto senza colori tiene le tinte dell\'anteprima (il cielo e il rosso), adattate', grigia.dalla && !grigia.dalla.freddo && !grigia.dalla.caldo && vicine(grigia.freddo, lch(rgb('#7FA6CE')).h, 4) && vicine(grigia.caldo, lch(rgb('#C9553B')).h, 4), JSON.stringify(grigia));
    /* il PDF fatto subito, prima di ogni ridisegno: i colori ci sono gia' */
    const pdfCol = await page.evaluate(async key => {
      const t = app.trips.find(x => x.id === 1), l = libroDi(t), p = l.pagine.find(x => x.tipo === 'copertina');
      p.mia = key; p.foto = [key]; delete p.accenti;
      const b = await libroCreaPdf(t, l, { parita: '' });
      const buf = new Uint8Array(await b.arrayBuffer()); let s = '';
      for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode.apply(null, buf.subarray(i, i + 8192));
      const c = p.accenti && p.accenti.caldoChiaro, n = c ? parseInt(c.slice(1), 16) : 0;
      return { b64: btoa(s), caldoChiaro: c || null, op: c ? [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => pdfNum(v / 255)).join(' ') + ' rg' : null };
    }, k.mare);
    const L = leggiPdf(Buffer.from(pdfCol.b64, 'base64'));
    ok('7. il PDF fatto subito ha gia\' i colori della foto (l\'adesivo col suo colore)', !!pdfCol.op && L.pagine.some(pg => pg.ops.includes(pdfCol.op)), JSON.stringify({ caldoChiaro: pdfCol.caldoChiaro, op: pdfCol.op }));
    /* un libro automatico: i colori all'apertura, e resta automatico */
    const auto = await page.evaluate(async key => {
      const t = app.trips.find(x => x.id === 1);
      const l = await libroPrepara(t, { rifai: true }), p = l.pagine.find(x => x.tipo === 'copertina');
      p.stile = 'foto'; p.mia = key; p.foto = [key]; delete p.accenti; save();
      await apriLibro(t.id);
      const cop = () => (libroDi(t).pagine || []).find(x => x.tipo === 'copertina') || {};
      for (let i = 0; i < 50 && !cop().accenti; i++) await new Promise(r => setTimeout(r, 100));
      const salvato = JSON.parse(localStorage.getItem('geppgo2') || '{}'), sc = ((((salvato.libri || {})[t.id] || {}).pagine) || []).find(x => x.tipo === 'copertina') || {};
      return { auto: libroDi(t).auto, accenti: !!cop().accenti, mia: cop().mia === key, salvati: !!sc.accenti };
    }, k.bosco);
    ok('7. un libro automatico con La tua foto prende i colori all\'apertura, li tiene nel telefono e resta automatico', auto.auto === true && auto.accenti && auto.mia && auto.salvati, JSON.stringify(auto));
    /* scegliendo un'altra foto di copertina, dal libro: i colori cambiano */
    await page.evaluate(async () => { await apriLibroPagina(libroDi(T()).pagine[0].id); await new Promise(r => setTimeout(r, 400)); });
    await page.evaluate(() => apriLibroScegli('cop')); await page.waitForTimeout(500);
    const n = await page.evaluate(key => libroScelte.indexOf(key), k.mare);
    await tocca(page.locator('#lbcBody .lbc-foto').nth(n));
    let dopo = null;
    for (let i = 0; i < 30; i++) { await page.waitForTimeout(150); dopo = await page.evaluate(() => { const p = libroDi(T()).pagine[0]; return { mia: p.mia, freddo: p.accenti && p.accenti.freddo }; }); if (dopo.mia === k.mare && dopo.freddo) break; }
    ok('7. scegliendo un\'altra foto di copertina i colori cambiano con lei', dopo.mia === k.mare && !!dopo.freddo && vicine(lch(rgb(dopo.freddo)).h, attese.mare.freddo, 15), JSON.stringify(dopo));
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
