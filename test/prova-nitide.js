/* LE FOTO NITIDE SU IPHONE (dicembre 2026). La copertina della scheda dei
   Giardini del Lussemburgo (viaggio Parigi 26) era sfocata sull'iPhone. La
   causa: la foto salvata era la miniatura da 330 px che Wikipedia manda da
   thumb.wikimedia.org (coi parametri «utm_» in fondo); l'app riconosceva
   solo upload.wikimedia.org, e la copertina la mostrava cosi' com'era,
   ingrandita sette volte (390 x 524 punti, a densita' 3). E anche con
   l'indirizzo giusto la misura si sceglieva sulla larghezza del riquadro, in
   punti e non in pixel del telefono, fino a 1280.
   La regola: una foto e' nitida se la larghezza a cui e' disegnata, in
   punti CSS, per il devicePixelRatio non supera la larghezza in pixel del
   file. Qui si prova in WebKit, il motore di Safari, come un iPhone
   (390 x 844, densita' 3, tocco), con un Wikimedia finto che fa come quello
   vero (test/wikimedia-finto.js), e i pixel si leggono dal file arrivato:
   1. Oggi: le foto delle schede, e dei segnaposto della mappa;
   2. le copertine: la tappa dei Giardini del Lussemburgo salvata come
      miniatura di thumb.wikimedia.org chiede a Wikimedia il gradino giusto
      (3840) ed e' nitida; cosi' una tappa salvata col vecchio indirizzo da
      400 px (che oggi Wikimedia rifiuta), una foto di Wikidata
      (Special:FilePath) e una verticale;
   3. un originale troppo piccolo per la copertina: una stampa con lo
      scotch alla sua misura nitida, sopra il colore del tipo di tappa; uno
      minuscolo: il colore e l'icona;
   4. le altre foto della scheda (appiccicate col nastro), le miniature
      dell'elenco dei luoghi salvati e dei posti del Programma;
   5. il fotolibro da sfogliare: le proprie foto (dalla foto piena, non
      dalla miniatura da 480), quella di un compagno che sul telefono e'
      solo una miniatura (si scarica intera), quella di Wikimedia (il suo
      gradino);
   6. nessun errore in pagina.
   Sul codice di prima (8683e0c) bocciano la 1, la 2, la 3, la 4 e la 5.
   `node test/prova-nitide.js 2 3` fa solo la 2 e la 3. */
const fs = require('fs');
const path = require('path');
const { apriWebKit, APP, RADICE } = require('./browser');
const { serverFinti } = require('./rete-finta');
const { apriPagina, giornoA, iso, att } = require('./schermate');
const { semina, instrada } = require('./fotolibro-aiuti');
const { wikimediaFinto, miniatura, originale, filePath } = require('./wikimedia-finto');

const r = [], err = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (n, f) => { if (!fare(n)) return; try { await f(); } catch (e) { ok(`${n}. si è fermata`, false, String((e && e.message) || e).split('\n')[0].slice(0, 200)); } };

