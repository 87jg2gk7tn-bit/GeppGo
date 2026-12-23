/* IL MEZZO CHE PROPONE L'APP, I PUNTINI E IL PALLINO (23 dicembre 2026).
   Tre correzioni viste sul telefono, nel Giappone 26, giovedi' 13: da Asakusa
   a Hakone il Programma diceva «A piedi · 21 h 50′»; le righe sotto le tappe
   finivano a meta' parola («kuro-tamag…», «fino a Mot…»); la tappa delle 14:45
   aveva il pallino sulla riga «14».
   1. la regola: a piedi solo entro la mezz'ora, se no la metro, il treno o
      l'auto, in quindici posti del mondo; e in duemila coppie a caso;
   2. quella giornata, e tutto il viaggio: nessun tragitto a piedi oltre i 30
      minuti proposto da solo, nell'elenco (uno e tre giorni), nella griglia, in
      Oggi, nella scheda del posto, nel navigatore;
   3. un mezzo scelto a mano resta: sul tratto, sul giorno, dall'alloggio, per
      un gruppo solo; anche dopo aver spostato la tappa e riaperto l'app; e la
      proposta non si scrive nel viaggio;
   4. quando il servizio dei percorsi dice che a piedi ci vuole di piu', la
      proposta cambia; se dice di meno, no;
   5. i puntini vanno dopo una parola intera, e nell'elenco niente e' tagliato;
   6. il pallino sta all'orario vero, scritto accanto;
   7. cinque lingue, 320-430 px e larga, due temi: niente fuori, axe;
   8. nessun errore in pagina.
   `node test/prova-mezzo-proposto.js 2 5` fa solo la 2 e la 5. */
const { apriBrowser, APP } = require('./browser');
const { apriPagina } = require('./schermate');
const { viaggioProgramma, viaggioAffiancate } = require('./viaggio-programma');

const r = [], errori = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (nome, f) => { try { await f(); } catch (e) { ok(nome + ' — si è fermata', false, String((e && e.message) || e).split('\n')[0].slice(0, 240)); } };
const J = JSON.stringify;

/* La giornata dell'errore. `da`: il primo giorno, in giorni da oggi. */
const NOTA_OWAKUDANI = 'Vapori di zolfo e uova nere cotte nelle sorgenti calde, i famosi kuro-tamago: si dice che allunghino la vita';
const NOTA_LAGO = 'Il battello dei pirati parte da Togendai e attraversa tutto il lago fino a Motohakone, dove c\'è il torii rosso nell\'acqua';
function giovedi(da = 3) {
  const v = viaggioProgramma(da), att = v.days[2].activities[0];
  const a = (id, name, time, timeEnd, lat, lng, notes = '', extra = {}) => Object.assign({}, att, { id, name, time, timeEnd, lat, lng, notes }, extra);
  v.days[1].activities = [
    a(3001, 'Asakusa e Senso-ji', '09:00', '10:30', 35.7148, 139.7967, 'La porta del tuono, il viale di Nakamise e il tempio più antico della città'),
    a(3002, 'Mercato di Nakamise', '11:10', '12:00', 35.7116, 139.7964),
    a(3003, 'Owakudani', '14:45', '16:00', 35.2436, 139.0196, NOTA_OWAKUDANI),
    a(3004, 'Lago Ashi', '16:35', '17:45', 35.2048, 139.0253, NOTA_LAGO),
    a(3005, 'Cena a Shinjuku', '20:30', '21:30', 35.6938, 139.7034)];
  return v;
}
/* I minuti di «≈ 1 h 36′», «25 min», «1h 5min». */
const minuti = s => { const h = /(\d+)\s*h\s*(\d+)?/.exec(s); if (h) return +h[1] * 60 + +(h[2] || 0); const m = /(\d+)\s*(?:′|min)/.exec(s); return m ? +m[1] : null; };

