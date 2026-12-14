/* Il viaggio delle anteprime delle pagine dentro il libro
   (test/fai-gli-interni.js), dentro l'app: il Giappone delle copertine
   (viaggio-copertine.js) col giorno 14 com'e' nell'anteprima - da Kyoto a
   Nara, col treno delle 9:12 e cinque tappe con le loro note - e le foto
   delle due doppie pagine (anteprime/foto/). Con questo le pagine dell'app
   si mettono accanto a quelle dell'anteprima (prova-interni-libro).

   - GIAPPONE_INTERNI: il viaggio;
   - seminaInterni(page): le foto nel diario del viaggio, con l'ora dello
     scatto (sono «del rullino»: l'ora e' quella vera); dice la chiave del
     libro di ognuna;
   - libroInterni(page, {stile, formato, chiavi, premium}): il libro con la
     copertina nello stile chiesto e le pagine delle doppie pagine
     dell'anteprima: l'apertura del giorno 14, la sua pagina, e le due
     pagine di foto;
   - svgPagina(page, i): il disegno della pagina i com'e' a schermo. */
const fs = require('fs');
const path = require('path');
const { RADICE } = require('./browser');
const { GIAPPONE, CITTA } = require('./viaggio-copertine');

const NARA = '2026-08-20';
const TAPPE = [
  { ora: '07:00', nome: 'Fushimi Inari', nota: 'all\'alba, senza nessuno', lat: 34.9671, lng: 135.7727 },
  { ora: '09:12', fine: '09:57', nome: 'Treno per Nara', nota: 'JR Nara Line, binario 8', lat: 34.9858, lng: 135.7588 },
  { ora: '10:05', nome: 'Parco di Nara', nota: 'i cervi si inchinano', lat: 34.6851, lng: 135.8430 },
  { ora: '11:30', nome: 'Tōdai-ji', nota: 'il Buddha grande', lat: 34.6890, lng: 135.8398 },
  { ora: '15:00', nome: 'Kasuga-taisha', nota: 'tremila lanterne', lat: 34.6813, lng: 135.8484 }
];
const GIAPPONE_INTERNI = JSON.parse(JSON.stringify(GIAPPONE));
{
  const d = GIAPPONE_INTERNI.days.find(x => x.date === NARA);
  d.activities = TAPPE.map((x, i) => ({ id: 900 + i, name: x.nome, time: x.ora, timeEnd: x.fine || '', type: 'any', notes: x.nota, lat: x.lat, lng: x.lng, who: [1, 2], completed: true, booking: { needed: false, done: false } }));
}
/* le foto delle doppie pagine: quale, che giorno, a che ora */
const FOTO = [
  { k: 'inari', file: 'libro-inari.jpg', data: NARA, ora: '07:10' },
  { k: 'nara', file: 'libro-nara.jpg', data: NARA, ora: '10:20' },
  { k: 'kiyomizu', file: 'libro-kiyomizu.jpg', data: '2026-08-16', ora: '08:10' },
  { k: 'bambu', file: 'libro-bambu.jpg', data: '2026-08-17', ora: '07:20' },
  { k: 'osaka', file: 'dotonbori.jpg', data: '2026-08-21', ora: '21:40' }
];
async function seminaInterni(page) {
  const foto = FOTO.map(f => Object.assign({}, f, { url: 'data:image/jpeg;base64,' + fs.readFileSync(path.join(RADICE, 'anteprime', 'foto', f.file)).toString('base64') }));
  return page.evaluate(async foto => {
    const db = await idbP(), out = {};
    for (let i = 0; i < foto.length; i++) {
      const f = foto[i], rec = { id: 'interni_' + f.k, tripId: 1, date: f.data, data: f.url, ts: new Date(f.data + 'T' + f.ora + ':00').getTime(), chi: null, originale: true, soloQui: true };
      await new Promise(ok => { const q = db.transaction('ph', 'readwrite').objectStore('ph').put(rec); q.onsuccess = ok; q.onerror = ok; });
      out[f.k] = 'l:' + rec.id;
    }
    return out;
  }, foto);
}
/* Le pagine delle doppie pagine dell'anteprima, nello stile chiesto: le
   foto di ogni pagina come nell'anteprima, le didascalie dove l'anteprima
   scriveva il nome del posto (sulle stampe di «La tua foto» no:
   senzaNomi), e le scritte che l'anteprima aveva scritto a mano (la frase
   del giorno, gli adesivi, il foglietto). */
