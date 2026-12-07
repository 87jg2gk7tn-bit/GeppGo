#!/usr/bin/env node
/* LE PAGINE DENTRO IL FOTOLIBRO, NELLO STILE DELLA COPERTINA (dicembre 2026):
   scrive anteprime/interni-libro.html. Per ognuno dei cinque stili delle
   copertine (Mappa d'oro, Biglietto, Passaporto, Manifesto, La tua foto) la
   copertina e due doppie pagine di esempio: un giorno (il 14, da Kyoto a
   Nara) e una pagina di foto. Coi dati del Giappone delle anteprime delle
   copertine, in SVG con le misure in millimetri (la doppia pagina: 40 x 20
   cm), coi caratteri del PDF del libro. Le copertine sono quelle di
   fai-le-copertine.js, uguali; «La tua foto» e' quella dell'app.
   La pagina si rifa' da qui, non si cambia a mano:
   node test/fai-gli-interni.js (la prova-copertine controlla che sia
   uguale a quella che questo file scrive). */
const fs = require('fs');
const path = require('path');
const K = require('./fai-le-copertine.js');
const { C, f, esc, T, percorso, tondo, stampa, nastro, denti, adesivo, copertina, etichetta, onde, MAP, CRED, FOTO, PERIODO, GENTE, FRASE, icona, timbro, oro, oroT } = K;
const RADICE = path.join(__dirname, '..');

/* ── i dati ──────────────────────────────────────────────────────────── */
/* il giorno: il 14 di 15, da Kyoto a Nara, col treno delle 9:12 */
const G = { n: 14, di: 15, data: 'GIOVEDÌ 20 AGOSTO', breve: '20 AGO', da: 'Kyoto', a: 'Nara', frase: 'il giorno dei cervi' };
const TAPPE = [
  { ora: '07:00', nome: 'Fushimi Inari', nota: 'all\'alba, senza nessuno' },
  { ora: '09:12', nome: 'Treno per Nara', nota: 'JR Nara Line, binario 8' },
  { ora: '10:05', nome: 'Parco di Nara', nota: 'i cervi si inchinano' },
  { ora: '11:30', nome: 'Tōdai-ji', nota: 'il Buddha grande' },
  { ora: '15:00', nome: 'Kasuga-taisha', nota: 'tremila lanterne' }
];
/* la pagina di foto: gli ultimi giorni, da Kyoto a Osaka */
const FF = [
  { k: 'kiyomizu', nome: 'Kiyomizu-dera', dove: 'KYOTO', data: '16 AGO', nota: 'la terrazza di legno' },
  { k: 'bambu', nome: 'Arashiyama', dove: 'KYOTO', data: '17 AGO', nota: 'il bosco di bambù' },
  { k: 'inari', nome: 'Fushimi Inari', dove: 'KYOTO', data: '20 AGO', nota: 'mille torii' },
  { k: 'nara', nome: 'Tōdai-ji', dove: 'NARA', data: '20 AGO', nota: 'un cervo al tempio' },
  { k: 'osaka', nome: 'Dōtonbori', dove: 'OSAKA', data: '21 AGO', nota: 'l\'ultima sera' }
];
const VERMIGLIO = '#B4472F';
/* la coppia di colori del Manifesto del Giappone (quella della copertina) */
const ROSSO = '#B9442C', NAVY = '#2A3A5E';
/* i colori d'accento di «La tua foto», presi dalla foto di copertina (la
   pagoda rossa e il cielo sopra il Fuji): nell'app li ricava la foto */
const ACC = { rosso: '#C9553B', cielo: '#7FA6CE', rossoChiaro: '#F2AE97', cieloChiaro: '#BCD5EC' };

/* ── pezzi comuni ─────────────────────────────────────────────────────── */
/* la doppia pagina: 400 x 200 mm, la piega in mezzo */
const doppiaSvg = (id, etichettaTxt, corpo, extra = '') => copertina(id, etichettaTxt, corpo, extra +
  `<linearGradient id="piega" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.ink}" stop-opacity="0"/><stop offset=".5" stop-color="${C.ink}" stop-opacity=".12"/><stop offset="1" stop-color="${C.ink}" stop-opacity="0"/></linearGradient>`, '0 0 400 200');
const piega = () => `<rect x="185" width="30" height="200" fill="url(#piega)"/>`;
const carta = (col = C.carta) => `<rect width="400" height="200" fill="${col}"/><rect width="400" height="200" filter="url(#grana)"/>`;
const numeri = (a, b, col = C.inkSoft) => T(14, 193, 3.2, 'f-txt', String(a), `fill="${col}"`) + T(386, 193, 3.2, 'f-txt', String(b), `text-anchor="end" fill="${col}"`);
const occhiello = (x, y, testo, col = C.oroTesto, anc = 'start') => etichetta(x, y, 3.2, testo, col, anc, '.2em');
/* il cerchio d'oro fatto a mano attorno a un'ora (come nel biglietto di Oggi) */
const cerchiata = (cx, cy, w, h) => `<path d="M${f(cx - w / 2)} ${f(cy + h * .1)} C${f(cx - w / 2 - 1)} ${f(cy - h / 2 - 1)} ${f(cx + w / 3)} ${f(cy - h / 2 - 1.4)} ${f(cx + w / 2)} ${f(cy - h * .1)} C${f(cx + w / 2 + 1)} ${f(cy + h / 2 + .6)} ${f(cx - w / 3)} ${f(cy + h / 2 + 1)} ${f(cx - w / 2 + 1)} ${f(cy - h * .2)}" fill="none" stroke="${C.oro}" stroke-width=".8" stroke-linecap="round"/>`;
/* un numero in un tondo d'oro (la tappa sulla cartina e nella legenda) */
const numeroOro = (cx, cy, n, r = 3) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${C.oro}" stroke="${C.ink}" stroke-width=".4"/>` +
  T(cx, cy + r * .42, r * 1.1, 'f-txt-b', String(n), `text-anchor="middle" fill="${C.ink}"`);
