/* GLI INDIRIZZI, DAL VIVO (dicembre 2026). L'app vera, coi servizi veri: si
 * apre in un browser e cerca gli indirizzi di qui sotto come farebbe una
 * persona, prima i suggerimenti mentre si scrive (Photon), poi la ricerca
 * finale (Nominatim con Photon accanto). Le prove di `npm test` rispondono al
 * posto dei servizi (test/osm-finto.js) e non possono sapere se quelli veri
 * hanno cambiato qualcosa: le lingue che accettano, i nomi dei campi, come si
 * chiede la zona. Questa si'.
 *
 * Esce in rete apposta, quindi non fa parte di `npm test`. Dall'ambiente di
 * lavoro Photon di solito non si raggiunge: si lancia da Actions › «Le fonti
 * del qui intorno», con «indirizzi».
 *
 *   node test/indirizzi-dal-vivo.js            tutti
 *   node test/indirizzi-dal-vivo.js bormio     solo quelli con «bormio»
 *
 * Le richieste le fa Node, non il browser (cosi' passano anche da un proxy),
 * col nome generico qui sotto e una al secondo, come chiedono i due servizi.
 * Il ponte dell'app resta fuori: si prova la strada diretta. */
const { apriBrowser } = require('./browser');
const { apriPagina, giornoA, iso } = require('./schermate');
const UA = 'address-lookup-check/1.0';
const attendi = ms => new Promise(r => setTimeout(r, ms));
let chieste = [], ultima = 0, coda = Promise.resolve();
function prendi(url) {
  const fai = async () => {
    const manca = 1300 - (Date.now() - ultima); if (manca > 0) await attendi(manca);
    ultima = Date.now();
    const u = new URL(url), chi = /photon/.test(u.hostname) ? 'Photon' : 'Nominatim', q = u.searchParams.get('q') || u.searchParams.get('street') || u.pathname;
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'User-Agent': UA } });
      chieste.push(`${chi} «${q}» ${r.status}`);
      return { status: r.status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: await r.text() };
    } catch (e) { chieste.push(`${chi} «${q}» non risponde (${String(e && e.message).slice(0, 60)})`); return null; }
  };
  return (coda = coda.then(fai, fai));
}
const G = [0, 1, 2].map(i => iso(giornoA(i)));
const viaggio = (nome, lat, lng, altro) => Object.assign({
  id: 1, name: nome, destination: nome, currency: 'EUR', status: 'open', start: G[0], end: G[2],
  participants: [{ id: 1, name: 'Zelda', isMe: true }], pois: [], tickets: [], weather: {}, createdAt: 1,
  hotels: [], expenses: [], suggested: [], destLoc: { lat, lng },
  days: G.map((d, i) => ({ id: 'd' + i, date: d, title: '', activities: [] }))
}, altro);
const BORMIO = viaggio('Bormio', 46.4677, 10.3775), TOKYO = viaggio('Tokyo', 35.68, 139.76, { destCountry: 'jp' });
/* [viaggio, cosa si scrive, cosa deve uscire]. La via dell'utente, Via
   Capitano Giuseppe Grandi a Bormio, il 22 dicembre 2026 su OpenStreetMap
   non c'era: se un giorno la aggiungono, va bene lo stesso. */
const PECCEDI = /Peccedi/, GRANDI = /Capitano.*Grandi/i;
const CASI = [
  [BORMIO, 'via peccedi 5 bormio', { via: PECCEDI }],
  [BORMIO, 'via don evarsto pecedi bormio', { via: PECCEDI }],
  [BORMIO, 'Via capitano grandi 5 bormio', { via: GRANDI, paese: 'Bormio' }],
  [BORMIO, 'Via Capitano Giuseppe Grandi 5, 23032 Bormio', { via: GRANDI, paese: 'Bormio' }],
  [TOKYO, 'Via capitano grandi 5 bormio', { via: GRANDI, paese: 'Bormio' }],
  [BORMIO, 'via roma 5', { via: /Via Roma/ }],
  [TOKYO, 'uniqlo ginza', { via: /uniqlo/i }]
];
(async () => {
  const solo = String(process.argv[2] || '').toLowerCase(), b = await apriBrowser(), errori = [];
  let male = 0, dove = null, page = null;
  for (const [v, q, atteso] of CASI.filter(c => c[1].toLowerCase().includes(solo))) {
    if (dove !== v) {
      if (page) await page.close();
      dove = v;
      page = await apriPagina(b, { viaggi: [v], errori, prima: async p => {
        await p.route(/^https:\/\/(photon\.komoot\.io|nominatim\.openstreetmap\.org)\//, async r => { const x = await prendi(r.request().url()); return x ? r.fulfill(x) : r.abort(); });
        await p.route('**/functions/v1/geo', r => r.abort());
      } });
    }
    console.log(`\n■ «${q}», viaggio a ${v.name}`);
    for (const quando of ['mentre si scrive', 'ricerca finale']) {
      await coda; chieste = [];
      const x = await page.evaluate(async ([q, finale]) => {
        const t = T(), r = finale ? await cercaIndirizzo(q, { t, alberghi: true }) : await suggerisci(q, { t, zona: zonaRicerca(t), alberghi: true });
        return { righe: r.righe.map(y => ({ titolo: titoloRisultato(y), sotto: sottoRisultato(y), liv: y._liv })), paese: r.paese ? titoloRisultato(r.paese) : '', guasto: !!r.guasto };
      }, [q, quando === 'ricerca finale']).catch(e => ({ righe: [], paese: '', guasto: String(e && e.message).split('\n')[0] }));
      const primo = x.righe[0], bene = primo ? atteso.via.test(primo.titolo) : !!atteso.paese && x.paese === atteso.paese;
      if (!bene) male++;
      console.log(` ${bene ? '  OK   ' : 'FALLITO'} ${quando}: ` + (primo ? x.righe.slice(0, 4).map(y => `${y.titolo} (${y.sotto}) ${y.liv}`).join(' · ') : x.paese ? `la via non c'è, il paese sì: ${x.paese}` : 'niente' + (x.guasto ? `, guasto ${x.guasto}` : '')));
      console.log('         ' + chieste.join(' → '));
    }
  }
  await b.close();
  if (errori.length) console.log('\nerrori in pagina: ' + errori.slice(0, 5).join(' | '));
  console.log(male ? `\n${male} non vanno` : '\ntutto come deve');
  process.exit(male || errori.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
