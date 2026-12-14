/* LE MAPPE ORDINATE ANCHE DA LONTANO (dicembre 2026, «I GRUPPI SULLA MAPPA»).

   Nel viaggio in Giappone, giorno 2, allontanando la mappa fino al globo i
   segnaposto numerati, i tempi di spostamento, il letto dell'alloggio e i
   tondi dei compagni finivano uno sopra l'altro. Qui, con un viaggio uguale
   (dieci tappe in un giorno a Tokyo, il rientro all'alloggio, sei persone):
   1. Oggi, come si apre: nessun segno sopra un altro, niente sotto la
      testata («6 in viaggio», la citta', il meteo, «Tutto il viaggio»), il
      tasto della posizione, la citazione o le schede-foto;
   2. Oggi allontanando la mappa passo passo fino al globo: mai due segni
      uno sopra l'altro, mai niente sotto quello che sta sopra; al globo un
      segno solo, «11 tappe» col letto (l'alloggio e' dentro), col nome per
      VoiceOver; i cartellini dei mezzi spariti;
   3. il tocco sul gruppo avvicina la mappa, e i segni tornano separati;
      spostando la giornata sotto la testata niente le resta sotto;
   4. il tema scuro e un'altra lingua (francese: «11 étapes»);
   5. il Programma: da lontano un gruppo solo con l'alloggio dentro, niente
      sotto il tasto della posizione o «Tutto il viaggio», il tocco avvicina;
   6. Tutto il viaggio: da lontano i gruppi contano tutte le tappe e gli
      alloggi, nessun segno sopra un altro o sotto i comandi; il tocco
      avvicina; quattro tappe nello stesso posto aprono il loro elenco, e
      una riga apre la tappa;
   7. quello che sopra la mappa cambia dopo l'inquadratura (la citazione
      che si allunga, l'avviso): la mappa si rifa' finche' nessuno l'ha
      mossa, e nessuna tappa resta sotto;
   8. nessun errore in pagina.

   Sul codice di prima non passa: i segni restano uno sopra l'altro e il
   gruppo non c'e'. */
const { apriBrowser } = require('./browser');
const { apriPagina, giornoA, iso } = require('./schermate');

const r = [], errori = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const scelte = process.argv.slice(2).map(Number).filter(Boolean);
const fai = n => !scelte.length || scelte.includes(n);
const prova = async (nome, fn) => { try { await fn(); } catch (e) { ok(nome, false, 'si è fermata: ' + String(e && e.message || e).split('\n')[0]); } };
const aspetta = (p, fn, arg, ms = 10000) => p.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
const pronta = (p, nome) => aspetta(p, n => { const m = window.eval(n); return !!m && m._g && m._g.pronta && m.loaded(); }, nome, 15000);

/* ── il viaggio: Giappone, 15 giorni, oggi il secondo ───────────────────── */
const D = Array.from({ length: 15 }, (x, i) => iso(giornoA(i - 1)));
const att = (id, name, time, lat, lng, extra = {}) => Object.assign({ id, name, time, timeEnd: '', lat, lng, who: [1, 2, 3, 4, 5, 6], completed: false, type: 'outdoor', booking: { needed: false, done: false }, notes: '' }, extra);
const HOTEL = { id: 5, name: 'Hotel Gracery', tipo: 'hotel', lat: 35.6950, lng: 139.7020, address: 'Shinjuku, Tokyo', checkIn: D[0], checkOut: D[4] };
const MUSEO = [35.7188, 139.7765];
const GIAPPONE = {
  id: 1, name: 'Giappone 26', destination: 'Tokyo', currency: 'JPY', status: 'open', start: D[0], end: D[14],
  participants: ['Zelda', 'Yuri', 'Ximena', 'Wanda', 'Vito', 'Ugo'].map((n, i) => Object.assign({ id: i + 1, name: n }, i ? {} : { isMe: true })),
  guests: [], pois: [], expenses: [], tickets: [], hotels: [HOTEL], weather: {}, createdAt: 1, suggested: [],
  days: D.map((d, i) => ({ id: 'd' + i, date: d, title: '', activities: [] }))
};
GIAPPONE.days[1].activities = [
  att(101, 'Tsukiji', '08:00', 35.6655, 139.7707), att(102, 'Senso-ji', '09:30', 35.7148, 139.7967),
  att(103, 'Nakamise', '10:30', 35.7116, 139.7964), att(104, 'Tokyo Skytree', '11:30', 35.7101, 139.8107),
  att(105, 'Ueno Park', '13:00', 35.7156, 139.7745), att(106, 'Ameyoko', '14:00', 35.7101, 139.7745),
  att(107, 'Akihabara', '15:30', 35.6984, 139.7731), att(108, 'Palazzo Imperiale', '17:00', 35.6852, 139.7528),
  att(109, 'Shibuya Crossing', '18:30', 35.6595, 139.7005), att(110, 'Omoide Yokocho', '20:00', 35.6930, 139.6995),
  att(111, 'Rientro all\'alloggio', '21:30', HOTEL.lat, HOTEL.lng, { alloggio: 'rientro' })];
