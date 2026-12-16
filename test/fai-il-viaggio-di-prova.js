/* Il viaggio di prova del test book: docs/viaggio-di-prova.xlsx.

   Cinque giorni a Lisbona, da caricare con «Importa da Excel» (vedi
   docs/TEST-BOOK.txt, «IL VIAGGIO DI PROVA»). Ha quello che
   serve alle prove a mano: tappe con l'ora, posti che la mappa trova (e
   che quindi prendono la foto) e una tappa senza posto, un hotel col nome
   e una casa con la sola via, il treno per Sintra e i tragitti a piedi,
   spese in euro e in dollari. I giorni sono numerati (1…5): la data del
   primo la sceglie chi prova, al momento dell'importazione, cosi' il
   viaggio puo' essere in corso, futuro o passato.

   Si rifa' con `node test/fai-il-viaggio-di-prova.js`, mai a mano: la
   prova del test book (test/prova-test-book.js) confronta il file con
   quello che scrive questo generatore, e lo importa nell'app.

   Il file e' un .xlsx scritto qui, senza SheetJS (che nelle prove arriva
   dalla rete): un pacchetto zip con cinque file XML, le scritte dentro le
   celle (niente tabella delle stringhe condivise), la riga dei nomi in
   grassetto e ferma in cima, le ore come testo («09:30», non un numero
   di Excel), i costi come numeri. Lo zip ha la data fissa, cosi' due
   giri danno lo stesso file byte per byte. */
const fs = require('fs');
const path = require('path');
const { zipSync, strToU8 } = require('fflate');

const FILE = path.join(__dirname, '..', 'docs', 'viaggio-di-prova.xlsx');

/* Le colonne sono quelle del modello dell'app («Scarica un modello da
   compilare»), con «Giorno» al posto di «Data». */
const COLONNE = ['Giorno', 'Ora', 'Fine', 'Attività', 'Luogo', 'Indirizzo', 'Città', 'Tipo', 'Costo', 'Valuta', 'Note', 'Link'];
const LARGHEZZE = [8, 7, 7, 30, 28, 28, 10, 11, 8, 8, 40, 30];

/* Giorno, ora, fine, attivita', luogo, indirizzo, citta', tipo, costo,
   valuta, note, link. Le righe d'alloggio sono quelle col tipo «Hotel» e
   «Casa»: la casa non ha il nome, solo la via, e si vede «Casa · Rua da
   Rosa 57». «Pranzo libero» non ha il posto: resta senza posizione e
   senza foto. */
