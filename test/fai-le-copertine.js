#!/usr/bin/env node
/* LE ANTEPRIME DELLE COPERTINE DEL FOTOLIBRO (dicembre 2026): scrive
   anteprime/copertine.html, le copertine in sei stili (il Manifesto in tre
   varianti e senza sagoma) e una doppia pagina interna, in SVG con le misure
   in millimetri (20 x 20 cm). La pagina si rifa' da qui, non si cambia a
   mano: node test/fai-le-copertine.js (la prova-copertine controlla che
   siano uguali).
   Le foto stanno in anteprime/foto/ (scaricate una volta da Wikimedia
   Commons, ridotte e ricompresse); qui sotto chi le ha fatte e la licenza.
   Le sagome del Giappone vengono da Natural Earth (world-atlas, il pacchetto
   delle mappe del libro), calcolate qui. */
const fs = require('fs');
const path = require('path');
const RADICE = path.join(__dirname, '..');
/* LA SAGOMA DEL GIAPPONE da Natural Earth (world-atlas, countries-50m, il
   pacchetto che usa anche il libro), in millimetri per una scatola: Mercatore,
   perche' le forme restino quelle che si conoscono; solo le isole che toccano
   la scatola, e senza i punti piu' vicini di 0,35 mm. */
function sagomaGiappone(lon0, lon1, lat0, lat1, W, H) {
  const topo = JSON.parse(fs.readFileSync(path.join(RADICE, 'node_modules', 'world-atlas', 'countries-50m.json'), 'utf8'));
  const { scale, translate } = topo.transform;
  const arcs = topo.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => { x += dx; y += dy; return [x * scale[0] + translate[0], y * scale[1] + translate[1]]; }); });
  const arco = i => i >= 0 ? arcs[i] : arcs[~i].slice().reverse();
  const paese = topo.objects.countries.geometries.find(g => g.id === '392');
  const poligoni = paese.type === 'Polygon' ? [paese.arcs] : paese.arcs;
  const my = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360));
  const y0 = my(lat0), y1 = my(lat1);
  const R = Math.PI / 180, k = Math.min(W / ((lon1 - lon0) * R), H / (y1 - y0));
  const ox = (W - (lon1 - lon0) * R * k) / 2, oy = (H - (y1 - y0) * k) / 2;
  const P = ([lo, la]) => [ox + (lo - lon0) * R * k, H - (oy + (my(la) - y0) * k)];
  let d = '';
  for (const pol of poligoni) for (const anello of pol) {
    const pp = anello.flatMap((i, j) => { const a = arco(i); return j ? a.slice(1) : a; }).map(P);
    if (!pp.some(([x, y]) => x > -20 && x < W + 20 && y > -20 && y < H + 20)) continue;
    const q = []; for (const p of pp) { const u = q[q.length - 1]; if (!u || Math.hypot(p[0] - u[0], p[1] - u[1]) > 0.35) q.push(p); }
    if (q.length < 4) continue;
    d += 'M' + q.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L') + 'Z';
  }
  const citta = { Tokyo: [139.69, 35.69], Fujiyoshida: [138.81, 35.49], Hakone: [139.03, 35.23], Kyoto: [135.77, 35.01], Nara: [135.80, 34.68], Osaka: [135.50, 34.69] };
  return { d, citta: Object.fromEntries(Object.entries(citta).map(([n, ll]) => [n, P(ll).map(v => +v.toFixed(1))])) };
}
const STR = sagomaGiappone(134.55, 140.65, 33.95, 36.15, 200, 66);
const MAP = sagomaGiappone(132.2, 141.8, 32.2, 40.2, 200, 200);
/* chi ha fatto le foto (dalle pagine di Wikimedia Commons) */
const CRED = {
 "tokyo": {
  "file": "Tokyo Shibuya Scramble Crossing 2018-10-09.jpg",
  "autore": "Benh LIEU SONG (Flickr)",
  "licenza": "CC BY-SA 2.0",
  "licenzaUrl": "https://creativecommons.org/licenses/by-sa/2.0",
  "pagina": "https://commons.wikimedia.org/wiki/File:Tokyo_Shibuya_Scramble_Crossing_2018-10-09.jpg"
 },
 "fuji": {
  "file": "Chureito Pagoda and Mount Fuji 2023-03-07.jpg",
  "autore": "Stjepko Krehula",
  "licenza": "CC BY 4.0",
  "licenzaUrl": "https://creativecommons.org/licenses/by/4.0",
  "pagina": "https://commons.wikimedia.org/wiki/File:Chureito_Pagoda_and_Mount_Fuji_2023-03-07.jpg"
 },
 "hakone": {
  "file": "Hakone Shrine from Lake Ashi, May 2017.jpg",
  "autore": "Celuici",
  "licenza": "CC BY-SA 3.0",
  "licenzaUrl": "https://creativecommons.org/licenses/by-sa/3.0",
  "pagina": "https://commons.wikimedia.org/wiki/File:Hakone_Shrine_from_Lake_Ashi,_May_2017.jpg"
 },
 "inari": {
  "file": "Torii path with lantern at Fushimi Inari Taisha Shrine, Kyoto, Japan.jpg",
  "autore": "Basile Morin",
  "licenza": "CC BY-SA 4.0",
  "licenzaUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "pagina": "https://commons.wikimedia.org/wiki/File:Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine,_Kyoto,_Japan.jpg"
 },
 "kiyomizu": {
  "file": "Kiyomizu-dera, Kyoto, November 2016 -07.jpg",
  "autore": "Martin Falbisoner",
  "licenza": "CC BY-SA 4.0",
  "licenzaUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "pagina": "https://commons.wikimedia.org/wiki/File:Kiyomizu-dera,_Kyoto,_November_2016_-07.jpg"
 },
 "bambu": {
  "file": "Bamboo Grove, Arashiyama, Kyoto, Japan.jpg",
  "autore": "Basile Morin",
  "licenza": "CC BY-SA 4.0",
  "licenzaUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "pagina": "https://commons.wikimedia.org/wiki/File:Bamboo_Grove,_Arashiyama,_Kyoto,_Japan.jpg"
 },
 "nara": {
  "file": "Deer at Todaiji (1).jpg",
  "autore": "Immanuel Giel",
  "licenza": "CC0",
  "licenzaUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
  "pagina": "https://commons.wikimedia.org/wiki/File:Deer_at_Todaiji_(1).jpg"
 }
};

const C = {
  panna: '#F6EEDD', carta: '#FBF5E7', bianco: '#FFFDF7', ink: '#1E1A12', inkSoft: '#5C5346',
  oro: '#C9962C', oroTesto: '#7A541E', oroChiaro: '#F0D9A0', nastro: '#E7B94A', oroFrase: '#9C7426',
  mare: '#CADBD6', mareScuro: '#9FB9B3', notte: '#1C2A45', notte2: '#263A5E'
};
const f = n => (Math.round(n * 10) / 10).toString();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const FOTO = { tokyo: 'foto/libro-tokyo.jpg', fuji: 'foto/libro-fuji.jpg', hakone: 'foto/libro-hakone.jpg', kyoto: 'foto/libro-inari.jpg', nara: 'foto/libro-nara.jpg', osaka: 'foto/dotonbori.jpg',
  inari: 'foto/libro-inari.jpg', kiyomizu: 'foto/libro-kiyomizu.jpg', bambu: 'foto/libro-bambu.jpg' };
const CITTA = ['Tokyo', 'Fujiyoshida', 'Hakone', 'Kyoto', 'Nara', 'Osaka'];
const CHIAVE = { Tokyo: 'tokyo', Fujiyoshida: 'fuji', Hakone: 'hakone', Kyoto: 'kyoto', Nara: 'nara', Osaka: 'osaka' };
const DATE = 'AGOSTO 2026', PERIODO = '7–21 AGOSTO 2026', GENTE = 'MERA · FEDE · CEZZA · FRA · MARTI · LUCA', FRASE = 'quindici giorni di sole velato';