/* un treno visto di lato, piccolo */
const treno = (x, y, s = 1, col = C.ink) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><path d="M-6 2 L-6 -2.4 Q-6 -4 -4.2 -4 L4 -4 Q7.4 -4 7.4 -.6 L7.4 2 Z" fill="${C.oro}" stroke="${col}" stroke-width=".45" stroke-linejoin="round"/>` +
  `<path d="M-4.4 -2.4 H-1.6 M.4 -2.4 H3.2" stroke="${col}" stroke-width=".45" stroke-linecap="round"/><circle cx="-3.4" cy="2.6" r="1" fill="${C.carta}" stroke="${col}" stroke-width=".4"/><circle cx="4" cy="2.6" r="1" fill="${C.carta}" stroke="${col}" stroke-width=".4"/></g>`;

/* ═════ a. MAPPA D'ORO ═══════════════════════════════════════════════════
   Carta panna, la cartina disegnata di ogni giorno col percorso d'oro a
   curve morbide e i tondi con le foto, come in copertina. */
function mappaGiorno() {
  const R = { x: 12, y: 64, w: 176, h: 124 };
  /* le tappe sulla cartina: illustrata, non in scala (il treno fa trenta
     chilometri, le tre tappe di Nara stanno in uno): le distanze vere si
     stringono, l'ordine e i versi restano */
  const P = [[58, 112], [34, 86], [124, 150], [150, 126], [168, 160]];
  const nomi = [[64, 120.5, 'start'], [40, 82.4, 'start'], [118, 145.2, 'end'], [156, 122.4, 'start'], [168, 170, 'middle']];
  const colline = (cx, cy, rr) => rr.map(([rx, ry]) => `<path d="M${f(cx - rx)} ${f(cy)} Q${f(cx - rx * .9)} ${f(cy - ry)} ${f(cx)} ${f(cy - ry)} Q${f(cx + rx * 1.05)} ${f(cy - ry * .9)} ${f(cx + rx)} ${f(cy + ry * .1)} Q${f(cx + rx * .8)} ${f(cy + ry)} ${f(cx)} ${f(cy + ry * .9)} Q${f(cx - rx * 1.1)} ${f(cy + ry * .8)} ${f(cx - rx)} ${f(cy)} Z" fill="none" stroke="#E0CB9E" stroke-width=".5"/>`).join('');
  const rosa = `<g transform="translate(176 80)"><circle r="6" fill="${C.carta}" stroke="${C.ink}" stroke-width=".35"/><path d="M0 -5 L1.4 0 L0 5 L-1.4 0 Z" fill="${C.oro}" stroke="${C.ink}" stroke-width=".35"/>` + T(0, -7.4, 2.8, 'f-txt-b', 'N', `text-anchor="middle" fill="${C.ink}"`) + `</g>`;
  const cartina = `<clipPath id="cartina"><rect x="${R.x}" y="${R.y}" width="${R.w}" height="${R.h}" rx="3"/></clipPath>` +
    `<rect x="${R.x}" y="${R.y}" width="${R.w}" height="${R.h}" rx="3" fill="#F3E7CC" filter="url(#ombra)"/>` +
    `<g clip-path="url(#cartina)">` +
    colline(96, 98, [[34, 18], [24, 12], [13, 6]]) + colline(70, 168, [[30, 14], [18, 8]]) + colline(176, 104, [[22, 14], [12, 7]]) +
    /* il fiume */
    `<path d="M8 136 C34 128 62 148 90 138 S140 112 192 120" fill="none" stroke="${C.mare}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M8 136 C34 128 62 148 90 138 S140 112 192 120" fill="none" stroke="${C.mareScuro}" stroke-width=".4" stroke-linecap="round" opacity=".8"/>` +
    /* la ferrovia, coi traversini, sotto il percorso */
    `<path d="M34 86 C60 96 92 120 124 150" fill="none" stroke="${C.ink}" stroke-width=".4" stroke-opacity=".55"/>` +
    `<path d="M34 86 C60 96 92 120 124 150" fill="none" stroke="${C.ink}" stroke-width="1.6" stroke-opacity=".4" stroke-dasharray=".35 2.4"/>` +
    percorso(P, { piega: .2, largo: 1.4, trattini: '2.8 1.9' }) +
    T(78, 106, 2.8, 'f-txt-b', 'JR NARA LINE · 45 MIN', `fill="${C.oroTesto}" letter-spacing=".12em" transform="rotate(32 78 106)"`) +
    tondo('t2', P[2], [94, 170], 13, 'nara') +
    P.map((p, i) => numeroOro(p[0], p[1], i + 1)).join('') +
    nomi.map(([x, y, anc], i) => T(x, y, 3.1, 'f-txt-b', TAPPE[i].nome, `fill="${C.ink}" text-anchor="${anc}"`) + T(x, y + 4.4, 3.4, 'f-tit', TAPPE[i].ora, `fill="${C.oroTesto}" text-anchor="${anc}"`)).join('') +
    rosa + `</g>` +
    `<rect x="${R.x}" y="${R.y}" width="${R.w}" height="${R.h}" rx="3" fill="none" stroke="${C.ink}" stroke-width=".35"/>`;
  const legenda = TAPPE.map((t, i) => {
    const y = 132 + i * 12.4;
    return numeroOro(224, y - 1.4, i + 1, 2.8) + T(232, y, 4.6, 'f-tit', t.ora, `fill="${C.ink}"`) +
      T(250, y - .6, 3.8, 'f-txt-b', t.nome, `fill="${C.ink}"`) + T(250, y + 3.8, 3.2, 'f-cor', t.nota, `fill="${C.oroFrase}"`);
  }).join('');
  const corpo = carta() + piega() +
    occhiello(14, 18, `GIORNO ${G.n} DI ${G.di} · ${G.data}`) +
    T(12, 44, 28, 'f-tit', G.a, `fill="${C.ink}"`) +
    T(14, 55, 6.2, 'f-cor', 'da Kyoto, col treno delle nove e dodici', `fill="${C.oroFrase}"`) +
    cartina +
    /* destra: la foto del giorno in un tondo grande, e la legenda */
    `<circle cx="300" cy="62" r="${f(42 + 1.6)}" fill="${C.bianco}" filter="url(#ombra)"/>` +
    `<clipPath id="grande"><circle cx="300" cy="62" r="42"/></clipPath>` +
    `<image href="${FOTO.inari}" x="258" y="20" width="84" height="84" preserveAspectRatio="xMidYMid slice" clip-path="url(#grande)"/>` +
    numeroOro(334, 96, 1, 3.4) +
    T(300, 120, 8, 'f-cor', G.frase, `text-anchor="middle" fill="${C.oroFrase}"`) +
    legenda + numeri(26, 27);
  return doppiaSvg('mappa-giorno', `Mappa d'oro, un giorno: il giorno ${G.n}, da Kyoto a Nara, con la cartina disegnata, il percorso d'oro, le tappe numerate e i tondi con le foto`, corpo);
}
function mappaFoto() {
  /* il Giappone in un tondo, col punto su Kyoto: dove siamo */
  const k = .2, kc = MAP.citta.Kyoto;
  const dove = `<clipPath id="dove"><circle cx="38" cy="166" r="20"/></clipPath>` +
    `<circle cx="38" cy="166" r="21.2" fill="${C.bianco}" filter="url(#ombra)"/>` +
    `<g clip-path="url(#dove)"><rect x="18" y="146" width="40" height="40" fill="${C.mare}"/>` +
    `<g transform="translate(18 146) scale(${k})"><path d="${MAP.d}" fill="${C.carta}" stroke="${C.ink}" stroke-width="${f(.35 / k)}" stroke-linejoin="round"/></g>` +
    `<circle cx="${f(18 + kc[0] * k)}" cy="${f(146 + kc[1] * k)}" r="1.8" fill="${C.oro}" stroke="${C.ink}" stroke-width=".4"/></g>`;
  const pp = [[258, 64, 30, 'bambu'], [346, 50, 22, 'inari'], [286, 148, 26, 'nara'], [360, 142, 23, 'osaka']];
  const corpo = carta() + piega() +
    occhiello(14, 18, 'KYOTO, NARA E OSAKA · 16–21 AGOSTO') +
    percorso([[150, 96], ...pp.map(([x, y]) => [x, y])], { piega: .2, largo: 1.3, trattini: '2.8 1.9' }) +
    `<circle cx="100" cy="96" r="${f(56 + 1.8)}" fill="${C.bianco}" filter="url(#ombra)"/>` +
    `<clipPath id="kiyo"><circle cx="100" cy="96" r="56"/></clipPath>` +
    `<image href="${FOTO.kiyomizu}" x="44" y="40" width="112" height="112" preserveAspectRatio="xMidYMid slice" clip-path="url(#kiyo)"/>` +
    T(100, 165, 7, 'f-tit', FF[0].nome, `text-anchor="middle" fill="${C.ink}"`) +
    T(100, 172.4, 4.4, 'f-cor', FF[0].nota, `text-anchor="middle" fill="${C.oroFrase}"`) +
    etichetta(100, 179, 2.8, `${FF[0].dove} · ${FF[0].data}`, C.oroTesto, 'middle', '.18em') +
    dove +
    pp.map(([x, y, r, k2], i) => {
      const ff = FF.find(z => z.k === k2);
      return `<circle cx="${x}" cy="${y}" r="${f(r + 1.4)}" fill="${C.bianco}" filter="url(#ombra)"/><clipPath id="p${i}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>` +
        `<image href="${FOTO[k2]}" x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" preserveAspectRatio="xMidYMid slice" clip-path="url(#p${i})"/>` +
        T(x, y + r + 6.6, 4.4, 'f-tit', ff.nome, `text-anchor="middle" fill="${C.ink}"`) + etichetta(x, y + r + 11, 2.6, `${ff.dove} · ${ff.data}`, C.oroTesto, 'middle', '.16em');
    }).join('') + numeri(30, 31);
  return doppiaSvg('mappa-foto', 'Mappa d\'oro, una pagina di foto: le foto in tondi di misure diverse, legate dal percorso d\'oro, coi nomi e le date, e il Giappone in un tondo col punto su Kyoto', corpo);
}

