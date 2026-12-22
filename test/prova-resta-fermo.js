/* IL PROGRAMMA RESTA FERMO (22 dicembre 2026). Dall'iPhone, nel viaggio in
   Giappone concluso: allungando «Uniqlo Ginza» fino alle 12:15, sopra «Itoya
   Hontren», la pagina saltava in cima, e l'avviso della sovrapposizione si
   metteva sopra la testata. La causa era Safari, non una regola dell'app
   (vedi senzaSalto nell'HTML): riscrivendo quello che sta dentro un
   contenitore che si misura da solo, WebKit lo misura una volta vuoto, e lo
   scorrimento torna a zero. In Chromium non succede: per questo la prova
   gira in WebKit come un iPhone (390 × 844, densita' 3, tocco) e anche in
   Chromium, e legge lo scorrimento a ogni fotogramma per due secondi.

   Il viaggio e' concluso, di quindici giorni, e la pagina sta a meta':
   1. griglia: allungare una tappa finche' si accavalla;
   2. griglia: spostarla sopra un'altra, col dito tenuto premuto;
   3. griglia con tre giorni affiancati: allungare;
   4. elenco: spostare una tappa, e «Annulla»;
   5. elenco: allungarla dal foglio («Modifica», «Salva»), e toglierla;
      spostarla in un altro giorno apre quel giorno, su di lei;
   6. quello che arriva da solo - la modifica di un compagno, i tempi dei
      percorsi, le foto del giorno - non sposta quello che si guarda;
   7. la modifica di un compagno mentre il dito tiene la tappa: non si perde
      ne' la sua ne' la propria;
   8. con «Riduci movimento» niente scorre;
   9. entrando, o cambiando giorno, si apre ancora in cima;
   10. Oggi, scesa: una modifica non la riporta in cima, e nemmeno l'entrata
       della schermata la sposta;
   11. «Elimina questo giorno» apre il giorno dopo (restava lo schermo
       vuoto), e l'ultimo porta a Oggi;
   12. il messaggio nelle cinque lingue, da 320 a 430 px e sullo schermo
       largo, nei due temi: intero, con «Annulla» da toccare, senza avvisi
       sopra la testata;
   13. chi lascia una tappa un po' di lato l'ha spostata: il giorno non
       cambia;
   14. la mappa del giorno rimette in ordine i numeri, senza rinascere;
   15. nessun errore in pagina.
   In ogni spostamento: un messaggio solo, in basso, e le schede che scorrono
   al posto nuovo in un quinto di secondo.
   `node test/prova-resta-fermo.js 1 4` fa solo la 1 e la 4. */
const fs = require('fs');
const path = require('path');
const { apriBrowser, apriWebKit, APP, RADICE } = require('./browser');
const { serverFinti } = require('./rete-finta');
const { apriPagina, giornoA, iso } = require('./schermate');
const { semina } = require('./fotolibro-aiuti');

const r = [], errori = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (nome, f) => { try { await f(); } catch (e) { ok(nome + ' — si è fermata', false, String((e && e.message) || e).split('\n')[0].slice(0, 240)); } };

/* ── il viaggio: come il Giappone 26 dell'iPhone ─────────────────────────── */
const att = (id, name, time, timeEnd, lat, lng, extra = {}) => Object.assign({ id, name, time, timeEnd, lat, lng, who: [1, 2, 3, 4, 5, 6], completed: false, type: 'outdoor', booking: { needed: false, done: false }, notes: '' }, extra);
const TAPPE = [['Mercato di Tsukiji', '08:00', '09:00', 35.6655, 139.7707], ['Hamarikyu', '09:15', '10:15', 35.6597, 139.7635], ['Uniqlo Ginza', '10:30', '11:30', 35.6697, 139.7640],
  ['Itoya Hontren', '11:45', '12:45', 35.6727, 139.7672], ['Pranzo da Gonpachi', '13:00', '14:00', 35.6600, 139.7230], ['Shibuya Sky', '15:00', '16:30', 35.6585, 139.7020],
  ['Santuario Meiji', '17:00', '18:00', 35.6764, 139.6993], ['Cena a Omoide Yokocho', '19:30', '21:00', 35.6930, 139.6995]];