/* ── pezzi ────────────────────────────────────────────────────────────── */
/* testo: x, y, misura (mm), classe, attributi */
const T = (x, y, s, cls, txt, extra = '') => `<text x="${f(x)}" y="${f(y)}" font-size="${f(s)}" class="${cls}" ${extra}>${esc(txt)}</text>`;
/* un arco morbido da a a b, piegato di p (frazione della distanza) */
function arco(a, b, p) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
  const c = [mx - dy * p, my + dx * p];
  return `Q${f(c[0])} ${f(c[1])} ${f(b[0])} ${f(b[1])}`;
}
/* il percorso: un arco per tratto, piegati a turno di qua e di la',
   niente linee rette; sotto, un'ombra d'inchiostro perche' l'oro si legga
   su ogni fondo */
function percorso(pp, { piega = .22, largo = 1.1, ombra = true, colore = C.oro, trattini = '2.6 1.9', inizio = 0 } = {}) {
  let d = `M${f(pp[0][0])} ${f(pp[0][1])}`;
  for (let i = 0; i < pp.length - 1; i++) d += arco(pp[i], pp[i + 1], (i + inizio) % 2 ? -piega : piega);
  return (ombra ? `<path d="${d}" fill="none" stroke="${C.ink}" stroke-opacity=".28" stroke-width="${f(largo + .9)}" stroke-linecap="round"/>` : '') +
    `<path d="${d}" fill="none" stroke="${colore}" stroke-width="${f(largo)}" stroke-dasharray="${trattini}" stroke-linecap="round"/>`;
}
/* una foto in un tondo col bordo bianco, attaccata alla sua citta' da un filo */
function tondo(id, citta, foto, r, cosa) {
  const [cx, cy] = foto, [px, py] = citta;
  return `<g>` +
    `<line x1="${f(px)}" y1="${f(py)}" x2="${f(cx)}" y2="${f(cy)}" stroke="${C.ink}" stroke-width=".35"/>` +
    `<circle cx="${f(px)}" cy="${f(py)}" r="1.5" fill="${C.oro}" stroke="${C.ink}" stroke-width=".4"/>` +
    `<clipPath id="${id}"><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"/></clipPath>` +
    `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r + 1.2)}" fill="${C.bianco}" filter="url(#ombra)"/>` +
    `<image href="${FOTO[cosa]}" x="${f(cx - r)}" y="${f(cy - r)}" width="${f(2 * r)}" height="${f(2 * r)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>` +
    `</g>`;
}
/* una stampa: la foto col bordo bianco, storta, con lo scotch in cima */
function stampa(id, x, y, w, h, foto, rot, { bordo = 2.6, scotch = true, strappo = false, pos = 'xMidYMid' } = {}) {
  const cx = x + w / 2, cy = y + h / 2;
  const fondo = strappo
    ? `<path d="M${f(x - bordo)} ${f(y - bordo)}H${f(x + w + bordo)}V${f(y + h + bordo - 3)}${denti(x + w + bordo, x - bordo, y + h + bordo - 3, 2.6)}Z" fill="${C.bianco}" filter="url(#ombra)"/>`
    : `<rect x="${f(x - bordo)}" y="${f(y - bordo)}" width="${f(w + 2 * bordo)}" height="${f(h + 2 * bordo)}" fill="${C.bianco}" filter="url(#ombra)"/>`;
  return `<g transform="rotate(${rot} ${f(cx)} ${f(cy)})">${fondo}` +
    `<clipPath id="${id}"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/></clipPath>` +
    `<image href="${FOTO[foto]}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" preserveAspectRatio="${pos} slice" clip-path="url(#${id})"/>` +
    (scotch ? nastro(cx + (rot > 0 ? -6 : 6), y - bordo, rot > 0 ? -7 : 6) : '') + `</g>`;
}
/* lo scotch: un pezzo di nastro coi bordi strappati */
function nastro(cx, cy, rot, w = 22, h = 7) {
  const x = cx - w / 2, y = cy - h / 2;
  const pp = [[0, .12], [.04, 0], [.09, .14], [.14, .02], [1, 0], [.97, .16], [1, .34], [.96, .52], [1, .7], [.97, .88], [1, 1], [.06, 1], [.02, .84], [.05, .62], [0, .44]];
  return `<polygon points="${pp.map(([a, b]) => f(x + a * w) + ',' + f(y + b * h)).join(' ')}" fill="${C.nastro}" fill-opacity=".66" transform="rotate(${rot} ${f(cx)} ${f(cy)})"/>`;
}
/* il bordo della carta strappata, da destra a sinistra */
function denti(x0, x1, y, amp) {
  let s = '', n = Math.round(Math.abs(x0 - x1) / 3.2), seme = 7;
  const caso = () => { seme = (seme * 9301 + 49297) % 233280; return seme / 233280; };
  for (let i = 1; i <= n; i++) s += `L${f(x0 + (x1 - x0) * i / n)} ${f(y + (caso() - .3) * amp)}`;
  return s;
}
/* un adesivo scritto a mano: una parola vera, col contorno bianco */
function adesivo(cx, cy, testo, colore, rot, s = 7.2) {
  const w = testo.length * s * .42 + 7, h = s + 4.4;
  return `<g transform="rotate(${rot} ${f(cx)} ${f(cy)})">` +
    `<rect x="${f(cx - w / 2 - 1.1)}" y="${f(cy - h / 2 - 1.1)}" width="${f(w + 2.2)}" height="${f(h + 2.2)}" rx="${f(h / 2 + 1.1)}" fill="${C.bianco}" filter="url(#ombra)"/>` +
    `<rect x="${f(cx - w / 2)}" y="${f(cy - h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(h / 2)}" fill="${colore}"/>` +
    T(cx, cy + s * .33, s, 'f-mano', testo, `text-anchor="middle" fill="${C.ink}"`) + `</g>`;
}
/* le cose che servono a ogni copertina: l'ombra delle stampe e la grana */
const defs = (extra = '') => `<defs>` +
  `<filter id="ombra" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy=".8" stdDeviation=".9" flood-color="${C.ink}" flood-opacity=".3"/></filter>` +
  `<filter id="grana" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .36  0 0 0 0 .27  0 0 0 0 .14  0 0 0 .14 0"/></filter>` +
  extra + `</defs>`;
/* ogni copertina e' un SVG a se' (gli id non si pestano: li rende unici
   prefissa()) */