/* il giorno dopo: quattro tappe nello stesso museo, e due fuori */
GIAPPONE.days[2].activities = [
  att(201, 'Museo nazionale', '09:00', MUSEO[0], MUSEO[1]), att(202, 'Galleria Horyuji', '10:00', MUSEO[0], MUSEO[1]),
  att(203, 'Giardino del museo', '11:00', MUSEO[0], MUSEO[1]), att(204, 'Caffè del museo', '12:00', MUSEO[0], MUSEO[1]),
  att(205, 'Yanaka', '14:00', 35.7270, 139.7660), att(206, 'Nezu', '16:00', 35.7203, 139.7608)];
/* il quarto giorno: tre tappe, quella piu' a sud sulla riga in basso, a
   destra della citazione corta e sotto quella lunga (prova 7) */
GIAPPONE.days[3].activities = [
  att(301, 'Nord-ovest', '09:00', 35.7200, 139.7000), att(302, 'Nord-est', '11:00', 35.7200, 139.8000), att(303, 'Sud-est', '14:00', 35.6800, 139.7800)];
const TAPPE_OGGI = GIAPPONE.days[1].activities.length;

/* ── quello che si vede, misurato nella pagina ─────────────────────────────
   Per ogni mappa: i suoi segni (il tondo di una tappa come tondo, il resto
   come riquadro), quelli a vista e dentro la mappa, e quello che le sta
   sopra (le scritte della testata per quanto sono lunghe davvero). */
