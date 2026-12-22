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

  const conta = () => { window.__sc = 0; document.querySelector('.scroll').addEventListener('scroll', () => window.__sc++, { passive: true }); };
  const A1 = () => { const v = window.buildTT; window.buildTT = () => { const b = document.getElementById('ttBody'); b.style.minHeight = b.offsetHeight + 'px'; void b.offsetHeight; v(); void b.offsetHeight; window.__passo && window.__passo('col fondo'); b.style.minHeight = ''; window.__passo && window.__passo('senza'); }; };
  const A2 = () => { const v = window.buildTT; window.buildTT = () => { const b = document.querySelector('.tt-sheet'); b.style.minHeight = b.offsetHeight + 'px'; v(); void b.offsetHeight; window.__passo && window.__passo('col fondo'); b.style.minHeight = ''; window.__passo && window.__passo('senza'); }; };
  const RIMETTI = () => { const v = window.buildTT; window.buildTT = () => { const s = document.querySelector('.scroll'), y = s.scrollTop; v(); if (s.scrollTop !== y) s.scrollTop = y; window.__passo && window.__passo('rimesso'); }; };
  const eventi = async p => { await p.waitForTimeout(400); console.log('        eventi di scorrimento: ' + await p.evaluate(() => window.__sc)); };
  const casoE = async (titolo, prima, vista) => { const p = await pagina(vista); await p.evaluate(prima); await misura(p, titolo, async q => { await q.evaluate(conta); await q.evaluate(() => buildTT()); }); await eventi(p); await p.close(); };
  await casoE('il riquadro delle tappe tiene l\'altezza, applicata prima', A1);
  await casoE('il contenitore tiene l\'altezza', A2);
  await casoE('elenco, il riquadro applicato prima', A1, 'elenco');
  await casoE('elenco, il contenitore', A2, 'elenco');
  await casoE('si rimette lo scorrimento', RIMETTI);
  /* le schede che scorrono al posto nuovo: trasformazioni, o posizioni */
  const anima = tipo => `(() => { const v = window.buildTT; window.buildTT = () => { const s = document.querySelector('.scroll'), y = s.scrollTop; v(); if (s.scrollTop !== y) s.scrollTop = y; document.querySelectorAll('#ttBody [data-id]').forEach((el, i) => { ${tipo === 'trasforma' ? "el.animate([{ transform: 'translateY(' + (i % 2 ? 60 : -60) + 'px)' }, { transform: 'none' }], { duration: 200 })" : "const a = el.offsetTop, h = el.offsetHeight; el.animate({ top: [(a - 60) + 'px', a + 'px'], height: [(h + 40) + 'px', h + 'px'] }, { duration: 200 })"}; }); }; })()`;
  for (const [n, tipo, vista, ancora] of [['griglia, trasformazioni', 'trasforma', 'griglia', true], ['griglia, posizioni e altezze', 'posti', 'griglia', true], ['elenco, trasformazioni', 'trasforma', 'elenco', true], ['griglia, trasformazioni, ancoraggio spento', 'trasforma', 'griglia', false]]) {
    const p = await pagina(vista);
    await p.evaluate(anima(tipo));
    if (!ancora) await p.evaluate(() => { document.querySelector('.scroll').style.overflowAnchor = 'none'; });
    await misura(p, 'animate: ' + n, async q => { await q.evaluate(conta); await q.evaluate(() => buildTT()); });
    await eventi(p); await p.close();
  }
  {
    const p = await apriPagina(b, { viaggi: [Object.assign(giappone(-3), { status: 'open' })], larghezza: 390, altezza: 844, chiave: 'o' + Math.random(), attesa: 1500, indirizzo: srv.app + '/Index%202.1.html',
      opzioni: { deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' } });
    p.on('pageerror', e => console.log('   ERRORE', e.message));
    for (const [n, come] of [['l\'altezza tenuta', 1], ['si rimette', 2]]) {
      const r = await p.evaluate(async come => {
        const s = document.querySelector('.scroll'), box = document.getElementById('homeHero'), fot = () => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)));
        s.scrollTop = 200; await fot(); let n = 0; s.addEventListener('scroll', () => n++);
        const y0 = Math.round(s.scrollTop);
        if (come === 1) { box.style.minHeight = box.offsetHeight + 'px'; renderHomeHero(); void box.offsetHeight; box.style.minHeight = ''; } else { const y = s.scrollTop; renderHomeHero(); s.scrollTop = y; }
        const y1 = Math.round(s.scrollTop); await fot(); await fot(); return { y0, y1, y2: Math.round(s.scrollTop), n };
      }, come);
      console.log(`${r.y0 === r.y2 ? 'FERMA' : 'SALTA'}  Oggi, ${n}: ${r.y0} → ${r.y1} → ${r.y2}, eventi ${r.n}`);
    }
    await p.close();
  }
  await b.close();
  await srv.chiudi?.();
  process.exit(0);
})();
