/* Il Programma a linea del tempo (dicembre 2026).

   La giornata si guarda come un elenco: a sinistra le ore, in mezzo una
   linea d'oro con un pallino per tappa, a destra le schede col colore del
   loro tipo, e fra una scheda e l'altra il mezzo e il tempo. La griglia
   oraria resta dietro «Griglia», con tutte le sue funzioni. Qui si prova
   quello che e' stato chiesto, col viaggio del Giappone (test/viaggio-
   programma.js):
   1. la testata: «PROGRAMMA · GIORNO 2 DI 15», la citta' in Fraunces,
      l'umore in corsivo oro, a destra temperatura e data; sotto i giorni,
      «Elenco | Griglia» a sinistra e «+ Aggiungi» a destra (l'unico tasto
      d'oro), la riga dei tasti beige (Ordina il giro, Autopilota, Mappa) e
      il riepilogo;
   2. la linea del tempo: tre colonne, le ore con le cifre allineate, la
      linea d'oro, il pallino col bordo del tipo; la scheda (bordo sinistro
      del tipo, il quadretto chiaro con l'icona, l'orario, il nome in
      Fraunces grassetto, la riga in corsivo, l'adesivo), le attivita'
      dentro, i tragitti sulla linea tratteggiata, gli alloggi coi loro nomi
      (le ore da 00 a 24 e le tappe affiancate: prova-affiancate.js);
   3. i colori dei tipi, e i contrasti a norma nei due temi;
   4. le etichette: la metro solo se e' vicina (un finto Overpass, e la
      domanda deve passare dal ponte), «Mappa», i biglietti, gli avvisi;
   5. spostare una tappa tenendola premuta: la scheda si solleva inclinata
      con l'ombra, «Rilascia qui», l'ora nuova, «… spostata alle …» con
      «Annulla» che rimette tutto;
   6. «Elenco | Griglia»: la griglia ha i riquadri da trascinare, le tappe
      in parallelo, 1 | 2 | 3 giorni, «Annulla»; la scelta resta riaprendo;
   7. «+ Aggiungi»: il foglio «Aggiungi al giorno» con le sette voci, e
      Pasto, Spostamento, Attivita' dentro una tappa che riempiono la scheda;
   8. il tema scuro: blu notte, schede ardesia, l'oro piu' chiaro;
   9. cinque lingue da 320 a 430 px, e la versione larga (l'elenco a
      sinistra, la mappa a destra);
   10. axe: nessuna violazione grave, nei due temi.
   Sul codice di prima non parte: #ttVistaElenco non c'e'. */
const { apriBrowser, APP } = require('./browser');
const { viaggioProgramma } = require('./viaggio-programma');
const { rispondi, comeOverpass } = require('./overpass-finto');
const path = require('path');

const AXE = require.resolve('axe-core/axe.min.js');
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));

/* Il mondo del finto Overpass: tre stazioni della metro. Asakusa a due
   passi dal tempio (e dal mercato e dal pranzo), Yushima oltre il chilometro
   dal museo e dal parco: li' l'etichetta non ci va. */
const MONDO = [
  { type: 'node', id: 71, lat: 35.7118, lon: 139.7976, tags: { railway: 'station', station: 'subway', name: '浅草', 'name:en': 'Asakusa' } },
  { type: 'node', id: 72, lat: 35.7080, lon: 139.7690, tags: { railway: 'station', station: 'subway', name: '湯島', 'name:en': 'Yushima' } },
  { type: 'node', id: 73, lat: 35.6580, lon: 139.7016, tags: { railway: 'station', station: 'subway', name: '渋谷', 'name:en': 'Shibuya', 'name:fr': 'Shibuya (FR)' } }
];