function giappone(da, extra = {}) {
  const N = 15, D = Array.from({ length: N }, (x, i) => iso(giornoA(da + i)));
  return Object.assign({
    id: 1, name: 'Giappone 26', destination: 'Tokyo', currency: 'JPY', status: 'closed', start: D[0], end: D[N - 1],
    participants: ['Zelda', 'Yuri', 'Ximena', 'Wanda', 'Vito', 'Ugo'].map((n, i) => Object.assign({ id: i + 1, name: n }, i ? {} : { isMe: true })),
    guests: [], pois: [], expenses: [], tickets: [], weather: {}, createdAt: 1, suggested: [],
    hotels: [{ id: 5, name: 'Hotel Gracery', tipo: 'hotel', lat: 35.6950, lng: 139.7020, checkIn: D[0], checkOut: D[14] }],
    days: D.map((d, i) => ({ id: 'd' + i, date: d, title: '', activities: TAPPE.map((x, k) => att(1000 * (i + 1) + k + 1, ...x)) }))
  }, extra);
}

/* ── la spia: la pagina a ogni fotogramma ──────────────────────────────────
   Lo scorrimento, gli eventi di scorrimento, dove sta la tappa che si guarda,
   e quante schede stanno scorrendo al posto nuovo. */
const SPIA = () => {
  const s = document.querySelector('.scroll');
  window.__f = null;
  s.addEventListener('scroll', () => { if (window.__f) window.__f.eventi++; }, { passive: true });
  window.__guarda = id => { window.__f = { id, y0: Math.round(s.scrollTop), t0: performance.now(), y: [], top: [], eventi: 0, schede: 0, fine: 0 }; };
  const giro = () => {
    const f = window.__f;
    if (f) {
      f.y.push(Math.round(s.scrollTop));
      const el = f.id != null ? document.querySelector(`#ttBody [data-id="${f.id}"]`) : null;
      if (el) f.top.push(Math.round(el.getBoundingClientRect().top));
      const n = document.getAnimations().filter(a => !(a instanceof CSSAnimation) && !(typeof CSSTransition !== 'undefined' && a instanceof CSSTransition) && a.effect && a.effect.target && a.effect.target.closest('#ttBody')).length;
      f.schede = Math.max(f.schede, n); f.fine = n;
    }
    requestAnimationFrame(giro);
  };
  requestAnimationFrame(giro);
};

