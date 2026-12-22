/* OPENSTREETMAP FINTO: Photon e Nominatim simulati, per le prove della
 * ricerca degli indirizzi.
 *
 * PERCHE'. Una prova non parla coi servizi veri (il recinto in browser.js), e
 * la ricerca dipende da come rispondono: Photon regge i nomi a meta' e gli
 * errori, risponde quasi sempre qualcosa, anche se non c'entra, e parla solo
 * default, de, en, fr (con un'altra lingua: errore 400). Nominatim vuole le
 * parole intere e giuste, trova la via quando il civico manca, e non va
 * interrogato mentre si scrive. Com'e' andata coi servizi veri lo dice
 * test/indirizzi-dal-vivo.js, che gira su GitHub quando lo si chiede; da li'
 * vengono i posti qui sotto (nomi e posizioni di OpenStreetMap, © i suoi
 * contributori, ODbL) e quello che manca: a Bormio Via Capitano Giuseppe
 * Grandi non c'e'.
 *
 *   const osm = await osmFinto(page);
 *   osm.chieste          -> [{ chi:'photon'|'nominatim'|'inverso'|'overpass', q, url, quando }]
 *   osm.quante('photon') -> quante domande
 *   osm.giu = { photon:true, nominatim:true }   // non rispondono
 *   osm.lento = 800                             // millisecondi prima di ogni risposta
 *
 * Le domande a Nominatim arrivano dal ponte (la funzione geo) o dal telefono:
 * qui contano uguale. */

/* tipo, nome, via, civico, citta', provincia, regione, paese, codice, lat, lng, chiave e valore di OpenStreetMap, quartiere, CAP */
const P = (type, name, street, housenumber, city, county, state, country, countrycode, lat, lng, osm_key, osm_value, extra) =>
  Object.assign({ type, name, street, housenumber, city, county, state, country, countrycode, lat, lng, osm_key, osm_value }, extra || {});
const BORMIO = ['Bormio', 'Sondrio', 'Lombardia', 'Italia', 'IT'], MILANO = ['Milano', 'Milano', 'Lombardia', 'Italia', 'IT'];
const POSTI = [
  P('city', 'Bormio', '', '', '', 'Sondrio', 'Lombardia', 'Italia', 'IT', 46.4677, 10.3775, 'place', 'town', { postcode: '23032' }),
  P('street', 'Via Don Evaristo Peccedi', '', '', ...BORMIO, 46.4658, 10.3727, 'highway', 'secondary', { district: 'Feleit', postcode: '23032' }),
  P('street', 'Via Roma', '', '', ...BORMIO, 46.4669, 10.3719, 'highway', 'residential', { district: 'Combo', postcode: '23032' }),
  P('house', '', 'Via Roma', '12', ...BORMIO, 46.4671, 10.3722, 'place', 'house', { district: 'Combo', postcode: '23032' }),
  P('house', 'Hotel Stella Alpina', 'Via Monte Ortigara', '8', ...BORMIO, 46.4702, 10.3701, 'tourism', 'hotel', { postcode: '23032' }),
  P('city', 'Valdidentro', '', '', '', 'Sondrio', 'Lombardia', 'Italia', 'IT', 46.4890, 10.2960, 'place', 'village', {}),
  P('city', 'Milano', '', '', '', 'Milano', 'Lombardia', 'Italia', 'IT', 45.4642, 9.1896, 'place', 'city', {}),
  P('street', 'Via Roma', '', '', 'Corsico', 'Milano', 'Lombardia', 'Italia', 'IT', 45.4312, 9.1101, 'highway', 'residential', {}),
  P('house', '', 'Via Roma', '5', 'Corsico', 'Milano', 'Lombardia', 'Italia', 'IT', 45.4314, 9.1110, 'place', 'house', {}),
  P('house', 'Duomo di Milano', 'Piazza del Duomo', '', ...MILANO, 45.4641, 9.1919, 'building', 'cathedral', {}),
  /* quelli che non c'entrano, e che Photon propone lo stesso */
  P('street', 'Via Achille Grandi', '', '', 'Serramanna', 'Medio Campidano', 'Sardegna', 'Italia', 'IT', 39.4230, 8.9220, 'highway', 'residential', {}),
  P('house', 'Bloco Via Costeira', 'Avenida Capitão Mor-Gouveia', '2488', 'Natal', '', 'Rio Grande do Norte', 'Brasil', 'BR', -5.8237, -35.2278, 'building', 'residential', {}),
  P('house', '', 'Località Rio Grande', '5', 'Bedonia', 'Parma', 'Emilia-Romagna', 'Italia', 'IT', 44.4975, 9.6313, 'place', 'house', {}),
  P('city', 'Grandin', '', '', '', 'Sargent County', 'North Dakota', 'United States', 'US', 47.2361, -97.0023, 'place', 'village', {}),
  /* Tokyo, coi nomi in inglese (lang=en) */
  P('city', 'Tokyo', '', '', '', '', 'Tokyo', 'Japan', 'JP', 35.6768, 139.7638, 'place', 'city', {}),
  P('house', 'Uniqlo Ginza', 'Ginza 6-chome', '9-5', 'Chuo', '', 'Tokyo', 'Japan', 'JP', 35.6695, 139.7638, 'shop', 'clothes', { district: 'Ginza' }),
  P('house', 'Itoya Honten', 'Chuo-dori', '', 'Chuo', '', 'Tokyo', 'Japan', 'JP', 35.6733, 139.7672, 'shop', 'stationery', { district: 'Ginza' }),
  P('house', 'Tokyo DisneySea', '', '', 'Urayasu', '', 'Chiba Prefecture', 'Japan', 'JP', 35.6267, 139.8850, 'tourism', 'theme_park', {}),
  P('city', 'Paris', '', '', '', '', 'Île-de-France', 'France', 'FR', 48.8566, 2.3522, 'place', 'city', {}),
  P('house', '', 'Rue de Rivoli', '99', 'Paris', '', 'Île-de-France', 'France', 'FR', 48.8622, 2.3363, 'place', 'house', {}),
  P('street', 'Rue de Rivoli', '', '', 'Paris', '', 'Île-de-France', 'France', 'FR', 48.8590, 2.3470, 'highway', 'primary', {})
];

