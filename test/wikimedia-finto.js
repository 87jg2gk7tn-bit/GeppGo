/* UN WIKIMEDIA FINTO CHE FA COME QUELLO VERO (le foto sfocate su iPhone,
   dicembre 2026). Le prove delle foto non parlano col mondo vero: qui
   Wikimedia risponde da Node, con le stesse regole di quello vero.

   - Le miniature solo nei suoi gradini (https://w.wiki/GHai): un'altra
     larghezza risponde 400 («Use thumbnail sizes listed on…»), come la vera
     da quando i gradini sono obbligatori; e niente piu' grande
     dell'originale (400 anche li').
   - Due indirizzi per le stesse miniature: upload.wikimedia.org e
     thumb.wikimedia.org (dove Wikipedia manda le sue, coi parametri «utm_»
     in fondo, che non contano).
   - commons.wikimedia.org/wiki/Special:FilePath/<file>?width=N rimanda alla
     miniatura (o all'originale, senza width): e' l'immagine di Wikidata.
   - L'API (commons.wikimedia.org/w/api.php) dice misure e indirizzo degli
     originali (prop=imageinfo&iiprop=size|url), le foto scattate intorno a
     un punto (generator=geosearch, per le «altre foto» della scheda di un
     posto) e chi le ha fatte con che licenza (extmetadata: le licenze delle
     foto, dicembre 2026). Ogni file ha la sua licenza (LICENZE, o quella
     di base, CC BY-SA 4.0), e la pagina col suo indirizzo corto (curid).

   Le immagini sono PNG di un colore, grandi quanto dice l'indirizzo: chi
   prova legge i pixel veri del file che e' arrivato. `richieste` tiene gli
   indirizzi chiesti, per vedere che misura si e' chiesta. */
const crypto = require('crypto');
const { pngPieno } = require('./esri-finto');