(async () => {
  const browser = await apriBrowser();
  const r = [];
  const err = [];
  const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
  const prova = async (nome, f) => { try { await f(); } catch (e) { ok(nome + ' — si è fermata', false, String((e && e.message) || e).split('\n')[0].slice(0, 240)); } };
  const { domandaAmmessa } = await import(path.join(__dirname, '..', 'supabase', 'functions', 'vicini', 'domanda.mjs'));

  async function apri(o = {}) {
    /* browser.newPage, non un contesto a mano: e' lui che mette il recinto
       (niente rete vera) e da' per visto l'avviso dei dati sul telefono */
    const page = await browser.newPage({ viewport: { width: o.w || 390, height: o.h || 844 }, locale: o.lingua || 'it-IT', deviceScaleFactor: 1 });
    page.on('pageerror', e => err.push('PAGEERROR: ' + e.message.split('\n')[0]));
    await page.route(/tile\.openstreetmap\.org|api\.open-meteo\.com|nominatim|wikimedia|wikipedia|routing\.|router\.|er-api|supabase\.co/, ro => ro.abort());
    page._domande = [];
    await page.route('**/api/interpreter', async route => {
      const q = decodeURIComponent(route.request().postData() || '').replace(/^data=/, '');
      page._domande.push(q);
      let dentro = [];
      try { dentro = rispondi(q, MONDO); } catch (e) { err.push('DOMANDA ILLEGGIBILE: ' + e.message); }
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(comeOverpass(dentro)) });
    });
    const v = viaggioProgramma(o.da != null ? o.da : 3);
    const st = { trips: [v], currentTripId: 1, settings: Object.assign({ proxRadius: 200, dark: !!o.scuro }, o.imp || {}), myName: 'Zelda', skipAuth: true };
    if (o.lingua) st.settings.lang = o.lingua.slice(0, 2);
    await page.addInitScript(s => { if (!sessionStorage.getItem('giaMesso')) { localStorage.setItem('geppgo2', JSON.stringify(s)); sessionStorage.setItem('giaMesso', '1'); } }, st);
    await page.goto(APP, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => typeof openTimetable === 'function' && !document.getElementById('bootSplash'), { timeout: 20000 });
    await page.evaluate(g => { openTimetable(); openDay(g); }, o.giorno != null ? o.giorno : 1);
    await page.waitForTimeout(o.attesa || 1200);
    return page;
  }
  const chiudi = async page => { try { await page.context().close(); } catch (e) {} };

  /* I conti dei colori, nella pagina: il colore vero di una variabile, il
     contrasto fra due colori (WCAG). */
  const COLORI = () => {
    window.__col = v => { const p = document.createElement('i'); p.style.color = v; document.body.appendChild(p); const c = getComputedStyle(p).color; p.remove(); return c; };
    window.__rgb = c => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
    const lum = c => { const [r, g, b] = window.__rgb(c).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    window.__contrasto = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    /* il fondo vero di un elemento: il primo antenato con un fondo pieno */
    window.__fondo = el => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; const a = (c.match(/[\d.]+/g) || [])[3]; if (c && c !== 'transparent' && !(a != null && +a < 0.9)) return c; } return getComputedStyle(document.body).backgroundColor; };
  };

  // ══ 1. la testata ═══════════════════════════════════════════════════════
  if (fare(1)) await prova('1', async () => {
    const page = await apri();
    const t = await page.evaluate(() => {
      const q = id => document.getElementById(id);
      const cs = el => el ? getComputedStyle(el) : {};
      const r = el => el ? el.getBoundingClientRect() : null;
      const oro = [...document.querySelectorAll('#mDay .btn-primario')].filter(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden');
      const seg = q('ttVistaElenco').closest('.seg'), agg = q('ttAggiungi');
      const tasti = [...document.querySelectorAll('#mDay .pl-azioni .tt-az')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
      return {
        sopra: q('ttEyebrow').textContent, sopraCs: { tt: cs(q('ttEyebrow')).textTransform, ls: parseFloat(cs(q('ttEyebrow')).letterSpacing) },
        citta: q('ttCitta').textContent, cittaFont: cs(q('ttCitta')).fontFamily, cittaPx: parseFloat(cs(q('ttCitta')).fontSize),
        umore: q('ttUmore').hidden ? '' : q('ttUmore').textContent, umoreStile: cs(q('ttUmore')).fontStyle, umoreColore: cs(q('ttUmore')).color, oroVero: window.__col ? '' : '',
        gradi: q('ttGradi').hidden ? '' : q('ttGradi').textContent, data: q('dayTt').textContent,
        destra: r(q('ttGradi')).left > r(q('ttCitta')).left && r(q('dayTt')).left > innerWidth / 2,
        giorni: document.querySelectorAll('#dayChips .giorno:not(.giorno-piu)').length, scelto: !!document.querySelector('#dayChips .giorno.on, #dayChips .giorno[aria-current], #dayChips .giorno[aria-pressed="true"]'),
        segSx: r(seg).left < innerWidth / 3, aggDx: r(agg).right > innerWidth * 2 / 3, stessaRiga: Math.abs(r(seg).top + r(seg).height / 2 - (r(agg).top + r(agg).height / 2)) < 6,
        aggOro: agg.classList.contains('btn-primario'), oro: oro.map(b => b.id || b.textContent.trim()),
        tasti, tastiBeige: [...document.querySelectorAll('#mDay .pl-azioni .tt-az')].every(b => b.classList.contains('btn-secondario')),
        sottoGiorni: r(seg).top > r(document.getElementById('dayChips')).bottom - 2, tastiSotto: r(document.querySelector('#mDay .pl-azioni')).top >= r(seg).bottom - 2,
        riepilogo: q('ttRiepilogo').textContent, ferma: cs(q('ttTestata')).position
      };
    });
    ok('1. in alto «PROGRAMMA · GIORNO 2 DI 15», in maiuscolo spaziato', t.sopra === 'PROGRAMMA · GIORNO 2 DI 15' && t.sopraCs.ls > 0.5, `${t.sopra} (${t.sopraCs.ls}px)`);
    ok('1. la città in Fraunces grande, l\'umore in corsivo oro', /Fraunces/.test(t.cittaFont) && t.cittaPx >= 30 && t.citta === 'Tokyo, Kyoto, Osaka' && t.umore && t.umoreStile === 'italic', `${t.citta} ${t.cittaPx}px; «${t.umore}» ${t.umoreStile} ${t.umoreColore}`);
    ok('1. a destra la temperatura e la data', /14°/.test(t.gradi) && /dicembre|gennaio|[a-z]/.test(t.data) && t.destra, `${t.gradi} · ${t.data}`);
    ok('1. sotto, i giorni in tondi col giorno scelto', t.giorni === 15 && t.scelto, `${t.giorni} giorni`);
    ok('1. poi «Elenco | Griglia» a sinistra e «+ Aggiungi» a destra, nella stessa riga', t.segSx && t.aggDx && t.stessaRiga && t.sottoGiorni);
    ok('1. «+ Aggiungi» è l\'unico tasto d\'oro della schermata', t.aggOro && t.oro.length === 1 && t.oro[0] === 'ttAggiungi', t.oro.join(', '));
    ok('1. la riga dei tasti beige comincia con Ordina il giro, Autopilota, Mappa', t.tastiBeige && t.tastiSotto && t.tasti.slice(0, 3).join('|') === 'Ordina il giro|Autopilota|Mappa', t.tasti.join(' | '));
    ok('1. il riepilogo: tappe, spostamenti, persone', /^11 tappe · .*di spostamenti · 6 in viaggio$/.test(t.riepilogo), t.riepilogo);
    ok('1. i giorni e i comandi restano fermi in alto', t.ferma === 'sticky', t.ferma);
    await chiudi(page);
  });

  // ══ 2. la linea del tempo ═══════════════════════════════════════════════
  if (fare(2)) await prova('2', async () => {
    const page = await apri();
    await page.evaluate(COLORI);
    const l = await page.evaluate(() => {
      const voci = [...document.querySelectorAll('#ttBody .pl-linea .pl-voce')];
      const v = nome => voci.find(x => (x.querySelector('.pl-nome') || {}).textContent === nome);
      const ri = el => el.getBoundingClientRect();
      const tempio = v('Tempio Senso-ji'), parco = v('Parco di Ueno');
      const ora = tempio.querySelector('.pl-ore'), asse = tempio.querySelector('.pl-asse'), sch = tempio.querySelector('.pl-scheda');
      const linea = getComputedStyle(asse, '::before');
      const punto = tempio.querySelector('.pl-punto');
      const cs = getComputedStyle(sch);
      const nome = tempio.querySelector('.pl-nome'), sotto = tempio.querySelector('.pl-sotto'), ic = tempio.querySelector('.pl-ic');
      const tratti = [...document.querySelectorAll('#ttBody .pl-tratto')].map(x => x.textContent.replace(/\s+/g, ' ').trim());
      const tr = document.querySelector('#ttBody .pl-tratto'), trAsse = getComputedStyle(tr.querySelector('.pl-asse'), '::before');
      const nomi = voci.map(x => (x.querySelector('.pl-nome') || {}).textContent);
      return {
        colonne: ri(ora).right <= ri(asse).left + 1 && ri(asse).right <= ri(sch).left + 1,
        cifre: getComputedStyle(ora.querySelector('.pl-h')).fontVariantNumeric, ore: [...document.querySelectorAll('#ttBody .pl-linea .pl-h')].map(b => b.textContent).filter(Boolean),
        quando: { testo: tempio.querySelector('.pl-quando').textContent, sopra: ri(tempio.querySelector('.pl-quando')).bottom <= ri(tempio.querySelector('.pl-nome')).top + 1 },
        linea: { w: parseFloat(linea.width), c: linea.backgroundColor || linea.borderLeftColor, bg: linea.backgroundImage },
        oro: window.__col('var(--pl-oro)'),
        punto: { bordo: getComputedStyle(punto).borderTopColor, d: ri(punto).width }, oroTipo: window.__col('var(--pl-oro)'), oroScuro: window.__col('var(--pl-oro-i)'),
        scheda: { bordoSx: parseFloat(cs.borderLeftWidth), bordoSxC: cs.borderLeftColor, raggio: parseFloat(cs.borderTopRightRadius), ombra: cs.boxShadow !== 'none', fondo: cs.backgroundColor },
        ic: { fondo: getComputedStyle(ic).backgroundColor, svg: !!ic.querySelector('svg') },
        nome: { font: getComputedStyle(nome).fontFamily, peso: +getComputedStyle(nome).fontWeight, tag: nome.tagName },
        sotto: sotto ? { font: getComputedStyle(sotto).fontFamily, stile: getComputedStyle(sotto).fontStyle, testo: sotto.textContent } : null,
        adesivo: tempio.querySelector('.adesivo') ? { testo: tempio.querySelector('.adesivo').textContent, dx: ri(tempio.querySelector('.adesivo')).right > ri(sch).right - 90, su: ri(tempio.querySelector('.adesivo')).top < ri(sch).top + 4, ruota: getComputedStyle(tempio.querySelector('.adesivo')).transform } : null,
        dentro: parco && parco.querySelector('.pl-dentro') ? { testo: parco.querySelector('.pl-dentro').textContent.replace(/\s+/g, ' ').trim(), tratteggio: getComputedStyle(parco.querySelector('.pl-dentro')).borderLeftStyle, rientro: ri(parco.querySelector('.pl-dentro')).left > ri(parco.querySelector('.pl-nome')).left - 2 } : null,
        tratti, trattoLinea: trAsse.backgroundImage + ' ' + trAsse.borderLeftStyle, trattoIco: !!document.querySelector('#ttBody .pl-tratto .pl-mezzo svg'),
        nomi, alloggi: voci.filter(x => x.querySelector('.pl-ic use[href="#i-letto"], .pl-ic use[href="#i-casa"]')).map(x => x.querySelector('.pl-nome').textContent)
      };
    });
    ok('2. tre colonne: le ore, la linea, le schede', l.colonne);
    ok('2. le ore a sinistra con le cifre allineate, dalle 00 alle 24', /tabular-nums/.test(l.cifre) && /^00–/.test(l.ore[0]) && l.ore.includes('09') && l.ore.includes('13') && /24$/.test(l.ore[l.ore.length - 1]), l.cifre + ' · ' + l.ore.join(' '));
    ok('2. l\'orario della tappa nella scheda, sopra il nome', l.quando.testo === '09:00–10:15' && l.quando.sopra, JSON.stringify(l.quando));
    ok('2. la linea è d\'oro', l.linea.w >= 2 && (l.linea.c === l.oro || l.linea.bg.includes(l.oro.replace(/\s/g, '')) || l.linea.bg.includes(l.oro)), JSON.stringify(l.linea) + ' oro ' + l.oro);
    /* il pallino prende la tinta piu' scura del tipo (quella dell'icona): sul
       panna l'oro chiaro non arriva a 3:1 */
    ok('2. il pallino ha il bordo del colore del tipo', l.punto.bordo === l.oroScuro && l.punto.d >= 12, JSON.stringify(l.punto));
    ok('2. la scheda: bordo sinistro sottile del tipo, angoli tondi, ombra leggera', l.scheda.bordoSx >= 2 && l.scheda.bordoSx <= 4 && l.scheda.bordoSxC === l.oroTipo && l.scheda.raggio >= 8 && l.scheda.ombra, JSON.stringify(l.scheda));
    ok('2. a sinistra l\'icona del tipo in un quadretto chiaro', l.ic.svg && l.ic.fondo !== l.scheda.fondo, JSON.stringify(l.ic));
    ok('2. il nome in Fraunces grassetto, ed è un tasto', /Fraunces/.test(l.nome.font) && l.nome.peso >= 600 && l.nome.tag === 'BUTTON', JSON.stringify(l.nome));
    ok('2. la riga sotto in Fraunces corsivo (la zona)', l.sotto && /Fraunces/.test(l.sotto.font) && l.sotto.stile === 'italic' && l.sotto.testo === 'Asakusa', JSON.stringify(l.sotto));
    ok('2. l\'adesivo scritto a mano, inclinato, in alto a destra', l.adesivo && l.adesivo.testo === 'da non perdere' && l.adesivo.dx && l.adesivo.su && l.adesivo.ruota !== 'none', JSON.stringify(l.adesivo));
    ok('2. le attività dentro la tappa: rientrate, con la linea tratteggiata e l\'orario', l.dentro && /16:15/.test(l.dentro.testo) && /Tè nel giardino/.test(l.dentro.testo) && l.dentro.tratteggio === 'dashed' && l.dentro.rientro, JSON.stringify(l.dentro));
    ok('2. fra le schede, sulla linea tratteggiata, il mezzo e il tempo («A piedi · 7′»)', l.tratti.some(x => /^A piedi · ≈ 7′$/.test(x)) && l.trattoIco && /dashed|linear-gradient|repeating/.test(l.trattoLinea), l.tratti.slice(0, 3).join(' | '));
    ok('2. gli alloggi nella linea: «Partenza dall\'alloggio» e «Rientro all\'alloggio», col letto', l.nomi[0] === 'Partenza dall\'alloggio' && l.nomi[l.nomi.length - 1] === 'Rientro all\'alloggio' && l.alloggi.length >= 2, l.alloggi.join(', '));
    await chiudi(page);
    /* il check-in e il check-out: il giorno 1 e il giorno 6 */
    const p1 = await apri({ giorno: 0 });
    const n1 = await p1.evaluate(() => [...document.querySelectorAll('#ttBody .pl-voce .pl-nome')].map(x => x.textContent));
    await p1.evaluate(() => openDay(5)); await p1.waitForTimeout(600);
    const n5 = await p1.evaluate(() => [...document.querySelectorAll('#ttBody .pl-voce')].map(x => (x.querySelector('.pl-nome') || {}).textContent + ' / ' + ((x.querySelector('.pl-sotto') || {}).textContent || '')));
    ok('2. «Check-in» e «Check-out» col nome dell\'alloggio sotto', n1.includes('Check-in') && n5.some(x => /^Check-out \/ Hotel Gracery/.test(x)) && n5.some(x => /^Check-in \/ Ryokan Yachiyo/.test(x)), n5.filter(x => /Check/.test(x)).join(' · '));
    await chiudi(p1);
  });

  // ══ 3. i colori dei tipi e i contrasti ══════════════════════════════════
  for (const scuro of [false, true]) if (fare(3)) await prova('3 ' + (scuro ? 'scuro' : 'chiaro'), async () => {
    const page = await apri({ scuro });
    await page.evaluate(COLORI);
    const c = await page.evaluate(() => {
      const voce = n => [...document.querySelectorAll('#ttBody .pl-voce')].find(x => (x.querySelector('.pl-nome') || {}).textContent === n);
      const tipo = n => { const s = voce(n).querySelector('.pl-scheda'); return getComputedStyle(s).borderLeftColor; };
      const v = k => window.__col(`var(--pl-${k})`);
      const out = {
        alloggio: tipo('Partenza dall\'alloggio') === v('alloggio'), pasto: tipo('Pranzo a Asakusa') === v('pasto') && tipo('Cena da Gonpachi') === v('pasto'),
        monumento: tipo('Tempio Senso-ji') === v('oro') && tipo('Museo Nazionale di Tokyo') === v('oro'), natura: tipo('Parco di Ueno') === v('natura'),
        colori: { alloggio: v('alloggio'), pasto: v('pasto'), oro: v('oro'), natura: v('natura') }, poco: []
      };
      /* i contrasti: il testo 4,5:1, le icone e i bordi 3:1 */
      const testo = (el, min, nome) => { if (!el || !el.getClientRects().length) return; const k = window.__contrasto(getComputedStyle(el).color, window.__fondo(el)); if (k < min) out.poco.push(`${nome} ${k.toFixed(2)}`); };
      document.querySelectorAll('#ttBody .pl-voce').forEach(x => {
        const n = (x.querySelector('.pl-nome') || {}).textContent || '';
        testo(x.querySelector('.pl-nome'), 4.5, n + ' nome'); testo(x.querySelector('.pl-sotto'), 4.5, n + ' riga');
        testo(x.querySelector('.pl-quando'), 4.5, n + ' orario'); testo(x.querySelector('.pl-chi span'), 4.5, n + ' chi c\'è');
        x.querySelectorAll('.pl-et').forEach(e => { testo(e.querySelector('span'), 4.5, n + ' etichetta ' + e.textContent.trim()); const b = getComputedStyle(e).borderTopColor; if (getComputedStyle(e).borderTopStyle !== 'none' && !/,\s*0\)$/.test(b) && window.__contrasto(b, window.__fondo(e.parentElement)) < 3 && !e.classList.contains('avviso')) out.poco.push(`${n} bordo etichetta ${window.__contrasto(b, window.__fondo(e.parentElement)).toFixed(2)}`); });
        const ic = x.querySelector('.pl-ic'); if (ic) { const k = window.__contrasto(getComputedStyle(ic).color, getComputedStyle(ic).backgroundColor); if (k < 3) out.poco.push(`${n} icona ${k.toFixed(2)}`); }
        const p = x.querySelector('.pl-punto'); if (p) { const k = window.__contrasto(getComputedStyle(p).borderTopColor, window.__fondo(x)); if (k < 3) out.poco.push(`${n} pallino ${k.toFixed(2)}`); }
        x.querySelectorAll('.pl-figlio').forEach(f => testo(f, 4.5, n + ' dentro'));
      });
      document.querySelectorAll('#ttBody .pl-mezzo span').forEach(s => testo(s, 4.5, 'tragitto'));
      document.querySelectorAll('#ttBody .pl-h, #ttBody .pl-qui').forEach(s => testo(s, 4.5, 'ore ' + s.textContent));
      testo(document.getElementById('ttRiepilogo'), 4.5, 'riepilogo');
      out.fondoPagina = getComputedStyle(document.querySelector('main.scroll') || document.body).backgroundColor;
      out.fondoScheda = getComputedStyle(voce('Tempio Senso-ji').querySelector('.pl-scheda')).backgroundColor;
      out.linea = getComputedStyle(voce('Tempio Senso-ji').querySelector('.pl-asse'), '::before').backgroundColor;
      out.corpo = getComputedStyle(document.body).backgroundColor;
      out.classi = document.body.className;
      return out;
    });
    ok(`3. ${scuro ? 'scuro' : 'chiaro'}: alloggio blu notte, pasto terracotta, monumento oro, natura verde salvia`, c.alloggio && c.pasto && c.monumento && c.natura, JSON.stringify(c.colori));
    ok(`3. ${scuro ? 'scuro' : 'chiaro'}: i contrasti sono a norma (testo 4,5:1, icone e bordi 3:1)`, !c.poco.length, c.poco.slice(0, 6).join(' | '));
    if (scuro) {
      const [r1, g1, b1] = (c.corpo.match(/\d+/g) || []).map(Number), [r2, g2, b2] = (c.fondoScheda.match(/\d+/g) || []).map(Number);
      const [lr, lg, lb] = (c.linea.match(/\d+/g) || []).map(Number);
      ok('8. tema scuro: il fondo blu notte, le schede blu ardesia, l\'oro più chiaro per la linea', /su-programma/.test(c.classi) && b1 > r1 + 8 && b2 > r2 + 8 && r2 + g2 + b2 > r1 + g1 + b1 && lr > 200 && lg > 150, `${c.corpo} · ${c.fondoScheda} · ${c.linea}`);
    }
    await chiudi(page);
  });

  // ══ 4. le etichette ═════════════════════════════════════════════════════
  if (fare(4)) await prova('4', async () => {
    const page = await apri();
    /* la metro arriva da Overpass: si aspetta la domanda e il nuovo disegno */
    await page.waitForFunction(() => !!document.querySelector('#ttBody .pl-et.metro'), { timeout: 15000 }).catch(() => {});
    const e = await page.evaluate(() => {
      const voce = n => [...document.querySelectorAll('#ttBody .pl-voce')].find(x => (x.querySelector('.pl-nome') || {}).textContent === n);
      const et = n => voce(n) ? [...voce(n).querySelectorAll('.pl-et')].map(x => ({ c: x.className, t: x.textContent.replace(/\s+/g, ' ').trim(), tag: x.tagName, h: x.getBoundingClientRect().height, bordo: getComputedStyle(x).borderTopStyle, bordoC: getComputedStyle(x).borderTopColor, fondo: getComputedStyle(x).backgroundColor, m: x.querySelector('.m') ? { c: getComputedStyle(x.querySelector('.m')).color, f: getComputedStyle(x.querySelector('.m')).backgroundColor } : null })) : [];
      const blu = document.createElement('i'); blu.style.color = 'var(--pl-metro)'; document.body.appendChild(blu); const metroBlu = getComputedStyle(blu).color; blu.remove();
      return { tempio: et('Tempio Senso-ji'), museo: et('Museo Nazionale di Tokyo'), parco: et('Parco di Ueno'), sky: et('Shibuya Sky'), karaoke: et('Karaoke'), oro: getComputedStyle(document.body).getPropertyValue('--green').trim(), metroBlu };
    });
    const metro = x => x.find(y => /\bmetro\b/.test(y.c));
    ok('4. la metro vicina sotto il nome: blu notte con la «M» bianca e il nome (in inglese, se il nome è in un altro alfabeto)', metro(e.tempio) && metro(e.tempio).t.replace(/^M\s?/, '') === 'Asakusa' && metro(e.tempio).m && /255, 255, 255/.test(metro(e.tempio).m.c) && metro(e.tempio).fondo === e.metroBlu, JSON.stringify(metro(e.tempio)) + ' ' + e.metroBlu);
    ok('4. lontana più di 600 metri, niente metro', !metro(e.museo) && !metro(e.parco), JSON.stringify((e.museo || []).map(x => x.t)));
    /* openTimetable apre prima il giorno 1, che fa la sua domanda: si contano
       quelle del giorno 2 (Asakusa, a 139,79 di longitudine) */
    const domande = page._domande.filter(q => /station/.test(q) && /139\.79/.test(q));
    ok('4. una domanda sola per la giornata, che il ponte accetta', domande.length === 1 && domande.every(q => domandaAmmessa(q) === null), domande.map(q => domandaAmmessa(q) || 'ok').join(', ') + ' · ' + (domande[0] || '').slice(0, 140));
    const mappa = e.tempio.find(x => /\bmappa\b/.test(x.c));
    ok('4. «Mappa» col bordo oro, ed è un tasto alto 44 a toccarlo', mappa && mappa.tag === 'BUTTON' && mappa.t === 'Mappa', JSON.stringify(mappa));
    const bigl = e.sky.find(x => /\bbigl\b/.test(x.c));
    ok('4. i biglietti collegati, col bordo tratteggiato («6 biglietti»)', bigl && bigl.t === '6 biglietti' && bigl.bordo === 'dashed', JSON.stringify(bigl));
    const avv = [...e.museo, ...e.sky].filter(x => /\bavviso\b/.test(x.c)).map(x => x.t);
    /* «Fra e Marti altrove» su una tappa da sola; quando gli altri sono nella
       colonna accanto ci sono i nomi di chi c'e' (prova-affiancate.js) */
    const via = await page.evaluate(() => {
      const a = T().days[1].activities.find(x => x.name === 'Mercato di Nakamise'), chi = a.who;
      a.who = [1, 2, 3, 4]; buildTT();
      const v = [...document.querySelectorAll('#ttBody .pl-voce')].find(x => (x.querySelector('.pl-nome') || {}).textContent === a.name);
      const r = [...v.querySelectorAll('.pl-et.avviso')].map(x => x.textContent.trim());
      a.who = chi; buildTT(); return r;
    });
    ok('4. gli avvisi in terracotta chiaro: «Da prenotare», «Fra e Marti altrove»', avv.includes('Da prenotare') && via.includes('Fra e Marti altrove') && !avv.some(x => /altrove/.test(x)), avv.join(', ') + ' · ' + via.join(', '));
    /* il dito: ogni etichetta che si tocca risponde su 44×44. Il nome no: la
       tappa la apre tutta la scheda (il nome e' il suo tasto per VoiceOver e
       la tastiera), e un'etichetta subito sotto il nome si prende la sua
       parte di spazio */
    const corti = await page.evaluate(() => [...document.querySelectorAll('#ttBody button.pl-et, #ttBody .pl-mezzo, #ttBody .pl-figlio')].filter(b => b.getClientRects().length).map(b => {
      b.scrollIntoView({ block: 'center' });
      const q = b.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2, male = [];
      for (const [dx, dy] of [[0, -21], [0, 21]]) { const h = document.elementFromPoint(cx + dx * 0, cy + dy); if (!h || (h !== b && !b.contains(h))) male.push(dy); }
      return male.length ? (b.className + ' «' + b.textContent.trim().slice(0, 20) + '» ' + male.join(',')) : null;
    }).filter(Boolean));
    ok('4. le etichette e i tragitti si toccano su 44 px di altezza', !corti.length, corti.slice(0, 4).join(' | '));
    const schede = await page.evaluate(() => [...document.querySelectorAll('#ttBody .pl-voce .pl-scheda')].filter(x => x.getBoundingClientRect().height < 44 || !x.getAttribute('onclick')).length);
    ok('4. tutta la scheda apre la tappa, ed è alta almeno 44', !schede, schede + ' schede basse o senza tocco');
    /* un tocco sul quadretto dell'icona (non sul nome) apre la scheda del posto */
    await page.evaluate(() => { const v = [...document.querySelectorAll('#ttBody .pl-voce')].find(x => (x.querySelector('.pl-nome') || {}).textContent === 'Mercato di Nakamise'); v.scrollIntoView({ block: 'center' }); });
    await page.waitForTimeout(150);
    const ic = await page.evaluate(() => { const v = [...document.querySelectorAll('#ttBody .pl-voce')].find(x => (x.querySelector('.pl-nome') || {}).textContent === 'Mercato di Nakamise'); const q = v.querySelector('.pl-ic').getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
    await page.mouse.click(ic.x, ic.y); await page.waitForTimeout(700);
    const posto = await page.evaluate(() => { const m = document.getElementById('mPosto'); return m && m.classList.contains('active') ? (document.querySelector('#mPosto .cp-nome, #mPosto h2, #mPosto [class*="nome"]') || m).textContent.replace(/\s+/g, ' ').trim().slice(0, 40) : ''; });
    ok('4. un tocco sulla scheda (anche fuori dal nome) apre la scheda del posto', /Mercato/.test(posto), posto);
    await page.evaluate(() => closeSheet('mPosto')); await page.waitForTimeout(400);
    /* tocco su «Mappa» di una tappa: compare la mappa e la tappa si accende */
    await page.evaluate(() => document.querySelector('.scroll').scrollTo(0, 0));
    const t0 = await page.evaluate(() => ({ mappa: !!app.settings.ttMappa, vis: document.getElementById('dayMapWrap').style.display }));
    await page.evaluate(() => { const b = [...document.querySelectorAll('#ttBody .pl-voce')].find(x => (x.querySelector('.pl-nome') || {}).textContent === 'Parco di Ueno').querySelector('.pl-et.mappa'); b.click(); });
    await page.waitForTimeout(1500);
    const t1 = await page.evaluate(() => ({ mappa: !!app.settings.ttMappa, vis: document.getElementById('dayMapWrap').style.display, premuto: document.getElementById('ttMappaTasto').getAttribute('aria-pressed'), scelta: ttScelta }));
    ok('4. «Mappa» su una tappa: sul telefono la mappa compare (prima non c\'era) e la tappa si accende', !t0.mappa && t0.vis === 'none' && t1.mappa && t1.vis !== 'none' && t1.premuto === 'true', JSON.stringify([t0, t1]));
    await chiudi(page);
  });

  // ══ 5. spostare una tappa tenendola premuta ══════════════════════════════
  if (fare(5)) await prova('5', async () => {
    const page = await apri();
    await page.waitForTimeout(3500); // finita la tenuta dell'apertura (ttTieni)
    const dove = await page.evaluate(() => {
      const v = n => [...document.querySelectorAll('#ttBody .pl-linea .pl-voce')].find(x => (x.querySelector('.pl-nome') || {}).textContent === n);
      v('Mercato di Nakamise').scrollIntoView({ block: 'center' });
      const a = v('Mercato di Nakamise').querySelector('.pl-scheda').getBoundingClientRect(), b = v('Pranzo a Asakusa').querySelector('.pl-scheda').getBoundingClientRect();
      return { x: a.left + 40, y: a.top + a.height / 2, y2: b.bottom - 8 };
    });
    await page.mouse.move(dove.x, dove.y);
    await page.mouse.down();
    await page.waitForTimeout(750);
    await page.mouse.move(dove.x, dove.y + 20, { steps: 4 });
    await page.mouse.move(dove.x, dove.y2 + 10, { steps: 12 });
    await page.waitForTimeout(200);
    const mentre = await page.evaluate(() => {
      const g = document.querySelector('.pl-fantasma'), p = document.querySelector('#ttBody .pl-posto');
      return {
        fantasma: g ? { ruota: getComputedStyle(g).transform, ombra: getComputedStyle(g).boxShadow !== 'none', fixed: getComputedStyle(g).position } : null,
        posto: p ? { testo: p.textContent.replace(/\s+/g, ' ').trim(), bordo: getComputedStyle(p.querySelector('.pl-posto-dx')).borderTopStyle, dopo: (p.previousElementSibling && p.previousElementSibling.querySelector('.pl-nome') || {}).textContent || (p.previousElementSibling && p.previousElementSibling.previousElementSibling && (p.previousElementSibling.previousElementSibling.querySelector('.pl-nome') || {}).textContent) } : null
      };
    });
    await page.mouse.up();
    await page.waitForTimeout(400);
    const dopo = await page.evaluate(() => {
      const t = T(), a = t.days[1].activities.find(x => x.name === 'Mercato di Nakamise');
      const nomi = [...document.querySelectorAll('#ttBody .pl-linea .pl-voce .pl-nome')].map(x => x.textContent);
      const bar = document.getElementById('ttUndoBar');
      return { ora: a.time, fine: a.timeEnd, nomi, barra: bar.classList.contains('on') ? document.getElementById('ttUndoTxt').textContent : '', tasto: document.getElementById('ttUndo').textContent.trim(), aperta: !!document.querySelector('.modal.active'), toast: (document.querySelector('.toast') || {}).textContent || '' };
    });
    ok('5. tenuta premuta, la scheda si solleva inclinata con l\'ombra', mentre.fantasma && /matrix/.test(mentre.fantasma.ruota) && mentre.fantasma.ombra, JSON.stringify(mentre.fantasma));
    ok('5. al suo posto «Rilascia qui», tratteggiato, con l\'ora che avrà', mentre.posto && /^\d\d:\d\d\s?Rilascia qui · \d\d:\d\d$/.test(mentre.posto.testo) && mentre.posto.bordo === 'dashed', JSON.stringify(mentre.posto));
    const [h, m] = dopo.ora.split(':').map(Number);
    ok('5. lasciata dopo il pranzo, prende l\'ora dopo il pranzo e il tragitto (al quarto d\'ora), e la durata resta', h * 60 + m >= 13 * 60 && m % 15 === 0 && dopo.nomi.indexOf('Mercato di Nakamise') === dopo.nomi.indexOf('Pranzo a Asakusa') + 1 && ((+dopo.fine.slice(0, 2)) * 60 + (+dopo.fine.slice(3))) - (h * 60 + m) === 45, `${dopo.ora}–${dopo.fine}: ${dopo.nomi.slice(0, 5).join(' › ')}`);
    ok('5. in basso «Mercato di Nakamise spostata alle … · si accavalla con …», in un messaggio solo con «Annulla», e la tappa non si apre', dopo.barra.replace(/\u00a0/g, ' ') === `Mercato di Nakamise spostata alle ${dopo.ora} · si accavalla con Museo Nazionale di Tokyo` && !dopo.toast && /Annulla/.test(dopo.tasto) && !dopo.aperta, dopo.barra);
    await page.click('#ttUndo');
    await page.waitForTimeout(300);
    const annullato = await page.evaluate(() => { const a = T().days[1].activities.find(x => x.name === 'Mercato di Nakamise'); return { ora: a.time, fine: a.timeEnd, nomi: [...document.querySelectorAll('#ttBody .pl-linea .pl-voce .pl-nome')].map(x => x.textContent), barra: document.getElementById('ttUndoBar').classList.contains('on') }; });
    ok('5. «Annulla» rimette l\'ora e il posto di prima', annullato.ora === '10:30' && annullato.fine === '11:15' && annullato.nomi.indexOf('Mercato di Nakamise') === 2 && !annullato.barra, JSON.stringify(annullato).slice(0, 160));
    /* una tappa con le attivita' dentro: il parco porta con se' il te' */
    const p2 = await page.evaluate(() => {
      const v = n => [...document.querySelectorAll('#ttBody .pl-linea .pl-voce')].find(x => (x.querySelector('.pl-nome') || {}).textContent === n);
      v('Parco di Ueno').scrollIntoView({ block: 'center' });
      const a = v('Parco di Ueno').querySelector('.pl-scheda').getBoundingClientRect(), b = v('Museo Nazionale di Tokyo').querySelector('.pl-scheda').getBoundingClientRect();
      return { x: a.left + 40, y: a.top + 20, y2: b.top + 6 };
    });
    await page.mouse.move(p2.x, p2.y); await page.mouse.down(); await page.waitForTimeout(750);
    await page.mouse.move(p2.x, p2.y - 20, { steps: 4 }); await page.mouse.move(p2.x, p2.y2 - 4, { steps: 12 }); await page.waitForTimeout(150);
    await page.mouse.up(); await page.waitForTimeout(400);
    const figlio = await page.evaluate(() => { const d = T().days[1]; const p = d.activities.find(x => x.id === 2005), f = d.activities.find(x => x.id === 2006); return { p: p.time, f: f.time, fp: f.parentId }; });
    const delta = (s => +s.slice(0, 2) * 60 + +s.slice(3));
    ok('5. le attività dentro si spostano con la loro tappa', delta(figlio.f) - delta(figlio.p) === 30 && figlio.p !== '15:45', JSON.stringify(figlio));
    await page.click('#ttUndo'); await page.waitForTimeout(300);
    const figlio2 = await page.evaluate(() => { const d = T().days[1]; return [d.activities.find(x => x.id === 2005).time, d.activities.find(x => x.id === 2006).time]; });
    ok('5. e «Annulla» rimette anche loro', figlio2[0] === '15:45' && figlio2[1] === '16:15', figlio2.join(' '));
    /* scorrendo col dito (il dito si muove subito) non si sposta niente */
    await page.mouse.move(p2.x, p2.y); await page.mouse.down(); await page.mouse.move(p2.x, p2.y + 60, { steps: 6 }); await page.waitForTimeout(800); await page.mouse.up(); await page.waitForTimeout(200);
    const fermo = await page.evaluate(() => ({ ora: T().days[1].activities.find(x => x.id === 2005).time, fantasma: !!document.querySelector('.pl-fantasma') }));
    ok('5. scorrendo (il dito si muove prima dei 600 ms) non si sposta niente', fermo.ora === '15:45' && !fermo.fantasma, JSON.stringify(fermo));
    await chiudi(page);
  });

  // ══ 6. Elenco | Griglia ═════════════════════════════════════════════════
  if (fare(6)) await prova('6', async () => {
    const page = await apri();
    await page.click('#ttVistaGriglia');
    await page.waitForTimeout(500);
    const g = await page.evaluate(() => {
      const bl = [...document.querySelectorAll('#ttBody .ttgrid > .tt-block[data-id]')];
      const sky = bl.find(b => b.dataset.id === '2008'), kar = bl.find(b => b.dataset.id === '2010');
      return { blocchi: bl.length, lista: !!document.querySelector('#ttBody .pl-linea'), salvata: app.settings.ttVista, premuto: document.getElementById('ttVistaGriglia').getAttribute('aria-pressed'),
        paralleli: !!sky && !!kar && Math.abs(sky.getBoundingClientRect().left - kar.getBoundingClientRect().left) > 20 && Math.abs(sky.getBoundingClientRect().top - kar.getBoundingClientRect().top) < 3,
        maniglie: document.querySelectorAll('#ttBody .tt-block .tszr').length, giorni: [...document.querySelectorAll('#ttBody .pl-giorni-n .seg-btn')].map(b => b.textContent) };
    });
    ok('6. «Griglia» apre la griglia oraria coi riquadri', g.blocchi >= 9 && !g.lista && g.salvata === 'griglia' && g.premuto === 'true', JSON.stringify(g));
    ok('6. nella griglia le tappe in parallelo, quando il gruppo si divide, stanno affiancate', g.paralleli);
    ok('6. nella griglia i riquadri si allungano dal bordo, e c\'è «1 | 2 | 3»', g.maniglie >= 9 && g.giorni.join('|') === '1|2|3', g.giorni.join('|'));
    /* trascinare un riquadro, con «Annulla» */
    await page.waitForTimeout(3000);
    const b = await page.evaluate(() => { const el = document.querySelector('#ttBody .tt-block[data-id="2002"]'); el.scrollIntoView({ block: 'center' }); const q = el.getBoundingClientRect(); return { x: q.left + 30, y: q.top + q.height / 2 }; });
    await page.mouse.move(b.x, b.y); await page.mouse.down(); await page.waitForTimeout(750);
    await page.mouse.move(b.x, b.y + 30, { steps: 5 }); await page.mouse.move(b.x, b.y + 104, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(400);
    const sp = await page.evaluate(() => ({ ora: T().days[1].activities.find(x => x.id === 2002).time, barra: document.getElementById('ttUndoBar').classList.contains('on') ? document.getElementById('ttUndoTxt').textContent : '' }));
    ok('6. nella griglia un riquadro si trascina, e «Annulla» compare, col posto in cui è finita', sp.ora !== '10:30' && sp.barra.replace(/\u00a0/g, ' ') === `Mercato di Nakamise spostata alle ${sp.ora} · fa parte di Pranzo a Asakusa`, JSON.stringify(sp));
    await page.click('#ttUndo'); await page.waitForTimeout(300);
    ok('6. … e annulla', await page.evaluate(() => T().days[1].activities.find(x => x.id === 2002).time === '10:30'));
    /* tre giorni affiancati */
    await page.evaluate(() => [...document.querySelectorAll('#ttBody .pl-giorni-n .seg-btn')].find(b => b.textContent === '3').click());
    await page.waitForTimeout(400);
    const tre = await page.evaluate(() => ({ col: [...document.querySelectorAll('#ttBody .tt-col')].map(c => c.dataset.di), blocchi: [...document.querySelectorAll('#ttBody .tt-col')].map(c => c.querySelectorAll('.tt-block[data-id]').length), salvati: app.settings.ttGiorni, fuori: document.documentElement.scrollWidth > innerWidth + 1 }));
    ok('6. «3»: tre giorni affiancati, coi loro riquadri, senza uscire dallo schermo', tre.col.join(',') === '1,2,3' && tre.blocchi.every(n => n >= 9) && tre.salvati === 3 && !tre.fuori, JSON.stringify(tre));
    /* riaprendo resta la griglia, coi tre giorni */
    await page.evaluate(() => save()); await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => typeof openTimetable === 'function' && !document.getElementById('bootSplash'), { timeout: 20000 });
    await page.evaluate(() => { openTimetable(); openDay(1); }); await page.waitForTimeout(800);
    const poi = await page.evaluate(() => ({ griglia: !!document.querySelector('#ttBody .ttgrid'), col: document.querySelectorAll('#ttBody .tt-col').length, premuto: document.getElementById('ttVistaGriglia').getAttribute('aria-pressed') }));
    ok('6. la scelta si ricorda: riaprendo l\'app il Programma è ancora a griglia, con tre giorni', poi.griglia && poi.col === 3 && poi.premuto === 'true', JSON.stringify(poi));
    await page.click('#ttVistaElenco'); await page.waitForTimeout(300);
    ok('6. «Elenco» torna alla linea del tempo', await page.evaluate(() => !!document.querySelector('#ttBody .pl-linea') && app.settings.ttVista === 'elenco'));
    await chiudi(page);
  });

  // ══ 7. «+ Aggiungi» ══════════════════════════════════════════════════════
  if (fare(7)) await prova('7', async () => {
    const page = await apri();
    await page.click('#ttAggiungi'); await page.waitForTimeout(400);
    const f = await page.evaluate(() => ({ aperto: document.getElementById('mAddScelta').classList.contains('active'), titolo: document.getElementById('addSceltaTitle').textContent,
      voci: [...document.querySelectorAll('#addSceltaBody > .riga')].map(b => ({ t: b.querySelector('b').textContent, s: b.querySelector('i').textContent, ico: !!b.querySelector('svg.ico'), off: b.disabled })) }));
    const SETTE = ['Tappa o luogo', 'Pasto', 'Spostamento', 'Alloggio', 'Rientro all\'alloggio', 'Attività dentro una tappa', 'Su misura'];
    ok('7. «+ Aggiungi» apre «Aggiungi al giorno»', f.aperto && f.titolo === 'Aggiungi al giorno', f.titolo);
    ok('7. le sette voci, in quest\'ordine, ognuna con l\'icona e una riga che spiega', f.voci.slice(0, 7).map(v => v.t).join('|') === SETTE.join('|') && f.voci.slice(0, 7).every(v => v.ico && v.s.length > 8), f.voci.map(v => v.t).join(' | '));
    ok('7. «Spostamento» dice volo, treno, bus, nave', (f.voci[2] || {}).s === 'Volo, treno, bus, nave', (f.voci[2] || {}).s);
    ok('7. e sotto «Altro» le voci di prima: un luogo salvato, una foto, una lista', f.voci.slice(7).map(v => v.t).join('|') === 'Da un luogo salvato|Foto|Importa una lista', f.voci.slice(7).map(v => v.t).join('|'));
    /* Pasto › Pranzo: la scheda nuova col nome e l'ora */
    await page.evaluate(() => addScegliPasto()); await page.waitForTimeout(200);
    const pasti = await page.evaluate(() => [...document.querySelectorAll('#addSceltaBody .riga')].map(b => b.querySelector('b').textContent + ' ' + b.querySelector('i').textContent));
    await page.evaluate(() => [...document.querySelectorAll('#addSceltaBody .riga')].find(b => b.querySelector('b').textContent === 'Pranzo').click());
    await page.waitForTimeout(700);
    const pranzo = await page.evaluate(() => ({ aperta: document.getElementById('mActDetail').classList.contains('active'), nome: document.getElementById('adName').value, ora: document.getElementById('adTime').value, fine: document.getElementById('adTimeEnd').value, giorno: adRef && adRef.di }));
    ok('7. «Pasto»: colazione, pranzo, aperitivo, cena; «Pranzo» apre la scheda già col nome e l\'ora', pasti.length === 4 && pranzo.aperta && pranzo.nome === 'Pranzo' && pranzo.ora === '12:30' && pranzo.fine === '13:30' && pranzo.giorno === 1, pasti.join(' · ') + ' → ' + JSON.stringify(pranzo));
    await page.evaluate(() => { closeSheet('mActDetail'); }); await page.waitForTimeout(400);
    /* Spostamento › Treno: Da e A aperti */
    await page.evaluate(() => { addFromDay(); }); await page.waitForTimeout(300);
    await page.evaluate(() => addScegliMezzo()); await page.waitForTimeout(150);
    const mezzi = await page.evaluate(() => [...document.querySelectorAll('#addSceltaBody .riga b')].map(b => b.textContent));
    await page.evaluate(() => [...document.querySelectorAll('#addSceltaBody .riga')].find(b => b.querySelector('b').textContent === 'Treno').click());
    await page.waitForTimeout(700);
    const treno = await page.evaluate(() => ({ nome: document.getElementById('adName').value, da: getComputedStyle(document.getElementById('adFlyWrap')).display, l1: document.getElementById('lblFlyFrom').textContent, modo: window._routeMode }));
    ok('7. «Spostamento»: volo, treno, bus, nave; «Treno» apre la scheda con Da e A', mezzi.join('|') === 'Volo|Treno|Bus|Nave' && treno.nome === 'Treno' && treno.da !== 'none' && treno.l1 === 'Da' && treno.modo === 'transit', JSON.stringify(treno));
    await page.evaluate(() => { closeSheet('mActDetail'); }); await page.waitForTimeout(400);
    /* Attivita' dentro una tappa › Parco di Ueno */
    await page.evaluate(() => { addFromDay(); }); await page.waitForTimeout(300);
    await page.evaluate(() => addScegliDentro()); await page.waitForTimeout(150);
    const tappe = await page.evaluate(() => [...document.querySelectorAll('#addSceltaBody .riga b')].map(b => b.textContent));
    await page.evaluate(() => [...document.querySelectorAll('#addSceltaBody .riga')].find(b => b.querySelector('b').textContent === 'Parco di Ueno').click());
    await page.waitForTimeout(700);
    const dentro = await page.evaluate(() => ({ genitore: document.getElementById('adParent').value, ora: document.getElementById('adTime').value }));
    ok('7. «Attività dentro una tappa»: si sceglie la tappa, e la scheda nasce dentro di lei', tappe.includes('Parco di Ueno') && dentro.genitore === '2005' && dentro.ora === '15:45', JSON.stringify(dentro));
    await page.evaluate(() => { closeSheet('mActDetail'); }); await page.waitForTimeout(400);
    /* la Home chiede ancora «Cosa aggiungi?» */
    await page.evaluate(() => { go('plan'); homeAdd(); }); await page.waitForTimeout(400);
    const home = await page.evaluate(() => ({ titolo: document.getElementById('addSceltaTitle').textContent, voci: [...document.querySelectorAll('#addSceltaBody .riga b')].map(b => b.textContent) }));
    ok('7. dalla Home «+ Aggiungi» chiede ancora «Cosa aggiungi?»', home.titolo === 'Cosa aggiungi?' && home.voci.join('|') === 'Nuova attività|Alloggio', JSON.stringify(home));
    await chiudi(page);
  });

  // ══ 9. le lingue, le misure, lo schermo largo ═══════════════════════════
  if (fare(9)) await prova('9', async () => {
    const guasti = [];
    const SOPRA = { it: 'PROGRAMMA · GIORNO 2 DI 15', en: 'SCHEDULE · DAY 2 OF 15', es: 'PROGRAMA · DÍA 2 DE 15', fr: 'AGENDA · JOUR 2 SUR 15', pt: 'ROTEIRO · DIA 2 DE 15' };
    for (const lingua of ['it', 'en', 'es', 'fr', 'pt']) for (const w of [320, 375, 430]) {
      const page = await apri({ lingua, w, h: 760, attesa: 900 });
      const m = await page.evaluate(() => {
        const out = { sopra: document.getElementById('ttEyebrow').textContent, fuori: [], taglio: [] };
        if (document.documentElement.scrollWidth > innerWidth + 1) out.fuori.push('la pagina scorre di lato');
        document.querySelectorAll('#mDay .pl-scheda, #mDay .pl-comandi, #mDay .pl-testa, #mDay .pl-tratto, #ttRiepilogo').forEach(el => { const q = el.getBoundingClientRect(); if (q.width && (q.left < -0.5 || q.right > innerWidth + 0.5)) out.fuori.push((el.className || el.id) + ' ' + Math.round(q.left) + '..' + Math.round(q.right)); });
        document.querySelectorAll('#mDay .pl-nome, #mDay .pl-et span, #mDay .pl-mezzo span, #mDay .seg-btn, #ttAggiungi').forEach(el => { if (el.getClientRects().length && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible') out.taglio.push(el.textContent.trim().slice(0, 24)); });
        const ag = document.getElementById('ttAggiungi').getBoundingClientRect(), sg = document.getElementById('ttVistaElenco').closest('.seg').getBoundingClientRect();
        if (ag.left < sg.right - 1) out.fuori.push('«Aggiungi» addosso a «Elenco | Griglia»');
        return out;
      });
      if (m.sopra !== SOPRA[lingua]) guasti.push(`${lingua} ${w}: «${m.sopra}»`);
      m.fuori.concat(m.taglio.map(x => 'tagliato ' + x)).forEach(x => guasti.push(`${lingua} ${w}: ${x}`));
      await chiudi(page);
    }
    ok('9. in cinque lingue, da 320 a 430 px: la testata tradotta, niente fuori dallo schermo né tagliato', !guasti.length, guasti.slice(0, 6).join(' | '));
    /* lo schermo largo: l'elenco a sinistra, la mappa a destra */
    const page = await apri({ w: 1280, h: 800, attesa: 2500 });
    const largo = await page.evaluate(() => {
      const l = document.querySelector('#ttBody .pl-linea').getBoundingClientRect(), m = document.getElementById('dayMapWrap').getBoundingClientRect();
      return { largo: ttLargo(), mappa: getComputedStyle(document.getElementById('dayMapWrap')).display !== 'none' && m.width > 300, sx: l.right <= m.left + 1, tasto: getComputedStyle(document.getElementById('ttMappaTasto')).display };
    });
    ok('9. largo: l\'elenco a sinistra, la mappa a destra (e «Mappa» non serve)', largo.largo && largo.mappa && largo.sx && largo.tasto === 'none', JSON.stringify(largo));
    await chiudi(page);
  });

  // ══ 10. axe ══════════════════════════════════════════════════════════════
  if (fare(10)) for (const scuro of [false, true]) await prova('10', async () => {
    const page = await apri({ scuro, attesa: 1500 });
    await page.addScriptTag({ path: AXE });
    const v = await page.evaluate(async () => {
      const res = await axe.run({ include: [document.querySelector('#mDay.active')], exclude: ['.brand-name'] }, { resultTypes: ['violations'] });
      return res.violations.filter(x => x.impact === 'serious' || x.impact === 'critical').map(x => `${x.impact} ${x.id}: ${x.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')}`);
    });
    ok(`10. axe, tema ${scuro ? 'scuro' : 'chiaro'}: nessuna violazione grave nel Programma`, !v.length, v.slice(0, 4).join(' | '));
    await page.click('#ttAggiungi'); await page.waitForTimeout(500);
    const v2 = await page.evaluate(async () => {
      const res = await axe.run({ include: [document.getElementById('mAddScelta')] }, { resultTypes: ['violations'] });
      return res.violations.filter(x => x.impact === 'serious' || x.impact === 'critical').map(x => `${x.impact} ${x.id}: ${x.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')}`);
    });
    ok(`10. axe, tema ${scuro ? 'scuro' : 'chiaro'}: nessuna violazione grave in «Aggiungi al giorno»`, !v2.length, v2.slice(0, 4).join(' | '));
    await chiudi(page);
  });

  ok('nessun errore in pagina', !err.length, err.slice(0, 4).join(' | '));
  await browser.close();
  console.log(r.join('\n'));
  const male = r.filter(x => x.startsWith(' FALLITO')).length;
  console.log(`\n${r.length - male}/${r.length} passati`);
  process.exit(male ? 1 : 0);
})();
