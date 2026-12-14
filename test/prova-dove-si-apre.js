/* IL PROGRAMMA SI APRE SEMPRE NEL PUNTO GIUSTO (13 dicembre 2026, terzo
   giro). Nel Giappone 26 (concluso, quindici giorni, tante tappe) il
   Programma si apriva ancora a meta' pagina. La causa: aprendo, se la barra
   in basso tagliava la prima tappa, la pagina scendeva «quanto basta» a
   vederla intera; ma sopra la griglia di una giornata vera ci sono la mappa,
   le foto del giorno, il meteo, le tappe senza orario e i tragitti
   dall'albergo, e la prima tappa stava sotto la barra: la pagina scendeva
   oltre la data e i giorni. In piu' niente teneva fermo lo scorrimento dopo
   l'apertura, mentre arrivavano le foto, la mappa e il meteo.
   La regola, dal telefono: viaggio concluso o futuro, o un giorno che non e'
   oggi, sempre in cima; solo oggi, in un viaggio in corso, sulla tappa in
   corso o sulla prossima. E dopo l'apertura lo scorrimento non si sposta
   piu' da solo (finche' non lo sposta la persona).

   In WebKit, il motore di Safari, come un iPhone (390 × 844, densita' 3,
   tocco), e in Chromium; ogni caso guarda lo scorrimento a ogni fotogramma
   per 3,5 secondi dopo il tocco, con le foto del giorno che arrivano dal
   magazzino, la mappa e i suoi segni. Se si sposta, la prova dice chi l'ha
   spostato (la pila di chi ha chiamato scrollTop, scrollTo, scrollIntoView
   o focus).
   1. il viaggio concluso, dalla Home scorsa fino in fondo, il tocco su
      «Programma»: in cima, con la data e i giorni a vista, per 3,5 s;
   2. lo stesso viaggio, un altro giorno dal selettore dei giorni e il giorno
      dopo col dito (ttNav): in cima;
   3. un viaggio futuro: in cima;
   4. un viaggio in corso, oggi alle 10:30: sulla tappa in corso, appena
      sotto la testata ferma, e ci resta, anche se sopra di lei arriva
      qualcosa mentre la pagina entra; alle 15:10 sulla prossima; alle
      22:30 (giornata finita) in cima; un altro giorno dello stesso viaggio
      in cima;
   5. un viaggio di oggi concluso a mano: in cima;
   6. chi scorre subito dopo l'apertura: la pagina resta dove l'ha messa
      lui; se qualcosa la porta altrove apposta, senza dito (una tappa
      portata a schermo), resta li'; e tornando dalla modifica di una tappa
      la pagina resta dov'era;
   7. nessun errore in pagina.
   Da dicembre 2026 il Programma si apre a elenco (la linea del tempo): ogni
   caso si prova li', e la 1 e la 4 anche nella griglia.
   `node test/prova-dove-si-apre.js 1 4` fa solo la 1 e la 4. */
const fs = require('fs');
const path = require('path');
const { apriBrowser, apriWebKit, APP, RADICE } = require('./browser');
const { serverFinti } = require('./rete-finta');
const { apriPagina, giornoA, iso } = require('./schermate');
const { semina } = require('./fotolibro-aiuti');

const r = [], errori = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fareSezione = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (nome, f) => { try { await f(); } catch (e) { ok(nome + ' — si è fermata', false, String((e && e.message) || e).split('\n')[0].slice(0, 240)); } };

/* ── il viaggio: come il Giappone 26 ───────────────────────────────────────
   Quindici giorni, dieci tappe al giorno, tre alloggi coi check-in e i
   check-out, tre tappe senza orario nei primi giorni (si scrivono sopra la
   griglia), sei persone. `da`: il primo giorno, in giorni da oggi. */