const guarda = (p, quale) => p.evaluate(quale => {
  const testo = el => { const g = document.createRange(); g.selectNodeContents(el); return g.getBoundingClientRect(); };
  const MAPPE = {
    oggi: { box: '#homeMap',
      pezzi: [['.og-spilla', '.sp-foto', 'tondo', 'tappa'], ['.og-casa', 'i', 'tondo', 'alloggio'], ['.og-mezzo', null, 'riquadro', 'mezzo'], ['.g-gruppo-m', '.pin-gruppo', 'riquadro', 'gruppo']],
      sopra: () => {
        const pal = document.querySelector('#plan .og-palco');
        return [...pal.querySelectorAll('.og-testa .og-occhiello,.og-testa .hh-city,.og-testa .hh-mood,.og-testa .hh-meta')].map(e => ['testata', testo(e)])
          .concat([...pal.querySelectorAll('.og-testa .og-gradi,#ogTutto,#locateFabHome,.og-tappe .stampa,.og-tappe .og-chiave,#homeMap .g-angolo .g-diritti')].map(e => [e.id || e.className.split(' ')[0], e.getBoundingClientRect()]));
      } },
    programma: { box: '#dayMap',
      pezzi: [['.g-segno.pin', null, 'tondo', 'tappa'], ['.g-albergo', '.vm-casa', 'riquadro', 'alloggio'], ['.g-gruppo-m', '.pin-gruppo', 'riquadro', 'gruppo']],
      sopra: () => [...document.querySelectorAll('#locateFabDay,#dayMapWrap > .chip.mappa-tutto,#dayMap .g-angolo .g-diritti')].map(e => [e.id || e.className.split(' ')[0], e.getBoundingClientRect()]) },
    viaggio: { box: '#vmMappa',
      pezzi: [['.g-vm:not(.g-gruppo-m)', '.vm-pin', 'tondo', 'tappa'], ['.g-albergo', '.vm-casa', 'riquadro', 'alloggio'], ['.g-gruppo-m', '.pin-gruppo', 'riquadro', 'gruppo']],
      sopra: () => [...document.querySelectorAll('#vmMappa .maplibregl-ctrl-group,#vmMappa .g-angolo .g-diritti')].map(e => ['comandi', e.getBoundingClientRect()]) }
  };
  const M = MAPPE[quale], box = document.querySelector(M.box).getBoundingClientRect();
  const segni = [];
  M.pezzi.forEach(([sel, dentro, forma, tipo]) => document.querySelectorAll(M.box + ' ' + sel).forEach(el => {
    const v = dentro ? el.querySelector(dentro) : el; if (!v) return;
    if (getComputedStyle(v).visibility !== 'visible' || Number(getComputedStyle(el.closest('.maplibregl-marker') || el).opacity) < .5) return;
    const q = v.getBoundingClientRect();
    if (!q.width || q.right < box.left || q.left > box.right || q.bottom < box.top || q.top > box.bottom) return;
    const s = forma === 'tondo' ? { t: 'tondo', x: q.left + q.width / 2, y: q.top + q.height / 2, r: q.width / 2 } : { t: 'riquadro', x0: q.left, y0: q.top, x1: q.right, y1: q.bottom };
    s.tipo = tipo; s.nome = el.getAttribute('aria-label') || el.textContent.trim();
    if (tipo === 'gruppo') { s.tappe = Number(v.dataset.tappe); s.alloggi = Number(v.dataset.alloggi); }
    segni.push(s);
  }));
  const rq = s => s.t === 'tondo' ? { x0: s.x - s.r, y0: s.y - s.r, x1: s.x + s.r, y1: s.y + s.r } : s;
  const tocca = (a, b) => {
    if (a.t === 'tondo' && b.t === 'tondo') return Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r - 1;
    if (a.t === 'tondo' || b.t === 'tondo') {
      const c = a.t === 'tondo' ? a : b, q = a.t === 'tondo' ? b : a;
      const px = Math.max(q.x0, Math.min(c.x, q.x1)), py = Math.max(q.y0, Math.min(c.y, q.y1));
      return Math.hypot(c.x - px, c.y - py) < c.r - 1;
    }
    return Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1;
  };
  const sopra = M.sopra().filter(([, q]) => q.width && q.height);
  const sotto = (s, q) => { if (s.t === 'tondo') { const px = Math.max(q.left, Math.min(s.x, q.right)), py = Math.max(q.top, Math.min(s.y, q.bottom)); return Math.hypot(s.x - px, s.y - py) < s.r - .5; }
    return Math.min(s.x1, q.right) - Math.max(s.x0, q.left) > .5 && Math.min(s.y1, q.bottom) - Math.max(s.y0, q.top) > .5; };
  const coppie = [], coperti = [];
  for (let i = 0; i < segni.length; i++) for (let j = i + 1; j < segni.length; j++) if (tocca(segni[i], segni[j])) coppie.push(`${segni[i].tipo} «${segni[i].nome.slice(0, 24)}» × ${segni[j].tipo} «${segni[j].nome.slice(0, 24)}»`);
  segni.forEach(s => sopra.forEach(([n, q]) => { if (sotto(s, q)) coperti.push(`${s.tipo} «${s.nome.slice(0, 24)}» sotto ${n}`); }));
  const m = window.eval({ oggi: 'homeMapObj', programma: 'dayMapObj', viaggio: 'vmMappa' }[quale]);
  return { zoom: m ? Math.round(m.getZoom() * 100) / 100 : null, segni: segni.map(s => ({ tipo: s.tipo, nome: s.nome, tappe: s.tappe, alloggi: s.alloggi, ...rq(s) })), coppie, coperti };
}, quale);

/* lo zoom di una mappa, senza toccare il resto della camera (inclinazione,
   margini): come le due dita */
const zoom = async (p, nome, z) => { await p.evaluate(([n, z]) => window.eval(n).jumpTo({ zoom: z }), [nome, z]); await p.waitForTimeout(250); };
/* il tocco del dito su un gruppo a vista (quelli sotto un tasto sono
   nascosti, e restano nella pagina): al centro del suo segno */
