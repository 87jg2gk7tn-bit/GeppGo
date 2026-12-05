#!/usr/bin/env node
/* LE SAGOME DEL MANIFESTO (dicembre 2026): scrive dati/sagome-manifesto-1.json,
   il file che l'app scarica la prima volta che un libro ha la copertina
   «Manifesto», e anteprime/sagome.html, dove si guardano tutte. Si rifanno da
   qui, mai a mano: node test/fai-le-sagome.js (la prova-copertine-libro
   controlla che siano uguali).

   Una sagoma e' il monumento (o la montagna) che chiunque riconosce dal
   profilo. Piatta: la forma nel suo colore e i buchi del colore della carta,
   al massimo un tocco d'oro (il sole del Fuji, la lava dell'Islanda);
   disegnata qui, semplice e originale, senza copiare niente da altri servizi
   o da raccolte di disegni. Il riquadro e' quello della copertina
   dell'anteprima: largo 200 mm, con la base a 180 mm; i tratti piu' sottili
   restano sopra il mezzo punto (0,18 mm). Il Fuji, la Torre Eiffel e il
   Colosseo sono quelli approvati nell'anteprima delle copertine
   (fai-le-copertine.js); le altre sedici sono nuove.

   Ogni forma ha il suo colore: s (la sagoma), f (la carta: i buchi), o
   (l'oro), - (niente riempimento, solo il tratto t). Le coppie di colori
   (il nome e la sagoma) sono quelle delle anteprime piu' tre della stessa
   tavolozza; chi fa il libro sceglie fra queste. */
const fs = require('fs');
const path = require('path');
const RADICE = path.join(__dirname, '..');
/* Il nome ha il numero, come i caratteri del libro: la service worker lo
   tiene anche dopo un aggiornamento dell'app (DATI_LIBRO in sw.js), quindi
   se le sagome cambiano, il file cambia nome (-2, -3…) e con lui
   SAGOME_M_URL nell'HTML e la lista di sw.js. */
const FILE_DATI = 'sagome-manifesto-1.json';
const { sagomaFuji, sagomaEiffel, sagomaColosseo, C } = require('./fai-le-copertine.js');

const f = n => (Math.round(n * 10) / 10).toString();
const pol = pp => 'M' + pp.map(([x, y]) => f(x) + ' ' + f(y)).join(' L') + ' Z';
const ret = (x, y, w, h) => `M${f(x)} ${f(y)} H${f(x + w)} V${f(y + h)} H${f(x)} Z`;
const tondo = (cx, cy, r) => `M${f(cx - r)} ${f(cy)} A${f(r)} ${f(r)} 0 1 0 ${f(cx + r)} ${f(cy)} A${f(r)} ${f(r)} 0 1 0 ${f(cx - r)} ${f(cy)} Z`;
/* un'apertura ad arco tondo e una a sesto acuto, dalla base yb, alte h */
const arcata = (x, yb, w, h) => `M${f(x)} ${f(yb)} V${f(yb - h + w / 2)} A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(x + w)} ${f(yb - h + w / 2)} V${f(yb)} Z`;
const ogiva = (x, yb, w, h) => `M${f(x)} ${f(yb)} V${f(yb - h + w * .8)} Q${f(x)} ${f(yb - h + w * .2)} ${f(x + w / 2)} ${f(yb - h)} Q${f(x + w)} ${f(yb - h + w * .2)} ${f(x + w)} ${f(yb - h + w * .8)} V${f(yb)} Z`;
const S = d => ({ d, c: 's' }), F = d => ({ d, c: 'f' }), O = d => ({ d, c: 'o' });
const linea = (d, c, w) => ({ d, c: '-', t: { c, w } });
const bordata = (d, w = 1.2) => ({ d, c: 's', t: { c: 'f', w } });
/* le onde dell'acqua: un filo ondulato da x0 a x1 */
const onda = (x0, x1, y, a = 2.2, p = 10) => { let d = `M${f(x0)} ${f(y)}`; for (let x = x0; x < x1; x += p) d += `q${f(p / 4)} ${f(-a)} ${f(p / 2)} 0q${f(p / 4)} ${f(a)} ${f(p / 2)} 0`; return d; };

/* ── le tre dell'anteprima: si leggono dal suo SVG ─────────────────────── */
function daSvg(svg) {
  const out = [];
  for (const m of svg.matchAll(/<path ([^>]*)\/>/g)) {
    const a = {}; for (const x of m[1].matchAll(/([\w-]+)="([^"]*)"/g)) a[x[1]] = x[2];
    const c = a.fill === '#000001' ? 's' : a.fill === '#000002' ? 'f' : '-';
    const forma = { d: a.d.replace(/\s+/g, ' ').trim(), c };
    if (a.stroke) forma.t = { c: a.stroke === '#000001' ? 's' : 'f', w: +a['stroke-width'] };
    out.push(forma);
  }
  return out;
}
const fuji = () => [O(tondo(134, 98, 34)), ...daSvg(sagomaFuji('#000001', '#000002'))];
const eiffel = () => daSvg(sagomaEiffel('#000001', '#000002'));
const colosseo = () => daSvg(sagomaColosseo('#000001', '#000002'));

/* ── le citta' ─────────────────────────────────────────────────────────── */
/* Londra: la torre dell'orologio (Elizabeth Tower) fra le due ali del
   Parlamento, coi pinnacoli */
