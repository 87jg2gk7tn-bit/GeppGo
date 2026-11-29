/* OGGI SU IPHONE, CON WEBKIT (correzioni dal telefono, novembre 2026).

   Sul telefono la fila delle schede-foto sopra la mappa non scorreva col
   dito. La fila aveva pointer-events:none e si toccavano solo le schede:
   Chromium la scorreva lo stesso, iPhone no (un contenitore che non si tocca
   non riceve il dito, anche se le schede dentro si'), e il dito andava alla
   mappa, che con un dito dice «usa due dita».

   Playwright con WebKit tocca ma non trascina: in WebKit da telefono la
   rotella non c'e' e l'unico tocco vero e' Input.dispatchTapEvent. Qui si
   prova con WebKit quello che su iPhone decide dove va il dito, e i
   trascinamenti veri della fila li prova prova-oggi 4 con Chromium:
   1. la fila riceve il dito in tutta la sua area (i margini dove sporgono
      gli adesivi compresi), nessuno sopra di lei la rende intoccabile, e c'e'
      qualcosa da scorrere; il tasto della posizione e la citazione ricevono
      ancora il loro tocco; un tocco vero su una scheda la apre. iPhone 14 nei
      due temi, iPhone SE (lo schermo basso) e la versione larga (iPad);
   2. la mappa: un dito non la muove, due dita si' (i tocchi li legge
      MapLibre, lo stesso codice che gira sul telefono, qui con tocchi fatti
      da document.createTouch).
   Sul codice di prima la 1 boccia: la fila col pointer-events:none. */
const { apriWebKit } = require('./browser');
const { apriPagina } = require('./schermate');

const r = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const fine = () => {
  console.log(r.join('\n'));
  const buoni = r.filter(x => x.startsWith('  OK')).length;
  console.log(`\n${buoni}/${r.length} passati`);
  process.exit(buoni === r.length ? 0 : 1);
};

const CASI = [
  ['iPhone 14, tema chiaro', { tema: 'chiaro', larghezza: 390, altezza: 844 }],
  ['iPhone 14, tema scuro', { tema: 'scuro', larghezza: 390, altezza: 844 }],
  ['iPhone SE (schermo basso)', { tema: 'chiaro', larghezza: 375, altezza: 667 }],
  ['iPad (versione larga)', { tema: 'chiaro', larghezza: 820, altezza: 1180 }]
];