/* ═════ b. BIGLIETTO ══════════════════════════════════════════════════════
   Ogni giorno si apre come un biglietto con lo strappo («DA Kyoto A Nara»,
   l'ora, i posti), le foto sono tagliandi, e i timbri di convalida. */
/* il timbro di convalida: rettangolare, col doppio bordo */
function convalida(cx, cy, rot, righe) {
  const w = 52, h = 22;
  return `<g transform="rotate(${rot} ${f(cx)} ${f(cy)})" opacity=".88"><rect x="${f(cx - w / 2)}" y="${f(cy - h / 2)}" width="${w}" height="${h}" rx="1.6" fill="none" stroke="${VERMIGLIO}" stroke-width=".9"/>` +
    `<rect x="${f(cx - w / 2 + 1.6)}" y="${f(cy - h / 2 + 1.6)}" width="${w - 3.2}" height="${h - 3.2}" rx="1" fill="none" stroke="${VERMIGLIO}" stroke-width=".45"/>` +
    T(cx, cy - 2, 4.4, 'f-txt-b', righe[0], `text-anchor="middle" fill="${VERMIGLIO}" letter-spacing=".22em"`) +
    T(cx, cy + 3.4, 2.9, 'f-txt-b', righe[1], `text-anchor="middle" fill="${VERMIGLIO}" letter-spacing=".12em"`) +
    T(cx, cy + 7.4, 2.6, 'f-txt-b', righe[2], `text-anchor="middle" fill="${VERMIGLIO}" letter-spacing=".12em"`) + `</g>`;
}
/* il timbro tondo, con la scritta in giro */
function timbroTondo(id, cx, cy, rot, giro, centro, sotto) {
  return `<g transform="rotate(${rot} ${f(cx)} ${f(cy)})" opacity=".88">` +
    `<circle cx="${f(cx)}" cy="${f(cy)}" r="16" fill="none" stroke="${VERMIGLIO}" stroke-width=".9"/><circle cx="${f(cx)}" cy="${f(cy)}" r="12" fill="none" stroke="${VERMIGLIO}" stroke-width=".5"/>` +
    `<path id="${id}" d="M${f(cx)} ${f(cy)} m-14 0 a14 14 0 1 1 28 0 a14 14 0 1 1 -28 0" fill="none"/>` +
    `<text font-size="2.8" class="f-txt-b" fill="${VERMIGLIO}"><textPath href="#${id}" textLength="86" lengthAdjust="spacing">${esc(giro)}</textPath></text>` +
    T(cx, cy + 2.6, 8, 'f-tit', centro, `text-anchor="middle" fill="${VERMIGLIO}"`) +
    T(cx, cy + 7.2, 2.4, 'f-txt-b', sotto, `text-anchor="middle" fill="${VERMIGLIO}" letter-spacing=".14em"`) + `</g>`;
}
/* un tagliando con la foto: le tacche sui lati alla riga dello strappo,
   sotto lo strappo il numero, il posto e l'ora */