function londra() {
  const pinnacolo = (x, y, w, h) => pol([[x, y + h], [x, y + 3], [x + w / 2, y - 3], [x + w, y + 3], [x + w, y + h]]);
  return [
    S(ret(18, 148, 68, 32)), S(pinnacolo(18, 138, 6, 12)), S(pinnacolo(40, 142, 4, 8)), S(pinnacolo(62, 142, 4, 8)), S(pinnacolo(80, 140, 6, 10)),
    S(ret(114, 154, 70, 26)), S(pinnacolo(114, 146, 6, 10)), S(pinnacolo(138, 148, 4, 8)), S(pinnacolo(160, 148, 4, 8)), S(pinnacolo(178, 144, 6, 12)),
    S(ret(89, 102, 22, 78)), S(ret(86, 74, 28, 28)), S(ret(89, 60, 22, 14)),
    S(pol([[86, 74], [89, 74], [87.5, 67]])), S(pol([[111, 74], [114, 74], [112.5, 67]])),
    S(pol([[87, 60], [113, 60], [100, 34]])), S(ret(99.3, 26, 1.4, 8)), S(ret(97.5, 28.6, 5, 1.4)),
    F(tondo(100, 88, 10.2)), S(ret(99.2, 81.6, 1.6, 6.4)), S(ret(100, 87.2, 6.6, 1.6)), S(tondo(100, 88, 1.5)),
    F(arcata(91.4, 72, 4.4, 9)), F(arcata(97.8, 72, 4.4, 9)), F(arcata(104.2, 72, 4.4, 9)),
    ...[112, 128, 144, 160].flatMap(y => [F(ret(93.4, y, 2.4, 11)), F(ret(104.2, y, 2.4, 11))]),
    ...[156, 166].flatMap(y => [26, 42, 58, 74].map(x => F(arcata(x, y, 4, 7)))),
    ...[162, 171].flatMap(y => [122, 138, 154, 170].map(x => F(arcata(x, y, 4, 6))))
  ];
}
/* Barcellona: la Sagrada Familia, le quattro torri della facciata a fuso
   e la torre di Gesu' dietro, la piu' alta, con la stella */
function barcellona() {
  const torre = (cx, cima, w) => {
    const b = 138, m = b - (b - cima) * .35;
    return `M${f(cx - w / 2)} ${f(b)} L${f(cx - w / 2)} ${f(m)} Q${f(cx - w / 2 + 1)} ${f(cima + 12)} ${f(cx - 1.3)} ${f(cima + 4)} L${f(cx + 1.3)} ${f(cima + 4)} Q${f(cx + w / 2 - 1)} ${f(cima + 12)} ${f(cx + w / 2)} ${f(m)} L${f(cx + w / 2)} ${f(b)} Z`;
  };
  const feritoie = (cx, cima) => [.22, .4, .58].map(k => F(ret(cx - 1, 138 - (138 - cima) * k - 6, 2, 6)));
  const stella = (cx, cy, r) => pol([...Array(8)].map((_, i) => { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * .38 : r; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }));
  return [
    S(torre(100, 38, 20)), S(stella(100, 32, 6.5)),
    ...[[58, 72], [80, 56], [120, 56], [142, 72]].flatMap(([x, c]) => [S(torre(x, c, 16)), S(tondo(x, c + 1.2, 2.8)), S(ret(x - .7, c - 6, 1.4, 6))]),
    S(ret(36, 136, 128, 44)),
    ...feritoie(100, 38), ...[[58, 72], [80, 56], [120, 56], [142, 72]].flatMap(([x, c]) => feritoie(x, c)),
    F(ogiva(88, 180, 24, 32)), F(ogiva(52, 180, 14, 21)), F(ogiva(134, 180, 14, 21)), F(tondo(100, 144, 3.6))
  ];
}
/* Amsterdam: cinque case sul canale, ognuna col suo frontone (a gradini, a
   campana, a collo, a punta), le finestre, la riva e l'acqua */
function amsterdam() {
  const out = [];
  const gradini = (x0, x1, cima) => { const c = (x0 + x1) / 2, w = x1 - x0, s = (118 - cima) / 4; return pol([[x0, 170], [x0, 118], [x0 + w * .1, 118], [x0 + w * .1, 118 - s], [x0 + w * .22, 118 - s], [x0 + w * .22, 118 - 2 * s], [x0 + w * .34, 118 - 2 * s], [x0 + w * .34, 118 - 3 * s], [c - 2.6, 118 - 3 * s], [c - 2.6, cima], [c + 2.6, cima], [c + 2.6, 118 - 3 * s], [x1 - w * .34, 118 - 3 * s], [x1 - w * .34, 118 - 2 * s], [x1 - w * .22, 118 - 2 * s], [x1 - w * .22, 118 - s], [x1 - w * .1, 118 - s], [x1 - w * .1, 118], [x1, 118], [x1, 170]]); };
  const campana = (x0, x1, cima) => { const c = (x0 + x1) / 2, w = x1 - x0; return `M${f(x0)} 170 V124 Q${f(x0)} 116 ${f(x0 + w * .16)} 114 Q${f(c - w * .2)} 112 ${f(c - w * .2)} ${f(cima + 8)} Q${f(c - w * .2)} ${f(cima)} ${f(c)} ${f(cima)} Q${f(c + w * .2)} ${f(cima)} ${f(c + w * .2)} ${f(cima + 8)} Q${f(c + w * .2)} 112 ${f(x1 - w * .16)} 114 Q${f(x1)} 116 ${f(x1)} 124 V170 Z`; };
  const collo = (x0, x1, cima) => { const c = (x0 + x1) / 2; return pol([[x0, 170], [x0, 116], [c - 7, 116], [c - 7, cima + 10], [c - 4, cima + 10], [c, cima], [c + 4, cima + 10], [c + 7, cima + 10], [c + 7, 116], [x1, 116], [x1, 170]]); };
  const punta = (x0, x1, cima) => pol([[x0, 170], [x0, 120], [(x0 + x1) / 2, cima], [x1, 120], [x1, 170]]);
  const case_ = [[24, 52, gradini, 88], [53, 78, campana, 96], [79, 108, collo, 84], [109, 134, punta, 94], [135, 164, gradini, 98], [165, 182, campana, 106]];
  case_.forEach(([a, b, g, c]) => out.push(S(g(a, b, c))));
  case_.forEach(([a, b, g, c]) => {
    const w = b - a, cx = (a + b) / 2, fw = Math.min(4.4, w * .17);
    [126, 139, 152].forEach(y => [cx - w * .24, cx + w * .24].forEach(x => out.push(F(ret(x - fw / 2, y, fw, 7)))));
    out.push(F(ret(cx - fw / 2, Math.max(c + 10, 106), fw, 6)));
  });
  out.push(F(arcata(90, 170, 7, 10)), S(ret(16, 170, 172, 3.4)), S(ret(-6, 174, 212, 6)), linea(onda(-4, 204, 177), 'f', .8));
  return out;
}
/* New York: l'Empire State a gradini con l'antenna, il Chrysler con la
   corona ad archi, e intorno i grattacieli con le file di finestre */
