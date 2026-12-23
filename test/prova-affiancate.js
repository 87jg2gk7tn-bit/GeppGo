/* ELENCO: LE TAPPE AFFIANCATE E LA GIORNATA INTERA (22 dicembre 2026).
   Dall'iPhone, nel viaggio in Giappone: domenica 9 il gruppo si divide,
   quattro a Fujiyoshida dalle 07:00 alle 21:00 e due a Disneysea dalle 09:30
   alle 21:00, e l'elenco li metteva uno sotto l'altro, come se si facessero
   in fila; e a sinistra c'erano solo gli orari delle tappe. Qui, col viaggio
   di test/viaggio-programma.js (viaggioAffiancate):
   1. due tappe insieme: due colonne sotto la stessa fascia oraria, ognuna
      con l'orario, il nome intero e chi partecipa, e il suo tragitto sopra;
      finita la sovrapposizione si torna a una colonna sola, con la strada
      di ognuno dei due gruppi;
   2. le ore a sinistra coprono tutta la giornata, da 00 a 24, senza buchi
      ne' doppioni, in ogni giornata: quelle libere in una riga sottile, le
      altre una per una, ognuna all'altezza di quello che succede;
   3. una tappa lunga che ne contiene altre brevi: lei in una colonna, le
      brevi in ordine nell'altra, coi loro tragitti;
   4. tre e quattro tappe insieme: la fila scorre di lato, si vede che
      continua, e scorrendola non si cambia giorno;
   5. la tappa che passa la mezzanotte, e il giorno dopo quella che continua;
   6. un tocco su un'ora libera apre «Aggiungi al giorno» con l'ora scritta;
   7. ogni gruppo ha il suo mezzo: cambiarne uno non cambia l'altro, e i
      minuti di tutti finiscono nel totale;
   8. spostare una tappa col dito: resta nella colonna della sua gente, e
      quando non si accavalla piu' con nessuno torna larga quanto l'elenco,
      con la pagina ferma (il gesto per intero: prova-in-mano.js);
   9. cinque lingue, da 320 a 440 px e sullo schermo largo, nei due temi;
   10. axe: niente di grave;
   11. nessun errore in pagina.
   Le colonne prendono le righe della fascia (subgrid): per questo 1-5 e 8
   girano anche in WebKit come un iPhone.
   `node test/prova-affiancate.js 1 4` fa solo la 1 e la 4. */
const fs = require('fs');
const path = require('path');
const { apriBrowser, apriWebKit, APP, RADICE } = require('./browser');
const { serverFinti } = require('./rete-finta');
const { apriPagina } = require('./schermate');
const { viaggioAffiancate } = require('./viaggio-programma');

const r = [], errori = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (nome, f) => { try { await f(); } catch (e) { ok(nome + ' — si è fermata', false, String((e && e.message) || e).split('\n')[0].slice(0, 240)); } };
const J = JSON.stringify;

/* ── quello che si vede nell'elenco, da sopra a sotto ───────────────────── */
const LEGGI = () => {
  const ri = el => { const q = el.getBoundingClientRect(); return { l: Math.round(q.left * 10) / 10, r: Math.round(q.right * 10) / 10, t: Math.round(q.top * 10) / 10, b: Math.round(q.bottom * 10) / 10 }; };
  const testo = (el, sel) => { const x = el.querySelector(sel); return x ? x.textContent.replace(/\s+/g, ' ').trim() : ''; };
  const lista = document.querySelector('#ttBody .pl-linea');
  if (!lista) return { voci: [], ore: [], libere: [], tratti: [], fasce: [] };
  const voci = [...lista.querySelectorAll('.pl-voce')].map(li => {
    const n = li.querySelector('.pl-nome'), q = li.querySelector('.pl-quando'), cs = getComputedStyle(n), box = li.closest('.pl-colonne');
    const rg = document.createRange(); rg.selectNodeContents(n); const tn = rg.getBoundingClientRect(), sc = li.querySelector('.pl-scheda').getBoundingClientRect();
    return { id: li.dataset.id || li.dataset.tr, nome: n.textContent, quando: testo(li, '.pl-quando'), chi: testo(li, '.pl-chi span'), sotto: testo(li, '.pl-sotto'), ieri: li.classList.contains('pl-ieri'),
      q: ri(li.querySelector('.pl-scheda')), yOra: q ? (q.getBoundingClientRect().top + 8.5) : null, col: box ? parseInt(li.style.gridColumnStart, 10) : 0, fascia: box ? [...lista.querySelectorAll('.pl-colonne')].indexOf(box) : -1,
      /* intero: le lettere tutte dentro la scheda, senza tagli ne' puntini */
      intero: tn.left >= sc.left && tn.right <= sc.right + .6 && tn.top >= sc.top && tn.bottom <= sc.bottom + .6 && cs.overflowY === 'visible' && (cs.webkitLineClamp === 'none' || !cs.webkitLineClamp) && !/…$/.test(n.textContent), px: parseFloat(cs.fontSize) };
  });
  const ore = [...lista.querySelectorAll('.pl-h')].filter(x => x.textContent.trim()).map(x => { const q = x.getBoundingClientRect(); return { t: x.textContent.trim(), y: q.top + 8, l: q.left, r: q.right }; });
  const tratti = [...lista.querySelectorAll('.pl-tratto')].map(li => { const box = li.closest('.pl-colonne'); return { tr: li.dataset.tr, col: box ? parseInt(li.style.gridColumnStart, 10) : 0, testi: [...li.querySelectorAll('.pl-mezzo,.btn')].map(b => b.textContent.replace(/\s+/g, ' ').trim()), q: ri(li.querySelector('.pl-mezzo,.btn') || li) }; });
  const fasce = [...lista.querySelectorAll('.pl-colonne')].map(c => ({ n: parseInt(c.style.getPropertyValue('--pl-n'), 10), scorre: c.scrollWidth > c.clientWidth + 2, oltre: c.classList.contains('oltre'), prima: c.classList.contains('prima'), q: ri(c), nome: c.getAttribute('aria-label') }));
  return { voci, ore, tratti, fasce, libere: [...lista.querySelectorAll('.pl-vuote')].map(x => ({ t: testo(x, '.pl-h'), q: ri(x) })), lista: ri(lista), giorno: ttDay };
};
/* le ore: 00, poi ognuna dopo l'altra fino a 24, senza buchi ne' doppioni, e
   scritte senza toccarsi. Accanto a un pallino c'e' l'orario vero della tappa
   (23 dicembre 2026): «05:20» sta al posto delle 5, «09:30» dopo le 9. */
