/* GLI ALLOGGI (dicembre 2026): hotel, case e altro, anche solo con
   l'indirizzo. Il letto di ogni notte, aggiunto dal Programma col foglio
   «Alloggio»: il tipo, il nome facoltativo, la posizione (la via cercata,
   un link di Google Maps anche corto, un punto sulla mappa), le notti.

   1. dal Programma, «+ Aggiungi › Alloggio», uno per ognuno dei sette tipi,
      con il nome e senza, con la via cercata, col link corto di Google Maps
      e col punto sulla mappa: il tipo, il nome mostrato («Casa · Via Roma
      12»), la posizione, il check-in e il check-out nel Programma;
   2. le notti: piu' notti di seguito (toccandone una piu' in la' si
      prendono quelle in mezzo); una notte gia' occupata, con «Lascia» (non
      si salva niente, o solo le notti libere, anche in due pezzi) e con
      «Sostituisci» (l'altro si accorcia o si divide);
   3. «Rientro all'alloggio»: la tappa va all'alloggio di quella notte, anche
      una casa; senza alloggio propone di aggiungerlo, e dopo il salvataggio
      la tappa c'e';
   4. gli hotel di prima: restano com'erano (niente si riscrive), sono di
      tipo Hotel, cambiandoli non si perde niente (il codice, la foto, l'ora
      spostata a mano del check-in, il rientro); i vecchi indirizzi verso
      «Hotel» aprono «Alloggi»;
   5. l'alloggio ovunque valeva l'hotel: Oggi (il cartellino «Stanotte» e il
      segnaposto con l'icona del tipo), la mappa del viaggio, i tempi e la
      partenza della giornata, la spesa (si legge «Alloggio»), il fotolibro,
      il PDF dell'itinerario e il calendario che si aggiorna;
   6. due telefoni: un alloggio aggiunto su uno arriva sull'altro senza
      perdere le altre modifiche, e lo stesso alloggio cambiato da tutti e
      due (le notti di qua, le note di la') tiene tutte e due le modifiche;
   7. cinque lingue, da 320 a 430 px e la versione larga: niente che esce
      di lato, niente italiano rimasto nel foglio e nella scheda, nessuna
      violazione grave di axe;
   8. un alloggio per notte anche quando arriva da fuori: la mail di
      conferma su una notte occupata apre il foglio con la domanda (e
      «Sostituisci» tiene quello che diceva la mail), su notti libere salva
      come prima; la lista dell'assistente lascia le notti a chi le aveva;
   9. dalla Home (12 dicembre 2026): «+ Aggiungi» chiede «Cosa aggiungi?»,
      «Alloggio» apre il foglio sulla notte del giorno guardato in Home e
      «Nuova attività» l'attività di quel giorno; la scheda «Aggiungi la
      prima tappa» va dritta all'attività; cinque lingue, tasti da 44;
  10. il tipo dalla mail (dicembre 2026): dal nome della struttura,
      dall'assistente, dalle parole della mail (Airbnb, B&B, ostello,
      campeggio, in cinque lingue; la colazione inclusa di un albergo non lo
      fa un B&B); l'anteprima con la tendina «Tipo»; Scopri › Importa ›
      Prenotazione col tipo già scelto nel foglio;
  11. l'indirizzo a mano: dove la via non si trova il foglio lo dice e
      compare «Indirizzo a mano»; quello che si scrive va nel nome, nella
      via e nel check-in, la posizione resta il punto; riaperto c'è ancora,
      e resta anche con un punto nuovo (tolto, vale la via trovata); in inglese a 320 px, axe;
  12. il tipo anche da un foglio di Excel: la colonna «Tipo» (Casa, Ostello,
      Hotel) o, se dice solo «Alloggio», il nome (B&B Il Glicine); la riga
      «Check-in» col solo indirizzo fa un alloggio senza nome, «Casa · Via
      Roma 12», anche nell'anteprima, nel check-in e nella spesa;
  13. nessun errore in pagina.

   `node test/prova-alloggi.js` (o solo alcuni gruppi: `node test/prova-alloggi.js 2 5`).
   Controprova: APP_URL col file del codice di prima. */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { apriBrowser, RADICE } = require('./browser');
const { apriPagina, giornoA, iso } = require('./schermate');

const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const r = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const errori = [];
const prova = async (nome, fn) => { try { await fn(); } catch (e) { ok(nome, false, 'si è fermata: ' + String(e && e.message || e).split('\n')[0]); } };
const AXE = require.resolve('axe-core/axe.min.js');
const JSPDF = require.resolve('jspdf/dist/jspdf.umd.min.js');
/* il ponte dell'assistente (si risponde solo dove serve: altrove e' giu') */
const PONTE = /geppgo-ai\.merati-giacomo94\.workers\.dev/;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST, OPTIONS' };

/* Otto giorni, sette notti, a Milano: il primo giorno e' oggi. */
const G = [0, 1, 2, 3, 4, 5, 6, 7].map(i => iso(giornoA(i)));
const MILANO = (extra = {}) => Object.assign({
  id: 1, name: 'Milano', destination: 'Milano', currency: 'EUR', status: 'open', start: G[0], end: G[7],
  participants: [{ id: 1, name: 'Zelda', isMe: true }, { id: 2, name: 'Link' }], pois: [], tickets: [], weather: {}, createdAt: 1,
  hotels: [], expenses: [], suggested: [], destLoc: { lat: 45.4642, lng: 9.19 },
  days: G.map((d, i) => ({ id: 'd' + i, date: d, title: '', activities: [] }))
}, extra);

/* La ricerca degli indirizzi finta: «via roma N» e' una casa in Via Roma,
   «hotel sakura» un albergo, per Photon (i suggerimenti mentre si scrive) e
   per Nominatim, dal ponte geo (la ricerca finale); all'indietro (un punto
   sulla mappa, un link) Via Dante col numero che viene dalla posizione. Come
   si cerca un indirizzo lo prova test/prova-indirizzi.js. */
function rispostaGeo(url) {
  let q = '';
  try { const p = new URL(url).searchParams; q = (p.get('q') || p.get('street') || '').toLowerCase(); } catch (e) {}
  if (/\/reverse/.test(url)) {
    let lat = 45.47;
    try { lat = parseFloat(new URL(url).searchParams.get('lat')); } catch (e) {}
    const n = String(Math.round(Math.abs(lat * 10000)) % 90 + 1);
    return { display_name: `${n}, Via Dante, Centro, Milano, Lombardia, Italia`, address: { road: 'Via Dante', house_number: n, suburb: 'Centro', city: 'Milano', country_code: 'it' } };
  }
  const m = /via roma\s*(\d+)?/.exec(q);
  if (/photon/.test(url)) {
    const posto = (properties, lng, lat) => ({ features: [{ type: 'Feature', properties: Object.assign({ type: 'house', city: 'Milano', state: 'Lombardia', country: 'Italia', countrycode: 'IT', osm_type: 'N', osm_id: Math.round(lat * 1e4) }, properties), geometry: { type: 'Point', coordinates: [lng, lat] } }] });
    if (m) { const n = m[1] || '12'; return posto({ street: 'Via Roma', housenumber: n, district: 'Brera', osm_key: 'place', osm_value: 'house' }, 9.1880, 45.47 + Number(n) / 10000); }
    if (/hotel sakura/.test(q)) return posto({ name: 'Hotel Sakura', street: 'Via Torino', housenumber: '3', osm_key: 'tourism', osm_value: 'hotel' }, 9.1850, 45.4621);
    return { features: [] };
  }
  if (m) {
    const n = m[1] || '12';
    return [{ display_name: `${n}, Via Roma, Brera, Milano, Lombardia, 20121, Italia`, lat: String(45.47 + Number(n) / 10000), lon: '9.1880', class: 'place', type: 'house', address: { road: 'Via Roma', house_number: n, suburb: 'Brera', city: 'Milano', country_code: 'it' } }];
  }
  if (/hotel sakura/.test(q)) return [{ display_name: 'Hotel Sakura, 3, Via Torino, Centro, Milano, Italia', lat: '45.4621', lon: '9.1850', class: 'tourism', type: 'hotel', address: { tourism: 'Hotel Sakura', road: 'Via Torino', house_number: '3', city: 'Milano', country_code: 'it' } }];
  return [];
}
/* Overpass finto (il ponte delle ricerche vicine): attorno al punto
   arrotondato, un indirizzo ogni 0,0003 gradi, in Via Dante, col civico che
   dice dove sta nella griglia ((riga+7)*100 + colonna+7: 707 al centro).
   Sopra i 45,60 gradi niente indirizzi (la campagna); fra 45,50 e 45,60 la
   risposta arriva dopo un secondo e mezzo (per salvare prima). */
const PASSO_FINTO = 0.0003;
function civicoAtteso(lat, lng) {
  const g = 0.002, la0 = Math.round(lat / g) * g, lo0 = Math.round(lng / g) * g;
  return (Math.round((lat - la0) / PASSO_FINTO) + 7) * 100 + Math.round((lng - lo0) / PASSO_FINTO) + 7;
}
function rispostaOverpass(q) {
  const m = /around:(\d+),(-?[\d.]+),(-?[\d.]+)/.exec(q), elements = [];
  if (m && /addr:housenumber/.test(q) && +m[2] < 45.6) {
    const la0 = +m[2], lo0 = +m[3];
    for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++)
      elements.push({ type: 'node', id: 9e6 + elements.length, lat: +(la0 + a * PASSO_FINTO).toFixed(6), lon: +(lo0 + b * PASSO_FINTO).toFixed(6), tags: { 'addr:street': 'Via Dante', 'addr:housenumber': String((a + 7) * 100 + b + 7) } });
  }
  return { elements, osm3s: { timestamp_osm_base: '2026-12-01T00:00:00Z' } };
}
async function reteFinta(page) {
  const viste = { link: [], geo: [], vicini: [] };
  await page.route('**/functions/v1/vicini', async route => {
    let q = '';
    try { q = JSON.parse(route.request().postData() || '{}').q || ''; } catch (e) {}
    viste.vicini.push(q);
    const m = /around:\d+,(-?[\d.]+),/.exec(q);
    if (m && +m[1] >= 45.5 && +m[1] < 45.6) await new Promise(r => setTimeout(r, 1500));
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(rispostaOverpass(q)) });
  });
  await page.route('**/functions/v1/geo', async route => {
    let url = '';
    try { url = JSON.parse(route.request().postData() || '{}').url || ''; } catch (e) {}
    viste.geo.push(url);
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ dati: rispostaGeo(url), da: 'memoria' }) });
  });
  await page.route(/^https:\/\/(nominatim\.openstreetmap\.org|photon\.komoot\.io)\//, route => {
    viste.geo.push(route.request().url());
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(rispostaGeo(route.request().url())) });
  });
  /* la funzione che apre i link corti: ridà il link lungo, con le coordinate */
  await page.route('**/functions/v1/link-mappe', async route => {
    let u = '';
    try { u = JSON.parse(route.request().postData() || '{}').url || ''; } catch (e) {}
    viste.link.push(u);
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ url: 'https://www.google.com/maps/place/Via+Dante,+5,+20121+Milano+MI/@45.4655,9.1897,17z/data=!3d45.4655!4d9.1897' }) });
  });
  await page.route('**/jspdf@4.2.1/dist/jspdf.umd.min.js', ro => ro.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(JSPDF, 'utf8') }));
  return viste;
}
async function apri(browser, { viaggio, lingua = 'it', larghezza = 390, altezza = 844, chiave } = {}) {
  let viste = null;
  const page = await apriPagina(browser, { lingua, larghezza, altezza, viaggi: [viaggio || MILANO()], errori, chiave: chiave || 'al-' + Math.random(), attesa: 500,
    prima: async p => { viste = await reteFinta(p); } });
  page.__viste = viste;
  return page;
}
const chiudiTutto = page => page.evaluate(() => document.querySelectorAll('.modal.active').forEach(m => closeSheet(m.id)));
/* Programma › giorno di › + Aggiungi › una voce del menu */
async function dalProgramma(page, giorno, voce) {
  await chiudiTutto(page);
  await page.evaluate(g => { openTimetable(); ttDay = g; buildTT(); }, giorno);
  await page.waitForTimeout(250);
  await page.evaluate(() => addFromDay());
  await page.waitForSelector('#mAddScelta.active');
  await page.locator('#addSceltaBody .riga', { hasText: voce }).first().click();
}
const nelFoglio = page => page.waitForSelector('#mAlloggio.active', { timeout: 5000 });
async function tipo(page, nome) { await page.locator('#alTipi button', { hasText: nome }).first().click(); }
async function cercaVia(page, testo) {
  await page.fill('#alCerca', testo);
  await page.waitForSelector('#alRisultati .al-ris', { timeout: 10000 });
  await page.locator('#alRisultati .al-ris').first().click();
  await page.waitForFunction(() => alStato && alStato.pos && alStato.pos.via, null, { timeout: 8000 });
}
async function incollaLink(page, link) {
  await page.fill('#alCerca', link);
  await page.waitForFunction(() => alStato && alStato.pos && alStato.pos.via, null, { timeout: 12000 });
}
async function sullaMappa(page, lng, lat) {
  await page.click('#alMappaTasto');
  await page.waitForFunction(() => typeof alMappaObj !== 'undefined' && alMappaObj && vivo(alMappaObj), null, { timeout: 20000 });
  await page.evaluate(([x, y]) => alMappaObj.jumpTo({ center: [x, y], zoom: 17 }), [lng, lat]);
  await page.locator('#alMappaWrap button', { hasText: 'Usa questo punto' }).click();
  await page.waitForFunction(() => alStato && alStato.pos && alStato.pos.via, null, { timeout: 8000 });
}
async function salva(page) { await page.click('#alSalvaTasto'); await page.waitForTimeout(350); }
const viaggio = page => page.evaluate(() => JSON.parse(JSON.stringify(T())));