function copertina(id, etichetta, corpo, extraDefs = '', vb = '0 0 200 200') {
  const svg = `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(etichetta)}">${defs(extraDefs)}${corpo}</svg>`;
  return prefissa(svg, id);
}
function prefissa(svg, id) {
  return svg.replace(/id="([^"]+)"/g, `id="${id}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${id}-$1)`).replace(/href="#([^"]+)"/g, `href="#${id}-$1"`);
}
const etichetta = (x, y, s, testo, colore, anchor = 'start', spazio = '.2em') => T(x, y, s, 'f-txt-b', testo, `fill="${colore}" letter-spacing="${spazio}" text-anchor="${anchor}"`);

/* ── a. Cielo ─────────────────────────────────────────────────────────── */
function cielo() {
  const Y = 134, cc = Object.fromEntries(Object.entries(STR.citta).map(([n, [x, y]]) => [n, [x, y + Y]]));
  const posti = { Tokyo: [178, 150], Fujiyoshida: [112, 149], Hakone: [154, 175], Kyoto: [70, 150], Nara: [86, 177], Osaka: [27, 174] };
  const nomi = CITTA.map(n => { const [x, y] = posti[n]; return etichetta(x, y + 13.6, 2.8, n.toUpperCase(), C.ink, 'middle', '.12em'); }).join('');
  const corpo =
    `<rect width="200" height="200" fill="url(#cielo)"/>` +
    `<circle cx="100" cy="132" r="17" fill="url(#sole)"/>` +
    `<path d="M14 112 C40 108 64 111 86 109 C104 107 120 110 140 108" stroke="#F3B59B" stroke-opacity=".55" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
    `<path d="M120 121 C140 119 160 121 186 118" stroke="#F7CE8E" stroke-opacity=".55" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
    etichetta(100, 18, 3.6, PERIODO, C.oroChiaro, 'middle', '.26em') +
    etichetta(100, 24.6, 3.1, GENTE, '#E9DCC4', 'middle', '.18em') +
    T(100, 74, 38, 'f-tit', 'Giappone', `text-anchor="middle" fill="${C.carta}"`) +
    T(100, 89, 7.4, 'f-cor', FRASE, `text-anchor="middle" fill="${C.oroChiaro}"`) +
    /* la striscia di mappa, come un pezzo di carta strappato */
    `<g clip-path="url(#striscia)">` +
    `<rect x="0" y="${Y - 6}" width="200" height="${206 - Y}" fill="${C.mare}"/>` +
    onde(0, Y + 2, 200, 66, C.mareScuro) +
    `<path d="${spostaPath(STR.d, 0, Y)}" fill="${C.carta}" stroke="${C.ink}" stroke-width=".35" stroke-linejoin="round"/>` +
    percorso(CITTA.map(n => cc[n]), { piega: .2, largo: 1.1 }) +
    CITTA.map((n, i) => tondo('t' + i, cc[n], posti[n], 7.4, CHIAVE[n])).join('') + nomi +
    `</g>` +
    `<path d="M0 ${Y}${denti(0, 200, Y, 1.6).replace(/L/g, 'L')}" fill="none" stroke="${C.ink}" stroke-width=".35"/>`;
  const extra = `<linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#1E2B4D"/><stop offset=".3" stop-color="#46406F"/><stop offset=".48" stop-color="#9B5873"/><stop offset=".6" stop-color="#D3795E"/><stop offset=".68" stop-color="#EDA76A"/><stop offset=".74" stop-color="#F5CB8A"/></linearGradient>` +
    `<radialGradient id="sole"><stop offset="0" stop-color="#FFF1C4"/><stop offset=".55" stop-color="#FBD27E"/><stop offset="1" stop-color="#F2A75C"/></radialGradient>` +
    `<clipPath id="striscia"><path d="M0 ${Y}${denti(0, 200, Y, 1.6)}L200 200L0 200Z"/></clipPath>`;
  return copertina('cielo', 'Copertina «Cielo»: il nome Giappone in un cielo al tramonto, sotto una striscia di mappa col percorso d\'oro e le foto delle sei città', corpo, extra);
}
/* qualche onda sul mare: archetti sottili, mai sotto mezzo punto */
function onde(x0, y0, w, h, col) {
  let s = '', seme = 3;
  const caso = () => { seme = (seme * 9301 + 49297) % 233280; return seme / 233280; };
  for (let i = 0; i < Math.round(w * h / 260); i++) {
    const x = x0 + caso() * w, y = y0 + caso() * h;
    s += `M${f(x)} ${f(y)}q1.6 -1.2 3.2 0q1.6 1.2 3.2 0`;
  }
  return `<path d="${s}" fill="none" stroke="${col}" stroke-width=".35" stroke-linecap="round" opacity=".8"/>`;
}
function spostaPath(d, dx, dy) {
  return d.replace(/([ML])(-?[\d.]+) (-?[\d.]+)/g, (m, c, x, y) => `${c}${f(+x + dx)} ${f(+y + dy)}`);
}

/* ── b. Biglietto ─────────────────────────────────────────────────────── */
function biglietto() {
  const vermiglio = '#B4472F';
  const aereo = `<path d="M0 -1.1 L7 -1.1 L11 -5 L13 -5 L10.5 -1.1 L15 -1.1 L16.6 -3 L18 -3 L17.2 0 L18 3 L16.6 3 L15 1.1 L10.5 1.1 L13 5 L11 5 L7 1.1 L0 1.1 Q-1.4 0 0 -1.1Z" fill="${C.oro}" stroke="${C.ink}" stroke-width=".35" stroke-linejoin="round"/>`;
  const codice = (() => { let s = '', x = 146; const ww = [.6, 1.2, .5, .9, .5, 1.4, .6, .5, 1.1, .7, .5, 1.3, .5, .8, 1.2, .5, .7, .5, 1.1, .6]; for (const w of ww) { s += `<rect x="${f(x)}" y="146" width="${w}" height="16" fill="${C.ink}"/>`; x += w + .9; } return s; })();
  const corpo =
    `<rect width="200" height="200" fill="${C.panna}"/><rect width="200" height="200" filter="url(#grana)"/>` +
    etichetta(100, 17, 3.6, PERIODO + ' · 6 IN VIAGGIO', C.oroTesto, 'middle', '.24em') +
    T(100, 53, 36, 'f-tit', 'Giappone', `text-anchor="middle" fill="${C.ink}"`) +
    `<g transform="rotate(-2.4 100 120)">` +
    `<path d="M17 66 H133.4 A4.6 4.6 0 0 0 142.6 66 H183 Q186 66 186 69 V171 Q186 174 183 174 H142.6 A4.6 4.6 0 0 0 133.4 174 H17 Q14 174 14 171 V69 Q14 66 17 66 Z" fill="${C.carta}" stroke="${C.ink}" stroke-opacity=".25" stroke-width=".35" filter="url(#ombra)"/>` +
    `<line x1="138" y1="72" x2="138" y2="168" stroke="${C.inkSoft}" stroke-width=".5" stroke-dasharray="1.4 1.4"/>` +
    etichetta(22, 79, 3, 'BIGLIETTO DI VIAGGIO', C.oroTesto, 'start', '.22em') +
    etichetta(22, 91, 2.9, 'DA', C.inkSoft) + T(22, 103, 12, 'f-tit', 'Milano', `fill="${C.ink}"`) +
    etichetta(90, 91, 2.9, 'A', C.inkSoft) + T(90, 103, 12, 'f-tit', 'Tokyo', `fill="${C.ink}"`) +
    `<path d="M63 99 Q76 86 88 97" fill="none" stroke="${C.oro}" stroke-width="1" stroke-dasharray="2 1.5" stroke-linecap="round"/>` +
    `<g transform="translate(71 88.6) rotate(-14) scale(.62)">${aereo}</g>` +
    etichetta(22, 117, 2.8, 'PARTENZA', C.inkSoft) + T(22, 124.4, 4.6, 'f-txt-b', '7 AGO 2026', `fill="${C.ink}" letter-spacing=".06em"`) +
    etichetta(76, 117, 2.8, 'RITORNO', C.inkSoft) + T(76, 124.4, 4.6, 'f-txt-b', '21 AGO 2026', `fill="${C.ink}" letter-spacing=".06em"`) +
    etichetta(22, 137, 2.8, 'PASSEGGERI', C.inkSoft) +
    [['Mera', 22, 144.6], ['Fede', 58, 144.6], ['Cezza', 94, 144.6], ['Fra', 22, 152.6], ['Marti', 58, 152.6], ['Luca', 94, 152.6]].map(([n, x, y]) => T(x, y, 4.4, 'f-txt', n, `fill="${C.ink}"`)).join('') +
    etichetta(22, 165, 2.8, 'CLASSE  AMICI · POSTI  6', C.oroTesto, 'start', '.16em') +
    etichetta(162, 82, 2.8, 'GIORNI', C.inkSoft, 'middle') + T(162, 102, 19, 'f-tit', '15', `text-anchor="middle" fill="${C.ink}"`) +
    etichetta(162, 115, 2.8, 'TAPPE', C.inkSoft, 'middle') + T(162, 129, 11, 'f-tit', '6', `text-anchor="middle" fill="${C.ink}"`) +
    codice + `</g>` +
    /* il timbro, un po' storto, sopra il bordo del biglietto */
    `<g transform="rotate(14 150 168)" opacity=".9">` +
    `<circle cx="150" cy="168" r="17" fill="none" stroke="${vermiglio}" stroke-width=".9"/>` +
    `<circle cx="150" cy="168" r="13" fill="none" stroke="${vermiglio}" stroke-width=".5"/>` +
    `<path id="giro" d="M150 168 m-15 0 a15 15 0 1 1 30 0 a15 15 0 1 1 -30 0" fill="none"/>` +
    `<text font-size="3" class="f-txt-b" fill="${vermiglio}"><textPath href="#giro" textLength="92" lengthAdjust="spacing">GIAPPONE · AGOSTO 2026 · GEPPGO · </textPath></text>` +
    `<path d="M141.5 173.5 L147.6 163 Q150 160.5 152.4 163 L158.5 173.5 Z" fill="none" stroke="${vermiglio}" stroke-width=".7" stroke-linejoin="round"/>` +
    `<path d="M146.2 165.4 L148.2 167 L150 165.6 L151.8 167 L153.8 165.4" fill="none" stroke="${vermiglio}" stroke-width=".6" stroke-linejoin="round"/>` +
    `</g>` +
    T(100, 192, 7, 'f-cor', FRASE, `text-anchor="middle" fill="${C.oroFrase}"`);
  return copertina('biglietto', 'Copertina «Biglietto»: un grande biglietto da Milano a Tokyo, con le date, i sei compagni come passeggeri e un timbro', corpo);
}