const parole = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean);
const delPosto = f => parole([f.name, f.street, f.housenumber, f.postcode, f.city, f.district, f.county, f.state, f.country].join(' '));
/* la distanza fra due parole, in lettere da cambiare */
function lettere(a, b) {
  let r = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const n = [i];
    for (let j = 1; j <= b.length; j++) n[j] = Math.min(r[j] + 1, n[j - 1] + 1, r[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    r = n;
  }
  return r[b.length];
}
const somiglia = (w, h) => h === w || (w.length >= 3 && h.startsWith(w)) || (w.length >= 4 && lettere(w, h) <= (w.length >= 8 ? 2 : 1));
const metri = (a, b, c, d) => { const k = Math.PI / 180, x = (d - b) * k * Math.cos((a + c) / 2 * k), y = (c - a) * k; return 6371000 * Math.sqrt(x * x + y * y); };

/* Photon: chi ha almeno meta' delle parole, anche storpiate, dal piu' simile;
   a pari merito il piu' vicino al punto dato. */
function photon(u) {
  const p = u.searchParams, lingua = p.get('lang');
  if (lingua != null && !['default', 'de', 'en', 'fr'].includes(lingua)) return { stato: 400, corpo: { message: "Language '" + lingua + "' is not supported. Supported languages are: default, de, en, fr" } };
  const w = parole(p.get('q')); if (!w.length) return { stato: 400, corpo: { message: "missing search term 'q'" } };
  const strati = p.getAll('layer'), lat = parseFloat(p.get('lat')), lng = parseFloat(p.get('lon'));
  const v = POSTI.filter(f => !strati.length || strati.includes(f.type)).map(f => {
    const h = delPosto(f), n = w.filter(x => h.some(y => somiglia(x, y))).length, giuste = w.filter(x => h.includes(x)).length;
    return { f, n, giuste, m: isFinite(lat) ? metri(lat, lng, f.lat, f.lng) : 0 };
  }).filter(x => x.n * 2 >= w.length).sort((a, b) => b.n - a.n || b.giuste - a.giuste || a.m - b.m);
  return { stato: 200, corpo: { type: 'FeatureCollection', features: v.slice(0, +(p.get('limit') || 15)).map(({ f }) => {
    const pr = {}; Object.keys(f).forEach(k => { if (k !== 'lat' && k !== 'lng' && f[k]) pr[k] = f[k]; });
    pr.osm_type = 'N'; pr.osm_id = 1000 + POSTI.indexOf(f);
    return { type: 'Feature', properties: pr, geometry: { type: 'Point', coordinates: [f.lng, f.lat] } };
  }) } };
}
/* Nominatim: tutte le parole, scritte giuste; il civico che non c'e' da' la
   via. */
function nominatimRiga(f) {
  const citta = f.type === 'city' ? f.name : f.city, a = { country: f.country, country_code: f.countrycode.toLowerCase(), state: f.state };
  if (f.county) a.county = f.county;
  if (citta) a[f.osm_value === 'town' || citta === 'Bormio' ? 'town' : 'city'] = citta;
  if (f.district) a.suburb = f.district;
  if (f.postcode) a.postcode = f.postcode;
  if (f.type === 'street') a.road = f.name; else if (f.street) a.road = f.street;
  if (f.housenumber) a.house_number = f.housenumber;
  if (f.osm_key === 'tourism') a.tourism = f.name;
  const parti = [f.type === 'city' ? '' : f.name && f.type !== 'street' ? f.name : '', f.housenumber, f.type === 'street' ? f.name : f.street, f.district, citta, f.county, f.state, f.postcode, f.country];
  return { place_id: 5000 + POSTI.indexOf(f), display_name: parti.filter((x, i, l) => x && l.indexOf(x) === i).join(', '), lat: String(f.lat), lon: String(f.lng), class: f.osm_key, type: f.osm_value, importance: f.type === 'city' ? .5 : .1, address: a };
}
function nominatim(u) {
  const p = u.searchParams, testo = p.get('q') || [p.get('street'), p.get('postalcode'), p.get('city'), p.get('country')].filter(Boolean).join(' ');
  const w = parole(testo); if (!w.length) return [];
  const num = w.filter(x => /^\d{1,4}[a-z]?$/.test(x)), senza = w.filter(x => !num.includes(x));
  let v = POSTI.filter(f => { const h = delPosto(f); return senza.length && senza.every(x => h.includes(x)); });
  if (p.get('featureType')) v = v.filter(f => f.type === 'city');
  if (num.length) { const casa = v.filter(f => num.every(x => delPosto(f).includes(x))); v = casa.length ? casa : v.filter(f => f.type === 'street'); }
  return v.slice(0, +(p.get('limit') || 10)).map(nominatimRiga);
}
/* All'indietro: la citta' piu' vicina, e la via se ce n'e' una entro 60 metri. */
function inverso(u) {
  const lat = parseFloat(u.searchParams.get('lat')), lng = parseFloat(u.searchParams.get('lon'));
  const v = POSTI.map(f => ({ f, m: metri(lat, lng, f.lat, f.lng) })).sort((a, b) => a.m - b.m);
  const via = v.find(x => x.m <= 60 && x.f.type !== 'city'), citta = v.find(x => x.f.type === 'city' && x.m < 40000);
  if (!via && !citta) return { error: 'Unable to geocode' };
  const r = nominatimRiga((via || citta).f);
  return { display_name: r.display_name, lat: String(lat), lon: String(lng), address: r.address };
}

async function osmFinto(page) {
  const o = { chieste: [], giu: {}, lento: 0, quante: chi => o.chieste.filter(x => x.chi === chi).length, azzera: () => { o.chieste.length = 0; } };
  const CORS = { 'access-control-allow-origin': '*' };
  const json = (route, corpo, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: CORS, body: JSON.stringify(corpo) }).catch(() => {});
  const pausa = () => o.lento ? new Promise(r => setTimeout(r, o.lento)) : null;
  const chiede = (indirizzo) => {
    const u = new URL(indirizzo), diPhoton = /photon/.test(u.hostname), chi = diPhoton ? 'photon' : /\/reverse/.test(u.pathname) ? 'inverso' : 'nominatim';
    o.chieste.push({ chi, q: u.searchParams.get('q') || u.searchParams.get('street') || '', url: indirizzo, quando: Date.now() });
    if (o.giu[chi === 'inverso' ? 'nominatim' : chi]) return null;
    if (diPhoton) return photon(u);
    return { stato: 200, corpo: chi === 'inverso' ? inverso(u) : nominatim(u) };
  };
  await page.route(/^https:\/\/(photon\.komoot\.io|nominatim\.openstreetmap\.org)\//, async route => {
    const r = chiede(route.request().url()); await pausa();
    if (!r) return route.abort().catch(() => {});
    return json(route, r.corpo, r.stato);
  });
  /* il ponte: la stessa domanda, chiesta dal server */
  await page.route('**/functions/v1/geo', async route => {
    let url = ''; try { url = JSON.parse(route.request().postData() || '{}').url || ''; } catch (e) {}
    const r = url ? chiede(url) : null; await pausa();
    if (!r) return route.abort().catch(() => {});
    return r.stato === 200 ? json(route, { dati: r.corpo, da: 'rete' }) : json(route, { errore: 'la mappa ha risposto ' + r.stato }, 502);
  });
  /* Overpass: gli indirizzi attorno a un punto. Qui non ne ha. */
  await page.route('**/functions/v1/vicini', async route => {
    o.chieste.push({ chi: 'overpass', q: '', url: '', quando: Date.now() });
    return json(route, { elements: [], osm3s: { timestamp_osm_base: '2026-12-01T00:00:00Z' } });
  });
  return o;
}
module.exports = { osmFinto, POSTI };