function newYork() {
  const out = [
    S(ret(12, 134, 22, 46)), S(ret(35, 112, 18, 68)), S(ret(43.4, 100, 1.2, 12)), S(ret(55, 124, 22, 56)),
    S(ret(80, 118, 40, 62)), S(ret(85, 98, 30, 20)), S(ret(89, 84, 22, 14)), S(ret(93, 70, 14, 14)), S(pol([[95, 70], [105, 70], [103, 64], [97, 64]])), S(ret(98.4, 48, 3.2, 16)), S(ret(99.4, 34, 1.2, 14)),
    S(ret(122, 130, 9, 50)), S(ret(132, 108, 20, 72)),
    ...[0, 1, 2, 3].map(i => S(`M${f(132 + 2 * i)} ${f(108 - 6 * i)} A${f(10 - 2 * i)} ${f(8 - 1.6 * i)} 0 0 1 ${f(152 - 2 * i)} ${f(108 - 6 * i)} Z`)),
    S(pol([[140.4, 86], [143.6, 86], [142, 58]])), S(ret(154, 120, 22, 60)), S(ret(177, 140, 18, 40))
  ];
  for (let k = 0; k < 6; k++) out.push(F(ret(84, 124 + 8 * k, 32, 1.4)));
  for (let k = 0; k < 2; k++) out.push(F(ret(88, 103 + 7 * k, 24, 1.2)));
  for (let k = 0; k < 7; k++) out.push(F(ret(135 + 2.6 * (k % 6), 114, 1.2, 60)));
  [[12, 22, 140], [55, 22, 130], [154, 22, 126], [177, 18, 146]].forEach(([x, w, y0]) => { for (let y = y0; y < 174; y += 8) out.push(F(ret(x + 3, y, w - 6, 1.4))); });
  return out;
}
/* Firenze: la cupola del Brunelleschi coi costoloni, il tamburo con gli
   occhi, la lanterna, e a sinistra il campanile di Giotto */
function firenze() {
  return [
    S(ret(24, 62, 18, 118)), S(ret(22, 58, 22, 4)), S(ret(44, 140, 140, 40)),
    S(ret(72, 112, 56, 28)), S('M70 114 C70 90 80 72 93 64 L107 64 C120 72 130 90 130 114 Z'),
    S(ret(94, 48, 12, 16)), S(pol([[93, 48], [107, 48], [100, 38]])), S(tondo(100, 36.2, 2)), S(ret(99.4, 27, 1.2, 7.6)), S(ret(97.6, 29.4, 4.8, 1.2)),
    F(ogiva(29, 96, 8, 18)), F(ogiva(29, 124, 8, 14)), F(ogiva(29.6, 150, 6.8, 10)), F(ret(27, 160, 12, 1.4)),
    F(tondo(86, 126, 4)), F(tondo(100, 126, 4)), F(tondo(114, 126, 4)), F(ret(97, 52, 2.2, 8)), F(ret(100.8, 52, 2.2, 8)),
    linea('M86 112 C86 94 90 78 96 66', 'f', 1.2), linea('M114 112 C114 94 110 78 104 66', 'f', 1.2), linea('M71 115 H129', 'f', 1),
    ...[56, 152, 168].map(x => F(tondo(x, 150, 3))), ...[66, 140, 176].map(x => F(ogiva(x - 3, 174, 6, 14)))
  ];
}
/* Venezia: il ponte di Rialto con l'arcata, le botteghe e il portico in
   cima, e sotto una gondola col gondoliere */
function venezia() {
  const out = [S('M10 146 Q100 82 190 146 L190 158 L10 158 Z'), S(ret(86, 92, 28, 22)), S(pol([[83, 92], [117, 92], [100, 78]]))];
  const ponte = t => [(1 - t) ** 2 * 10 + 2 * (1 - t) * t * 100 + t * t * 190, (1 - t) ** 2 * 146 + 2 * (1 - t) * t * 82 + t * t * 146];
  out.push(F('M34 158 Q100 106 166 158 Z'), F(arcata(94, 114, 12, 16)));
  [.16, .24, .32, .68, .76, .84].forEach(t => { const [x, y] = ponte(t); out.push(F(arcata(x - 1.8, y + 10, 3.6, 6.4))); });
  /* la gondola passa sotto l'arco, il gondoliere a poppa col remo */
  out.push(S('M58 154 C78 158.6 122 158.6 140 153 C143.6 152 145.6 149.6 146.4 146 L148.6 146.4 C148 150.6 145 154.6 140.6 156.4 C122 162 78 162 58 157.6 C55.6 157 54.4 155.6 54 153.6 L56.2 153.2 C56.6 153.8 57.2 154 58 154 Z'),
    S(pol([[146, 147], [150, 140.6], [151.6, 141.4], [148.2, 147.6]])), S(ret(61, 138, 3.2, 15)), S(tondo(62.6, 135.6, 2.2)), linea('M63 141 L76 160', 's', 1.1));
  out.push(linea(onda(-4, 204, 166, 1.8, 12), 's', 1), linea(onda(4, 196, 173, 1.8, 12), 's', 1));
  return out;
}
/* Atene: il Partenone sulla rocca, coi gradini, le otto colonne, la
   trabeazione e il frontone */
