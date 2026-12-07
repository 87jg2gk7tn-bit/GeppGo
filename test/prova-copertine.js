/* LE ANTEPRIME DELLE COPERTINE DEL FOTOLIBRO (anteprime/copertine.html,
   dicembre 2026). Non e' l'app: una pagina a se', coi dati di esempio, da
   guardare sul telefono e da stampare. Qui si guarda che regga:
   1. si apre senza errori a 320, 390 e 430 px di larghezza, coi caratteri
      del PDF del libro e tutte le foto (sono file accanto alla pagina:
      nessuna rete);
   2. ogni copertina e' quadrata e intera (dentro lo schermo, senza
      scorrimento di lato della pagina), disegnata in millimetri su
      200 x 200; la doppia pagina e' due pagine quadrate, 400 x 200;
   3. in stampa si legge: nessuna linea sotto il mezzo punto (0,18 mm),
      nessuna scritta sotto gli 8 punti (2,8 mm), ogni copertina una pagina
      di 20 x 20 cm;
   4. ci sono tutti gli stili chiesti, col loro nome sopra, la firma comune
      (il nome in Fraunces, la frase in corsivo oro, il percorso d'oro
      tratteggiato), i crediti delle foto in fondo, e niente mappe di Esri;
   5. la pagina e' quella che scrive test/fai-le-copertine.js;
   6. le sagome del Manifesto (dati/sagome-manifesto-N.json e
      anteprime/sagome.html) sono quelle che scrive test/fai-le-sagome.js,
      e l'app e la service worker chiedono quel file;
   7. le pagine dentro il libro (anteprime/interni-libro.html): si aprono
      senza errori a 320, 390 e 430 px, cinque stili (Mappa d'oro,
      Biglietto, Passaporto, Manifesto, La tua foto) ognuno con la
      copertina quadrata e due doppie pagine di 400 x 200 mm, nessuna linea
      sotto il mezzo punto e nessuna scritta sotto gli 8 punti, i crediti e
      niente Esri; e la pagina e' quella che scrive test/fai-gli-interni.js.
   `node test/prova-copertine.js` */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { apriBrowser, RADICE } = require('./browser');

/* l'indirizzo lo fa Node dal percorso del progetto (RADICE): niente
   percorsi scritti a mano, come vuole test/tutte.js */
const PAGINA = pathToFileURL(path.join(RADICE, 'anteprime', 'copertine.html')).href;
const r = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);

