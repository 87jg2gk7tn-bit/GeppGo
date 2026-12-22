/* TEMPORANEA (si toglie prima di unire): chi porta in cima il Programma dopo
   una modifica. La prima spia ha detto che in WebKit la pagina va a 0 nello
   stesso fotogramma in cui il dito si alza, senza che nessuna funzione
   tocchi lo scorrimento. Questa accende e spegne un pezzo alla volta. */
const fs = require('fs'), path = require('path');
const { apriWebKit, APP, RADICE } = require('./browser');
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
(async () => {
  const file = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
  const srv = await serverFinti({ html: fs.readFileSync(file, 'utf8') });
  const b = await apriWebKit();
  console.log('WebKit ' + b.version());
  const pagina = async (vista = 'griglia') => {
    const p = await apriPagina(b, { viaggi: [giappone(-40)], larghezza: 390, altezza: 844, chiave: 's' + Math.random(), attesa: 700, indirizzo: srv.app + '/Index%202.1.html',
      opzioni: { deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' } });
    p.on('pageerror', e => console.log('   ERRORE', e.message));
    await p.evaluate(v => { app.settings.ttVista = v; localStorage.setItem('geppgo2_scorri_visto', '1'); renderAll(); }, vista);
    await p.tap('.nav-item[data-p="mDay"]');
    await p.waitForTimeout(600);
    await p.evaluate(() => ttLascia());
    return p;
  };
  /* si mette a metà, si fa la cosa, si guarda dov'è finita la pagina a ogni
     fotogramma per un secondo */
  const misura = async (p, titolo, fai, vestito) => {
    try {
      if (vestito) await p.addStyleTag({ content: vestito });
      await p.evaluate(() => { const s = document.querySelector('.scroll'), el = document.querySelector('#ttBody [data-id="1003"]'); s.scrollTop += el.getBoundingClientRect().top - 420; });
      await p.waitForTimeout(250);
      const y0 = await p.evaluate(() => {
        const s = document.querySelector('.scroll'); window.__f = []; window.__t0 = performance.now(); window.__passi = [];
        window.__passo = n => window.__passi.push(n + ' ' + Math.round(s.scrollTop) + '/' + s.scrollHeight);
        clearInterval(window.__giro); const g = () => { window.__f.push([Math.round(performance.now() - window.__t0), Math.round(s.scrollTop), s.scrollHeight]); window.__raf = requestAnimationFrame(g); };
        cancelAnimationFrame(window.__raf); g(); return Math.round(s.scrollTop);
      });
      await fai(p);
      await p.waitForTimeout(900);
      const f = await p.evaluate(() => ({ f: window.__f, passi: window.__passi }));
      const c = []; let u = null; f.f.forEach(x => { if (!u || x[1] !== u[1] || x[2] !== u[2]) { c.push(x.join('/')); u = x; } });
      const fine = f.f[f.f.length - 1][1];
      console.log(`${fine === y0 ? 'FERMA' : 'SALTA'}  ${titolo}: ${y0} → ${fine}   ${c.slice(0, 8).join('  ')}${f.passi.length ? '   passi: ' + f.passi.join(' · ') : ''}`);
    } catch (e) { console.log(`ROTTA  ${titolo}: ${String(e && e.message).split('\n')[0]}`); }
  };
  const allunga = async (p, prima) => {
    const box = await p.evaluate(() => { const r = document.querySelector('#ttBody [data-id="1003"] .tszr').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, H: TT_H }; });
    await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.waitForTimeout(60);
    for (let i = 1; i <= 6; i++) { await p.mouse.move(box.x, box.y + .25 * box.H * i / 6); await p.waitForTimeout(16); }
    if (prima) await p.evaluate(prima);
    await p.mouse.up();
  };
  const caso = async (titolo, fai, opz = {}) => { const p = await pagina(opz.vista); if (opz.prima) await p.evaluate(opz.prima); await misura(p, titolo, fai, opz.css); await p.close(); };

  const ALTEZZA = () => { const v = window.buildTT; window.buildTT = () => { const b = document.getElementById('ttBody'); b.style.minHeight = b.offsetHeight + 'px'; v(); void b.offsetHeight; window.__passo && window.__passo('col fondo'); b.style.minHeight = ''; window.__passo && window.__passo('senza'); }; };
  const RIMETTI = () => { const v = window.buildTT; window.buildTT = () => { const s = document.querySelector('.scroll'), y = s.scrollTop; v(); window.__passo && window.__passo('ridisegnato'); if (s.scrollTop !== y) s.scrollTop = y; window.__passo && window.__passo('rimesso'); }; };
  await caso('com\'è', p => p.evaluate(() => buildTT()));
  await caso('rimedio: il riquadro tiene la sua altezza', p => p.evaluate(() => buildTT()), { prima: ALTEZZA });
  await caso('rimedio: si rimette lo scorrimento', p => p.evaluate(() => buildTT()), { prima: RIMETTI });
  await caso('elenco, tiene l\'altezza', p => p.evaluate(() => buildTT()), { prima: ALTEZZA, vista: 'elenco' });
  await caso('il dito, tiene l\'altezza', p => allunga(p), { prima: ALTEZZA });
  await caso('il dito, si rimette', p => allunga(p), { prima: RIMETTI });
  await caso('solo renderAll (una sincronizzazione)', p => p.evaluate(() => renderAll()));
  await caso('il foglio Modifica aperto dal Programma', async p => {
    await p.evaluate(() => { tapAct(0, 1003); }); await p.waitForTimeout(500);
    await p.evaluate(() => { adFromTimetable = true; openActDetail(0, 1003); adFromTimetable = true; }); await p.waitForTimeout(700);
    await p.evaluate(() => { window.__f = []; document.getElementById('adTimeEnd').value = '12:15'; saveActDetail(); });
  });
  /* Oggi: lo stesso contenitore */
  {
    const p = await apriPagina(b, { viaggi: [Object.assign(giappone(-3), { status: 'open' })], larghezza: 390, altezza: 844, chiave: 'o' + Math.random(), attesa: 1500, indirizzo: srv.app + '/Index%202.1.html',
      opzioni: { deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' } });
    p.on('pageerror', e => console.log('   ERRORE', e.message));
    const r = await p.evaluate(async () => {
      const s = document.querySelector('.scroll'), fot = () => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)));
      const giu = s.scrollHeight - s.clientHeight; s.scrollTop = Math.min(200, giu); await fot();
      const y0 = Math.round(s.scrollTop); renderHomeHero(); const y1 = Math.round(s.scrollTop); await fot(); const y2 = Math.round(s.scrollTop);
      s.scrollTop = Math.min(200, giu); await fot(); const z0 = Math.round(s.scrollTop); renderAll(); await fot(); const z1 = Math.round(s.scrollTop);
      return { giu, y0, y1, y2, z0, z1 };
    });
    console.log(`${r.y0 === r.y2 ? 'FERMA' : 'SALTA'}  Oggi, un ridisegno: ${r.y0} → ${r.y1} → ${r.y2} (si può scendere di ${r.giu})`);
    console.log(`${r.z0 === r.z1 ? 'FERMA' : 'SALTA'}  Oggi, renderAll: ${r.z0} → ${r.z1}`);
    await p.close();
  }
  await b.close();
  await srv.chiudi?.();
  process.exit(0);
})();