function atene() {
  const out = [S('M-6 180 L-6 166 C20 160 40 156 60 154 L140 154 C160 156 180 160 206 166 L206 180 Z'), S(ret(30, 146, 140, 7)), S(ret(34, 141, 132, 5)), S(ret(36, 106, 128, 35)), S(ret(32, 96, 136, 10)), S(pol([[32, 96], [168, 96], [100, 78]]))];
  for (let i = 0; i < 7; i++) out.push(F(ret(45 + i * 17, 110, 8, 31)));
  out.push(F(pol([[42, 94], [158, 94], [100, 82.6]])), linea('M30 146 H170', 'f', .8), linea('M34 141 H166', 'f', .8), linea('M32 101 H168', 'f', .8), linea('M28 153.4 H172', 'f', 1));
  return out;
}
/* Lisbona: la Torre di Belem sull'acqua, col bastione merlato, le
   garitte a cupola, la loggia ad archi e la terrazza in cima */
function lisbona() {
  const garitta = (x, y) => [S(ret(x, y, 10, 14)), S(`M${f(x - .6)} ${f(y)} Q${f(x + 5)} ${f(y - 11)} ${f(x + 10.6)} ${f(y)} Z`), S(ret(x + 4.4, y - 11, 1.2, 4))];
  const out = [S(ret(-6, 172, 212, 8)), S(ret(48, 136, 104, 36)), S(ret(72, 70, 56, 66)), ...garitta(42, 124), ...garitta(148, 124), ...garitta(66, 58), ...garitta(124, 58)];
  for (let x = 54; x < 146; x += 8) out.push(S(ret(x, 130, 4, 6)));
  for (let x = 80; x < 122; x += 8) out.push(S(ret(x, 64, 4, 6)));
  [78, 90, 102, 114].forEach(x => out.push(F(arcata(x, 104, 8, 13))));
  [58, 78, 115, 135].forEach(x => out.push(F(arcata(x, 164, 7, 12))));
  out.push(F(arcata(94, 92, 12, 10)), linea('M74 105.6 H126', 'f', 1), linea(onda(-4, 204, 176.4, 1.6, 12), 'f', .8));
  return out;
}
/* Praga: il Ponte Carlo con le arcate, le statue sul parapetto e la Torre
   del ponte della Citta' Vecchia col tetto gotico */
function praga() {
  const out = [S(ret(-6, 174, 212, 6)), S(ret(-6, 134, 170, 40)), S(ret(150, 84, 36, 90)), S(pol([[147, 84], [189, 84], [168, 46]])), S(pol([[146, 86], [151, 86], [148.5, 68]])), S(pol([[185, 86], [190, 86], [187.5, 68]]))];
  [16, 40, 64, 88, 112, 136].forEach(x => out.push(S(ret(x, 124, 2.6, 10)), S(tondo(x + 1.3, 122.4, 1.7))));
  [4, 42, 80, 118].forEach(x => out.push(F(arcata(x, 174, 30, 28))));
  [34, 72, 110].forEach(x => out.push(S(pol([[x + 2, 174], [x + 6, 174], [x + 4, 179]]))));
  out.push(F(arcata(160, 142, 16, 20)), F(ogiva(163, 112, 10, 14)), F(ogiva(156, 100, 5, 8)), F(ogiva(175, 100, 5, 8)), linea('M-6 138 H150', 'f', .8), linea('M150 89 H186', 'f', .8), linea(onda(-4, 204, 177, 1.4, 12), 'f', .8));
  return out;
}
/* Napoli: il Vesuvio col cratere e il Monte Somma accanto, e davanti un
   pino a ombrello */
function napoli() {
  return [
    S('M-6 180 C10 172 26 160 44 146 C56 136 64 126 74 120 C78 117 84 118 88 122 C92 126 96 124 102 116 C108 108 114 102 120 101 L126 104 L132 101 C140 102 148 110 158 122 C172 138 190 158 206 168 L206 180 Z'),
    bordata('M38 180 L41.6 180 C42.2 166 45 154 50.6 140.6 L48.4 139.8 C42.6 152 39.2 165 38 180 Z', 1),
    bordata('M22 142 C22 134 32 129 43 130.4 C49 126 62 126 68 131 C77 131 81 137 76.4 141.6 C72 145 28 146.4 22 142 Z', 1.2)
  ];
}

/* ── i paesi ───────────────────────────────────────────────────────────── */
/* Egitto: le tre piramidi di Giza col sole d'oro dietro */
function egitto() {
  return [
    O(tondo(150, 90, 18)),
    bordata(pol([[64, 180], [120, 96], [176, 180]]), 1.4), linea('M120 97 L134 180', 'f', 1),
    bordata(pol([[18, 180], [62, 120], [106, 180]]), 1.4), linea('M62 121 L72 180', 'f', 1),
    bordata(pol([[140, 180], [170, 140], [200, 180]]), 1.4), linea('M170 141 L177 180', 'f', 1)
  ];
}
/* Grecia: una chiesa bianca delle isole, con la cupola, la croce e il
   campanile a vela, fra i muretti a calce */
