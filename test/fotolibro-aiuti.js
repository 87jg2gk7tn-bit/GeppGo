/* Gli attrezzi delle prove del fotolibro (prova-fotolibro, prova-fotolibro-pdf).

   - instrada: le cose che il libro chiede fuori, servite da qui. exifr e le
     sagome dei paesi (world-atlas) dai pacchetti installati, come il recinto
     fa con MapLibre; Nominatim e l'elenco degli autori di Wikimedia con
     risposte finte. Nessuna prova parla col mondo vero.
   - semina: foto di prova nel magazzino delle foto del viaggio (geppgo_ph),
     fatte col canvas, di chi si vuole e della misura che si vuole.
   - conExif: un JPEG col blocco EXIF che scrive una fotocamera (la data dello
     scatto e, se si vuole, la posizione), per il libro dalle foto del rullino.
   - leggiPdf: un lettore piccolo dei PDF del libro, quanto basta a sapere com'e'
     fatto il file: le pagine con le loro scatole (MediaBox, TrimBox,
     BleedBox), il testo di ogni pagina (attraverso le mappe ToUnicode dei
     caratteri), le immagini e i caratteri incorporati. Legge i PDF che fa
     l'app, non i PDF in generale. */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { RADICE } = require('./browser');

const PACCHETTO = (...p) => path.join(RADICE, 'node_modules', ...p);
const EXIFR = PACCHETTO('exifr', 'dist', 'lite.umd.js');
const SAGOME = PACCHETTO('world-atlas', 'countries-50m.json');

/* luoghi finti per Nominatim: il piu' vicino alle coordinate chieste */
const POSTI = [
  { lat: 41.9009, lng: 12.4833, nome: 'Fontana di Trevi', citta: 'Roma' },
  { lat: 41.8902, lng: 12.4922, nome: 'Colosseo', citta: 'Roma' },
  { lat: 43.7731, lng: 11.2560, nome: 'Duomo di Firenze', citta: 'Firenze' }
];

async function instrada(page, { nominatim = [], wikimedia = [] } = {}) {
  const js = { 'access-control-allow-origin': '*' };
  await page.route(/cdn\.jsdelivr\.net\/npm\/exifr@7\.1\.3\/dist\/lite\.umd\.js/, r => r.fulfill({ status: 200, contentType: 'application/javascript', headers: js, body: fs.readFileSync(EXIFR) }));
  await page.route(/cdn\.jsdelivr\.net\/npm\/world-atlas@2\.0\.2\/countries-50m\.json/, r => r.fulfill({ status: 200, contentType: 'application/json', headers: js, body: fs.readFileSync(SAGOME) }));
  await page.route(/nominatim\.openstreetmap\.org\/reverse/, r => {
    const u = new URL(r.request().url()), lat = +u.searchParams.get('lat'), lng = +u.searchParams.get('lon');
    nominatim.push({ lat, lng, lingua: u.searchParams.get('accept-language') });
    const p = POSTI.slice().sort((a, b) => Math.hypot(a.lat - lat, a.lng - lng) - Math.hypot(b.lat - lat, b.lng - lng))[0];
    return r.fulfill({ status: 200, contentType: 'application/json', headers: js, body: JSON.stringify({ name: p.nome, address: { city: p.citta } }) });
  });
  await page.route(/commons\.wikimedia\.org\/w\/api\.php/, r => {
    const u = new URL(r.request().url()), titolo = u.searchParams.get('titles') || '';
    wikimedia.push(titolo);
    /* una pagina per file chiesto, col suo titolo, come Commons */
    const pages = {};
    titolo.split('|').filter(Boolean).forEach((t, i) => { pages[1 + i] = { title: t, imageinfo: [{ extmetadata: {
      Artist: { value: '<a href="//commons.wikimedia.org/wiki/User:Zeta">Zeta Fotografa</a>' }, LicenseShortName: { value: 'CC BY-SA 4.0' } } }] }; });
    return r.fulfill({ status: 200, contentType: 'application/json', headers: js, body: JSON.stringify({ query: { pages } }) });
  });
}

/* Foto nel diario del viaggio: [{giorno: indice del giorno, w, h, chi, colore}].
   Ognuna un JPEG vero, col numero scritto sopra (si riconosce in una foto). */