function tagliando(id, x, y, w, h, foto, rot, numero, nome, ora, pos = 'xMidYMid') {
  const yp = y + h - 15, r = 2.6;
  const forma = `M${f(x)} ${f(y)} H${f(x + w)} V${f(yp - r)} A${r} ${r} 0 0 0 ${f(x + w)} ${f(yp + r)} V${f(y + h)} H${f(x)} V${f(yp + r)} A${r} ${r} 0 0 0 ${f(x)} ${f(yp - r)} Z`;
  return `<g transform="rotate(${rot} ${f(x + w / 2)} ${f(y + h / 2)})">` +
    `<path d="${forma}" fill="${C.carta}" stroke="${C.ink}" stroke-opacity=".22" stroke-width=".35" filter="url(#ombra)"/>` +
    `<clipPath id="${id}"><rect x="${f(x + 3)}" y="${f(y + 3)}" width="${f(w - 6)}" height="${f(yp - y - 6)}"/></clipPath>` +
    `<image href="${FOTO[foto]}" x="${f(x + 3)}" y="${f(y + 3)}" width="${f(w - 6)}" height="${f(yp - y - 6)}" preserveAspectRatio="${pos} slice" clip-path="url(#${id})"/>` +
    `<line x1="${f(x + 4)}" y1="${f(yp)}" x2="${f(x + w - 4)}" y2="${f(yp)}" stroke="${C.inkSoft}" stroke-width=".5" stroke-dasharray="1.3 1.3"/>` +
    etichetta(x + 5, yp + 5.6, 2.5, numero, C.oroTesto, 'start', '.16em') +
    T(x + 5, yp + 11.2, 3.8, 'f-txt-b', nome, `fill="${C.ink}"`) +
    T(x + w - 5, yp + 11.2, 4.6, 'f-tit', ora, `text-anchor="end" fill="${C.ink}"`) + `</g>`;
}
function bigliettoGiorno() {
  const orario = TAPPE.map((t, i) => {
    const y = 148 + i * 8.8;
    return T(16, y, 4.6, 'f-tit', t.ora, `fill="${C.ink}"`) +
      `<line x1="31" y1="${f(y - 1)}" x2="${f(i === 1 ? 88 : 64)}" y2="${f(y - 1)}" stroke="${C.inkSoft}" stroke-width=".35" stroke-dasharray=".4 1.4" stroke-linecap="round"/>` +
      T(i === 1 ? 90 : 66, y, 3.6, 'f-txt-b', t.nome, `fill="${C.ink}"`) +
      (i === 1 ? treno(84 - 6, y - 2.2, .55) : '') +
      T(186, y, 3.2, 'f-cor', t.nota, `text-anchor="end" fill="${C.oroFrase}"`);
  }).join('');
  const biglietto = `<g transform="rotate(-1.4 100 74)">` +
    `<path d="M17 26 H131.4 A4.6 4.6 0 0 0 140.6 26 H183 Q186 26 186 29 V119 Q186 122 183 122 H140.6 A4.6 4.6 0 0 0 131.4 122 H17 Q14 122 14 119 V29 Q14 26 17 26 Z" fill="${C.carta}" stroke="${C.ink}" stroke-opacity=".25" stroke-width=".35" filter="url(#ombra)"/>` +
    `<line x1="136" y1="32" x2="136" y2="116" stroke="${C.inkSoft}" stroke-width=".5" stroke-dasharray="1.4 1.4"/>` +
    etichetta(22, 38, 3, 'BIGLIETTO DEL GIORNO', C.oroTesto, 'start', '.22em') +
    etichetta(22, 50, 2.9, 'DA', C.inkSoft) + T(22, 63, 12, 'f-tit', G.da, `fill="${C.ink}"`) +
    etichetta(86, 50, 2.9, 'A', C.inkSoft) + T(86, 63, 12, 'f-tit', G.a, `fill="${C.ink}"`) +
    `<path d="M63 59 Q73 46 83 57" fill="none" stroke="${C.oro}" stroke-width="1" stroke-dasharray="2 1.5" stroke-linecap="round"/>` + treno(73, 49.4, .5) +
    etichetta(22, 80, 2.8, 'PARTENZA', C.inkSoft) + T(22, 87.4, 4.6, 'f-txt-b', '09:12', `fill="${C.ink}" letter-spacing=".06em"`) +
    etichetta(56, 80, 2.8, 'ARRIVO', C.inkSoft) + T(56, 87.4, 4.6, 'f-txt-b', '09:57', `fill="${C.ink}" letter-spacing=".06em"`) +
    etichetta(90, 80, 2.8, 'POSTI', C.inkSoft) + T(90, 87.4, 4.6, 'f-txt-b', '6', `fill="${C.ink}" letter-spacing=".06em"`) +
    etichetta(22, 100, 2.8, 'TRENO', C.inkSoft) + T(22, 107, 4.2, 'f-txt-b', 'JR Nara Line · binario 8', `fill="${C.ink}"`) +
    etichetta(22, 116.4, 2.6, 'CLASSE AMICI · 6 IN VIAGGIO', C.oroTesto, 'start', '.16em') +
    etichetta(161, 40, 2.8, 'GIORNO', C.inkSoft, 'middle') + T(161, 62, 20, 'f-tit', String(G.n), `text-anchor="middle" fill="${C.ink}"`) +
    etichetta(161, 70.4, 2.8, `DI ${G.di}`, C.inkSoft, 'middle') +
    T(161, 92, 7, 'f-tit', '09:12', `text-anchor="middle" fill="${C.ink}"`) + cerchiata(161, 89.6, 22, 11) +
    etichetta(161, 108, 2.8, G.breve + ' 2026', C.oroTesto, 'middle', '.14em') + `</g>`;
  const corpo = `<rect width="400" height="200" fill="${C.panna}"/><rect width="400" height="200" filter="url(#grana)"/>` + piega() +
    occhiello(14, 16, `GIORNO ${G.n} DI ${G.di} · ${G.data}`) +
    biglietto + convalida(114, 126, 9, ['CONVALIDATO', '20 AGO 2026 · 09:06', 'STAZIONE DI KYOTO']) +
    etichetta(16, 139, 3, 'ORARIO DEL GIORNO', C.oroTesto, 'start', '.2em') + orario +
    /* destra: le foto come tagliandi */
    tagliando('b1', 214, 16, 96, 82, 'inari', -3, 'N° 014·1', 'Fushimi Inari', '07:00') +
    tagliando('b2', 222, 106, 94, 80, 'nara', 3, 'N° 014·3', 'Parco di Nara', '10:05') +
    /* un tagliando senza foto: l'ingresso al tempio */
    `<g transform="rotate(3 354 50)"><path d="M322 30 H386 V46.4 A2.6 2.6 0 0 0 386 51.6 V70 H322 V51.6 A2.6 2.6 0 0 0 322 46.4 Z" fill="${C.carta}" stroke="${C.ink}" stroke-opacity=".22" stroke-width=".35" filter="url(#ombra)"/>` +
    `<line x1="326" y1="49" x2="382" y2="49" stroke="${C.inkSoft}" stroke-width=".5" stroke-dasharray="1.3 1.3"/>` +
    etichetta(327, 37, 2.5, 'INGRESSO · N° 014·4', C.oroTesto, 'start', '.16em') + T(327, 44.4, 5.4, 'f-tit', 'Tōdai-ji', `fill="${C.ink}"`) +
    etichetta(327, 57, 2.5, 'ADULTI', C.inkSoft) + T(327, 64, 4.4, 'f-txt-b', '6', `fill="${C.ink}"`) +
    T(381, 64, 4.6, 'f-tit', '11:30', `text-anchor="end" fill="${C.ink}"`) + `</g>` +
    timbroTondo('giro1', 350, 116, -12, 'NARA · 20 AGOSTO 2026 · CONVALIDATO · ', '14', 'GIORNO') +
    T(386, 186, 6, 'f-cor', G.frase, `text-anchor="end" fill="${C.oroFrase}"`) + numeri(26, 27);
  return doppiaSvg('biglietto-giorno', `Biglietto, un giorno: il biglietto del giorno ${G.n} da Kyoto a Nara con lo strappo, l'ora cerchiata e il timbro di convalida, l'orario del giorno e le foto come tagliandi`, corpo);
}
function bigliettoFoto() {
  const corpo = `<rect width="400" height="200" fill="${C.panna}"/><rect width="400" height="200" filter="url(#grana)"/>` + piega() +
    occhiello(14, 16, 'KYOTO, NARA E OSAKA · 16–21 AGOSTO') +
    tagliando('f1', 18, 24, 78, 124, 'kiyomizu', -2.4, 'N° 0201 · KYOTO', 'Kiyomizu-dera', '08:10') +
    tagliando('f2', 104, 34, 78, 128, 'bambu', 3, 'N° 0202 · KYOTO', 'Arashiyama', '07:20') +
    tagliando('f3', 216, 20, 100, 82, 'inari', 2, 'N° 0203 · KYOTO', 'Fushimi Inari', '07:00') +
    tagliando('f4', 292, 106, 92, 80, 'nara', -3, 'N° 0204 · NARA', 'Tōdai-ji', '11:30') +
    tagliando('f5', 222, 108, 62, 84, 'osaka', -2, 'N° 0205 · OSAKA', 'Dōtonbori', '21:40') +
    convalida(80, 168, -8, ['VALIDO', 'KYOTO · 13–20 AGO', 'SEI PASSEGGERI']) +
    timbroTondo('giro2', 372, 40, 14, 'GIAPPONE · AGOSTO 2026 · GEPPGO · ', '15', 'GIORNI') +
    T(150, 186, 6, 'f-cor', 'un tagliando per ogni ricordo', `text-anchor="middle" fill="${C.oroFrase}"`) + numeri(30, 31);
  return doppiaSvg('biglietto-foto', 'Biglietto, una pagina di foto: le foto come tagliandi numerati con lo strappo, il posto e l\'ora, e due timbri di convalida', corpo);
}

/* ═════ c. PASSAPORTO ═════════════════════════════════════════════════════
   Le pagine come i fogli dei visti, con la trama di sicurezza leggera e un
   timbro dorato per ogni citta' e giorno; le pagine che aprono un giorno
   hanno il blu notte della copertina. */
