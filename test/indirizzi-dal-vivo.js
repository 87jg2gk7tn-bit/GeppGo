/* GLI INDIRIZZI, DAL VIVO (dicembre 2026). Chiede ai servizi veri quello che
 * chiede l'app quando si cerca un indirizzo: a Photon (i suggerimenti mentre
 * si scrive) e a Nominatim (la ricerca finale). Serve a sapere come
 * rispondono davvero - le lingue che accettano, il civico che manca, un nome
 * di via a meta', un errore di battitura, una via che non hanno - invece di
 * crederlo.
 *
 * Esce in rete apposta e non fa parte di `npm test`. Dall'ambiente di lavoro
 * Photon non si raggiunge: si lancia da Actions › «Le fonti del qui
 * intorno», con «indirizzi».  `node test/indirizzi-dal-vivo.js` */
const UA = 'address-lookup-check/1.0';
const aspetta = ms => new Promise(r => setTimeout(r, ms));
async function prendi(url) {
  const t0 = Date.now(), stop = new AbortController(), taglia = setTimeout(() => stop.abort(), 20000);
  try {
    const r = await fetch(url, { signal: stop.signal, headers: { 'User-Agent': UA } });
    const testo = await r.text();
    let d = null; try { d = JSON.parse(testo); } catch (e) {}
    return { stato: r.status, ms: Date.now() - t0, cors: r.headers.get('access-control-allow-origin'), d, testo: testo.slice(0, 200) };
  } catch (e) { return { stato: 0, ms: Date.now() - t0, d: null, testo: String(e && e.message).slice(0, 120) }; }
  finally { clearTimeout(taglia); }
}
const riga = p => [p.type, p.osm_key + '=' + p.osm_value, p.name, p.street, p.housenumber, p.postcode, p.locality, p.district, p.city, p.county, p.state, p.country].map(x => x || '·').join(' | ');
async function photon(par, quanti = 5) {
  const r = await prendi('https://photon.komoot.io/api/?' + par);
  console.log(`\nPHOTON ?${decodeURIComponent(par)}\n   HTTP ${r.stato} in ${r.ms} ms, cors ${r.cors}${r.d && r.d.features ? ', ' + r.d.features.length + ' risultati' : ' — ' + r.testo}`);
  ((r.d && r.d.features) || []).slice(0, quanti).forEach(f => console.log('   ' + riga(f.properties) + '  @' + f.geometry.coordinates.map(x => (+x).toFixed(4)).join(',')));
  await aspetta(400);
}
async function nominatim(q) {
  const r = await prendi('https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&accept-language=it&' + q);
  console.log(`\nNOMINATIM ?${decodeURIComponent(q)}\n   HTTP ${r.stato} in ${r.ms} ms, ${Array.isArray(r.d) ? r.d.length + ' risultati' : r.testo}`);
  (Array.isArray(r.d) ? r.d : []).slice(0, 4).forEach(x => console.log(`   ${x.class}=${x.type} | ${x.addresstype} | ${x.display_name}`));
  await aspetta(1200);
}
const e = encodeURIComponent;
(async () => {
  const st = await prendi('https://photon.komoot.io/status');
  console.log('PHOTON /status', st.stato, JSON.stringify(st.d) || st.testo);
  const B = e('Via capitano grandi 5 bormio'), TOKYO = '&lat=35.7&lon=139.7', ALTA = '&lat=46.45&lon=10.35';
  for (const l of ['&lang=it', '&lang=default', '&lang=en', '&lang=fr', '&lang=es', '']) await photon('q=' + e('via roma bormio') + '&limit=3' + l, 3);
  await photon('q=' + B + '&limit=10&lang=default', 10);
  await photon('q=' + B + '&limit=10&lang=default' + TOKYO + '&zoom=10', 10);
  await photon('q=' + B + '&limit=10&lang=default' + ALTA + '&zoom=10&location_bias_scale=0.2', 10);
  for (const q of ['Via Capitano Giuseppe Grandi 5, 23032 Bormio', 'via capitano grandi bormio', 'via peccedi 5 bormio', 'via don evarsto pecedi bormio', 'via peccedi 9999 bormio', 'via monte ortigarra 5 bormio', 'via cap', 'hotel gracery shinjuku', 'torre eiffel', 'fushimi inari', 'uniqlo ginza'])
    await photon('q=' + e(q) + '&limit=6&lang=default', 6);
  for (const q of ['hotel gracery shinjuku', 'uniqlo ginza', 'fushimi inari']) await photon('q=' + e(q) + '&limit=6&lang=en' + TOKYO + '&zoom=10', 6);
  for (const q of ['bormio', 'castrozza', 'baviera', 'york', 'grandi']) await photon('q=' + e(q) + '&limit=5&lang=default&layer=city&layer=district', 5);
  for (const q of ['Via capitano grandi 5 bormio', 'Via Capitano Giuseppe Grandi 5, 23032 Bormio', 'via peccedi 5 bormio', 'via don evarsto pecedi bormio', 'via peccedi 9999 bormio']) await nominatim('q=' + e(q));
  await nominatim('q=bormio&featureType=settlement');
})();