const att = (id, name, time, lat, lng, extra = {}) => Object.assign({ id, name, time, timeEnd: '', lat, lng, who: [1, 2, 3, 4, 5, 6], completed: false, type: 'outdoor', booking: { needed: false, done: false }, notes: '' }, extra);
const POSTI = [[35.6655, 139.7707], [35.7148, 139.7967], [35.7116, 139.7964], [35.7101, 139.8107], [35.7156, 139.7745], [35.7101, 139.7745], [35.6984, 139.7731], [35.6852, 139.7528], [35.6595, 139.7005], [35.6930, 139.6995]];
const ORE = ['08:00', '09:30', '10:30', '11:30', '13:00', '14:00', '15:30', '17:00', '18:30', '20:00'];
function giappone(da, opz = {}) {
  const N = 15, D = Array.from({ length: N }, (x, i) => iso(giornoA(da + i)));
  const hotels = [
    { id: 5, name: 'Hotel Gracery', tipo: 'hotel', lat: 35.6950, lng: 139.7020, checkIn: D[0], checkOut: D[5] },
    { id: 6, name: 'Ryokan Kyoto', tipo: 'hotel', lat: 35.0116, lng: 135.7681, checkIn: D[5], checkOut: D[10] },
    { id: 7, name: 'Casa Osaka', tipo: 'casa', lat: 34.6937, lng: 135.5023, checkIn: D[10], checkOut: D[14] }];
  const v = {
    id: 1, name: 'Giappone 26', destination: 'Tokyo, Kyoto, Osaka', currency: 'JPY', status: opz.status || 'open', start: D[0], end: D[N - 1],
    participants: ['Zelda', 'Yuri', 'Ximena', 'Wanda', 'Vito', 'Ugo'].map((n, i) => Object.assign({ id: i + 1, name: n }, i ? {} : { isMe: true })),
    guests: [], pois: [], expenses: [], tickets: [], hotels, weather: {}, createdAt: 1, suggested: [],
    days: D.map((d, i) => ({ id: 'd' + i, date: d, title: '', activities: POSTI.map((p, k) => att(1000 * (i + 1) + k, `Tappa ${i + 1}.${k + 1}`, ORE[k], p[0] + i * 0.001, p[1])) }))
  };
  [0, 1, 2].forEach(i => v.days[i].activities.push(...[1, 2, 3].map(k => att(9000 + i * 10 + k, `Da vedere ${i + 1}.${k}`, '', 35.68, 139.76))));
  hotels.forEach(h => {
    const di = D.indexOf(h.checkIn), du = D.indexOf(h.checkOut);
    if (di >= 0) v.days[di].activities.push(att(h.id * 100 + 1, 'Check-in ' + h.name, '15:00', h.lat, h.lng, { alloggio: 'in', type: 'hotel' }));
    if (du >= 0) v.days[du].activities.push(att(h.id * 100 + 2, 'Check-out ' + h.name, '10:00', h.lat, h.lng, { alloggio: 'out', type: 'hotel' }));
  });
  return v;
}
const alle = (g, h, m) => { const d = giornoA(g); d.setHours(h, m, 0, 0); return d; };

/* ── la spia: chi sposta lo scorrimento ───────────────────────────────────
   Col Programma davanti, a ogni fotogramma: lo scorrimento della pagina e,
   se si guarda una tappa (`__azzera(id)`), dove sta rispetto alla cima,
   tolta l'entrata della pagina (sale di dieci pixel aprendosi: e' la pagina
   che arriva, non lo scorrimento). E chi chiama scrollTop, scrollTo,
   scrollBy, scrollIntoView o focus, con la pila, per dire chi e' stato
   quando qualcosa si sposta. */
