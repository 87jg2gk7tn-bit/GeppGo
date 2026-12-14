/* I nomi del test book: ogni tasto, voce e messaggio citato fra «» deve
   esistere nel codice dell'app.

   Le scritte dell'app si prendono da Index 2.1.html in tre modi: le
   stringhe del JavaScript (letto con acorn, script per script: le
   stringhe, e i pezzi fissi dei modelli `…${x}…`), le scritte fra i tag
   dell'HTML (anche quelle dentro le stringhe del JavaScript, che spesso
   sono pezzi di HTML) e gli attributi che si leggono (placeholder,
   aria-label, title, alt, value). Un nome si trova se e' uguale a una di
   queste scritte, o se ci sta in una che ha dei buchi da riempire
   («Importa {1} righe», `${n} tappe`), o se e' fatto di pezzi uniti da
   « · », « › » o « | » che si trovano uno per uno. Si confronta senza
   badare a maiuscole, spazi, apostrofi dritti o curvi e simboli (✅, ✨,
   l'icona davanti): quello che conta e' la parola che si legge.

   Un buco si riempie solo con quello che l'app ci mette davvero: un dato
   (un numero, un'ora, una durata, una cifra) o un nome proprio, che
   comincia con la maiuscola. Se no «{1} tappa» farebbe passare «Nuova
   tappa», e «Aggiungi {1}» qualunque «Aggiungi …» inventato. */
const fs = require('fs');
const path = require('path');
const acorn = require('acorn');
const walk = require('acorn-walk');

const ENTITA = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', middot: '·', rsaquo: '›', lsaquo: '‹', laquo: '«', raquo: '»', rarr: '→', larr: '←', times: '×', minus: '−', ndash: '–', mdash: '—', euro: '€', deg: '°', egrave: 'è', eacute: 'é', agrave: 'à', ograve: 'ò', ugrave: 'ù', igrave: 'ì' };
const entita = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (t, e) => {
  if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
  return ENTITA[e.toLowerCase()] != null ? ENTITA[e.toLowerCase()] : t;
});

/* come si confronta: spazi semplici, niente simboli ne' icone; norma() e'
   anche in minuscolo, normaCaso() tiene le maiuscole (servono ai buchi) */
function normaCaso(s) {
  return entita(String(s))
    .replace(/[\u00a0\u2007\u202f\u2009\u200a]/g, ' ')
    .replace(/[’‘ʼ]/g, "'").replace(/[“”]/g, '"')
    .replace(/[\p{Extended_Pictographic}\ufe0f\u200d⃣]/gu, ' ')
    .replace(/[✓✔✕✖✗✘★☆→←↑↓⟵⟶›‹▾▴▸◂•·]\s*$/u, ' ')
    .replace(/^\s*[›‹▾▸•+]\s*/u, ' ')
    .replace(/\s+/g, ' ').trim()
    .replace(/[\s:.,;]+$/, '');
}
const norma = s => normaCaso(s).toLowerCase();