async function semina(page, foto, tripId) {
  return page.evaluate(async ([foto, tripId]) => {
    const t = tripId != null ? app.trips.find(x => x.id === tripId) : T();
    const db = await idbP(), ids = [];
    for (let i = 0; i < foto.length; i++) {
      const f = foto[i], c = document.createElement('canvas');
      c.width = f.w || 1600; c.height = f.h || 1200;
      const g = c.getContext('2d');
      g.fillStyle = f.colore || `hsl(${(i * 47) % 360},55%,45%)`; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#fff'; g.font = Math.round(c.height / 5) + 'px sans-serif'; g.fillText(String(i + 1), c.width / 10, c.height / 2);
      const data = c.toDataURL('image/jpeg', f.q || 0.7);
      const rec = { id: 'seme' + (window.__semi = (window.__semi || 0) + 1) + '_' + (f.chi || 'io'), tripId: t.id, date: t.days[f.giorno || 0].date, data, ts: Date.now() + i * 1000, chi: f.chi || null };
      if (f.cloudId) rec.cloudId = f.cloudId;
      if (f.soloMini) { rec.mini = data; delete rec.data; rec.percorso = t.cid + '/x.jpg'; }
      await new Promise(ok => { const q = db.transaction('ph', 'readwrite').objectStore('ph').put(rec); q.onsuccess = ok; q.onerror = ok; });
      ids.push(rec.id);
    }
    return ids;
  }, [foto, tripId == null ? null : tripId]);
}

/* ── il blocco EXIF di una fotocamera ──────────────────────────────────────
   Un TIFF piccolo: IFD0 coi puntatori all'IFD dell'Exif e a quello del GPS,
   la data dello scatto (DateTimeOriginal, «AAAA:MM:GG HH:MM:SS») e la
   posizione in gradi, minuti e secondi. */
function exifSegmento({ quando, lat = null, lng = null }) {
  const conGps = lat != null && lng != null;
  const n0 = conGps ? 2 : 1;
  const off0 = 8, size0 = 2 + 12 * n0 + 4;
  const offE = off0 + size0, sizeE = 2 + 12 + 4;
  const offData = offE + sizeE;
  const offG = offData + 20, nG = 5, sizeG = 2 + 12 * nG + 4;
  const offLat = offG + sizeG, offLng = offLat + 24;
  const b = Buffer.alloc(conGps ? offLng + 24 : offData + 20);
  b.write('II', 0, 'latin1'); b.writeUInt16LE(42, 2); b.writeUInt32LE(off0, 4);
  const voce = (pos, tag, tipo, n, val) => {
    b.writeUInt16LE(tag, pos); b.writeUInt16LE(tipo, pos + 2); b.writeUInt32LE(n, pos + 4);
    if (Buffer.isBuffer(val)) val.copy(b, pos + 8); else b.writeUInt32LE(val, pos + 8);
  };
  b.writeUInt16LE(n0, off0);
  voce(off0 + 2, 0x8769, 4, 1, offE);
  if (conGps) voce(off0 + 14, 0x8825, 4, 1, offG);
  b.writeUInt32LE(0, off0 + 2 + 12 * n0);
  b.writeUInt16LE(1, offE);
  voce(offE + 2, 0x9003, 2, 20, offData);
  b.writeUInt32LE(0, offE + 14);
  b.write(quando + '\0', offData, 'latin1');
  if (conGps) {
    b.writeUInt16LE(nG, offG);
    voce(offG + 2, 0x0000, 1, 4, Buffer.from([2, 2, 0, 0]));
    voce(offG + 14, 0x0001, 2, 2, Buffer.from(lat >= 0 ? 'N\0' : 'S\0', 'latin1'));
    voce(offG + 26, 0x0002, 5, 3, offLat);
    voce(offG + 38, 0x0003, 2, 2, Buffer.from(lng >= 0 ? 'E\0' : 'W\0', 'latin1'));
    voce(offG + 50, 0x0004, 5, 3, offLng);
    b.writeUInt32LE(0, offG + 62);
    const gms = (pos, v) => {
      v = Math.abs(v); const g = Math.floor(v), m = Math.floor((v - g) * 60), s = Math.round(((v - g) * 60 - m) * 60 * 1000);
      [[g, 1], [m, 1], [s, 1000]].forEach(([n, d], i) => { b.writeUInt32LE(n, pos + i * 8); b.writeUInt32LE(d, pos + i * 8 + 4); });
    };
    gms(offLat, lat); gms(offLng, lng);
  }
  const corpo = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), b]);
  const testa = Buffer.alloc(4); testa.writeUInt16BE(0xFFE1, 0); testa.writeUInt16BE(corpo.length + 2, 2);
  return Buffer.concat([testa, corpo]);
}
function conExif(jpeg, opz) { return Buffer.concat([jpeg.subarray(0, 2), exifSegmento(opz), jpeg.subarray(2)]); }
/* Un JPEG fatto dal browser della prova (il canvas), da usare come file. */
async function jpegDalBrowser(page, { w = 1200, h = 900, colore = '#3a7' } = {}) {
  const b64 = await page.evaluate(({ w, h, colore }) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = colore; g.fillRect(0, 0, w, h); return c.toDataURL('image/jpeg', 0.8).split(',')[1]; }, { w, h, colore });
  return Buffer.from(b64, 'base64');
}