/* Gli originali (larghezza, altezza) */
const ORIG = {
  'LuxembourgMontparnasse.JPG': [3872, 2592],
  'Notre-Dame_de_Paris.jpg': [4000, 3000],
  'Tour_Eiffel_Trocadero.jpg': [3000, 2000],
  'Sainte-Chapelle_vitraux.jpg': [2000, 3000],
  'Pantheon_Paris.jpg': [1600, 1067],
  'Musee_Rodin.jpg': [500, 375],
  'Bouquiniste.jpg': [240, 160],
  'Fontaine_Medicis.jpg': [3000, 2000], 'Palais_du_Luxembourg.jpg': [2400, 1600], 'Senat_jardin.jpg': [1800, 1350]
};
const LUX = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/LuxembourgMontparnasse.JPG/330px-LuxembourgMontparnasse.JPG?utm_source=it.wikipedia.org&utm_campaign=api&utm_content=thumbnail';
/* le tappe del primo giorno, con la foto come l'app l'ha salvata */
const TAPPE = [
  ['Giardini del Lussemburgo', null, 'aperto'],
  ['Notre-Dame', miniatura('Notre-Dame_de_Paris.jpg', 400), 'chiuso'],
  ['Tour Eiffel', filePath('Tour_Eiffel_Trocadero.jpg', 400), 'aperto'],
  ['Sainte-Chapelle', miniatura('Sainte-Chapelle_vitraux.jpg', 330, 'thumb') + '?utm_source=fr.wikipedia.org&utm_campaign=api&utm_content=thumbnail', 'chiuso'],
  ['Panthéon', miniatura('Pantheon_Paris.jpg', 330), 'chiuso'],
  ['Musée Rodin', miniatura('Musee_Rodin.jpg', 330), 'chiuso'],
  ['Bouquiniste', originale('Bouquiniste.jpg'), 'aperto']
];
const PARIGI = () => {
  const giorni = [0, 1, 2].map(i => ({ id: 'p' + i, date: iso(giornoA(i)), title: '', activities: [] }));
  giorni[0].activities = TAPPE.map(([nome, foto], i) => att(500 + i, nome, (9 + i) + ':00', (9 + i) + ':45', 48.8467 + i * 0.004, 2.3364 + i * 0.003, { photo: foto || LUX, type: 'outdoor' }));
  giorni[1].activities = [att(600, 'Musée d\'Orsay', '10:00', '12:00', 48.86, 2.3266)];
  giorni[2].activities = [att(700, 'Notre-Dame, di nuovo', '10:00', '11:00', 48.853, 2.3499, { photo: miniatura('Notre-Dame_de_Paris.jpg', 400) })];
  return { id: 1, name: 'Parigi 26', destination: 'Parigi', currency: 'EUR', status: 'open', start: giorni[0].date, end: giorni[2].date,
    participants: [{ id: 1, name: 'Zelda', isMe: true }, { id: 2, name: 'Yuri' }], guests: [], hotels: [], tickets: [], expenses: [], weather: {}, createdAt: 1, days: giorni,
    pois: [{ id: 901, name: 'Giardini del Lussemburgo', lat: 48.8467, lng: 2.3364, photo: LUX, priority: 'essential', assignedDay: null },
      { id: 902, name: 'Panthéon', lat: 48.8462, lng: 2.3464, photo: miniatura('Pantheon_Paris.jpg', 330), priority: 'essential', assignedDay: null }] };
};

/* Le foto a schermo dentro sel: per ognuna i pixel veri del file arrivato
   (letto di nuovo e decodificato) e la larghezza a cui e' disegnata, in
   punti: con object-fit:cover la foto si allarga finche' copre anche
   l'altezza del riquadro. Le foto delle pagine del libro sono SVG: la loro
   scatola e' quella del disegno, alla scala della pagina. */
const misura = (p, sel) => p.evaluate(async sel => {
  const out = [];
  for (const el of document.querySelectorAll(sel)) {
    const svg = el.tagName.toLowerCase() === 'image';
    const url = svg ? el.getAttribute('href') : (el.currentSrc || el.getAttribute('src'));
    if (!url || (!svg && !(el.complete && el.naturalWidth))) continue;
    let fw = 0, fh = 0;
    try { const b = await (await fetch(url)).blob(), bm = await createImageBitmap(b); fw = bm.width; fh = bm.height; if (bm.close) bm.close(); } catch (e) { out.push({ url: url.slice(0, 120), errore: String(e) }); continue; }
    let bw, bh, modo;
    if (svg) {
      const s = el.ownerSVGElement, k = s.clientWidth / s.viewBox.baseVal.width;
      bw = +el.getAttribute('width') * k; bh = +el.getAttribute('height') * k; modo = 'cover';
    } else { bw = el.clientWidth; bh = el.clientHeight; modo = getComputedStyle(el).objectFit; }
    if (!bw || !bh) continue;
    const disegnata = modo === 'cover' ? Math.max(bw, bh * fw / fh) : modo === 'contain' ? Math.min(bw, bh * fw / fh) : bw;
    out.push({ url: url.startsWith('blob:') ? 'blob' : decodeURIComponent(url.split('/').pop()).slice(0, 60), fw, fh, bw: Math.round(bw), bh: Math.round(bh), disegnata: Math.round(disegnata), dpr: devicePixelRatio,
      nitida: disegnata * devicePixelRatio <= fw * 1.01 });
  }
  return out;
}, sel);
const sfocate = xs => xs.filter(x => x.errore || !x.nitida).map(x => x.errore ? `${x.url}: ${x.errore}` : `${x.url} ${x.fw} px per ${x.disegnata} punti × ${x.dpr}`);
/* aspetta che le foto dentro sel smettano di cambiare: arrivate, e misurate
   (senza srcset) o rimaste con lo srcset perche' bastava */