/* ── c. Diario ────────────────────────────────────────────────────────── */
function diario() {
  const corpo =
    `<rect width="200" height="200" fill="#F3E8D2"/><rect width="200" height="200" filter="url(#grana)"/><rect width="200" height="200" filter="url(#grana)" opacity=".7"/>` +
    etichetta(100, 15, 3.4, PERIODO + ' · ' + GENTE, C.oroTesto, 'middle', '.14em') +
    /* il percorso a mano, da una foto all'altra (sotto le foto) */
    percorso([[48, 92], [126, 92], [54, 152], [104, 160], [164, 146]], { piega: .28, largo: 1, ombra: false, trattini: '2.2 1.8' }) +
    stampa('d1', 14, 64, 68, 50, 'tokyo', -5) +
    stampa('d2', 98, 60, 56, 70, 'fuji', 4, { pos: 'xMidYMax' }) +
    stampa('d3', 18, 130, 58, 42, 'inari', 3) +
    stampa('d4', 86, 142, 46, 36, 'nara', -4) +
    stampa('d5', 146, 122, 40, 56, 'bambu', 6) +
    `<g transform="rotate(-4 60 40)">` + T(12, 48, 30, 'f-mano', 'Giappone!', `fill="${C.ink}"`) + `</g>` +
    T(134, 31, 8, 'f-tit', 'Giappone', `fill="${C.ink}"`) +
    T(134, 39.4, 5.2, 'f-cor', 'agosto 2026', `fill="${C.oroFrase}"`) +
    adesivo(172, 54, '15 giorni!', '#F0C75E', -8) +
    adesivo(40, 182, 'in sei!', '#A8C8C4', 6) +
    T(186, 193, 6.4, 'f-cor', FRASE, `text-anchor="end" fill="${C.oroFrase}"`);
  return copertina('diario', 'Copertina «Diario»: carta con la grana, cinque foto stampate con lo scotch, il titolo scritto a mano e due adesivi', corpo);
}

/* ── d. Passaporto ────────────────────────────────────────────────────── */
/* il Passaporto: l'oro, e i timbri (usati anche dentro il libro, da
   fai-gli-interni.js) */
const oro = '#D7A743', oroT = '#E9C982';
const icona = {
  torre: `<path d="M0 -6 L0 -4 M-1.2 -4 L1.2 -4 L2.6 4 L-2.6 4 Z M-2 0 L2 0" fill="none" stroke="${oro}" stroke-width=".5" stroke-linejoin="round"/>`,
  monte: `<path d="M-6 3.5 L-1.6 -3 Q0 -4.4 1.6 -3 L6 3.5 M-2.8 -1.2 L-1.2 0 L0 -1 L1.2 0 L2.8 -1.2" fill="none" stroke="${oro}" stroke-width=".5" stroke-linejoin="round"/>`,
  acqua: `<path d="M-4.4 -3.4 L4.4 -3.4 M-3.6 -1.6 L3.6 -1.6 M-2.6 -3.4 L-2.6 2 M2.6 -3.4 L2.6 2 M-5 3.6 q1.25 -1 2.5 0 q1.25 1 2.5 0 q1.25 -1 2.5 0 q1.25 1 2.5 0" fill="none" stroke="${oro}" stroke-width=".5" stroke-linecap="round"/>`,
  torii: `<path d="M-5 -3.6 Q0 -4.8 5 -3.6 M-3.8 -1.8 L3.8 -1.8 M-2.8 -3.9 L-2.8 4 M2.8 -3.9 L2.8 4" fill="none" stroke="${oro}" stroke-width=".55" stroke-linecap="round"/>`,
  pagoda: `<path d="M0 -5 L0 -3.6 M-3 -2.2 L3 -2.2 L1.8 -3.6 L-1.8 -3.6 Z M-3.8 .6 L3.8 .6 L2.4 -.8 L-2.4 -.8 Z M-4.6 3.6 L4.6 3.6 L3 2 L-3 2 Z" fill="none" stroke="${oro}" stroke-width=".45" stroke-linejoin="round"/>`,
  castello: `<path d="M-4.6 3.8 L4.6 3.8 L4.6 1 L-4.6 1 Z M-5.4 1 L5.4 1 L3.4 -1 L-3.4 -1 Z M-2.6 -1 L2.6 -1 L2.6 -2.6 L-2.6 -2.6 Z M-3.6 -2.6 L3.6 -2.6 L1.4 -4.6 L-1.4 -4.6 Z" fill="none" stroke="${oro}" stroke-width=".45" stroke-linejoin="round"/>`
};
/* un timbro: la forma, il nome, la data, l'icona */
const timbro = (cx, cy, forma, nome, data, ico, rot) => {
  const bordo = { tondo: `<circle cx="0" cy="0" r="18" fill="${C.notte}" stroke="${oro}" stroke-width=".8"/><circle cx="0" cy="0" r="15.4" fill="none" stroke="${oro}" stroke-width=".4"/>`,
    rett: `<rect x="-25" y="-15" width="50" height="30" rx="2" fill="${C.notte}" stroke="${oro}" stroke-width=".8"/><rect x="-22.6" y="-12.6" width="45.2" height="25.2" fill="none" stroke="${oro}" stroke-width=".4" stroke-dasharray="1 .9"/>`,
    ovale: `<ellipse cx="0" cy="0" rx="23" ry="15" fill="${C.notte}" stroke="${oro}" stroke-width=".8"/><ellipse cx="0" cy="0" rx="20.4" ry="12.6" fill="none" stroke="${oro}" stroke-width=".4"/>`,
    doppio: `<circle cx="0" cy="0" r="19" fill="${C.notte}" stroke="${oro}" stroke-width="1"/><circle cx="0" cy="0" r="16.6" fill="none" stroke="${oro}" stroke-width=".5"/><circle cx="0" cy="0" r="15.4" fill="none" stroke="${oro}" stroke-width=".35"/>`,
    otto: `<polygon points="${[...Array(8)].map((_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return f(Math.cos(a) * 18) + ',' + f(Math.sin(a) * 18); }).join(' ')}" fill="${C.notte}" stroke="${oro}" stroke-width=".8"/>`,
    tagli: `<path d="M-21 -15 H21 L25 -11 V11 L21 15 H-21 L-25 11 V-11 Z" fill="${C.notte}" stroke="${oro}" stroke-width=".8"/>` }[forma];
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})">${bordo}<g transform="translate(0 -6.4)">${icona[ico]}</g>` +
    T(0, 4.6, nome.length > 8 ? 3.2 : 3.8, 'f-txt-b', nome.toUpperCase(), `text-anchor="middle" fill="${oroT}" letter-spacing=".12em"`) +
    T(0, 9.8, 2.9, 'f-txt-b', data, `text-anchor="middle" fill="${oro}" letter-spacing=".08em"`) + `</g>`;
};
function passaporto() {
  const T6 = [[42, 108, 'tondo', 'Tokyo', '7–10 AGO', 'torre', -8], [100, 102, 'rett', 'Fujiyoshida', '11 AGO', 'monte', 4], [158, 110, 'ovale', 'Hakone', '12 AGO', 'acqua', -5],
    [44, 156, 'doppio', 'Kyoto', '13–19 AGO', 'torii', 6], [102, 160, 'otto', 'Nara', '20 AGO', 'pagoda', -6], [160, 156, 'tagli', 'Osaka', '21 AGO', 'castello', 3]];
  let giri = '';
  for (let r = 30; r < 300; r += 7) giri += `<circle cx="100" cy="230" r="${r}" fill="none" stroke="${C.notte2}" stroke-width=".35"/>`;
  const corpo =
    `<rect width="200" height="200" fill="${C.notte}"/>${giri}` +
    `<rect x="7" y="7" width="186" height="186" rx="3" fill="none" stroke="${oro}" stroke-width=".5" stroke-opacity=".7"/>` +
    etichetta(100, 22, 3.4, 'PASSAPORTO DI VIAGGIO', oroT, 'middle', '.32em') +
    T(100, 58, 34, 'f-tit', 'Giappone', `text-anchor="middle" fill="${oro}"`) +
    T(100, 72, 7, 'f-cor', FRASE, `text-anchor="middle" fill="${oroT}"`) +
    percorso(T6.map(([x, y]) => [x, y]), { piega: .16, largo: 1, ombra: false, colore: oro }) +
    T6.map(t => timbro(...t)).join('') +
    etichetta(100, 188, 3.2, PERIODO + ' · ' + GENTE, oroT, 'middle', '.12em');
  return copertina('passaporto', 'Copertina «Passaporto»: fondo blu notte, il nome Giappone in oro e i timbri dorati di ogni città con la data', corpo);
}