function grecia() {
  return [
    S('M12 180 V168 Q12 164 16 164 H54 Q58 164 58 168 V180 Z'), S('M142 180 V160 Q142 156 146 156 H186 Q190 156 190 160 V180 Z'),
    S(ret(58, 122, 84, 58)), S(ret(78, 112, 44, 10)), S('M74 114 A26 24 0 0 1 126 114 Z'), S(ret(99.2, 74, 1.6, 16)), S(ret(95.6, 79, 8.8, 1.6)),
    S(pol([[130, 122], [130, 98], [134, 94], [152, 94], [156, 98], [156, 122]])), S(ret(142.2, 84, 1.6, 10)), S(ret(139.2, 87, 7.6, 1.4)),
    F(arcata(133.4, 118, 8, 15)), F(arcata(144.6, 118, 8, 15)), S(tondo(137.4, 109.6, 1.8)), S(tondo(148.6, 109.6, 1.8)),
    F(arcata(92, 180, 16, 26)), F(arcata(68, 150, 8, 12)), F(arcata(124, 150, 8, 12)), linea('M78 115.6 H122', 'f', 1)
  ];
}
/* Islanda: un vulcano che fuma, con tre rivoli di lava d'oro */
function islanda() {
  return [
    S('M-6 180 C20 168 44 148 64 128 C72 120 78 112 84 108 L92 112 L100 108 L108 112 L116 108 C124 114 132 122 140 130 C160 148 182 166 206 174 L206 180 Z'),
    O('M92 113 C90 126 86 136 80 150 L82.4 150.8 C88 138 92 128 94.4 113.6 Z'), O('M104 113 C108 124 112 132 120 146 L122 145 C115 133 110 124 106 112.6 Z'), O('M99 113 C99 128 98 140 96 158 L98.4 158 C100 141 101 128 101.2 113 Z'),
    bordata('M94 106 C86 102 88 92 96 90 C92 82 98 72 106 74 C106 62 118 56 126 64 C134 60 142 68 136 76 C142 82 136 92 126 90 C124 98 112 100 108 96 C106 104 100 108 94 106 Z', 1.2)
  ];
}
/* Stati Uniti: il Golden Gate, le due torri a portale, i cavi e i tiranti */
function statiUniti() {
  const out = [S(ret(-6, 140, 212, 6))];
  [50, 136].forEach(x => out.push(S(ret(x, 70, 14, 110)), S(ret(x - 1, 67, 16, 3)), F(ret(x + 4, 78, 6, 12)), F(ret(x + 4, 96, 6, 14)), F(ret(x + 4, 116, 6, 14)), F(ret(x + 4, 150, 6, 30))));
  out.push(linea('M64 72 Q100 192 136 72', 's', 1.4), linea('M50 72 Q20 116 -6 128', 's', 1.4), linea('M150 72 Q180 116 206 128', 's', 1.4));
  let d = '';
  const q = (a, b, c, t) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c;
  for (let x = 69; x <= 131; x += 5) { const t = (x - 64) / 72; d += `M${f(x)} ${f(q(72, 192, 72, t))} L${f(x)} 140`; }
  for (let t = .12; t < 1; t += .14) { d += `M${f(q(50, 20, -6, t))} ${f(q(72, 116, 128, t))} L${f(q(50, 20, -6, t))} 140`; d += `M${f(q(150, 180, 206, t))} ${f(q(72, 116, 128, t))} L${f(q(150, 180, 206, t))} 140`; }
  out.push(linea(d, 's', .6), linea('M-6 143 H206', 'f', .8));
  return out;
}
/* Cina: la Muraglia sulla cresta delle colline, coi merli e due torri di
   guardia */
function cina() {
  const cresta = [[-6, 150], [14, 146, 34, 132, 52, 128], [70, 124, 84, 140, 100, 142], [118, 144, 134, 120, 152, 116], [170, 112, 188, 128, 206, 136]];
  let d = `M-6 180 L-6 150`;
  const punti = [];
  let p0 = [-6, 150];
  cresta.slice(1).forEach(c => { d += ` C${c.map(f).join(' ')}`; for (let t = 0; t <= 1; t += 1 / 40) { const u = 1 - t; punti.push([u ** 3 * p0[0] + 3 * u * u * t * c[0] + 3 * u * t * t * c[2] + t ** 3 * c[4], u ** 3 * p0[1] + 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t ** 3 * c[5]]); } p0 = [c[4], c[5]]; });
  d += ' L206 180 Z';
  const y = x => { let m = punti[0]; for (const p of punti) if (Math.abs(p[0] - x) < Math.abs(m[0] - x)) m = p; return m[1]; };
  const out = [S(d)];
  for (let x = -4; x < 204; x += 5.2) if (Math.abs(x - 52) > 10 && Math.abs(x - 152) > 10) out.push(S(ret(x, y(x + 1.3) - 4.2, 2.6, 4.6)));
  [[52, 128], [152, 116]].forEach(([x, yy]) => {
    out.push(S(ret(x - 8, yy - 20, 16, 24)));
    for (let k = 0; k < 4; k++) out.push(S(ret(x - 8 + k * 4.6, yy - 24, 2.6, 4.2)));
    out.push(F(arcata(x - 2.4, yy - 6, 4.8, 8)));
  });
  let lin = '';
  punti.forEach((p, i) => { lin += (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1] + 7.4); });
  out.push(linea(lin, 'f', 1));
  return out;
}
/* India: il Taj Mahal, la cupola a cipolla, il grande arco, le nicchie, i
   chioschi e i due minareti davanti */