/* ── un lettore piccolo dei PDF del libro ──────────────────────────────── */
function leggiPdf(buf) {
  const s = buf.toString('latin1');
  const ogg = new Map();
  const re = /(\d+) 0 obj\n/g;
  let m;
  while ((m = re.exec(s))) {
    const num = +m[1], inizio = m.index + m[0].length;
    const st = s.indexOf('stream\n', inizio), fine = s.indexOf('endobj', inizio);
    if (st >= 0 && st < fine) {
      const diz = s.slice(inizio, st);
      const lung = +(/\/Length (\d+)/.exec(diz) || [, 0])[1];
      let dati = buf.subarray(st + 7, st + 7 + lung);
      if (/\/FlateDecode/.test(diz)) { try { dati = zlib.inflateSync(dati); } catch (e) { dati = Buffer.alloc(0); } }
      ogg.set(num, { diz, dati });
      re.lastIndex = st + 7 + lung;
    } else ogg.set(num, { diz: s.slice(inizio, fine), dati: null });
  }
  const rif = (diz, chiave) => { const x = new RegExp('/' + chiave + ' (\\d+) 0 R').exec(diz); return x ? +x[1] : null; };
  const numeri = t => (/\[([^\]]*)\]/.exec(t) || [, ''])[1].trim().split(/\s+/).map(Number);
  /* i caratteri: il nome, se e' incorporato, e da glifo a lettera */
  const caratteri = new Map();
  for (const [num, o] of ogg) {
    if (!/\/Subtype \/Type0/.test(o.diz)) continue;
    const nome = (/\/BaseFont \/([^\s/]+)/.exec(o.diz) || [, ''])[1];
    const tu = ogg.get(rif(o.diz, 'ToUnicode'));
    const mappa = new Map();
    if (tu && tu.dati) for (const x of tu.dati.toString('latin1').matchAll(/<([0-9A-Fa-f]{4})> <([0-9A-Fa-f]+)>/g)) {
      let t = ''; for (let i = 0; i < x[2].length; i += 4) t += String.fromCharCode(parseInt(x[2].slice(i, i + 4), 16));
      mappa.set(parseInt(x[1], 16), t);
    }
    const disc = ogg.get(+(/\/DescendantFonts \[(\d+) 0 R\]/.exec(o.diz) || [, 0])[1]);
    const desc = disc && ogg.get(rif(disc.diz, 'FontDescriptor'));
    const file = desc && ogg.get(rif(desc.diz, 'FontFile2'));
    /* incorporato: il file TrueType c'e' davvero, intero (Length1) e sano
       (comincia come un TrueType) */
    const lung1 = file ? +(/\/Length1 (\d+)/.exec(file.diz) || [, 0])[1] : 0;
    caratteri.set(num, { nome, mappa, incorporato: !!(file && file.dati && file.dati.length === lung1 && file.dati.readUInt32BE(0) === 0x00010000) });
  }
  const radice = [...ogg.values()].find(o => /\/Type \/Pages/.test(o.diz));
  const figli = radice ? [...radice.diz.matchAll(/(\d+) 0 R/g)].map(x => +x[1]) : [];
  const pagine = figli.map(n => {
    const o = ogg.get(n), d = o.diz;
    const box = k => { const x = new RegExp('/' + k + ' \\[([^\\]]*)\\]').exec(d); return x ? x[1].trim().split(/\s+/).map(Number) : null; };
    const ris = ogg.get(rif(d, 'Resources'));
    const font = new Map(), img = new Map();
    if (ris) {
      const f = /\/Font << ([^>]*) >>/.exec(ris.diz); if (f) for (const x of f[1].matchAll(/\/(F\d+) (\d+) 0 R/g)) font.set(x[1], caratteri.get(+x[2]));
      const im = /\/XObject << ([^>]*) >>/.exec(ris.diz); if (im) for (const x of im[1].matchAll(/\/(I\d+) (\d+) 0 R/g)) img.set(x[1], ogg.get(+x[2]));
    }
    const cont = ogg.get(rif(d, 'Contents'));
    const ops = cont && cont.dati ? cont.dati.toString('latin1') : '';
    let testo = '', ora = null;
    for (const x of ops.matchAll(/\/(F\d+) [\d.]+ Tf|<([0-9a-f]+)> Tj/g)) {
      if (x[1]) { ora = font.get(x[1]); continue; }
      let r = ''; for (let i = 0; i < x[2].length; i += 4) r += (ora && ora.mappa.get(parseInt(x[2].slice(i, i + 4), 16))) || '?';
      testo += r + '\n';
    }
    /* le immagini disegnate: la loro misura in pixel e la scatola in punti
       (la matrice «w 0 0 h x y cm» prima di «/I.. Do») */
    const disegnate = [];
    for (const x of ops.matchAll(/([\d.-]+) 0 0 ([\d.-]+) ([\d.-]+) ([\d.-]+) cm\n\/(I\d+) Do/g)) {
      const io = img.get(x[5]); if (!io) continue;
      disegnate.push({ nome: x[5], wPt: +x[1], hPt: +x[2], w: +(/\/Width (\d+)/.exec(io.diz) || [, 0])[1], h: +(/\/Height (\d+)/.exec(io.diz) || [, 0])[1],
        jpeg: /\/DCTDecode/.test(io.diz), trasparente: /\/SMask/.test(io.diz) });
    }
    return { media: box('MediaBox'), trim: box('TrimBox'), bleed: box('BleedBox'), testo, immagini: disegnate, ops };
  });
  /* la tabella xref: ogni oggetto in uso dove dice lei. I lettori severi (e
     i controlli delle tipografie) aprono il file da li', non cercandolo. */
  const xref = { ok: false, errori: [] };
  const sx = /startxref\n(\d+)\n%%EOF\s*$/.exec(s);
  if (sx) {
    const da = +sx[1], tab = /^xref\n0 (\d+)\n/.exec(s.slice(da, da + 40));
    if (!tab) xref.errori.push('niente tabella a ' + da);
    else {
      const n = +tab[1], base = da + tab[0].length;
      for (let i = 0; i < n; i++) {
        const riga = s.slice(base + i * 20, base + i * 20 + 20);
        if (!/^\d{10} \d{5} [nf] \n$/.test(riga)) { xref.errori.push('riga ' + i); continue; }
        if (riga[17] !== 'n') continue;
        const off = +riga.slice(0, 10);
        if (!s.startsWith(i + ' 0 obj', off)) xref.errori.push('oggetto ' + i + ' non a ' + off);
      }
      const size = +(/trailer\n<< \/Size (\d+)/.exec(s.slice(base + n * 20)) || [, -1])[1];
      if (size !== n) xref.errori.push('Size ' + size + ' invece di ' + n);
      xref.n = n;
    }
    xref.ok = !xref.errori.length;
  } else xref.errori.push('niente startxref');
  return { pagine, caratteri: [...caratteri.values()], intestazione: s.slice(0, 9), fine: /%%EOF\s*$/.test(s), oggetti: ogg.size, xref,
    lingua: (/\/Lang \(([^)]*)\)/.exec(s) || [, ''])[1] };
}

module.exports = { instrada, semina, conExif, jpegDalBrowser, leggiPdf, POSTI, EXIFR, SAGOME };