/* Il testo del PDF (i pezzi prima di Tj; i flussi compressi si aprono con
   zlib), come in prova-pdf-calendario. */
const WINANSI = new Map([[0x80, '€'], [0x91, '‘'], [0x92, '’'], [0x93, '“'], [0x94, '”'], [0x95, '•'], [0x96, '–'], [0x97, '—']]);
function testoPdf(buf) {
  const s = buf.toString('latin1'), righe = [];
  for (const m of s.matchAll(/(?<!end)stream\r?\n/g)) {
    const dict = s.slice(s.lastIndexOf(' obj', m.index), m.index);
    if (!/>>\s*$/.test(dict) || /\/Subtype\s*\/Image/.test(dict)) continue;
    const dopo = m.index + m[0].length, n = /\/Length (\d+)/.exec(dict);
    let d = buf.subarray(dopo, n ? dopo + Number(n[1]) : s.indexOf('endstream', dopo));
    if (/\/FlateDecode/.test(dict)) { try { d = zlib.inflateSync(d); } catch (e) { continue; } }
    const f = d.toString('latin1');
    const scioglie = x => x.replace(/\\([0-7]{1,3}|[\s\S])/g, (t, c) => /^[0-7]+$/.test(c) ? String.fromCharCode(parseInt(c, 8)) : ({ n: '\n', r: '\r', t: '\t' }[c] || c));
    for (const t of f.matchAll(/\(((?:\\[\s\S]|[^\\)])*)\)\s*Tj/g)) righe.push([...scioglie(t[1])].map(c => WINANSI.get(c.charCodeAt(0)) || c).join(''));
  }
  return righe;
}

