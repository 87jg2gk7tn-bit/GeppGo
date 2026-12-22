/* TEMPORANEA (si toglie prima di unire): chi porta in cima il Programma dopo
   una modifica, in WebKit come un iPhone e in Chromium. */
const fs = require('fs'), path = require('path');
const { apriBrowser, apriWebKit, APP, RADICE } = require('./browser');
const { serverFinti } = require('./rete-finta');
const { apriPagina, giornoA, iso } = require('./schermate');
const att = (id, name, time, timeEnd, lat, lng, extra = {}) => Object.assign({ id, name, time, timeEnd, lat, lng, who: [1, 2, 3, 4, 5, 6], completed: false, type: 'outdoor', booking: { needed: false, done: false }, notes: '' }, extra);
function giappone(da) {
  const N = 15, D = Array.from({ length: N }, (x, i) => iso(giornoA(da + i)));
  return {
    id: 1, name: 'Giappone 26', destination: 'Tokyo', currency: 'JPY', status: 'closed', start: D[0], end: D[N - 1],
    participants: ['Zelda', 'Yuri', 'Ximena', 'Wanda', 'Vito', 'Ugo'].map((n, i) => Object.assign({ id: i + 1, name: n }, i ? {} : { isMe: true })),
    guests: [], pois: [], expenses: [], tickets: [], weather: {}, createdAt: 1, suggested: [],
    hotels: [{ id: 5, name: 'Hotel Gracery', tipo: 'hotel', lat: 35.6950, lng: 139.7020, checkIn: D[0], checkOut: D[14] }],
    days: D.map((d, i) => ({ id: 'd' + i, date: d, title: '', activities: [
      att(1000 * (i + 1) + 1, 'Mercato di Tsukiji', '08:00', '09:00', 35.6655, 139.7707),
      att(1000 * (i + 1) + 2, 'Hamarikyu', '09:15', '10:15', 35.6597, 139.7635),
      att(1000 * (i + 1) + 3, 'Uniqlo Ginza', '10:30', '11:30', 35.6697, 139.7640),
      att(1000 * (i + 1) + 4, 'Itoya Hontren', '11:45', '12:45', 35.6727, 139.7672),
      att(1000 * (i + 1) + 5, 'Pranzo da Gonpachi', '13:00', '14:00', 35.6600, 139.7230),
      att(1000 * (i + 1) + 6, 'Shibuya Sky', '15:00', '16:30', 35.6585, 139.7020),
      att(1000 * (i + 1) + 7, 'Santuario Meiji', '17:00', '18:00', 35.6764, 139.6993),
      att(1000 * (i + 1) + 8, 'Cena a Omoide Yokocho', '19:30', '21:00', 35.6930, 139.6995)] }))
  };
}
const SPIA = () => {
  window.__f = []; window.__log = [];
  const t0 = performance.now(), ora = () => Math.round(performance.now() - t0);
  const scorre = el => el && el.classList && el.classList.contains('scroll');
  const d = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop');
  const pila = () => (new Error().stack || '').split('\n').slice(1, 7).map(s => s.trim().replace(/\(?https?:\/\/[^)]*\/|\(?file:\/\/[^)]*\//g, '')).join(' < ');
  Object.defineProperty(Element.prototype, 'scrollTop', { configurable: true, get() { return d.get.call(this); }, set(v) { if (scorre(this)) window.__log.push(ora() + ' scrollTop=' + v + ' ' + pila()); d.set.call(this, v); } });
  ['scrollTo', 'scrollBy'].forEach(n => { const o = Element.prototype[n]; Element.prototype[n] = function (...a) { if (scorre(this)) window.__log.push(ora() + ' ' + n + JSON.stringify(a) + ' ' + pila()); return o.apply(this, a); }; });
  const si = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function (...a) { window.__log.push(ora() + ' scrollIntoView ' + (this.id || this.className) + ' ' + pila()); return si.apply(this, a); };
  const fo = HTMLElement.prototype.focus; HTMLElement.prototype.focus = function (...a) { window.__log.push(ora() + ' focus ' + (this.id || this.className) + ' ' + pila()); return fo.apply(this, a); };
  const giro = () => {
    const s = document.querySelector('.scroll'), el = window.__id && document.querySelector(`#ttBody [data-id="${window.__id}"]`), tt = document.getElementById('ttTestata');
    window.__f.push([ora(), Math.round(d.get.call(s)), el ? Math.round(el.getBoundingClientRect().top) : null, tt ? Math.round(tt.getBoundingClientRect().top) : null, Math.round(window.scrollY), s.scrollHeight]);
    requestAnimationFrame(giro);
  };
  requestAnimationFrame(giro);
};
(async () => {
  const file = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
  const srv = await serverFinti({ html: fs.readFileSync(file, 'utf8') });
  const motori = [];
  try { motori.push(['WebKit', await apriWebKit()]); } catch (e) { console.log('niente WebKit: ' + e.message.split('\n')[0]); }
  motori.push(['Chromium', await apriBrowser()]);
  const CASI = [
    ['griglia, allungata sopra', 'griglia', 1, 'allunga', .75, {}],
    ['griglia, allungata senza toccare', 'griglia', 1, 'allunga', .25, {}],
    ['griglia, spostata sopra', 'griglia', 1, 'sposta', 1, {}],
    ['griglia 3 giorni, allungata sopra', 'griglia', 3, 'allunga', .75, {}],
    ['elenco, spostata', 'elenco', 1, 'sposta', 1, {}],
    ['griglia, allungata sopra, ancoraggio spento', 'griglia', 1, 'allunga', .75, { ancora: false }],
    ['griglia, allungata sopra, poi renderAll', 'griglia', 1, 'allunga', .75, { dopo: 'renderAll' }],
    ['griglia, dal foglio Modifica fino alle 12:15', 'griglia', 1, 'foglio', 0, {}]
  ];
  for (const [nome, b] of motori) for (const [titolo, vista, giorni, cosa, passi, opz] of CASI) {
    try {
      const p = await apriPagina(b, { viaggi: [giappone(-40)], larghezza: 390, altezza: 844, chiave: 's' + Math.random(), attesa: 700, indirizzo: srv.app + '/Index%202.1.html',
        opzioni: { deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' } });
      p.on('pageerror', e => console.log('   ERRORE', e.message));
      await p.evaluate(([v, n]) => { app.settings.ttVista = v; app.settings.ttGiorni = n; localStorage.setItem('geppgo2_scorri_visto', '1'); renderAll(); }, [vista, giorni]);
      await p.tap('.nav-item[data-p="mDay"]');
      await p.waitForTimeout(4600);
      if (opz.ancora === false) await p.evaluate(() => { document.querySelector('.scroll').style.overflowAnchor = 'none'; });
      const id = 1003;
      await p.evaluate(id => { window.__id = id; const el = document.querySelector(`#ttBody [data-id="${id}"]`), s = document.querySelector('.scroll'); s.scrollTop += el.getBoundingClientRect().top - 420; }, id);
      await p.waitForTimeout(400);
      await p.evaluate(SPIA);
      const box = await p.evaluate(([id, cosa]) => { const el = document.querySelector(`#ttBody [data-id="${id}"]`), r = (cosa === 'allunga' ? el.querySelector('.tszr') : el.querySelector('.tname, .pl-testo') || el).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, H: TT_H }; }, [id, cosa]);
      const y0 = await p.evaluate(() => { window.__f = []; window.__log = []; return document.querySelector('.scroll').scrollTop; });
      if (cosa === 'foglio') {
        await p.evaluate(id => openActDetail(0, id), id);
        await p.waitForTimeout(900);
        await p.evaluate(() => { document.getElementById('adTimeEnd').value = '12:15'; });
        await p.evaluate(() => { window.__f = []; window.__log = []; saveActDetail(); });
      } else {
        await p.mouse.move(box.x, box.y); await p.mouse.down();
        await p.waitForTimeout(cosa === 'allunga' ? 60 : 750);
        const giu = vista === 'griglia' ? passi * box.H : 150;
        for (let i = 1; i <= 10; i++) { await p.mouse.move(box.x, box.y + giu * i / 10); await p.waitForTimeout(16); }
        await p.mouse.up();
      }
      if (opz.dopo === 'renderAll') { await p.waitForTimeout(500); await p.evaluate(() => renderAll()); }
      await p.waitForTimeout(2500);
      const f = await p.evaluate(id => { let a = null; T().days.forEach(d => d.activities.forEach(x => { if (x.id === id) a = x; })); return { f: window.__f, log: window.__log, a: a && [a.time, a.timeEnd], toast: [...document.querySelectorAll('.toast')].map(t => t.className + ': ' + t.textContent), barra: document.getElementById('ttUndoTxt').textContent, on: document.getElementById('ttUndoBar').classList.contains('on'), sa: CSS.supports('overflow-anchor', 'none') }; }, id);
      const ys = f.f.map(x => x[1]); let u = null; const camb = [];
      f.f.forEach(x => { if (!u || x.slice(1).join() !== u.slice(1).join()) { camb.push(x.join('/')); u = x; } });
      console.log(`${nome} · ${titolo}: ${JSON.stringify(f.a)} scorrimento ${Math.round(y0)} → min ${Math.min(...ys)} max ${Math.max(...ys)} fine ${ys[ys.length - 1]} (${ys.length} fotogrammi), overflow-anchor ${f.sa}`);
      console.log('   messaggi ' + JSON.stringify(f.toast) + (f.on ? ' | barra: ' + f.barra : ''));
      console.log('   cambi ms/scorrimento/tappa/testata/finestra/altezza: ' + camb.slice(0, 30).join('  '));
      if (f.log.length) console.log('   chi: ' + f.log.slice(0, 8).join('\n        '));
      await p.close();
    } catch (e) { console.log(`${nome} · ${titolo}: SI È FERMATA ${String(e && e.message).split('\n')[0]}`); }
  }
  for (const [, b] of motori) await b.close();
  await srv.chiudi?.();
  process.exit(0);
})();