/* ── e. Mappa d'oro ───────────────────────────────────────────────────── */
function mappaOro() {
  const cc = MAP.citta;
  const posti = { Tokyo: [178, 98], Fujiyoshida: [130, 94], Hakone: [158, 150], Kyoto: [82, 106], Nara: [98, 164], Osaka: [54, 164] };
  const nomi = CITTA.map(n => { const [x, y] = posti[n]; return etichetta(x, y + 15.4, 2.9, n.toUpperCase(), C.ink, 'middle', '.12em'); }).join('');
  const rosa = `<g transform="translate(182 182)"><circle r="7" fill="${C.carta}" stroke="${C.ink}" stroke-width=".35"/><path d="M0 -6 L1.6 0 L0 6 L-1.6 0 Z" fill="${C.oro}" stroke="${C.ink}" stroke-width=".35"/>` +
    T(0, -8.6, 3, 'f-txt-b', 'N', `text-anchor="middle" fill="${C.ink}"`) + `</g>`;
  const corpo =
    `<rect width="200" height="200" fill="${C.mare}"/>` + onde(0, 0, 200, 200, C.mareScuro) +
    `<path d="${MAP.d}" fill="${C.carta}" stroke="${C.ink}" stroke-width=".4" stroke-linejoin="round"/>` +
    percorso(CITTA.map(n => cc[n]), { piega: .24, largo: 1.7, trattini: '3.4 2.2' }) +
    CITTA.map((n, i) => tondo('m' + i, cc[n], posti[n], 9, CHIAVE[n])).join('') + nomi + rosa +
    etichetta(12, 17, 3.4, PERIODO, C.oroTesto, 'start', '.24em') +
    T(10, 47, 31, 'f-tit', 'Giappone', `fill="${C.ink}"`) +
    T(12, 59, 6.6, 'f-cor', FRASE, `fill="${C.oroFrase}"`) +
    etichetta(12, 194, 3, GENTE, C.ink, 'start', '.14em');
  return copertina('mappa', 'Copertina «Mappa d\'oro»: il Giappone disegnato, il mare tinto, il percorso d\'oro a curve morbide e le foto sulle città', corpo);
}

/* ── f. Manifesto ─────────────────────────────────────────────────────── */
/* Le sagome sono disegnate qui, a forme piatte: il Fuji, la Torre Eiffel, il
   Colosseo. Niente tratti sotto il mezzo punto. */
function sagomaFuji(colore, neve) {
  /* la neve ha un filo del colore del monte tutt'intorno: sulla carta
     panna, senza, la cima sparirebbe */
  return `<path d="M-6 180 C30 166 52 140 70 114 C78 102 82 93 86 88 L114 88 C118 93 122 102 130 114 C148 140 170 166 206 180 Z" fill="${colore}"/>` +
    `<path d="M86 88 L114 88 C118 93 121 99 125 106 L118 103 L113 110 L107 102 L100 112 L93 102 L87 110 L82 103 L75 106 C79 99 82 93 86 88 Z" fill="${neve}" stroke="${colore}" stroke-width="1.4" stroke-linejoin="round"/>`;
}
function sagomaEiffel(colore, fondo) {
  /* il profilo e' curvo, come quello vero: le gambe larghe che si stringono
     verso l'alto, l'arco fra le gambe, le due terrazze */
  return `<path d="M98.7 62 L101.3 62 L101.8 74 L103.4 74 C104 92 106 104 109 114 L114.4 114 L114.4 119 L111 119 C114 130 118 138 122 143 L131 143 L131 149 L126 149 C134 160 143 171 152 180 L125 180 C121 166 112 158 100 158 C88 158 79 166 75 180 L48 180 C57 171 66 160 74 149 L69 149 L69 143 L78 143 C82 138 86 130 89 119 L85.6 119 L85.6 114 L91 114 C94 104 96 92 96.6 74 L98.2 74 Z" fill="${colore}"/>` +
    `<path d="M93.4 143 L106.6 143 C104.6 136 103.6 130 103 124 L97 124 C96.4 130 95.4 136 93.4 143 Z" fill="${fondo}"/>` +
    `<path d="M97.8 104 L102.2 104 L101.6 92 L98.4 92 Z" fill="${fondo}"/>`;
}
function sagomaColosseo(colore, fondo) {
  let archi = '';
  /* tre ordini di archi, piu' piccoli salendo; a destra il muro rotto a
     gradini */
  const file = [[176, 16, 12, 9], [150, 14, 10.5, 9], [124, 12, 9, 6]];
  file.forEach(([yb, w, h, n]) => {
    for (let i = 0; i < n; i++) {
      const x = 16 + i * 19;
      archi += `<path d="M${f(x)} ${f(yb)} V${f(yb - h + w / 2)} A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(x + w)} ${f(yb - h + w / 2)} V${f(yb)} Z" fill="${fondo}"/>`;
    }
  });
  return `<path d="M8 180 L8 112 C40 104 100 100 146 104 L146 112 L160 116 L160 128 L172 130 L172 146 L184 148 L184 162 L192 164 L192 180 Z" fill="${colore}"/>` +
    `<path d="M8 120 C50 114 100 112 146 114 M8 146 C60 140 120 138 172 142 M8 172 C70 166 130 166 192 170" fill="none" stroke="${fondo}" stroke-width="1.2"/>` + archi +
    `<path d="M14 112 L14 106 M30 109 L30 103 M48 107 L48 101 M66 105 L66 99 M84 104 L84 98 M102 103 L102 97 M120 103 L120 97 M138 104 L138 98" stroke="${fondo}" stroke-width="1.4"/>`;
}
/* Il Manifesto: il nome a tutta larghezza, la sagoma sotto, e in basso una
   fascia di carta con la frase, il percorso in piccolo e le etichette */
function manifesto(id, { nome, misura, colNome, colSagoma, sagoma, frase, periodo, gente, tappe, sole }) {
  const baseline = Math.round(misura * .72 + 10);
  const disegno = sagoma === 'fuji' ? (sole ? `<circle cx="134" cy="98" r="34" fill="${C.oro}"/>` : '') + sagomaFuji(colSagoma, C.panna)
    : sagoma === 'eiffel' ? sagomaEiffel(colSagoma, C.panna)
    : sagoma === 'colosseo' ? sagomaColosseo(colSagoma, C.panna)
    : rottaGrande(tappe, colNome);
  /* il percorso in piccolo: una fila di tappe unite da archetti d'oro */
  /* due righe: a sinistra la frase e sotto il percorso, a destra chi e quando */
  const n = tappe.length, x0 = 10, passo = 8;
  const piccola = sagoma ? percorso(tappe.map((_, i) => [x0 + i * passo, 194.4]), { piega: .45, largo: .8, ombra: false, trattini: '1.6 1.2' }) +
    tappe.map((_, i) => `<circle cx="${x0 + i * passo}" cy="194.4" r="1.3" fill="${C.oro}" stroke="${C.ink}" stroke-width=".35"/>`).join('') : '';
  const corpo =
    `<rect width="200" height="200" fill="${C.panna}"/>` +
    `<text x="8" y="${baseline}" font-size="${misura}" class="f-tit" fill="${colNome}" textLength="184" lengthAdjust="spacing">${esc(nome)}</text>` +
    disegno + piccola +
    T(8, sagoma ? 188.4 : 194, 5.2, 'f-cor', frase, `fill="${C.oroFrase}"`) +
    etichetta(192, 188, 2.9, gente, C.inkSoft, 'end', '.16em') +
    etichetta(192, 194, 2.9, periodo, C.inkSoft, 'end', '.16em');
  const desc = sagoma ? `Copertina «Manifesto»: ${nome} a tutta larghezza, sotto la sagoma piatta ${sagoma === 'fuji' ? 'del Fuji' : sagoma === 'eiffel' ? 'della Torre Eiffel' : 'del Colosseo'}` : `Copertina «Manifesto» senza sagoma: ${nome} a tutta larghezza e il percorso grande, con le città e le date`;
  return copertina(id, desc, corpo);
}
/* senza sagoma: il percorso grande al posto del disegno, sulle posizioni
   vere delle citta' (allargate), coi nomi e le date */