(async () => {
  let browser;
  try { browser = await apriWebKit(); } catch (e) {
    console.log('WebKit non parte: ' + String(e.message).split('\n')[0]);
    ok('WebKit', !process.env.PROVE_TUTTE, 'saltata: WebKit non è installato (npx playwright install webkit)' + (process.env.PROVE_TUTTE ? ' — e qui non si può saltare' : ''));
    return fine();
  }
  for (const [nome, c] of CASI) {
    const p = await apriPagina(browser, { tema: c.tema, larghezza: c.larghezza, altezza: c.altezza, chiave: 'iphone-' + Math.random(), opzioni: { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } });
    await p.evaluate(() => go('plan'));
    await p.waitForFunction(() => document.querySelectorAll('#plan .og-tappe .stampa:not(.bianca)').length > 1, null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(900);
    /* ── 1. dove va il dito ── */
    const m = await p.evaluate(() => {
      const f = document.querySelector('#plan .og-tappe');
      if (!f) return { manca: true };
      /* chi riceve il tocco in quel punto; le barre in alto e in basso e il
         biglietto (che sta sul fondo della fila) sono tasti loro, ed e' giusto
         che il tocco li' sia loro */
      const chi = (x, y) => { const e = document.elementFromPoint(x, y); return !e ? '-' : e.closest('.nav,.bottom-nav,.topbar,nav') ? 'barra' : e.closest('.og-biglietto') ? 'biglietto' : e.closest('.og-tappe') === f ? 'fila' : e.closest('#homeMap') ? 'mappa' : (e.id || String(e.className).slice(0, 24) || e.tagName); };
      const q = f.getBoundingClientRect(), H = innerHeight, W = innerWidth;
      const punti = [['margine sopra le schede', q.left + q.width / 2, q.top + 8], ['angolo in alto a sinistra', q.left + 6, q.top + 6], ['margine sotto le schede', q.left + q.width / 2, q.bottom - 8],
        ['bordo sinistro', q.left + 3, q.top + q.height / 2], ['bordo destro', q.right - 3, q.top + q.height / 2]];
      const sbagliati = punti.filter(([, x, y]) => x > 0 && x < W && y > 0 && y < H).map(([n, x, y]) => [n, chi(x, y)]).filter(([, e]) => e !== 'fila' && e !== 'barra' && e !== 'biglietto');
      /* nessuno, dalla fila in su, che la renda intoccabile */
      const muti = []; for (let e = f; e && e !== document.documentElement; e = e.parentElement) if (getComputedStyle(e).pointerEvents === 'none') muti.push(e.id || String(e.className).slice(0, 24));
      const fab = document.getElementById('locateFabHome'), cit = document.querySelector('#homeMap .g-diritti');
      const centro = e => { if (!e) return null; const k = e.getBoundingClientRect(); return k.width ? [k.left + k.width / 2, k.top + k.height / 2] : null; };
      const cf = centro(fab), cc = centro(cit);
      const alTasto = cf ? (document.elementFromPoint(cf[0], cf[1]) || {}).closest?.('#locateFabHome') ? 'tasto' : chi(cf[0], cf[1]) : 'nessun tasto';
      const allaCitazione = cc ? (document.elementFromPoint(cc[0], cc[1]) || {}).closest?.('.g-diritti') ? 'citazione' : chi(cc[0], cc[1]) : 'nessuna citazione';
      /* la scheda da toccare: intera a vista e non coperta nel suo centro */
      const lastre = [...f.querySelectorAll('.stampa:not(.bianca) .lastra')].filter(l => { const k = l.getBoundingClientRect(); if (k.left < 0 || k.right > W || k.top < 0 || k.bottom > H) return false; const e = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2); return e && e.closest('.lastra') === l; });
      const lastra = lastre[0], cl = centro(lastra);
      return { sbagliati, muti, scorre: f.scrollWidth - f.clientWidth, alTasto, allaCitazione, tocco: cl, larga: typeof ogLargo === 'function' && ogLargo(f.closest('.og-palco')), pe: getComputedStyle(f).pointerEvents };
    });
    if (m.manca) { ok(`1. ${nome}: la fila delle schede c'è`, false); await p.close(); continue; }
    ok(`1. ${nome}: la fila riceve il dito in tutta la sua area, margini compresi`, !m.sbagliati.length && !m.muti.length, m.sbagliati.length || m.muti.length ? `${m.sbagliati.map(([n, e]) => n + ' → ' + e).join(', ')}${m.muti.length ? '; intoccabili: ' + m.muti.join(', ') : ''}` : `pointer-events ${m.pe}`);
    ok(`1. ${nome}: e c'è da scorrere di lato`, m.scorre > 20, `${m.scorre} px`);
    ok(`1. ${nome}: il tasto della posizione e la citazione ricevono il loro tocco`, m.alTasto === 'tasto' && m.allaCitazione === 'citazione', `${m.alTasto}, ${m.allaCitazione}`);
    if (m.tocco) {
      await p.touchscreen.tap(m.tocco[0], m.tocco[1]);
      const aperta = await p.waitForFunction(() => !!document.querySelector('.modal.active'), null, { timeout: 4000 }).then(() => true, () => false);
      const quale = await p.evaluate(() => (document.querySelector('.modal.active') || {}).id || '');
      ok(`1. ${nome}: un tocco vero su una scheda la apre`, aperta, quale || 'nessun foglio');
      await p.evaluate(() => document.querySelectorAll('.modal.active').forEach(x => { try { closeSheet(x.id); } catch (e) {} }));
    } else ok(`1. ${nome}: una scheda intera a vista da toccare`, false);
    /* ── 2. la mappa: un dito no, due dita si' (una volta basta) ── */
    if (nome === CASI[0][0]) {
      /* homeMapObj e' un let: non sta su window */
      await p.waitForFunction(() => typeof homeMapObj !== 'undefined' && homeMapObj && homeMapObj._g && homeMapObj._g.pronta, null, { timeout: 15000 }).catch(() => {});
      const g = await p.evaluate(async () => {
        const m = typeof homeMapObj !== 'undefined' && homeMapObj; if (!m || !m._g || !m._g.pronta) return { manca: true };
        const tela = m.getCanvas(), k = tela.getBoundingClientRect();
        const dita = punti => punti.map(([x, y], i) => document.createTouch(window, tela, i + 1, x, y, x, y));
        const manda = (tipo, tocchi, cambiati) => { const l = document.createTouchList(...tocchi), c = document.createTouchList(...cambiati); tela.dispatchEvent(new TouchEvent(tipo, { touches: l, targetTouches: l, changedTouches: c, bubbles: true, cancelable: true })); };
        const aspetta = ms => new Promise(x => setTimeout(x, ms));
        const x0 = k.left + k.width / 2, y0 = k.top + Math.min(k.height * 0.35, 260);
        const prima = { c: m.getCenter().toArray(), z: m.getZoom() };
        /* un dito che trascina */
        let t = dita([[x0, y0]]); manda('touchstart', t, t);
        for (let i = 1; i <= 8; i++) { t = dita([[x0, y0 + i * 15]]); manda('touchmove', t, t); await aspetta(20); }
        manda('touchend', [], t); await aspetta(500);
        const dopoUno = { c: m.getCenter().toArray(), z: m.getZoom() };
        /* due dita che si allargano */
        let d = 30; t = dita([[x0 - d, y0], [x0 + d, y0]]); manda('touchstart', t, t);
        for (let i = 1; i <= 10; i++) { d += 10; t = dita([[x0 - d, y0], [x0 + d, y0]]); manda('touchmove', t, t); await aspetta(20); }
        manda('touchend', [], t); await aspetta(700);
        const dopoDue = { c: m.getCenter().toArray(), z: m.getZoom() };
        const sposta = (a, b) => Math.abs(a.c[0] - b.c[0]) + Math.abs(a.c[1] - b.c[1]) + Math.abs(a.z - b.z);
        return { uno: sposta(prima, dopoUno), due: dopoDue.z - dopoUno.z, coop: m.cooperativeGestures.isEnabled() };
      });
      if (g.manca) ok('2. la mappa di Oggi in WebKit', false, 'la mappa non è pronta');
      else {
        ok('2. in WebKit un dito sulla mappa non la muove', g.coop && g.uno < 1e-6, `spostamento ${g.uno.toExponential(1)}`);
        ok('2. in WebKit due dita la muovono (si ingrandisce)', g.due > 0.1, `zoom +${g.due.toFixed(2)}`);
      }
    }
    await p.close();
  }
  await browser.close();
  fine();
})().catch(e => { ok('si è fermata', false, String(e.message || e).split('\n')[0]); fine(); });