function india() {
  const minareto = x => [S(ret(x, 82, 6, 84)), S(ret(x - 2, 104, 10, 2.4)), S(ret(x - 2, 130, 10, 2.4)), S(ret(x - 1, 74, 8, 8)), S(`M${f(x - 1.6)} 74 Q${f(x + 3)} 63 ${f(x + 7.6)} 74 Z`), S(ret(x + 2.5, 60, 1, 5))];
  const chiosco = x => [S(ret(x - 6, 104, 12, 10)), S(`M${f(x - 7)} 104 Q${f(x)} 92 ${f(x + 7)} 104 Z`), S(ret(x - .5, 90, 1, 4)), F(ret(x - 3.4, 106.4, 6.8, 7.6))];
  return [
    S(ret(14, 166, 172, 14)), ...minareto(22), ...minareto(172),
    S(ret(52, 114, 96, 52)), S(ret(80, 106, 40, 60)), ...chiosco(62), ...chiosco(138),
    S(ret(80, 98, 40, 8)), S('M78 98 C70 86 76 70 92 62 C97 59 99 54 100 48 C101 54 103 59 108 62 C124 70 130 86 122 98 Z'), S(ret(99.4, 36, 1.2, 13)), S(tondo(100, 36, 1.7)),
    F(ogiva(86, 160, 28, 42)), F(ogiva(58, 138, 12, 18)), F(ogiva(58, 162, 12, 18)), F(ogiva(130, 138, 12, 18)), F(ogiva(130, 162, 12, 18)),
    linea('M14 168.4 H186', 'f', 1)
  ];
}

/* ── la raccolta ───────────────────────────────────────────────────────── */
const COPPIE = [
  { id: 'vermiglio', nome: '#B9442C', sagoma: '#2A3A5E' },
  { id: 'senna', nome: '#1F3E66', sagoma: '#C0705A' },
  { id: 'oliva', nome: '#5E6B33', sagoma: '#B65A3A' },
  { id: 'notte', nome: '#2A3A5E', sagoma: '#C9962C' },
  { id: 'petrolio', nome: '#1F5C5A', sagoma: '#B8863C' },
  { id: 'bordeaux', nome: '#7A2E3A', sagoma: '#3E5A7A' }
];
/* nomi: come si puo' chiamare la meta nel nome del libro, nelle cinque
   lingue dell'app e in quella del posto; paese: il nome del paese in
   Natural Earth (world-atlas), come lo usa l'app */
const SAGOME = [
  ['parigi', 'citta', 'Parigi', ['parigi', 'paris', 'parís'], 'France', 48.8566, 2.3522, 'senna', eiffel],
  ['roma', 'citta', 'Roma', ['roma', 'rome'], 'Italy', 41.9028, 12.4964, 'oliva', colosseo],
  ['londra', 'citta', 'Londra', ['londra', 'london', 'londres'], 'United Kingdom', 51.5074, -0.1278, 'bordeaux', londra],
  ['barcellona', 'citta', 'Barcellona', ['barcellona', 'barcelona', 'barcelone'], 'Spain', 41.3874, 2.1686, 'vermiglio', barcellona],
  ['amsterdam', 'citta', 'Amsterdam', ['amsterdam', 'amesterdão', 'ámsterdam'], 'Netherlands', 52.3676, 4.9041, 'petrolio', amsterdam],
  ['new-york', 'citta', 'New York', ['new york', 'nueva york', 'nova iorque', 'nova york', 'manhattan', 'nyc'], 'United States of America', 40.7128, -74.006, 'notte', newYork],
  ['firenze', 'citta', 'Firenze', ['firenze', 'florence', 'florencia', 'florença'], 'Italy', 43.7696, 11.2558, 'oliva', firenze],
  ['venezia', 'citta', 'Venezia', ['venezia', 'venice', 'venecia', 'venise', 'veneza'], 'Italy', 45.4408, 12.3155, 'petrolio', venezia],
  ['atene', 'citta', 'Atene', ['atene', 'athens', 'atenas', 'athènes', 'athina', 'atene'], 'Greece', 37.9838, 23.7275, 'senna', atene],
  ['lisbona', 'citta', 'Lisbona', ['lisbona', 'lisbon', 'lisboa', 'lisbonne'], 'Portugal', 38.7223, -9.1393, 'vermiglio', lisbona],
  ['praga', 'citta', 'Praga', ['praga', 'prague', 'praha'], 'Czechia', 50.0755, 14.4378, 'bordeaux', praga],
  ['napoli', 'citta', 'Napoli', ['napoli', 'naples', 'nápoles', 'napoles'], 'Italy', 40.8518, 14.2681, 'vermiglio', napoli],
  ['giappone', 'paese', 'Giappone', ['giappone', 'japan', 'japón', 'japon', 'japão', 'nippon', 'nihon'], 'Japan', 36.2, 138.25, 'vermiglio', fuji],
  ['egitto', 'paese', 'Egitto', ['egitto', 'egypt', 'egipto', 'égypte', 'egito'], 'Egypt', 26.8, 30.8, 'notte', egitto],
  ['grecia', 'paese', 'Grecia', ['grecia', 'greece', 'grèce', 'grécia', 'hellas', 'ellada'], 'Greece', 39.07, 21.82, 'senna', grecia],
  ['islanda', 'paese', 'Islanda', ['islanda', 'iceland', 'islandia', 'islande', 'islândia'], 'Iceland', 64.96, -19.02, 'petrolio', islanda],
  ['stati-uniti', 'paese', 'Stati Uniti', ['stati uniti', 'usa', 'united states', 'estados unidos', 'états-unis', 'etats-unis', 'america'], 'United States of America', 39.8, -98.6, 'vermiglio', statiUniti],
  ['cina', 'paese', 'Cina', ['cina', 'china', 'chine'], 'China', 35.86, 104.2, 'bordeaux', cina],
  ['india', 'paese', 'India', ['india', 'inde', 'índia'], 'India', 20.6, 78.96, 'petrolio', india]
];
/* il nome della meta nelle lingue dell'app (it, en, es, fr, pt; il
   portoghese del Portogallo): e' un nome di posto, un dato come quelli che
   arrivano dalle mappe, non una frase dell'interfaccia */