const VISTO = '#F4F0E4', TRAMA = '#D3DCE2', MICRO = '#8A99A5';
/* la trama di sicurezza: onde sottili e una rosetta, sulla pagina x0..x0+200 */
function trama(x0) {
  let onde2 = '';
  for (let y = 8; y < 196; y += 3.4) {
    let d = `M${f(x0)} ${f(y)}`;
    for (let x = 0; x < 200; x += 10) d += `q2.5 -1.1 5 0 t5 0`;
    onde2 += d;
  }
  let rosetta = '';
  for (let a = 0; a < 180; a += 15) rosetta += `<ellipse cx="${x0 + 100}" cy="104" rx="46" ry="15" fill="none" stroke="#E3D5AE" stroke-width=".3" transform="rotate(${a} ${x0 + 100} 104)"/>`;
  return `<rect x="${x0}" width="200" height="200" fill="${VISTO}"/><path d="${onde2}" fill="none" stroke="${TRAMA}" stroke-width=".3"/>${rosetta}` +
    T(x0 + 100, 11, 2.4, 'f-txt-b', 'VISTI · VISAS · VISADOS · GEPPGO · VISTI · VISAS · VISADOS · GEPPGO', `text-anchor="middle" fill="${MICRO}" letter-spacing=".22em"`);
}
/* un timbro del Passaporto (quelli della copertina), piu' grande o piu' piccolo */
const timbroP = (cx, cy, forma, nome, data, ico, rot, s = 1) => `<g transform="translate(${f(cx)} ${f(cy)}) scale(${s}) translate(${f(-cx)} ${f(-cy)})">${timbro(cx, cy, forma, nome, data, ico, rot)}</g>`;
/* una foto come quella di un visto: dritta, col bordino bianco */
const fotoVisto = (id, x, y, w, h, foto, pos = 'xMidYMid') => `<rect x="${f(x - 1.6)}" y="${f(y - 1.6)}" width="${f(w + 3.2)}" height="${f(h + 3.2)}" fill="${C.bianco}" stroke="${NAVY}" stroke-opacity=".3" stroke-width=".35" filter="url(#ombra)"/>` +
  `<clipPath id="${id}"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/></clipPath><image href="${FOTO[foto]}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" preserveAspectRatio="${pos} slice" clip-path="url(#${id})"/>`;
function passaportoGiorno() {
  let giri = '';
  for (let r = 30; r < 300; r += 7) giri += `<circle cx="100" cy="230" r="${r}" fill="none" stroke="${C.notte2}" stroke-width=".35"/>`;
  const campo = (x, y, nome, valore) => etichetta(x, y, 2.6, nome, C.inkSoft, 'start', '.16em') + T(x, y + 6, 5, 'f-tit', valore, `fill="${C.ink}"`);
  const ingressi = TAPPE.map((t, i) => {
    const y = 128 + i * 12;
    return T(216, y, 4.4, 'f-tit', t.ora, `fill="${NAVY}"`) + T(234, y, 3.6, 'f-txt-b', t.nome, `fill="${C.ink}"`) + T(234, y + 4.4, 3, 'f-cor', t.nota, `fill="${C.oroFrase}"`) +
      `<line x1="214" y1="${f(y + 6.6)}" x2="386" y2="${f(y + 6.6)}" stroke="${NAVY}" stroke-opacity=".18" stroke-width=".35"/>`;
  }).join('');
  const corpo =
    /* sinistra: il giorno si apre col blu notte della copertina */
    `<clipPath id="sx"><rect width="200" height="200"/></clipPath><g clip-path="url(#sx)"><rect width="200" height="200" fill="${C.notte}"/>${giri}</g>` +
    `<rect x="7" y="7" width="186" height="186" rx="3" fill="none" stroke="${oro}" stroke-width=".5" stroke-opacity=".7"/>` +
    etichetta(100, 21, 3.2, `GIORNO ${G.n} DI ${G.di}`, oroT, 'middle', '.32em') +
    T(100, 56, 34, 'f-tit', G.a, `text-anchor="middle" fill="${oro}"`) +
    T(100, 68, 6.4, 'f-cor', 'giovedì 20 agosto · da Kyoto', `text-anchor="middle" fill="${oroT}"`) +
    timbroP(56, 152, 'doppio', 'Kyoto', 'USCITA 20 AGO', 'torii', -9, 1.15) +
    timbroP(118, 120, 'otto', 'Nara', '20 AGO', 'pagoda', 7, 1.75) +
    etichetta(100, 188, 2.9, `6 IN VIAGGIO · ${GENTE}`, oroT, 'middle', '.12em') +
    /* destra: il foglio del visto */
    trama(200) + piega() +
    `<rect x="214" y="20" width="172" height="90" rx="2" fill="#FAF7EE" fill-opacity=".85" stroke="${NAVY}" stroke-width=".45"/>` +
    etichetta(222, 30, 3.2, 'VISTO D\'INGRESSO', NAVY, 'start', '.24em') + etichetta(378, 30, 2.6, 'N° 014', C.inkSoft, 'end', '.16em') +
    fotoVisto('vfoto', 224, 38, 42, 56, 'nara') +
    campo(276, 44, 'LUOGO', 'Nara') + campo(330, 44, 'DATA', '20.08.2026') +
    campo(276, 64, 'DA', 'Kyoto') + campo(330, 64, 'TAPPE', '4') +
    campo(276, 84, 'VALIDO', '1 giorno') + campo(330, 84, 'IN VIAGGIO', '6') +
    timbroP(252, 98, 'tondo', 'Nara', '20 AGO', 'pagoda', 12, .74) +
    etichetta(216, 120, 3, 'INGRESSI DEL GIORNO', NAVY, 'start', '.22em') + ingressi +
    T(300, 194, 3.2, 'f-txt-b', '— 27 —', `text-anchor="middle" fill="${C.inkSoft}"`);
  return doppiaSvg('passaporto-giorno', `Passaporto, un giorno: la pagina che apre il giorno ${G.n} nel blu notte della copertina, coi timbri dorati di Kyoto e di Nara, e il foglio del visto con la trama di sicurezza, la foto e gli ingressi`, corpo);
}
function passaportoFoto() {
  const didascalia = (x, y, ff) => T(x, y, 4.4, 'f-tit', ff.nome, `fill="${C.ink}"`) + etichetta(x, y + 4.6, 2.6, `${ff.dove} · ${ff.data}`, C.inkSoft, 'start', '.16em');
  const corpo = trama(0) + trama(200) + piega() +
    fotoVisto('v1', 22, 24, 64, 86, 'kiyomizu') + didascalia(22, 120, FF[0]) +
    timbroP(84, 104, 'tondo', 'Kyoto', '16 AGO', 'torii', 10, .9) +
    fotoVisto('v2', 108, 40, 66, 96, 'bambu') + didascalia(108, 146, FF[1]) +
    timbroP(170, 48, 'ovale', 'Kyoto', '17 AGO', 'torii', -8, .85) +
    timbroP(52, 166, 'rett', 'Kyoto', '13–20 AGO', 'torii', 4, .95) +
    fotoVisto('v3', 214, 22, 88, 58, 'inari') + didascalia(214, 90, FF[2]) +
    timbroP(302, 76, 'doppio', 'Kyoto', '20 AGO', 'torii', -10, .8) +
    fotoVisto('v4', 300, 100, 84, 62, 'nara') + didascalia(300, 172, FF[3]) +
    timbroP(306, 104, 'otto', 'Nara', '20 AGO', 'pagoda', 8, .85) +
    fotoVisto('v5', 228, 108, 52, 66, 'osaka') + didascalia(228, 184, FF[4]) +
    timbroP(354, 36, 'tagli', 'Osaka', '21 AGO', 'castello', 6, .9) +
    T(100, 194, 3.2, 'f-txt-b', '— 30 —', `text-anchor="middle" fill="${C.inkSoft}"`) + T(300, 194, 3.2, 'f-txt-b', '— 31 —', `text-anchor="middle" fill="${C.inkSoft}"`);
  return doppiaSvg('passaporto-foto', 'Passaporto, una pagina di foto: i fogli dei visti con la trama di sicurezza, le foto dritte come quelle di un visto e un timbro dorato per ogni città e data', corpo);
}

/* ═════ d. MANIFESTO ══════════════════════════════════════════════════════
   I colori pieni della coppia scelta, i titoli enormi in Fraunces, la
   sagoma della citta' del giorno quando c'e', molto spazio vuoto. Nara una
   sagoma non ce l'ha: al suo posto il percorso del giorno, grande, come
   nella copertina senza sagoma. */