const toccaGruppo = async (p, box) => {
  /* la mappa a schermo, come la porterebbe il dito (il Programma di un
     giorno in corso si apre sulla tappa in corso, sotto la mappa): il dito
     si posa, e la pagina e' sua (vedi ttTieni), poi scorre */
  await p.evaluate(box => {
    document.querySelector(box).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', isPrimary: true }));
    document.querySelector(box).scrollIntoView({ block: 'center' });
  }, box);
  await p.waitForTimeout(300);
  const q = await p.evaluate(box => {
    const b = document.querySelector(box).getBoundingClientRect();
    const e = [...document.querySelectorAll(box + ' .g-gruppo-m')].find(x => {
      const v = x.querySelector('.pin-gruppo'); if (!v || getComputedStyle(v).visibility !== 'visible') return false;
      const r = v.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      return cx > b.left && cx < b.right && cy > b.top && cy < b.bottom && x.contains(document.elementFromPoint(cx, cy));
    });
    if (!e) return null;
    const r = e.querySelector('.pin-gruppo').getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, box);
  if (!q) throw new Error('nessun gruppo a vista da toccare in ' + box);
  await p.mouse.click(q.x, q.y);
};
const breve = g => `zoom ${g.zoom}, ${g.segni.length} segni` + (g.coppie.length ? '; sopra: ' + g.coppie.slice(0, 3).join(' | ') : '') + (g.coperti.length ? '; sotto: ' + g.coperti.slice(0, 3).join(' | ') : '');

(async () => {
  const browser = await apriBrowser();
  const apri = async (o = {}) => {
    const p = await apriPagina(browser, Object.assign({ viaggi: [GIAPPONE], attesa: 600, errori }, o));
    await p.evaluate(() => go('plan'));
    await pronta(p, 'homeMapObj');
    await p.waitForTimeout(1500);
    await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) {} }));
    await p.waitForTimeout(300);
    return p;
  };

  // ── 1-3. Oggi ───────────────────────────────────────────────────────────
  if (fai(1) || fai(2) || fai(3)) await prova('1-3. Oggi', async () => {
    const p = await apri();
    const g0 = await guarda(p, 'oggi');
    ok('1. Oggi come si apre: nessun segno sopra un altro', !g0.coppie.length, breve(g0));
    ok('1. e niente sotto la testata («6 in viaggio», la citta\', il meteo, «Tutto il viaggio»), il tasto della posizione, la citazione o le schede', !g0.coperti.length, breve(g0));
    const riga = await p.evaluate(() => (document.querySelector('#plan .og-testa .hh-meta') || {}).textContent || '');
    ok('1. (la riga dice «6 in viaggio»)', /6 in viaggio/.test(riga), riga);
    // allontanandosi passo passo
    const male = [];
    let globo = null;
    for (const z of [13.5, 12.5, 11.5, 10.5, 9.5, 8, 6.5, 5, 3.5, 2, 1.2]) {
      await zoom(p, 'homeMapObj', z);
      const g = await guarda(p, 'oggi');
      if (g.coppie.length || g.coperti.length) male.push(breve(g));
      globo = g;
    }
    ok('2. allontanando la mappa fino al globo: mai due segni uno sopra l\'altro, mai niente sotto quello che sta sopra', !male.length, male.slice(0, 3).join(' ;; ') || '11 zoom guardati');
    const gr = globo.segni.filter(s => s.tipo === 'gruppo');
    ok('2. al globo la giornata e\' un segno solo, «11 tappe» col letto: l\'alloggio e\' dentro', gr.length === 1 && gr[0].tappe === TAPPE_OGGI && gr[0].alloggi === 1 && globo.segni.length === 1,
      JSON.stringify(globo.segni.map(s => [s.tipo, s.nome, s.tappe, s.alloggi])));
    ok('2. e il suo nome per VoiceOver dice quante tappe, l\'alloggio e cosa fa il tocco', !!gr[0] && gr[0].nome === `${TAPPE_OGGI} tappe · 1 alloggio · Tocca per avvicinarti`, gr[0] && gr[0].nome);
    const testo = await p.evaluate(() => { const e = document.querySelector('#homeMap .g-gruppo-m .pin-gruppo'); return e ? { t: e.textContent.trim(), letto: !!e.querySelector('.ico') } : null; });
    ok('2. a schermo «11 tappe» e il letto', !!testo && testo.t === `${TAPPE_OGGI} tappe` && testo.letto, JSON.stringify(testo));
    // il tocco sul gruppo avvicina
    const z0 = globo.zoom;
    await toccaGruppo(p, '#homeMap');
    await p.waitForTimeout(900);
    const g1 = await guarda(p, 'oggi');
    ok('3. toccando il gruppo la mappa si avvicina, e i segni si separano', g1.zoom > z0 + 4 && g1.segni.length > 1, `zoom ${z0} → ${g1.zoom}, ${g1.segni.length} segni`);
    ok('3. e dopo, niente uno sopra l\'altro o sotto la testata', !g1.coppie.length && !g1.coperti.length, breve(g1));
    // la giornata spinta sotto la testata, come col dito
    const male2 = [];
    for (const dy of [-120, -120, -120]) {
      await p.evaluate(dy => homeMapObj.panBy([0, -dy], { duration: 0 }), dy);
      await p.waitForTimeout(200);
      const g = await guarda(p, 'oggi');
      if (g.coppie.length || g.coperti.length) male2.push(breve(g));
    }
    ok('3. spostando la giornata verso la testata: niente ci resta sotto', !male2.length, male2.slice(0, 2).join(' ;; ') || 'tre spostamenti');
    await p.close();
  });

  // ── 4. tema scuro e francese ─────────────────────────────────────────────
  if (fai(4)) await prova('4. scuro e francese', async () => {
    const p = await apri({ tema: 'scuro', lingua: 'fr' });
    const male = [];
    let ult = null;
    for (const z of [12.5, 10.5, 8, 5, 2]) {
      await zoom(p, 'homeMapObj', z);
      const g = await guarda(p, 'oggi');
      if (g.coppie.length || g.coperti.length) male.push(breve(g));
      ult = g;
    }
    ok('4. scuro, in francese: allontanando mai niente sopra o sotto', !male.length, male.slice(0, 2).join(' ;; ') || '5 zoom guardati');
    const gr = ult.segni.filter(s => s.tipo === 'gruppo');
    const vista = await p.evaluate(() => { const e = document.querySelector('#homeMap .g-gruppo-m .pin-gruppo'); return e ? { t: e.textContent.trim(), fondo: getComputedStyle(e).backgroundColor } : null; });
    ok('4. il gruppo dice «11 étapes» e sta sul blu notte', gr.length === 1 && !!vista && vista.t === `${TAPPE_OGGI} étapes` && /rgba?\(10, 18, 34/.test(vista.fondo), JSON.stringify(vista));
    ok('4. e il suo nome e\' tradotto', !!gr[0] && /étapes · 1 hébergement · Touche pour t’approcher$/.test(gr[0].nome), gr[0] && gr[0].nome);
    await p.close();
  });

  // ── 5. il Programma ──────────────────────────────────────────────────────
  if (fai(5)) await prova('5. Programma', async () => {
    const p = await apri();
    /* sul telefono la mappa della giornata c'e' quando la si chiede con
       «Mappa» (il Programma a linea del tempo, dicembre 2026) */
    await p.evaluate(() => { app.settings.ttMappa = true; openDay(1); });
    await pronta(p, 'dayMapObj');
    await p.waitForTimeout(700);
    const g0 = await guarda(p, 'programma');
    ok('5. Programma come si apre: nessun segno sopra un altro, niente sotto il tasto della posizione o «Tutto il viaggio»', !g0.coppie.length && !g0.coperti.length, breve(g0));
    /* la mappa del Programma e' bassa: un gruppo le cui tappe non stanno
       tutte in una mappa piu' vicina, toccato, avvicina lo stesso */
    if (g0.segni.some(s => s.tipo === 'gruppo')) {
      await toccaGruppo(p, '#dayMap');
      await p.waitForTimeout(900);
      const ga = await guarda(p, 'programma');
      ok('5. anche come si apre, il tocco su un gruppo avvicina la mappa (non l\'elenco)', ga.zoom > g0.zoom + 1 && !(await p.evaluate(() => !!document.querySelector('#dayMap .vm-pop-lista'))), `zoom ${g0.zoom} → ${ga.zoom}`);
      ok('5. e dopo niente sopra o sotto', !ga.coppie.length && !ga.coperti.length, breve(ga));
    }
    const male = [];
    let ult = null;
    for (const z of [12, 10, 8, 5, 2]) {
      await zoom(p, 'dayMapObj', z);
      const g = await guarda(p, 'programma');
      if (g.coppie.length || g.coperti.length) male.push(breve(g));
      ult = g;
    }
    ok('5. allontanando: mai niente sopra o sotto', !male.length, male.slice(0, 2).join(' ;; ') || '5 zoom guardati');
    const gr = ult.segni.filter(s => s.tipo === 'gruppo');
    /* la mappa del Programma e' bassa (130 px): il gruppo puo' stare dietro
       un tasto, e allora non si vede; qui si mette al centro */
    ok('5. da lontano un gruppo solo, con tutte le tappe e l\'alloggio dentro', gr.length === 1 && gr[0].tappe === TAPPE_OGGI && gr[0].alloggi === 1, JSON.stringify(ult.segni.map(s => [s.tipo, s.tappe, s.alloggi])));
    const z0 = ult.zoom;
    await toccaGruppo(p, '#dayMap');
    await p.waitForTimeout(900);
    const g1 = await guarda(p, 'programma');
    ok('5. il tocco sul gruppo avvicina la mappa', g1.zoom > z0 + 4, `zoom ${z0} → ${g1.zoom}`);
    ok('5. e dopo niente sopra o sotto', !g1.coppie.length && !g1.coperti.length, breve(g1));
    await p.close();
  });

  // ── 6. Tutto il viaggio ──────────────────────────────────────────────────
  if (fai(6)) await prova('6. Tutto il viaggio', async () => {
    const p = await apri();
    await p.evaluate(() => apriMappaViaggio());
    await pronta(p, 'vmMappa');
    await p.waitForTimeout(800);
    const tutte = await p.evaluate(() => vmPunti.length);
    const male = [], conti = [];
    for (const z of [14, 12, 10, 7, 4, 2]) {
      await p.evaluate(z => vmMappa.jumpTo({ zoom: z }), z);
      await p.waitForTimeout(300);
      const g = await guarda(p, 'viaggio');
      if (g.coppie.length || g.coperti.length) male.push(breve(g));
      conti.push(g);
    }
    ok('6. allontanando: nessun segno sopra un altro, niente sotto i comandi o la citazione', !male.length, male.slice(0, 2).join(' ;; ') || '6 zoom guardati');
    const ult = conti[conti.length - 1];
    const tappe = ult.segni.reduce((n, s) => n + (s.tipo === 'gruppo' ? s.tappe : s.tipo === 'tappa' ? 1 : 0), 0);
    const alloggi = ult.segni.reduce((n, s) => n + (s.tipo === 'gruppo' ? s.alloggi : s.tipo === 'alloggio' ? 1 : 0), 0);
    ok('6. al globo i gruppi contano tutte le tappe e l\'alloggio, che ci entra come le tappe', tappe === tutte && alloggi === 1 && ult.segni.some(s => s.tipo === 'gruppo' && s.alloggi === 1),
      `${tappe}/${tutte} tappe, ${alloggi} alloggi: ` + JSON.stringify(ult.segni.map(s => [s.tipo, s.tappe, s.alloggi])));
    const z0 = ult.zoom;
    await toccaGruppo(p, '#vmMappa');
    await p.waitForTimeout(900);
    const z1 = await p.evaluate(() => vmMappa.getZoom());
    ok('6. il tocco su un gruppo avvicina la mappa', z1 > z0 + 3, `zoom ${z0} → ${Math.round(z1 * 100) / 100}`);
    // quattro tappe nello stesso museo: l'elenco
    await p.evaluate(m => { vmScegli(2); vmMappa.jumpTo({ center: [m[1], m[0]], zoom: 18 }); }, MUSEO);
    await p.waitForTimeout(600);
    const museo = await p.evaluate(() => [...document.querySelectorAll('#vmMappa .g-gruppo-m .pin-gruppo')].map(e => Number(e.dataset.tappe)));
    ok('6. le quattro tappe nello stesso posto restano un gruppo anche da vicinissimo', museo.includes(4), JSON.stringify(museo));
    await p.evaluate(() => { const e = [...document.querySelectorAll('#vmMappa .g-gruppo-m')].find(x => x.querySelector('.pin-gruppo').dataset.tappe === '4'); e.click(); });
    await p.waitForTimeout(700);
    const lista = await p.evaluate(() => [...document.querySelectorAll('#vmMappa .maplibregl-popup .vm-pop-lista button')].map(b => b.textContent.replace(/\s+/g, ' ').trim()));
    ok('6. e toccandolo si apre il loro elenco, una riga per tappa', lista.length === 4 && /^1\. Museo nazionale/.test(lista[0]) && /^4\. Caffè del museo/.test(lista[3]), JSON.stringify(lista));
    await p.evaluate(() => document.querySelectorAll('#vmMappa .maplibregl-popup .vm-pop-lista button')[1].click());
    await p.waitForTimeout(600);
    const aperta = await p.evaluate(() => ({ mappa: document.getElementById('mViaggioMappa').classList.contains('active'), posto: document.getElementById('mPosto').classList.contains('active'), nome: (document.getElementById('psNome') || {}).textContent || '' }));
    ok('6. e una riga apre la sua tappa', !aperta.mappa && aperta.posto && /Horyuji/.test(aperta.nome), JSON.stringify(aperta));
    await p.close();
  });

  // ── 7. quello che sopra la mappa cambia dopo l'inquadratura ──────────────
  /* Sul telefono lo stile di Esri arriva dopo che la mappa della giornata si
     e' inquadrata: la citazione nasce corta e si allunga («Powered by Esri ·
     © OpenStreetMap · Fonti»), l'avviso compare e sparisce. Una tappa che era
     libera finiva sotto e spariva (su GitHub, una volta su due, la crocetta
     della scheda della prima tappa stava sotto «Fonti»). Finche' nessuno ha
     mosso la mappa, l'inquadratura si rifa'; dopo, la mappa e' di chi l'ha
     mossa. Qui l'avviso (tre righe e «Riprova») fa la parte della citazione
     che cresce. */
  if (fai(7)) await prova('7. dopo l\'inquadratura', async () => {
    const p = await apri();
    /* lo stile di Esri arriva due secondi e mezzo dopo, come col campo
       debole: la mappa nasce con la citazione corta */
    await p.route(/basemapstyles-api\.arcgis\.com/, async ro => { await new Promise(r => setTimeout(r, 2500)); await ro.fallback(); });
    await p.evaluate(() => { Object.keys(ESRI_PRONTI).forEach(k => delete ESRI_PRONTI[k]); Object.keys(ESRI_STILI).forEach(k => delete ESRI_STILI[k]); });
    /* sul telefono la mappa della giornata c'e' quando la si chiede con
       «Mappa» (il Programma a linea del tempo, come nella prova 5) */
    await p.evaluate(() => { app.settings.ttMappa = true; openDay(3); });
    await p.waitForFunction(() => !!dayMapObj && document.querySelectorAll('#dayMap .maplibregl-marker').length >= 3, null, { timeout: 10000 });
    await p.waitForTimeout(400);
    const corta = await p.evaluate(() => document.querySelector('#dayMap .g-diritti').innerText.trim());
    await p.waitForFunction(() => dayMapObj._g.fonte === 'esri' && dayMapObj._g.pronta, null, { timeout: 15000 });
    await p.waitForTimeout(700);
    const lunga = await p.evaluate(() => document.querySelector('#dayMap .g-diritti').innerText.trim());
    const sotto = () => p.evaluate(() => [...document.querySelectorAll('#dayMap .maplibregl-marker')].filter(el => el._gNasc && el._gNasc.sotto).map(el => (el.getAttribute('aria-label') || el.textContent).trim().slice(0, 30)));
    const g = await guarda(p, 'programma'), nasc = await sotto();
    ok('7. la citazione si allunga dopo l\'inquadratura (arriva lo stile di Esri): la mappa si rifa\', nessuna tappa sotto e nessuna nascosta', !/Esri/.test(corta) && /Esri/.test(lunga) && !g.coperti.length && !g.coppie.length && !nasc.length && g.segni.length >= 3,
      `«${corta}» → «${lunga}»; ${breve(g)}${nasc.length ? '; nascoste: ' + nasc.join(', ') : ''}`);
    /* mossa la mappa, quello che arriva dopo non la riporta indietro */
    const stato = () => p.evaluate(() => { const c = dayMapObj.getCenter(); return [Math.round(c.lng * 1e5), Math.round(c.lat * 1e5), Math.round(dayMapObj.getZoom() * 100)].join(','); });
    await p.evaluate(() => dayMapObj.panBy([40, 0], { duration: 0 }));
    await p.waitForTimeout(300);
    const mossa = await stato();
    await p.evaluate(() => avvisoMappa(dayMapObj, 'rete'));
    await p.waitForTimeout(600);
    const dopo = await stato();
    ok('7. mossa la mappa, l\'avviso che compare non la riporta indietro', mossa === dopo, `${mossa} → ${dopo}`);
    await p.close();
  });

  ok('8. nessun errore in pagina', !errori.length, errori.slice(0, 3).join(' | '));
  await browser.close();
  console.log(r.join('\n'));
  const falliti = r.filter(x => x.includes('FALLITO')).length;
  console.log(`\n${r.length - falliti}/${r.length} passati`);
  process.exit(falliti ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
