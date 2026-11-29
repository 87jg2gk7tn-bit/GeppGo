/* Come si apre il browser per le prove.

   Prima ogni file aveva scritto dentro il percorso esatto di Chromium, quello
   di questa macchina: le prove giravano qui e da nessun'altra parte. Con le
   prove che devono girare da sole a ogni modifica, il percorso non puo' piu'
   essere una cosa saputa a memoria da chi le ha scritte.

   L'ordine: quello che dice CHROMIUM_PATH, poi quello gia' installato su
   questa macchina, e se non c'e' ne' l'uno ne' l'altro si lascia decidere a
   Playwright (che sui server delle prove automatiche se lo scarica da solo). */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright-core');

const NOTI = [
  process.env.CHROMIUM_PATH,
  '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'
].filter(Boolean);

/* La cartella del progetto: di solito quella sopra a questo file. Le prove
   girano anche da altrove (dove sta playwright installato), quindi c'e' un
   ripiego su GEPPGO_DIR. Il ripiego non e' mai il percorso di una macchina in
   particolare: un percorso scritto a mano funziona finche' non si cambia
   computer, e poi non funziona piu' - ed e' esattamente quello che e'
   successo. */
const RADICE = fs.existsSync(path.resolve(__dirname, '..', 'Index 2.1.html'))
  ? path.resolve(__dirname, '..')
  : (process.env.GEPPGO_DIR || path.resolve(__dirname, '..'));

const APP = process.env.APP_URL || 'file://' + RADICE + '/Index%202.1.html';

async function apriBrowser(opzioni = {}) {
  const exe = NOTI.find(p => { try { return fs.existsSync(p); } catch (e) { return false; } });
  /* --allow-file-access-from-files: senza, una pagina aperta da file://
     ricaricata trovava ogni tanto localStorage o sessionStorage vuoti, come
     appena nata (4 ricariche su 40 qui; 0 su 80 con l'opzione, e 0 su 40
     servendo l'app da http, che e' quello che fa un telefono). Le prove che
     ricaricano per vedere cosa resta cadevano a caso, e sembrava l'app che
     perdeva i dati. L'app non legge file accanto a se', quindi l'opzione non
     le cambia niente. */
  /* WebGL: le mappe sono MapLibre, che disegna con WebGL, e Chromium senza
     schermo lo da' col disegnatore di ripiego (SwiftShader).
     --enable-unsafe-swiftshader glielo lascia usare anche dove andrebbe
     chiesto. BASTA QUESTA. Le altre due che c'erano (--use-angle=swiftshader
     e --ignore-gpu-blocklist) facevano passare da SwiftShader tutto il
     disegno della pagina, non solo le mappe: far nascere una mappa costava
     1,4 secondi invece di 0,15, il giro delle schermate 70 invece di 48, e
     su GitHub la batteria passava da 66 minuti a quasi due ore, con
     accessibilita e schermi-grandi fermate al limite dei 15 minuti. */
  /* Chi non disegna mappe e vuole i pixel di sempre (le icone, vedi
     fai-le-icone.js) chiede { webgl: false }: i pixel delle icone si
     confrontano con quelli del repo, fatti senza nessuna opzione. */
  const gl = opzioni.webgl === false ? [] : ['--enable-unsafe-swiftshader'];
  opzioni = Object.assign({}, opzioni); delete opzioni.webgl;
  const base = ['--no-sandbox', '--allow-file-access-from-files'].concat(gl);
  /* Gli argomenti di chi apre il browser si aggiungono a questi, non li
     sostituiscono: prima chi passava i suoi (la rete finta) perdeva WebGL. */
  const args = base.concat((opzioni.args || []).filter(a => !base.includes(a)));
  const browser = await chromium.launch(Object.assign({}, exe ? { executablePath: exe } : {}, opzioni, { args }));
  /* Con la rete finta (rete-finta.js) le CDN e le mappe rispondono da un
     server locale: MapLibre va preso li', dove la prova lo conta e lo
     rallenta, e non dal pacchetto (vedi il recinto). */
  const reteFinta = args.some(a => a.startsWith('--host-resolver-rules'));
  /* Le pagine nascono in italiano, sempre. Da quando l'app segue la lingua
     del telefono, ereditare quella del computer su cui girano le prove
     significherebbe provare l'app in inglese senza averlo deciso - ed e' gia'
     successo: due prove che non c'entravano niente sono diventate rosse
     perche' il server delle prove parla inglese. Chi vuole un'altra lingua la
     chiede, e la sua scelta vince. */
  const nuovaPagina = browser.newPage.bind(browser);
  browser.newPage = async (opz = {}) => {
    const { avvisi, ...resto } = opz;
    const page = await recinta(await nuovaPagina(Object.assign({ locale: 'it-IT' }, resto)), { reteFinta });
    if (!avvisi) await avvisoGiaVisto(page);
    return page;
  };
  return browser;
}