function manifestoGiorno() {
  const P = [[30, 118], [58, 106], [112, 150], [142, 128], [172, 156]];
  const nomi = [[22, 131, 'start'], [62, 100, 'start'], [108, 162, 'end'], [146, 122, 'start'], [172, 168, 'end']];
  const rotta = percorso(P, { piega: .22, largo: 1.8, ombra: false, trattini: '3.4 2.4', colore: C.oro }) +
    P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${C.oro}" stroke="${C.panna}" stroke-width=".5"/>`).join('') +
    nomi.map(([x, y, anc], i) => T(x, y, 4.6, 'f-tit', TAPPE[i].nome, `fill="${C.panna}" text-anchor="${anc}"`) + etichetta(x, y + 4.8, 2.6, TAPPE[i].ora, C.oroChiaro, anc, '.16em')).join('');
  const corpo =
    `<rect width="200" height="200" fill="${NAVY}"/>` +
    etichetta(10, 17, 3, `GIORNO ${G.n} · ${G.data}`, C.oroChiaro, 'start', '.24em') +
    `<text x="8" y="86" font-size="78" class="f-tit" fill="${C.panna}" textLength="184" lengthAdjust="spacing">${G.a}</text>` +
    rotta +
    T(10, 190, 5.2, 'f-cor', G.frase, `fill="${C.oroChiaro}"`) +
    `<rect x="200" width="200" height="200" fill="${C.panna}"/>` + piega() +
    `<clipPath id="mf"><rect x="214" y="14" width="172" height="120"/></clipPath><image href="${FOTO.nara}" x="214" y="14" width="172" height="120" preserveAspectRatio="xMidYMid slice" clip-path="url(#mf)"/>` +
    etichetta(214, 146, 2.8, 'DA KYOTO A NARA · COL TRENO DELLE 09:12', C.inkSoft, 'start', '.16em') +
    T(386, 190, 46, 'f-tit', String(G.n), `text-anchor="end" fill="${ROSSO}"`) +
    T(214, 190, 3.2, 'f-txt', '27', `fill="${C.inkSoft}"`);
  return doppiaSvg('manifesto-giorno', `Manifesto, un giorno: a sinistra il blu pieno col nome Nara enorme e il percorso del giorno al posto della sagoma, che Nara non ha; a destra una foto sola e il numero del giorno`, corpo);
}
function manifestoFoto() {
  const corpo =
    `<rect width="200" height="200" fill="${C.panna}"/>` +
    `<clipPath id="mk"><rect x="46" y="20" width="108" height="144"/></clipPath><image href="${FOTO.kiyomizu}" x="46" y="20" width="108" height="144" preserveAspectRatio="xMidYMid slice" clip-path="url(#mk)"/>` +
    T(46, 178, 5.4, 'f-cor', FF[0].nota + ', la sera', `fill="${ROSSO}"`) +
    etichetta(46, 185.4, 2.8, `${FF[0].nome.toUpperCase()} · ${FF[0].dove} · 16 AGOSTO`, C.inkSoft, 'start', '.16em') +
    T(14, 193, 3.2, 'f-txt', '30', `fill="${C.inkSoft}"`) +
    `<rect x="200" width="200" height="200" fill="${ROSSO}"/>` + piega() +
    `<text x="208" y="66" font-size="60" class="f-tit" fill="${C.panna}" textLength="184" lengthAdjust="spacing">Kyoto</text>` +
    `<clipPath id="mb"><rect x="256" y="90" width="88" height="90"/></clipPath><image href="${FOTO.bambu}" x="256" y="90" width="88" height="90" preserveAspectRatio="xMidYMid slice" clip-path="url(#mb)"/>` +
    etichetta(256, 188, 2.8, 'ARASHIYAMA · 17 AGOSTO', C.panna, 'start', '.16em') +
    T(386, 193, 3.2, 'f-txt', '31', `text-anchor="end" fill="${C.panna}"`);
  return doppiaSvg('manifesto-foto', 'Manifesto, una pagina di foto: una foto sola sulla carta, con molto spazio intorno, e di fronte il rosso pieno col nome Kyoto enorme e una seconda foto', corpo);
}

/* ═════ e. LA TUA FOTO ════════════════════════════════════════════════════
   Lo stile di Oggi: il cielo nei colori del giorno, le foto come stampe
   con la carta strappata, i foglietti con lo scotch e gli adesivi, coi
   colori d'accento presi dalla foto di copertina. */