const RIGHE = [
  [1, '09:10', '11:40', 'Volo per Lisbona', 'Aeroporto di Lisbona', '', 'Lisbona', 'Volo', 120, 'EUR', 'Da Milano, posto 14C', ''],
  [1, '14:00', '', 'Check-in', 'Hotel Lisboa Plaza', 'Travessa do Salitre 7', 'Lisbona', 'Hotel', 360, 'EUR', '2 notti, colazione inclusa', ''],
  [1, '15:30', '17:00', 'Castelo de São Jorge', 'Castelo de São Jorge', '', 'Lisbona', 'Visita', 15, 'EUR', 'Il biglietto si compra online', 'https://castelodesaojorge.pt'],
  [1, '17:30', '18:00', 'Tramonto al belvedere', 'Miradouro de Santa Luzia', '', 'Lisbona', 'Panorama', '', '', '', ''],
  [1, '20:00', '21:30', 'Cena al mercato', 'Time Out Market Lisboa', 'Avenida 24 de Julho 49', 'Lisbona', 'Cena', 25, 'EUR', '', ''],
  [2, '09:00', '09:30', 'Colazione coi pastéis', 'Pastéis de Belém', 'Rua de Belém 84', 'Lisbona', 'Colazione', 6, 'EUR', '', ''],
  [2, '10:00', '12:00', 'Mosteiro dos Jerónimos', 'Mosteiro dos Jerónimos', '', 'Lisbona', 'Visita', 18, 'EUR', 'Da prenotare', ''],
  [2, '12:15', '13:00', 'Torre de Belém', 'Torre de Belém', '', 'Lisbona', 'Visita', 10, 'EUR', '', ''],
  [2, '13:30', '14:30', 'Pranzo libero', '', '', '', 'Pranzo', '', '', 'Dove capita', ''],
  [2, '15:30', '17:00', 'LX Factory', 'LX Factory', 'Rua Rodrigues de Faria 103', 'Lisbona', 'Shopping', '', '', '', ''],
  [2, '20:30', '22:30', 'Cena col fado', 'Clube de Fado', 'Rua de São João da Praça 94', 'Lisbona', 'Cena', 45, 'EUR', 'Prenotare il tavolo', ''],
  [3, '09:00', '', 'Check-out', 'Hotel Lisboa Plaza', '', 'Lisbona', 'Hotel', '', '', '', ''],
  [3, '09:40', '10:20', 'Treno per Sintra', 'Estação do Rossio', '', 'Lisbona', 'Treno', 2.4, 'EUR', 'Un treno ogni 20 minuti', ''],
  [3, '11:00', '13:00', 'Palácio Nacional da Pena', 'Palácio Nacional da Pena', '', 'Sintra', 'Visita', 20, 'EUR', 'Biglietto con l\'orario', ''],
  [3, '14:00', '15:30', 'Quinta da Regaleira', 'Quinta da Regaleira', '', 'Sintra', 'Visita', 15, 'EUR', '', ''],
  [3, '16:30', '17:10', 'Treno per Lisbona', 'Estação de Sintra', '', 'Sintra', 'Treno', 2.4, 'EUR', '', ''],
  [3, '18:00', '', 'Check-in', '', 'Rua da Rosa 57', 'Lisbona', 'Casa', 280, 'EUR', '2 notti', ''],
  [4, '10:00', '12:30', 'Oceanário', 'Oceanário de Lisboa', '', 'Lisbona', 'Visita', 27, 'USD', 'Pagato online in dollari', ''],
  [4, '13:00', '14:00', 'Pranzo sul fiume', 'Parque das Nações', '', 'Lisbona', 'Pranzo', 18, 'EUR', '', ''],
  [4, '15:00', '16:30', 'Museu Nacional do Azulejo', 'Museu Nacional do Azulejo', '', 'Lisbona', 'Visita', 8, 'EUR', 'Chiuso il lunedì', ''],
  [4, '17:00', '18:30', 'Giro in tuk-tuk', 'Largo do Chafariz de Dentro', '', 'Lisbona', 'Tour', 45, 'USD', 'Pagato online in dollari', ''],
  [4, '20:00', '21:30', 'Cena al Bairro Alto', 'Bairro Alto', '', 'Lisbona', 'Cena', 30, 'EUR', '', ''],
  [5, '10:00', '', 'Check-out', '', 'Rua da Rosa 57', 'Lisbona', 'Casa', '', '', '', ''],
  [5, '11:00', '12:00', 'Praça do Comércio', 'Praça do Comércio', '', 'Lisbona', 'Passeggiata', '', '', '', ''],
  [5, '16:00', '18:30', 'Volo di ritorno', 'Aeroporto di Lisbona', '', 'Lisbona', 'Volo', 95, 'EUR', 'Per Milano', '']
];

const xml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const colonna = i => String.fromCharCode(65 + i);
/* Stili: 0 normale, 1 grassetto (la riga dei nomi), 2 testo (le ore:
   Excel non le trasforma in numeri). */
function cella(r, c, v, stile) {
  const ref = colonna(c) + r, s = stile ? ` s="${stile}"` : '';
  if (v === '' || v == null) return '';
  if (typeof v === 'number') return `<c r="${ref}"${s}><v>${v}</v></c>`;
  return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
}
function foglio() {
  const righe = [`<row r="1">${COLONNE.map((n, c) => cella(1, c, n, 1)).join('')}</row>`];
  RIGHE.forEach((riga, i) => {
    const r = i + 2;
    righe.push(`<row r="${r}">${riga.map((v, c) => cella(r, c, v, c === 1 || c === 2 ? 2 : 0)).join('')}</row>`);
  });
  const fine = colonna(COLONNE.length - 1) + (RIGHE.length + 1);
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    `<dimension ref="A1:${fine}"/>` +
    '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
    '<sheetFormatPr defaultRowHeight="15"/>' +
    `<cols>${LARGHEZZE.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` +
    `<sheetData>${righe.join('')}</sheetData>` +
    '</worksheet>';
}
const PARTI = {
  '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
    '</Types>',
  '_rels/.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    '</Relationships>',
  'xl/workbook.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    '<sheets><sheet name="Viaggio" sheetId="1" r:id="rId1"/></sheets>' +
    '</workbook>',
  'xl/_rels/workbook.xml.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '</Relationships>',
  'xl/styles.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
    '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
    '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="3">' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
    '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
    '<xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
    '</cellXfs>' +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
    '</styleSheet>',
  'xl/worksheets/sheet1.xml': foglio()
};

function viaggioDiProva() {
  const DATA = new Date(Date.UTC(2026, 11, 14, 12, 0, 0));
  const voci = {};
  for (const [nome, testo] of Object.entries(PARTI)) voci[nome] = [strToU8(testo), { level: 9, mtime: DATA }];
  return Buffer.from(zipSync(voci));
}

module.exports = { viaggioDiProva, COLONNE, RIGHE, FILE };

if (require.main === module) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, viaggioDiProva());
  console.log(`${path.relative(process.cwd(), FILE)}: ${RIGHE.length} righe, ${fs.statSync(FILE).size} byte`);
}