function rottaGrande(tappe, colore) {
  const xs = tappe.map(t => t[1]), ys = tappe.map(t => t[2]);
  const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
  const k = Math.min(136 / (maxx - minx), 78 / (maxy - miny));
  const ox = 104 - (maxx - minx) * k / 2, oy = 120 - (maxy - miny) * k / 2;
  const pp = tappe.map(([n, x, y, data, dx, dy, anc]) => [n, ox + (x - minx) * k, oy + (y - miny) * k, data, dx, dy, anc]);
  return percorso(pp.map(([, x, y]) => [x, y]), { piega: .22, largo: 2.2, ombra: true, trattini: '4.4 3' }) +
    pp.map(([n, x, y, data, dx, dy, anc]) => `<circle cx="${f(x)}" cy="${f(y)}" r="3.4" fill="${colore}" stroke="${C.ink}" stroke-width=".5"/>` +
      T(x + dx, y + dy, 6.4, 'f-tit', n, `fill="${C.ink}" text-anchor="${anc}"`) +
      etichetta(x + dx, y + dy + 5.6, 2.9, data, C.oroTesto, anc, '.14em')).join('');
}

/* ── la doppia pagina interna: il giorno 13, a Kyoto ─────────────────── */
function doppia() {
  const tappe = [['07:30', 'Fushimi Inari-taisha', 'mille torii, prima del caldo'], ['10:30', 'Kiyomizu-dera', 'la terrazza di legno'], ['13:00', 'Mercato Nishiki', 'pranzo in piedi'],
    ['15:30', 'Arashiyama', 'il bosco di bambù'], ['19:30', 'Pontochō', 'cena sul fiume']];
  const righe = tappe.map(([ora, nome, nota], i) => {
    const y = 96 + i * 16.4;
    return T(246, y, 6.2, 'f-tit', ora, `text-anchor="end" fill="${C.ink}"`) +
      `<circle cx="256" cy="${f(y - 2)}" r="1.6" fill="${C.oro}" stroke="${C.ink}" stroke-width=".35"/>` +
      T(264, y - .4, 4.6, 'f-txt-b', nome, `fill="${C.ink}"`) + T(264, y + 5.2, 3.6, 'f-cor', nota, `fill="${C.oroFrase}"`);
  }).join('');
  const corpo =
    `<rect width="400" height="200" fill="${C.carta}"/><rect width="400" height="200" filter="url(#grana)"/>` +
    `<rect width="400" height="62" fill="url(#cieloG)"/>` +
    `<circle cx="292" cy="24" r="9" fill="#FFF3CF" opacity=".9"/>` +
    `<path d="M236 42 C256 36 280 38 296 32 C308 28 318 30 330 27" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
    `<rect x="185" width="30" height="200" fill="url(#piega)"/>` +
    /* sinistra */
    etichetta(16, 20, 3.4, 'GIORNO 13 DI 15 · MERCOLEDÌ 19 AGOSTO', C.oroTesto, 'start', '.2em') +
    T(14, 52, 32, 'f-tit', 'Kyoto', `fill="${C.ink}"`) +
    T(108, 50, 6.6, 'f-cor', 'afa di mezzogiorno,', `fill="${C.oroFrase}"`) +
    T(108, 58, 6.6, 'f-cor', 'un temporale alle cinque', `fill="${C.oroFrase}"`) +
    stampa('i1', 18, 74, 116, 82, 'inari', -2, { scotch: false, strappo: true, bordo: 3 }) +
    stampa('i2', 140, 92, 42, 58, 'kiyomizu', 4) +
    T(16, 192, 3.2, 'f-txt', '26', `fill="${C.inkSoft}"`) +
    /* destra: il biglietto con le tappe e gli orari */
    stampa('i3', 336, 14, 40, 54, 'bambu', 5) +
    `<g transform="rotate(-1.2 300 128)">` +
    `<rect x="222" y="72" width="162" height="110" rx="3" fill="${C.bianco}" stroke="${C.ink}" stroke-opacity=".22" stroke-width=".35" filter="url(#ombra)"/>` +
    `<line x1="252" y1="80" x2="252" y2="174" stroke="${C.inkSoft}" stroke-width=".5" stroke-dasharray="1.4 1.4"/>` +
    etichetta(230, 82.6, 3, 'IL GIORNO', C.oroTesto, 'start', '.2em') +
    `<path d="M256 94 L256 162" stroke="${C.oro}" stroke-width=".9" stroke-dasharray="2 1.6"/>` +
    righe +
    /* l'ora della prima tappa, cerchiata d'oro */
    `<path d="M228 92 C224 84 236 82 244 84 C252 86 254 92 248 96 C242 100 230 99 228 93" fill="none" stroke="${C.oro}" stroke-width=".8" stroke-linecap="round"/>` +
    `</g>` +
    adesivo(306, 80, 'da non perdere', '#F0C75E', -6, 6.4) +
    T(384, 192, 3.2, 'f-txt', '27', `text-anchor="end" fill="${C.inkSoft}"`);
  const extra = `<linearGradient id="cieloG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8DB2CF"/><stop offset=".45" stop-color="#C6D7DD"/><stop offset=".8" stop-color="#EFE2C6"/><stop offset="1" stop-color="${C.carta}"/></linearGradient>` +
    `<linearGradient id="piega" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.ink}" stop-opacity="0"/><stop offset=".5" stop-color="${C.ink}" stop-opacity=".1"/><stop offset="1" stop-color="${C.ink}" stop-opacity="0"/></linearGradient>`;
  return copertina('doppia', 'Doppia pagina interna: giorno 13 di 15, Kyoto, col cielo del giorno, le foto stampate, il biglietto con le tappe e gli orari e un adesivo', corpo, extra, '0 0 400 200');
}

/* ── la pagina ────────────────────────────────────────────────────────── */
const CC = MAP.citta;
const TAPPE_G = [['Tokyo', ...CC.Tokyo, '7–10 AGO', 5, -6, 'start'], ['Fujiyoshida', ...CC.Fujiyoshida, '11 AGO', -2, -9, 'end'], ['Hakone', ...CC.Hakone, '12 AGO', 4, 11, 'start'],
  ['Kyoto', ...CC.Kyoto, '13–19 AGO', -5, -7, 'end'], ['Nara', ...CC.Nara, '20 AGO', 5, 11, 'start'], ['Osaka', ...CC.Osaka, '21 AGO', -2, 11, 'end']];
const STILI = [
  ['cielo', 'a.', 'Cielo', 'In alto il cielo al tramonto, come quello di Oggi; in basso una striscia di mappa col percorso e le foto sulle città.', cielo()],
  ['biglietto', 'b.', 'Biglietto', 'Un grande biglietto con lo strappo: da Milano a Tokyo, le date, i compagni come passeggeri, un timbro.', biglietto()],
  ['diario', 'c.', 'Diario', 'Carta con la grana, le foto stampate con lo scotch, il titolo scritto a mano e due adesivi.', diario()],
  ['passaporto', 'd.', 'Passaporto', 'Fondo blu notte, il nome in oro e un timbro dorato per ogni città, con la data.', passaporto()],
  ['mappa', 'e.', 'Mappa d\'oro', 'Il Giappone disegnato da Natural Earth, il mare tinto, il percorso d\'oro a curve morbide e le foto sulle città.', mappaOro()],
  ['manifesto-giappone', 'f.', 'Manifesto · Giappone', 'Il nome a tutta larghezza, sotto la sagoma piatta del Fuji col sole d\'oro.', manifesto('manifesto-giappone', { nome: 'Giappone', misura: 40.6, colNome: '#B9442C', colSagoma: '#2A3A5E', sagoma: 'fuji', sole: true, frase: FRASE, periodo: PERIODO, gente: GENTE, tappe: TAPPE_G })],
  ['manifesto-parigi', 'f.', 'Manifesto · Parigi', 'La stessa idea per Parigi, con la Torre Eiffel: un\'altra coppia di colori.', manifesto('manifesto-parigi', { nome: 'Parigi', misura: 62, colNome: '#1F3E66', colSagoma: '#C0705A', sagoma: 'eiffel', frase: 'cinque giorni di luci e pioggia fine', periodo: '4–8 DICEMBRE 2026', gente: 'MERA · LUCA', tappe: [1, 2, 3] })],
  ['manifesto-italia', 'f.', 'Manifesto · Italia', 'E per l\'Italia, col Colosseo.', manifesto('manifesto-italia', { nome: 'Italia', misura: 70, colNome: '#5E6B33', colSagoma: '#B65A3A', sagoma: 'colosseo', frase: 'due settimane di cicale e mare', periodo: '1–14 LUGLIO 2026', gente: 'FEDE · CEZZA · FRA · MARTI', tappe: [1, 2, 3, 4] })],
  ['manifesto-senza', 'f.', 'Manifesto · senza sagoma', 'Quando per la meta non c\'è una sagoma: il nome enorme e il percorso al posto del disegno.', manifesto('manifesto-senza', { nome: 'Giappone', misura: 40.6, colNome: '#B9442C', colSagoma: C.oro, sagoma: null, frase: FRASE, periodo: PERIODO, gente: GENTE, tappe: TAPPE_G })]
];