(async () => {
  const browser = await apriBrowser();
  const TIPI = [['hotel', 'Hotel', 'Hotel'], ['casa', 'Casa o appartamento', 'Casa'], ['bb', 'B&B', 'B&B'], ['ostello', 'Ostello', 'Ostello'],
    ['campeggio', 'Campeggio', 'Campeggio'], ['amici', 'Da amici o parenti', 'Da amici'], ['altro', 'Altro', 'Alloggio']];

  /* ── 1. i sette tipi, dal Programma ─────────────────────────────────── */
  if (fare(1)) await prova('1', async () => {
    const page = await apri(browser);
    const menu = await (async () => { await dalProgramma(page, 0, 'Alloggio'); await nelFoglio(page); await chiudiTutto(page); await page.evaluate(() => addFromDay()); await page.waitForSelector('#mAddScelta.active'); return page.evaluate(() => [...document.querySelectorAll('#addSceltaBody .riga b')].map(b => b.textContent)); })();
    /* dal Programma a linea del tempo (dicembre 2026) il menu e' «Aggiungi al
       giorno», con sette voci e sotto «Altro» le altre */
    ok('1. il menu «+ Aggiungi» del Programma ha «Alloggio» e «Rientro all\'alloggio», fra le sette voci', JSON.stringify(menu) === JSON.stringify(['Tappa o luogo', 'Pasto', 'Spostamento', 'Alloggio', 'Rientro all\'alloggio', 'Attività dentro una tappa', 'Su misura', 'Da un luogo salvato', 'Foto', 'Importa una lista']), menu.join(' · '));
    const modi = [];
    for (let i = 0; i < TIPI.length; i++) {
      const [k, nomeTipo] = TIPI[i], conNome = i % 2 === 1, modo = ['via', 'link', 'mappa'][i % 3];
      await dalProgramma(page, i, 'Alloggio');
      await nelFoglio(page);
      const notte = await page.evaluate(() => alStato.notti.join(','));
      await tipo(page, nomeTipo);
      if (conNome) await page.fill('#alNome', 'Da ' + k);
      if (modo === 'via') await cercaVia(page, 'Via Roma ' + (10 + i));
      else if (modo === 'link') await incollaLink(page, 'https://maps.app.goo.gl/casa' + i);
      else await sullaMappa(page, 9.17 + i / 1000, 45.48 + i / 1000);
      await salva(page);
      const t = await viaggio(page);
      const h = t.hotels.find(x => x.tipo === k);
      const ci = h && t.days[i].activities.find(a => a.hotelId === h.id && a.alloggio === 'in');
      const co = h && t.days[i + 1].activities.find(a => a.hotelId === h.id && a.alloggio === 'out');
      const nome = h && await page.evaluate(id => nomeAlloggio(T().hotels.find(x => x.id === id)), h.id);
      const atteso = conNome ? 'Da ' + k : `${TIPI[i][2]} · ${h && h.via}`;
      modi.push({ k, modo, conNome, notte, ok: !!(h && notte === G[i] && h.checkIn === G[i] && h.checkOut === G[i + 1] && h.lat != null && h.lng != null && /^Via (Roma|Dante) \d+$/.test(h.via || '') && nome === atteso && (h.name || '') === (conNome ? 'Da ' + k : '') && ci && co && ci.name === 'Check-in · ' + atteso && ci.time === '15:00' && co.time === '10:00'),
        detto: h ? `${nome} · ${h.checkIn}→${h.checkOut} · ${(ci || {}).name}` : 'niente' });
    }
    const male = modi.filter(x => !x.ok);
    ok('1. sette alloggi, uno per tipo, dalla notte del giorno guardato: tipo, nome mostrato, posizione, check-in e check-out nel Programma', !male.length,
      male.length ? male.map(x => `${x.k} (${x.modo}${x.conNome ? ', col nome' : ''}): ${x.detto}`).join(' | ') : modi.map(x => x.k + '/' + x.modo).join(', '));
    ok('1. la via cercata, il link corto (aperto dalla funzione) e il punto sulla mappa: tutti e tre', modi.some(x => x.modo === 'via' && x.ok) && modi.some(x => x.modo === 'link' && x.ok) && modi.some(x => x.modo === 'mappa' && x.ok) && page.__viste.link.length >= 2,
      `link corti aperti: ${page.__viste.link.length}`);
    const t = await viaggio(page);
    const senza = t.hotels.filter(h => !h.name).map(h => h.tipo);
    ok('1. senza nome il nome mostrato e\' il tipo e la via («Casa · Via Roma 11»)', senza.length === 4 && senza.includes('hotel') && senza.includes('bb'), senza.join(', '));
    /* il tipo e' la prima domanda: senza, il foglio non salva */
    await dalProgramma(page, 0, 'Alloggio');
    await nelFoglio(page);
    await cercaVia(page, 'Via Roma 5');
    const prima = (await viaggio(page)).hotels.length;
    await salva(page);
    const dopo = (await viaggio(page)).hotels.length;
    ok('1. senza il tipo non si salva, e il foglio lo dice', dopo === prima && await page.isVisible('#mAlloggio.active'));
    /* la posizione e' obbligatoria */
    await page.evaluate(() => { alStato.pos = null; alPostoDisegna(); });
    await tipo(page, 'Hotel');
    await salva(page);
    ok('1. senza la posizione non si salva', (await viaggio(page)).hotels.length === prima && await page.isVisible('#mAlloggio.active'));
    /* l'albergo trovato per nome porta il suo nome e il suo tipo */
    await page.evaluate(() => { alStato.tipo = ''; alDisegna(); });
    await page.fill('#alCerca', 'Hotel Sakura');
    await page.waitForSelector('#alRisultati .al-ris', { timeout: 10000 });
    await page.locator('#alRisultati .al-ris').first().click();
    await page.waitForTimeout(300);
    const sakura = await page.evaluate(() => ({ nome: document.getElementById('alNome').value, tipo: alStato.tipo, via: alStato.pos && alStato.pos.via }));
    ok('1. un albergo trovato per nome porta il nome e il tipo, e la via', sakura.nome === 'Hotel Sakura' && sakura.tipo === 'hotel' && sakura.via === 'Via Torino 3', JSON.stringify(sakura));
    /* LA VIA DEL PUNTO VERO. Il punto esce arrotondato a 0,002 gradi: la via
       giusta e' quella dell'indirizzo piu' vicino al punto scelto, non al
       punto arrotondato (quella che darebbe il «che via c'e' qui» di
       Nominatim, qui «Via Dante 21»). */
    const scegli = async (lng, lat, aspetta = true) => {
      if (!await page.isVisible('#alMappaWrap')) await page.click('#alMappaTasto');
      await page.waitForFunction(() => typeof alMappaObj !== 'undefined' && alMappaObj && vivo(alMappaObj), null, { timeout: 20000 });
      await page.evaluate(([x, y]) => alMappaObj.jumpTo({ center: [x, y], zoom: 17 }), [lng, lat]);
      await page.locator('#alMappaWrap button', { hasText: 'Usa questo punto' }).click();
      if (aspetta) await page.waitForFunction(() => alStato && alStato.pos && !alStato.pos.cerca, null, { timeout: 12000 });
    };
    await page.evaluate(n => apriAlloggio({ notte: n }), G[0]);
    await nelFoglio(page);
    await tipo(page, 'Casa o appartamento');
    await scegli(9.1907, 45.4708);
    const vero = await page.evaluate(() => ({ via: alStato.pos.via, ind: alStato.pos.address, riga: document.getElementById('alPosto').textContent }));
    ok('1. dalla mappa, la via e il civico del punto scelto (non di quello arrotondato che esce dal telefono)', vero.via === 'Via Dante ' + civicoAtteso(45.4708, 9.1907) && !/Via Dante 21\b/.test(vero.ind + vero.riga) && page.__viste.vicini.some(q => /around:180,45\.47,9\.19\)/.test(q)),
      `${vero.via} · ${vero.ind} (atteso Via Dante ${civicoAtteso(45.4708, 9.1907)})`);
    /* senza un indirizzo a due passi la via non si inventa */
    await scegli(9.2, 45.65);
    const campagna = await page.evaluate(() => ({ via: alStato.pos.via, ind: alStato.pos.address, nota: document.getElementById('alPosto').textContent, nome: document.getElementById('alNomeNota').textContent }));
    ok('1. senza indirizzi vicini niente via inventata: il foglio lo dice, e il nome resta il tipo', campagna.via === '' && !/Via Dante/.test(campagna.ind) && /Qui non trovo la via/.test(campagna.nota) && /«Casa»/.test(campagna.nome), JSON.stringify(campagna));
    /* salvato prima che la via arrivi: arriva lo stesso, all'alloggio e alle sue tappe */
    await page.evaluate(() => closeSheet('mAlloggio'));
    await page.waitForTimeout(300);
    /* la notte 6 si libera prima, se no il foglio chiede se sostituire */
    await page.evaluate(g => { const h = T().hotels.find(x => x.checkIn === g); if (h) { alElimina(T(), h.id); save(); } }, G[6]);
    await page.evaluate(n => apriAlloggio({ notte: n }), G[6]);
    await nelFoglio(page);
    await tipo(page, 'Casa o appartamento');
    await page.fill('#alNome', '');
    await scegli(9.2003, 45.5503, false);
    const inAttesa = await page.evaluate(() => document.getElementById('alPosto').textContent);
    await salva(page);
    await page.waitForTimeout(2600);
    const tardi = await page.evaluate(g => { const t = T(), h = t.hotels.find(x => x.checkIn === g && +x.lat === 45.5503); const ci = h && t.days.flatMap(d => d.activities).find(a => a.hotelId === h.id && a.alloggio === 'in'); return { via: h && h.via, ci: ci && ci.name }; }, G[6]);
    ok('1. salvato prima che la via arrivi: la via arriva lo stesso all\'alloggio, e il check-in prende il nome nuovo', /Cerco la via/.test(inAttesa) && tardi.via === 'Via Dante ' + civicoAtteso(45.5503, 9.2003) && tardi.ci === 'Check-in · Casa · ' + tardi.via, JSON.stringify(tardi));
    await page.close();
  });

  /* ── 2. le notti ─────────────────────────────────────────────────────── */
  if (fare(2)) await prova('2', async () => {
    /* l'Aurora ha le notti 1, 2 e 3 */
    const A = { id: 50, tipo: 'hotel', name: 'Hotel Aurora', address: '1, Via Roma, Milano', via: 'Via Roma 1', lat: 45.47, lng: 9.18, checkIn: G[1], checkOut: G[4] };
    const page = await apri(browser, { viaggio: MILANO({ hotels: [A] }) });
    const tocca = (n) => page.locator(`#alNotti button[onclick="alNotte('${G[n]}')"]`).click();
    /* piu' notti: dalla 4 si tocca la 6, e la 5 viene da sola */
    await page.evaluate(n => apriAlloggio({ notte: n }), G[4]);
    await nelFoglio(page);
    await tocca(6);
    const notti = await page.evaluate(() => alStato.notti.join(','));
    ok('2. toccando una notte piu\' in la\' si prendono anche quelle in mezzo', notti === [G[4], G[5], G[6]].join(','), notti);
    await tocca(6);
    ok('2. toccando l\'ultima la si toglie', await page.evaluate(() => alStato.notti.join(',')) === [G[4], G[5]].join(','));
    await tipo(page, 'Campeggio');
    await cercaVia(page, 'Via Roma 20');
    await salva(page);
    let t = await viaggio(page);
    const camp = t.hotels.find(h => h.tipo === 'campeggio');
    const tappeCamp = camp ? t.days.flatMap(d => d.activities.filter(a => a.hotelId === camp.id).map(a => a.alloggio + '@' + d.date)) : [];
    ok('2. due notti di seguito: un alloggio dal check-in al check-out, con le due tappe', camp && camp.checkIn === G[4] && camp.checkOut === G[6] && tappeCamp.join(',') === `in@${G[4]},out@${G[6]}`, camp && `${camp.checkIn}→${camp.checkOut} · ${tappeCamp.join(', ')}`);
    /* «Lascia», con tutte le notti occupate: non si salva niente */
    await page.evaluate(n => apriAlloggio({ notte: n }), G[1]);
    await nelFoglio(page);
    await tocca(2);
    await tipo(page, 'Casa o appartamento');
    await cercaVia(page, 'Via Roma 30');
    await salva(page);
    const domanda = await page.evaluate(() => ({ vista: !document.getElementById('alDomanda').hidden, t: document.getElementById('alDomandaT').textContent, s: document.getElementById('alDomandaS').textContent, salva: !document.getElementById('alSalvaTasto').hidden }));
    ok('2. una notte gia\' occupata: il foglio chiede se sostituire o lasciare, e dice quale alloggio c\'e\'', domanda.vista && /Hotel Aurora/.test(domanda.t) && /Le notti di/.test(domanda.t) && !domanda.salva, domanda.t + ' · ' + domanda.s);
    await page.locator('#alDomanda button', { hasText: 'Lascia' }).click();
    await page.waitForTimeout(300);
    t = await viaggio(page);
    ok('2. «Lascia» con tutte le notti occupate: non si salva niente, l\'altro resta com\'era', t.hotels.length === 2 && t.hotels.find(h => h.id === 50).checkOut === G[4] && !await page.isVisible('#mAlloggio.active'));
    /* «Lascia» con le notti libere in due pezzi (la 0 e la 6): due alloggi uguali */
    await page.evaluate(n => apriAlloggio({ notte: n }), G[0]);
    await nelFoglio(page);
    await tocca(6);
    await tipo(page, 'B&B');
    await page.fill('#alNome', 'B&B Lucia');
    await cercaVia(page, 'Via Roma 40');
    await salva(page);
    await page.locator('#alDomanda button', { hasText: 'Lascia' }).click();
    await page.waitForTimeout(300);
    t = await viaggio(page);
    const lucia = t.hotels.filter(h => h.name === 'B&B Lucia').map(h => h.checkIn + '→' + h.checkOut).sort();
    ok('2. «Lascia» con le notti libere in due pezzi: due alloggi uguali, ognuno coi suoi', lucia.join(',') === `${G[0]}→${G[1]},${G[6]}→${G[7]}`, lucia.join(' | '));
    /* «Sostituisci» in mezzo: l'Aurora si divide in due */
    await page.evaluate(n => apriAlloggio({ notte: n }), G[2]);
    await nelFoglio(page);
    await tipo(page, 'Da amici o parenti');
    await page.fill('#alNome', 'Da Marco');
    await cercaVia(page, 'Via Roma 50');
    await salva(page);
    await page.locator('#alDomanda button', { hasText: 'Sostituisci' }).click();
    await page.waitForTimeout(300);
    t = await viaggio(page);
    const aurora = t.hotels.filter(h => h.name === 'Hotel Aurora').map(h => h.checkIn + '→' + h.checkOut).sort();
    const marco = t.hotels.find(h => h.name === 'Da Marco');
    const tappeAurora = t.days.flatMap(d => d.activities.filter(a => t.hotels.some(h => h.name === 'Hotel Aurora' && h.id === a.hotelId)).map(a => a.alloggio + '@' + d.date)).sort();
    ok('2. «Sostituisci» in mezzo: la notte passa al nuovo, l\'altro si divide in due pezzi con le loro tappe', marco && marco.checkIn === G[2] && marco.checkOut === G[3] && aurora.join(',') === `${G[1]}→${G[2]},${G[3]}→${G[4]}` && tappeAurora.length === 4,
      `Aurora ${aurora.join(' + ')} · tappe ${tappeAurora.join(', ')}`);
    const notti2 = {};
    t.hotels.forEach(h => { let d = h.checkIn; for (let i = 0; i < 30 && d < h.checkOut; i++) { notti2[d] = (notti2[d] || 0) + 1; d = iso(new Date(new Date(d + 'T12:00:00').getTime() + 864e5)); } });
    ok('2. ogni notte ha un alloggio solo, e tutte e sette ce l\'hanno', Object.values(notti2).every(n => n === 1) && Object.keys(notti2).length === 7, JSON.stringify(notti2));
    /* il costo: la spesa collegata, che si legge «Alloggio» */
    await page.evaluate(id => apriAlloggio({ id }), marco.id);
    await nelFoglio(page);
    await page.evaluate(() => { document.getElementById('alCostoBox').open = true; });
    await page.fill('#alCosto', '80');
    await salva(page);
    t = await viaggio(page);
    const ex = t.expenses.find(e => e.hotelId === marco.id);
    const cat = await page.evaluate(() => nomeCat('Hotel'));
    ok('2. il costo diventa la spesa collegata («Da amici · Da Marco», categoria che si legge «Alloggio»)', ex && ex.amount === 80 && ex.category === 'Hotel' && ex.paid === false && ex.desc === 'Da amici · Da Marco' && cat === 'Alloggio', ex && ex.desc);
    await page.close();
  });

  /* ── 3. il rientro ───────────────────────────────────────────────────── */
  if (fare(3)) await prova('3', async () => {
    const CASA = { id: 60, tipo: 'casa', name: '', address: '8, Via Roma, Brera, Milano', via: 'Via Roma 8', lat: 45.4708, lng: 9.188, checkIn: G[1], checkOut: G[3] };
    const page = await apri(browser, { viaggio: MILANO({ hotels: [CASA] }) });
    await dalProgramma(page, 2, 'Rientro all\'alloggio');
    await page.waitForSelector('#mActDetail.active', { timeout: 5000 }).catch(() => {});
    let t = await viaggio(page);
    const rientro = t.days[2].activities.find(a => a.alloggio === 'rientro');
    ok('3. «Rientro all\'alloggio» porta alla casa di quella notte (tipo, nome, posizione)', rientro && rientro.hotelId === 60 && rientro.lat === CASA.lat && rientro.lng === CASA.lng && rientro.name === 'Rientro all\'alloggio · Casa · Via Roma 8', rientro && rientro.name);
    /* una notte senza alloggio: lo propone, poi la tappa arriva da sola */
    await dalProgramma(page, 5, 'Rientro all\'alloggio');
    await page.waitForSelector('#mConfirm.active', { timeout: 5000 });
    const titolo = await page.textContent('#cfTitle');
    await page.click('#cfOk');
    await nelFoglio(page);
    const notte = await page.evaluate(() => alStato.notti.join(','));
    await tipo(page, 'Ostello');
    await cercaVia(page, 'Via Roma 70');
    await salva(page);
    await page.waitForTimeout(500);
    t = await viaggio(page);
    const ost = t.hotels.find(h => h.tipo === 'ostello');
    const r5 = t.days[5].activities.find(a => a.alloggio === 'rientro');
    ok('3. senza alloggio propone di aggiungerlo, sulla notte di quel giorno, e salvato lo aggiunge anche al rientro', titolo === 'Stanotte non hai un alloggio' && notte === G[5] && ost && r5 && r5.hotelId === ost.id, `${titolo} · ${notte} · ${r5 && r5.name}`);
    /* la scheda della tappa: Naviga porta li' */
    const loc = await page.evaluate(id => { const t = T(); const a = t.days[2].activities.find(x => x.id === id); return actLoc(t, a); }, rientro.id);
    ok('3. la tappa del rientro sta dove sta l\'alloggio (quella che usa Naviga)', loc && loc.lat === CASA.lat && loc.lng === CASA.lng);
    await page.close();
  });

  /* ── 4. gli hotel di prima ───────────────────────────────────────────── */
  if (fare(4)) await prova('4', async () => {
    const VECCHIO = { id: 70, name: 'Hotel Vecchio', address: 'Via Manzoni 5, Milano', lat: 45.468, lng: 9.192, approx: false, checkIn: G[0], checkOut: G[3], oraCheckIn: '14:00', oraCheckOut: '11:00', code: 'ABC123', photo: '' };
    const tappe = [
      { di: 0, a: { id: 701, name: 'Check-in · Hotel Vecchio', time: '16:30', timeEnd: '', type: 'any', notes: 'Via Manzoni 5, Milano', who: [1, 2], completed: false, booking: { needed: false, done: false }, hotelId: 70, lat: 45.468, lng: 9.192 } },
      { di: 3, a: { id: 702, name: 'Check-out · Hotel Vecchio', time: '11:00', timeEnd: '', type: 'any', notes: 'Via Manzoni 5, Milano', who: [1, 2], completed: false, booking: { needed: false, done: false }, hotelId: 70, lat: 45.468, lng: 9.192 } },
      { di: 1, a: { id: 703, name: 'Rientro in hotel · Hotel Vecchio', time: '22:00', timeEnd: '', type: 'any', notes: '', who: [1, 2], completed: false, booking: { needed: false, done: false }, hotelId: 70, lat: 45.468, lng: 9.192 } }];
    const v = MILANO({ hotels: [VECCHIO], expenses: [{ id: 900, desc: 'Hotel · Hotel Vecchio', amount: 300, origAmount: 300, origCurrency: 'EUR', rate: 1, category: 'Hotel', payerId: 1, splitAmong: [1, 2], paid: true, date: G[0], hotelId: 70 }] });
    tappe.forEach(x => v.days[x.di].activities.push(x.a));
    const page = await apri(browser, { viaggio: v });
    await page.evaluate(() => { save(); });
    const t0 = await viaggio(page);
    ok('4. un hotel di prima resta com\'era: niente riscritto nel viaggio (nessun invio al cloud da ogni telefono aggiornato)', JSON.stringify(t0.hotels[0]) === JSON.stringify(VECCHIO), JSON.stringify(t0.hotels[0]).slice(0, 160));
    const letto = await page.evaluate(() => ({ tipo: tipoAlloggio(T().hotels[0]), nome: nomeAlloggio(T().hotels[0]), ico: icoAlloggio(T().hotels[0]) }));
    ok('4. ed e\' un alloggio di tipo Hotel, col suo nome e il letto', letto.tipo === 'hotel' && letto.nome === 'Hotel Vecchio' && letto.ico === 'letto', JSON.stringify(letto));
    /* la scheda Alloggi, dai vecchi indirizzi */
    const indirizzi = [];
    for (const via of ["go('hotels')", "vaiAlPosto('hotel')", "vaiAlPosto('alberghi')", "vaiAlPosto('alloggi')", "apriPrenotazioni('hotel')"]) {
      await chiudiTutto(page);
      await page.evaluate(() => go('plan'));
      await page.evaluate(x => eval(x), via);
      await page.waitForTimeout(150);
      const st = await page.evaluate(() => ({ pagina: !!document.querySelector('#prenotazioni.active'), scheda: document.getElementById('hotels').classList.contains('on'), tasto: document.getElementById('segHotel').textContent.trim() }));
      indirizzi.push(via + (st.pagina && st.scheda && st.tasto === 'Alloggi' ? ' ✓' : ` ✗ ${JSON.stringify(st)}`));
    }
    ok('4. i vecchi indirizzi verso «Hotel» aprono «Alloggi»', indirizzi.every(x => x.endsWith('✓')), indirizzi.join(' · '));
    const scheda = await page.evaluate(() => (document.getElementById('hotelList').textContent || '').replace(/\s+/g, ' '));
    ok('4. nella scheda «Alloggi» l\'hotel di prima c\'e\', di tipo Hotel, con le notti e la spesa', /Hotel Vecchio/.test(scheda) && /Hotel/.test(scheda) && /3 notti/.test(scheda), scheda.slice(0, 160));
    /* cambiato (solo le note): non si perde niente */
    await page.evaluate(() => apriAlloggio({ id: 70 }));
    await nelFoglio(page);
    const foglio = await page.evaluate(() => ({ tipo: alStato.tipo, nome: document.getElementById('alNome').value, notti: alStato.notti.length, inn: document.getElementById('alOraIn').value, out: document.getElementById('alOraOut').value, costo: document.getElementById('alCosto').value, spesa: document.getElementById('alSpesa').value, pos: !!alStato.pos }));
    ok('4. il foglio si apre con quello che l\'hotel aveva (tipo, nome, notti, ore, costo, posizione)', foglio.tipo === 'hotel' && foglio.nome === 'Hotel Vecchio' && foglio.notti === 3 && foglio.inn === '14:00' && foglio.out === '11:00' && foglio.costo === '300' && foglio.spesa === 'paid' && foglio.pos, JSON.stringify(foglio));
    await page.fill('#alNote', 'Il portiere parla italiano');
    await salva(page);
    const t1 = await viaggio(page);
    const h = t1.hotels.find(x => x.id === 70);
    const ci = t1.days[0].activities.find(a => a.id === 701), ri = t1.days[1].activities.find(a => a.id === 703);
    ok('4. cambiato, tiene tutto: codice, ore, posizione, date, la spesa pagata', h && h.code === 'ABC123' && h.oraCheckIn === '14:00' && h.lat === 45.468 && h.checkIn === G[0] && h.checkOut === G[3] && h.tipo === 'hotel' && h.note === 'Il portiere parla italiano' && t1.expenses.some(e => e.id === 900 && e.paid && e.amount === 300), JSON.stringify(h).slice(0, 200));
    ok('4. le sue tappe restano le stesse: il check-in all\'ora spostata a mano (16:30), e il «Rientro in hotel»', ci && ci.time === '16:30' && ri && ri.time === '22:00' && t1.days[3].activities.some(a => a.id === 702), `${ci && ci.time} · ${ri && ri.name}`);
    await page.close();
  });

  /* ── 5. ovunque valeva l'hotel ───────────────────────────────────────── */
  if (fare(5)) await prova('5', async () => {
    const CASA = { id: 80, tipo: 'casa', name: '', address: '12, Via Roma, Brera, Milano, Lombardia, 20121, Italia', via: 'Via Roma 12', lat: 45.4712, lng: 9.188, checkIn: G[0], checkOut: G[2], oraCheckIn: '17:00', note: 'Citofono Rossi' };
    const v = MILANO({ hotels: [CASA] });
    v.days[0].activities.push({ id: 801, name: 'Check-in · Casa · Via Roma 12', time: '17:00', timeEnd: '', type: 'any', notes: CASA.address, who: [1, 2], completed: false, booking: { needed: false, done: false }, hotelId: 80, lat: CASA.lat, lng: CASA.lng, alloggio: 'in' });
    v.days[2].activities.push({ id: 802, name: 'Check-out · Casa · Via Roma 12', time: '10:00', timeEnd: '', type: 'any', notes: CASA.address, who: [1, 2], completed: false, booking: { needed: false, done: false }, hotelId: 80, lat: CASA.lat, lng: CASA.lng, alloggio: 'out' });
    v.days[1].activities.push({ id: 810, name: 'Pinacoteca di Brera', time: '10:00', timeEnd: '12:00', type: 'indoor', notes: '', who: [1, 2], completed: false, booking: { needed: false, done: false }, lat: 45.4719, lng: 9.1879 });
    const page = await apri(browser, { viaggio: v });
    /* Oggi: il cartellino «Stanotte» e il segnaposto della casa */
    await page.evaluate(() => go('plan'));
    await page.waitForTimeout(600);
    const chiave = await page.evaluate(() => { const c = document.querySelector('.og-chiave .cartellino'); return c ? { nome: (c.querySelector('.c-nome') || {}).textContent, ico: (c.querySelector('use') || { getAttribute: () => '' }).getAttribute('href') } : null; });
    ok('5. Oggi: il cartellino «Stanotte» con l\'icona della casa e il nome mostrato', chiave && chiave.nome === 'Casa · Via Roma 12' && chiave.ico === '#i-casa', JSON.stringify(chiave));
    await page.waitForFunction(() => document.querySelector('.og-casa use'), null, { timeout: 25000 }).catch(() => {});
    const segno = await page.evaluate(() => { const s = document.querySelector('.og-casa'); return s ? { ico: s.querySelector('use').getAttribute('href'), nome: s.getAttribute('aria-label') } : null; });
    ok('5. Oggi: sulla mappa la casa con la sua icona, e il nome per VoiceOver', segno && segno.ico === '#i-casa' && segno.nome === 'L\'alloggio: Casa · Via Roma 12', JSON.stringify(segno));
    /* la mappa di tutto il viaggio */
    await page.evaluate(() => apriMappaViaggio());
    await page.waitForFunction(() => document.querySelector('#vmMappa .g-albergo use'), null, { timeout: 25000 }).catch(() => {});
    const vm = await page.evaluate(() => { const s = document.querySelector('#vmMappa .g-albergo'); return s ? { ico: s.querySelector('use').getAttribute('href'), nome: s.getAttribute('aria-label') } : null; });
    ok('5. la mappa del viaggio: l\'alloggio con l\'icona del tipo e il nome', vm && vm.ico === '#i-casa' && /Alloggio: Casa · Via Roma 12/.test(vm.nome || ''), JSON.stringify(vm));
    await chiudiTutto(page);
    /* i tempi e la partenza della giornata: il giorno dopo si parte dalla casa */
    const tempi = await page.evaluate(() => { const t = T(), d = t.days[1], h = hotelMorningRef(t, d), tt = computeDayTravel(d, t); psRif = { di: 1, id: 810 }; const pr = psPrima(psDati()); return { h: h && h.id, min: tt.totalMin, da: pr && pr.nome, ico: pr && pr.ico }; });
    ok('5. i tempi: la giornata dopo parte dalla casa (il tratto fino alla prima tappa conta)', tempi.h === 80 && tempi.min > 0 && tempi.da === 'Casa · Via Roma 12' && tempi.ico === 'casa', JSON.stringify(tempi));
    /* la scheda del check-in: le note dell'alloggio */
    const note = await page.evaluate(() => { psRif = { di: 0, id: 801 }; const P = psDati(); return psFogliettiHtml(P, {}); });
    ok('5. la scheda del check-in mostra le note dell\'alloggio e il suo indirizzo, senza doppioni', /Citofono Rossi/.test(note) && /Indirizzo/.test(note) && (note.match(/Via Roma/g) || []).length <= 2, note.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 200));
    /* le schede-foto del check-in: l'icona del tipo */
    const st = await page.evaluate(() => Object.assign(tipoStampa(T().days[0].activities.find(a => a.id === 801), null), { colore: TIPI_STAMPA.albergo.c }));
    ok('5. la scheda-foto del check-in ha il colore degli alloggi e l\'icona della casa', st.i === 'casa' && st.c === st.colore, JSON.stringify(st));
    /* il fotolibro: la citta' del giorno vuoto viene dall'alloggio, le tappe col nome mostrato */
    const libro = await page.evaluate(g => { const t = T(), x = libroGiornoDi(t, [g]); return (x.tappe || []).map(a => a.nome + (a.ora ? ' ' + a.ora : '')); }, G[0]);
    ok('5. il fotolibro: nell\'orario del giorno il check-in della casa, col nome mostrato e la sua ora', libro.includes('Check-in · Casa · Via Roma 12 17:00'), libro.join(' | '));
    /* il PDF dell'itinerario */
    const b64 = await page.evaluate(async () => { await caricaLibreria('jspdf'); const b = pdfItinerario(T(), { costi: false, note: false, biglietti: false }); const buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i++) s += String.fromCharCode(buf[i]); return btoa(s); });
    const righe = testoPdf(Buffer.from(b64, 'base64'));
    ok('5. il PDF dell\'itinerario: «Notte: Casa · Via Roma 12», il check-in alle 17:00, «1 alloggio» in copertina', righe.filter(x => x === 'Notte: Casa · Via Roma 12').length === 2 && righe.includes('Check-in dalle 17:00') && righe.some(x => /1 alloggio\b/.test(x)), righe.filter(x => /Notte|alloggi|Check-in/.test(x)).slice(0, 6).join(' | '));
    /* le note dell'alloggio solo se si scelgono le note, una volta */
    const b64n = await page.evaluate(async () => { const b = pdfItinerario(T(), { costi: false, note: true, biglietti: false }); const buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i++) s += String.fromCharCode(buf[i]); return btoa(s); });
    const righeN = testoPdf(Buffer.from(b64n, 'base64'));
    ok('5. e le note dell\'alloggio nel PDF solo scegliendo le note, la prima sera', righeN.filter(x => x === 'Note: Citofono Rossi').length === 1 && !righe.some(x => /Citofono/.test(x)), righeN.filter(x => /Citofono/.test(x)).join(' | ') || 'nessuna');
    /* il calendario che si aggiorna (le regole della funzione) */
    const regole = await import(path.join(RADICE, 'supabase/functions/calendario/regole.mjs'));
    const tv = await viaggio(page);
    const ics = regole.calendarioIcs(tv, { cid: 'c1', lingua: 'it' });
    const senzaTappa = JSON.parse(JSON.stringify(tv));senzaTappa.days.forEach(d => { d.activities = d.activities.filter(a => a.hotelId !== 80); });
    const ics2 = regole.calendarioIcs(senzaTappa, { cid: 'c1', lingua: 'en' });
    ok('5. il calendario: il check-in della casa col nome mostrato; senza la tappa, l\'evento dall\'alloggio (anche in inglese)', /SUMMARY:Check-in · Casa · Via Roma 12/.test(ics) && /SUMMARY:Check-in · House · Via Roma 12/.test(ics2) && /SUMMARY:Check-out · House · Via Roma 12/.test(ics2),
      (ics2.match(/SUMMARY:[^\r\n]*/g) || []).join(' | '));
    /* La funzione del calendario ha le sue parole (non legge il dizionario
       dell'app): devono essere le stesse, tipo per tipo e lingua per lingua. */
    const parole = await page.evaluate(() => {
      const out = {};
      for (const l of ['it', 'en', 'es', 'fr', 'pt']) out[l] = Object.fromEntries(Object.keys(ALLOGGI_TIPI).map(k => { const it = ALLOGGI_TIPI[k].breve; return [k, l === 'it' ? it : ((DIZIONARIO[l] || {})[it] || it)]; }));
      return out;
    });
    const diverse = [];
    for (const [l, tipi] of Object.entries(parole)) for (const [k, p] of Object.entries(tipi)) {
      const cal = regole.nomeAlloggio({ tipo: k, via: 'Via Roma 1' }, l);
      if (cal !== p + ' · Via Roma 1') diverse.push(`${l} ${k}: app «${p}», calendario «${cal}»`);
    }
    ok('5. e il calendario chiama i tipi con le parole dell\'app, in cinque lingue', !diverse.length, diverse.join(' | ') || '7 tipi × 5 lingue');
    await page.close();
  });

  /* ── 6. due telefoni ─────────────────────────────────────────────────── */
  if (fare(6)) await prova('6', async () => {
    const A = { id: 90, tipo: 'casa', name: '', address: '3, Via Roma, Milano', via: 'Via Roma 3', lat: 45.4703, lng: 9.188, checkIn: G[0], checkOut: G[2] };
    const seme = MILANO({ hotels: [A] });
    const uno = await apri(browser, { viaggio: seme, chiave: 'uno' }), due = await apri(browser, { viaggio: seme, chiave: 'due' });
    /* sul telefono uno: le notti di A fino alla 3, e un alloggio nuovo */
    await uno.evaluate(() => apriAlloggio({ id: 90 }));
    await nelFoglio(uno);
    await uno.locator(`#alNotti button[onclick="alNotte('${G[2]}')"]`).click();
    await salva(uno);
    await uno.evaluate(n => apriAlloggio({ notte: n }), G[5]);
    await nelFoglio(uno);
    await tipo(uno, 'Ostello');
    await cercaVia(uno, 'Via Roma 60');
    await salva(uno);
    /* sul telefono due: le note di A, e una spesa */
    await due.evaluate(() => apriAlloggio({ id: 90 }));
    await nelFoglio(due);
    await due.fill('#alNote', 'Chiavi nella cassetta');
    await salva(due);
    await due.evaluate(() => { const t = T(); t.expenses.push({ id: 991, desc: 'Gelato', amount: 6, origAmount: 6, origCurrency: 'EUR', rate: 1, category: 'Cibo', payerId: 1, splitAmong: [1, 2], paid: true, date: t.days[0].date }); save(); });
    const cloud = await uno.evaluate(() => cleanTrip(T()));
    const stampe = await uno.evaluate(() => Object.keys((T().hotels.find(h => h.id === 90) || {})._ct || {}).sort().join(','));
    ok('6. ogni campo cambiato di un alloggio prende la sua ora (le notti qui)', /checkOut/.test(stampe), stampe);
    /* il telefono due riceve la copia del telefono uno e la unisce alla sua */
    const unito = await due.evaluate(([c, base]) => unisciViaggio(cleanTrip(base), cleanTrip(T()), c, 'locale'), [cloud, seme]);
    const a = unito.hotels.find(h => h.id === 90), nuovo = unito.hotels.find(h => h.tipo === 'ostello');
    ok('6. lo stesso alloggio cambiato dai due telefoni tiene tutte e due le modifiche (le notti di qua, le note di la\')', a && a.checkOut === G[3] && a.note === 'Chiavi nella cassetta', a && `${a.checkIn}→${a.checkOut} · ${a.note}`);
    ok('6. l\'alloggio aggiunto sull\'uno arriva sull\'altro, e la spesa dell\'altro resta', !!nuovo && unito.expenses.some(e => e.id === 991), `alloggi ${unito.hotels.length} · spese ${unito.expenses.length}`);
    const tappe = unito.days.flatMap(d => d.activities.filter(x => x.hotelId === 90).map(x => x.alloggio + '@' + d.date));
    ok('6. e le tappe dell\'alloggio non si doppiano', tappe.filter(x => x.startsWith('in@')).length === 1 && tappe.filter(x => x.startsWith('out@')).length === 1, tappe.join(', '));
    /* e al contrario: l'uno riceve la copia del due */
    const cloud2 = await due.evaluate(() => cleanTrip(T()));
    const unito2 = await uno.evaluate(([c, base]) => unisciViaggio(cleanTrip(base), cleanTrip(T()), c, 'locale'), [cloud2, seme]);
    const a2 = unito2.hotels.find(h => h.id === 90);
    ok('6. e dall\'altra parte lo stesso', a2 && a2.checkOut === G[3] && a2.note === 'Chiavi nella cassetta' && unito2.hotels.some(h => h.tipo === 'ostello') && unito2.expenses.some(e => e.id === 991));
    await uno.close(); await due.close();
    /* il caso di tutti i giorni: l'alloggio ha gia' le sue tappe, l'uno ne
       sposta il check-out (stesso id, un altro giorno), l'altro cambia le note */
    const B = { id: 91, tipo: 'bb', name: 'B&B Sole', address: '4, Via Roma, Milano', via: 'Via Roma 4', lat: 45.4704, lng: 9.188, checkIn: G[0], checkOut: G[2] };
    const seme2 = MILANO({ hotels: [B] });
    seme2.days[0].activities.push({ id: 911, name: 'Check-in · B&B Sole', time: '15:00', timeEnd: '', type: 'any', notes: B.address, who: [1, 2], completed: false, booking: { needed: false, done: false }, hotelId: 91, lat: B.lat, lng: B.lng, alloggio: 'in' });
    seme2.days[2].activities.push({ id: 912, name: 'Check-out · B&B Sole', time: '10:00', timeEnd: '', type: 'any', notes: B.address, who: [1, 2], completed: false, booking: { needed: false, done: false }, hotelId: 91, lat: B.lat, lng: B.lng, alloggio: 'out' });
    const tre = await apri(browser, { viaggio: seme2, chiave: 'tre' }), quattro = await apri(browser, { viaggio: seme2, chiave: 'quattro' });
    await tre.evaluate(() => apriAlloggio({ id: 91 }));
    await nelFoglio(tre);
    await tre.locator(`#alNotti button[onclick="alNotte('${G[2]}')"]`).click();
    await salva(tre);
    await quattro.evaluate(() => apriAlloggio({ id: 91 }));
    await nelFoglio(quattro);
    await quattro.fill('#alNote', 'Colazione alle 8');
    await salva(quattro);
    const da3 = await tre.evaluate(() => cleanTrip(T()));
    const unito3 = await quattro.evaluate(([c, base]) => unisciViaggio(cleanTrip(base), cleanTrip(T()), c, 'locale'), [da3, seme2]);
    const b3 = unito3.hotels.find(h => h.id === 91);
    const tappe3 = unito3.days.flatMap(d => d.activities.filter(x => x.hotelId === 91).map(x => x.id + '@' + d.date));
    ok('6. check-out spostato su un telefono, note cambiate sull\'altro: una tappa sola nel giorno giusto, stesso id, e le note', b3 && b3.checkOut === G[3] && b3.note === 'Colazione alle 8' && tappe3.join(',') === `911@${G[0]},912@${G[3]}`, tappe3.join(', '));
    await tre.close(); await quattro.close();
  });

  /* ── 7. lingue, misure, axe ──────────────────────────────────────────── */
  if (fare(7)) await prova('7', async () => {
    const H = { id: 95, tipo: 'campeggio', name: '', address: '9, Via Roma, Milano', via: 'Via Roma 9', lat: 45.4709, lng: 9.188, checkIn: G[0], checkOut: G[3], note: 'Piazzola 14' };
    const ITALIANO = ['Di che tipo è?', 'Nome (facoltativo)', 'Scegli sulla mappa', 'Salva alloggio', 'Casa o appartamento', 'Da amici o parenti', 'Notti', 'Check-in dalle', 'Note (facoltative)', 'Costo (facoltativo)', 'Aggiungi un alloggio', 'Campeggio', 'Alloggi'];
    const male = [], axeMale = [];
    for (const lingua of ['it', 'en', 'es', 'fr', 'pt']) {
      for (const larghezza of [320, 390, 430, 1024]) {
        const page = await apri(browser, { viaggio: MILANO({ hotels: [H] }), lingua, larghezza, altezza: larghezza > 900 ? 800 : 844 });
        await page.evaluate(() => apriPrenotazioni('hotel'));
        await page.waitForTimeout(300);
        const scheda = await page.evaluate(() => ({ largo: document.documentElement.scrollWidth - innerWidth, testo: document.getElementById('prenotazioni').innerText }));
        await page.evaluate(() => apriAlloggio({ id: 95 }));
        await nelFoglio(page);
        await page.waitForTimeout(400);
        const foglio = await page.evaluate(() => {
          const sh = document.querySelector('#mAlloggio .sheet');
          const fuori = [...sh.querySelectorAll('button,input,select,textarea,label,.al-nota,.al-posto')].filter(e => e.offsetParent && e.getBoundingClientRect().right > sh.getBoundingClientRect().right + 1).map(e => e.id || e.className || e.tagName);
          const piccoli = [...sh.querySelectorAll('#alTipi button,#alNotti button,.sheet-piede button')].filter(b => { const r = b.getBoundingClientRect(); return r.height < 43.5; }).map(b => b.textContent.trim());
          return { largo: sh.scrollWidth - sh.clientWidth, fuori, piccoli, testo: sh.innerText };
        });
        const rimaste = lingua === 'it' ? [] : ITALIANO.filter(x => (foglio.testo + '\n' + scheda.testo).split('\n').some(riga => riga.trim() === x) && x !== 'B&B');
        if (scheda.largo > 0 || foglio.largo > 0 || foglio.fuori.length || foglio.piccoli.length || rimaste.length)
          male.push(`${lingua} ${larghezza}: ${[scheda.largo > 0 ? 'pagina larga ' + scheda.largo : '', foglio.largo > 0 ? 'foglio largo ' + foglio.largo : '', foglio.fuori.length ? 'fuori ' + foglio.fuori.slice(0, 3).join(',') : '', foglio.piccoli.length ? 'tasti bassi ' + foglio.piccoli.slice(0, 3).join(',') : '', rimaste.length ? 'italiano ' + rimaste.join(', ') : ''].filter(Boolean).join(' · ')}`);
        if ((lingua === 'it' || lingua === 'fr') && (larghezza === 390 || larghezza === 1024)) {
          await page.addScriptTag({ path: AXE });
          const v = await page.evaluate(async () => { const res = await axe.run({ include: [document.querySelector('#mAlloggio')] }, { resultTypes: ['violations'] }); return res.violations.filter(x => x.impact === 'serious' || x.impact === 'critical').map(x => `${x.impact} ${x.id}: ${x.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')}`); });
          await chiudiTutto(page);
          await page.evaluate(() => apriPrenotazioni('hotel'));
          await page.waitForTimeout(250);
          const v2 = await page.evaluate(async () => { const res = await axe.run({ include: [document.querySelector('#prenotazioni')] }, { resultTypes: ['violations'] }); return res.violations.filter(x => x.impact === 'serious' || x.impact === 'critical').map(x => `${x.impact} ${x.id}: ${x.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')}`); });
          v.concat(v2).forEach(x => axeMale.push(`${lingua} ${larghezza}: ${x}`));
        }
        await page.close();
      }
    }
    ok('7. cinque lingue, 320, 390, 430 e 1024 px: niente esce di lato, i tasti da 44, niente italiano rimasto', !male.length, male.slice(0, 6).join(' | '));
    ok('7. axe sul foglio e sulla scheda «Alloggi» (italiano e francese, telefono e largo): nessuna violazione grave', !axeMale.length, axeMale.slice(0, 4).join(' | '));
  });

  /* ── 8. un alloggio per notte anche dalla mail e dalla lista ─────────── */
  if (fare(8)) await prova('8', async () => {
    const C = { id: 60, tipo: 'casa', name: '', address: '12, Via Roma, Brera, Milano', via: 'Via Roma 12', lat: 45.4712, lng: 9.188, checkIn: G[1], checkOut: G[3] };
    const page = await apri(browser, { viaggio: MILANO({ hotels: [C] }) });
    const dallaMail = (m, spesa) => page.evaluate(([m, spesa]) => {
      document.querySelectorAll('.modal.active').forEach(x => closeSheet(x.id));
      apriMailHotel(); mailAlloggio = m; mostraAnteprimaAlloggio();
      const sel = document.getElementById('mhSpesa'); if (sel && spesa) sel.value = spesa;
      salvaAlloggioDaMail();
    }, [m, spesa]);
    /* la mail dell'Hotel Duomo prende le notti 0 e 1: la 1 e' della casa */
    await dallaMail({ struttura: 'Hotel Duomo', indirizzo: 'Piazza del Duomo 1, Milano', checkin: G[0], checkout: G[2], oraCheckin: '14:00', oraCheckout: '11:00', lat: 45.4641, lng: 9.1919, codice: 'XYZ9', costo: '200', valuta: 'EUR' }, 'paid');
    await page.waitForSelector('#mAlloggio.active', { timeout: 5000 });
    await page.waitForFunction(() => !document.getElementById('alDomanda').hidden, null, { timeout: 5000 });
    const foglio = await page.evaluate(() => ({ mail: document.getElementById('mMailHotel').classList.contains('active'), t: document.getElementById('alDomandaT').textContent, nome: document.getElementById('alNome').value,
      tipo: alStato.tipo, notti: alStato.notti.join(','), code: alStato.code, costo: document.getElementById('alCosto').value, spesa: document.getElementById('alSpesa').value, inn: document.getElementById('alOraIn').value }));
    ok('8. la mail su una notte che ha già un alloggio: si apre il foglio dell\'alloggio con quello che dice la mail, e chiede se sostituire',
      !foglio.mail && /Casa · Via Roma 12/.test(foglio.t) && foglio.nome === 'Hotel Duomo' && foglio.tipo === 'hotel' && foglio.notti === [G[0], G[1]].join(',') && foglio.code === 'XYZ9' && foglio.costo === '200' && foglio.spesa === 'paid' && foglio.inn === '14:00', JSON.stringify(foglio));
    await page.locator('#alDomanda button', { hasText: 'Sostituisci' }).click();
    await page.waitForTimeout(300);
    let t = await viaggio(page);
    const duomo = t.hotels.find(h => h.name === 'Hotel Duomo'), casa = t.hotels.find(h => h.id === 60);
    const ex = duomo && t.expenses.find(e => e.hotelId === duomo.id);
    ok('8. «Sostituisci»: l\'hotel della mail ha le sue notti, il codice, le ore e la spesa pagata; la casa si accorcia',
      duomo && duomo.checkIn === G[0] && duomo.checkOut === G[2] && duomo.code === 'XYZ9' && duomo.oraCheckIn === '14:00' && ex && ex.amount === 200 && ex.paid === true && casa && casa.checkIn === G[2] && casa.checkOut === G[3],
      duomo && `${duomo.checkIn}→${duomo.checkOut} ${duomo.code} · casa ${casa && casa.checkIn}→${casa && casa.checkOut} · spesa ${ex && ex.amount} ${ex && ex.paid}`);
    /* su notti libere la mail salva come prima, senza domande */
    await dallaMail({ struttura: 'Hotel Navigli', indirizzo: 'Ripa di Porta Ticinese 7, Milano', checkin: G[5], checkout: G[7], lat: 45.452, lng: 9.175 }, 'no');
    await page.waitForTimeout(400);
    t = await viaggio(page);
    const navigli = t.hotels.find(h => h.name === 'Hotel Navigli');
    ok('8. su notti libere la mail salva da sola, come prima (un Hotel)', navigli && navigli.checkIn === G[5] && navigli.checkOut === G[7] && !await page.isVisible('#mAlloggio.active') && await page.evaluate(id => tipoAlloggio(T().hotels.find(h => h.id === id)), navigli.id) === 'hotel');
    /* la lista dell'assistente: l'Hotel Lista vorrebbe le notti 3, 4 e 5; la
       5 e' del Navigli, e resta sua */
    const lista = await page.evaluate(([a, b, c]) => {
      listaNottiTenute = new Set();
      const nuovo = registraHotelDaLista(T(), { nome: 'Hotel Lista', checkin: a, checkout: b, lat: 45.46, lng: 9.18 }, 3, '');
      /* la stessa riga col check-out piu' in la': si allunga solo nelle notti libere */
      registraHotelDaLista(T(), { nome: 'Hotel Lista', checkin: a, checkout: c, lat: 45.46, lng: 9.18 }, 3, '');
      save();
      const h = T().hotels.filter(x => x.name === 'Hotel Lista');
      return { nuovo, pezzi: h.map(x => x.checkIn + '→' + x.checkOut), tenute: listaNottiTenute.size, frase: tp(listaNottiTenute.size, '{1} notte aveva già un alloggio: l\'ho lasciata com\'era', '{1} notti avevano già un alloggio: le ho lasciate com\'erano') };
    }, [G[3], G[6], G[7]]);
    ok('8. la lista dell\'assistente: le notti che hanno già un alloggio restano sue, e il resoconto lo dice', lista.nuovo === true && lista.pezzi.join(',') === `${G[3]}→${G[5]}` && lista.tenute === 2 && /2 notti avevano già un alloggio/.test(lista.frase), JSON.stringify(lista));
    t = await viaggio(page);
    const conta = {};
    t.hotels.forEach(h => { let d = h.checkIn; for (let i = 0; i < 30 && d < h.checkOut; i++) { conta[d] = (conta[d] || 0) + 1; d = iso(new Date(new Date(d + 'T12:00:00').getTime() + 864e5)); } });
    ok('8. e alla fine ogni notte ha un alloggio solo', Object.values(conta).every(n => n === 1), JSON.stringify(conta));
    await page.close();
  });

  /* ── 9. dalla Home ───────────────────────────────────────────────────── */
  if (fare(9)) await prova('9', async () => {
    const page = await apri(browser);
    /* si guarda il terzo giorno, non oggi: conta il giorno mostrato */
    await page.evaluate(() => { go('plan'); selHomeDay(2); });
    await page.waitForTimeout(300);
    const tocca = async () => { await chiudiTutto(page); await page.waitForTimeout(200); await page.locator('#plan .hh-add').click(); await page.waitForSelector('#mAddScelta.active', { timeout: 5000 }); };
    await tocca();
    const scelta = await page.evaluate(() => ({ titolo: document.getElementById('addSceltaTitle').textContent, voci: [...document.querySelectorAll('#addSceltaBody .riga b')].map(b => b.textContent),
      nome: document.querySelector('#plan .hh-add').getAttribute('aria-label') }));
    ok('9. dalla Home «+ Aggiungi» chiede cosa: «Nuova attività» o «Alloggio»', scelta.titolo === 'Cosa aggiungi?' && JSON.stringify(scelta.voci) === JSON.stringify(['Nuova attività', 'Alloggio']) && scelta.nome === 'Aggiungi alla giornata', JSON.stringify(scelta));
    await page.locator('#addSceltaBody .riga', { hasText: /^Alloggio/ }).click();
    await nelFoglio(page);
    const notte = await page.evaluate(() => ({ notti: alStato.notti.join(','), titolo: document.getElementById('alTitolo').textContent }));
    ok('9. «Alloggio» apre il foglio dell\'alloggio sulla notte del giorno guardato in Home', notte.notti === G[2] && notte.titolo === 'Nuovo alloggio', JSON.stringify(notte));
    await tocca();
    await page.locator('#addSceltaBody .riga', { hasText: /^Nuova attività/ }).click();
    await page.waitForSelector('#mActDetail.active', { timeout: 5000 });
    const att = await page.evaluate(() => ({ giorno: document.getElementById('adDay').value, alloggio: document.getElementById('mAlloggio').classList.contains('active') }));
    ok('9. «Nuova attività» apre l\'attività di quel giorno, come prima', att.giorno === '2' && !att.alloggio, JSON.stringify(att));
    /* la scheda del giorno vuoto dice «Aggiungi la prima tappa»: va dritta */
    await chiudiTutto(page); await page.waitForTimeout(200);
    await page.locator('#plan .stampa.bianca .lastra').click();
    await page.waitForTimeout(400);
    const dritta = await page.evaluate(() => ({ attivita: document.getElementById('mActDetail').classList.contains('active'), scelta: document.getElementById('mAddScelta').classList.contains('active') }));
    ok('9. la scheda «Aggiungi la prima tappa» va dritta all\'attività, senza chiedere', dritta.attivita && !dritta.scelta, JSON.stringify(dritta));
    await page.close();
    /* cinque lingue, 320 e 390 px: niente italiano, niente fuori, tasti da 44 */
    const male = [];
    for (const lingua of ['it', 'en', 'es', 'fr', 'pt']) for (const larghezza of [320, 390]) {
      const p = await apri(browser, { lingua, larghezza });
      await p.evaluate(() => { go('plan'); });
      await p.waitForTimeout(300);
      await p.locator('#plan .hh-add').click();
      await p.waitForSelector('#mAddScelta.active', { timeout: 5000 });
      await p.waitForTimeout(250);
      const m = await p.evaluate(() => {
        const sh = document.querySelector('#mAddScelta .sheet'), r = sh.getBoundingClientRect();
        const testi = [document.getElementById('addSceltaTitle').textContent, ...[...document.querySelectorAll('#addSceltaBody .riga')].map(x => x.innerText.replace(/\s+/g, ' ').trim())];
        const fuori = [...sh.querySelectorAll('button')].filter(b => b.offsetParent && b.getBoundingClientRect().right > r.right + 1).length;
        const bassi = [...document.querySelectorAll('#addSceltaBody .riga')].filter(b => b.getBoundingClientRect().height < 44).length;
        return { testi, fuori, bassi };
      });
      const italiano = lingua !== 'it' && m.testi.some(x => /Cosa aggiungi|Nuova attività|La scrivi tu|Dove dormi/.test(x));
      if (italiano || m.fuori || m.bassi) male.push(`${lingua} ${larghezza}: ${italiano ? 'italiano ' + m.testi.join(' | ') : ''}${m.fuori ? ' fuori ' + m.fuori : ''}${m.bassi ? ' bassi ' + m.bassi : ''}`);
      await p.close();
    }
    ok('9. la scelta in cinque lingue, a 320 e 390 px: tradotta, dentro lo schermo, tasti da 44', !male.length, male.join(' | ') || '10 schermate');
  });

  /* ── 10. il tipo dalla mail ──────────────────────────────────────────── */
  if (fare(10)) await prova('10', async () => {
    const page = await apri(browser);
    /* l'assistente finto: per la mail della «Casa do Rio» dice che e' una casa
       (il nome non lo dice: «Casa» da sola non basta); per le altre non risponde,
       e legge il lettore a regole */
    await page.route(PONTE, async route => {
      const q = route.request();
      if (q.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
      if (!/Casa do Rio/.test(q.postData() || '')) return route.fulfill({ status: 503, contentType: 'application/json', headers: CORS, body: JSON.stringify({ error: { message: 'giu' } }) });
      route.fulfill({ status: 200, contentType: 'application/json', headers: CORS,
        body: JSON.stringify({ content: [{ type: 'text', text: JSON.stringify({ struttura: 'Casa do Rio', tipo: 'casa', indirizzo: 'Rua do Rio 4', citta: 'Milano', checkin: G[5], checkout: G[7], codice: 'RIO4' }) }], stop_reason: 'end_turn' }) });
    });
    /* le regole, una per caso: il nome, l'assistente, le parole della mail */
    const CASI = [
      ['Alfama Charming Apartment', 'Booking.com · Conferma. Check-in: 15:00', '', 'casa', 'un appartamento dal nome'],
      ['Sunny room in Bairro Alto', 'Your host, Ana, is waiting for you. Entire home/apt · Self check-in with lockbox. Airbnb', '', 'casa', 'Airbnb dalle parole («your host», «entire home»)'],
      ['B&B Il Glicine', 'Grazie per la prenotazione. Colazione inclusa.', '', 'bb', 'un B&B dal nome'],
      ['Il Glicine', 'Grazie per aver prenotato il B&B Il Glicine. Check-in dalle 14:00.', '', 'bb', '«il B&B Il Glicine» nel testo'],
      ['Maison d’hôtes Les Lilas', 'Ta réservation est confirmée.', '', 'bb', 'una maison d\'hôtes, con gli accenti'],
      ['Lisbon Destination Hostel', 'Bed in 6-bed mixed dorm', '', 'ostello', 'un ostello dal nome'],
      ['Albergue Juvenil de Lisboa', 'Reserva confirmada.', '', 'ostello', 'un albergue (spagnolo)'],
      ['Parque de Campismo de Lisboa', 'Reserva da sua parcela', '', 'campeggio', 'un parque de campismo (portoghese)'],
      ['Sole', 'Prenotazione confermata', 'apartment', 'casa', 'l\'assistente dice «apartment»'],
      ['Hotel Avenida', 'Tariffa: B&B · colazione inclusa. Check-in 14:00', 'bb', 'hotel', 'un albergo con la colazione inclusa (tariffa B&B) resta un hotel, anche se l\'assistente sbaglia'],
      ['B&B HOTEL Lisboa', 'Your booking at B&B HOTEL Lisboa', '', 'hotel', 'B&B Hotels è una catena di alberghi'],
      ['Grand Palace', 'Room: Double, B&B rate, check-in 14:00', '', 'hotel', 'la tariffa B&B nel testo non fa un B&B'],
      ['Sakura', 'check-in 15:00', 'amici', 'hotel', 'senza indizi (e «amici» dall\'assistente non vale): Hotel']
    ];
    const casi = await page.evaluate(C => C.map(([nome, testo, ia, atteso, cosa]) => ({ cosa, atteso, dato: typeof tipoAlloggioDaTesto === 'function' ? tipoAlloggioDaTesto(nome, testo, ia) || 'hotel' : 'hotel' })), CASI);
    const sbagliati = casi.filter(x => x.dato !== x.atteso);
    ok(`10. il tipo dal nome, dall'assistente e dalle parole della mail: ${casi.length} casi in cinque lingue`, !sbagliati.length,
      sbagliati.map(x => `${x.cosa}: ${x.dato} invece di ${x.atteso}`).join(' | '));
    /* la mail di Airbnb, letta davvero (l'assistente non risponde): l'anteprima
       dice «Casa o appartamento», e salvando l'alloggio e' una casa */
    const leggi = async testo => {
      await chiudiTutto(page);
      await page.evaluate(x => { apriMailHotel(); document.getElementById('mhText').value = x; leggiMailAlloggio(); }, testo);
      await page.waitForFunction(() => mailAlloggio && document.getElementById('mhNome'), null, { timeout: 30000 });
      return page.evaluate(() => { const s = document.getElementById('mhTipo'); return s ? { tipo: mailAlloggio.tipo, scelta: s.value, voce: s.options[s.selectedIndex].textContent, voci: s.options.length } : { tipo: mailAlloggio.tipo, scelta: 'nessuna tendina' }; });
    };
    const airbnb = await leggi(`Airbnb\nLa tua prenotazione è confermata!\nSunny room near Brera\nIl tuo host, Marta, ti aspetta.\nIntero alloggio: appartamento · 1 camera da letto\nCheck-in: ${G[0]} dalle 15:00\nCheck-out: ${G[1]} entro le 11:00\nIndirizzo: Via Roma 5, Milano\nCodice di conferma: HMXK12\nTotale: 180,00 €`);
    ok('10. la mail di Airbnb: l\'anteprima mostra il tipo «Casa o appartamento», con la tendina «Tipo» per cambiarlo', airbnb.tipo === 'casa' && airbnb.scelta === 'casa' && airbnb.voce === 'Casa o appartamento' && airbnb.voci === 7, JSON.stringify(airbnb));
    await page.evaluate(() => salvaAlloggioDaMail());
    await page.waitForTimeout(400);
    let t = await viaggio(page);
    const casa = t.hotels.find(h => h.code === 'HMXK12');
    ok('10. salvata, l\'alloggio della mail di Airbnb è una casa', !!casa && casa.tipo === 'casa' && casa.checkIn === G[0], casa ? `${casa.tipo} ${casa.name} ${casa.checkIn}` : 'non salvato');
    /* la tendina corregge: un ostello letto come hotel diventa ostello */
    const albergo = await leggi(`Booking.com\nConferma della prenotazione\nHotel Centrale\nCheck-in: ${G[2]} dalle 14:00\nCheck-out: ${G[3]} entro le 10:00\nIndirizzo: Via Roma 9, Milano\nNumero di prenotazione: 4455667788`);
    if (await page.$('#mhTipo')) await page.selectOption('#mhTipo', 'ostello');
    await page.evaluate(() => salvaAlloggioDaMail());
    await page.waitForTimeout(400);
    t = await viaggio(page);
    const corretto = t.hotels.find(h => h.name === 'Hotel Centrale');
    ok('10. una mail d\'albergo resta un Hotel, e dalla tendina lo si cambia prima di salvare', albergo.tipo === 'hotel' && !!corretto && corretto.tipo === 'ostello', `${albergo.tipo} → ${corretto && corretto.tipo}`);
    /* l'assistente che risponde: il tipo che dice lui, se il nome non dice niente */
    const rio = await leggi(`Prenotazione confermata\nCasa do Rio\nCheck-in ${G[5]} · Check-out ${G[7]}\nRua do Rio 4\nCodice RIO4`);
    ok('10. quando legge l\'assistente, vale il tipo che dice lui («Casa do Rio» è una casa)', rio.tipo === 'casa' && rio.scelta === 'casa', JSON.stringify(rio));
    /* Scopri › Importa › Prenotazione: la mail di un ostello apre il foglio
       dell'alloggio col tipo Ostello già scelto */
    await chiudiTutto(page);
    const scopri = await page.evaluate(x => {
      document.getElementById('bookText').value = x;
      analyzeBooking();
      const p = prenTrovate[0];
      return { tipo: p && p.tipo, tipoAlloggio: p && p.tipoAlloggio };
    }, `Your booking is confirmed\nProperty: Lisbon Destination Hostel\nBed in 6-bed mixed dorm\nCheck-in: ${G[3]}\nCheck-out: ${G[5]}\nBooking reference: HST998`);
    await page.evaluate(() => confirmBookingImport());
    await nelFoglio(page);
    const foglio = await page.evaluate(() => ({ tipo: alStato.tipo, acceso: [...document.querySelectorAll('#alTipi button[aria-pressed="true"]')].map(b => b.textContent.trim()).join(','), nome: document.getElementById('alNome').value }));
    ok('10. Scopri › Importa › Prenotazione: la mail di un ostello apre il foglio dell\'alloggio con «Ostello» già scelto', scopri.tipo === 'hotel' && scopri.tipoAlloggio === 'ostello' && foglio.tipo === 'ostello' && foglio.acceso === 'Ostello' && foglio.nome === 'Lisbon Destination Hostel', JSON.stringify({ scopri, foglio }));
    /* e una mail che parla solo di un campeggio (senza «check-in») è un alloggio */
    const campo = await page.evaluate(() => detectBookingType('Camping Village Milano: la tua piazzola è prenotata dal 3 al 5 agosto. Codice CMP12'));
    ok('10. una mail di campeggio senza «check-in» è riconosciuta come alloggio', campo === 'hotel', campo);
    await page.close();
  });

  /* ── 11. l'indirizzo a mano, dove la via non si trova ─────────────────── */
  if (fare(11)) await prova('11', async () => {
    const page = await apri(browser);
    const scegli = async (lng, lat) => {
      if (!await page.isVisible('#alMappaWrap')) await page.click('#alMappaTasto');
      await page.waitForFunction(() => typeof alMappaObj !== 'undefined' && alMappaObj && vivo(alMappaObj), null, { timeout: 20000 });
      await page.evaluate(([x, y]) => alMappaObj.jumpTo({ center: [x, y], zoom: 17 }), [lng, lat]);
      await page.locator('#alMappaWrap button', { hasText: 'Usa questo punto' }).click();
      await page.waitForFunction(() => alStato && alStato.pos && !alStato.pos.cerca, null, { timeout: 12000 });
      await page.waitForTimeout(100);
    };
    const stato = () => page.evaluate(() => ({ box: !!document.getElementById('alViaManoBox') && !document.getElementById('alViaManoBox').hidden, valore: (document.getElementById('alViaMano') || {}).value, riga: document.getElementById('alPosto').textContent, nome: document.getElementById('alNomeNota').textContent, via: alStato && alStato.pos && alStato.pos.via }));
    await page.evaluate(n => apriAlloggio({ notte: n }), G[2]);
    await nelFoglio(page);
    const prima = await stato();
    await tipo(page, 'Casa o appartamento');
    /* in campagna (sopra i 45,60 gradi gli indirizzi finti non ci sono) */
    await scegli(9.2, 45.65);
    const senza = await stato();
    ok('11. il campo «Indirizzo a mano» non c\'è finché la via si trova, e compare quando dove hai scelto la via non c\'è, col foglio che lo dice', !prima.box && senza.box && senza.valore === '' && senza.via === '' && /Qui non trovo la via: puoi scriverla qui sotto\./.test(senza.riga), JSON.stringify({ prima: prima.box, senza }));
    await page.fill('#alViaMano', 'Strada Vicinale 3');
    const scrivendo = await stato();
    await page.locator('#alViaMano').blur();
    await page.waitForTimeout(100);
    const scritto = await stato();
    ok('11. quello che scrivi prende il posto della via: nel nome che si vedrà («Casa · Strada Vicinale 3») e nella posizione, che resta il punto scelto', /«Casa · Strada Vicinale 3»/.test(scrivendo.nome) && /Strada Vicinale 3/.test(scritto.riga) && /Scritto da te: la posizione resta il punto sulla mappa\./.test(scritto.riga) && !/Qui non trovo/.test(scritto.riga) && scritto.box, JSON.stringify(scritto));
    await salva(page);
    let t = await viaggio(page);
    let h = t.hotels.find(x => x.checkIn === G[2]);
    const ci = h && t.days[2].activities.find(a => a.hotelId === h.id && a.alloggio === 'in');
    const mostrato = h && await page.evaluate(id => { const x = T().hotels.find(y => y.id === id); return { nome: nomeAlloggio(x), ind: indirizzoAlloggio(x, T()) }; }, h.id);
    ok('11. salvato: la via scritta è la via dell\'alloggio (nel nome, nell\'indirizzo e nel check-in), la posizione il punto sulla mappa',
      !!h && h.via === 'Strada Vicinale 3' && h.viaMano === true && /^Strada Vicinale 3, /.test(h.address) && Math.abs(h.lat - 45.65) < 0.001 && Math.abs(h.lng - 9.2) < 0.001 && mostrato.nome === 'Casa · Strada Vicinale 3' && /^Strada Vicinale 3/.test(mostrato.ind) && ci && ci.name === 'Check-in · Casa · Strada Vicinale 3',
      h ? JSON.stringify({ via: h.via, mano: h.viaMano, ind: h.address, lat: h.lat, nome: mostrato.nome, ci: ci && ci.name }) : 'non salvato');
    /* riaperto: il campo c'è, con quello che avevi scritto; cambiandolo cambiano il nome e il check-in */
    await page.evaluate(id => apriAlloggio({ id }), h.id);
    await nelFoglio(page);
    const riaperto = await stato();
    await page.fill('#alViaMano', 'Strada Vicinale 5');
    await page.locator('#alViaMano').blur();
    await salva(page);
    t = await viaggio(page);
    h = t.hotels.find(x => x.id === h.id);
    const ci2 = t.days[2].activities.find(a => a.hotelId === h.id && a.alloggio === 'in');
    ok('11. riaprendo l\'alloggio la via scritta è nel campo, e cambiandola cambiano anche il nome e il check-in', riaperto.box && riaperto.valore === 'Strada Vicinale 3' && h.via === 'Strada Vicinale 5' && /^Strada Vicinale 5, /.test(h.address) && !/Vicinale 3/.test(h.address) && ci2 && ci2.name === 'Check-in · Casa · Strada Vicinale 5',
      JSON.stringify({ riaperto, via: h.via, ind: h.address, ci: ci2 && ci2.name }));
    /* un punto nuovo dove la via c'è: quello scritto a mano resta l'indirizzo
       (dicembre 2026, dal telefono: col punto spostato bisognava riscriverlo);
       togliendolo vale la via trovata */
    await page.evaluate(id => apriAlloggio({ id }), h.id);
    await nelFoglio(page);
    await scegli(9.1907, 45.4708);
    const citta = await stato();
    await salva(page);
    t = await viaggio(page);
    h = t.hotels.find(x => x.id === h.id);
    ok('11. scegliendo un punto nuovo, anche dove la via si trova, quello scritto a mano resta l\'indirizzo, col punto nuovo', citta.box && citta.valore === 'Strada Vicinale 5' && h.via === 'Strada Vicinale 5' && h.viaMano === true && /^Strada Vicinale 5/.test(h.address) && !/Via Dante/.test(h.address) && Math.abs(h.lat - 45.4708) < 0.001 && Math.abs(h.lng - 9.1907) < 0.001, JSON.stringify({ citta, via: h.via, mano: h.viaMano, ind: h.address, lat: h.lat }));
    await page.evaluate(id => apriAlloggio({ id }), h.id);
    await nelFoglio(page);
    await page.fill('#alViaMano', ''); await page.locator('#alViaMano').blur();
    await scegli(9.1909, 45.4710);
    const tolta = await stato();
    await salva(page);
    h = (await viaggio(page)).hotels.find(x => x.id === h.id);
    ok('11. tolto quello scritto a mano, un punto nuovo prende la via trovata e il campo se ne va', !tolta.box && tolta.valore === '' && /^Via Dante \d+$/.test(tolta.via) && h.via === tolta.via && !h.viaMano && !/Vicinale/.test(h.address), JSON.stringify({ tolta, via: h.via, mano: h.viaMano, ind: h.address }));
    await page.close();
    /* in inglese, a 320 px: tradotto, dentro lo schermo, axe senza violazioni gravi */
    const en = await apri(browser, { lingua: 'en', larghezza: 320 });
    await en.evaluate(n => apriAlloggio({ notte: n }), G[1]);
    await nelFoglio(en);
    await en.locator('#alTipi button').nth(1).click();
    if (!await en.isVisible('#alMappaWrap')) await en.click('#alMappaTasto');
    await en.waitForFunction(() => typeof alMappaObj !== 'undefined' && alMappaObj && vivo(alMappaObj), null, { timeout: 20000 });
    await en.evaluate(() => alMappaObj.jumpTo({ center: [9.21, 45.66], zoom: 17 }));
    await en.locator('#alMappaWrap .al-mappa-a button').first().click();
    try { await en.waitForFunction(() => alStato && alStato.pos && !alStato.pos.cerca && !document.getElementById('alViaManoBox').hidden, null, { timeout: 12000 }); }
    catch (e) { throw new Error('il campo non compare: ' + await en.evaluate(() => JSON.stringify({ pos: alStato && alStato.pos, riga: document.getElementById('alPosto').textContent, mappa: !document.getElementById('alMappaWrap').hidden }))); }
    await en.addScriptTag({ path: AXE });
    const m = await en.evaluate(async () => {
      const box = document.getElementById('alViaManoBox'), inp = document.getElementById('alViaMano'), q = inp.getBoundingClientRect();
      const res = await axe.run({ include: [document.querySelector('#mAlloggio')] }, { resultTypes: ['violations'] });
      return { etichetta: box.querySelector('label').textContent, segnaposto: inp.placeholder, riga: document.getElementById('alPosto').textContent, fuori: q.left < 0 || q.right > innerWidth, alto: q.height,
        gravi: res.violations.filter(x => x.impact === 'serious' || x.impact === 'critical').map(x => `${x.impact} ${x.id}: ${x.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')}`) };
    });
    ok('11. in inglese a 320 px il campo e la frase sono tradotti, il campo sta nello schermo e axe non trova violazioni gravi', m.etichetta === 'Address (type it in)' && m.segnaposto === 'Street and number, or how to get there' && /I can’t find the street here: you can write it below\./.test(m.riga) && !m.fuori && m.alto >= 44 && !m.gravi.length, JSON.stringify(m));
    await en.close();
  });

  /* ── 12. il tipo da un foglio di Excel (le celle incollate) ─────────── */
  if (fare(12)) await prova('12', async () => {
    const page = await apri(browser);
    const righe = [['Data', 'Ora', 'Attività', 'Luogo', 'Indirizzo', 'Città', 'Tipo', 'Costo'],
      [G[1], '15:00', 'Check-in', '', 'Via Roma 12', 'Milano', 'Casa', '300'],
      [G[3], '10:00', 'Check-out', '', 'Via Roma 12', 'Milano', 'Casa', ''],
      [G[3], '16:00', 'Check-in', 'B&B Il Glicine', 'Via Roma 30', 'Milano', 'Alloggio', ''],
      [G[4], '11:00', 'Check-out', 'B&B Il Glicine', 'Via Roma 30', 'Milano', 'Alloggio', ''],
      [G[4], '14:00', 'Check-in', 'Lisbon Destination Hostel', '', 'Milano', 'Ostello', ''],
      [G[5], '15:00', 'Notte', 'Hotel Sakura', '', 'Milano', 'Hotel', ''],
      [G[6], '12:00', 'Visita', 'Duomo', '', 'Milano', 'Attrazione', '']];
    await page.evaluate(() => openImport());
    await page.waitForTimeout(300);
    await page.fill('#impTripText', righe.map(r => r.join('\t')).join('\n'));
    await page.click('#impScegli button.btn-secondario');
    await page.waitForFunction(() => document.getElementById('impControlla').style.display !== 'none', null, { timeout: 10000 });
    const anteprima = await page.evaluate(() => [...document.querySelectorAll('#impControlla .imp-pv-n')].map(x => x.textContent.trim()));
    ok('12. nell\'anteprima l\'alloggio col solo indirizzo si chiama col tipo e la via, gli altri col loro nome',
      anteprima.includes('🏨 Casa · Via Roma 12') && anteprima.includes('🏨 B&B Il Glicine') && anteprima.includes('🏨 Lisbon Destination Hostel') && !anteprima.some(x => /Check-in|Check-out/.test(x)), anteprima.join(' | '));
    await page.evaluate(() => { imp.dest = 'aggiungi'; impDisegnaControllo(); });
    await page.click('#impControlla .imp-vai');
    await page.waitForFunction(() => document.getElementById('impFatto').style.display !== 'none', null, { timeout: 10000 });
    const t = await viaggio(page);
    const di = n => t.hotels.find(h => h.checkIn === n);
    const casa = di(G[1]), bb = di(G[3]), ost = di(G[4]), sak = di(G[5]);
    const mostra = await page.evaluate(() => T().hotels.map(h => [h.checkIn, nomeAlloggio(h)]));
    ok('12. il tipo viene dalla colonna «Tipo» (Casa, Ostello, Hotel) o, se dice solo «Alloggio», dal nome (B&B Il Glicine): non più sempre Hotel',
      t.hotels.length === 4 && casa && casa.tipo === 'casa' && bb && bb.tipo === 'bb' && ost && ost.tipo === 'ostello' && sak && sak.tipo === 'hotel',
      JSON.stringify(t.hotels.map(h => [h.name, h.tipo, h.checkIn, h.checkOut])));
    const ci = casa && t.days[1].activities.find(a => a.hotelId === casa.id && a.alloggio === 'in');
    const co = casa && t.days[3].activities.find(a => a.hotelId === casa.id && a.alloggio === 'out');
    const spesa = casa && t.expenses.find(e => e.hotelId === casa.id);
    ok('12. «Check-in» col solo indirizzo fa un alloggio senza nome, con la via: «Casa · Via Roma 12» nel check-in, nel check-out e nella spesa',
      !!casa && casa.name === '' && casa.via === 'Via Roma 12' && casa.checkOut === G[3] && ci && ci.name === 'Check-in · Casa · Via Roma 12' && co && co.name === 'Check-out · Casa · Via Roma 12' && spesa && spesa.desc === 'Casa · Via Roma 12'
        && mostra.some(([d, n]) => d === G[1] && n === 'Casa · Via Roma 12') && !t.hotels.some(h => /^Check-|^Notte$/i.test(h.name)),
      JSON.stringify({ casa: casa && { n: casa.name, via: casa.via, co: casa.checkOut }, ci: ci && ci.name, co: co && co.name, spesa: spesa && spesa.desc, mostra }));
    const duomo = t.days[6].activities.find(a => a.name === 'Visita');
    ok('12. le righe che non sono alloggi restano attività', !!duomo && !duomo.hotelId);
    await page.close();
  });

  ok('13. nessun errore in pagina', !errori.length, errori.slice(0, 3).join(' | '));
  await browser.close();
  const num = x => parseInt((x.match(/^\s*(?:OK|FALLITO)\s+(\d+)/) || [])[1] || '99', 10);
  r.sort((a, b) => num(a) - num(b)).forEach(x => console.log(x));
  const passati = r.filter(x => x.startsWith('  OK')).length;
  console.log(`\n${passati}/${r.length} passati`);
  process.exit(passati === r.length ? 0 : 1);
})().catch(e => { console.log('si è fermata:', e); process.exit(1); });