const ETICHETTE = {
  parigi: ['Parigi', 'Paris', 'París', 'Paris', 'Paris'], roma: ['Roma', 'Rome', 'Roma', 'Rome', 'Roma'], londra: ['Londra', 'London', 'Londres', 'Londres', 'Londres'],
  barcellona: ['Barcellona', 'Barcelona', 'Barcelona', 'Barcelone', 'Barcelona'], amsterdam: ['Amsterdam', 'Amsterdam', 'Ámsterdam', 'Amsterdam', 'Amesterdão'],
  'new-york': ['New York', 'New York', 'Nueva York', 'New York', 'Nova Iorque'], firenze: ['Firenze', 'Florence', 'Florencia', 'Florence', 'Florença'],
  venezia: ['Venezia', 'Venice', 'Venecia', 'Venise', 'Veneza'], atene: ['Atene', 'Athens', 'Atenas', 'Athènes', 'Atenas'], lisbona: ['Lisbona', 'Lisbon', 'Lisboa', 'Lisbonne', 'Lisboa'],
  praga: ['Praga', 'Prague', 'Praga', 'Prague', 'Praga'], napoli: ['Napoli', 'Naples', 'Nápoles', 'Naples', 'Nápoles'], giappone: ['Giappone', 'Japan', 'Japón', 'Japon', 'Japão'],
  egitto: ['Egitto', 'Egypt', 'Egipto', 'Égypte', 'Egito'], grecia: ['Grecia', 'Greece', 'Grecia', 'Grèce', 'Grécia'], islanda: ['Islanda', 'Iceland', 'Islandia', 'Islande', 'Islândia'],
  'stati-uniti': ['Stati Uniti', 'United States', 'Estados Unidos', 'États-Unis', 'Estados Unidos'], cina: ['Cina', 'China', 'China', 'Chine', 'China'], india: ['India', 'India', 'India', 'Inde', 'Índia']
};
/* il punto piu' alto del disegno: l'app ci fa stare sotto il nome. Le
   curve si seguono (24 punti ciascuna), gli archi sono mezzi giri al
   massimo, piu' alti del loro raggio. */
function alto(forme) {
  let top = 180;
  for (const fm of forme) {
    const tok = fm.d.match(/[MmLlHhVvCcSsQqTtAaZz]|-?(?:\d+\.?\d*|\.\d+)/g) || [];
    let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0;
    const n = () => +tok[i++];
    const curva = (pp) => { for (let k = 0; k <= 24; k++) { const t = k / 24, u = 1 - t; const yy = pp.length === 3 ? u * u * pp[0] + 2 * u * t * pp[1] + t * t * pp[2] : u ** 3 * pp[0] + 3 * u * u * t * pp[1] + 3 * u * t * t * pp[2] + t ** 3 * pp[3]; top = Math.min(top, yy); } };
    while (i < tok.length) {
      if (/^[a-z]$/i.test(tok[i])) cmd = tok[i++];
      const r = cmd !== cmd.toUpperCase(), C = cmd.toUpperCase(), ox = r ? x : 0, oy = r ? y : 0;
      if (C === 'Z') { x = sx; y = sy; continue; }
      if (i >= tok.length || /^[a-z]$/i.test(tok[i])) continue;
      if (C === 'M' || C === 'L' || C === 'T') { x = ox + n(); y = oy + n(); if (C === 'M') { sx = x; sy = y; cmd = r ? 'l' : 'L'; } }
      else if (C === 'H') x = ox + n();
      else if (C === 'V') y = oy + n();
      else if (C === 'C') { n(); const y1 = oy + n(); n(); const y2 = oy + n(); x = ox + n(); const y3 = oy + n(); curva([y, y1, y2, y3]); y = y3; }
      else if (C === 'S') { n(); const y2 = oy + n(); x = ox + n(); const y3 = oy + n(); curva([y, y2, y3]); y = y3; }
      else if (C === 'Q') { n(); const y1 = oy + n(); x = ox + n(); const y2 = oy + n(); curva([y, y1, y2]); y = y2; }
      else if (C === 'A') { n(); const ry = n(); n(); n(); n(); const x2 = ox + n(), y2 = oy + n(); top = Math.min(top, Math.min(y, y2) - ry); x = x2; y = y2; }
      else i++;
      top = Math.min(top, y);
    }
  }
  return Math.floor(top);
}
const dati = {
  v: 1,
  coppie: COPPIE,
  sagome: SAGOME.map(([id, tipo, nome, nomi, paese, lat, lng, coppia, disegna]) => { const forme = disegna(), e = ETICHETTE[id]; return { id, tipo, nome, etichette: { it: e[0], en: e[1], es: e[2], fr: e[3], pt: e[4] }, nomi: [...new Set(nomi.concat(e.map(x => x.toLowerCase())))], paese, lat, lng, coppia, alto: alto(forme), forme }; })
};
const json = JSON.stringify(dati);