const crediti = [
  ['tokyo', 'Tokyo, l\'incrocio di Shibuya'], ['fuji', 'Fujiyoshida, la pagoda Chūreitō e il Fuji'], ['hakone', 'Hakone, il santuario sul lago Ashi'],
  ['inari', 'Kyoto, Fushimi Inari-taisha'], ['kiyomizu', 'Kyoto, Kiyomizu-dera'], ['bambu', 'Kyoto, il bosco di bambù di Arashiyama'], ['nara', 'Nara, un cervo al Tōdai-ji']
].map(([k, cosa]) => { const c = CRED[k]; return `<li><b>${esc(cosa)}</b>: «<a href="${esc(c.pagina)}">${esc(c.file)}</a>» di ${esc(c.autore || 'autore sconosciuto')}, <a href="${esc(c.licenzaUrl || c.pagina)}">${esc(c.licenza)}</a></li>`; }).join('') +
  `<li><b>Osaka, Dōtonbori</b>: «<a href="https://commons.wikimedia.org/wiki/File:Dotonbori,_Osaka,_at_night,_November_2016.jpg">Dotonbori, Osaka, at night, November 2016.jpg</a>» di Martin Falbisoner, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.it">CC BY-SA 4.0</a></li>`;


/* ── la pagina ────────────────────────────────────────────────────────── */

const commentoSagome = `<!--
  LE SAGOME DEL MANIFESTO: COME LE RACCOGLIEREI NELL'APP

  Cosa sono. Una sagoma e' il monumento (o la montagna) che chiunque
  riconosce dal profilo: il Fuji, la Torre Eiffel, il Colosseo. Piatta, due
  colori al massimo (la forma e i buchi del colore della carta), disegnata da
  noi in un riquadro fisso (200 x 120 mm, base in basso), senza tratti sotto
  il mezzo punto: deve reggere la stampa a 20 cm e restare leggibile in una
  miniatura da 100 px. Niente copiato da altri servizi o da clipart: ogni
  sagoma si disegna da foto di riferimento e si tiene semplice (tre o
  quattro forme), come quelle di questa pagina. Ognuna ha la sua coppia di
  colori (il nome e la sagoma) intonata a panna, inchiostro e oro.

  Dove stanno. Un file di dati a se' (sagome.json: nome, paese, citta',
  latitudine e longitudine, il tracciato, i due colori), che arriva la prima
  volta che un libro e' in stile Manifesto, come world-atlas per le mappe, e
  che la service worker tiene (DATI_AL_MOMENTO). Una sagoma pesa 1-3 KB.

  Quali per prime. Le mete dei viaggi dei gruppi italiani, dove gia' nel
  nome c'e' il monumento: prima le citta' (un fine settimana o una settimana
  sono la gran parte dei viaggi), poi i paesi per i viaggi lunghi.
   1. Parigi (Torre Eiffel), Roma (Colosseo), Londra (Big Ben), Barcellona
      (Sagrada Familia), Amsterdam (le case sui canali), New York (lo
      skyline), Firenze (il Duomo), Venezia (Rialto e una gondola), Atene
      (il Partenone), Lisbona (la Torre di Belem), Praga (il Ponte Carlo),
      Napoli (il Vesuvio);
   2. i paesi dei viaggi lunghi, col simbolo che non e' una citta': Giappone
      (il Fuji), Egitto (le piramidi), Grecia (i mulini o una chiesa
      bianca), Islanda (un vulcano), Stati Uniti (il Golden Gate), Cina (la
      Muraglia), India (il Taj Mahal), Thailandia (un tempio), Messico (una
      piramide), Peru' (Machu Picchu), Australia (l'Opera), Marocco (una
      porta);
   3. poi Berlino, Vienna, Madrid, Istanbul, Dubrovnik, Budapest, Edimburgo,
      Copenaghen, Siviglia, Pisa, Milano (il Duomo), Torino (la Mole).
  Una trentina copre gia' la maggior parte dei viaggi; le altre si
  aggiungono guardando le mete che restano senza (contate sul telefono, mai
  mandate da nessuna parte: l'app non raccoglie le mete di nessuno).

  Come si sceglie per un viaggio con piu' citta'. Prima di tutto la sagoma
  deve andare d'accordo col nome in copertina: non la Torre Eiffel sopra
  «Provenza».
   1. Se il nome del libro e' una citta' con la sua sagoma, quella.
   2. Se e' un paese (o una regione), la citta' dove si dorme di piu' fra
      quelle del viaggio, se ha una sagoma e ci si passa almeno un terzo
      delle notti (Giappone, con sette notti su quindici a Kyoto: Kyoto, se
      avesse la sua; Roma e Firenze in un viaggio in «Italia»: Roma, se e'
      quella con piu' notti).
   3. Se no la sagoma del paese (il Fuji per il Giappone, il Colosseo per
      l'Italia), che vale per qualunque giro dentro quel paese.
   4. Se i paesi sono piu' d'uno (un giro dei Balcani), la sagoma del paese
      con piu' notti, ma solo se il nome del libro non dice gli altri; se no
      nessuna.
   5. Se non c'e' niente: la copertina senza sagoma, col nome enorme e il
      percorso disegnato al suo posto (l'ultima di questa pagina). E' una
      copertina vera, non un ripiego triste.
  Chi fa il libro la puo' sempre cambiare: «Cambia la sagoma» mostra quelle
  delle citta' e dei paesi del viaggio, piu' «nessuna».
-->`;