/* WEBKIT, il motore di Safari (prova-iphone). Su iPhone il tocco lo smista
   WebKit, e non sempre come Chromium: la fila delle schede di Oggi scorreva
   qui e non sul telefono. Stesso recinto e stessa lingua delle altre pagine.
   Sui server delle prove lo scarica prove.yml; qui, se manca, si dice
   (npx playwright install webkit). */
async function apriWebKit(opzioni = {}) {
  const { webkit } = require('playwright-core');
  const browser = await webkit.launch(opzioni);
  const nuovaPagina = browser.newPage.bind(browser);
  browser.newPage = async (opz = {}) => {
    const { avvisi, ...resto } = opz;
    const page = await recinta(await nuovaPagina(Object.assign({ locale: 'it-IT' }, resto)));
    if (!avvisi) await avvisoGiaVisto(page);
    return page;
  };
  return browser;
}

/* L'AVVISO «I TUOI VIAGGI SONO SOLO SU QUESTO TELEFONO».
   Chi ha dei viaggi senza account lo vede all'apertura (vedi I DATI AL
   SICURO nell'app), e un foglio che compare da solo dopo due secondi e mezzo
   copre i tasti che una prova sta toccando - come la presentazione, che ogni
   prova salta scrivendo geppgo2_intro. Qui lo si da' per visto: lo stesso
   segno che l'app scrive quando l'ha mostrato. Va scritto DOPO lo stato che
   ogni prova semina (che di solito comincia con localStorage.clear()), quindi
   lo si rimette dopo ogni addInitScript della prova; e solo se manca, cosi'
   una prova che ricarica non lo vede cambiare.
   Chi vuole provare proprio gli avvisi apre la pagina con { avvisi: true }. */
const AVVISO_GIA_VISTO = () => { try { if (!localStorage.getItem('geppgo2_avviso_account2')) localStorage.setItem('geppgo2_avviso_account2', String(Date.now())); } catch (e) {} };
async function avvisoGiaVisto(page) {
  const aggiungi = page.addInitScript.bind(page);
  await aggiungi(AVVISO_GIA_VISTO);
  page.addInitScript = async (...a) => { const r = await aggiungi(...a); await aggiungi(AVVISO_GIA_VISTO); return r; };
}

/* IL RECINTO: dalle prove non si esce in rete.
 *
 * COM'E' ANDATA. Da quando c'e' il ponte, l'app prima di chiedere alla mappa
 * chiede a noi - a cyolhqndurgwbivxcssf.supabase.co, il servizio VERO, quello
 * che usano i telefoni delle persone. Le prove intercettavano Overpass e non
 * il ponte: su questo computer la chiamata al ponte non passa (e allora l'app
 * ripiegava su Overpass, che era intercettato, e le prove passavano), ma sul
 * server delle prove automatiche la rete c'e' davvero. Li' il ponte
 * rispondeva sul serio, con quello che c'e' davvero intorno a quelle
 * coordinate, il finto Overpass non veniva interrogato mai, e cinque prove
 * diventavano rosse - una schiantandosi su `chiamate[0]` che non esisteva,
 * perche' nessuna chiamata era passata di li'.
 *
 * MA IL ROSSO ERA IL MENO. Una prova che parla col servizio vero non prova
 * niente: risponde il mondo, non il caso che si voleva provare, e il
 * risultato cambia da un'ora all'altra. E scriveva anche nella memoria
 * condivisa vera, quella di chi usa l'app.
 *
 * COSA PASSA. Solo il guscio: i pacchetti e i caratteri delle CDN, che sono
 * codice e non dati nostri. Tutto il resto - il ponte, Overpass, Nominatim,
 * il meteo, le mappe di Esri - o se lo intercetta la prova, o non succede.
 * MapLibre, che e' un mega, arriva dal pacchetto installato anche dove la CDN
 * risponde: e' la stessa versione, e una prova non aspetta la rete per una
 * mappa (le risposte di Esri finte stanno in test/esri-finto.js).
 * Le rotte che la prova aggiunge dopo vincono su questa, perche' Playwright
 * guarda prima l'ultima registrata: il recinto e' il ripiego, non un muro.
 *
 * Il ponte e' chiuso APPOSTA anche qui: cosi' le prove guardano la strada
 * diretta, che e' quella che resta quando il ponte non c'e'. Che il ponte
 * funzioni lo prova test/prova-ponte.js, che se lo intercetta da solo. */