const GRADINI = [20, 40, 60, 120, 250, 330, 500, 960, 1280, 1920, 3840];
const CORS = { 'access-control-allow-origin': '*' };
/* la cartella di un file, come la fa Wikimedia (l'md5 del nome) */
const cartella = f => { const h = crypto.createHash('md5').update(f).digest('hex'); return h[0] + '/' + h.slice(0, 2); };
const BASE = 'https://upload.wikimedia.org/wikipedia/commons';
const originale = f => `${BASE}/${cartella(f)}/${encodeURIComponent(f)}`;
const miniatura = (f, n, host = 'upload') => `https://${host}.wikimedia.org/wikipedia/commons/thumb/${cartella(f)}/${encodeURIComponent(f)}/${n}px-${encodeURIComponent(f)}`;
const filePath = (f, n) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}${n ? '?width=' + n : ''}`;

const png = new Map();
function immagine(w, h, col) {
  const k = w + 'x' + h + 'x' + col;
  if (!png.has(k)) png.set(k, pngPieno(w, h, col));
  return png.get(k);
}

/* Le licenze delle prove: il nome corto, il codice e l'indirizzo come li
   da' Wikimedia; nonfree per le foto «fair use» di Wikipedia; null per una
   foto senza licenza scritta. */
const LICENZE = {
  'cc-by-sa-4.0': { short: 'CC BY-SA 4.0', code: 'cc-by-sa-4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0' },
  'cc-by-4.0': { short: 'CC BY 4.0', code: 'cc-by-4.0', url: 'https://creativecommons.org/licenses/by/4.0' },
  'cc0': { short: 'CC0', code: 'cc0', url: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en' },
  'pd': { short: 'Public domain', code: 'pd', url: '' },
  'cc-by-nc-sa-2.0': { short: 'CC BY-NC-SA 2.0', code: 'cc-by-nc-sa-2.0', url: 'https://creativecommons.org/licenses/by-nc-sa/2.0' },
  'cc-by-nd-4.0': { short: 'CC BY-ND 4.0', code: 'cc-by-nd-4.0', url: 'https://creativecommons.org/licenses/by-nd/4.0' },
  'nonfree': { short: 'Fair use', code: 'fair use', url: '', nonfree: true },
  'nessuna': null
};
function metadati(f, licenze) {
  const k = licenze && Object.prototype.hasOwnProperty.call(licenze, f) ? licenze[f] : 'cc-by-sa-4.0';
  const l = LICENZE[k];
  const md = { Artist: { value: '<a href="//commons.wikimedia.org/wiki/User:Zeta">Zeta Fotografa</a>' } };
  if (l) { md.LicenseShortName = { value: l.short }; md.License = { value: l.code }; if (l.url) md.LicenseUrl = { value: l.url }; if (l.nonfree) md.NonFree = { value: 'true' }; }
  return md;
}
const curid = f => 1000 + (crypto.createHash('md5').update(f).digest()[0] << 4);
/* ORIG: { 'Nome.jpg': [larghezza, altezza] }. intorno: i file delle «altre
   foto» (geosearch). licenze: { 'Nome.jpg': chiave di LICENZE }. */
async function wikimediaFinto(page, ORIG, { intorno = [], licenze = {} } = {}) {
  const richieste = [];
  const colore = f => { const h = crypto.createHash('md5').update(f).digest(); return [60 + h[0] % 120, 60 + h[1] % 120, 60 + h[2] % 120]; };
  await page.route(/^https:\/\/(upload|thumb)\.wikimedia\.org\//, route => {
    const u = new URL(route.request().url());
    richieste.push(u.href);
    const p = decodeURIComponent(u.pathname);
    const t = /^\/wikipedia\/commons\/thumb\/[0-9a-f]\/[0-9a-f]{2}\/([^/]+)\/(\d+)px-[^/]+$/.exec(p);
    const o = /^\/wikipedia\/commons\/[0-9a-f]\/[0-9a-f]{2}\/([^/]+)$/.exec(p);
    const f = t ? t[1] : o && o[1], m = ORIG[f];
    if (!m) return route.fulfill({ status: 404, headers: CORS, body: '' });
    let w = m[0];
    if (t) {
      w = +t[2];
      if (!GRADINI.includes(w)) return route.fulfill({ status: 400, contentType: 'text/html', headers: CORS, body: 'Use thumbnail sizes listed on https://w.wiki/GHai' });
      if (w > m[0]) return route.fulfill({ status: 400, contentType: 'text/html', headers: CORS, body: 'Image was not scaled, is the requested width bigger than the source?' });
    }
    return route.fulfill({ status: 200, contentType: 'image/png', headers: Object.assign({ 'cache-control': 'max-age=3600' }, CORS), body: immagine(w, Math.round(w * m[1] / m[0]), colore(f)) });
  });
  /* Quello vero rimanda alla miniatura (o all'originale); Playwright non
     risponde con un rimando, e qui si risponde con l'immagine a cui
     rimanderebbe, con le stesse regole */
  await page.route(/^https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\//, route => {
    const u = new URL(route.request().url());
    richieste.push(u.href);
    const f = decodeURIComponent(u.pathname.split('/').pop()), m = ORIG[f], n = +(u.searchParams.get('width') || 0);
    if (!m) return route.fulfill({ status: 404, headers: CORS, body: '' });
    const w = n && n < m[0] ? n : m[0];
    if (n && (!GRADINI.includes(n) || n > m[0])) return route.fulfill({ status: 400, contentType: 'text/html', headers: CORS, body: 'Use thumbnail sizes listed on https://w.wiki/GHai' });
    return route.fulfill({ status: 200, contentType: 'image/png', headers: Object.assign({ 'cache-control': 'max-age=3600' }, CORS), body: immagine(w, Math.round(w * m[1] / m[0]), colore(f)) });
  });
  await page.route(/^https:\/\/commons\.wikimedia\.org\/w\/api\.php/, route => {
    const q = new URL(route.request().url()).searchParams;
    const json = body => route.fulfill({ status: 200, contentType: 'application/json', headers: CORS, body: JSON.stringify(body) });
    if (q.get('generator') === 'geosearch') {
      const pages = {};
      intorno.forEach((f, i) => {
        const m = ORIG[f], larg = +(q.get('iiurlwidth') || 0);
        pages[100 + i] = { pageid: 100 + i, ns: 6, title: 'File:' + f.replace(/_/g, ' '), index: i + 1, imageinfo: [Object.assign({ url: originale(f), descriptionurl: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f), descriptionshorturl: 'https://commons.wikimedia.org/w/index.php?curid=' + curid(f), width: m[0], height: m[1], extmetadata: metadati(f, licenze) },
          larg && larg < m[0] ? { thumburl: miniatura(f, larg), thumbwidth: larg, thumbheight: Math.round(larg * m[1] / m[0]) } : {})] };
      });
      return json({ query: { pages } });
    }
    const titoli = (q.get('titles') || '').split('|').filter(Boolean), pages = {};
    titoli.forEach((t, i) => {
      const f = t.replace(/^File:/, '').replace(/ /g, '_'), m = ORIG[f];
      const ii = {};
      if (/size/.test(q.get('iiprop') || '') && m) Object.assign(ii, { width: m[0], height: m[1] });
      if (/url/.test(q.get('iiprop') || '') && m) Object.assign(ii, { url: originale(f), descriptionurl: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f), descriptionshorturl: 'https://commons.wikimedia.org/w/index.php?curid=' + curid(f) });
      if (/extmetadata/.test(q.get('iiprop') || '')) ii.extmetadata = metadati(f, licenze);
      pages[m ? 200 + i : -1 - i] = m ? { title: t, imageinfo: [ii] } : { title: t, missing: '' };
    });
    return json({ query: { pages } });
  });
  return { richieste };
}

/* Solo le licenze, per le prove che le immagini le servono da sé: l'API
   dice chi ha fatto ogni file chiesto e con che licenza (quella di base, CC
   BY-SA 4.0, o quella di licenze), senza misure. Senza una risposta cosi'
   l'app non sa la licenza, e una foto di Wikimedia non la mostra. */
async function licenzeFinte(page, { licenze = {} } = {}) {
  await page.route(/^https:\/\/commons\.wikimedia\.org\/w\/api\.php/, route => {
    const q = new URL(route.request().url()).searchParams, pages = {};
    (q.get('titles') || '').split('|').filter(Boolean).forEach((t, i) => {
      const f = t.replace(/^File:/, '').replace(/ /g, '_');
      pages[300 + i] = { title: t, imageinfo: [{ descriptionurl: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f), descriptionshorturl: 'https://commons.wikimedia.org/w/index.php?curid=' + curid(f), extmetadata: metadati(f, licenze) }] };
    });
    route.fulfill({ status: 200, contentType: 'application/json', headers: CORS, body: JSON.stringify({ query: { pages } }) });
  });
}

module.exports = { wikimediaFinto, licenzeFinte, metadati, GRADINI, originale, miniatura, filePath, cartella, LICENZE, curid };