function giornataIntera(ore) {
  let da = 0; const male = [];
  ore.forEach((o, i) => {
    const m = /^(\d\d)(?:–(\d\d))?$/.exec(o.t), vera = /^(\d\d):(?!00)\d\d$/.exec(o.t);
    if (!m && !vera) { male.push('«' + o.t + '»'); return; }
    if (vera ? +vera[1] !== da && +vera[1] !== da - 1 : +m[1] !== da) male.push(`dopo le ${da} c'è ${o.t}`);
    da = vera ? +vera[1] + 1 : m[2] ? +m[2] : Math.min(24, +m[1] + 1);
    if (i && o.y - ore[i - 1].y < 15) male.push(`${ore[i - 1].t} e ${o.t} si toccano (${Math.round(o.y - ore[i - 1].y)} px)`);
  });
  if (da !== 24) male.push('finisce alle ' + da);
  return male;
}
const v = (m, nome) => m.voci.find(x => x.nome === nome);
const min = s => +s.slice(0, 2) * 60 + +s.slice(3, 5);

(async () => {
  const motori = [];
  try { motori.push({ nome: 'WebKit', b: await apriWebKit(), opz: { deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' }, http: true }); } catch (e) {
    ok('WebKit', !process.env.PROVE_TUTTE, 'saltata: WebKit non è installato (npx playwright install webkit)' + (process.env.PROVE_TUTTE ? ' — e qui non si può saltare' : ''));
  }
  motori.push({ nome: 'Chromium', b: await apriBrowser(), opz: { deviceScaleFactor: 2, isMobile: true, hasTouch: true }, http: false });
  const file = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
  const srv = await serverFinti({ html: fs.readFileSync(file, 'utf8') });

  for (const M of motori) {
    const N = s => `${M.nome}, ${s}`, CR = M.nome === 'Chromium';
    const ferma = p => p.waitForFunction(() => { const a = document.querySelector('.page.active'); return a && !a.getAnimations().some(x => x.playState === 'running' || x.pending) && !new DOMMatrix(getComputedStyle(a).transform).f; }, null, { timeout: 15000 });
    const apri = async (giorno, o = {}) => {
      const p = await apriPagina(M.b, Object.assign({ viaggi: [viaggioAffiancate()], errori, chiave: 'fianco-' + Math.random(), larghezza: 390, altezza: 844, attesa: 400,
        opzioni: Object.assign({}, M.opz, o.opzioni), indirizzo: M.http ? srv.app + '/Index%202.1.html' : APP }, o.pagina));
      await p.evaluate(vista => { localStorage.setItem('geppgo2_scorri_visto', '1'); if (vista) app.settings.ttVista = vista; openTimetable(); }, o.vista || '');
      await giornata(p, giorno);
      return p;
    };
    const giornata = async (p, g) => { await p.evaluate(g => { openDay(g); }, g); await ferma(p); await p.waitForTimeout(350); };
    const leggi = p => p.evaluate(LEGGI);
    const dati = (p, id) => p.evaluate(id => { for (const d of T().days) { const a = d.activities.find(x => x.id === id); if (a) return { ora: a.time, fine: a.timeEnd, arrivi: a.arrivi || null }; } return null; }, id);

    // ══ 1. due tappe insieme ══════════════════════════════════════════════
    if (fare(1)) await prova(N('1'), async () => {
      const p = await apri(1), m = await leggi(p), f = v(m, 'Fujiyoshida'), d = v(m, 'Disneysea'), c = v(m, 'Cena a Shinjuku');
      ok(N('1. Fujiyoshida e Disneysea stanno una accanto all\'altra, sotto la stessa fascia oraria'), f && d && f.col === 1 && d.col === 2 && f.q.r <= d.q.l && f.q.t < d.q.b && d.q.t < f.q.b && m.fasce[0].n === 2 && !m.fasce[0].scorre, J([f && f.q, d && d.q]));
      ok(N('1. … ognuna col suo orario, il nome intero e chi partecipa'), f.quando === '07:00–21:00' && d.quando === '09:30–21:00' && f.intero && d.intero && f.chi === 'Zelda, Yuri, Ximena e Wanda' && d.chi === 'Fra e Marti', J([f.quando, f.chi, d.quando, d.chi, f.px, d.px]));
      ok(N('1. … quella che comincia dopo sta più in basso, e finiscono insieme'), d.q.t > f.q.t + 30 && Math.abs(d.q.b - f.q.b) <= 1, `${f.q.t}→${f.q.b} e ${d.q.t}→${d.q.b}`);
      const sf = m.tratti.find(x => x.col === 1), sd = m.tratti.find(x => x.col === 2);
      ok(N('1. … e ognuna col suo spostamento dall\'alloggio, subito sopra, nella sua colonna'), sf && sd && sf.q.b <= f.q.t + 1 && sd.q.b <= d.q.t + 1 && sd.q.b > d.q.t - 24 && sf.q.l >= f.q.l - 1 && sd.q.l >= d.q.l - 1 && /^Treno · ≈ /.test(sf.testi[0]) && /^Treno · ≈ /.test(sd.testi[0]) && sf.testi[0] !== sd.testi[0], J([sf, sd]));
      const ritorno = m.tratti.filter(x => x.col === 0 && x.q.t > f.q.b - 1);
      ok(N('1. … finita la sovrapposizione la strada di ognuno dei due gruppi, «da Fujiyoshida» e «da Disneysea»'), ritorno.length === 1 && ritorno[0].testi.length === 2 && /^da Fujiyoshida · Treno · ≈ /.test(ritorno[0].testi[0]) && /^da Disneysea · Treno · ≈ /.test(ritorno[0].testi[1]), J(ritorno.map(x => x.testi)));
      ok(N('1. … e si torna a una colonna sola'), c && c.col === 0 && c.q.l <= f.q.l + 1 && c.q.r >= d.q.r - 1, J(c && c.q));
      await p.close();
    });

    // ══ 2. le ore da 00 a 24 ══════════════════════════════════════════════
    if (fare(2)) await prova(N('2'), async () => {
      const p = await apri(0), guasti = [], detto = [];
      for (const g of [0, 1, 2, 3, 4, 5, 6, 7]) {
        await giornata(p, g); const m = await leggi(p);
        giornataIntera(m.ore).forEach(x => guasti.push(`giorno ${g + 1}: ${x}`));
        /* ogni tappa che comincia a un'ora intera ha la sua cifra accanto */
        m.voci.filter(x => /^\d\d:00–/.test(x.quando)).forEach(x => {
          const o = m.ore.find(y => y.t === x.quando.slice(0, 2));
          if (o && Math.abs(o.y - x.yOra) > 6) guasti.push(`giorno ${g + 1}: le ${o.t} a ${Math.round(o.y)}, «${x.nome}» a ${Math.round(x.yOra)}`);
        });
        if (m.libere.some(x => x.q.b - x.q.t > 40)) guasti.push(`giorno ${g + 1}: una riga di ore libere non è sottile`);
        detto.push(m.ore.map(x => x.t).join(' '));
      }
      ok(N('2. in ogni giornata le ore a sinistra vanno da 00 a 24, senza buchi né doppioni, ognuna all\'altezza di quello che succede'), !guasti.length, guasti.slice(0, 5).join(' | ') || detto[1]);
      ok(N('2. … le ore libere in una riga sottile, le altre una per una; una giornata vuota è una riga sola'), /^00–\d\d /.test(detto[1]) && / 10 11 12 13 14 15 16 17 18 19 20 /.test(detto[1]) && detto[6] === '00–24', detto[1] + ' · vuota: ' + detto[6]);
      await p.close();
    });

    // ══ 3. una lunga con le brevi dentro ══════════════════════════════════
    if (fare(3)) await prova(N('3'), async () => {
      const p = await apri(2), m = await leggi(p), L = v(m, 'Monte Takao e il tempio Yakuo-in');
      const brevi = ['Colazione da Bills', 'Museo Mori', 'Pranzo a Roppongi', 'Shopping a Ginza'].map(n => v(m, n));
      ok(N('3. la gita lunga prende una colonna, le quattro brevi stanno nell\'altra, in ordine'), L.col === 1 && brevi.every(x => x.col === 2 && x.fascia === L.fascia) && brevi.every((x, i) => !i || x.q.t >= brevi[i - 1].q.b) && m.fasce[0].n === 2, J(brevi.map(x => [x.nome, x.q.t, x.q.b])));
      ok(N('3. … la lunga comincia prima di tutte e arriva fin sotto l\'ultima'), L.q.t < brevi[0].q.t && L.q.b >= brevi[3].q.b - 1 && L.intero, `${L.q.t}→${L.q.b}, l'ultima finisce a ${brevi[3].q.b}`);
      const fra = brevi.map((x, i) => { const s = m.tratti.find(y => y.col === 2 && y.tr.replace('casa-', '') === x.id); return s && s.q.b <= x.q.t + 1 && (!i || s.q.t >= brevi[i - 1].q.b - 1) && s.testi.length === 1 && /≈ /.test(s.testi[0]); });
      ok(N('3. … fra una e l\'altra il loro tragitto, anche fra due attaccate (12:00)'), fra.every(Boolean), J(m.tratti.filter(x => x.col === 2).map(x => [x.testi[0], x.q.t, x.q.b])));
      const iz = v(m, 'Izakaya di Omoide Yokocho');
      ok(N('3. … e la sera, insieme, una colonna sola'), iz.col === 0 && iz.q.r - iz.q.l > (m.lista.r - m.lista.l) * .75, J(iz.q));
      await p.close();
    });

    // ══ 4. tre e quattro insieme ══════════════════════════════════════════
    if (fare(4)) await prova(N('4'), async () => {
      const p = await apri(3), m = await leggi(p);
      const tre = ['Santuario Meiji', 'Akihabara', 'Mercato di Tsukiji'].map(n => v(m, n)), quattro = ['Bagni termali di Oedo', 'Teatro Kabuki-za', 'Giardini di Hamarikyu', 'Tokyo Tower'].map(n => v(m, n));
      const inFila = a => a.every((x, i) => x && x.fascia === a[0].fascia && x.intero && (!i || a[i - 1].q.r <= x.q.l));
      ok(N('4. tre tappe insieme, tre colonne; quattro insieme, quattro'), m.fasce.length === 2 && m.fasce[0].n === 3 && m.fasce[1].n === 4 && inFila(tre) && inFila(quattro), J(m.fasce));
      ok(N('4. … la fila scorre di lato: se ne vedono due intere e un pezzo della terza, col bordo che sfuma'), m.fasce.every(f => f.scorre && f.oltre && !f.prima) && tre[1].q.r <= m.fasce[0].q.r && tre[2].q.l < m.fasce[0].q.r - 12 && tre[2].q.r > m.fasce[0].q.r + 8, J([tre.map(x => [x.q.l, x.q.r]), m.fasce[0].q]));
      const fine = await p.evaluate(async () => { const c = document.querySelectorAll('#ttBody .pl-colonne')[1]; c.scrollLeft = 9999; await new Promise(ok => setTimeout(ok, 200)); const q = c.getBoundingClientRect(), u = c.querySelector('[data-id="28"] .pl-scheda').getBoundingClientRect(); return { dentro: u.left >= q.left - 1 && u.right <= q.right + 1, prima: c.classList.contains('prima'), oltre: c.classList.contains('oltre'), pagina: document.scrollingElement.scrollWidth <= innerWidth + 1 && document.querySelector('.scroll').scrollWidth <= innerWidth + 1 }; });
      ok(N('4. … in fondo alla fila l\'ultima si vede intera, sfuma l\'altro bordo, e la pagina di lato non si muove'), fine.dentro && fine.prima && !fine.oltre && fine.pagina, J(fine));
      /* ridisegnata (i tempi dei percorsi, un compagno) la fila resta dov'era */
      const resta = await p.evaluate(() => { const c = () => document.querySelectorAll('#ttBody .pl-colonne')[1], x = c().scrollLeft; buildTT({ daSolo: true }); return [Math.round(x), Math.round(c().scrollLeft)]; });
      ok(N('4. … e se la giornata si ridisegna da sola la fila resta dov\'era'), resta[0] > 40 && resta[0] === resta[1], J(resta));
      if (CR) {
        const cdp = await p.context().newCDPSession(p);
        const striscia = async sel => {
          const q = await p.evaluate(sel => { const e = document.querySelector(sel); e.scrollIntoView({ block: 'center' }); e.scrollLeft = 0; const b = e.getBoundingClientRect(); return { x: b.right - 40, y: b.top + Math.min(b.height / 2, 120) }; }, sel);
          await p.waitForTimeout(150); let x = q.x;
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: q.y }] });
          for (let i = 0; i < 10; i++) { x -= 20; await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: q.y }] }); await p.waitForTimeout(16); }
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(500);
          return p.evaluate(sel => ({ giorno: ttDay, scorsa: Math.round((document.querySelector(sel) || {}).scrollLeft || 0) }), sel);
        };
        const a = await striscia('#ttBody .pl-colonne.scorre');
        ok(N('4. scorrendo la fila col dito scorre lei, e il giorno non cambia'), a.giorno === 3 && a.scorsa > 60, J(a));
        const b = await striscia('#mDay .pl-azioni');
        ok(N('4. … e lo stesso la riga dei tasti (cambiava giorno)'), b.giorno === 3 && b.scorsa > 60, J(b));
        const c = await striscia('#ttBody .pl-voce[data-id="24"]');
        ok(N('4. … su una tappa da sola invece si cambia giorno, come sempre'), c.giorno === 4, J(c));
      }
      await p.close();
    });

    // ══ 5. la mezzanotte ══════════════════════════════════════════════════
    if (fare(5)) await prova(N('5'), async () => {
      const p = await apri(3), m = await leggi(p), k = v(m, 'Karaoke a Shibuya');
      ok(N('5. la tappa che passa la mezzanotte: «22:30–01:30 +1», e la giornata finisce con lei, alle 24'), k && k.quando === '22:30–01:30 +1' && k.col === 0 && m.ore[m.ore.length - 1].t === '24' && m.ore[m.ore.length - 1].y >= k.q.b - 2 && m.voci[m.voci.length - 1].nome === k.nome, J([k && k.quando, m.ore.slice(-3).map(x => x.t)]));
      await giornata(p, 4); const d = await leggi(p), i = v(d, 'Karaoke a Shibuya'), ra = v(d, 'Ramen di mezzanotte');
      ok(N('5. … il giorno dopo continua da mezzanotte, accanto a quello che si fa intanto'), i && i.ieri && i.quando === 'fino alle 01:30' && i.sotto === 'continua da ieri' && ra && ra.fascia === i.fascia && i.col !== ra.col && i.q.t < ra.q.t, J([i, ra]));
      ok(N('5. … e le ore ripartono da 00'), d.ore.slice(0, 4).map(x => x.t).join(' ') === '00 00:30 01 02–09', d.ore.map(x => x.t).join(' '));
      await p.evaluate(() => document.querySelector('#ttBody .pl-ieri .pl-scheda').click()); await p.waitForTimeout(500);
      ok(N('5. … un tocco su quella di ieri apre la sua scheda'), await p.evaluate(() => postoAperto() && /Karaoke/.test(document.getElementById('mPosto').textContent)));
      await p.close();
    });

    // ══ 8. spostare col dito, fra le colonne ══════════════════════════════
    if (fare(8)) await prova(N('8'), async () => {
      const p = await apri(2); await p.waitForTimeout(400);
      await p.evaluate(() => {
        ttLascia(); const s = document.querySelector('.scroll');
        window.__y = null; const giro = () => { if (window.__y) window.__y.push(Math.round(s.scrollTop)); requestAnimationFrame(giro); }; requestAnimationFrame(giro);
      });
      const centra = (id, dove = 330) => p.evaluate(([id, dove]) => { const s = document.querySelector('.scroll'), q = document.querySelector(`#ttBody [data-id="${id}"] .pl-scheda`).getBoundingClientRect(); s.scrollTop += q.top - dove; }, [id, dove]).then(() => p.waitForTimeout(200));
      /* tenuta premuta, poi un passo di cinque minuti ogni 12 px */
      const presa = async (id, dy) => {
        await p.evaluate(() => { if (typeof plPosa === 'function') plPosa(); });
        const q = await p.evaluate(id => { const r = document.querySelector(`#ttBody [data-id="${id}"] .pl-scheda`).getBoundingClientRect(); return { x: r.left + r.width * .55, y: r.top + 14 }; }, id);
        await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.waitForFunction(() => !!document.querySelector('#ttBody .presa'), null, { timeout: 4000 }).catch(() => {});
        for (let i = 1; i <= 8; i++) { await p.mouse.move(q.x, q.y + dy * i / 8); await p.waitForTimeout(16); }
        await p.waitForTimeout(80);
        return p.evaluate(() => { const g = document.querySelector('.pl-fantasma'), o = document.querySelector('#ttBody .pl-via'), e = document.querySelector('.pl-ora-dito'), ri = x => { const q = x.getBoundingClientRect(); return { l: Math.round(q.left), r: Math.round(q.right) }; }; return { fantasma: g && ri(g), ombra: o && ri(o), eti: e && e.textContent.trim() }; });
      };
      /* si guarda da quando il dito si alza: finche' sta vicino al bordo la
         pagina scorre, ed e' giusto (con la macchina carica ne passava un
         fotogramma, 5 px, fra la misura e il dito) */
      const lascia = async (ms = 1200) => { await p.evaluate(() => { window.addEventListener('pointerup', () => { window.__y = [Math.round(document.querySelector('.scroll').scrollTop)]; }, { capture: true, once: true }); }); await p.mouse.up(); await p.waitForTimeout(ms); return p.evaluate(() => { const y = window.__y; window.__y = null; return { y0: y[0], min: Math.min(...y), max: Math.max(...y), n: y.length, barra: document.getElementById('ttUndoBar').classList.contains('on') ? document.getElementById('ttUndoTxt').textContent : '' }; }); };
      const di = id => p.evaluate(id => { const q = document.querySelector(`#ttBody [data-id="${id}"] .pl-scheda`).getBoundingClientRect(); return { l: q.left, r: q.right, t: q.top, b: q.bottom, w: q.width }; }, id);
      const fermo = m => m.n > 5 && m.min === m.y0 && m.max === m.y0;

      /* nella sua colonna: il museo un quarto d'ora dopo */
      const orari = () => p.evaluate(() => JSON.stringify(T().days[2].activities.filter(a => ![13, 16].includes(a.id)).map(a => [a.id, a.time, a.timeEnd]))), prima = await orari();
      await centra(13); let q = await di(13);
      let me = await presa(13, 36);
      ok(N('8. dentro una colonna: la scheda segue il dito nella sua colonna, al suo posto resta l\'ombra, e l\'ora si legge'), me.fantasma && me.ombra && Math.abs(me.fantasma.l - q.l) < 8 && Math.abs(me.ombra.l - q.l) < 3 && me.eti === '10:00 → 10:15', J([me, q]));
      let e = await lascia(), a = await dati(p, 13), m = await leggi(p);
      ok(N('8. … lasciata resta nella colonna della sua gente, e la pagina non si muove'), a.ora === '10:15' && a.fine === '12:15' && v(m, 'Museo Mori').col === 2 && fermo(e) && await orari() === prima && /^Museo Mori spostata alle 10:15/.test(e.barra), J([a, e]));
      await p.click('#ttUndo'); await p.waitForTimeout(500); a = await dati(p, 13);
      ok(N('8. … e «Annulla» la rimette'), a.ora === '10:00' && a.fine === '12:00', J(a));

      /* l'izakaya di tutti, da sola sotto la fascia: un'ora e un quarto prima
         si accavalla col Monte Takao di tre di loro, e gli sta accanto */
      await centra(16, 560); const sola = await di(16);
      me = await presa(16, -180); e = await lascia(); a = await dati(p, 16); m = await leggi(p); const fianco = await di(16);
      ok(N('8. portata nelle ore di un\'altra le si affianca, più stretta, e l\'app lo dice'), a.ora === '17:45' && a.fine === '19:45' && v(m, 'Izakaya di Omoide Yokocho').fascia === v(m, 'Monte Takao e il tempio Yakuo-in').fascia && fianco.w < sola.w * .7 && fermo(e) && /^Izakaya .*si accavalla con Monte Takao/.test(e.barra), J([a, fianco.w, sola.w, e]));
      await p.evaluate(() => plPosa()); await centra(16, 330); me = await presa(16, 48); e = await lascia(); a = await dati(p, 16); m = await leggi(p); const poi = await di(16);
      ok(N('8. … e quando non si accavalla più torna larga quanto l\'elenco'), a.ora === '18:05' && v(m, 'Izakaya di Omoide Yokocho').col === 0 && Math.abs(poi.w - sola.w) < 2 && fermo(e), J([a, poi.w, e]));
      await p.click('#ttUndo'); await p.waitForTimeout(400);
      await p.close();
    });
    if (!CR) continue;

    // ══ 6. un'ora libera ══════════════════════════════════════════════════
    if (fare(6)) await prova(N('6'), async () => {
      const p = await apri(4);
      const tocca = async t => {
        const q = await p.evaluate(t => { const b = [...document.querySelectorAll('#ttBody .pl-vuote button')].find(x => x.querySelector('.pl-h').textContent === t); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; return { x: cx, y: cy, alto: [-21, 21].every(dy => { const e = document.elementFromPoint(cx, cy + dy); return e && b.contains(e); }), nome: b.getAttribute('aria-label') }; }, t);
        await p.mouse.click(q.x, q.y); await p.waitForTimeout(400);
        return Object.assign(q, await p.evaluate(() => ({ aperto: document.getElementById('mAddScelta').classList.contains('active'), titolo: document.getElementById('addSceltaTitle').textContent, ora: (document.getElementById('addOra') || {}).value || '' })));
      };
      const scegli = async nome => { await p.evaluate(n => [...document.querySelectorAll('#addSceltaBody .riga')].find(b => b.querySelector('b').textContent === n).click(), nome); await p.waitForTimeout(500); };
      const scheda = () => p.evaluate(() => ({ da: document.getElementById('adTime').value, a: document.getElementById('adTimeEnd').value, nome: document.getElementById('adName').value, aperta: document.getElementById('mActDetail').classList.contains('active') }));
      const chiudi = async id => { await p.evaluate(id => closeSheet(id), id); await p.waitForTimeout(350); };
      let t = await tocca('13–24');
      ok(N('6. un tocco sulle ore libere «13–24» apre «Aggiungi al giorno» con le 13:00 già scritte'), t.aperto && t.titolo === 'Aggiungi al giorno' && t.ora === '13:00', J(t));
      ok(N('6. … la riga si tocca su 44 px, e VoiceOver sa cosa fa'), t.alto && t.nome === 'Ore libere, dalle 13:00 alle 24:00: aggiungi qui', J(t));
      await scegli('Tappa o luogo'); let s = await scheda();
      ok(N('6. … «Tappa o luogo» apre la scheda con l\'inizio alle 13:00'), s.aperta && s.da === '13:00', J(s)); await chiudi('mActDetail');
      t = await tocca('02–09'); ok(N('6. … della notte propone l\'ultima ora prima della tappa (le 08:00), non le due'), t.ora === '08:00', J(t.ora)); await chiudi('mAddScelta');
      await tocca('13–24'); await p.fill('#addOra', '15:30'); await scegli('Pasto'); await scegli('Pranzo'); s = await scheda();
      ok(N('6. … l\'ora si cambia lì, e vale per quello che si sceglie dopo: un pranzo alle 15:30, con la sua durata'), s.da === '15:30' && min(s.a) > min(s.da) && s.nome === 'Pranzo', J(s)); await chiudi('mActDetail');
      await tocca('13–24'); await scegli('Spostamento'); await scegli('Treno'); s = await scheda();
      ok(N('6. … anche per uno spostamento'), s.da === '13:00' && s.nome === 'Treno', J(s)); await chiudi('mActDetail');
      await tocca('13–24'); await scegli('Rientro all\'alloggio'); await p.waitForTimeout(400);
      const rientro = await p.evaluate(() => (T().days[4].activities.find(a => a.alloggio === 'rientro') || {}).time);
      ok(N('6. … e per il rientro all\'alloggio'), rientro === '13:00', String(rientro));
      await p.evaluate(() => document.querySelectorAll('.modal.active').forEach(m => closeSheet(m.id))); await p.waitForTimeout(400);
      await p.click('#ttAggiungi'); await p.waitForTimeout(400);
      const piu = await p.evaluate(() => ({ campo: !!document.getElementById('addOra'), ora: addOra }));
      ok(N('6. «+ Aggiungi» non ha un\'ora in mente: il campo non c\'è'), !piu.campo && !piu.ora, J(piu));
      await scegli('Tappa o luogo'); s = await scheda();
      ok(N('6. … e la scheda si apre senza orario, come sempre'), s.aperta && !s.da, J(s));
      await p.close();
    });

    // ══ 7. ogni gruppo il suo mezzo ═══════════════════════════════════════
    if (fare(7)) await prova(N('7'), async () => {
      const p = await apri(1);
      const premi = async (sel, k) => { await p.evaluate(([sel, k]) => { const b = document.querySelectorAll(sel)[k]; b.scrollIntoView({ block: 'center' }); b.click(); }, [sel, k]); await p.waitForTimeout(400); };
      const mezzo = async nome => { await p.evaluate(n => { const b = [...document.querySelectorAll('#mMezzo button')].find(x => x.getClientRects().length && x.textContent.replace(/\s+/g, ' ').includes(n)); if (!b) throw new Error('nel foglio non c\'è «' + n + '»: ' + [...document.querySelectorAll('#mMezzo button')].map(x => x.textContent.trim()).join(' | ')); b.click(); }, nome); await p.waitForTimeout(500); };
      const minuti = () => p.evaluate(() => { const m = computeDayTravel(T().days[1], T()); return m.totalMin != null ? m.totalMin : m.min; });
      const testi = async () => { const m = await leggi(p); return { f: m.tratti.find(x => x.col === 1).testi[0], d: m.tratti.find(x => x.col === 2).testi[0], r: (m.tratti.find(x => x.col === 0) || { testi: [] }).testi }; };
      const m0 = await leggi(p), t0 = await testi(), tot0 = await minuti();
      const somma = await p.evaluate(() => [...document.querySelectorAll('#ttBody .pl-mezzo .intero')].reduce((s, x) => { const h = /(\d+)\s*h/.exec(x.textContent), m = /(\d+)\s*[′']/.exec(x.textContent); return s + (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0); }, 0));
      ok(N('7. il totale degli spostamenti conta la strada di tutti e due i gruppi, andata e ritorno'), Math.abs(somma - tot0) <= 3, `sulla linea ${somma}′, nel totale ${tot0}′ · ${m0.tratti.map(x => x.testi.join(' + ')).join(' | ')}`);
      await premi('#ttBody .pl-colonne .pl-mezzo', 1); await mezzo('in bus'); let t = await testi(), d = await dati(p, 2);
      ok(N('7. cambiato il mezzo di chi va a Disneysea, quello di chi va a Fujiyoshida resta'), /^Bus · /.test(t.d) && t.f === t0.f && d.arrivi && d.arrivi.casa.m === 'bus' && await p.evaluate(() => T().days[1].hotelSegTravelMode) === 'rail', J([t, d]));
      const k = m0.tratti.filter(x => x.col === 0)[0].testi.findIndex(x => /^da Disneysea/.test(x));
      await premi('#ttBody .pl-linea > .pl-tratto .pl-mezzo', k); await mezzo('in metro'); t = await testi(); d = await dati(p, 3);
      ok(N('7. … e così al ritorno: «da Disneysea» in metro, «da Fujiyoshida» in treno'), t.r.some(x => /^da Disneysea · Metro/.test(x)) && t.r.some(x => /^da Fujiyoshida · Treno/.test(x)), J([t.r, d]));
      const tot1 = await minuti();
      await premi('#ttBody .pl-linea > .pl-tratto .pl-mezzo', k); await mezzo('Non necessario'); t = await testi(); const tot2 = await minuti();
      ok(N('7. … «Non necessario» toglie solo il suo, anche dal totale'), t.r.includes('Mostra il tragitto da Disneysea') && t.r.some(x => /^da Fujiyoshida · Treno/.test(x)) && tot2 < tot1, J([t.r, tot1, tot2]));
      await p.evaluate(() => [...document.querySelectorAll('#ttBody .pl-tratto .btn')].find(b => /Disneysea/.test(b.textContent)).click()); await p.waitForTimeout(500);
      t = await testi(); ok(N('7. … e «Mostra il tragitto» lo rimette, col suo mezzo'), t.r.some(x => /^da Disneysea · Metro/.test(x)) && await minuti() === tot1, J(t.r));
      /* la griglia dice le stesse cose, e la scheda del posto pure */
      const g = await p.evaluate(async () => { ttVista('griglia'); await new Promise(ok => setTimeout(ok, 400)); const x = [...document.querySelectorAll('#ttBody .tt-hotel-travel .tt-travel-mezzo')].map(e => (e.querySelector('use') || { getAttribute: () => '' }).getAttribute('href') || e.textContent); ttVista('elenco'); return x; });
      ok(N('7. nella griglia i due rami dall\'alloggio hanno ognuno il suo mezzo'), g.length === 2 && g[0] !== g[1], J(g));
      const posto = async id => { await p.evaluate(id => tapAct(1, id), id); await p.waitForTimeout(700); const x = await p.evaluate(() => { const pr = psPrima(psDati()); return pr && { nome: pr.nome, modo: pr.modo, albergo: !!pr.albergo }; }); await p.evaluate(() => closeSheet('mPosto')); await p.waitForTimeout(350); return x; };
      const pf = await posto(1), pd = await posto(2);
      ok(N('7. nella scheda di Disneysea «Come ci arrivi» parte dall\'alloggio col suo mezzo (prima non c\'era), e in quella di Fujiyoshida resta il treno'), pd && pd.albergo && pd.modo === 'bus' && pf && pf.albergo && pf.modo === 'rail', J([pf, pd]));
      await p.close();
    });

    // ══ 9. le lingue, le misure, lo schermo largo ═════════════════════════
    if (fare(9)) await prova(N('9'), async () => {
      const guasti = []; let viste = 0;
      const QUI = { it: 'Aggiungi qui', en: 'Add here', es: 'Añade aquí', fr: 'Ajoute ici', pt: 'Adiciona aqui' }, IERI = { it: 'continua da ieri', en: 'continues from yesterday', es: 'sigue desde ayer', fr: 'suite d’hier', pt: 'continua de ontem' };
      for (const [i, lingua] of ['it', 'en', 'es', 'fr', 'pt'].entries()) {
        const tema = i % 2 ? 'scuro' : 'chiaro', p = await apri(1, { pagina: { lingua, tema, larghezza: 320, altezza: 760 } });
        for (const w of [320, 360, 390, 430, 440, 820, 1280]) {
          await p.setViewportSize({ width: w, height: w > 700 ? 900 : 760 }); await p.waitForTimeout(350);
          for (const g of [1, 2, 3, 4]) {
            await p.evaluate(g => openDay(g), g); await p.waitForTimeout(160); viste++;
            const m = await leggi(p), dove = `${lingua} ${w} ${tema} giorno ${g + 1}`;
            const x = await p.evaluate(() => {
              const out = [];
              if (document.documentElement.scrollWidth > innerWidth + 1) out.push('la pagina scorre di lato');
              const L = document.querySelector('#ttBody .pl-linea').getBoundingClientRect();
              document.querySelectorAll('#ttBody .pl-linea > .pl-voce .pl-scheda, #ttBody .pl-linea > .pl-tratto .pl-mezzo, #ttBody .pl-colonne').forEach(e => { const q = e.getBoundingClientRect(); if (q.right > L.right + .6 || q.left < L.left - .6) out.push('fuori: ' + e.className + ' ' + e.textContent.trim().slice(0, 20)); });
              /* quello che sta in una scheda, o nella sua colonna, non esce di lato */
              document.querySelectorAll('#ttBody .pl-scheda').forEach(s => { const q = s.getBoundingClientRect(); s.querySelectorAll('.pl-nome,.pl-quando,.pl-chi,.pl-et,.pl-sotto,.pl-ic,.adesivo').forEach(e => { const c = e.getBoundingClientRect(); if (c.width && (c.right > q.right + .6 || c.left < q.left - .6)) out.push(`esce dalla scheda: ${e.className} «${e.textContent.trim().slice(0, 18)}» ${Math.round(c.right - q.right)} px`); }); });
              const cols = [...document.querySelectorAll('#ttBody .pl-colonne')];
              cols.forEach(c => { const per = {}; [...c.children].forEach(li => { const k = li.style.gridColumnStart, e = li.querySelector('.pl-scheda') || li.querySelector('.pl-tratto-dx'); (per[k] = per[k] || []).push([e.getBoundingClientRect(), li.textContent.trim().slice(0, 18)]); }); Object.values(per).forEach(a => a.forEach((z, j) => { if (j && z[0].top < a[j - 1][0].bottom - .6) out.push(`si coprono: «${a[j - 1][1]}» e «${z[1]}»`); })); });
              document.querySelectorAll('#ttBody .pl-mezzo').forEach(b => { const li = b.closest('.pl-tratto'); if (b.getBoundingClientRect().right > li.getBoundingClientRect().right + .6) out.push('tragitto più largo della colonna: ' + b.textContent.trim().slice(0, 24)); });
              return out;
            });
            x.forEach(y => guasti.push(`${dove}: ${y}`));
            giornataIntera(m.ore).forEach(y => guasti.push(`${dove}: ${y}`));
            m.voci.filter(y => !y.intero || y.px < 12).forEach(y => guasti.push(`${dove}: nome non intero «${y.nome}» (${y.px})`));
            if (m.voci.some(y => /[…]/.test(y.nome))) guasti.push(dove + ': un nome coi puntini');
            if (g === 4) {
              const f = await p.evaluate(() => [document.querySelector('#ttBody .pl-qui').textContent.trim(), document.querySelector('#ttBody .pl-ieri .pl-sotto').textContent.trim()]);
              if (f[0] !== QUI[lingua] || f[1] !== IERI[lingua]) guasti.push(`${dove}: ${f.join(' / ')}`);
            }
          }
        }
        await p.close();
      }
      ok(N(`9. in cinque lingue, da 320 a 440 px, a 820 e a 1280, nei due temi (${viste} giornate): nomi interi, niente fuori, niente coperto, le ore da 00 a 24`), !guasti.length, guasti.length ? guasti.length + ': ' + guasti.slice(0, 5).join(' | ') : '');
      /* lo schermo largo: due colonne di pagina, l'elenco a sinistra */
      const p = await apri(1, { pagina: { larghezza: 1280, altezza: 900 }, opzioni: { isMobile: false, deviceScaleFactor: 1 } }); await p.waitForTimeout(600);
      const l = await p.evaluate(() => { const a = document.querySelector('#ttBody .pl-linea').getBoundingClientRect(), b = document.getElementById('dayMapWrap').getBoundingClientRect(); return { largo: ttLargo(), sx: a.right <= b.left + 1, mappa: Math.round(b.width) }; }), m = await leggi(p);
      ok(N('9. sullo schermo largo le colonne stanno nell\'elenco, con la mappa accanto'), l.largo && l.sx && l.mappa > 300 && v(m, 'Fujiyoshida').col === 1 && v(m, 'Disneysea').col === 2, J(l));
      /* la tappa toccata si accende anche se sta in una colonna */
      const q = await p.evaluate(() => { const e = document.querySelector('#ttBody [data-id="2"] .pl-scheda'); e.scrollIntoView({ block: 'center' }); const c = e.getBoundingClientRect(); return { x: c.left + c.width / 2, y: c.top + 12 }; });
      await p.waitForTimeout(200); await p.mouse.click(q.x, q.y); await p.waitForTimeout(500);
      const acceso = await p.evaluate(() => ({ tappa: [...document.querySelectorAll('#ttBody .pl-voce.scelta')].map(e => e.dataset.id).join(), segno: Object.keys(dayMapSegni).filter(k => dayMapSegni[k].getElement().classList.contains('scelto')).join(), scheda: document.getElementById('mPosto').classList.contains('active') }));
      ok(N('9. … e un tocco su una tappa in colonna accende lei e il suo segnaposto'), acceso.tappa === '2' && acceso.segno === '2' && !acceso.scheda, J(acceso));
      await p.close();
    });

    // ══ 10. axe ═══════════════════════════════════════════════════════════
    if (fare(10)) for (const tema of ['chiaro', 'scuro']) await prova(N('10'), async () => {
      const p = await apri(1, { pagina: { tema } }); await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const axe = async sel => p.evaluate(async sel => (await axe.run(sel, { resultTypes: ['violations'] })).violations.filter(x => ['serious', 'critical'].includes(x.impact)).map(x => `${x.id}: ${x.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')}`), sel);
      const male = [];
      for (const g of [1, 2, 3, 4, 6]) { await giornata(p, g); (await axe('#mDay')).forEach(x => male.push(`giorno ${g + 1} ${x}`)); }
      await p.evaluate(() => addFromDay('13:00')); await p.waitForTimeout(500); (await axe('#mAddScelta')).forEach(x => male.push('«Aggiungi al giorno» ' + x));
      ok(N(`10. axe, tema ${tema}: niente di grave nelle giornate affiancate né nel foglio con l'ora`), !male.length, male.slice(0, 4).join(' | '));
      await p.close();
    });
  }

  ok('11. nessun errore in pagina', !errori.length, errori.slice(0, 4).join(' | '));
  for (const M of motori) await M.b.close();
  await srv.chiudi();
  console.log(r.join('\n'));
  const male = r.filter(x => x.startsWith(' FALLITO')).length;
  console.log(`\n${r.length - male}/${r.length} passati`);
  process.exit(male ? 1 : 0);
})();