/* un dato: un numero, un'ora, una durata, una cifra con la sua unita' */
const DATO = /^[\d\s.,:/′″'"+\-–−]*\d[\d\s.,:/′″'"+\-–−]*(?:\s*(?:h|min|m|km|€|\$|£|%|°|usd|eur))*$/i;
/* quello che puo' stare in un buco: un dato, quello che sta fra «» nel
   modello, o un nome proprio (la maiuscola). Un nome proprio di una parola
   sola solo se la parte fissa del modello ne ha almeno due: con «{1}
   tappa», «Nuova tappa» non e' un nome. */
function buco(c, fra, parole) {
  const x = c.trim();
  if (DATO.test(x) || fra) return true;
  if (!/^[\p{Lu}\p{N}"'(]/u.test(x)) return false;
  return parole >= 2 || x.split(/\s+/).length >= 2;
}

/* le scritte fra i tag e gli attributi che si leggono, da un pezzo di HTML */
const ATTR = /\b(?:placeholder|aria-label|title|alt|value|data-tit|data-testo|label)\s*=\s*("([^"]*)"|'([^']*)')/gi;
function dallHtml(h, fuori) {
  for (const m of h.matchAll(ATTR)) fuori.add(m[2] != null ? m[2] : m[3]);
  const senza = h.replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  for (const m of senza.matchAll(/>([^<>]+)</g)) fuori.add(m[1]);
  /* un pezzo di HTML in una stringa del JavaScript puo' cominciare o finire
     a meta' di un tag: anche quello che sta prima del primo «<» e dopo
     l'ultimo «>» */
  /* e tutto il testo senza i tag, com'e' scritto a schermo
     («Powered by <a>Esri</a>» si legge «Powered by Esri») */
  fuori.add(senza.replace(/<[^>]*>/g, ''));
  const a = senza.indexOf('<'), b = senza.lastIndexOf('>');
  if (a > 0) fuori.add(senza.slice(0, a));
  if (b >= 0 && b < senza.length - 1) fuori.add(senza.slice(b + 1));
}

function scritteDellApp(html) {
  const grezze = new Set();
  const script = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  for (const s of script) {
    let albero;
    try { albero = acorn.parse(s, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true }); } catch (e) { continue; }
    walk.full(albero, n => {
      if (n.type === 'Literal' && typeof n.value === 'string') {
        grezze.add(n.value);
        if (/[<>]/.test(n.value)) dallHtml(n.value, grezze);
      } else if (n.type === 'TemplateLiteral') {
        const pezzi = n.quasis.map(q => q.value.cooked == null ? q.value.raw : q.value.cooked);
        grezze.add(pezzi.join('{x}'));
        pezzi.forEach(p => { grezze.add(p); if (/[<>]/.test(p)) dallHtml(p, grezze); });
      }
    });
  }
  dallHtml(html, grezze);
  const esatte = new Set(), modelli = [];
  const visti = new Set();
  for (const g of grezze) {
    for (const riga of String(g).split(/\n/)) {
      const n = norma(riga);
      if (!n || n.length > 400) continue;
      esatte.add(n);
      if (/\{\d+\}|\{x\}|\$\{/.test(riga) && !visti.has(n)) {
        visti.add(n);
        const pezzi = n.split(/\{\d+\}|\{x\}|\$\{[^}]*\}/);
        const corpo = pezzi.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)');
        const parole = (pezzi.join(' ').match(/\p{L}+/gu) || []).length;
        const fra = pezzi.slice(0, -1).map((p, i) => /«\s*$/.test(p) && /^\s*»/.test(pezzi[i + 1]));
        if (pezzi.join('').trim().length >= 3) { try { modelli.push({ rx: new RegExp('^' + corpo + '$', 'iu'), parole, fra }); } catch (e) {} }
      }
    }
  }
  return { esatte, modelli };
}

/* i nomi fra «» del test book: quelli di primo livello (dentro possono
   esserci altre «») */
function citazioni(testo) {
  const fuori = [];
  let livello = 0, da = -1, riga = 1;
  for (let i = 0; i < testo.length; i++) {
    const c = testo[i];
    if (c === '\n') riga++;
    if (c === '«') { if (livello === 0) da = i + 1; livello++; }
    else if (c === '»' && livello > 0) { livello--; if (livello === 0) fuori.push({ nome: testo.slice(da, i), riga }); }
  }
  return { fuori, aperte: livello };
}

function trovaIn(app, nome) {
  const n = norma(nome), nc = normaCaso(nome);
  /* « » vuote (la spiegazione in cima) vanno bene; un simbolo da solo
     («‹», «✕») no: senza parole non c'e' niente da confrontare, e chi
     prova cerca una scritta */
  if (!n) return !String(nome).trim();
  if (app.esatte.has(n)) return true;
  for (const md of app.modelli) { const m = md.rx.exec(nc); if (m && m.slice(1).every((c, i) => buco(c, md.fra[i], md.parole))) return true; }
  /* un nome che finisce coi puntini e' l'inizio di una scritta lunga */
  if (/…$/.test(nome)) { const pre = norma(nome.replace(/…$/, '')); for (const e of app.esatte) if (e.startsWith(pre)) return true; }
  return false;
}
function trova(app, nome) {
  if (trovaIn(app, nome)) return true;
  const parti = nome.split(/\s+[·›|]\s+/);
  if (parti.length > 1) return parti.every(p => DATO.test(norma(p)) || trovaIn(app, p));
  return false;
}

function nomiMancanti(testo, html) {
  const app = scritteDellApp(html);
  const { fuori, aperte } = citazioni(testo);
  return { tutti: fuori, mancanti: fuori.filter(c => !trova(app, c.nome)), aperte };
}

module.exports = { nomiMancanti, citazioni, scritteDellApp, trova, norma, DATO };

if (require.main === module) {
  const html = fs.readFileSync(process.argv[3] || path.join(__dirname, '..', 'Index 2.1.html'), 'utf8');
  const testo = fs.readFileSync(process.argv[2] || path.join(__dirname, '..', 'docs', 'TEST-BOOK.txt'), 'utf8');
  const r = nomiMancanti(testo, html);
  console.log(`${r.tutti.length} nomi, ${r.mancanti.length} che non ci sono${r.aperte ? ', «» non chiuse: ' + r.aperte : ''}`);
  r.mancanti.forEach(c => console.log(`  riga ${c.riga}: «${c.nome}»`));
}