function fotoCopertina() {
  const corpo =
    `<clipPath id="tutta"><rect width="200" height="200"/></clipPath>` +
    `<image href="${FOTO.fuji}" x="0" y="0" width="200" height="200" preserveAspectRatio="xMidYMid slice" clip-path="url(#tutta)"/>` +
    `<rect y="82" width="200" height="118" fill="url(#velo)"/>` +
    T(100, 153, 38, 'f-tit', 'Giappone', `text-anchor="middle" fill="${C.carta}"`) +
    T(100, 167, 7.4, 'f-cor', FRASE, `text-anchor="middle" fill="${C.oroChiaro}"`) +
    etichetta(100, 180, 3.6, PERIODO, C.oroChiaro, 'middle', '.26em') +
    etichetta(100, 186.6, 3.1, GENTE, '#E9DCC4', 'middle', '.18em');
  const extra = `<linearGradient id="velo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ink}" stop-opacity="0"/><stop offset=".2" stop-color="${C.ink}" stop-opacity=".33"/><stop offset=".45" stop-color="${C.ink}" stop-opacity=".6"/><stop offset="1" stop-color="${C.ink}" stop-opacity=".6"/></linearGradient>`;
  return copertina('foto', 'Copertina «La tua foto»: la foto della pagoda e del Fuji a tutta pagina, col nome Giappone, la frase, le date e i compagni in basso sul velo', corpo, extra);
}
/* un foglietto con lo scotch: una cosa breve, scritta a mano */
function foglietto(x, y, w, h, rot, righe, colNastro = C.nastro) {
  return `<g transform="rotate(${rot} ${f(x + w / 2)} ${f(y + h / 2)})"><rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h}" fill="${C.bianco}" filter="url(#ombra)"/>` +
    righe.map((r, i) => T(x + 4, y + 9.4 + i * 7.4, 6.2, 'f-mano', r, `fill="${C.ink}"`)).join('') +
    nastro(x + w / 2, y, rot > 0 ? -5 : 5, 18, 6).replace(C.nastro, colNastro) + `</g>`;
}
function fotoGiorno() {
  const righe = TAPPE.map((t, i) => {
    const y = 100 + i * 15.4;
    return T(246, y, 6, 'f-tit', t.ora, `text-anchor="end" fill="${C.ink}"`) +
      `<circle cx="256" cy="${f(y - 2)}" r="1.6" fill="${C.oro}" stroke="${C.ink}" stroke-width=".35"/>` +
      T(264, y - .4, 4.4, 'f-txt-b', t.nome, `fill="${C.ink}"`) + T(264, y + 5, 3.5, 'f-cor', t.nota, `fill="${C.oroFrase}"`);
  }).join('');
  const corpo = carta() +
    `<rect width="400" height="64" fill="url(#cieloG)"/>` +
    `<circle cx="300" cy="22" r="9" fill="#FFF3CF" opacity=".9"/>` +
    `<path d="M236 40 C256 34 280 36 296 30 C308 26 318 28 330 25" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="2.2" fill="none" stroke-linecap="round"/>` + piega() +
    occhiello(16, 20, `GIORNO ${G.n} DI ${G.di} · ${G.data}`) +
    T(14, 52, 32, 'f-tit', G.a, `fill="${C.ink}"`) +
    T(92, 42, 6.6, 'f-cor', 'da Kyoto, col treno', `fill="${C.oroFrase}"`) +
    T(92, 50, 6.6, 'f-cor', 'delle nove e dodici', `fill="${C.oroFrase}"`) +
    stampa('l1', 18, 74, 118, 82, 'nara', -2, { scotch: false, strappo: true, bordo: 3 }) +
    foglietto(26, 164, 66, 22, 2.4, ['treno 09:12', 'binario 8!'], ACC.cieloChiaro) +
    adesivo(120, 172, 'cervi ovunque!', ACC.rossoChiaro, -5, 6.6) +
    /* destra: la stampa col nastro e il biglietto con le tappe */
    stampa('l2', 336, 12, 42, 56, 'inari', 5) +
    `<g transform="rotate(-1.2 300 130)">` +
    `<rect x="222" y="76" width="162" height="102" rx="3" fill="${C.bianco}" stroke="${C.ink}" stroke-opacity=".22" stroke-width=".35" filter="url(#ombra)"/>` +
    `<line x1="252" y1="82" x2="252" y2="172" stroke="${C.inkSoft}" stroke-width=".5" stroke-dasharray="1.4 1.4"/>` +
    etichetta(230, 85, 3, 'IL GIORNO', C.oroTesto, 'start', '.2em') +
    `<path d="M256 98 L256 162" stroke="${C.oro}" stroke-width=".9" stroke-dasharray="2 1.6"/>` +
    righe + cerchiata(237.6, 98.2, 21, 10) + `</g>` +
    adesivo(300, 72, 'primo treno', ACC.cieloChiaro, 4, 6) +
    numeri(26, 27);
  const extra = `<linearGradient id="cieloG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FA6CE"/><stop offset=".45" stop-color="#BFD3E2"/><stop offset=".8" stop-color="#F0E4C8"/><stop offset="1" stop-color="${C.carta}"/></linearGradient>`;
  return doppiaSvg('foto-giorno', `La tua foto, un giorno: il cielo del giorno ${G.n}, la foto di Nara stampata con la carta strappata, un foglietto con lo scotch, il biglietto con le tappe e due adesivi coi colori della copertina`, corpo, extra);
}
function fotoFoto() {
  const corpo = carta() +
    `<rect width="400" height="34" fill="url(#cieloF)"/>` + piega() +
    occhiello(16, 16, 'KYOTO, NARA E OSAKA · 16–21 AGOSTO') +
    stampa('s1', 20, 30, 70, 96, 'kiyomizu', -3) +
    stampa('s2', 106, 42, 66, 100, 'bambu', 4) +
    foglietto(28, 146, 78, 30, -2.6, ['Arashiyama alle 7:', 'non c\'era nessuno'], ACC.cieloChiaro) +
    adesivo(150, 170, 'da rifare!', ACC.rossoChiaro, -6, 6.6) +
    stampa('s3', 216, 28, 98, 66, 'inari', -2) +
    stampa('s4', 326, 22, 56, 74, 'osaka', 5) +
    stampa('s5', 236, 112, 112, 72, 'nara', 1.6, { scotch: false, strappo: true, bordo: 3 }) +
    numeri(30, 31);
  const extra = `<linearGradient id="cieloF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ACC.cielo}" stop-opacity=".55"/><stop offset="1" stop-color="${C.carta}" stop-opacity="0"/></linearGradient>`;
  return doppiaSvg('foto-foto', 'La tua foto, una pagina di foto: le foto stampate con lo scotch e la carta strappata, un foglietto scritto a mano e un adesivo, sotto una striscia del cielo coi colori della copertina', corpo, extra);
}

/* ── la pagina ────────────────────────────────────────────────────────── */
const STILI = [
  ['mappa', 'a.', 'Mappa d\'oro', 'Carta panna con la grana. Ogni giorno ha la sua cartina disegnata, col percorso d\'oro a curve morbide, le tappe numerate e i tondi con le foto; le pagine di foto sono tondi legati dal percorso.', K.mappaOro(), mappaGiorno(), mappaFoto()],
  ['biglietto', 'b.', 'Biglietto', 'Ogni giorno si apre col suo biglietto, con lo strappo: da dove a dove, l\'ora (cerchiata d\'oro), i posti. Le foto sono tagliandi numerati, e i timbri di convalida fanno il resto.', K.biglietto(), bigliettoGiorno(), bigliettoFoto()],
  ['passaporto', 'c.', 'Passaporto', 'Le pagine che aprono un giorno hanno il blu notte della copertina, con un timbro dorato per ogni città; le altre sono fogli dei visti con la trama di sicurezza leggera.', K.passaporto(), passaportoGiorno(), passaportoFoto()],
  ['manifesto', 'd.', 'Manifesto', 'I colori pieni della coppia scelta, i nomi enormi in Fraunces, molto spazio vuoto. Dove la città del giorno ha la sua sagoma (Parigi, Roma, Londra…) la sagoma sta al posto del percorso; Nara non ce l\'ha.', K.manifesto('manifesto-giappone', { nome: 'Giappone', misura: 40.6, colNome: ROSSO, colSagoma: NAVY, sagoma: 'fuji', sole: true, frase: FRASE, periodo: PERIODO, gente: GENTE, tappe: K.TAPPE_G }), manifestoGiorno(), manifestoFoto()],
  ['foto', 'e.', 'La tua foto', 'Lo stile di Oggi: il cielo nei colori del giorno, le foto stampate con la carta strappata, i foglietti con lo scotch e gli adesivi. I colori d\'accento vengono dalla foto di copertina: qui il rosso della pagoda e il cielo sopra il Fuji.', fotoCopertina(), fotoGiorno(), fotoFoto()]
];
const credito = (k, cosa) => { const c = CRED[k]; return `<li><b>${esc(cosa)}</b>: «<a href="${esc(c.pagina)}">${esc(c.file)}</a>» di ${esc(c.autore || 'autore sconosciuto')}, <a href="${esc(c.licenzaUrl || c.pagina)}">${esc(c.licenza)}</a></li>`; };
const crediti = [['fuji', 'Fujiyoshida, la pagoda Chūreitō e il Fuji'], ['inari', 'Kyoto, Fushimi Inari-taisha'], ['kiyomizu', 'Kyoto, Kiyomizu-dera'], ['bambu', 'Kyoto, il bosco di bambù di Arashiyama'], ['nara', 'Nara, un cervo al Tōdai-ji'], ['tokyo', 'Tokyo, l\'incrocio di Shibuya'], ['hakone', 'Hakone, il santuario sul lago Ashi']].map(([k, c]) => credito(k, c)).join('') +
  `<li><b>Osaka, Dōtonbori</b>: «<a href="https://commons.wikimedia.org/wiki/File:Dotonbori,_Osaka,_at_night,_November_2016.jpg">Dotonbori, Osaka, at night, November 2016.jpg</a>» di Martin Falbisoner, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.it">CC BY-SA 4.0</a></li>`;
const doppiaHtml = (id, titolo, spiega, svg) => `<div class="doppia" id="${id}">
    <h3>${titolo}</h3>
    <p>${spiega}</p>
    <div class="giro" tabindex="0" aria-label="${esc(titolo)}: si scorre di lato"><figure class="aperta">${svg}</figure></div>
    <p class="scorri">Scorri di lato per la pagina accanto.</p>
  </div>`;

