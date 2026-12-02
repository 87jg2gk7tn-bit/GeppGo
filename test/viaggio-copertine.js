/* Il viaggio delle anteprime delle copertine (test/fai-le-copertine.js),
   dentro l'app: Giappone, dal 7 al 21 agosto 2026, sei compagni, sei
   citta' nei punti dell'anteprima, il volo da Milano, una foto per citta'
   (quelle di anteprime/foto/). Con questo le copertine dell'app si mettono
   accanto alle anteprime (prova-copertine-libro).

   - GIAPPONE: il viaggio;
   - CITTA: le citta' coi giorni, il punto e la foto;
   - seminaGiappone(page): le sei foto nel diario del viaggio, una per
     citta', il primo giorno della citta'; dice la chiave del libro di ognuna;
   - libroGiappone(page, {stile, formato, chiavi, ...}): il libro fatto
     dall'app, con la copertina nello stile chiesto, le foto sulle citta' e la
     frase dell'anteprima;
   - svgCopertina(page): il disegno della copertina com'e' a schermo. */
const fs = require('fs');
const path = require('path');
const { RADICE } = require('./browser');

const FRASE = 'quindici giorni di sole velato';
const CITTA = [
  { nome: 'Tokyo', lng: 139.69, lat: 35.69, da: 7, a: 10, foto: 'libro-tokyo.jpg', posti: ['Incrocio di Shibuya', 'Tokyo Tower'] },
  { nome: 'Fujiyoshida', lng: 138.81, lat: 35.49, da: 11, a: 11, foto: 'libro-fuji.jpg', posti: ['Pagoda Chūreitō e monte Fuji'] },
  { nome: 'Hakone', lng: 139.03, lat: 35.23, da: 12, a: 12, foto: 'libro-hakone.jpg', posti: ['Santuario di Hakone sul lago Ashi'] },
  { nome: 'Kyoto', lng: 135.77, lat: 35.01, da: 13, a: 19, foto: 'libro-inari.jpg', posti: ['Fushimi Inari-taisha', 'Kiyomizu-dera', 'Arashiyama'] },
  { nome: 'Nara', lng: 135.80, lat: 34.68, da: 20, a: 20, foto: 'libro-nara.jpg', posti: ['Tōdai-ji'] },
  { nome: 'Osaka', lng: 135.50, lat: 34.69, da: 21, a: 21, foto: 'dotonbori.jpg', posti: ['Castello di Osaka', 'Dōtonbori'] }
];
const giorno = n => '2026-08-' + String(n).padStart(2, '0');
let idAtt = 500;
const giorni = [];
for (let n = 7; n <= 21; n++) {
  const c = CITTA.find(x => n >= x.da && n <= x.a);
  const acts = c.posti.map((nome, i) => ({ id: ++idAtt, name: nome, time: String(9 + 3 * i).padStart(2, '0') + ':00', timeEnd: '', lat: c.lat, lng: c.lng, who: [1, 2], completed: true, type: 'outdoor', booking: { needed: false, done: false }, notes: '' }));
  if (n === 7) acts.unshift({ id: ++idAtt, name: 'Volo · Milano → Tokyo', time: '06:00', timeEnd: '', type: 'flight', flyFrom: 'Milano', flyTo: 'Tokyo', lat: 45.63, lng: 8.72, who: [1, 2], completed: true, booking: { needed: false, done: false }, notes: '' });
  giorni.push({ id: 'g' + n, date: giorno(n), city: c.nome, title: '', activities: acts });
}
const GIAPPONE = {
  id: 1, name: 'Giappone', destination: 'Giappone', currency: 'JPY', status: 'closed', start: giorno(7), end: giorno(21),
  participants: ['Mera', 'Fede', 'Cezza', 'Fra', 'Marti', 'Luca'].map((name, i) => ({ id: i + 1, name, isMe: !i })),
  guests: [], pois: [], hotels: [], tickets: [], expenses: [], weather: {}, createdAt: 1, days: giorni
};

/* le sei foto nel diario del viaggio (geppgo_ph), JPEG veri dell'anteprima */
async function seminaGiappone(page) {
  const foto = CITTA.map(c => ({ citta: c.nome, data: 'data:image/jpeg;base64,' + fs.readFileSync(path.join(RADICE, 'anteprime', 'foto', c.foto)).toString('base64'), date: giorno(c.da) }));
  return page.evaluate(async foto => {
    const db = await idbP(), out = {};
    for (let i = 0; i < foto.length; i++) {
      const f = foto[i], rec = { id: 'giappone_' + i, tripId: 1, date: f.date, data: f.data, ts: Date.now() + i * 1000, chi: null };
      await new Promise(ok => { const q = db.transaction('ph', 'readwrite').objectStore('ph').put(rec); q.onsuccess = ok; q.onerror = ok; });
      out[f.citta] = 'l:' + rec.id;
    }
    return out;
  }, foto);
}

/* il libro con la copertina nello stile chiesto (e il resto come lo fa
   l'app): le foto sulle citta' e la frase dell'anteprima */
async function libroGiappone(page, { stile = 'mappa', formato = 'quadrato', chiavi = {}, premium = true, frase = FRASE, extra = {} } = {}) {
  return page.evaluate(async ([stile, formato, chiavi, premium, frase, extra]) => {
    app.premium = premium;
    const t = app.trips.find(x => x.id === 1);
    const l = await libroPrepara(t, { rifai: true });
    l.formato = formato;
    const p = l.pagine.find(x => x.tipo === 'copertina');
    p.stile = stile;
    p.tondi = Object.entries(chiavi);
    if (stile === 'foto') p.foto = [chiavi.Tokyo]; else if (stile === 'mappa') p.foto = Object.values(chiavi); else p.foto = [];
    p.testi = Object.assign({}, p.testi || {}, frase != null ? { frase } : {});
    Object.assign(p, extra);
    libroCambiato(t, l);
    await caricaCaratteriLibro();
    await caricaSagome().catch(() => {});
    await caricaSagomeManifesto().catch(() => {});
    return p.id;
  }, [stile, formato, chiavi, premium, frase, extra]);
}

/* il disegno della copertina a schermo (l'SVG di libroHtml), con le foto */
async function svgCopertina(page, { formato = null } = {}) {
  return page.evaluate(async formato => {
    const t = app.trips.find(x => x.id === 1), l = libroDi(t);
    if (formato) l.formato = formato;
    const ctx = await libroContesto(t, l), p = l.pagine.find(x => x.tipo === 'copertina');
    return libroHtml(p, ctx, 'copertina');
  }, formato);
}

module.exports = { GIAPPONE, CITTA, FRASE, seminaGiappone, libroGiappone, svgCopertina };