/* Tutti i tragitti a piedi che si vedono adesso, coi loro minuti. */
const APIEDI = () => [...document.querySelectorAll('#ttBody .pl-mezzo, #ttBody .tt-travel, #ttBody .tsub-tratto, #ttBody .pl-fra, #homeMap .og-mezzo, #psDistanza')]
  .filter(e => e.offsetParent && ([...e.querySelectorAll('use')].some(u => /#i-piedi$/.test(u.getAttribute('href') || '')) || /🚶|a piedi/i.test(e.textContent + ' ' + (e.getAttribute('aria-label') || ''))))
  .map(e => (e.getAttribute('aria-label') || '') + ' ' + e.textContent.replace(/\s+/g, ' ').trim());

(async () => {
  const b = await apriBrowser();
  const OPZ = { hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
  /* strade: cosa risponde il servizio dei percorsi (null: niente, resta la stima) */
  const apri = async (viaggio, o = {}) => {
    const p = await apriPagina(b, Object.assign({ larghezza: 390, altezza: 844, viaggi: [viaggio], errori, chiave: 'mezzi-' + Math.random(), attesa: 400, opzioni: OPZ, indirizzo: APP }, o.pagina));
    if (o.strade) await p.route('**/routing.openstreetmap.de/**', ro => { const s = o.strade(ro.request().url()); return s == null ? ro.abort() : ro.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: J({ code: 'Ok', routes: [{ distance: s * 1.3, duration: s }] }) }); });
    await p.evaluate(([g, vista, n]) => { localStorage.setItem('geppgo2_scorri_visto', '1'); app.settings.ttVista = vista; app.settings.ttElGiorni = n; app.settings.ttGiorni = n; if (g != null) { openTimetable(); openDay(g); } }, [o.giorno === undefined ? 1 : o.giorno, o.vista || 'elenco', o.n || 1]);
    await p.waitForTimeout(500);
    return p;
  };
  const mezzi = p => p.evaluate(() => [...document.querySelectorAll('#ttBody .pl-linea .pl-mezzo')].map(x => x.textContent.replace(/\s+/g, ' ').trim()));

  // ══ 1. la regola ════════════════════════════════════════════════════════
  if (fare(1)) await prova('1', async () => {
    const p = await apri(giovedi(), { giorno: null });
    const CASI = [
      ['Senso-ji → Nakamise', 35.7148, 139.7967, 35.7116, 139.7964, 'walk'], ['Asakusa → Hakone', 35.7148, 139.7967, 35.2436, 139.0196, 'rail'],
      ['Tokyo → Kyoto', 35.6812, 139.7671, 34.9858, 135.7588, 'rail'], ['Shinjuku → Tokyo Tower', 35.6896, 139.7006, 35.6586, 139.7454, 'train'],
      ['Duomo di Milano → Navigli', 45.4642, 9.19, 45.4485, 9.17, 'train'], ['Bormio → Bagni Vecchi', 46.4667, 10.3703, 46.4967, 10.3537, 'car'],
      ['Bormio, dal centro alla chiesa', 46.4667, 10.3703, 46.4683, 10.372, 'walk'], ['Louvre → Torre Eiffel', 48.8606, 2.3376, 48.8584, 2.2945, 'train'],
      ['Belém → Sintra', 38.6916, -9.216, 38.7976, -9.3907, 'rail'], ['piazza Tahrir → Giza', 30.0444, 31.2357, 29.9792, 31.1342, 'train'],
      ['Fira → Oia', 36.4166, 25.4324, 36.4618, 25.3753, 'car'], ['Reykjavík → Laguna Blu', 64.1466, -21.9426, 63.8804, -22.4495, 'car'],
      ['Città del Capo → Capo di Buona Speranza', -33.9249, 18.4241, -34.3568, 18.4741, 'car'], ['Colosseo → Vaticano', 41.8902, 12.4922, 41.9022, 12.4539, 'train'],
      ['un posto senza posizione', 41.9, 12.5, null, null, 'walk']];
    const q = await p.evaluate(c => c.map(([n, a, b, x, y]) => { const m = mezzoTratta({}, { lat: a, lng: b }, { lat: x, lng: y }, null); return [n, m, x == null ? 0 : travelEstimate({}, hav({ lat: a, lng: b }, { lat: x, lng: y }), m, false).minutes]; }), CASI);
    const male = q.filter((x, i) => x[1] !== CASI[i][5]);
    ok('1. a piedi solo da vicino, se no la metro in città, il treno fra città, l\'auto dove non c\'è altro', !male.length, J(male.length ? male : q.map(x => x.slice(1).join(' ') + "'")));
    const caso = await p.evaluate(() => { let n = 0, peggio = 0, k = 7; const caso = () => (k = (k * 16807) % 2147483647) / 2147483647; const c = [[35.68, 139.76], [46.47, 10.37], [36.4, 25.43], [64.1, -21.9], [-33.9, 18.4], [19.4, -99.1]];
      for (let i = 0; i < 2000; i++) { const [y, x] = c[i % c.length], d = i % 3 ? .06 : .6, a = { lat: y + (caso() - .5) * d, lng: x + (caso() - .5) * d }, b = { lat: y + (caso() - .5) * d, lng: x + (caso() - .5) * d }; if (mezzoTratta(null, a, b, null) === 'walk') { n++; peggio = Math.max(peggio, travelEstimate(null, hav(a, b), 'walk', false).minutes); } } return { n, peggio }; });
    ok('1. … e in duemila tragitti a caso nessuno a piedi oltre i 30 minuti', caso.n > 100 && caso.peggio <= 30, J(caso));
    await p.close();
  });

  // ══ 2. dappertutto ═════════════════════════════════════════════════════
  if (fare(2)) await prova('2', async () => {
    let p = await apri(giovedi()); const m = await mezzi(p);
    ok('2. il giovedì del Giappone: a piedi al mercato, in treno a Hakone, in auto al lago, in treno la sera', /^A piedi · ≈ \d+′/.test(m[1]) && /^Treno · ≈ (1 h|2 h) ?\d*′?/.test(m[2]) && /^Auto · ≈ \d+′/.test(m[3]) && /^Treno · ≈/.test(m[4]) && !m.some(x => /21 h/.test(x)), J(m));
    const tot = await p.evaluate(() => (document.querySelector('.pl-conto, #ttRiepilogo, .tt-riepilogo') || document.getElementById('ttBody')).textContent.replace(/\s+/g, ' ').match(/≈? ?\d+ h[^·]*spostamenti/)?.[0] || '');
    ok('2. … e il totale del giorno conta quelli', (minuti(tot) || 9999) < 420, tot);
    /* la scheda del posto, il navigatore e «Tutto il giro» */
    const scheda = await p.evaluate(async () => { apriPosto({ di: 1, id: 3003 }); await new Promise(x => setTimeout(x, 700)); const d = document.getElementById('psDistanza').textContent.replace(/\s+/g, ' ').trim(); closeSheet('mPosto'); const t = T(), g = t.days[1], a = g.activities[2]; return { d, nav: mezzoNaviga(t, g, a, a), vicino: mezzoNaviga(t, g, g.activities[1], g.activities[1]) }; });
    ok('2. la scheda del posto e il navigatore dicono lo stesso', /≈ \d+ minuti · in treno/.test(scheda.d) && scheda.nav === 'rail' && scheda.vicino === 'walk', J(scheda));
    await p.close();
    /* tutti i giorni, in tutte le viste */
    let visti = 0; const lunghi = [];
    for (const [nome, v] of [['programma', viaggioProgramma(3)], ['gruppi divisi', viaggioAffiancate()], ['giovedì', giovedi()]]) {
      p = await apri(v);
      for (const [vista, n] of [['elenco', 1], ['elenco', 3], ['griglia', 1], ['griglia', 3]]) {
        const out = await p.evaluate(async ([vista, n, f]) => { app.settings.ttVista = vista; app.settings.ttElGiorni = n; app.settings.ttGiorni = n; const g = eval(f), out = []; for (let i = 0; i < T().days.length; i += n) { openDay(i); await new Promise(x => setTimeout(x, 40)); out.push(...g().map(x => `g${i + 1} ${x}`)); } return out; }, [vista, n, `(${APIEDI})`]);
        visti += out.length; out.filter(x => minuti(x.replace(/^g\d+ /, '')) > 30).forEach(x => lunghi.push(`${nome}, ${vista} ${n}: ${x}`));
      }
      const conti = await p.evaluate(() => T().days.flatMap((d, i) => [...computeDayTravel(d, T()).segs.values()].filter(s => s.mode === 'walk' && s.minutes > 30).map(s => [i + 1, s.minutes])));
      conti.forEach(c => lunghi.push(`${nome}, conto del giorno: ${J(c)}`)); await p.close();
    }
    ok('2. in tre viaggi, elenco e griglia, da uno a tre giorni: nessun tragitto a piedi oltre i 30 minuti', visti > 100 && !lunghi.length, lunghi.slice(0, 5).join(' | ') || `${visti} tragitti a piedi`);
    p = await apri(giovedi(-1), { giorno: null }); await p.evaluate(() => { go('plan'); renderHomeHero(); }); await p.waitForTimeout(1800);
    const oggi = await p.evaluate(() => { const t = T(), d = t.days[homeDayIndex(t)]; return { quale: homeDayIndex(t), mezzi: [...computeDayTravel(d, t).segs.values()].map(s => s.mode + ' ' + s.minutes), carta: [...document.querySelectorAll('#homeMap .og-mezzo')].map(x => x.getAttribute('aria-label')), testo: document.getElementById('homeHero').textContent.replace(/\s+/g, ' ') }; });
    ok('2. in Oggi, nello stesso giorno, neanche', oggi.quale === 1 && oggi.mezzi.join() && !oggi.mezzi.some(x => /^walk/.test(x) && +x.slice(5) > 30) && !oggi.carta.some(x => /piedi/.test(x) && +/\d+/.exec(x)[0] > 30) && !/21 ?h/.test(oggi.testo), J([oggi.quale, oggi.mezzi, oggi.carta]));
    await p.close();
  });

  // ══ 3. la scelta a mano resta ══════════════════════════════════════════
  if (fare(3)) await prova('3', async () => {
    const p = await apri(giovedi()), leggi = () => p.evaluate(() => { const d = T().days[1]; return { tratti: d.activities.map(a => a.segTravelMode || ''), giorno: d.travelMode || '', casa: d.hotelSegTravelMode || '', arrivi: d.activities.map(a => a.arrivi ? JSON.stringify(a.arrivi) : '').join('') }; });
    const vuoto = await leggi();
    ok('3. aprendo il Programma la proposta non si scrive nel viaggio', vuoto.tratti.join('') === '' && !vuoto.giorno && !vuoto.casa && !vuoto.arrivi, J(vuoto));
    const tocca = async sel => { const q = await p.evaluate(sel => { const e = eval(sel); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }, sel); await p.waitForTimeout(150); await p.touchscreen.tap(q.x, q.y); await p.waitForTimeout(500); };
    await tocca('document.querySelectorAll("#ttBody .pl-linea .pl-mezzo")[2]');
    const foglio = await p.evaluate(() => ({ su: document.getElementById('mMezzo').classList.contains('active'), ora: (document.querySelector('#mezziLista .on') || {}).dataset?.m }));
    ok('3. toccando il tragitto si apre la scelta, con la proposta segnata', foglio.su && foglio.ora === 'rail', J(foglio));
    await tocca('document.querySelector("#mezziLista [data-m=walk]")');
    let m = await mezzi(p); const d = await leggi();
    ok('3. scelto «A piedi» resta a piedi, anche se sono ore, e gli altri tratti non cambiano', /^A piedi · ≈ 2\d h/.test(m[2]) && /^Auto/.test(m[3]) && d.tratti.join('|') === '||walk||', J([m, d.tratti]));
    await p.evaluate(() => { plPrendi(3003); }); await p.evaluate(() => plTasto(1, 0)); await p.waitForTimeout(400); m = await mezzi(p);
    await p.reload(); await p.waitForFunction(() => typeof openTimetable === 'function' && !document.getElementById('bootSplash'), null, { timeout: 30000 }); await p.evaluate(() => { openTimetable(); openDay(1); }); await p.waitForTimeout(600);
    const m2 = await mezzi(p); ok('3. … anche spostando la tappa di cinque minuti, e riaprendo l\'app', /^A piedi · ≈ 2\d h/.test(m[2]) && /^A piedi · ≈ 2\d h/.test(m2[2]) && await p.evaluate(() => T().days[1].activities[2].time === '14:50'), J([m[2], m2[2]]));
    const g = await p.evaluate(() => { const t = T(), d = t.days[1]; d.activities[2].segTravelMode = null; d.travelMode = 'walk'; save(); buildTT(); const a = [...document.querySelectorAll('#ttBody .pl-linea .pl-mezzo')].map(x => x.textContent.replace(/\s+/g, ' ').trim()); d.travelMode = null; d.hotelSegTravelMode = 'bike'; save(); buildTT(); const b = [...document.querySelectorAll('#ttBody .pl-linea .pl-mezzo')].map(x => x.textContent.replace(/\s+/g, ' ').trim()); d.hotelSegTravelMode = null; save(); buildTT(); return { a, b }; });
    ok('3. scelto sul giorno vale per tutti i tratti; sul primo, dall\'alloggio, solo per quello', g.a.every(x => /^A piedi/.test(x)) && /^Bici/.test(g.b[0]) && /^Treno/.test(g.b[2]), J([g.a.map(x => x.split(' ·')[0]), g.b.map(x => x.split(' ·')[0])]));
    await p.close();
    /* un gruppo solo: la sua strada cambia, quella degli altri no */
    const q = await apri(viaggioAffiancate()), prima = await q.evaluate(() => [...document.querySelectorAll('#ttBody .pl-mezzo')].map(x => x.textContent.replace(/\s+/g, ' ').trim()));
    const dopo = await q.evaluate(() => { const d = T().days[1], a = d.activities.find(x => /Disneysea/.test(x.name)); setHotelSegTravelMode(1, 'walk', a.id); return { tutti: [...document.querySelectorAll('#ttBody .pl-mezzo')].map(x => x.textContent.replace(/\s+/g, ' ').trim()), salvato: a.arrivi && a.arrivi.casa && a.arrivi.casa.m }; });
    const diversi = dopo.tutti.filter((x, i) => x !== prima[i]);
    ok('3. scelto per un gruppo solo, cambia solo il suo tragitto', dopo.salvato === 'walk' && diversi.length === 1 && dopo.tutti.length === prima.length, J([diversi, dopo.salvato]));
    await q.close();
  });

  // ══ 4. i tempi veri ════════════════════════════════════════════════════
  if (fare(4)) await prova('4', async () => {
    const v = giovedi(); v.hotels = []; v.days.forEach((d, i) => { if (i !== 1) d.activities = []; }); /* una richiesta al secondo: solo quelle che servono */
    /* due tratti da poco meno di mezz'ora di stima: del primo il servizio dice 45 minuti, del secondo 25 */
    const base = v.days[1].activities[0], a = (id, name, time, fine, lat, lng) => Object.assign({}, base, { id, name, time, timeEnd: fine, lat, lng, notes: '' });
    v.days[1].activities = [a(1, 'Prima', '09:00', '10:00', 35.7148, 139.7967), a(2, 'Oltre il fiume', '11:00', '12:00', 35.7013, 139.7967), a(3, 'Al parco', '13:00', '14:00', 35.6878, 139.7967)];
    const chieste = [], p = await apri(v, { giorno: null, strade: u => { if (!/routed-foot/.test(u)) return 700; const s = /35\.7148/.test(u) ? 2700 : 1500; if (/139\.7967/.test(u)) chieste.push(u.split('/').pop().slice(0, 40) + ' ' + s); return s; } });
    await p.evaluate(() => { openTimetable(); openDay(1); }); await p.waitForTimeout(250); const subito = await mezzi(p);
    await p.waitForFunction(() => /Metro/.test(document.getElementById('ttBody').textContent) && /25′/.test(document.getElementById('ttBody').textContent), null, { timeout: 15000 }).catch(() => {}); const poi = await mezzi(p);
    ok('4. finché non si sa, a piedi con la stima', subito.length === 2 && subito.every(x => /^A piedi · ≈ (2\d|30)′/.test(x)), J(subito));
    ok('4. il servizio dice 45 minuti: la proposta diventa la metro; ne dice 25: si resta a piedi, col tempo vero', /^Metro · ≈/.test(poi[0]) && /^A piedi · 25′/.test(poi[1]), J([poi, chieste]));
    await p.close();
  });

  // ══ 5. i puntini ═══════════════════════════════════════════════════════
  if (fare(5)) await prova('5', async () => {
    const p = await apri(giovedi()), TESTI = [NOTA_OWAKUDANI, NOTA_LAGO, 'La porta del tuono, il viale di Nakamise e il tempio più antico della città'];
    const righe = await p.evaluate(() => [...document.querySelectorAll('#ttBody .pl-linea .pl-voce:not(.pl-casa) .pl-sotto')].map(e => e.textContent).filter(Boolean));
    const intera = (x, fonte) => { if (!/…$/.test(x)) return fonte.includes(x); const s = x.slice(0, -1), n = fonte.charAt(s.length); return fonte.startsWith(s) && !/[\p{L}\p{N}]/u.test(n); };
    ok('5. sotto le tappe i puntini vengono dopo una parola intera', righe.length >= 3 && righe.every(x => TESTI.some(f => intera(x, f))) && !/kuro-tamag…|fino a Mot…/.test(righe.join('|')) && righe.some(x => /…$/.test(x)), J(righe));
    const f = await p.evaluate(testi => { const out = []; testi.forEach(s => { for (let n = 12; n <= 80; n++) { const x = accorcia(s, n); if (/…$/.test(x)) { const u = x.slice(0, -1), dopo = s.charAt(u.length); if (!s.startsWith(u) || /[\p{L}\p{N}]/u.test(dopo) && /\s/.test(s.slice(0, n)) && u.length * 2 >= n) out.push(x); if ([...x].length > n + 1) out.push('lungo: ' + x); } else if (x !== s) out.push(x); } }); return { out, giapponese: accorcia('浅草寺から箱根まで電車で行きます', 6), una: accorcia('Donaudampfschifffahrtsgesellschaft', 12), corto: accorcia('Lago Ashi', 40), emoji: accorcia('🎌🎌🎌🎌🎌🎌', 3) }; }, TESTI);
    ok('5. … a qualunque misura; senza spazi (giapponese, una parola sola) si taglia dove ci sta', !f.out.length && f.giapponese === '浅草寺から箱…' && f.una === 'Donaudampfsc…' && f.corto === 'Lago Ashi' && f.emoji === '🎌🎌🎌…', J([f.out.slice(0, 4), f.giapponese, f.una, f.emoji]));
    /* e il foglio di stile non ne mette altri, tagliando a meta' */
    const css = [];
    for (const [w, n] of [[320, 1], [390, 1], [430, 1], [390, 3], [820, 1]]) {
      await p.setViewportSize({ width: w, height: 844 }); await p.evaluate(n => { app.settings.ttElGiorni = n; openDay(1); }, n); await p.waitForTimeout(400);
      css.push(...await p.evaluate(w => [...document.querySelectorAll('#ttBody .pl-nome,#ttBody .pl-sotto,#ttBody .pl-quando,#ttBody .pl-chi span,#ttBody .pl-et,#ttBody .pl-mezzo')].filter(e => { const c = getComputedStyle(e); return e.offsetParent && (c.overflowX === 'hidden' && e.scrollWidth > e.clientWidth + 1 || c.webkitLineClamp !== 'none' && e.scrollHeight > e.clientHeight + 1); }).map(e => w + ' ' + e.className + ': ' + e.textContent), w));
    }
    ok('5. … e a 320, 390, 430 e 820 px niente è tagliato dal foglio di stile', !css.length, css.slice(0, 4).join(' | '));
    await p.close();
  });

  // ══ 6. il pallino ══════════════════════════════════════════════════════
  if (fare(6)) await prova('6', async () => {
    let conta = 0; const male = [];
    for (const [nome, v, giorni] of [['giovedì', giovedi(), [1]], ['programma', viaggioProgramma(3), [0, 1, 5]], ['gruppi divisi', viaggioAffiancate(), [2, 3, 4]]]) {
      const p = await apri(v);
      for (const g of giorni) {
        await p.evaluate(g => openDay(g), g); await p.waitForTimeout(400);
        const out = await p.evaluate(() => [...document.querySelectorAll('#ttBody .pl-linea > .pl-voce[data-id]')].map(li => {
          const a = T().days[ttDay].activities.find(x => String(x.id) === li.dataset.id), punto = li.querySelector('.pl-punto'), h = li.querySelector('.pl-h'); if (!a || !a.time || !punto) return null;
          const dot = punto.getBoundingClientRect(), g = document.createRange(); let q = null; if (h) { g.selectNodeContents(h); q = g.getBoundingClientRect(); }
          return { ora: a.time, eti: h ? h.textContent.trim() : '', y: dot && dot.top + dot.height / 2, h: q && q.top + q.height / 2 };
        }).filter(Boolean));
        out.forEach(x => { conta++; const atteso = /:00$/.test(x.ora) ? [x.ora.slice(0, 2), x.ora] : [x.ora]; if (!atteso.includes(x.eti) || x.y == null || Math.abs(x.y - x.h) > 3) male.push(`${nome}, giorno ${g + 1}: ${J(x)}`); });
      }
      await p.close();
    }
    ok('6. ogni pallino ha accanto il suo orario vero («14:45», non «14»), alla stessa altezza', conta >= 25 && !male.length, male.slice(0, 4).join(' | ') || `${conta} tappe`);
  });

  // ══ 7. lingue, larghezze, temi ═════════════════════════════════════════
  if (fare(7)) await prova('7', async () => {
    for (const [lingua, w, h, tema] of [['it', 320, 568, 'scuro'], ['en', 375, 812, 'chiaro'], ['es', 390, 844, 'scuro'], ['fr', 430, 932, 'chiaro'], ['pt', 820, 1180, 'scuro'], ['it', 1280, 800, 'chiaro']]) {
      const p = await apri(giovedi(), { pagina: { lingua, larghezza: w, altezza: h, tema } });
      await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const x = await p.evaluate(async () => {
        const col = document.getElementById('ttBody').getBoundingClientRect(), male = [];
        document.querySelectorAll('#ttBody .pl-mezzo,#ttBody .pl-sotto,#ttBody .pl-h').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.left < col.left - 1 || q.right > col.right + 1)) male.push('fuori: ' + e.textContent.trim()); });
        document.querySelectorAll('#ttBody .pl-mezzo').forEach(e => { const q = e.getBoundingClientRect(); e.scrollIntoView({ block: 'center' }); const z = e.getBoundingClientRect(); let n = 0; for (let k = -26; k <= 26; k++) { const y = document.elementFromPoint(z.left + z.width / 2, z.top + z.height / 2 + k); if (y && e.contains(y)) n++; } if (n < 44) male.push(`si tocca su ${n}: ` + e.textContent.trim()); });
        if (document.querySelector('.scroll').scrollWidth > document.querySelector('.scroll').clientWidth + 1) male.push('scorre di lato');
        document.querySelector('.scroll').scrollTop = 0;
        const v = (await axe.run('#mDay', { resultTypes: ['violations'] })).violations.filter(x => ['serious', 'critical'].includes(x.impact)).map(x => 'axe ' + x.id + ': ' + x.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', '));
        return male.concat(v);
      });
      ok(`7. ${lingua}, ${w} px, tema ${tema}: i tragitti dentro e da 44, axe pulito`, !x.length, x.slice(0, 4).join(' | '));
      await p.close();
    }
  });

  await b.close();
  if (fare(8)) ok('8. nessun errore in pagina', !errori.length, errori.slice(0, 4).join(' | '));
  console.log(r.join('\n'));
  const ko = r.filter(x => x.startsWith(' FALLITO')).length;
  console.log(`\n${r.length - ko}/${r.length} passati`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.log(r.join('\n')); console.error(e); process.exit(1); });
