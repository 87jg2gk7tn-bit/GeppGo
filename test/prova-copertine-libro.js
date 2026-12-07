/* LE COPERTINE DEL FOTOLIBRO, LE SCRITTE CHE SI CAMBIANO E LE LICENZE DELLE
   FOTO (dicembre 2026).

   1. le quattro copertine delle anteprime (Biglietto, Passaporto, Mappa
      d'oro, Manifesto) disegnate dall'app col viaggio dell'anteprima
      (viaggio-copertine.js) accanto alle anteprime, a quadretti di un mm
      (il disegno delle lettere e la grana non contano); della Mappa d'oro
      le parti che l'anteprima non aveva sistemato a mano (le foto sulle
      citta' le dispone l'app);
   2. il PDF accanto allo schermo, nei tre formati e per i cinque stili
      (lo disegna Poppler, pdftoppm): le scatole (3 mm di abbondanza e il
      taglio), i caratteri dentro, nessun tratto sotto il mezzo punto;
   3. «La tua foto»: la scelta, l'inquadratura (cursori e dito), le scritte
      in alto o in basso, la sfumatura che le fa leggere su una foto bianca
      e su una nera, l'avviso dei 300 dpi sui pixel veri;
   4. Gratis e Premium: col piano gratuito le copertine del Premium hanno
      l'etichetta, chiedono il Premium e si disegnano come Mappa d'oro; col
      Premium si disegnano;
   5. le sagome: la regola della scelta nei suoi casi, «Cambia la sagoma»,
      nessuna sagoma, i colori, il file che arriva solo quando serve;
   6. le scritte: ognuna si cambia e si ripristina, anche dal foglio;
      quelle di chi fa il libro non si traducono; il viaggio non cambia;
   7. le licenze delle foto di Wikimedia: NC, ND, senza licenza e non
      libere mai mostrate (e mai scaricate); le buone coi crediti e
      «modificata», in Oggi, nella scheda di un posto e nel libro;
   8. cinque lingue, 320 e 430 px e largo: niente esce di lato, tasti da 44,
      axe senza violazioni gravi, niente rimasto in italiano.

   `node test/prova-copertine-libro.js 3 5` fa solo le prove 3 e 5. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const { execFileSync } = require('child_process');
const { apriBrowser, RADICE } = require('./browser');
const { apriPagina, VIAGGIO } = require('./schermate');
const { instrada, leggiPdf } = require('./fotolibro-aiuti');
const { wikimediaFinto, miniatura } = require('./wikimedia-finto');
const { misura } = require('./prova-accessibilita');
const { GIAPPONE, seminaGiappone, libroGiappone, svgCopertina } = require('./viaggio-copertine');

const r = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const errori = [];
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (nome, fn) => { try { await fn(); } catch (e) { ok(nome, false, 'si è fermata: ' + e.message.split('\n')[0]); } };
/* un tocco che, se non riesce, dice dove */
const tocca = async loc => { try { await loc.click({ timeout: 10000 }); } catch (e) { throw new Error(`non si tocca ${loc}: ${e.message.split("\n")[0]}`); } };
const PX = 3;
const FORMATI = { quadrato: [200, 200], verticale: [210, 297], orizzontale: [280, 210] };
const ANTE = { biglietto: 'biglietto', passaporto: 'passaporto', mappa: 'mappa', manifesto: 'manifesto-giappone' };
const STILI = ['mappa', 'foto', 'biglietto', 'passaporto', 'manifesto'];