const ferme = async (p, sel, ms = 9000) => {
  await p.waitForFunction(sel => [...document.querySelectorAll(sel)].every(i => i.complete && (!i.hasAttribute('srcset') || i.dataset.misurata)), sel, { timeout: ms }).catch(() => {});
  await p.waitForTimeout(400);
};

(async () => {
  let wk;
  try { wk = await apriWebKit(); } catch (e) {
    ok('WebKit', !process.env.PROVE_TUTTE, 'saltata: WebKit non è installato (npx playwright install webkit)' + (process.env.PROVE_TUTTE ? ' — e qui non si può saltare' : ''));
    console.log(r.join('\n')); process.exit(process.env.PROVE_TUTTE ? 1 : 0);
  }
  /* L'app in http, come sul sito (da file:// WebKit non legge i file accanto
     alla pagina), senza service worker: la pagina e' quella che si prova,
     anche la copia che va online */
  const file = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
  const srv = await serverFinti({ html: fs.readFileSync(file, 'utf8') });
  const IPHONE = { deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' };
  /* Wikimedia finto prima che l'app parta (dopo, l'app avrebbe gia' chiesto
     e preso il silenzio per «senza rete»); per il libro anche le sagome dei
     paesi e il resto di instrada, sotto Wikimedia */
  const apri = async (chiave, { libro = false } = {}) => {
    let wiki = null;
    const p = await apriPagina(wk, { viaggi: [PARIGI()], indirizzo: srv.app + '/Index%202.1.html', larghezza: 390, altezza: 844, errori: err, chiave: chiave + Math.random(), opzioni: IPHONE,
      prima: async q => { if (libro) await instrada(q, {}); wiki = await wikimediaFinto(q, ORIG, { intorno: ['Fontaine_Medicis.jpg', 'Palais_du_Luxembourg.jpg', 'Senat_jardin.jpg'] }); } });
    return { p, wiki };
  };
  /* la scheda di una tappa, quando la sua copertina ha finito: la foto
     misurata, o il ripiego col colore del tipo */
  const scheda = async (p, id) => {
    await p.evaluate(id => { try { closeSheet('mPosto'); } catch (e) {} const c = document.querySelector('#mPosto .copertina'); if (c) c.remove(); apriPosto({ di: 0, id }); }, id);
    await p.waitForFunction(() => { const c = document.querySelector('#mPosto.active .copertina'); if (!c) return false; const i = c.querySelector('img.cp-foto'); return c.classList.contains('senza-foto') || (i && i.dataset.misurata && i.complete); }, null, { timeout: 12000 }).catch(() => {});
    await ferme(p, '#mPosto .copertina img');
    return p.evaluate(() => {
      const c = document.querySelector('#mPosto .copertina'), img = c && c.querySelector('img.cp-foto'), sc = c && c.querySelector('.cp-scotch');
      return c ? { stampa: c.classList.contains('cp-stampa'), senza: c.classList.contains('senza-foto'), icona: !!c.querySelector('.cp-tipo'), img: !!img, scotch: !!sc,
        largaStampa: img ? img.clientWidth : 0, copertina: c.clientWidth, fondo: getComputedStyle(c).backgroundColor, tipoC: c.style.getPropertyValue('--tipo-c'),
        src: img ? decodeURIComponent((img.currentSrc || img.src).split('/').pop()) : '' } : null;
    });
  };

  // ── 1. Oggi: le schede-foto e i segnaposto ───────────────────────────
  await prova(1, async () => {
    const { p } = await apri('nit-1-');
    await p.evaluate(() => go('plan'));
    await p.waitForTimeout(800);
    /* le schede fuori dallo schermo arrivano quando ci si avvicina (loading
       lazy): la fila si scorre fino in fondo */
    for (let k = 0; k < 8; k++) { await p.evaluate(k => { const f = document.querySelector('#plan .og-tappe'); if (f) f.scrollLeft = k * 260; }, k); await p.waitForTimeout(250); }
    await ferme(p, '#plan .og-tappe .stampa .lastra img');
    const xs = await misura(p, '#plan .og-tappe .stampa .lastra img');
    ok('1. Oggi: ogni foto delle schede ha i pixel che servono (disegnata in punti × 3 ≤ larghezza del file)', xs.length >= 4 && !sfocate(xs).length,
      `${xs.length} foto · ` + (sfocate(xs).slice(0, 3).join('; ') || xs.slice(0, 3).map(x => `${x.url} ${x.fw} px per ${x.disegnata} punti`).join('; ')));
    /* i segnaposto: se la mappa c'e' (WebGL), i tondi con la foto */
    await p.waitForFunction(() => document.querySelectorAll('#plan .og-spilla .sp-foto img').length > 0, null, { timeout: 8000 }).catch(() => {});
    await ferme(p, '#plan .og-spilla .sp-foto img');
    const sp = await misura(p, '#plan .og-spilla .sp-foto img');
    const mappa = await p.evaluate(() => !!(homeMapObj && vivo(homeMapObj)));
    ok('1. e i tondi con la foto sulla mappa di Oggi', !mappa || (sp.length >= 3 && !sfocate(sp).length),
      mappa ? `${sp.length} segnaposto · ` + (sfocate(sp).slice(0, 3).join('; ') || 'nitidi') : 'la mappa qui non c\'è (WebGL)');
    await p.close();
  });

  // ── 2 e 3. le copertine ──────────────────────────────────────────────
  let cop = null;
  if (fare(2) || fare(3)) {
    const { p, wiki } = await apri('nit-2-');
    cop = { p, wiki, schede: {} };
    for (let i = 0; i < TAPPE.length; i++) {
      const prima = wiki.richieste.length;
      const s = await scheda(p, 500 + i);
      const xs = await misura(p, '#mPosto .copertina img.cp-foto');
      cop.schede[TAPPE[i][0]] = Object.assign({}, s, { xs, chieste: wiki.richieste.slice(prima).map(u => decodeURIComponent(u.split('?')[0].split('/').pop())) });
    }
  }
  await prova(2, async () => {
    const S = cop.schede, lux = S['Giardini del Lussemburgo'];
    ok('2. la copertina dei Giardini del Lussemburgo, salvata come miniatura da 330 px di thumb.wikimedia.org, chiede a Wikimedia il gradino giusto: 3840 px',
      !!lux && lux.chieste.includes('3840px-LuxembourgMontparnasse.JPG') && /^3840px-LuxembourgMontparnasse\.JPG/.test(lux.src), JSON.stringify(lux && { src: lux.src, chieste: lux.chieste }));
    ok('2. ed è nitida: 3872 × 2592 in originale, il file arrivato ha i pixel per la larghezza a cui è disegnata × 3',
      !!lux && lux.xs.length === 1 && lux.xs[0].nitida && !lux.stampa, JSON.stringify(lux && lux.xs[0]));
    const altre = ['Notre-Dame', 'Tour Eiffel', 'Sainte-Chapelle'].map(n => ({ n, s: S[n] }));
    ok('2. lo stesso per la tappa salvata col vecchio indirizzo da 400 px, per la foto di Wikidata (Special:FilePath) e per una verticale: nitide, a tutta copertina',
      altre.every(({ s }) => s && s.xs.length === 1 && s.xs[0].nitida && !s.stampa && !s.senza),
      altre.map(({ n, s }) => `${n}: ${s ? `${s.src} ${s.xs[0] ? s.xs[0].fw + ' px per ' + s.xs[0].disegnata + ' punti' : 'nessuna foto'}` : '?'}`).join(' · '));
    const verticale = S['Sainte-Chapelle'];
    ok('2. alla foto verticale basta il gradino più piccolo che serve (1280), non il più grande', !!verticale && /^1280px-/.test(verticale.src), verticale && verticale.src);
    /* E quando la misura dell'originale si sa gia' prima che la copertina si
       disegni (l'hanno chiesta le schede di Oggi): srcset arriva fino
       all'originale, e con sizes da foto orizzontale («202vw») il telefono
       scaricava l'originale intero, 2000 px per 390 punti. Il 1° dicembre
       2026 la prova qui sopra e' caduta cosi' su main, quando le schede di
       Oggi avevano fatto prima; qui lo si fa apposta. */
    const { p: p2 } = await apri('nit-2b-');
    await p2.evaluate(u => fotoMisure([fotoWiki(u)]), TAPPE[3][1]);
    const nota = await scheda(p2, 503);
    ok('2. e anche quando la misura dell\'originale si sa già prima della copertina: il gradino da 1280, non l\'originale (sizes dice quanto è larga una foto verticale disegnata)',
      !!nota && /^1280px-/.test(nota.src), nota && nota.src);
    await p2.close();
    const n400 = cop.wiki.richieste.filter(u => /\/400px-/.test(u) && !/thumb\.wikimedia/.test(u)).length;
    ok('2. e nessuna misura fuori dai gradini di Wikimedia viene chiesta per le copertine (il vecchio indirizzo da 400 px resta solo come ripiego)', Object.values(S).every(s => !s.chieste.some(c => /^400px-/.test(c))), `${n400} richieste da 400 px in tutto`);
  });
  await prova(3, async () => {
    const S = cop.schede;
    const stampe = ['Panthéon', 'Musée Rodin'].map(n => ({ n, s: S[n] }));
    ok('3. un originale troppo piccolo per la copertina (1600 e 500 px) diventa una stampa con lo scotch, alla sua misura nitida',
      stampe.every(({ s }) => s && s.stampa && s.scotch && s.img && s.xs.length === 1 && s.xs[0].nitida && s.largaStampa < s.copertina),
      stampe.map(({ n, s }) => `${n}: ${JSON.stringify(s && { stampa: s.stampa, scotch: s.scotch, larga: s.largaStampa, misura: s.xs[0] })}`).join(' · '));
    const atteso = n => { const s = S[n], [w, h] = ORIG[n === 'Panthéon' ? 'Pantheon_Paris.jpg' : 'Musee_Rodin.jpg']; return s ? Math.floor(Math.min(w / 3, s.copertina * .74, 468 * .4 * w / h)) : -1; };
    ok('3. la stampa è larga quanto i pixel dell\'originale divisi per la densità (senza uscire dalla copertina), sopra il colore del tipo di tappa',
      stampe.every(({ n, s }) => s && Math.abs(s.largaStampa - atteso(n)) <= 1 && !!s.tipoC && !/rgba\(0, 0, 0, 0\)/.test(s.fondo)),
      stampe.map(({ n, s }) => `${n}: ${s && s.largaStampa} punti (attesi ${atteso(n)}), fondo ${s && s.fondo}`).join(' · '));
    const min = S['Bouquiniste'];
    ok('3. un originale minuscolo (240 px): niente francobollo, il colore e l\'icona del tipo', !!min && min.senza && min.icona && !min.img && !min.stampa, JSON.stringify(min));
  });

  // ── 4. le altre foto della scheda e le miniature degli elenchi ───────
  await prova(4, async () => {
    const p = cop ? cop.p : (await apri('nit-4-')).p;
    await scheda(p, 500);
    await p.waitForFunction(() => document.querySelectorAll('#psCollage .stampa.appiccicata img').length >= 3, null, { timeout: 9000 }).catch(() => {});
    await ferme(p, '#psCollage img');
    const ap = await misura(p, '#psCollage .stampa.appiccicata img');
    ok('4. le altre foto della scheda, appiccicate col nastro, sono nitide', ap.length === 3 && !sfocate(ap).length, `${ap.length} foto · ` + (sfocate(ap).join('; ') || ap.map(x => `${x.fw} px per ${x.disegnata}`).join(', ')));
    await p.evaluate(() => { closeSheet('mPosto'); go('discover'); renderSaved(); renderProgramPlaces(); });
    await p.waitForTimeout(500);
    await ferme(p, '#savedPOIs img, #progPOIs img');
    const el = await misura(p, '#savedPOIs img, #progPOIs img');
    ok('4. le miniature dei luoghi salvati e dei posti del Programma sono nitide', el.length >= 5 && !sfocate(el).length, `${el.length} miniature · ` + (sfocate(el).slice(0, 3).join('; ') || 'nitide'));
    await p.close();
  });

  // ── 5. il fotolibro da sfogliare ─────────────────────────────────────
  await prova(5, async () => {
    const { p } = await apri('nit-5-', { libro: true });
    /* un cloud finto quanto basta a fotoPiena: la foto piena di un compagno
       si scarica da un indirizzo firmato (qui un data: fatto nel browser) */
    await p.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 2560; c.height = 1920;
      const g = c.getContext('2d'); g.fillStyle = '#4a6b8a'; g.fillRect(0, 0, c.width, c.height);
      window.__piene = { 'c1/yuri.jpg': c.toDataURL('image/jpeg', 0.8) };
      const q = { select() { return q; }, eq() { return q; }, then(ok) { return Promise.resolve({ data: [], error: null }).then(ok); } };
      sb = { from: () => q, storage: { from: () => ({ createSignedUrl: percorso => Promise.resolve({ data: window.__piene[percorso] ? { signedUrl: window.__piene[percorso] } : null }) }) } };
      session = { user: { id: 'uid-zelda', email: 'q@x.it' } }; myUid = 'uid-zelda';
    });
    /* le proprie (piene sul telefono) il primo giorno, quella di Yuri (sul
       telefono solo la miniatura da 480) il secondo; il terzo nessuna: la
       foto della tappa, da Wikimedia */
    const ids = await semina(p, [{ giorno: 0, w: 4000, h: 3000 }, { giorno: 0, w: 3000, h: 4000 }, { giorno: 1, w: 480, h: 360, chi: 'uid-yuri', cloudId: 'k-yuri', soloMini: true }]);
    await p.evaluate(async id => {
      const db = await idbP(), v = await new Promise(ok => { const q = db.transaction('ph').objectStore('ph').get(id); q.onsuccess = e => ok(e.target.result); });
      v.percorso = 'c1/yuri.jpg';
      await new Promise(ok => { const q = db.transaction('ph', 'readwrite').objectStore('ph').put(v); q.onsuccess = ok; });
    }, ids[2]);
    /* Le foto dei posti entrano dopo la loro licenza, chiesta a Wikimedia, e
       una nuova impaginazione: si aspetta che ci siano, non un tempo fisso
       (con 600 ms, su GitHub con le prove in parallelo, a volte non c'erano
       ancora). */
    await p.evaluate(async () => { await apriLibro(1); await new Promise(r => setTimeout(r, 400)); libroWiki(true); });
    await p.waitForFunction(() => { const l = libroDi(T()); return !!l && (l.pagine || []).some(x => (x.foto || []).some(k => String(k).startsWith('w:'))); }, null, { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(300);
    /* Dagli interni nello stile della copertina (dicembre 2026) le pagine
       mettono le foto in tondi e stampe, e sfogliando sul telefono la
       miniatura da 480 px del compagno basta: la sua foto va in copertina,
       «La tua foto» a tutta pagina, dove serve quella piena */
    await p.evaluate(() => { const t = T(), l = libroDi(t), c = l.pagine[0]; Object.assign(c, { stile: 'foto', mia: 'c:k-yuri', foto: ['c:k-yuri'], taglio: { fx: 0.5, fy: 0.5, z: 1 } }); libroCambiato(t, l); });
    const pagine = await p.evaluate(() => libroDi(T()).pagine.map((x, i) => ({ i, tipo: x.tipo, foto: x.foto || [] })));
    const viste = [];
    for (const pg of pagine.filter(x => x.foto.length)) {
      await p.evaluate(async i => { const V = libroVista; if (!V) await libroSfoglia(i); else { V.i = V.viste.findIndex(v => v.includes(i)); libroVistaDisegna(); } }, pg.i);
      /* prima la pagina, poi le sue foto: il libro si apre disegnando al
         fotogramma dopo, e finche' la pagina non c'e' «nessuna foto in corso»
         e' vero e non dice niente (su GitHub, col fotogramma arrivato in
         ritardo, si misurava la miniatura della copertina) */
      await p.waitForFunction(() => { const f = [...document.querySelectorAll('#lbsPalco image[data-ref]')]; return f.length > 0 && f.every(x => x.dataset.pronta) && libroMeglioInCorso.size === 0; }, null, { timeout: 20000 }).catch(() => {});
      await p.waitForTimeout(300);
      const xs = await misura(p, '#lbsPalco image[data-ref]');
      viste.push({ pagina: pg.i, foto: pg.foto, xs });
    }
    const tutte = viste.flatMap(v => v.xs.map(x => Object.assign({ pagina: v.pagina }, x)));
    const chi = k => viste.some(v => v.foto.includes(k));
    ok('5. il libro ha le pagine con le proprie foto, con quella del compagno e con quella di Wikimedia', chi('l:' + ids[0]) && viste.some(v => v.foto.some(k => /^c:k-yuri$/.test(k))) && viste.some(v => v.foto.some(k => k.startsWith('w:'))),
      viste.map(v => `p${v.pagina}: ${v.foto.join(', ').slice(0, 80)}`).join(' · '));
    ok('5. sfogliando, ogni foto delle pagine ha i pixel che servono (anche quella del compagno, scaricata intera, e quella di Wikimedia)', tutte.length >= 4 && !sfocate(tutte).length,
      `${tutte.length} foto · ` + (sfocate(tutte).slice(0, 4).join('; ') || tutte.slice(0, 4).map(x => `${x.fw} px per ${x.disegnata}`).join(', ')));
    const scaricata = await p.evaluate(async id => { const v = await fotoUna(id); return !!(v && v.data); }, ids[2]);
    ok('5. e la foto piena del compagno, scaricata per il libro, resta sul telefono', scaricata);
    await p.close();
  });

  if (cop && cop.p && !cop.p.isClosed()) await cop.p.close();
  await wk.close();
  srv.chiudi();
  ok('6. nessun errore in pagina', !err.length, err.slice(0, 3).join(' | '));
  console.log(r.join('\n'));
  const buoni = r.filter(x => x.startsWith('  OK')).length;
  console.log(`\n${buoni}/${r.length} passati`);
  process.exit(buoni === r.length ? 0 : 1);
})().catch(e => { console.log(r.join('\n')); console.log('si è fermata: ' + (e && e.stack || e)); process.exit(1); });