const SPIA = () => {
  const t0 = performance.now(), ora = () => Math.round(performance.now() - t0);
  window.__azzera = (id = null) => { window.__dove = { log: [], y: [], id, lunghi: [] }; };
  /* la tappa: un riquadro della griglia o una voce dell'elenco */
  window.__blocco = id => document.querySelector(`#ttBody .tt-block[data-id="${id}"], #ttBody .pl-linea > .pl-voce[data-id="${id}"]`);
  window.__azzera();
  /* i lavori lunghi della pagina (solo Chromium li dice) */
  try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__dove.lunghi.push(Math.round(e.duration)))).observe({ type: 'longtask' }); } catch (e) {}
  const pila = () => (new Error().stack || '').split('\n').slice(2, 7).map(s => s.trim().replace(/\(?https?:\/\/[^)]*\/|\(?file:\/\/[^)]*\//g, '')).join(' < ');
  const scorre = el => el && el.classList && el.classList.contains('scroll');
  const d = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop');
  Object.defineProperty(Element.prototype, 'scrollTop', { configurable: true, get() { return d.get.call(this); }, set(v) { if (scorre(this)) window.__dove.log.push(`${ora()} scrollTop=${v} ${pila()}`); d.set.call(this, v); } });
  ['scrollTo', 'scrollBy'].forEach(n => { const o = Element.prototype[n]; Element.prototype[n] = function (...a) { if (scorre(this)) window.__dove.log.push(`${ora()} ${n}(${JSON.stringify(a)}) ${pila()}`); return o.apply(this, a); }; });
  const si = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function (...a) { window.__dove.log.push(`${ora()} scrollIntoView ${this.id || this.className} ${pila()}`); return si.apply(this, a); };
  const fo = HTMLElement.prototype.focus; HTMLElement.prototype.focus = function (...a) { window.__dove.log.push(`${ora()} focus ${this.id || this.className} ${pila()}`); return fo.apply(this, a); };
  const giro = () => {
    const s = document.querySelector('.scroll'), pg = document.getElementById('mDay');
    if (s && pg && pg.classList.contains('active')) {
      let entra = 0;
      try { const tr = getComputedStyle(pg).transform; if (tr && tr !== 'none') entra = new DOMMatrixReadOnly(tr).m42 || 0; } catch (e) {}
      const D = window.__dove; let top = null;
      if (D.id) { const b = window.__blocco(D.id); if (b) top = Math.round(b.getBoundingClientRect().top - entra - s.getBoundingClientRect().top); }
      D.y.push([ora(), Math.round(s.scrollTop), top, ttDay]);
    }
    requestAnimationFrame(giro);
  };
  requestAnimationFrame(giro);
};
/* dove sta la pagina adesso: la data, i giorni, la testata e le tappe */
const MISURA = () => {
  const sc = document.querySelector('.scroll'), q = sc.getBoundingClientRect(), barra = sopraLaBarra();
  const giu = Math.min(q.bottom, barra);
  const box = sel => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top - q.top), bottom: Math.round(b.bottom - q.top), vista: b.top >= q.top - 1 && b.bottom <= giu + 1 && b.height > 0 }; };
  const testa = box('#ttTestata');
  const blocchi = [...document.querySelectorAll('#ttBody .ttgrid > .tt-block[data-id], #ttBody .pl-linea > .pl-voce[data-id]')].map(b => { const x = b.getBoundingClientRect(); return { id: b.dataset.id, top: Math.round(x.top - q.top), bottom: Math.round(x.bottom - q.top) }; });
  return { y: Math.round(sc.scrollTop), giu: sc.scrollHeight - sc.clientHeight, giorno: ttDay, attiva: document.getElementById('mDay').classList.contains('active'),
    data: box('#dayTt'), giorni: box('#dayChips'), testa, blocchi, fondo: Math.round(giu - q.top) };
};