async function apriG(browser, opz = {}) {
  const page = await apriPagina(browser, Object.assign({ viaggi: [GIAPPONE], errori, larghezza: 900, altezza: 900 }, opz));
  await instrada(page, {});
  const chiavi = await seminaGiappone(page);
  return { page, chiavi };
}
/* la copertina a schermo, a 3 punti per mm */
async function fotoCopertina(page, formato) {
  const [W, H] = FORMATI[formato];
  const svg = await svgCopertina(page);
  await page.evaluate(async ([svg, w, h]) => {
    let c = document.getElementById('provaCop'); if (!c) { c = document.createElement('div'); c.id = 'provaCop'; document.body.appendChild(c); }
    c.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:99999;background:#fff`;
    c.innerHTML = svg; c.querySelector('svg').style.cssText = 'display:block;width:100%;height:100%';
    const t = app.trips.find(x => x.id === 1), ctx = await libroContesto(t, libroDi(t));
    await libroRiempi(c, ctx, true);
    await Promise.all([...libroMeglioInCorso]);
    await Promise.all([...c.querySelectorAll('image')].map(im => new Promise(ok => { const u = im.getAttribute('href'); if (!u) return ok(); const i = new Image(); i.onload = i.onerror = ok; i.src = u; })));
    await Promise.all([...document.fonts].filter(f => /^Libro /.test(f.family)).map(f => f.load().catch(() => {})));
    await document.fonts.ready;
  }, [svg, W * PX, H * PX]);
  await page.waitForTimeout(300);
  const png = await page.screenshot({ clip: { x: 0, y: 0, width: W * PX, height: H * PX } });
  await page.evaluate(() => { const c = document.getElementById('provaCop'); if (c) c.remove(); });
  return png;
}
async function fotoAnteprima(browser, id) {
  const p = await browser.newPage({ viewport: { width: 900, height: 900 } });
  await p.goto(pathToFileURL(path.join(RADICE, 'anteprime', 'copertine.html')).href);
  await p.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load().catch(() => {}))); await document.fonts.ready; });
  await p.waitForTimeout(400);
  await p.evaluate(([id, w]) => { const f = document.querySelector('#' + id + ' figure'); f.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${w}px;z-index:9999;box-shadow:none`; }, [id, 200 * PX]);
  await p.waitForTimeout(200);
  const png = await p.screenshot({ clip: { x: 0, y: 0, width: 200 * PX, height: 200 * PX } });
  await p.close();
  return png;
}
/* Le scritte di una copertina dell'anteprima */
async function testoAnteprima(browser, id) {
  const p = await browser.newPage();
  await p.goto(pathToFileURL(path.join(RADICE, 'anteprime', 'copertine.html')).href);
  const t = await p.evaluate(id => document.querySelector('#' + id + ' figure svg').textContent, id);
  await p.close();
  return t;
}
/* Due immagini a quadretti di blocco × blocco punti (2 mm): la quota di
   quadretti che differiscono piu' di soglia (su 255) in un colore, e dove
   stanno (in mm), per capire cosa non va. Quadretti di 2 mm perche' il
   disegno delle lettere cambia da macchina a macchina (su GitHub il bordo
   delle lettere piccole e' un po' diverso, e a quadretti di 1 mm il
   Passaporto arrivava al 2%): una scritta spostata, un colore sbagliato o un
   pezzo che manca restano ben sopra. zone: dove guardare (in punti),
   taglia: i punti da togliere in cima e a sinistra alla seconda
   (l'abbondanza del PDF). */
let tela = null;
async function confronta(browser, a, b, { taglia = 0, zone = null, blocco = 2 * PX, soglia = 40 } = {}) {
  if (!tela) tela = await browser.newPage();
  return tela.evaluate(async ([a, b, taglia, zone, blocco, soglia, pxmm]) => {
    const img = s => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + s; });
    const A = await img(a), B = await img(b), w = A.width, h = A.height;
    const dati = (I, dx) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(I, dx, dx, w, h, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
    const da = dati(A, 0), db = dati(B, taglia);
    const dentro = (x, y) => !zone || zone.some(([x0, y0, x1, y1]) => x >= x0 && x < x1 && y >= y0 && y < y1);
    let n = 0, diversi = 0, box = null;
    for (let y = 0; y + blocco <= h; y += blocco) for (let x = 0; x + blocco <= w; x += blocco) {
      if (!dentro(x, y)) continue;
      let d = 0;
      for (let c = 0; c < 3; c++) { let sa = 0, sb = 0; for (let j = 0; j < blocco; j++) for (let i = 0; i < blocco; i++) { const o = ((y + j) * w + x + i) * 4 + c; sa += da[o]; sb += db[o]; } d = Math.max(d, Math.abs(sa - sb) / (blocco * blocco)); }
      n++; if (d > soglia) { diversi++; box = box ? [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x + blocco), Math.max(box[3], y + blocco)] : [x, y, x + blocco, y + blocco]; }
    }
    return { quota: diversi / Math.max(1, n), n, dove: box ? box.map(v => Math.round(v / pxmm)).join(',') + ' mm' : '' };
  }, [a.toString('base64'), b.toString('base64'), taglia, zone, blocco, soglia, PX]);
}
async function pdfCopertina(page) {
  const b64 = await page.evaluate(async () => {
    const t = app.trips.find(x => x.id === 1), l = libroDi(t);
    const solo = Object.assign({}, l, { pagine: l.pagine.filter(p => p.tipo === 'copertina') });
    const b = await libroCreaPdf(t, solo, { parita: '' });
    const buf = new Uint8Array(await b.arrayBuffer()); let s = '';
    for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode.apply(null, buf.subarray(i, i + 8192));
    return btoa(s);
  });
  return Buffer.from(b64, 'base64');
}
function rasterizza(pdf) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'copertina-'));
  try {
    fs.writeFileSync(path.join(dir, 'c.pdf'), pdf);
    execFileSync('pdftoppm', ['-r', String(PX * 25.4), '-png', '-singlefile', path.join(dir, 'c.pdf'), path.join(dir, 'c')]);
    return fs.readFileSync(path.join(dir, 'c.png'));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const haPoppler = (() => { try { execFileSync('pdftoppm', ['-v'], { stdio: 'ignore' }); return true; } catch (e) { return false; } })();

(async () => {
  const browser = await apriBrowser();

  if (fare(1)) await prova('1. le copertine accanto alle anteprime', async () => {
    const { page, chiavi } = await apriG(browser);
    for (const stile of ['biglietto', 'passaporto', 'manifesto', 'mappa']) {
      await libroGiappone(page, { stile, chiavi });
      const app = await fotoCopertina(page, 'quadrato'), ante = await fotoAnteprima(browser, ANTE[stile]);
      /* le scritte, lettera per lettera (senza spazi e maiuscole: il testo sul
         cerchio l'app lo scrive lettera per lettera): nessuna in piu' o in meno */
      const norm = x => x.toLowerCase().replace(/\s+/g, '');
      const scrApp = norm(await page.evaluate(svg => { const d = document.createElement('div'); d.innerHTML = svg; return d.textContent; }, await svgCopertina(page)));
      const scrAnte = norm(await testoAnteprima(browser, ANTE[stile]));
      ok(`1. ${stile}: le stesse scritte dell'anteprima`, scrApp === scrAnte, scrApp === scrAnte ? '' : `app «${scrApp.slice(0, 80)}» · anteprima «${scrAnte.slice(0, 80)}»`);
      if (stile !== 'mappa') {
        const c = await confronta(browser, app, ante);
        ok(`1. ${stile}: uguale all'anteprima (quadretti diversi ${(c.quota * 100).toFixed(2)}%)`, c.quota <= 0.015, c.dove);
      } else {
        /* il titolo, la frase e le date in alto a sinistra, le persone in
           basso, la rosa dei venti: dove li mette l'anteprima */
        const zone = [[0, 0, 160 * PX, 64 * PX], [0, 186 * PX, 120 * PX, 200 * PX], [172 * PX, 172 * PX, 200 * PX, 200 * PX]];
        const c = await confronta(browser, app, ante, { zone });
        const tutta = await confronta(browser, app, ante);
        ok(`1. Mappa d'oro: titolo, frase, date, persone e rosa come nell'anteprima (${(c.quota * 100).toFixed(2)}%), e il resto vicino (${(tutta.quota * 100).toFixed(1)}%)`, c.quota <= 0.03 && tutta.quota <= 0.15, c.dove);
      }
    }
    await page.close();
  });

  if (fare(2)) await prova('2. il PDF come lo schermo', async () => {
    if (!haPoppler) { ok('2. manca pdftoppm (poppler-utils): il PDF non si puo\' guardare', false); return; }
    const { page, chiavi } = await apriG(browser);
    const fuori = [], scatole = [], sottili = [];
    let piu = 0;
    for (const formato of Object.keys(FORMATI)) for (const stile of STILI) {
      await libroGiappone(page, { stile, formato, chiavi });
      const schermo = await fotoCopertina(page, formato), pdf = await pdfCopertina(page);
      const c = await confronta(browser, schermo, rasterizza(pdf), { taglia: 3 * PX });
      if (c.quota > 0.02) fuori.push(`${stile} ${formato} ${(c.quota * 100).toFixed(2)}% (${c.dove})`);
      piu = Math.max(piu, c.quota);
      const L = leggiPdf(pdf), p0 = L.pagine[0], [W, H] = FORMATI[formato], pt = v => Math.round(v * 72 / 25.4);
      const m = p0.media.map(Math.round), t = p0.trim.map(Math.round);
      if (m[2] !== pt(W + 6) || m[3] !== pt(H + 6) || t[0] !== pt(3) || t[2] !== pt(W + 3) || !L.caratteri.length || L.caratteri.some(x => !x.incorporato && x.incorporato !== undefined)) scatole.push(`${stile} ${formato} ${JSON.stringify({ m, t, car: L.caratteri.length })}`);
      const min = await page.evaluate(async () => {
        const t = app.trips.find(x => x.id === 1), l = libroDi(t), ctx = await libroContesto(t, l), p = l.pagine.find(x => x.tipo === 'copertina');
        const d = libroDisegno(p, Object.assign({}, ctx, { numero: 0, firma: false }));
        let min = Infinity;
        const giro = (els, k) => els.forEach(e => {
          if (e.k === 'gruppo') return giro(e.figli, e.m ? k * Math.sqrt(Math.abs(e.m[0] * e.m[3] - e.m[1] * e.m[2])) : k);
          if (e.k === 'tracciato' && e.tratto) min = Math.min(min, e.tratto.w * k);
          if (e.k === 'linea') min = Math.min(min, e.s * k);
          if (e.k === 'cerchio' && e.tratto) min = Math.min(min, e.tratto * k);
        });
        giro(d.els, 1);
        return min;
      });
      if (!(min >= 0.5 * 25.4 / 72 - 1e-6)) sottili.push(`${stile} ${formato} ${min.toFixed(3)} mm`);
    }
    ok(`2. il PDF disegnato da Poppler e' la copertina a schermo, nei tre formati e nei cinque stili (al massimo ${(piu * 100).toFixed(2)}% di quadretti diversi)`, !fuori.length, fuori.join(' · '));
    ok('2. ogni PDF ha 3 mm di abbondanza, il taglio segnato e i caratteri dentro', !scatole.length, scatole.slice(0, 3).join(' · '));
    ok('2. nessun tratto sotto il mezzo punto (0,18 mm)', !sottili.length, sottili.join(' · '));
    await page.close();
  });

  if (fare(3)) await prova('3. La tua foto', async () => {
    const { page, chiavi } = await apriG(browser, { larghezza: 390, altezza: 844 });
    const k = await page.evaluate(async () => {
      const db = await idbP(), out = {};
      for (const [nome, col, w, h] of [['bianca', '#ffffff', 3000, 3000], ['nera', '#000000', 3000, 3000], ['piccola', '#8899aa', 800, 600]]) {
        const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, w, h);
        const rec = { id: 'cop_' + nome, tripId: 1, date: '2026-08-07', data: c.toDataURL('image/jpeg', 0.85), ts: Date.now(), chi: null };
        await new Promise(ok => { const q = db.transaction('ph', 'readwrite').objectStore('ph').put(rec); q.onsuccess = ok; q.onerror = ok; });
        out[nome] = 'l:' + rec.id;
      }
      return out;
    });
    await libroGiappone(page, { stile: 'foto', chiavi, extra: { mia: chiavi.Tokyo, foto: [chiavi.Tokyo] } });
    await page.evaluate(async () => { await apriLibro(1); await apriLibroPagina(libroDi(T()).pagine[0].id); await new Promise(r => setTimeout(r, 400)); });
    /* la foto dal libro, toccandola */
    await page.evaluate(() => apriLibroScegli('cop')); await page.waitForTimeout(500);
    const n = await page.evaluate(k => libroScelte.indexOf(k), k.bianca);
    await tocca(page.locator('#lbcBody .lbc-foto').nth(n)); await page.waitForTimeout(800);
    const scelta = await page.evaluate(() => { const p = libroDi(T()).pagine[0]; return { mia: p.mia, stile: p.stile, ante: (document.querySelector('#lbpAnte image') || {}).getAttribute && document.querySelector('#lbpAnte image').getAttribute('data-ref') }; });
    ok('3. la foto si sceglie dal libro e va in copertina', scelta.mia === k.bianca && scelta.stile === 'foto' && scelta.ante === k.bianca, JSON.stringify(scelta));
    /* l'inquadratura: il cursore e il dito */
    await page.locator('#lbpZoom').evaluate(e => { e.value = 200; e.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(600);
    const z = await page.evaluate(() => libroDi(T()).pagine[0].taglio.z);
    await page.locator('#lbpAnte').scrollIntoViewIfNeeded();
    const b = await page.locator('#lbpAnte').boundingBox(), fx0 = await page.evaluate(() => libroDi(T()).pagine[0].taglio.fx);
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2 + 60, b.y + b.height / 2, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(600);
    const fx1 = await page.evaluate(() => libroDi(T()).pagine[0].taglio.fx);
    ok('3. «Ingrandisci» ingrandisce e col dito la foto si sposta', z === 2 && fx1 < fx0, JSON.stringify({ z, fx0, fx1 }));
    await tocca(page.locator('#lbpBody .seg-btn', { hasText: 'In alto' })); await page.waitForTimeout(500);
    const alto = await page.evaluate(async () => { const t = T(), l = libroDi(t), p = l.pagine[0], d = libroDisegno(p, await libroContesto(t, l)); const sf = d.els.find(e => e.k === 'sfuma'); return { posto: p.posto, y: sf && sf.y }; });
    ok('3. «In alto» porta le scritte e la sfumatura in cima', alto.posto === 'alto' && alto.y < 0, JSON.stringify(alto));
    /* la sfumatura: su una foto bianca abbastanza scura da leggere l'oro
       chiaro a 4,5:1, su una nera leggera */
    const velo = async key => page.evaluate(async key => { const p = libroDi(T()).pagine[0]; p.mia = key; p.foto = [key]; p.taglio = { fx: .5, fy: .5, z: 1 }; delete p.velo; await libroVeloCalcola(p); return p.velo; }, key);
    const vb = await velo(k.bianca), vn = await velo(k.nera);
    const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }, lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const sotto = (1 - vb) * 1 + vb * lum(0x1E, 0x1A, 0x12), contrasto = (lum(0xF0, 0xD9, 0xA0) + 0.05) / (sotto + 0.05);
    ok(`3. la sfumatura fa leggere le scritte: su una foto bianca velo ${vb} (contrasto ${contrasto.toFixed(2)}:1), su una nera ${vn}`, contrasto >= 4.5 && vn <= 0.4, '');
    /* l'avviso dei 300 dpi, sui pixel veri del file */
    const dpi = async (key, zz) => page.evaluate(async ([key, zz]) => { const p = libroDi(T()).pagine[0]; p.mia = key; p.foto = [key]; p.taglio = { fx: .5, fy: .5, z: zz }; libroAperto.ctx = await libroContesto(T(), libroDi(T())); await libroDisegnaPagina(); return document.getElementById('lbpDpi').textContent; }, [key, zz]);
    const piccola = await dpi(k.piccola, 1), grande = await dpi(k.bianca, 1), troppo = await dpi(k.bianca, 3);
    ok('3. l\'avviso dei 300 dpi: per la foto piccola e per quella ingrandita troppo, non per quella che basta', /300/.test(piccola) && !grande && /300/.test(troppo), JSON.stringify({ piccola: piccola.slice(0, 60), grande, troppo: troppo.slice(0, 60) }));
    await page.close();
  });

  if (fare(4)) await prova('4. Gratis e Premium', async () => {
    const { page, chiavi } = await apriG(browser, { larghezza: 390, altezza: 844 });
    await libroGiappone(page, { stile: 'biglietto', chiavi, premium: false });
    const g = await page.evaluate(async () => {
      app.premium = false;
      const t = T(), l = libroDi(t), p = l.pagine[0], ctx = await libroContesto(t, l);
      await apriLibro(1); await apriLibroPagina(p.id); await new Promise(r => setTimeout(r, 400));
      const chip = [...document.querySelectorAll('#lbpBody .lbp-modello')].map(b => ({ t: b.textContent, prem: !!b.querySelector('.lbp-prem') }));
      return { vero: libroStileVero(p, ctx), biglietto: libroHtml(p, ctx, 'c').includes('M17 66 H133.4'), chip, nota: document.getElementById('lbpBody').textContent.includes('Col piano gratuito questa copertina') };
    });
    const gratis = g.chip.filter(c => !c.prem).map(c => c.t), premium = g.chip.filter(c => c.prem).length;
    ok('4. col piano gratuito Mappa d\'oro e La tua foto, gli altri tre con l\'etichetta Premium', premium === 3 && gratis.some(x => /Mappa d'oro/.test(x)) && gratis.some(x => /La tua foto/.test(x)), JSON.stringify(g.chip));
    ok('4. col piano gratuito un Biglietto scelto in prova si disegna (e si stampa) come Mappa d\'oro, e lo si dice', g.vero === 'mappa' && !g.biglietto && g.nota, JSON.stringify({ vero: g.vero, b: g.biglietto, nota: g.nota }));
    await tocca(page.locator('#lbpBody .lbp-modello', { hasText: 'Passaporto' })); await page.waitForTimeout(400);
    const conf = await page.evaluate(() => ({ aperto: document.getElementById('mConfirm').classList.contains('active'), titolo: document.getElementById('cfTitle').textContent, stile: libroDi(T()).pagine[0].stile }));
    ok('4. toccando una copertina del Premium col piano gratuito si apre il Premium, e la copertina non cambia', conf.aperto && /Premium/.test(conf.titolo) && conf.stile === 'biglietto', JSON.stringify(conf));
    const p2 = await page.evaluate(async () => {
      closeSheet('mConfirm'); app.premium = true; const out = {};
      for (const [st, segno] of [['biglietto', 'M17 66 H133.4'], ['passaporto', 'M-21 -15 H21'], ['manifesto', 'fill="#B9442C"']]) {
        const t = T(), l = libroDi(t), p = l.pagine[0]; p.stile = st; const ctx = await libroContesto(t, l);
        out[st] = libroStileVero(p, ctx) === st && libroHtml(p, ctx, 'c').includes(segno);
      }
      return out;
    });
    ok('4. col Premium Biglietto, Passaporto e Manifesto si disegnano', p2.biglietto && p2.passaporto && p2.manifesto, JSON.stringify(p2));
    await page.close();
  });

  if (fare(5)) await prova('5. le sagome', async () => {
    const { page, chiavi } = await apriG(browser, { larghezza: 390, altezza: 844 });
    const prima = await page.evaluate(async () => { await caricaSagome(); await apriLibro(1); await libroPrepara(T(), { rifai: true }); return libroSagomeM === null; });
    const casi = await page.evaluate(async () => {
      await caricaSagomeManifesto();
      const viaggio = tappe => { const days = []; let n = 1; tappe.forEach(([c, g, lat, lng]) => { for (let i = 0; i < g; i++) { days.push({ id: 'x' + n, date: '2026-05-' + String(n).padStart(2, '0'), city: c, activities: [{ id: 900 + n, name: c, lat, lng, type: 'outdoor' }] }); n++; } }); return { id: 99, name: '', days, participants: [] }; };
      const s = (tt, titolo) => { const x = libroSagomaAuto(viaggio(tt), titolo); return x ? x.id : null; };
      const gtr = [['Atene', 1, 37.98, 23.73], ['Santorini', 4, 36.39, 25.46], ['Istanbul', 2, 41.01, 28.98]];
      return {
        nelNome: s([['Parigi', 3, 48.857, 2.352]], 'Parigi in primavera'),
        nelNomeEn: s([['Paris', 2, 48.857, 2.352]], 'Paris!'),
        paese: (libroSagomaAuto(T(), 'Giappone') || {}).id || null,
        unTerzo: s([['Roma', 4, 41.9, 12.49], ['Firenze', 2, 43.77, 11.25], ['Napoli', 1, 40.85, 14.27]], 'Italia'),
        sparsa: s([['Milano', 2, 45.46, 9.19], ['Torino', 2, 45.07, 7.69], ['Bologna', 2, 44.49, 11.34], ['Roma', 1, 41.9, 12.49]], 'Italia'),
        provenza: s([['Avignone', 3, 43.95, 4.81], ['Marsiglia', 2, 43.3, 5.37]], 'Provenza'),
        piuPaesi: s(gtr, 'Estate 2026'),
        citaPaese: s(gtr, 'Grecia e Turchia'),
        citaCitta: s(gtr, 'Da Santorini a Istanbul')
      };
    });
    const atteso = { nelNome: 'parigi', nelNomeEn: 'parigi', paese: 'giappone', unTerzo: 'roma', sparsa: null, provenza: null, piuPaesi: 'grecia', citaPaese: null, citaCitta: null };
    const sbagliati = Object.keys(atteso).filter(k => casi[k] !== atteso[k]);
    ok('5. la sagoma scelta dall\'app: la citta\' nel nome, la citta\' con un terzo delle notti, il paese, piu\' paesi, altrimenti nessuna', !sbagliati.length, sbagliati.map(k => `${k}: ${casi[k]} invece di ${atteso[k]}`).join(' · '));
    ok('5. il file delle sagome arriva solo quando un libro ha il Manifesto', prima === true);
    /* «Cambia la sagoma», nessuna, i colori: dal foglio */
    await libroGiappone(page, { stile: 'manifesto', chiavi });
    await page.evaluate(async () => { await apriLibroPagina(libroDi(T()).pagine[0].id); await new Promise(r => setTimeout(r, 300)); });
    await tocca(page.locator('#lbpBody button', { hasText: 'Cambia la sagoma' })); await page.waitForTimeout(500);
    await tocca(page.locator('#lbsBody .lbs-voce', { hasText: 'Praga' })); await page.waitForTimeout(500);
    const praga = await page.evaluate(async () => { const t = T(), l = libroDi(t), p = l.pagine[0], sg = libroSagomeM.sagome.find(x => x.id === 'praga'); return { scelta: p.sagoma, disegnata: libroHtml(p, await libroContesto(t, l), 'c').includes(sg.forme[2].d.slice(0, 30)) }; });
    await tocca(page.locator('#lbpBody button', { hasText: 'Cambia la sagoma' })); await page.waitForTimeout(500);
    await tocca(page.locator('#lbsBody .lbs-voce', { hasText: 'Nessuna sagoma' }).last()); await page.waitForTimeout(500);
    const nessuna = await page.evaluate(async () => { const t = T(), l = libroDi(t), p = l.pagine[0], svg = libroHtml(p, await libroContesto(t, l), 'c'); return { scelta: p.sagoma, rotta: (svg.match(/a3\.4 3\.4/g) || []).length }; });
    await tocca(page.locator('#lbpBody .lbp-coppia', { hasText: 'Blu e terracotta' })); await page.waitForTimeout(400);
    const colori = await page.evaluate(async () => { const t = T(), l = libroDi(t), p = l.pagine[0]; return { coppia: p.coppia, nome: libroHtml(p, await libroContesto(t, l), 'c').includes('fill="#1F3E66"') }; });
    ok('5. «Cambia la sagoma» ne mette un\'altra, «Nessuna sagoma» il percorso grande, «I colori» la coppia scelta', praga.scelta === 'praga' && praga.disegnata && nessuna.scelta === 'nessuna' && nessuna.rotta >= 6 && colori.coppia === 'senna' && colori.nome, JSON.stringify({ praga, nessuna, colori }));
    await page.close();
  });

  if (fare(6)) await prova('6. le scritte', async () => {
    const meteo = Object.assign({}, GIAPPONE, { weather: { '2026-08-14': { code: 61 } } });
    const { page, chiavi } = await apriG(browser, { viaggi: [meteo], larghezza: 390, altezza: 844 });
    await libroGiappone(page, { stile: 'biglietto', chiavi });
    /* il viaggio, senza _photoTry: quante volte l'app ha cercato la foto di
       una tappa (lo fa Oggi, da sola, mentre si lavora al libro) */
    const viaggio = () => page.evaluate(() => JSON.stringify(T(), (k, v) => k === '_photoTry' ? undefined : v));
    const prima = await viaggio();
    const giro = await page.evaluate(async stili => {
      const t = T(), l = libroDi(t), out = [];
      const testo = async p => { const c = document.createElement('div'); c.innerHTML = libroHtml(p, await libroContesto(t, l), 'c'); return c.textContent.toLowerCase().replace(/\s+/g, ''); };
      const pagine = stili.map(st => ['copertina', st]).concat(l.pagine.filter(p => p.tipo !== 'copertina').slice(0, 99).map(p => [p.tipo, null]));
      for (const [tipo, st] of pagine) {
        const p = tipo === 'copertina' ? l.pagine[0] : l.pagine.find(x => x.tipo === tipo);
        if (st) p.stile = st;
        const tenuti = Object.assign({}, p.testi || {}); p.testi = {};
        const ctx = await libroContesto(t, l), cx = Object.assign({}, ctx, { scritte: [] }); libroDisegno(p, cx);
        for (const [i, s] of cx.scritte.entries()) {
          /* corto: un campo stretto (il numero dei giorni del Biglietto) stringe le
             lettere fino a un minimo, poi mette i puntini */
          const segno = 'q' + i + 'z';
          p.testi = { [s.chiave]: segno };
          const c = (await testo(p)).includes(segno);
          p.testi = {};
          const d = !(await testo(p)).includes(segno);
          out.push({ pagina: tipo + (st ? ':' + st : ''), chiave: s.chiave, c, d });
        }
        p.testi = tenuti;
      }
      return out;
    }, STILI);
    const male = giro.filter(x => !x.c || !x.d);
    const quante = new Set(giro.map(x => x.pagina)).size;
    ok(`6. ogni scritta si cambia e torna com'era (${giro.length} scritte in ${quante} pagine)`, giro.length > 60 && !male.length, male.slice(0, 5).map(x => `${x.pagina} ${x.chiave}`).join(' · '));
    /* Dagli interni nello stile della copertina (dicembre 2026) il giorno si
       apre con la sua pagina d'apertura: l'orario con le tappe e le ore (nel
       Biglietto), e l'umore dal tempo che ha fatto nella riga sotto il
       titolo, se quel giorno non si viaggia (nella Mappa d'oro: arrivando da
       un'altra citta' la riga dice da dove). Il 14 e' a Kyoto, come il 13. */
    const giorno = await page.evaluate(async () => {
      const t = T(), l = libroDi(t), c = l.pagine[0], st = c.stile;
      const testo = async (d, giorni) => { const p = l.pagine.find(x => x.tipo === 'apertura' && (x.giorni || [])[0] === d); if (!p) return null; const g0 = p.giorni; if (giorni) p.giorni = giorni; const e = document.createElement('div'); e.innerHTML = libroHtml(p, await libroContesto(t, l), 'c'); p.giorni = g0; return e.textContent; };
      const orario = await testo('2026-08-13');
      c.stile = 'mappa'; const umore = await testo('2026-08-14', ['2026-08-14']), viaggio = await testo('2026-08-13'); c.stile = st;
      return { orario, umore, viaggio };
    });
    ok('6. l\'apertura del giorno ha l\'orario con le tappe e le ore, e l\'umore dal tempo che ha fatto se quel giorno non si viaggia', !!giorno.orario && /09:00/.test(giorno.orario) && /Fushimi Inari-taisha/.test(giorno.orario) && /giornata piovosa/.test(giorno.umore || '') && /da Hakone/.test(giorno.viaggio || ''), JSON.stringify(giorno).slice(0, 240));
    /* dal foglio: una scritta della copertina, poi «Ripristina» */
    await page.evaluate(async () => { await apriLibro(1); await apriLibroPagina(libroDi(T()).pagine[0].id); await new Promise(r => setTimeout(r, 400)); });
    const i = await page.evaluate(() => libroScritteOra.findIndex(x => x.chiave === 'titolo'));
    await page.locator('#lbs' + i).fill('Il nostro Giappone'); await page.waitForTimeout(900);
    const scritto = await page.evaluate(() => ({ testi: libroDi(T()).pagine[0].testi.titolo, ante: document.getElementById('lbpAnte').textContent.includes('Il nostro Giappone'), titolo: libroTitolo(T(), libroDi(T())) }));
    await tocca(page.locator('#lbpBody .lbp-scritta', { has: page.locator('#lbs' + i) }).locator('.lbp-ripristina')); await page.waitForTimeout(700);
    const tornato = await page.evaluate(i => ({ testi: (libroDi(T()).pagine[0].testi || {}).titolo, valore: document.getElementById('lbs' + i).value }), i);
    ok('6. dal foglio: la scritta cambiata va sulla copertina (e nel titolo del libro), «Ripristina» la riporta a quella dell\'app', scritto.testi === 'Il nostro Giappone' && scritto.ante && scritto.titolo === 'Il nostro Giappone' && tornato.testi === undefined && tornato.valore === 'Giappone', JSON.stringify({ scritto, tornato }));
    const dopo = await viaggio();
    ok('6. il viaggio non cambia', prima === dopo);
    await page.close();
    /* in inglese: le parole di chi fa il libro restano, quelle dell'app si traducono */
    const { page: e, chiavi: ce } = await apriG(browser, { lingua: 'en', larghezza: 390, altezza: 844 });
    await libroGiappone(e, { stile: 'mappa', chiavi: ce, frase: 'Il percorso' });
    const en = await e.evaluate(async () => {
      const t = T(), l = libroDi(t), num = l.pagine.find(x => x.tipo === 'numeri');
      await apriLibro(1); await apriLibroPagina(l.pagine[0].id); await new Promise(r => setTimeout(r, 400)); traduciPagina();
      const i = libroScritteOra.findIndex(x => x.chiave === 'frase');
      const c = document.createElement('div'); c.innerHTML = libroHtml(num, await libroContesto(t, l), 'c');
      return { campo: document.getElementById('lbs' + i).value, ante: document.getElementById('lbpAnte').textContent.includes('Il percorso'), numeri: c.textContent };
    });
    ok('6. con l\'app in inglese la frase scritta («Il percorso») resta com\'e\', e le scritte dell\'app sono in inglese', en.campo === 'Il percorso' && en.ante && /trip in numbers/i.test(en.numeri), JSON.stringify(en).slice(0, 160));
    await e.close();
  });

  if (fare(7)) await prova('7. le licenze delle foto', async () => {
    const ORIG = {}; ['Buona.jpg', 'Nc.jpg', 'Nd.jpg', 'Senza.jpg', 'Fairuse.jpg', 'Zero.jpg', 'Pd.jpg'].forEach(f => { ORIG[f] = [3000, 2000]; });
    const licenze = { 'Buona.jpg': 'cc-by-sa-4.0', 'Nc.jpg': 'cc-by-nc-sa-2.0', 'Nd.jpg': 'cc-by-nd-4.0', 'Senza.jpg': 'nessuna', 'Fairuse.jpg': 'nonfree', 'Zero.jpg': 'cc0', 'Pd.jpg': 'pd' };
    const v = JSON.parse(JSON.stringify(VIAGGIO));
    v.days[0].activities[0].photo = miniatura('Buona.jpg', 500); v.days[0].activities[1].photo = miniatura('Nc.jpg', 500);
    let wm = null;
    const page = await apriPagina(browser, { viaggi: [v], errori, larghezza: 390, altezza: 844, prima: async p => { wm = await wikimediaFinto(p, ORIG, { licenze }); } });
    const libere = await page.evaluate(async ff => { const out = {}; for (const f of ff) out[f] = await fotoLibera(f[1]); return out; }, Object.keys(ORIG).map(f => [f, miniatura(f, 500)]).map(([f, u]) => [f, u]));
    const attese = { 'Buona.jpg': true, 'Nc.jpg': false, 'Nd.jpg': false, 'Senza.jpg': false, 'Fairuse.jpg': false, 'Zero.jpg': true, 'Pd.jpg': true };
    const sbagli = Object.keys(attese).filter(f => libere[f + ',' + miniatura(f, 500)] !== attese[f]);
    ok('7. si usano CC BY-SA, CC0 e pubblico dominio; NC, ND, senza licenza e non libere no', !sbagli.length, sbagli.join(' · '));
    /* le foto che non vengono da Wikimedia (il tag image di OpenStreetMap):
       la licenza non si sa, quindi non si usano, e quelle gia' salvate se ne
       vanno all'avvio (e si ricercano) */
    const altrove = await page.evaluate(() => {
      const u = 'https://live.staticflickr.com/65535/12345_abcdef_b.jpg', t = T(), a = t.days[0].activities[t.days[0].activities.length - 1];
      const prima = a.photo; a.photo = u;
      const tappa = fotoTappa(t, a); migrateData(); const dopo = a.photo; a.photo = prima;
      return { plausibile: fotoPlausibile(u), wiki: fotoPlausibile('https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Nishiki.jpg/400px-Nishiki.jpg'), tappa, dopo };
    });
    ok('7. una foto che non viene da Wikimedia non si usa, e se era salvata se ne va', !altrove.plausibile && altrove.wiki && !altrove.tappa && altrove.dopo === '', JSON.stringify(altrove));
    /* a schermo: le foto buone arrivano, le altre no, e i loro file non si
       chiedono nemmeno */
    wm.richieste.length = 0;
    const vista = await page.evaluate(async ff => {
      const c = document.createElement('div'); c.id = 'provaLic';
      c.innerHTML = ff.map(u => `<span class="lastra"><img ${fotoAttr(u, { sizes: '200px', pigra: false })} alt=""></span>`).join(''); document.body.appendChild(c);
      fotoNitide(c); await new Promise(r => setTimeout(r, 1500));
      return [...c.querySelectorAll('img')].map(i => i.getAttribute('src') || '');
    }, Object.keys(ORIG).map(f => miniatura(f, 500)));
    /* (le foto che non si possono usare lasciano il posto al ripiego: l'img
       se ne va, quindi si guarda il nome del file, non la posizione) */
    const viste = Object.keys(ORIG).filter(f => vista.some(s => s.includes('/' + encodeURIComponent(f))));
    const chieste = Object.keys(ORIG).filter(f => wm.richieste.some(u => !/api\.php/.test(u) && u.includes(encodeURIComponent(f))));
    ok('7. a schermo solo le foto buone, e quelle che non si possono usare non si scaricano', viste.sort().join() === ['Buona.jpg', 'Pd.jpg', 'Zero.jpg'].join() && chieste.every(f => attese[f]), JSON.stringify({ viste, chieste }));
    /* Oggi: la scheda della tappa con la foto NC resta senza foto; in fondo
       «Crediti delle foto» */
    await page.evaluate(() => { document.getElementById('provaLic').remove(); renderAll(); }); await page.waitForTimeout(2500);
    const oggi = await page.evaluate(() => { const imgs = [...document.querySelectorAll('#homeHero .og-tappe img')].map(i => i.getAttribute('src') || ''); return { buona: imgs.some(s => s.includes('Buona')), nc: imgs.some(s => s.includes('Nc.jpg')), tasto: !!document.querySelector('.crediti-foto') }; });
    if (oggi.tasto) { await tocca(page.locator('.crediti-foto').first()); await page.waitForTimeout(500); }
    const crediti = await page.evaluate(() => ({ aperto: document.getElementById('mCreditiFoto').classList.contains('active'), righe: [...document.querySelectorAll('#cfBody li')].map(li => li.textContent), link: [...document.querySelectorAll('#cfBody a')].map(a => a.href) }));
    ok('7. in Oggi la scheda con la foto NC resta senza foto, e «Crediti delle foto» dice autore, licenza, pagina e «modificata»', oggi.buona && !oggi.nc && crediti.aperto && crediti.righe.length === 1 && /Zeta Fotografa/.test(crediti.righe[0]) && /CC BY-SA 4\.0/.test(crediti.righe[0]) && /modificata/.test(crediti.righe[0]) && crediti.link.some(h => /curid=/.test(h)) && crediti.link.some(h => /creativecommons/.test(h)), JSON.stringify({ oggi, crediti }).slice(0, 220));
    await page.evaluate(() => closeSheet('mCreditiFoto'));
    /* la scheda del posto: il credito della copertina */
    const posto = await page.evaluate(async () => { apriPosto({ di: 0, id: T().days[0].activities[0].id }); await new Promise(r => setTimeout(r, 1800)); const el = document.getElementById('psCredito'); return el && !el.hidden ? el.textContent : ''; });
    ok('7. nella scheda del posto il credito della foto ha la licenza e «modificata»', /Zeta Fotografa/.test(posto) && /CC BY-SA 4\.0/.test(posto) && /modificata/.test(posto), posto);
    /* il fotolibro con le foto dei posti: entrano solo quelle buone, coi crediti */
    const libro = await page.evaluate(async () => {
      closeSheet('mPosto');
      const t = T(); t.status = 'closed';
      app.libri = app.libri || {}; app.libri[t.id] = Object.assign(await libroPrepara(t, { rifai: true }), { wiki: true });
      const l = await libroPrepara(t, { rifai: true }), ctx = await libroContesto(t, l);
      await libroCreditiWiki(t, l);
      const usate = libroFotoUsate(l, ctx), cred = l.pagine.find(p => p.tipo === 'crediti');
      const c = document.createElement('div'); if (cred) c.innerHTML = libroHtml(cred, await libroContesto(t, l), 'c');
      return { buona: usate.some(k => k.includes('Buona')), nc: usate.some(k => k.includes('Nc.jpg')), crediti: c.textContent };
    });
    ok('7. nel fotolibro entrano solo le foto dei posti con una licenza buona, e i crediti hanno licenza, pagina e «modificata»', libro.buona && !libro.nc && /CC BY-SA 4\.0 \(creativecommons\.org\/licenses\/by-sa\/4\.0\)/.test(libro.crediti) && /curid=/.test(libro.crediti) && /modificata/.test(libro.crediti), JSON.stringify(libro).slice(0, 260));
    await page.close();
  });

  if (fare(8)) await prova('8. lingue, misure e accessibilita\'', async () => {
    const problemi = [], italiano = [];
    const ITALIANO = ['Lo stile della copertina', 'Ingrandisci', 'In orizzontale', 'Dove vanno le scritte', 'Centra la foto', 'Le scritte', 'Dal rullino', 'Cambia la sagoma', 'I colori', 'Ripristina'];
    for (const lingua of ['it', 'en', 'es', 'fr', 'pt']) for (const larghezza of [320, 430, 1024]) {
      const { page, chiavi } = await apriG(browser, { lingua, larghezza, altezza: larghezza > 640 ? 800 : 844 });
      for (const stile of ['foto', 'manifesto']) {
        await libroGiappone(page, { stile, chiavi, extra: stile === 'foto' ? { mia: chiavi.Tokyo, foto: [chiavi.Tokyo] } : {} });
        await page.evaluate(async () => { document.querySelectorAll('.modal.active').forEach(m => closeSheet(m.id)); await apriLibro(1); await apriLibroPagina(libroDi(T()).pagine[0].id); await new Promise(r => setTimeout(r, 500)); });
        /* (dentro il disegno la foto va oltre la pagina, e il disegno la taglia: si
           guardano le cose della pagina e i disegni interi) */
        const largo = await page.evaluate(() => document.scrollingElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('#lbpBody *')].filter(e => !(e instanceof SVGElement) || e.tagName === 'svg').some(e => { const b = e.getBoundingClientRect(); return b.width && b.right > innerWidth + 1; }));
        if (largo) problemi.push(`${lingua} ${larghezza} ${stile}: qualcosa esce di lato`);
        const mm = await misura(page, { axe: true, contrasto: true, tocchi: true });
        mm.axe.forEach(x => problemi.push(`${lingua} ${larghezza} ${stile}: axe ${x}`));
        (mm.testi || []).forEach(x => problemi.push(`${lingua} ${larghezza} ${stile}: contrasto «${x.testo}» ${x.r}`));
        (mm.piccoli || []).filter(x => /lbp|lbs|crediti|seg-btn|chip/.test(JSON.stringify(x))).forEach(x => problemi.push(`${lingua} ${larghezza} ${stile}: tasto piccolo ${JSON.stringify(x).slice(0, 80)}`));
        if (lingua !== 'it') {
          const testo = await page.evaluate(() => document.getElementById('lbpBody').innerText);
          ITALIANO.filter(f => testo.includes(f)).forEach(f => italiano.push(`${lingua} ${stile}: «${f}»`));
        }
        if (stile === 'manifesto' && larghezza === 430) {
          await tocca(page.locator('#lbpBody button[onclick*="apriLibroSagoma"]')); await page.waitForTimeout(500);
          const nomi = await page.evaluate(() => [...document.querySelectorAll('#lbsBody .lbs-voce span')].map(s => s.textContent));
          const attesi = { it: 'Parigi', en: 'Paris', es: 'París', fr: 'Paris', pt: 'Paris' }, lisbona = { it: 'Lisbona', en: 'Lisbon', es: 'Lisboa', fr: 'Lisbonne', pt: 'Lisboa' };
          if (!nomi.includes(attesi[lingua]) || !nomi.includes(lisbona[lingua])) italiano.push(`${lingua}: i nomi delle sagome ${nomi.slice(0, 6).join(', ')}`);
          const ms = await misura(page, { axe: true, contrasto: false, tocchi: true });
          ms.axe.forEach(x => problemi.push(`${lingua} sagome: axe ${x}`));
        }
      }
      await page.close();
    }
    ok('8. il foglio della copertina in cinque lingue, a 320 e 430 px e largo: niente di lato, tasti da 44, axe e contrasti a posto', !problemi.length, problemi.slice(0, 5).join(' | '));
    ok('8. niente rimasto in italiano, e i nomi delle sagome nella lingua dell\'app', !italiano.length, italiano.slice(0, 6).join(' | '));
  });

  console.log('\n' + r.join('\n'));
  const falliti = r.filter(x => x.includes('FALLITO')).length;
  console.log(`\n${r.length - falliti}/${r.length} passati`);
  const veri = errori.filter(e => !/ERR_BLOCKED_BY_CLIENT|Failed to load resource/.test(e));
  if (veri.length) console.log('\nErrori in pagina:\n' + [...new Set(veri)].slice(0, 15).join('\n'));
  await browser.close();
  process.exit(falliti || veri.length ? 1 : 0);
})();