const FUORI_AMMESSI = new Set([
  'unpkg.com', 'cdn.jsdelivr.net', 'cdn.sheetjs.com', 'fonts.googleapis.com', 'fonts.gstatic.com'
]);

/* I CARATTERI DI GOOGLE COME SUL SERVER DELLE PROVE. Li' arrivano davvero
 * (sono nel recinto), qui il proxy li ferma e si misura col carattere di
 * ripiego, che ha altre larghezze: una scritta che qui ci sta, li' esce.
 * E' successo con la Layout 1: la riga sotto le tappe della Time Table, a
 * 320 px in spagnolo e portoghese, era verde qui e rossa su GitHub.
 * Con CARATTERI_GOOGLE=<cartella> le prove li prendono da una copia
 * locale: nella cartella il foglio di Google (google.css) e i file dei
 * caratteri, col percorso di fonts.gstatic.com e i «/» diventati «_». Come
 * prepararla e' in test/README.md. Senza la variabile non cambia niente. */
const CARATTERI = process.env.CARATTERI_GOOGLE || '';
function carattereLocale(route, url) {
  const fs = require('fs'), path = require('path');
  const file = url.hostname === 'fonts.googleapis.com' ? 'google.css' : url.pathname.slice(1).replace(/\//g, '_');
  const dove = path.join(CARATTERI, file);
  if (!fs.existsSync(dove)) return route.abort('blockedbyclient');
  return route.fulfill({ status: 200, contentType: file.endsWith('.css') ? 'text/css' : 'font/woff2', body: fs.readFileSync(dove) });
}

async function recinta(page, { reteFinta = false } = {}) {
  const fermate = [];
  page.__fuori = fermate;
  /* Si aspetta che la rotta sia davvero posata prima di restituire la
     pagina: registrarla e andare avanti lascia aperta la finestra in cui la
     prova naviga e il recinto non c'e' ancora. */
  await page.route('**/*', route => {
    const u = route.request().url();
    let url;
    try { url = new URL(u); } catch (e) { return route.continue(); }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return route.continue();
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return route.continue();
    if (CARATTERI && /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return carattereLocale(route, url);
    if (!reteFinta && url.hostname === 'unpkg.com' && /^\/maplibre-gl@\d+\.\d+\.\d+\/dist\/maplibre-gl\.(js|css)$/.test(url.pathname)) {
      const file = dentroMapLibre(url.pathname.split('/').pop());
      if (fs.existsSync(file)) return route.fulfill({ status: 200, contentType: file.endsWith('.css') ? 'text/css' : 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(file) });
    }
    if (FUORI_AMMESSI.has(url.hostname)) return route.continue();
    fermate.push(u);
    return route.abort('blockedbyclient');
  });
  return page;
}

/* Quello che il recinto ha fermato, per chi lo vuole controllare. */
function fuoriFermate(page) { return page.__fuori || []; }

/* MapLibre arriva da una CDN: le prove lo servono dal pacchetto installato
   (vedi il recinto). Il percorso lo chiede Node, invece di costruirlo a mano
   da __dirname - che cambia appena un file si sposta di cartella, come e'
   successo portando le prove dentro test/. */
function maplibreJs()  { return dentroMapLibre('maplibre-gl.js'); }
function maplibreCss() { return dentroMapLibre('maplibre-gl.css'); }
function dentroMapLibre(nome) {
  try { return require.resolve('maplibre-gl/dist/' + nome); }
  catch (e) { return path.join(RADICE, 'node_modules/maplibre-gl/dist/', nome); }
}

/* Dove finiscono le immagini che le prove scattano per farsi guardare da un
   essere umano. Non sono controlli: nessuna prova ci fa sopra un'asserzione,
   servono a chi vuole vedere com'era la schermata in quel momento.
   Serve una funzione, e non una costante scritta a mano, perche' due prove
   avevano dentro il percorso della cartella di lavoro di UNA sessione — che
   su qualunque altra macchina non esiste. E' lo stesso errore del percorso
   di Chromium, ripetuto in un altro punto. */
function cartellaFoto() {
  const dir = path.join(os.tmpdir(), 'geppgo-prove');
  try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
  return dir;
}

module.exports = { apriBrowser, apriWebKit, recinta, APP, RADICE, maplibreJs, maplibreCss, cartellaFoto, fuoriFermate, FUORI_AMMESSI };