(async () => {
  /* i motori: WebKit come un iPhone (su GitHub c'e' sempre) e Chromium */
  const motori = [];
  try { motori.push({ nome: 'WebKit', b: await apriWebKit(), opz: { deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' }, http: true }); } catch (e) {
    ok('WebKit', !process.env.PROVE_TUTTE, 'saltata: WebKit non è installato (npx playwright install webkit)' + (process.env.PROVE_TUTTE ? ' — e qui non si può saltare' : ''));
  }
  motori.push({ nome: 'Chromium', b: await apriBrowser(), opz: { deviceScaleFactor: 3, isMobile: true, hasTouch: true }, http: false });
  /* WebKit non legge i file accanto alla pagina da file://: l'app in http,
     come sul sito, senza service worker (la pagina e' quella che si prova,
     anche la copia che va online) */
  const file = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
  const srv = await serverFinti({ html: fs.readFileSync(file, 'utf8') });

  for (const M of motori) for (const VISTA of ['elenco', 'griglia']) {
    const N = s => `${M.nome}${VISTA === 'griglia' ? ', griglia' : ''}: ${s}`;
    /* nella griglia solo la 1 e la 4: le altre regole non dipendono dalla vista */
    const fare = n => fareSezione(n) && (VISTA === 'elenco' || n === 1 || n === 4);
    /* apre l'app all'ora detta, con le foto del giorno nel magazzino, la
       Home scorsa fino in fondo; poi la spia */
    const apri = async (viaggio, quando) => {
      const p = await apriPagina(M.b, { viaggi: [viaggio], errori, chiave: 'dove-' + Math.random(), opzioni: M.opz, larghezza: 390, altezza: 844, attesa: 600,
        indirizzo: M.http ? srv.app + '/Index%202.1.html' : APP });
      await p.clock.setFixedTime(quando);
      await semina(p, [0, 1, 2, 3].map(i => ({ giorno: i % 2, w: 480, h: 360 })));
      await p.evaluate(v => { app.settings.ttVista = v; renderAll(); }, VISTA); await p.waitForTimeout(300);
      await p.evaluate(() => { const s = document.querySelector('.scroll'); s.scrollTop = s.scrollHeight; });
      await p.waitForTimeout(150);
      await p.evaluate(SPIA);
      return p;
    };
    /* il tocco su «Programma» nella barra, col dito */
    const alProgramma = async (p, id = null) => { await p.evaluate(id => __azzera(id), id); await p.tap('.nav-item[data-p="mDay"]'); };
    /* un dito che scorre la pagina: in WebKit come un iPhone la rotellina
       non c'e', e il dito di Playwright sa solo toccare; il dito si posa
       (touchstart, pointerdown) e la pagina scorre */
    const scorriCol = async (p, dy) => {
      if (M.nome === 'Chromium') { await p.mouse.move(200, 500); await p.mouse.wheel(0, dy); return; }
      await p.evaluate(dy => {
        const s = document.querySelector('.scroll'), el = document.elementFromPoint(200, 500) || s;
        el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', isPrimary: true }));
        try { el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true })); } catch (e) {}
        s.scrollTop += dy;
      }, dy);
    };
    /* 3,5 secondi dopo: com'e' la pagina, e lo scorrimento a ogni fotogramma.
       Secondi della pagina, non dell'orologio: senza scheda grafica (qui e su
       GitHub) il browser ricopia ogni fotogramma delle mappe WebGL dal
       processore, e a volte la pagina resta ferma per qualche secondo; le
       foto, la mappa e il meteo arrivano quando lei riparte. Si guarda finche'
       i fotogrammi del giorno aperto coprono 3,5 secondi (al massimo 40 di
       orologio), e intanto, ogni quarto di secondo, lo stesso conto chiesto
       da fuori. */
    const UNO = () => {
      const s = document.querySelector('.scroll'), pg = document.getElementById('mDay'), D = window.__dove;
      if (!s || !pg || !pg.classList.contains('active')) return null;
      let entra = 0;
      try { const tr = getComputedStyle(pg).transform; if (tr && tr !== 'none') entra = new DOMMatrixReadOnly(tr).m42 || 0; } catch (e) {}
      let top = null;
      if (D.id) { const b = window.__blocco(D.id); if (b) top = Math.round(b.getBoundingClientRect().top - entra - s.getBoundingClientRect().top); }
      const f = D.y.filter(x => x[3] === ttDay);
      return { x: [-1, Math.round(s.scrollTop), top, ttDay], arco: f.length ? f[f.length - 1][0] - f[0][0] : 0 };
    };
    const guarda = async p => {
      const t0 = Date.now(), fuori = [];
      for (;;) {
        await p.waitForTimeout(250);
        const u = await p.evaluate(UNO);
        if (u) { u.x[0] = Date.now() - t0; fuori.push(u.x); }
        if ((u && u.arco >= 3500) || Date.now() - t0 > 40000) break;
      }
      const m = await p.evaluate(MISURA);
      const s = await p.evaluate(() => window.__dove);
      s.fuori = fuori;
      return { m, s };
    };
    /* i fotogrammi del giorno aperto, dopo i primi due (il tocco e il
       disegno della pagina): quelli di prima del tocco sono del giorno
       che si lasciava */
    const dopo = (s, g = s.y.length ? s.y[s.y.length - 1][3] : 0) => {
      const f = s.fuori.filter(x => x[3] === g);
      const v = s.y.filter(x => x[3] === g).slice(2).concat(f), ys = v.map(x => x[1]), ts = v.map(x => x[2]).filter(x => x != null);
      const fg = v.slice(0, v.length - f.length);
      return { min: Math.min(...ys), max: Math.max(...ys), n: fg.length, tmin: Math.min(...ts), tmax: Math.max(...ts), tn: ts.length, nt: v.length,
        ms: fg.length ? fg[fg.length - 1][0] - fg[0][0] : 0, nf: f.length };
    };
    const chi = s => s.log.filter(l => !/scrollTop=0 /.test(l)).slice(0, 3).join(' ;; ');
    const breve = (m, s) => `scorso ${m.y} di ${m.giu}` + (s ? `, in 3,5 s fra ${dopo(s).min} e ${dopo(s).max} (${dopo(s).n} fotogrammi in ${dopo(s).ms} ms della pagina, ${dopo(s).nf} sguardi da fuori)` : '') +
      `; data ${m.data && m.data.vista ? 'a vista' : 'NO'}, giorni ${m.giorni && m.giorni.vista ? 'a vista' : 'NO'}` + (s && chi(s) ? '; chi: ' + chi(s) : '') +
      (s && s.lunghi && s.lunghi.some(x => x > 500) ? `; lavori lunghi della pagina: ${s.lunghi.filter(x => x > 200).join(', ')} ms` : '');
    /* almeno tre secondi della pagina guardati a ogni fotogramma */
    const guardati = d => d.n >= 10 && d.ms >= 3000;
    const inCima = (m, s) => m.attiva && m.y === 0 && guardati(dopo(s)) && dopo(s).max === 0 && m.data && m.data.vista && m.giorni && m.giorni.vista;

    // ── 1. il viaggio concluso ──────────────────────────────────────────
    if (fare(1)) await prova(N('1'), async () => {
      const p = await apri(giappone(-20, { status: 'closed' }), alle(0, 21, 40));
      await alProgramma(p);
      const { m, s } = await guarda(p);
      const sopra = await p.evaluate(() => ({ senza: !!document.querySelector('#ttBody .tt-act, #ttBody .pl-voce-libera'), foto: document.querySelectorAll('#dayPhotos img').length, vista: !!document.querySelector(app.settings.ttVista === 'griglia' ? '#ttBody .ttgrid' : '#ttBody .pl-linea') }));
      ok(N('1. viaggio concluso (15 giorni, 13 tappe il primo, tre senza orario sopra la giornata, le foto del giorno), dalla Home scorsa in fondo, «Programma»: in cima con la data e i giorni a vista, e ci resta per 3,5 secondi'),
        inCima(m, s) && m.giorno === 0 && sopra.senza && sopra.foto === 2 && sopra.vista, breve(m, s) + ` · senza orario ${sopra.senza ? 'sì' : 'no'}, foto ${sopra.foto}, ${VISTA} ${sopra.vista ? 'sì' : 'no'}`);
      await p.close();
    });

    // ── 2. altri giorni dello stesso viaggio ───────────────────────────
    if (fare(2)) await prova(N('2'), async () => {
      const p = await apri(giappone(-20, { status: 'closed' }), alle(0, 21, 40));
      await alProgramma(p);
      await p.waitForTimeout(900);
      /* la pagina scorsa a meta' col dito, come chi guarda la giornata, poi
         un altro giorno dal selettore (resta a vista: la testata e' ferma) */
      await scorriCol(p, 500);
      await p.waitForTimeout(400);
      const prima = await p.evaluate(() => document.querySelector('.scroll').scrollTop);
      await p.evaluate(() => __azzera());
      await p.locator('#dayChips .giorno').nth(1).tap();
      let { m, s } = await guarda(p);
      ok(N('2. un altro giorno dal selettore dei giorni, con la pagina scorsa: in cima, e ci resta'), prima > 300 && inCima(m, s) && m.giorno === 1, `prima scorsa ${Math.round(prima)}; ` + breve(m, s));
      await scorriCol(p, 500);
      await p.waitForTimeout(400);
      await p.evaluate(() => { __azzera(); ttNav(1); });
      ({ m, s } = await guarda(p));
      ok(N('2. e il giorno dopo col dito (ttNav): in cima'), inCima(m, s) && m.giorno === 2, breve(m, s));
      await p.close();
    });

    // ── 3. un viaggio futuro ────────────────────────────────────────────
    if (fare(3)) await prova(N('3'), async () => {
      const p = await apri(giappone(20), alle(0, 9, 15));
      await alProgramma(p);
      const { m, s } = await guarda(p);
      ok(N('3. viaggio futuro: in cima, e ci resta'), inCima(m, s) && m.giorno === 0, breve(m, s));
      await p.close();
    });

    // ── 4. un viaggio in corso ──────────────────────────────────────────
    if (fare(4)) await prova(N('4'), async () => {
      /* oggi e' il secondo giorno (da -1): tappe di un'ora alle 8, 9:30,
         10:30, 11:30, 13, 14, 15:30...; alle 15:10 quella delle 14 e' finita */
      for (const [h, mi, id, cosa] of [[10, 30, '2002', 'la tappa in corso (10:30)'], [15, 10, '2006', 'la prossima tappa (15:30)']]) {
        const p = await apri(giappone(-1), alle(0, h, mi));
        await alProgramma(p, id);
        const { m, s } = await guarda(p);
        const b = m.blocchi.find(x => x.id === id), d = dopo(s);
        const giusta = m.attiva && m.giorno === 1 && m.testa && b && b.top >= m.testa.bottom - 1 && b.top - m.testa.bottom <= 64 && b.bottom <= m.fondo + 1 && m.y > 0;
        ok(N(`4. oggi alle ${h}:${mi}: si apre su ${cosa}, appena sotto la testata ferma, e la tappa resta li' per 3,5 s mentre arrivano foto e mappa`),
          giusta && guardati(d) && d.tn === d.nt && d.tmax - d.tmin <= 1 && Math.abs(d.tmax - b.top) <= 1,
          breve(m, s) + (b ? ` · tappa ${b.top}→${b.bottom}, testata fino a ${m.testa && m.testa.bottom}; in 3,5 s la tappa fra ${d.tmin} e ${d.tmax} (${d.tn} fotogrammi)` : ' · tappa non trovata'));
        if (h === 10) {
          /* E se sopra la tappa arriva qualcosa mentre la pagina sta ancora
             entrando (sale di dieci pixel in 0,35 s): un blocco alto come la
             striscia delle foto del giorno, 120 ms dopo che la pagina si e'
             accesa. Su GitHub, una volta su due, in WebKit la tappa si
             spostava di 10 px senza che nessun codice toccasse lo
             scorrimento (14 dicembre 2026: 804, poi 866, poi 856): il
             browser che tiene ferme le cose sullo schermo mentre la pagina
             cambia (l'ancoraggio dello scorrimento) spostava la pagina per
             conto suo, e la protezione dell'app, vedendo lo scorrimento
             cambiato, pensava a qualcuno che l'aveva spostata e lasciava. */
          const q = await apri(giappone(-1), alle(0, h, mi));
          await q.evaluate(() => {
            const pg = document.getElementById('mDay');
            const ob = new MutationObserver(() => {
              if (!pg.classList.contains('active')) return;
              ob.disconnect();
              setTimeout(() => {
                const x = document.createElement('div');
                x.id = 'provaArriva'; x.style.height = '62px';
                const body = document.getElementById('ttBody');
                if (body) body.prepend(x);
              }, 120);
            });
            ob.observe(pg, { attributes: true, attributeFilter: ['class'] });
          });
          await alProgramma(q, id);
          const g3 = await guarda(q);
          const b3 = g3.m.blocchi.find(x => x.id === id), d3 = dopo(g3.s);
          const ancora = await q.evaluate(() => ({ arrivato: !!document.getElementById('provaArriva'), sa: typeof CSS !== 'undefined' && CSS.supports('overflow-anchor', 'none') }));
          const scorsi = [...new Set(g3.s.y.filter(x => x[3] === 1).map(x => x[1]))].slice(0, 8).join(' → ');
          const giusta3 = g3.m.attiva && g3.m.giorno === 1 && g3.m.testa && b3 && b3.top >= g3.m.testa.bottom - 1 && b3.top - g3.m.testa.bottom <= 64 && g3.m.y > 0;
          ok(N('4. oggi alle 10:30, e sopra la tappa arriva qualcosa mentre la pagina entra: la tappa resta sotto la testata, ferma'),
            giusta3 && guardati(d3) && d3.tn === d3.nt && d3.tmax - d3.tmin <= 1 && Math.abs(d3.tmax - b3.top) <= 1,
            breve(g3.m, g3.s) + (b3 ? ` · tappa ${b3.top}→${b3.bottom}, testata fino a ${g3.m.testa && g3.m.testa.bottom}; in 3,5 s la tappa fra ${d3.tmin} e ${d3.tmax}` : ' · tappa non trovata') +
            ` · blocco arrivato ${ancora.arrivato ? 'sì' : 'no'}, overflow-anchor ${ancora.sa ? 'sì' : 'no'}, scorrimento ${scorsi}`);
          await q.close();
          /* un altro giorno dello stesso viaggio: in cima */
          await p.evaluate(() => __azzera());
          await p.locator('#dayChips .giorno').nth(4).tap();
          const g2 = await guarda(p);
          ok(N('4. un altro giorno dello stesso viaggio: in cima'), inCima(g2.m, g2.s) && g2.m.giorno === 4, breve(g2.m, g2.s));
        }
        await p.close();
      }
      const p = await apri(giappone(-1), alle(0, 22, 30));
      await alProgramma(p);
      const { m, s } = await guarda(p);
      ok(N('4. oggi alle 22:30, giornata finita: in cima'), inCima(m, s) && m.giorno === 1, breve(m, s));
      await p.close();
    });

    // ── 5. un viaggio di oggi concluso a mano ───────────────────────────
    if (fare(5)) await prova(N('5'), async () => {
      const p = await apri(giappone(-1, { status: 'closed' }), alle(0, 10, 30));
      await alProgramma(p);
      const { m, s } = await guarda(p);
      ok(N('5. un viaggio concluso a mano, anche se oggi ne e\' un giorno: in cima'), inCima(m, s), breve(m, s));
      await p.close();
    });

    // ── 6. chi scorre, e il ritorno dalla modifica di una tappa ─────────
    if (fare(6)) await prova(N('6'), async () => {
      const p = await apri(giappone(-20, { status: 'closed' }), alle(0, 21, 40));
      await alProgramma(p);
      await p.waitForTimeout(400);
      /* la persona scorre subito: il dito (o la rotellina) e' suo */
      await scorriCol(p, 600);
      await p.waitForTimeout(300);
      const y1 = await p.evaluate(() => document.querySelector('.scroll').scrollTop);
      /* Nel mezzo scatta il timer del suggerimento «Scorri con un dito», che
         sta nella testata ferma: otto secondi dopo la prima apertura, e qui
         lo si fa scattare apposta, se no capita o no secondo la velocita'
         della macchina. Se la testata si accorcia, in WebKit tutto quello
         che c'e' sotto sale di una riga (su GitHub: 1115 → 1096). */
      const timerScorri = () => p.evaluate(() => (window.sfumaScorri || window.togliScorri)());
      await p.waitForTimeout(1000); await timerScorri();
      await p.waitForTimeout(2000);
      const y2 = await p.evaluate(() => document.querySelector('.scroll').scrollTop);
      ok(N('6. chi scorre subito dopo l\'apertura: la pagina resta dove l\'ha messa lui'), y1 > 100 && Math.abs(y2 - y1) <= 1, `dopo il dito ${Math.round(y1)}, 3 s dopo ${Math.round(y2)}`);
      /* e se qualcosa porta la pagina altrove apposta, senza dito (un tasto
         che va a una tappa): la pagina resta li'. La prima protezione la
         riportava in cima (su GitHub: prova-carattere 5 e 6,
         prova-installazione 2) */
      await p.tap('.nav-item[data-p="plan"]');
      await p.waitForTimeout(300);
      await alProgramma(p);
      await p.waitForTimeout(400);
      const y3 = await p.evaluate(() => { __blocco('1008').scrollIntoView({ block: 'center' }); return document.querySelector('.scroll').scrollTop; });
      await p.waitForTimeout(1000); await timerScorri();
      await p.waitForTimeout(2000);
      const y4 = await p.evaluate(() => document.querySelector('.scroll').scrollTop);
      ok(N('6. e chi la porta altrove apposta, senza dito (una tappa portata a schermo): resta li\''), y3 > 100 && Math.abs(y4 - y3) <= 1, `portata a ${Math.round(y3)}, 3 s dopo ${Math.round(y4)}`);
      /* la tappa delle 17 si apre, si modifica e si salva: si torna li'.
         Il suggerimento «Scorri con un dito», nella testata, sfuma da solo
         e il suo posto se ne va uscendo dal Programma (togliScorri): qui lo
         si toglie prima, perche' la misura parta dalla testata di sempre */
      await p.evaluate(() => togliScorri());
      await p.waitForTimeout(200);
      const prima = await p.evaluate(() => { const b = __blocco('1007'), s = document.querySelector('.scroll'); s.scrollTop += b.getBoundingClientRect().top - s.getBoundingClientRect().top - 300; return s.scrollTop; });
      await p.evaluate(() => { openActDetail(0, 1007); });
      await p.waitForTimeout(500);
      const salvata = await p.evaluate(() => { const b = document.querySelector('#mActDetail.active .sheet-piede .btn-primario'); if (!b) return false; b.click(); return true; });
      await p.waitForTimeout(1200);
      const m = await p.evaluate(MISURA);
      const b = m.blocchi.find(x => x.id === '1007');
      ok(N('6. tornando dalla modifica di una tappa la pagina resta dov\'era (la tappa allo stesso posto)'), salvata && m.attiva && Math.abs(m.y - prima) <= 2 && b && Math.abs(b.top - 300) <= 3,
        `salvata ${salvata ? 'sì' : 'no'}; prima ${Math.round(prima)}, dopo ${m.y}; tappa a ${b ? b.top : '—'}`);
      await p.close();
    });
  }

  ok('7. nessun errore in pagina', !errori.length, errori.slice(0, 3).join(' | '));
  for (const M of motori) await M.b.close();
  srv.chiudi();
  console.log(r.join('\n'));
  const falliti = r.filter(x => x.includes('FALLITO')).length;
  console.log(`\n${r.length - falliti}/${r.length} passati`);
  process.exit(falliti ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