const pagina = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#14110B">
<title>GeppGo · anteprima delle copertine del fotolibro</title>
<!--
  ANTEPRIMA DI STILE, non e' l'app: le copertine del fotolibro in sei stili
  (il Manifesto in tre varianti e senza sagoma) e una doppia pagina interna,
  con dati di esempio fissi (Giappone, 7-21 agosto 2026, sei compagni, sei
  citta'). Non usa niente di Index 2.1.html e non salva niente.
  Ogni copertina e' un SVG con le misure in millimetri (viewBox 200 x 200,
  il formato quadrato del libro, al taglio: il PDF ci aggiunge 3 mm di
  abbondanza), coi caratteri del PDF del libro (../caratteri/, licenza OFL):
  quello che si vede e' quello che si stamperebbe, anche senza rete.
  Stampata (Cmd/Ctrl+P), ogni copertina e' una pagina di 20 x 20 cm e la
  doppia pagina un foglio di 40 x 20: colori pieni, linee mai sotto il mezzo
  punto (0,18 mm), niente mappe di Esri (le condizioni le vogliono solo
  dentro l'app): le sagome dei paesi sono di Natural Earth, pubblico
  dominio. Le foto sono di Wikimedia Commons, coi crediti in fondo.
-->
${commentoSagome}
<style>
@font-face{font-family:'Libro Fraunces';src:url('../caratteri/libro-fraunces-1.ttf') format('truetype');font-weight:600;font-style:normal;font-display:swap}
@font-face{font-family:'Libro Fraunces';src:url('../caratteri/libro-fraunces-corsivo-1.ttf') format('truetype');font-weight:500;font-style:italic;font-display:swap}
@font-face{font-family:'Libro Jakarta';src:url('../caratteri/libro-jakarta-500-1.ttf') format('truetype');font-weight:500;font-display:swap}
@font-face{font-family:'Libro Jakarta';src:url('../caratteri/libro-jakarta-700-1.ttf') format('truetype');font-weight:700;font-display:swap}
@font-face{font-family:'Libro Caveat';src:url('../caratteri/libro-caveat-1.ttf') format('truetype');font-weight:400;font-display:swap}
:root{
  --panna:#F6EEDD; --carta:#FBF5E7; --ink:#1E1A12; --ink-soft:#5C5346; --oro:#C9962C; --oro-testo:#7A541E;
  --f-tit:'Libro Fraunces',Georgia,'Times New Roman',serif; --f-txt:'Libro Jakarta',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
  --sx:calc(18px + env(safe-area-inset-left)); --dx:calc(18px + env(safe-area-inset-right));
}
*{box-sizing:border-box;margin:0;padding:0}
html{background:#E9DDC4;-webkit-text-size-adjust:100%}
body{max-width:640px;margin:0 auto;min-height:100vh;background:var(--panna);color:var(--ink);font-family:var(--f-txt);font-size:15px;line-height:1.45;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit;text-underline-offset:2px}
:focus-visible{outline:3px solid var(--oro);outline-offset:3px}
/* le scritte dentro le copertine */
.f-tit{font-family:var(--f-tit);font-weight:600}
.f-cor{font-family:var(--f-tit);font-style:italic;font-weight:500}
.f-txt{font-family:var(--f-txt);font-weight:500}
.f-txt-b{font-family:var(--f-txt);font-weight:700}
.f-mano{font-family:'Libro Caveat','Caveat Brush',cursive}

.testa{padding:28px var(--dx) 8px var(--sx)}
.occhiello{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--oro-testo)}
h1{font-family:var(--f-tit);font-weight:600;font-size:40px;line-height:1.02;letter-spacing:-.02em;margin-top:6px}
.sotto{font-family:var(--f-tit);font-style:italic;font-weight:500;font-size:22px;color:#9C7426;margin-top:2px}
.nota{font-size:15px;color:var(--ink-soft);margin-top:12px;max-width:34em}

/* una copertina: il nome dello stile sopra, poi la copertina a tutta
   larghezza, quadrata */
.stile{margin-top:32px}
.stile h2{display:flex;align-items:baseline;gap:8px;padding:0 var(--dx) 0 var(--sx);font-family:var(--f-tit);font-weight:600;font-size:22px;line-height:1.2}
.stile h2 span{font-family:var(--f-txt);font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--oro-testo)}
.stile p{padding:4px var(--dx) 12px var(--sx);font-size:15px;color:var(--ink-soft)}
.copertina{display:block;width:100%;aspect-ratio:1/1;background:var(--carta);box-shadow:0 10px 24px rgba(30,26,18,.18)}
.copertina svg{display:block;width:100%;height:100%}
/* la doppia pagina: sul telefono si scorre di lato, una pagina alla volta;
   dove c'e' posto si vede intera */
.doppia .giro{overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
.doppia .aperta{display:block;width:200%;aspect-ratio:2/1;background:var(--carta);box-shadow:0 10px 24px rgba(30,26,18,.18);position:relative}
.doppia .aperta svg{display:block;width:100%;height:100%}
.doppia .aperta::before,.doppia .aperta::after{content:'';position:absolute;top:0;width:50%;height:100%;scroll-snap-align:start}
.doppia .aperta::before{left:0}.doppia .aperta::after{left:50%}
.doppia .scorri{padding:8px var(--dx) 0 var(--sx);font-size:13px;color:var(--ink-soft)}
@media (min-width:640px){
  .doppia .aperta{width:100%}
  .doppia .scorri{display:none}
}
.crediti{margin:40px 0 0;padding:0 var(--dx) 40px var(--sx)}
.crediti h2{font-family:var(--f-tit);font-weight:600;font-size:22px}
.crediti .da-dove{font-size:15px;color:var(--ink-soft);margin-top:4px}
.crediti ul{margin-top:8px;padding-left:18px}
.crediti li{font-size:13px;color:var(--ink-soft);margin-top:6px}
.altre{padding:0 var(--dx) 40px var(--sx);font-size:15px}
.altre a{display:inline-block;min-height:44px;line-height:44px;margin-right:16px}

/* in stampa: ogni copertina una pagina di 20 x 20 cm, la doppia pagina un
   foglio di 40 x 20, i crediti in fondo */
@page{size:200mm 200mm;margin:0}
@page doppia{size:400mm 200mm;margin:0}
@media print{
  html,body{background:none;max-width:none;margin:0}
  .testa,.stile h2,.stile p,.scorri,.altre{display:none}
  .stile{margin:0;break-after:page}
  .copertina{width:200mm;height:200mm;box-shadow:none}
  .doppia{page:doppia}
  .doppia .giro{overflow:visible}
  .doppia .aperta{width:400mm;height:200mm;box-shadow:none}
  .crediti{padding:12mm;break-before:page}
}
</style>
</head>
<body>
<header class="testa">
  <p class="occhiello">Anteprima di stile · il fotolibro</p>
  <h1>Le copertine</h1>
  <p class="sotto">quindici giorni di Giappone, in sei stili</p>
  <p class="nota">Il formato quadrato, 20 × 20 cm, come esce dalla tipografia. In fondo una doppia pagina interna di esempio. Stampata, ogni copertina è una pagina di 20 × 20 cm.</p>
</header>
<main>
${STILI.map(([id, lettera, nome, spiega, svg]) => `<section class="stile" id="${id}" aria-labelledby="t-${id}">
  <h2 id="t-${id}"><span>${lettera}</span> ${nome}</h2>
  <p>${spiega}</p>
  <figure class="copertina">${svg}</figure>
</section>`).join('\n')}
<section class="stile doppia" id="doppia" aria-labelledby="t-doppia">
  <h2 id="t-doppia"><span>e dentro</span> Una doppia pagina</h2>
  <p>Il giorno 13 di 15, a Kyoto, come la schermata Oggi: il cielo del giorno, le foto stampate con la carta strappata, il biglietto con le tappe e gli orari, un adesivo.</p>
  <div class="giro" tabindex="0" aria-label="La doppia pagina: si scorre di lato"><figure class="aperta">${doppia()}</figure></div>
  <p class="scorri">Scorri di lato per la pagina accanto.</p>
</section>
<section class="crediti" aria-labelledby="t-crediti">
  <h2 id="t-crediti">Crediti</h2>
  <p class="da-dove">Le foto vengono da Wikimedia Commons: per ognuna chi l'ha fatta e la licenza.</p>
  <ul>
    ${crediti}
    <li><b>Le sagome del Giappone</b>: Natural Earth (pubblico dominio), dal pacchetto world-atlas; il percorso, il Fuji, la Torre Eiffel e il Colosseo li disegna GeppGo.</li>
    <li><b>I caratteri</b>: Fraunces, Plus Jakarta Sans e Caveat Brush, licenza SIL Open Font License (i file del PDF del libro, in ../caratteri/).</li>
  </ul>
</section>
<nav class="altre" aria-label="Le altre anteprime">
  <a href="oggi-a.html">Oggi, chiaro</a><a href="oggi-b.html">Oggi, scuro</a><a href="luogo.html">La scheda di un posto</a>
</nav>
</main>
</body>
</html>
`;
const DOVE = path.join(RADICE, 'anteprime', 'copertine.html');
if (require.main === module) { fs.writeFileSync(DOVE, pagina); console.log('scritta ' + path.relative(RADICE, DOVE) + ' (' + Math.round(pagina.length / 1024) + ' KB)'); }
/* le tre sagome del Manifesto servono anche a fai-le-sagome.js, che le
   mette nel file di dati dell'app insieme alle altre; i pezzi di disegno e
   le copertine a fai-gli-interni.js (le pagine dentro il libro, nello
   stile di ogni copertina) */
module.exports = { pagina, sagomaFuji, sagomaEiffel, sagomaColosseo, C, oro, oroT, icona, timbro,
  f, esc, T, arco, percorso, tondo, stampa, nastro, denti, adesivo, defs, copertina, prefissa, etichetta, onde, spostaPath,
  STR, MAP, CRED, FOTO, CITTA, CHIAVE, PERIODO, GENTE, FRASE, TAPPE_G, biglietto, passaporto, mappaOro, manifesto, doppia };