(async () => {
  const browser = await apriBrowser();
  const errori = [];
  for (const larghezza of [320, 390, 430]) {
    const p = await browser.newPage({ viewport: { width: larghezza, height: 844 }, deviceScaleFactor: 2 });
    p.on('pageerror', e => errori.push(`${larghezza}: ${e.message.split('\n')[0]}`));
    p.on('console', m => { if (m.type() === 'error') errori.push(`${larghezza}: ${m.text().slice(0, 160)}`); });
    p.on('requestfailed', q => errori.push(`${larghezza}: non arriva ${decodeURIComponent(q.url()).split('/').slice(-2).join('/')}`));
    await p.goto(PAGINA);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    const m = await p.evaluate(async () => {
      const vw = window.innerWidth;
      const copertine = [...document.querySelectorAll('.copertina')].map(c => {
        const b = c.getBoundingClientRect(), svg = c.querySelector('svg'), vb = svg && svg.viewBox.baseVal;
        return { id: c.closest('.stile').id, w: b.width, h: b.height, sx: b.left, dx: b.right, vb: vb ? [vb.width, vb.height] : null };
      });
      const ap = document.querySelector('#doppia .aperta svg'), vb2 = ap && ap.viewBox.baseVal, b2 = ap && ap.getBoundingClientRect();
      /* le foto: ogni file si carica davvero */
      const foto = [...new Set([...document.querySelectorAll('svg image')].map(i => i.getAttribute('href')))];
      const caricate = await Promise.all(foto.map(src => new Promise(ok => { const im = new Image(); im.onload = () => ok({ src, w: im.naturalWidth }); im.onerror = () => ok({ src, w: 0 }); im.src = src; })));
      /* le linee e le scritte, in millimetri (le unita' dell'SVG) */
      const sottili = [], piccole = [];
      document.querySelectorAll('svg *').forEach(el => {
        const cs = getComputedStyle(el);
        if (cs.stroke && cs.stroke !== 'none' && !el.closest('clipPath,defs')) {
          const w = parseFloat(el.getAttribute('stroke-width') || cs.strokeWidth);
          if (w < .18) sottili.push(`${el.tagName} ${w}`);
        }
        if (el.tagName === 'text') { const s = parseFloat(el.getAttribute('font-size')); if (s < 2.8) piccole.push(`${el.textContent.slice(0, 20)} ${s}`); }
      });
      const famiglie = ['Libro Fraunces', 'Libro Jakarta', 'Libro Caveat'].filter(f => ![...document.fonts].some(x => x.family.replace(/["']/g, '') === f && x.status === 'loaded'));
      return { vw, scorre: document.documentElement.scrollWidth > vw + .5, copertine, doppia: vb2 ? { vb: [vb2.width, vb2.height], w: b2.width, h: b2.height } : null, caricate, sottili, piccole, famiglie,
        stili: [...document.querySelectorAll('.stile h2')].map(h => h.textContent.replace(/\s+/g, ' ').trim()),
        firma: [...document.querySelectorAll('.copertina')].map(c => ({ id: c.closest('.stile').id, tit: !!c.querySelector('text.f-tit'), cor: !!c.querySelector('text.f-cor'),
          oro: [...c.querySelectorAll('path[stroke-dasharray]')].some(x => /^#(C9962C|D7A743)$/i.test(x.getAttribute('stroke'))) })),
        crediti: document.querySelector('.crediti') ? document.querySelector('.crediti').textContent : '',
        esri: /arcgis|esri/i.test(document.documentElement.outerHTML.replace(/<!--[\s\S]*?-->/g, '')) };
    });
    const storte = m.copertine.filter(c => Math.abs(c.w - c.h) > 1 || c.sx < -.5 || c.dx > m.vw + .5 || !c.vb || c.vb[0] !== 200 || c.vb[1] !== 200);
    ok(`1. ${larghezza} px: la pagina si apre, i caratteri del libro ci sono, e tutte le foto arrivano`, !m.famiglie.length && m.caricate.length >= 8 && m.caricate.every(x => x.w > 0),
      `${m.caricate.length} foto` + (m.famiglie.length ? ' · mancano ' + m.famiglie.join(', ') : '') + (m.caricate.filter(x => !x.w).map(x => ' · ' + x.src).join('')));
    ok(`2. ${larghezza} px: ${m.copertine.length} copertine quadrate e intere, a tutta larghezza, in millimetri (200 × 200), e la pagina non scorre di lato`,
      m.copertine.length >= 9 && !storte.length && !m.scorre && m.copertine.every(c => Math.abs(c.w - Math.min(m.vw, 640)) <= 1),
      storte.map(c => `${c.id} ${Math.round(c.w)}×${Math.round(c.h)} da ${Math.round(c.sx)} a ${Math.round(c.dx)}`).join('; ') || `${Math.round(m.copertine[0].w)}×${Math.round(m.copertine[0].h)}`);
    ok(`2. ${larghezza} px: la doppia pagina è due pagine quadrate (400 × 200)`, !!m.doppia && m.doppia.vb[0] === 400 && m.doppia.vb[1] === 200 && Math.abs(m.doppia.w - 2 * m.doppia.h) <= 1, JSON.stringify(m.doppia));
    if (larghezza === 390) {
      ok('3. in stampa si legge: nessuna linea sotto il mezzo punto (0,18 mm), nessuna scritta sotto gli 8 punti (2,8 mm)', !m.sottili.length && !m.piccole.length, [...m.sottili, ...m.piccole].slice(0, 5).join('; '));
      const chiesti = ['Cielo', 'Biglietto', 'Diario', 'Passaporto', 'Mappa d\'oro', 'Manifesto · Giappone', 'Manifesto · Parigi', 'Manifesto · Italia', 'Manifesto · senza sagoma'];
      ok('4. ci sono tutti gli stili, col nome sopra: Cielo, Biglietto, Diario, Passaporto, Mappa d\'oro, il Manifesto col Fuji, la Torre Eiffel, il Colosseo e senza sagoma, e la doppia pagina',
        chiesti.every(n => m.stili.some(s => s.endsWith(n))) && m.stili.some(s => /doppia pagina/i.test(s)), m.stili.join(' | '));
      const senzaFirma = m.firma.filter(x => !x.tit || !x.cor || !x.oro);
      ok('4. ogni copertina ha la firma comune: il nome in Fraunces, la frase in corsivo, il percorso d\'oro tratteggiato', !senzaFirma.length, JSON.stringify(senzaFirma));
      ok('4. i crediti delle foto in fondo (autore e licenza, Natural Earth per le sagome), e niente mappe di Esri',
        /Wikimedia|commons/i.test(m.crediti) && /CC BY/.test(m.crediti) && /Natural Earth/.test(m.crediti) && !m.esri, m.crediti.slice(0, 120));
      /* in stampa: ogni copertina una pagina di 20 x 20 cm */
      await p.emulateMedia({ media: 'print' });
      const st = await p.evaluate(() => { const c = document.querySelector('.copertina'), b = c.getBoundingClientRect(); return { w: b.width, h: b.height, mm: 96 / 25.4 }; });
      ok('3. in stampa ogni copertina misura 20 × 20 cm', Math.abs(st.w - 200 * st.mm) < 2 && Math.abs(st.h - 200 * st.mm) < 2, `${Math.round(st.w / st.mm)} × ${Math.round(st.h / st.mm)} mm`);
    }
    await p.close();
  }
  /* la pagina si rifa' dal generatore, non si cambia a mano */
  const { pagina } = require('./fai-le-copertine');
  ok('5. la pagina è quella che scrive test/fai-le-copertine.js (si rifà da lì, non si cambia a mano)', fs.readFileSync(path.join(RADICE, 'anteprime', 'copertine.html'), 'utf8') === pagina);
  /* le sagome del Manifesto: il file che l'app scarica e la loro pagina si
     rifanno da test/fai-le-sagome.js; il nome del file (con la versione:
     cambiando le sagome cambia nome, e la service worker non tiene quello di
     prima) e' lo stesso nell'app e nella service worker */
  const S = require('./fai-le-sagome');
  const fileDati = path.join(RADICE, 'dati', S.FILE_DATI);
  ok('6. il file delle sagome e la loro pagina sono quelli che scrive test/fai-le-sagome.js', fs.existsSync(fileDati) && fs.readFileSync(fileDati, 'utf8') === S.json + '\n'
    && fs.readFileSync(path.join(RADICE, 'anteprime', 'sagome.html'), 'utf8') === S.pagina);
  const app = fs.readFileSync(path.join(RADICE, 'Index 2.1.html'), 'utf8'), sw = fs.readFileSync(path.join(RADICE, 'sw.js'), 'utf8');
  ok('6. l\'app e la service worker chiedono quel file', app.includes(`const SAGOME_M_URL='dati/${S.FILE_DATI}'`) && new RegExp(`DATI_LIBRO = \\[[^\\]]*'${S.FILE_DATI.replace(/\./g, '\\.')}'`).test(sw));
  const D = JSON.parse(S.json), LINGUE = ['it', 'en', 'es', 'fr', 'pt'];
  const male = D.sagome.filter(s => !LINGUE.every(l => s.etichette && s.etichette[l]) || !s.forme || !s.forme.length || !D.coppie.some(c => c.id === s.coppia));
  ok(`6. ${D.sagome.length} sagome, ognuna col nome in cinque lingue, le sue forme e una coppia di colori che c'è`, D.sagome.length >= 19 && !male.length, male.map(s => s.id).join(', '));
  {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const e = [];
    p.on('pageerror', x => e.push(x.message.split('\n')[0]));
    p.on('console', m => { if (m.type() === 'error') e.push(m.text().slice(0, 160)); });
    await p.goto(pathToFileURL(path.join(RADICE, 'anteprime', 'sagome.html')).href);
    await p.evaluate(() => document.fonts.ready);
    const n = await p.evaluate(() => ({ svg: document.querySelectorAll('svg').length, largo: document.scrollingElement.scrollWidth > innerWidth + 1 }));
    ok('6. la pagina delle sagome si apre senza errori, con tutte le sagome, dentro lo schermo', !e.length && n.svg >= D.sagome.length && !n.largo, JSON.stringify(n) + ' ' + e.slice(0, 2).join(' | '));
    await p.close();
  }
  /* ── 7. le pagine dentro il libro ──────────────────────────────────── */
  const INTERNI = pathToFileURL(path.join(RADICE, 'anteprime', 'interni-libro.html')).href;
  for (const larghezza of [320, 390, 430]) {
    const p = await browser.newPage({ viewport: { width: larghezza, height: 844 } });
    p.on('pageerror', e => errori.push(`interni ${larghezza}: ${e.message.split('\n')[0]}`));
    p.on('console', m => { if (m.type() === 'error') errori.push(`interni ${larghezza}: ${m.text().slice(0, 160)}`); });
    p.on('requestfailed', q => errori.push(`interni ${larghezza}: non arriva ${decodeURIComponent(q.url()).split('/').slice(-2).join('/')}`));
    await p.goto(INTERNI);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    const m = await p.evaluate(async () => {
      const vw = innerWidth;
      const stili = [...document.querySelectorAll('.stile')].map(sz => {
        const c = sz.querySelector('.copertina'), b = c.getBoundingClientRect(), vb = c.querySelector('svg').viewBox.baseVal;
        const doppie = [...sz.querySelectorAll('.doppia .aperta svg')].map(x => { const v = x.viewBox.baseVal, r = x.getBoundingClientRect(); return { vb: [v.width, v.height], w: r.width, h: r.height }; });
        return { id: sz.id, nome: sz.querySelector('h2').textContent.replace(/\s+/g, ' ').trim(), quadrata: Math.abs(b.width - b.height) <= 1 && b.left > -.5 && b.right <= vw + .5 && vb.width === 200 && vb.height === 200,
          doppie: doppie.length, giuste: doppie.every(d => d.vb[0] === 400 && d.vb[1] === 200 && Math.abs(d.w - 2 * d.h) <= 1) };
      });
      const foto = [...new Set([...document.querySelectorAll('svg image')].map(i => i.getAttribute('href')))];
      const caricate = await Promise.all(foto.map(src => new Promise(ok => { const im = new Image(); im.onload = () => ok(im.naturalWidth); im.onerror = () => ok(0); im.src = src; })));
      const sottili = [], piccole = [];
      document.querySelectorAll('svg *').forEach(el => {
        const cs = getComputedStyle(el);
        if (cs.stroke && cs.stroke !== 'none' && !el.closest('clipPath,defs')) {
          /* una linea dentro un gruppo ingrandito o rimpicciolito: conta lo spessore vero */
          let k = 1; for (let g = el.parentElement; g && g.tagName !== 'svg'; g = g.parentElement) { const m2 = /scale\(([\d.]+)\)/.exec(g.getAttribute('transform') || ''); if (m2) k *= +m2[1]; }
          const w = parseFloat(el.getAttribute('stroke-width') || cs.strokeWidth) * k;
          if (w < .18) sottili.push(`${el.tagName} ${w.toFixed(2)}`);
        }
        if (el.tagName === 'text') { const s2 = parseFloat(el.getAttribute('font-size')); if (s2 < 2.4) piccole.push(`${el.textContent.slice(0, 20)} ${s2}`); }
      });
      return { vw, scorre: document.documentElement.scrollWidth > vw + .5, stili, foto: caricate.length, rotte: caricate.filter(x => !x).length, sottili, piccole,
        crediti: (document.querySelector('.crediti') || {}).textContent || '', esri: /arcgis|esri/i.test(document.documentElement.outerHTML.replace(/<!--[\s\S]*?-->/g, '')) };
    });
    const chiesti = ['Mappa d\'oro', 'Biglietto', 'Passaporto', 'Manifesto', 'La tua foto'];
    const male = m.stili.filter(x => !x.quadrata || x.doppie !== 2 || !x.giuste);
    ok(`7. ${larghezza} px: le pagine dentro il libro, cinque stili ognuno con la copertina quadrata e due doppie pagine di 400 × 200, tutte le foto, e la pagina non scorre di lato`,
      chiesti.every(n => m.stili.some(x => x.nome.endsWith(n))) && m.stili.length === 5 && !male.length && m.foto >= 8 && !m.rotte && !m.scorre,
      male.map(x => x.id).join(', ') || `${m.stili.map(x => x.nome).join(' | ')} · ${m.foto} foto`);
    if (larghezza === 390) {
      /* le scritte piu' piccole (la trama del Passaporto, i numeri dei tagliandi) stanno a 2,4 mm, 7 punti: si leggono ancora */
      ok('7. in stampa si legge: nessuna linea sotto il mezzo punto, nessuna scritta sotto i 7 punti (2,4 mm)', !m.sottili.length && !m.piccole.length, [...m.sottili, ...m.piccole].slice(0, 5).join('; '));
      ok('7. i crediti delle foto in fondo, e niente mappe di Esri', /Wikimedia|commons/i.test(m.crediti) && /CC BY/.test(m.crediti) && /Natural Earth/.test(m.crediti) && !m.esri);
    }
    await p.close();
  }
  ok('7. la pagina è quella che scrive test/fai-gli-interni.js (si rifà da lì, non si cambia a mano)', fs.readFileSync(path.join(RADICE, 'anteprime', 'interni-libro.html'), 'utf8') === require('./fai-gli-interni').pagina);
  ok('nessun errore in pagina', !errori.length, errori.slice(0, 4).join(' | '));
  await browser.close();
  console.log(r.join('\n'));
  const buoni = r.filter(x => x.startsWith('  OK')).length;
  console.log(`\n${buoni}/${r.length} passati`);
  process.exit(buoni === r.length ? 0 : 1);
})().catch(e => { console.log(r.join('\n')); console.log('si è fermata: ' + (e && e.stack || e)); process.exit(1); });