const pagina = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#14110B">
<title>GeppGo · anteprima delle pagine del fotolibro</title>
<!--
  ANTEPRIMA DI STILE, non e' l'app: le pagine dentro il fotolibro nello stile
  di ognuna delle cinque copertine (Mappa d'oro, Biglietto, Passaporto,
  Manifesto, La tua foto), con dati di esempio fissi (Giappone, 7-21 agosto
  2026, sei compagni): per ogni stile la copertina, il giorno 14 (da Kyoto a
  Nara) e una pagina di foto. Non usa niente di Index 2.1.html e non salva
  niente. La scrive test/fai-gli-interni.js: si rifa' da li', mai a mano.
  Ogni doppia pagina e' un SVG con le misure in millimetri (viewBox 400 x
  200: due pagine del formato quadrato, al taglio), coi caratteri del PDF
  del libro (../caratteri/, licenza OFL): quello che si vede e' quello che
  si stamperebbe, anche senza rete. Stampata (Cmd/Ctrl+P), ogni copertina e'
  una pagina di 20 x 20 cm e ogni doppia pagina un foglio di 40 x 20. Le
  mappe non sono di Esri (le condizioni le vogliono solo dentro l'app): il
  Giappone e' di Natural Earth, pubblico dominio, le cartine dei giorni le
  disegna GeppGo. Le foto sono di Wikimedia Commons, coi crediti in fondo.
-->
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
body{max-width:960px;margin:0 auto;min-height:100vh;background:var(--panna);color:var(--ink);font-family:var(--f-txt);font-size:15px;line-height:1.45;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit;text-underline-offset:2px}
:focus-visible{outline:3px solid var(--oro);outline-offset:3px}
.f-tit{font-family:var(--f-tit);font-weight:600}
.f-cor{font-family:var(--f-tit);font-style:italic;font-weight:500}
.f-txt{font-family:var(--f-txt);font-weight:500}
.f-txt-b{font-family:var(--f-txt);font-weight:700}
.f-mano{font-family:'Libro Caveat','Caveat Brush',cursive}

.testa{padding:28px var(--dx) 8px var(--sx)}
.occhiello{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--oro-testo)}
h1{font-family:var(--f-tit);font-weight:600;font-size:40px;line-height:1.02;letter-spacing:-.02em;margin-top:6px}
.sotto{font-family:var(--f-tit);font-style:italic;font-weight:500;font-size:22px;color:var(--oro-testo);margin-top:2px}
.nota{font-size:15px;color:var(--ink-soft);margin-top:12px;max-width:40em}
.indice{display:flex;flex-wrap:wrap;gap:4px 16px;padding:12px var(--dx) 0 var(--sx)}
.indice a{display:inline-block;min-height:44px;line-height:44px;font-weight:700}

.stile{margin-top:40px}
.stile h2{display:flex;align-items:baseline;gap:8px;padding:0 var(--dx) 0 var(--sx);font-family:var(--f-tit);font-weight:600;font-size:32px;line-height:1.1}
.stile h2 span{font-family:var(--f-txt);font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--oro-testo)}
.stile > p{padding:4px var(--dx) 12px var(--sx);font-size:15px;color:var(--ink-soft);max-width:44em}
.copertina{display:block;width:100%;max-width:480px;aspect-ratio:1/1;margin:0 auto;background:var(--carta);box-shadow:0 10px 24px rgba(30,26,18,.18)}
.copertina svg{display:block;width:100%;height:100%}
.doppia{margin-top:24px}
.doppia h3{padding:0 var(--dx) 0 var(--sx);font-family:var(--f-tit);font-weight:600;font-size:22px;line-height:1.2}
.doppia > p{padding:4px var(--dx) 12px var(--sx);font-size:15px;color:var(--ink-soft);max-width:44em}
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
.crediti{margin:48px 0 0;padding:0 var(--dx) 40px var(--sx)}
.crediti h2{font-family:var(--f-tit);font-weight:600;font-size:22px}
.crediti .da-dove{font-size:15px;color:var(--ink-soft);margin-top:4px}
.crediti ul{margin-top:8px;padding-left:18px}
.crediti li{font-size:13px;color:var(--ink-soft);margin-top:6px}
.altre{padding:0 var(--dx) 40px var(--sx);font-size:15px}
.altre a{display:inline-block;min-height:44px;line-height:44px;margin-right:16px}

@page{size:200mm 200mm;margin:0}
@page doppia{size:400mm 200mm;margin:0}
@media print{
  html,body{background:none;max-width:none;margin:0}
  .testa,.indice,.stile h2,.stile > p,.doppia h3,.doppia > p,.scorri,.altre{display:none}
  .stile{margin:0}
  .copertina{width:200mm;height:200mm;max-width:none;box-shadow:none;break-after:page}
  .doppia{page:doppia;margin:0;break-after:page}
  .doppia .giro{overflow:visible}
  .doppia .aperta{width:400mm;height:200mm;box-shadow:none}
  .crediti{padding:12mm;break-before:page}
}
</style>
</head>
<body>
<header class="testa">
  <p class="occhiello">Anteprima di stile · il fotolibro</p>
  <h1>Dentro il libro</h1>
  <p class="sotto">tutto il libro nello stile della copertina</p>
  <p class="nota">Per ognuna delle cinque copertine, la copertina e due doppie pagine: il giorno 14, da Kyoto a Nara, e una pagina di foto. Cambiando la copertina cambia anche tutto l'interno; le scritte cambiate, le foto scelte e l'ordine delle pagine restano. Il formato quadrato, 20 × 20 cm.</p>
</header>
<nav class="indice" aria-label="Gli stili">
${STILI.map(([id, , nome]) => `  <a href="#${id}">${nome}</a>`).join('\n')}
</nav>
<main>
${STILI.map(([id, lettera, nome, spiega, cop, giorno, foto]) => `<section class="stile" id="${id}" aria-labelledby="t-${id}">
  <h2 id="t-${id}"><span>${lettera}</span> ${nome}</h2>
  <p>${spiega}</p>
  <figure class="copertina">${cop}</figure>
  ${doppiaHtml(id + '-giorno', 'Un giorno', 'Il giorno 14 di 15, giovedì 20 agosto: da Kyoto a Nara, col treno delle 9:12.', giorno)}
  ${doppiaHtml(id + '-foto', 'Una pagina di foto', 'Gli ultimi giorni: Kyoto, Nara e Osaka.', foto)}
</section>`).join('\n')}
<section class="crediti" aria-labelledby="t-crediti">
  <h2 id="t-crediti">Crediti</h2>
  <p class="da-dove">Le foto vengono da Wikimedia Commons: per ognuna chi l'ha fatta e la licenza. Nelle pagine sono ritagliate.</p>
  <ul>
    ${crediti}
    <li><b>Il Giappone</b>: Natural Earth (pubblico dominio), dal pacchetto world-atlas; le cartine dei giorni, il percorso, i timbri, i biglietti e il Fuji li disegna GeppGo.</li>
    <li><b>I caratteri</b>: Fraunces, Plus Jakarta Sans e Caveat Brush, licenza SIL Open Font License (i file del PDF del libro, in ../caratteri/).</li>
  </ul>
</section>
<nav class="altre" aria-label="Le altre anteprime">
  <a href="copertine.html">Le copertine</a><a href="sagome.html">Le sagome</a><a href="oggi-a.html">Oggi, chiaro</a><a href="luogo.html">La scheda di un posto</a>
</nav>
</main>
</body>
</html>
`;
const DOVE = path.join(RADICE, 'anteprime', 'interni-libro.html');
if (require.main === module) { fs.writeFileSync(DOVE, pagina); console.log('scritta ' + path.relative(RADICE, DOVE) + ' (' + Math.round(pagina.length / 1024) + ' KB)'); }
module.exports = { pagina };