(async () => {
  const motori = [];
  try { motori.push({ nome: 'WebKit', b: await apriWebKit(), opz: { deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' }, http: true }); } catch (e) {
    ok('WebKit', !process.env.PROVE_TUTTE, 'saltata: WebKit non è installato (npx playwright install webkit)' + (process.env.PROVE_TUTTE ? ' — e qui non si può saltare' : ''));
  }
  motori.push({ nome: 'Chromium', b: await apriBrowser(), opz: { deviceScaleFactor: 3, isMobile: true, hasTouch: true }, http: false });
  const file = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
  const srv = await serverFinti({ html: fs.readFileSync(file, 'utf8') });

  for (const M of motori) {
    const N = s => `${M.nome}, ${s}`;
    /* il Programma aperto a meta' pagina, con «Uniqlo Ginza» (1003) in vista */
    const apri = async (opz = {}) => {
      const p = await apriPagina(M.b, Object.assign({ viaggi: [opz.viaggio || giappone(-40, opz.extra)], errori, chiave: 'fermo-' + Math.random(), larghezza: 390, altezza: 844, attesa: 500,
        opzioni: Object.assign({}, M.opz, opz.opzioni), indirizzo: M.http ? srv.app + '/Index%202.1.html' : APP }, opz.pagina));
      await p.evaluate(o => { app.settings.ttVista = o.vista; if (o.giorni) app.settings.ttGiorni = o.giorni; localStorage.setItem('geppgo2_scorri_visto', '1'); renderAll(); }, { vista: opz.vista || 'griglia', giorni: opz.giorni });
      if (opz.foto) await semina(p, [0, 1].map(() => ({ giorno: 0, w: 480, h: 360 })));
      await p.evaluate(SPIA);
      await p.evaluate(() => openTimetable());
      await ferma(p); await p.waitForTimeout(450);
      return p;
    };
    /* la pagina entra salendo di 10 px (`fade`): finche' sale, le misure
       sono sbagliate. In WebKit, alla prima pagina, sale anche mezzo secondo
       dopo: la maniglia si misurava 10 px piu' in basso e il gesto la mancava. */
    const ferma = p => p.waitForFunction(() => { const a = document.querySelector('.page.active'); return a && !a.getAnimations().some(x => x.playState === 'running' || x.pending) && !new DOMMatrix(getComputedStyle(a).transform).f; }, null, { timeout: 15000 });
    const aMeta = async (p, id = 1003, dove = 420) => {
      await p.evaluate(([id, dove]) => { ttLascia(); const s = document.querySelector('.scroll'), el = document.querySelector(`#ttBody [data-id="${id}"]`); s.scrollTop += el.getBoundingClientRect().top - dove; }, [id, dove]);
      await p.waitForTimeout(250);
      const y = await p.evaluate(() => Math.round(document.querySelector('.scroll').scrollTop));
      const top = await p.evaluate(id => Math.round(document.querySelector(`#ttBody [data-id="${id}"]`).getBoundingClientRect().top), id);
      if (y < 40 || Math.abs(top - dove) > 1) throw new Error(`la pagina non sta a metà: ${y}, la tappa a ${top} invece di ${dove}`);
      return y;
    };
    const guarda = (p, id) => p.evaluate(id => __guarda(id), id);
    /* due secondi dopo il gesto, e almeno una dozzina di fotogrammi: con la
       macchina carica in un secondo ne passava uno solo */
    const leggi = async (p, ms = 2000) => {
      await p.waitForTimeout(ms);
      await p.waitForFunction(() => window.__f.y.length >= 12, null, { timeout: 20000 }).catch(() => {});
      return p.evaluate(() => {
        const f = window.__f, b = document.getElementById('ttUndoBar'), t = document.querySelector('.toast');
        return { y0: f.y0, n: f.y.length, min: Math.min(...f.y), max: Math.max(...f.y), eventi: f.eventi, schede: f.schede, fine: f.fine, topMin: Math.min(...f.top), topMax: Math.max(...f.top),
          barra: b.classList.contains('on') ? document.getElementById('ttUndoTxt').textContent.replace(/\u00a0/g, ' ') : '', toast: t ? t.textContent : '' };
      });
    };
    const fermo = m => m.n > 8 && m.min === m.y0 && m.max === m.y0;
    const dico = m => `${m.y0} → ${m.min}…${m.max} in ${m.n} fotogrammi, eventi ${m.eventi}`;
    /* la maniglia in fondo al riquadro, tirata giu' di tanti quarti d'ora */
    const allunga = async (p, id, quarti) => {
      const q = await p.evaluate(id => { const r = document.querySelector(`#ttBody [data-id="${id}"] .tszr`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, H: TT_H }; }, id);
      const dy = quarti / 4 * q.H;
      await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.waitForTimeout(40);
      for (let i = 1; i <= 5; i++) { await p.mouse.move(q.x, q.y + dy * i / 5); await p.waitForTimeout(16); }
      await p.mouse.up();
    };
    /* il dito tenuto premuto sulla scheda, poi portata di `dy` pixel */
    const prendi = async (p, id, dy) => {
      const q = await p.evaluate(id => { const e = document.querySelector(`#ttBody [data-id="${id}"]`), r = (e.querySelector('.pl-scheda') || e).getBoundingClientRect(); return { x: r.left + r.width * .6, y: r.top + Math.min(18, r.height / 2), H: TT_H }; }, id);
      await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.waitForTimeout(720);
      const d = typeof dy === 'function' ? dy(q.H) : dy;
      for (let i = 1; i <= 6; i++) { await p.mouse.move(q.x, q.y + d * i / 6); await p.waitForTimeout(16); }
    };
    const ore = (p, id) => p.evaluate(id => { for (const d of T().days) { const a = d.activities.find(x => x.id === id); if (a) return `${a.time}-${a.timeEnd}`; } return null; }, id);
    const unoSolo = (m, frase) => m.barra === frase && !m.toast;

    if (fare(1)) await prova(N('1'), async () => {
      const p = await apri(); await aMeta(p); await guarda(p);
      await allunga(p, 1003, 3);
      const m = await leggi(p);
      ok(N('1. griglia: «Uniqlo Ginza» allungata fino alle 12:15, sopra «Itoya Hontren», e la pagina resta ferma a ogni fotogramma per due secondi'), fermo(m) && (await ore(p, 1003)) === '10:30-12:15', dico(m));
      ok(N('1. … un messaggio solo, in basso: «Uniqlo Ginza finisce alle 12:15 · si accavalla con Itoya Hontren»'), unoSolo(m, 'Uniqlo Ginza finisce alle 12:15 · si accavalla con Itoya Hontren'), JSON.stringify([m.barra, m.toast]));
      ok(N('1. … e le schede scorrono al posto nuovo, poi si fermano'), m.schede >= 2 && m.fine === 0, `${m.schede} schede in moto, alla fine ${m.fine}`);
      await guarda(p); await p.click('#ttUndo'); const u = await leggi(p, 900);
      ok(N('1. «Annulla» rimette la fine di prima, e la pagina resta ferma'), fermo(u) && (await ore(p, 1003)) === '10:30-11:30' && u.toast === '↩ Durata di prima' && !u.barra, dico(u) + ' · ' + u.toast);
      await p.close();
    });

    if (fare(2)) await prova(N('2'), async () => {
      const p = await apri(); await aMeta(p); await guarda(p);
      await prendi(p, 1003, H => H); await p.mouse.up();
      const m = await leggi(p);
      ok(N('2. griglia: spostata un\'ora dopo, sopra un\'altra, e la pagina resta ferma'), fermo(m) && (await ore(p, 1003)) === '11:30-12:30', dico(m) + ' · ' + await ore(p, 1003));
      ok(N('2. … un messaggio solo: «Uniqlo Ginza spostata alle 11:30 · si accavalla con Itoya Hontren»'), unoSolo(m, 'Uniqlo Ginza spostata alle 11:30 · si accavalla con Itoya Hontren'), JSON.stringify([m.barra, m.toast]));
      /* la prima tappa piu' tardi: la griglia non riparte dalle ore dopo sotto
         gli occhi */
      await p.evaluate(() => clearDragUndo()); await aMeta(p, 1001, 330); const ora0 = await p.evaluate(() => ttDa);
      await guarda(p, 1004); await prendi(p, 1001, H => 2 * H); await p.mouse.up(); const t = await leggi(p, 1200);
      ok(N('2. … spostata la prima tappa due ore dopo, il resto della giornata resta dov\'è'), fermo(t) && t.topMax - t.topMin <= 1 && (await p.evaluate(() => ttDa)) === ora0 && (await ore(p, 1001)) === '10:00-11:00', dico(t) + ` · «Itoya» fra ${t.topMin} e ${t.topMax}, griglia da ${ora0} a ${await p.evaluate(() => ttDa)}`);
      await p.close();
    });

    if (fare(3)) await prova(N('3'), async () => {
      const p = await apri({ giorni: 3 }); await aMeta(p); await guarda(p);
      await allunga(p, 2003, 3); const m = await leggi(p);
      ok(N('3. griglia con tre giorni: allungata nel secondo, e la pagina resta ferma'), fermo(m) && (await ore(p, 2003)) === '10:30-12:15' && (await ore(p, 1003)) === '10:30-11:30', dico(m));
      ok(N('3. … con lo stesso messaggio'), unoSolo(m, 'Uniqlo Ginza finisce alle 12:15 · si accavalla con Itoya Hontren'), JSON.stringify([m.barra, m.toast]));
      await p.close();
    });

    if (fare(4)) await prova(N('4'), async () => {
      const p = await apri({ vista: 'elenco' }); await aMeta(p, 1004, 430); await guarda(p);
      /* «Itoya Hontren» portata sopra «Uniqlo Ginza»: parte alla fine di
         Hamarikyu piu' il tragitto, e Uniqlo comincia alle 10:30 */
      const su = await p.evaluate(() => { const a = document.querySelector('#ttBody [data-id="1004"]').getBoundingClientRect(), b = document.querySelector('#ttBody [data-id="1003"]').getBoundingClientRect(); return b.top - a.top - 4; });
      await prendi(p, 1004, su); await p.mouse.up();
      const m = await leggi(p), o = await ore(p, 1004);
      ok(N('4. elenco: «Itoya Hontren» portata prima di «Uniqlo Ginza», sopra il suo orario, e la pagina resta ferma'), fermo(m) && /^10:[1-4]/.test(o), dico(m) + ' · ' + o);
      ok(N('4. … un messaggio solo, con chi si accavalla'), unoSolo(m, `Itoya Hontren spostata alle ${o.slice(0, 5)} · si accavalla con Uniqlo Ginza`), JSON.stringify([m.barra, m.toast]));
      ok(N('4. … e le schede scorrono al posto nuovo, poi si fermano'), m.schede >= 2 && m.fine === 0, `${m.schede} in moto, alla fine ${m.fine}`);
      await guarda(p); await p.click('#ttUndo'); const u = await leggi(p, 900);
      ok(N('4. «Annulla» la rimette, e la pagina resta ferma'), fermo(u) && (await ore(p, 1004)) === '11:45-12:45' && u.toast === '↩ Spostamento annullato', dico(u));
      await p.close();
    });

    if (fare(5)) await prova(N('5'), async () => {
      const p = await apri({ vista: 'elenco' }); await aMeta(p);
      /* il foglio della tappa, «Ora di fine», «Salva» */
      await p.evaluate(() => openActDetail(0, 1003)); await p.waitForTimeout(500);
      await p.fill('#adTimeEnd', '12:15'); await guarda(p); await p.evaluate(() => saveActDetail());
      const m = await leggi(p);
      ok(N('5. elenco: allungata dal foglio («Modifica», «Salva») fino alle 12:15, e la pagina resta ferma'), fermo(m) && (await ore(p, 1003)) === '10:30-12:15', dico(m));
      ok(N('5. … «Salvato · si accavalla con Itoya Hontren», in un messaggio solo'), m.toast === 'Salvato · si accavalla con Itoya Hontren' && !m.barra, JSON.stringify([m.barra, m.toast]));
      const eti = await p.evaluate(() => document.querySelector('#ttBody [data-id="1003"]').textContent);
      ok(N('5. … e la giornata lo mostra subito: la fine nuova e «Si accavalla con Itoya Hontren»'), /12:15/.test(eti) && /Si accavalla con Itoya Hontren/.test(eti), eti.slice(0, 120));
      /* tolta dalla scheda del posto: la giornata aperta la teneva */
      await guarda(p, 1004); await p.evaluate(() => { tapAct(0, 1002); }); await p.waitForTimeout(500);
      await p.evaluate(() => { psElimina(); }); await p.waitForTimeout(400);
      await p.evaluate(() => { [...document.querySelectorAll('.confirm-a button')].filter(x => x.getClientRects().length).pop().click(); });
      const via = await leggi(p, 1200), resta = await p.evaluate(() => !!document.querySelector('#ttBody [data-id="1002"]'));
      ok(N('5. una tappa tolta dalla sua scheda se ne va dalla giornata aperta'), !resta && via.min > 40, dico(via));
      /* in un altro giorno: quel giorno, su di lei */
      await p.evaluate(() => openActDetail(0, 1007)); await p.waitForTimeout(500);
      await p.evaluate(() => { document.getElementById('adDay').value = '3'; saveActDetail(); }); await p.waitForTimeout(1300);
      const la = await p.evaluate(() => { const e = document.querySelector('#ttBody [data-id="1007"]'), t = document.getElementById('ttTestata').getBoundingClientRect().bottom; const r = e && e.getBoundingClientRect(); return { giorno: ttDay, top: r && Math.round(r.top - t), sotto: r && r.bottom <= sopraLaBarra() + 1 }; });
      ok(N('5. spostata in un altro giorno, si apre quel giorno con lei a vista'), la.giorno === 3 && la.top >= -1 && la.top < 200, JSON.stringify(la));
      await p.close();
    });

    if (fare(6)) await prova(N('6'), async () => {
      for (const vista of ['griglia', 'elenco']) {
        const p = await apri({ vista, extra: { cid: 'cloud-1' }, foto: false }); await aMeta(p, 1005, 430);
        const da = async (che, fai) => {
          await guarda(p, 1005); await p.evaluate(fai); const m = await leggi(p, 900);
          ok(N(`6. ${vista}: ${che}, e «Pranzo da Gonpachi» resta dov'è`), m.n > 8 && m.topMax - m.topMin <= 1 && m.min > 40, `fra ${m.topMin} e ${m.topMax}, scorrimento da ${m.y0} a ${m.min}…${m.max}`);
        };
        /* un compagno aggiunge una tappa la mattina e cambia un'ora */
        await da('arriva la modifica di un compagno', () => {
          const c = JSON.parse(JSON.stringify(cleanTrip(T()))); c.days[0].activities.push({ id: 77001, name: 'Gyoza di Yuri', time: '07:00', timeEnd: '07:45', type: 'any', notes: '', who: [1, 2, 3, 4, 5, 6], completed: false, booking: { needed: false, done: false }, lat: 35.66, lng: 139.77 });
          handleRealtimeChange({ eventType: 'UPDATE', new: { id: 'cloud-1', data: c, updated_by: 'un-altro', invite_code: 'ABC' } });
        });
        ok(N(`6. … e la sua tappa c'è`), await p.evaluate(() => !!document.querySelector('#ttBody [data-id="77001"]') && T().days[0].activities.some(a => a.id === 77001)));
        await da('arrivano i tempi veri dei percorsi', () => { percorsiRidisegna(); });
        await da('si ridisegna tutta l\'app', () => { renderAll(); });
        await semina(p, [0, 1].map(() => ({ giorno: 0, w: 480, h: 360 })));
        await da('arrivano le foto del giorno', () => { renderDayPhotos(); });
        ok(N(`6. … e la striscia delle foto c'è`), await p.evaluate(() => document.querySelectorAll('#dayPhotos img').length) === 2);
        await p.close();
      }
    });

    if (fare(7)) await prova(N('7'), async () => {
      for (const vista of ['griglia', 'elenco']) {
        const p = await apri({ vista, extra: { cid: 'cloud-1' } }); await aMeta(p); await guarda(p);
        await prendi(p, 1003, H => vista === 'griglia' ? H : 150);
        await p.evaluate(() => {
          /* questo telefono e il cloud erano d'accordo: quello che arriva e' cambiato di là */
          lastPush['cloud-1'] = JSON.stringify(cleanTrip(T()));
          const c = JSON.parse(lastPush['cloud-1']); c.days[0].activities.find(a => a.id === 1006).name = 'Shibuya Sky al tramonto';
          handleRealtimeChange({ eventType: 'UPDATE', new: { id: 'cloud-1', data: c, updated_by: 'un-altro', invite_code: 'ABC' } });
        });
        await p.waitForTimeout(200); await p.mouse.up(); const m = await leggi(p, 1200);
        const d = await p.evaluate(() => { const v = id => T().days[0].activities.find(a => a.id === id); return { ora: v(1003).time, nome: v(1006).name, sch: document.querySelector('#ttBody [data-id="1003"]').textContent, sky: document.querySelector('#ttBody [data-id="1006"]').textContent }; });
        ok(N(`7. ${vista}: la modifica di un compagno arrivata col dito sulla tappa non perde né la sua né la propria, e la pagina resta ferma`), fermo(m) && d.ora !== '10:30' && d.sch.includes(d.ora) && d.nome === 'Shibuya Sky al tramonto' && /al tramonto/.test(d.sky), `${dico(m)} · ${d.ora} · ${d.nome}`);
        await p.close();
      }
    });

    if (fare(8)) await prova(N('8'), async () => {
      const p = await apri({ opzioni: { reducedMotion: 'reduce' } }); await aMeta(p); await guarda(p);
      await allunga(p, 1003, 3); const m = await leggi(p, 900);
      ok(N('8. con «Riduci movimento» le schede vanno al posto nuovo senza scorrere, e la pagina resta ferma'), fermo(m) && m.schede === 0 && (await ore(p, 1003)) === '10:30-12:15', `${dico(m)}, ${m.schede} in moto`);
      await p.close();
    });

    if (fare(9)) await prova(N('9'), async () => {
      const p = await apri(); await aMeta(p); await allunga(p, 1003, 3); await p.waitForTimeout(400);
      await p.tap('.nav-item[data-p="plan"]'); await p.waitForTimeout(400);
      await p.evaluate(() => { const s = document.querySelector('.scroll'); s.scrollTop = s.scrollHeight; });
      await p.tap('.nav-item[data-p="mDay"]'); await p.waitForTimeout(150); await guarda(p); const m = await leggi(p, 1200);
      ok(N('9. rientrando nel Programma del viaggio concluso si apre in cima'), m.n > 8 && m.max === 0, dico(m));
      await aMeta(p); await p.evaluate(() => openDay(4)); await p.waitForTimeout(150); await guarda(p); const c = await leggi(p, 900);
      ok(N('9. … e cambiando giorno anche'), c.n > 8 && c.max === 0 && await p.evaluate(() => ttDay) === 4, dico(c));
      /* il giorno scelto si vede nella fila, anche il tredicesimo */
      await p.evaluate(() => openDay(12)); await p.waitForTimeout(300);
      const g = await p.evaluate(() => { const f = document.getElementById('dayChips').getBoundingClientRect(), o = document.querySelector('#dayChips .giorno.on').getBoundingClientRect(); return { si: o.left >= f.left - 1 && o.right <= f.right + 1, x: Math.round(o.left), da: Math.round(f.left), a: Math.round(f.right) }; });
      ok(N('9. … col giorno scelto a vista nella fila dei giorni'), g.si, JSON.stringify(g));
      await p.close();
    });

    if (fare(10)) await prova(N('10'), async () => {
      const p = await apri({ viaggio: giappone(-3, { status: 'open' }) });
      await p.evaluate(() => go('plan')); await p.waitForTimeout(900);
      const y = await p.evaluate(() => { const s = document.querySelector('.scroll'); s.scrollTop = 200; return Math.round(s.scrollTop); }); await p.waitForTimeout(200);
      await guarda(p); await p.evaluate(() => renderAll()); const m = await leggi(p, 900);
      ok(N('10. Oggi, scesa di 200 px: una modifica che arriva non la riporta in cima'), y > 100 && fermo(m), dico(m));
      await p.close();
      /* una schermata entra salendo di 10 px, e Safari ci ancorava lo
         scorrimento: chi scorreva in quel momento, se intanto la schermata si
         ridisegnava, si trovava la pagina 10 px piu' in su. Con la macchina
         carica succedeva una volta su dodici: qui l'entrata si ferma apposta
         all'inizio, si scorre, la schermata si ridisegna, e poi l'entrata
         finisce (cosi', sul codice di prima, succedeva ogni volta). */
      const giri = [];
      for (let g = 0; g < 2; g++) {
        const q = await apri({ viaggio: giappone(-3, { status: 'open' }) }), entra = f => q.evaluate(f).then(() => q.waitForTimeout(250));
        await entra(() => { go('plan'); const a = document.querySelector('.page.active').getAnimations()[0]; a.pause(); a.currentTime = 0; });
        await entra(() => { document.querySelector('.scroll').scrollTop = 200; });
        await entra(() => renderAll());
        const su = await q.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.page.active')).transform).f);
        await guarda(q); await q.evaluate(() => document.querySelector('.page.active').getAnimations()[0].finish());
        giri.push(Object.assign(await leggi(q, 700), { su })); await q.close();
      }
      ok(N('10. … e chi scorre mentre la schermata sta ancora entrando resta dov\'è'), giri.every(e => e.su === 10 && e.y0 === 200 && fermo(e)), giri.map(e => `${dico(e)}, la schermata era a ${e.su} px`).join(' · '));
    });

    if (fare(11)) await prova(N('11'), async () => {
      const v = giappone(-40); v.days = v.days.slice(0, 2);
      const p = await apri({ viaggio: v, vista: 'elenco' });
      const elimina = async () => {
        await p.evaluate(() => askDelDayTT()); await p.waitForTimeout(400);
        await p.evaluate(() => { [...document.querySelectorAll('.confirm-a button')].filter(x => x.getClientRects().length).pop().click(); }); await p.waitForTimeout(700);
        return p.evaluate(() => ({ pagina: [...document.querySelectorAll('.page.active')].map(x => x.id).join(), giorni: T().days.length, vede: document.querySelector('.scroll').innerText.trim().length, tappe: document.querySelectorAll('#ttBody [data-id]').length }));
      };
      const a = await elimina();
      ok(N('11. «Elimina questo giorno» apre il giorno che resta (era lo schermo vuoto)'), a.pagina === 'mDay' && a.giorni === 1 && a.tappe >= 8, JSON.stringify(a));
      const b = await elimina();
      ok(N('11. … e tolto l\'ultimo si torna a Oggi'), b.pagina === 'plan' && b.giorni === 0 && b.vede > 20, JSON.stringify(b));
      await p.close();
    });

    if (fare(12)) await prova(N('12'), async () => {
      const FRASI = { it: 'Uniqlo Ginza finisce alle 12:15 · si accavalla con Itoya Hontren', en: 'Uniqlo Ginza ends at 12:15 · overlaps Itoya Hontren', es: 'Uniqlo Ginza termina a las 12:15 · se solapa con Itoya Hontren',
        fr: 'Uniqlo Ginza finit à 12:15 · chevauche Itoya Hontren', pt: 'Uniqlo Ginza acaba às 12:15 · sobrepõe-se a Itoya Hontren' };
      /* in WebKit due misure bastano: la disposizione e' la stessa */
      const giri = M.nome === 'WebKit' ? [['it', 320, 700, 'chiaro'], ['fr', 390, 844, 'scuro']]
        : [['it', 320, 700, 'chiaro'], ['en', 360, 740, 'scuro'], ['es', 320, 700, 'scuro'], ['fr', 390, 844, 'chiaro'], ['pt', 320, 700, 'chiaro'], ['fr', 430, 932, 'scuro'], ['it', 820, 1180, 'chiaro'], ['pt', 1280, 800, 'scuro']];
      for (const [lingua, w, h, tema] of giri) {
        const p = await apri({ pagina: { lingua, larghezza: w, altezza: h, tema } }); await aMeta(p); await guarda(p);
        await allunga(p, 1003, 3); const m = await leggi(p, 700);
        const b = await p.evaluate(() => {
          const bar = document.getElementById('ttUndoBar').getBoundingClientRect(), t = document.getElementById('ttUndoTxt'), u = document.getElementById('ttUndo'), q = u.getBoundingClientRect(), tr = t.getBoundingClientRect();
          const nav = [...document.querySelectorAll('.nav-item')].filter(x => x.getClientRects().length).map(x => x.getBoundingClientRect());
          const sopra = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
          return { dentro: bar.left >= 0 && bar.right <= innerWidth + .5, intera: t.scrollWidth <= t.clientWidth + 1 && tr.right <= q.left + 1, largo: Math.round(bar.width),
            tocca: !!sopra && u.contains(sopra), alto: Math.round(q.height), barraSu: nav.every(n => bar.bottom <= n.top + 1 || bar.top >= n.bottom - 1 || bar.left >= n.right - 1 || bar.right <= n.left + 1), sotto: bar.top > document.getElementById('ttTestata').getBoundingClientRect().bottom };
        });
        ok(N(`12. ${lingua}, ${w} px, tema ${tema}: il messaggio intero, in basso, con «Annulla» che si tocca, e nessun altro`), unoSolo(m, FRASI[lingua]) && fermo(m) && b.dentro && b.intera && b.tocca && b.barraSu && b.sotto, JSON.stringify([m.barra, m.toast, b]));
        if (M.nome === 'Chromium' && (lingua === 'it' || lingua === 'pt')) {
          await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
          const v = await p.evaluate(async () => (await axe.run('#mDay', { resultTypes: ['violations'] })).violations.filter(x => ['serious', 'critical'].includes(x.impact)).map(x => x.id + ': ' + x.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')));
          ok(N(`12. … axe: niente di grave sulla giornata col messaggio (${w} px, tema ${tema})`), !v.length, v.join(' | '));
        }
        await p.close();
      }
    });

    if (fare(13) && M.nome === 'Chromium') await prova(N('13'), async () => {
      const p = await apri(); await aMeta(p);
      const cdp = await p.context().newCDPSession(p);
      const q = await p.evaluate(() => { const r = document.querySelector('#ttBody [data-id="1003"]').getBoundingClientRect(); return { x: r.left + r.width * .7, y: r.top + 16, H: TT_H }; });
      const tocco = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await tocco('touchStart', q.x, q.y); await p.waitForTimeout(720);
      for (let i = 1; i <= 6; i++) { await tocco('touchMove', q.x - 110 * i / 6, q.y + q.H * i / 6); await p.waitForTimeout(16); }
      await tocco('touchEnd'); await p.waitForTimeout(500);
      const d = await p.evaluate(() => ({ giorno: ttDay, ora: T().days[0].activities.find(a => a.id === 1003).time }));
      ok(N('13. lasciata una tappa un po\' di lato, è spostata e il giorno non cambia'), d.giorno === 0 && d.ora === '11:30', JSON.stringify(d));
      /* il giorno col dito si cambia ancora */
      await tocco('touchStart', 320, 330); for (let i = 1; i <= 6; i++) { await tocco('touchMove', 320 - 200 * i / 6, 330); await p.waitForTimeout(16); } await tocco('touchEnd'); await p.waitForTimeout(500);
      ok(N('13. … e scorrendo di lato la giornata si va ancora al giorno dopo'), await p.evaluate(() => ttDay) === 1, String(await p.evaluate(() => ttDay)));
      await p.close();
    });

    if (fare(14) && M.nome === 'Chromium') await prova(N('14'), async () => {
      const p = await apri({ pagina: { larghezza: 1024, altezza: 900 } });
      await p.waitForFunction(() => dayMapObj && dayMapObj._g && dayMapObj._g.voci, null, { timeout: 20000 });
      const numeri = () => p.evaluate(() => Object.fromEntries(dayMapObj._g.voci.filter(v => v.a).map(v => [v.a.id, v.n])));
      const prima = await numeri(); await p.evaluate(() => { window.__mappa = dayMapObj; });
      /* la prima tappa della giornata diventa l'ultima */
      await p.evaluate(() => { const a = T().days[0].activities.find(x => x.id === 1001); a.time = '22:00'; a.timeEnd = '23:00'; save(); buildTT(); });
      await p.waitForTimeout(400);
      const dopo = await numeri();
      const h = await p.evaluate(() => ({ stessa: window.__mappa === dayMapObj, segni: document.querySelectorAll('#dayMap .g-segno.pin').length, scritto: dayMapSegni[1001].getElement().textContent.trim() }));
      ok(N('14. spostata una tappa, i numeri sulla mappa seguono la giornata, e la mappa è la stessa'), prima[1001] === 1 && dopo[1001] === 8 && dopo[1002] === 1 && h.stessa && h.segni === 8 && h.scritto === '8', JSON.stringify([prima[1001], dopo[1001], h]));
      await p.close();
    });
    await M.b.close();
  }

  if (fare(15)) ok('15. nessun errore in pagina', !errori.length, errori.slice(0, 4).join(' | '));
  if (srv.chiudi) await srv.chiudi();
  console.log(r.join('\n'));
  const ko = r.filter(x => x.startsWith(' FALLITO')).length;
  console.log(`\n${r.length - ko}/${r.length} passati`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.log(r.join('\n')); console.error(e); process.exit(1); });