const PAGINE = {
  mappa: { apertura: ['nara'], giorno: ['inari'], modello: 'una', foto1: ['kiyomizu'], foto2: ['bambu', 'inari', 'nara', 'osaka'], testiGiorno: { frase: 'il giorno dei cervi' } },
  biglietto: { apertura: [], giorno: ['inari', 'nara'], modello: 'due', foto1: ['kiyomizu', 'bambu'], foto2: ['inari', 'nara', 'osaka'], testiGiorno: { frase: 'il giorno dei cervi' }, testiFoto1: { frase: 'un tagliando per ogni ricordo' } },
  passaporto: { apertura: [], giorno: ['nara'], modello: 'una', foto1: ['kiyomizu', 'bambu'], foto2: ['inari', 'nara', 'osaka'] },
  manifesto: { apertura: [], giorno: ['nara'], modello: 'una', foto1: ['kiyomizu'], foto2: ['bambu'], testiApertura: { frase: 'il giorno dei cervi' } },
  foto: { apertura: ['nara'], giorno: ['inari'], modello: 'una', foto1: ['kiyomizu', 'bambu'], foto2: ['inari', 'osaka', 'nara'], senzaNomi: true,
    testiApertura: { nota: 'treno 09:12\nbinario 8!', adesivo: 'cervi ovunque!' }, testiGiorno: { adesivo: 'primo treno' }, testiFoto1: { nota: 'Arashiyama alle 7:\nnon c\'era nessuno', adesivo: 'da rifare!' } }
};
const DIDA = { kiyomizu: 'Kiyomizu-dera', bambu: 'Arashiyama', inari: 'Fushimi Inari', nara: 'Tōdai-ji', osaka: 'Dōtonbori' };
async function libroInterni(page, { stile = 'mappa', formato = 'quadrato', chiavi = {}, cop = {}, premium = true } = {}) {
  const P = PAGINE[stile];
  return page.evaluate(async ([stile, formato, chiavi, cop, premium, P, DIDA, NARA]) => {
    app.premium = premium;
    const t = app.trips.find(x => x.id === 1);
    const l = await libroPrepara(t, { rifai: true });
    l.formato = formato;
    const c = l.pagine.find(x => x.tipo === 'copertina');
    c.stile = stile; c.tondi = Object.entries(cop); c.foto = stile === 'mappa' ? Object.values(cop) : stile === 'foto' ? [cop.Fujiyoshida || Object.values(cop)[0]] : [];
    if (stile === 'foto') { c.mia = c.foto[0]; c.taglio = { fx: .5, fy: .5, z: 1 }; }
    /* i colori d'accento dell'anteprima, scelti a mano dalla stessa foto: le
       pagine dell'app si confrontano con lei, e l'app non li ricalcola (i
       colori presi dalla foto li prova prova-interni-libro, sezione 7) */
    if (stile === 'foto') c.accenti = { v: typeof LIBRO_ACCENTI_V === 'number' ? LIBRO_ACCENTI_V : 1, freddo: '#7FA6CE', freddoChiaro: '#BCD5EC', caldo: '#C9553B', caldoChiaro: '#F2AE97' };
    const k = x => chiavi[x];
    const did = ff => P.senzaNomi ? {} : Object.fromEntries(ff.map(x => [k(x), DIDA[x]]));
    const giorni16_21 = ['2026-08-16', '2026-08-17', '2026-08-18', '2026-08-19', '2026-08-20', '2026-08-21'];
    /* le pagine dell'anteprima: 26 e 27 (il giorno), 30 e 31 (le foto); prima,
       pagine bianche perche' i numeri siano quelli */
    const pp = [c];
    for (let i = 1; i <= 25; i++) pp.push({ id: 'riempi' + i, tipo: 'bianca' });
    pp.push({ id: 'ap', tipo: 'apertura', giorni: [NARA], foto: P.apertura.map(k), testi: P.testiApertura || {} });
    pp.push({ id: 'gi', tipo: 'giorno', modello: P.modello, giorni: [NARA], foto: P.giorno.map(k), did: {}, testi: P.testiGiorno || {}, frase: '', nota: '' });
    pp.push({ id: 'riempi28', tipo: 'bianca' }, { id: 'riempi29', tipo: 'bianca' });
    const modello = n => n <= 1 ? 'una' : n === 2 ? 'due' : n === 3 ? 'tre' : n <= 5 ? 'quattro' : 'sei';
    pp.push({ id: 'f1', tipo: 'giorno', seguito: true, modello: modello(P.foto1.length), giorni: giorni16_21, foto: P.foto1.map(k), did: did(P.foto1), testi: P.testiFoto1 || {} });
    pp.push({ id: 'f2', tipo: 'giorno', seguito: true, modello: modello(P.foto2.length), giorni: giorni16_21, foto: P.foto2.map(k), did: did(P.foto2), testi: P.testiFoto2 || {} });
    l.pagine = pp;
    libroCambiato(t, l);
    await caricaCaratteriLibro();
    await caricaSagome().catch(() => {});
    await caricaSagomeManifesto().catch(() => {});
    return pp.map(p => p.id);
  }, [stile, formato, chiavi, cop, premium, P, DIDA, NARA]);
}
/* il disegno di una pagina a schermo (l'SVG di libroHtml) col suo numero */
async function svgPagina(page, id) {
  return page.evaluate(async id => {
    const t = app.trips.find(x => x.id === 1), l = libroDi(t);
    const ctx = await libroContesto(t, l), p = l.pagine.find(x => x.id === id);
    return libroHtml(p, Object.assign({}, ctx, { numero: libroNumeroDi(l, p), firma: false }), id);
  }, id);
}

module.exports = { GIAPPONE_INTERNI, TAPPE, FOTO, PAGINE, DIDA, NARA, seminaInterni, libroInterni, svgPagina, CITTA };