/* ── l'anteprima ───────────────────────────────────────────────────────── */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function disegno(sg, coppia) {
  const col = { s: coppia.sagoma, f: C.panna, o: C.oro, n: coppia.nome };
  return sg.forme.map(fm => `<path d="${esc(fm.d)}" fill="${fm.c === '-' ? 'none' : col[fm.c]}"${fm.t ? ` stroke="${col[fm.t.c]}" stroke-width="${fm.t.w}" stroke-linejoin="round"` : ''}/>`).join('');
}
const schede = dati.sagome.map(sg => {
  const cp = COPPIE.find(c => c.id === sg.coppia);
  return `<figure class="sagoma" id="${sg.id}">
  <svg viewBox="0 20 200 172" role="img" aria-label="${esc(`${sg.nome}: la sagoma, nei colori ${cp.id}`)}"><rect x="0" y="20" width="200" height="172" fill="${C.panna}"/>${disegno(sg, cp)}<line x1="0" y1="180.6" x2="200" y2="180.6" stroke="${C.inkSoft}" stroke-width=".35" stroke-dasharray="1.2 1.2"/></svg>
  <figcaption><b style="color:${cp.nome}">${esc(sg.nome)}</b> <span>${sg.tipo === 'citta' ? 'città' : 'paese'} · ${esc(cp.id)}</span></figcaption>
</figure>`;
}).join('\n');
const coppie = COPPIE.map(c => `<li><span class="pallino" style="background:${c.nome}"></span><span class="pallino" style="background:${c.sagoma}"></span> ${esc(c.id)}</li>`).join('');
const pagina = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#14110B">
<title>GeppGo · le sagome del Manifesto</title>
<!--
  ANTEPRIMA, non e' l'app: le sagome della copertina «Manifesto» del
  fotolibro, come stanno nel file dati/${FILE_DATI} che l'app
  scarica quando serve. Si rifa' con node test/fai-le-sagome.js, mai a mano.
  Ogni sagoma e' nel riquadro della copertina (200 mm di larghezza, la base
  a 180 mm, qui la riga tratteggiata), nei colori della sua coppia.
-->
<style>
@font-face{font-family:'Libro Fraunces';src:url('../caratteri/libro-fraunces-1.ttf') format('truetype');font-weight:600;font-display:swap}
@font-face{font-family:'Libro Jakarta';src:url('../caratteri/libro-jakarta-500-1.ttf') format('truetype');font-weight:500;font-display:swap}
:root{--panna:#F6EEDD;--ink:#1E1A12;--ink-soft:#5C5346;--oro-testo:#7A541E;--sx:calc(18px + env(safe-area-inset-left));--dx:calc(18px + env(safe-area-inset-right))}
*{box-sizing:border-box;margin:0;padding:0}
html{background:#E9DDC4;-webkit-text-size-adjust:100%}
body{max-width:960px;margin:0 auto;min-height:100vh;background:var(--panna);color:var(--ink);font-family:'Libro Jakarta',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;line-height:1.45;padding:28px var(--dx) 40px var(--sx)}
.occhiello{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--oro-testo)}
h1{font-family:'Libro Fraunces',Georgia,serif;font-weight:600;font-size:40px;line-height:1.05;margin-top:6px}
.nota{color:var(--ink-soft);margin-top:12px;max-width:40em}
.coppie{display:flex;flex-wrap:wrap;gap:8px 16px;list-style:none;margin-top:16px;font-size:13px;color:var(--ink-soft)}
.pallino{display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;margin-right:2px}
.griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:24px;margin-top:24px}
.sagoma svg{display:block;width:100%;height:auto;box-shadow:0 8px 20px rgba(30,26,18,.16)}
.sagoma figcaption{margin-top:8px;font-size:15px}
.sagoma figcaption b{font-family:'Libro Fraunces',Georgia,serif;font-weight:600;font-size:22px}
.sagoma figcaption span{font-size:13px;color:var(--ink-soft)}
.altre{margin-top:32px}
.altre a{display:inline-block;min-height:44px;line-height:44px;margin-right:16px;color:inherit}
</style>
</head>
<body>
<header>
  <p class="occhiello">Anteprima · il fotolibro</p>
  <h1>Le sagome del Manifesto</h1>
  <p class="nota">Diciannove sagome disegnate per GeppGo: dodici città e sette paesi. Piatte, nel colore della sagoma con i buchi del colore della carta, nel riquadro della copertina (la riga tratteggiata è la base). Chi fa il libro può cambiare la sagoma e la coppia di colori.</p>
  <ul class="coppie" aria-label="Le coppie di colori">${coppie}</ul>
</header>
<main class="griglia">
${schede}
</main>
<nav class="altre" aria-label="Le altre anteprime"><a href="copertine.html">Le copertine</a><a href="oggi-a.html">Oggi, chiaro</a><a href="luogo.html">La scheda di un posto</a></nav>
</body>
</html>
`;
const DOVE_DATI = path.join(RADICE, 'dati', FILE_DATI);
const DOVE_PAGINA = path.join(RADICE, 'anteprime', 'sagome.html');
if (require.main === module) {
  fs.mkdirSync(path.dirname(DOVE_DATI), { recursive: true });
  fs.writeFileSync(DOVE_DATI, json + '\n');
  fs.writeFileSync(DOVE_PAGINA, pagina);
  console.log('scritte ' + path.relative(RADICE, DOVE_DATI) + ' (' + Math.round(json.length / 1024) + ' KB, ' + dati.sagome.length + ' sagome) e ' + path.relative(RADICE, DOVE_PAGINA));
}
module.exports = { dati, json, pagina, FILE_DATI };
