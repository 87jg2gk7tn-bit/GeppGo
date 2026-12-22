/* CERCARE UN INDIRIZZO (dicembre 2026, «LA RICERCA DEGLI INDIRIZZI»).

   Dal telefono: nel foglio «Alloggio», «Via capitano grandi 5 bormio» dava
   «Non lo trovo» e li' si restava. Chiesto dal vivo a tutti e due i servizi
   (test/indirizzi-dal-vivo.js), quella via su OpenStreetMap non c'e',
   nemmeno col nome ufficiale; e l'app non provava il paese, perche' lo
   cercava solo dopo una virgola. Photon, che doveva fare da ripiego, non
   aveva mai risposto: gli si chiedeva «lang=it», e lui risponde errore 400.
   Con Photon e Nominatim simulati (test/osm-finto.js, che si comporta come
   loro):
   1. mentre si scrive, nell'alloggio: niente prima della quarta lettera, una
      domanda sola a chi scrive di fila, e almeno 400 ms dopo l'ultimo tasto;
      solo Photon, mai Nominatim; il testo e la zona del viaggio arrotondata,
      mai «lang=it»; cancellare una lettera e riscriverla non rifa' la domanda;
   2. il nome a meta' («via peccedi»), con errori di battitura, l'albergo
      storpiato, e la via uguale in due paesi (prima quella del viaggio);
   3. il civico che manca: la via proposta, «Ho trovato la via, non il
      numero: sposta il punto se serve.», la mappa aperta li', e l'indirizzo
      col numero scritto che resta anche spostando il punto e salvando;
   4. la via che non c'e' (quella di Bormio, com'e' scritta e col nome
      ufficiale): la mappa si apre su Bormio, il testo passa da solo in
      «Indirizzo a mano», resta col punto scelto sulla mappa, ed e'
      l'indirizzo mostrato dell'alloggio;
   5. il testo non si perde: una cosa che non esiste, senza rete, salvando
      senza aver cercato, col link gia' incollato, cambiando il punto;
   6. la tappa: il nome e l'indirizzo con la stessa ricerca, Nominatim solo
      lasciando il campo o con «Cerca»; la via che non c'e'; salvata con
      l'indirizzo scritto, anche senza un punto, e ritrovato riaprendola;
   7. Scopri: le righe mentre si scrive (Photon), le schede con Invio;
   8. le citta' del viaggio, mentre si scrivono: solo Photon, solo citta';
   9. cinque lingue a 320, 390 e 430 px e la versione larga: niente italiano
      rimasto, niente che esce di lato, tasti da 44;
  10. axe: nessuna violazione grave, nei due temi;
  11. WebKit come un iPhone: il dito su un suggerimento con la tastiera
      aperta lo prende al primo tocco, nell'alloggio e nella tappa;
  12. nessun errore in pagina.

   `node test/prova-indirizzi.js 3 4` fa solo la 3 e la 4. Controprova:
   APP_URL col file del codice di prima. */
const fs = require('fs');
const path = require('path');
const { apriBrowser, apriWebKit, APP, RADICE } = require('./browser');
const { serverFinti } = require('./rete-finta');
const { apriPagina, giornoA, iso } = require('./schermate');
const { osmFinto } = require('./osm-finto');

const r = [], errori = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (nome, f) => { try { await f(); } catch (e) { ok(nome + ' — si è fermata', false, String((e && e.message) || e).split('\n')[0].slice(0, 260)); } };
const AXE = require.resolve('axe-core/axe.min.js');

/* ── il viaggio: quattro giorni a Bormio, da oggi ─────────────────────────── */
const G = [0, 1, 2, 3].map(i => iso(giornoA(i)));
const viaggio = (nome, destLoc, altro = {}) => Object.assign({
  id: 1, name: nome, destination: nome, currency: 'EUR', status: 'open', start: G[0], end: G[3], destLoc,
  participants: [{ id: 1, name: 'Zelda', isMe: true }], guests: [], pois: [], expenses: [], tickets: [], hotels: [], weather: {}, createdAt: 1, suggested: [],
  days: G.map((d, i) => ({ id: 'd' + i, date: d, title: '', activities: [] }))
}, altro);
const BORMIO = () => viaggio('Bormio', { lat: 46.4677, lng: 10.3775 });
const VIA_VERA = 'Via capitano grandi 5 bormio', UFFICIALE = 'Via Capitano Giuseppe Grandi 5, 23032 Bormio';
const SENZA_NUMERO = 'Ho trovato la via, non il numero: sposta il punto se serve.';

/* ── le mani ──────────────────────────────────────────────────────────────── */
async function apri(b, o = {}) {
  let osm;
  const page = await apriPagina(b, Object.assign({ viaggi: [BORMIO()], errori, chiave: 'ind-' + Math.random(), prima: async p => { osm = await osmFinto(p); } }, o));
  page.osm = osm;
  return page;
}
/* il foglio dell'alloggio, sulla prima notte, con «Casa» gia' scelto */
async function foglioAlloggio(p) {
  await p.evaluate(() => { const m = document.getElementById('mAlloggio'); if (m.classList.contains('active')) closeSheet('mAlloggio'); apriAlloggio({ giorno: 0 }); });
  await p.waitForSelector('#mAlloggio.active'); await p.waitForTimeout(350);
  await p.evaluate(() => alTipo('casa')); p.osm.azzera();
}
async function foglioTappa(p, id = null) {
  await p.evaluate(id => { const m = document.getElementById('mActDetail'); if (m.classList.contains('active')) closeSheet('mActDetail'); openActDetail(0, id); }, id);
  await p.waitForSelector('#mActDetail.active'); await p.waitForTimeout(350); p.osm.azzera();
}
/* aspetta che la ricerca finale abbia detto com'e' andata */
const fineAlloggio = p => p.waitForFunction(() => { const n = document.querySelector('#alRisultati .al-cerca-nota'); return !n || !/^(Cerco|Provo|Almeno|Leggo)/.test(n.innerText.trim()); }, null, { timeout: 25000 }).then(() => p.waitForTimeout(250));
const fineTappa = p => p.waitForFunction(() => !/^(🔍 )?(Cerco|Provo|Almeno|Leggo)/.test(document.getElementById('adAddrHint').innerText.trim()), null, { timeout: 25000 }).then(() => p.waitForTimeout(250));
/* com'e' il foglio dell'alloggio adesso */
const alloggio = p => p.evaluate(() => ({
  campo: document.getElementById('alCerca').value, mano: document.getElementById('alViaMano').value, manoVisibile: !document.getElementById('alViaManoBox').hidden,
  righe: [...document.querySelectorAll('#alRisultati .al-ris')].map(x => x.querySelector('b').innerText.trim()), note: document.getElementById('alRisultati').innerText.trim(),
  posto: document.getElementById('alPosto').innerText.trim(), mappa: !document.getElementById('alMappaWrap').hidden,
  pos: alStato && alStato.pos ? { lat: +alStato.pos.lat, lng: +alStato.pos.lng } : null }));
const mappaPronta = p => p.waitForFunction(() => typeof alMappaObj !== 'undefined' && !!alMappaObj && vivo(alMappaObj), null, { timeout: 20000 });
const centro = p => p.evaluate(() => { const c = alMappaObj.getCenter(); return { lat: c.lat, lng: c.lng }; });
const km = (a, lat, lng) => a ? Math.hypot((a.lat - lat) * 111, (a.lng - lng) * 111 * Math.cos(lat * Math.PI / 180)) : 9999;
const messaggi = p => p.evaluate(() => { const e = document.getElementById('toast') || document.querySelector('.toast'); return e ? e.innerText.trim() : ''; });
const domande = p => p.osm.chieste.map(c => c.chi + ' «' + c.q + '»').join(' | ');
const maiNominatim = p => p.osm.quante('nominatim') + p.osm.quante('inverso') === 0;
/* un tasto premuto davvero, col suo testo */
const tocca = (p, foglio, testo) => p.locator(`${foglio} button:visible`, { hasText: testo }).first().click();

(async () => {
  const b = await apriBrowser();

  // ══ 1. mentre si scrive ══════════════════════════════════════════════════
  if (fare(1)) await prova('1. mentre si scrive', async () => {
    const p = await apri(b); await foglioAlloggio(p);
    const campo = p.locator('#alCerca');
    await campo.click(); await campo.pressSequentially('via', { delay: 40 }); await p.waitForTimeout(1000);
    ok('1. con tre lettere non si chiede niente', p.osm.chieste.length === 0, domande(p));
    /* di fila, un tasto ogni 90 ms: diciassette lettere */
    let ultimo = 0; for (const c of ' peccedi 5 bormio') { await campo.press(c === ' ' ? 'Space' : c); ultimo = Date.now(); await p.waitForTimeout(90); }
    await p.waitForFunction(() => document.querySelectorAll('#alRisultati .al-ris').length > 0, null, { timeout: 8000 }).catch(() => {});
    const prime = p.osm.chieste.slice(), attesa = prime.length ? prime[0].quando - ultimo : -1;
    ok('1. chi scrive di fila fa partire una domanda sola (al massimo due, la seconda senza il civico)', prime.length >= 1 && prime.length <= 2 && prime[0].q === 'via peccedi 5 bormio', domande(p));
    ok('1. e parte circa 400 ms dopo l\'ultimo tasto', attesa >= 380 && attesa < 1500, attesa + ' ms');
    ok('1. chiede solo a Photon, mai a Nominatim', prime.length > 0 && prime.every(c => c.chi === 'photon'), domande(p));
    const u = new URL(prime[0] ? prime[0].url : 'https://niente/');
    ok('1. nella domanda il testo e la zona del viaggio arrotondata, e una lingua che Photon parla', u.searchParams.get('lat') === '46.45' && u.searchParams.get('lon') === '10.4' && ['default', 'en', 'fr', 'de'].includes(u.searchParams.get('lang')) && u.searchParams.get('q') === 'via peccedi 5 bormio', u.search.slice(0, 160));
    const s = await alloggio(p);
    ok('1. e i suggerimenti arrivano mentre si scrive', s.righe[0] === 'Via Don Evaristo Peccedi', JSON.stringify(s.righe));
    const quante = p.osm.chieste.length;
    await campo.press('Backspace'); await p.waitForTimeout(60); await campo.press('o'); await p.waitForTimeout(1300);
    ok('1. una lettera cancellata e riscritta: la risposta è in memoria, non si richiede', p.osm.chieste.length === quante, domande(p));
    await p.close();
  });

  // ══ 2. nomi a meta' e storpiati ══════════════════════════════════════════
  if (fare(2)) await prova('2. nomi a metà e storpiati', async () => {
    const p = await apri(b); await foglioAlloggio(p);
    for (const [scritto, vuole, dove, perche] of [
      ['via peccedi bormio', 'Via Don Evaristo Peccedi', 'Bormio', 'il nome a metà'],
      ['via don evarsto pecedi bormio', 'Via Don Evaristo Peccedi', 'Bormio', 'con due errori di battitura'],
      ['hotel stela alpina', 'Hotel Stella Alpina', 'Bormio', 'l\'albergo storpiato, senza la città'],
      ['via roma 12', 'Via Roma 12', 'Bormio', 'la via con lo stesso nome in due paesi: prima quella del viaggio'],
      ['via roma 5', 'Via Roma', 'Bormio', 'e anche se il numero ce l\'ha solo l\'altro paese']]) {
      await p.fill('#alCerca', ''); await p.waitForTimeout(80); await p.fill('#alCerca', scritto);
      await p.waitForFunction(() => document.querySelectorAll('#alRisultati .al-ris').length > 0, null, { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(700);
      const x = await p.evaluate(() => [...document.querySelectorAll('#alRisultati .al-ris')].map(e => [e.querySelector('b').innerText.trim(), e.querySelector('i').innerText.trim()]));
      ok(`2. «${scritto}» — ${perche}`, x.length > 0 && x[0][0] === vuole && x[0][1].includes(dove), JSON.stringify(x.slice(0, 3)));
    }
    /* Photon propone sempre qualcosa: quello che non c'entra non si mostra */
    await p.fill('#alCerca', 'via capitano grandi 5'); await p.waitForTimeout(2200);
    const n = await alloggio(p);
    ok('2. quello che non c\'entra (Via Achille Grandi in Sardegna, un palazzo in Brasile) non si propone', !/Achille|Costeira|Sardegna|Brasil/.test(n.note), JSON.stringify(n.righe) + ' ' + n.note.slice(0, 90));
    ok('2. e scrivendo non si è mai chiesto a Nominatim', maiNominatim(p), domande(p).slice(0, 200));
    await p.close();
  });

  // ══ 3. il civico che manca ═══════════════════════════════════════════════
  if (fare(3)) await prova('3. il civico che manca', async () => {
    const p = await apri(b); await foglioAlloggio(p);
    await p.fill('#alCerca', 'via peccedi 5 bormio');
    await p.waitForSelector('#alRisultati .al-ris', { timeout: 8000 });
    let s = await alloggio(p);
    ok('3. mentre si scrive: la via, e la frase che dice che il numero non c\'è', s.righe[0] === 'Via Don Evaristo Peccedi' && s.note.includes(SENZA_NUMERO), s.note.replace(/\n+/g, ' · ').slice(0, 170));
    await p.locator('#alRisultati .al-ris').first().click(); await mappaPronta(p); await p.waitForTimeout(300);
    s = await alloggio(p);
    ok('3. scelta: la mappa si apre sulla via', s.mappa && km(await centro(p), 46.4658, 10.3727) < 0.2 && km(s.pos, 46.4658, 10.3727) < 0.05, JSON.stringify(s.pos));
    ok('3. la frase resta sotto gli occhi', s.note.includes(SENZA_NUMERO) || s.posto.includes(SENZA_NUMERO), (s.note + ' | ' + s.posto).replace(/\n+/g, ' · ').slice(0, 220));
    ok('3. e l\'indirizzo tiene il numero scritto', s.manoVisibile && /^Via Don Evaristo Peccedi 5$/.test(s.mano), s.mano);
    await p.evaluate(() => alMappaObj.jumpTo({ center: [10.3731, 46.4661], zoom: 18 })); await tocca(p, '#mAlloggio', 'Usa questo punto'); await p.waitForTimeout(900);
    s = await alloggio(p);
    ok('3. spostato il punto, l\'indirizzo resta quello', km(s.pos, 46.4661, 10.3731) < 0.02 && s.mano === 'Via Don Evaristo Peccedi 5', JSON.stringify({ pos: s.pos, mano: s.mano }));
    await p.locator('#alSalvaTasto').click(); await p.waitForFunction(() => !document.getElementById('mAlloggio').classList.contains('active'), null, { timeout: 8000 });
    const h = await p.evaluate(() => { const h = T().hotels[0]; return h && { via: h.via, nome: nomeAlloggio(h), address: h.address, lat: h.lat, lng: h.lng }; });
    ok('3. salvato: via, numero e punto', !!h && h.via === 'Via Don Evaristo Peccedi 5' && /Via Don Evaristo Peccedi 5/.test(h.nome) && km(h, 46.4661, 10.3731) < 0.02, JSON.stringify(h));
    await p.close();
  });

  // ══ 4. la via che sulla mappa non c'e' ═══════════════════════════════════
  if (fare(4)) await prova('4. la via che non c\'è', async () => {
    const p = await apri(b);
    for (const testo of [VIA_VERA, UFFICIALE]) {
      await foglioAlloggio(p);
      await p.fill('#alCerca', testo); await p.waitForTimeout(1800);
      let s = await alloggio(p);
      ok(`4. «${testo}», mentre si scrive: solo il paese, e si dice che la via non c'è`, s.righe.length === 1 && s.righe[0] === 'Bormio' && /sulla mappa non c'è/.test(s.note) && maiNominatim(p), s.note.replace(/\n+/g, ' · ') + ' — ' + domande(p).slice(0, 120));
      await tocca(p, '#mAlloggio', 'Cerca'); await p.waitForTimeout(300); await fineAlloggio(p); await mappaPronta(p); await p.waitForTimeout(300);
      s = await alloggio(p);
      ok(`4. «Cerca»: la mappa si apre su Bormio`, s.mappa && km(await centro(p), 46.4677, 10.3775) < 0.5, JSON.stringify(await centro(p)) + ' ' + s.note.replace(/\n+/g, ' · ').slice(0, 170));
      ok('4. lo dice, e dice cosa fare', /Questa via sulla mappa non c'è: ho aperto la mappa su Bormio/.test(s.note) && /Usa questo punto/.test(s.note), s.note.slice(0, 200));
      ok('4. il testo passa da solo in «Indirizzo a mano»', s.manoVisibile && s.mano === testo, JSON.stringify(s.mano));
      ok('4. la ricerca finale ha chiesto anche a Nominatim', p.osm.quante('nominatim') > 0, domande(p).slice(0, 220));
      /* col solo italiano, dove un nome italiano non c'e' rispondeva nella
         lingua del posto: «uniqlo ginza», chiesto dal vivo, dava «ユニクロ» */
      const lingue = [...new Set(p.osm.chieste.filter(x => x.chi === 'nominatim').map(x => new URL(x.url).searchParams.get('accept-language')))];
      ok('4. i nomi li chiede in italiano, e in inglese dove l\'italiano non c\'è', lingue.length === 1 && lingue[0] === 'it,en', lingue.join(' · '));
      await p.evaluate(() => alMappaObj.jumpTo({ center: [10.3802, 46.4693], zoom: 18 })); await tocca(p, '#mAlloggio', 'Usa questo punto'); await p.waitForTimeout(900);
      s = await alloggio(p);
      ok('4. col punto scelto sulla mappa l\'indirizzo resta quello scritto', s.mano === testo && km(s.pos, 46.4693, 10.3802) < 0.02 && s.posto.includes(testo), JSON.stringify({ mano: s.mano, posto: s.posto.replace(/\n+/g, ' · ').slice(0, 120) }));
      await p.locator('#alSalvaTasto').click(); await p.waitForTimeout(700);
      const h = await p.evaluate(() => { const h = T().hotels[T().hotels.length - 1]; go('hotels'); const c = document.querySelector('.page.active'); return h && { via: h.via, nome: nomeAlloggio(h), scheda: c ? c.innerText : '' }; });
      ok('4. salvato: è l\'indirizzo mostrato, nel nome e nella scheda', !!h && h.via === testo && h.nome.includes(testo) && h.scheda.includes(testo), JSON.stringify({ via: h && h.via, nome: h && h.nome }));
      /* riaperto c'e' ancora, e con un altro punto pure */
      await p.evaluate(() => apriAlloggio({ id: T().hotels[T().hotels.length - 1].id })); await p.waitForTimeout(400);
      s = await alloggio(p);
      ok('4. riaperto, il campo ce l\'ha ancora', s.manoVisibile && s.mano === testo, JSON.stringify(s.mano));
      await p.evaluate(() => { closeSheet('mAlloggio'); T().hotels.splice(0); T().days.forEach(d => { d.activities = []; }); save(); renderAll(); });
    }
    await p.close();
  });

  // ══ 5. il testo non si perde ═════════════════════════════════════════════
  if (fare(5)) await prova('5. il testo non si perde', async () => {
    const p = await apri(b);
    // una cosa che non esiste
    await foglioAlloggio(p); await p.fill('#alCerca', 'asdkjh qweoiu 7'); await p.press('#alCerca', 'Enter'); await p.waitForTimeout(300); await fineAlloggio(p); await mappaPronta(p); await p.waitForTimeout(300);
    let s = await alloggio(p);
    ok('5. una cosa che non esiste: la mappa si apre sul viaggio, e il testo è l\'indirizzo a mano', s.mappa && s.mano === 'asdkjh qweoiu 7' && /Quello che hai scritto resta l'indirizzo/.test(s.note) && km(await centro(p), 46.4677, 10.3775) < 30, s.note.slice(0, 160) + ' | ' + s.mano);
    await tocca(p, '#mAlloggio', 'Usa questo punto'); await p.waitForTimeout(800);
    s = await alloggio(p); ok('5. e col punto messo resta', s.mano === 'asdkjh qweoiu 7' && !!s.pos, JSON.stringify(s.mano));
    // salvare senza aver cercato
    await foglioAlloggio(p); await p.fill('#alCerca', VIA_VERA); await p.locator('#alSalvaTasto').click(); await p.waitForTimeout(400); await fineAlloggio(p); await p.waitForTimeout(500);
    s = await alloggio(p);
    ok('5. «Salva» senza aver cercato: cerca da solo, apre la mappa e tiene il testo, senza salvare un punto non visto', s.mano === VIA_VERA && s.mappa && await p.evaluate(() => T().hotels.length === 0 && document.getElementById('mAlloggio').classList.contains('active')), JSON.stringify({ mano: s.mano, mappa: s.mappa }) + ' ' + await messaggi(p));
    await p.waitForTimeout(300); await p.locator('#alSalvaTasto').click(); await p.waitForTimeout(700);
    ok('5. al secondo «Salva» salva, con l\'indirizzo scritto', await p.evaluate(t => T().hotels.length === 1 && T().hotels[0].via === t, VIA_VERA), await p.evaluate(() => JSON.stringify((T().hotels[0] || {}).via)));
    await p.evaluate(() => { T().hotels.splice(0); T().days.forEach(d => { d.activities = []; }); save(); renderAll(); });
    // senza rete
    await foglioAlloggio(p); p.osm.giu = { photon: true, nominatim: true };
    await p.fill('#alCerca', 'via del campo 3 livigno'); await p.waitForTimeout(1200); await p.press('#alCerca', 'Enter'); await p.waitForTimeout(300); await fineAlloggio(p);
    s = await alloggio(p);
    ok('5. senza rete: lo dice (non «non lo trovo») e il testo resta dov\'è', s.campo === 'via del campo 3 livigno' && /controlla la rete/.test(s.note) && !/non c'è|Non lo trovo/.test(s.note), s.note.slice(0, 160));
    p.osm.giu = {};
    // un link di Google Maps lungo: e' gia' il posto
    await foglioAlloggio(p); await p.fill('#alCerca', 'https://www.google.com/maps/place/Casa+di+Marta/@46.4691,10.3712,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d46.4691!4d10.3712'); await p.waitForTimeout(1800);
    s = await alloggio(p);
    ok('5. un link di Google Maps è già il posto, senza chiedere a Photon', km(s.pos, 46.4691, 10.3712) < 0.05 && p.osm.quante('photon') === 0, JSON.stringify(s.pos) + ' ' + domande(p).slice(0, 100));
    await p.close();
  });

  // ══ 6. la tappa ══════════════════════════════════════════════════════════
  if (fare(6)) await prova('6. la tappa', async () => {
    const p = await apri(b);
    const tappa = () => p.evaluate(() => ({ nome: document.getElementById('adName').value, addr: document.getElementById('adAddr').value, hint: document.getElementById('adAddrHint').innerText.trim(), luogo: document.getElementById('adPoiCur').style.display === 'flex' ? document.getElementById('adPoiName').innerText : '',
      ind: document.getElementById('adPoiInd').innerText, sug: [...document.querySelectorAll('#adNameSug .al-ris b')].map(x => x.innerText), righe: [...document.querySelectorAll('#adAddrSug .al-ris b')].map(x => x.innerText), mappa: !document.getElementById('adMappaWrap').hidden }));
    const salva = async () => { await p.locator('#mActDetail .sheet-piede .btn-primario').click(); await p.waitForTimeout(500); };
    const ultima = () => p.evaluate(() => { const a = T().days[0].activities.slice(-1)[0]; const q = a && a.poiId ? T().pois.find(x => x.id === a.poiId) : null; return a && { id: a.id, nome: a.name, lat: a.lat, lng: a.lng, address: a.address, luogo: q && q.name, ind: q && q.address }; });
    // il nome: i suggerimenti da Photon, la verifica lasciando il campo
    await foglioTappa(p); await p.locator('#adName').pressSequentially('hotel stela alpina', { delay: 30 }); await p.waitForTimeout(1700);
    let s = await tappa();
    ok('6. il nome, mentre si scrive: i suggerimenti ci sono e Nominatim non è stato chiamato', s.sug[0] === 'Hotel Stella Alpina' && maiNominatim(p) && p.osm.quante('photon') >= 1, JSON.stringify(s.sug) + ' ' + domande(p));
    await p.locator('#adNameSug .al-ris').first().click(); await p.waitForTimeout(400);
    s = await tappa(); ok('6. toccato, il luogo è quello, con l\'indirizzo', /Stella Alpina/.test(s.luogo) && /Via Monte Ortigara 8/.test(s.ind), JSON.stringify([s.luogo, s.ind]));
    await foglioTappa(p); await p.fill('#adName', 'Hotel Stella Alpina'); await p.waitForTimeout(900);
    const prima = p.osm.quante('nominatim'); await p.locator('#adNotes').focus(); await p.waitForTimeout(2500);
    s = await tappa(); ok('6. lasciando il campo la verifica parte una volta, e il posto si aggancia da solo', prima === 0 && p.osm.quante('nominatim') >= 1 && p.osm.quante('nominatim') <= 2 && /Stella Alpina/.test(s.luogo), prima + ' → ' + p.osm.quante('nominatim') + ' ' + s.luogo);
    // l'indirizzo, col civico che manca
    await foglioTappa(p); await p.fill('#adName', 'Cena da Marta'); await p.waitForTimeout(100); await p.locator('#adAddr').click(); await p.waitForTimeout(1500); p.osm.azzera();
    await p.locator('#adAddr').pressSequentially('via peccedi 5 bormio', { delay: 25 }); await p.waitForTimeout(1800);
    s = await tappa(); ok('6. l\'indirizzo, mentre si scrive: la via da Photon, mai Nominatim', s.righe[0] === 'Via Don Evaristo Peccedi' && maiNominatim(p), JSON.stringify(s.righe) + ' ' + domande(p));
    await tocca(p, '#mActDetail', 'Cerca'); await p.waitForTimeout(300); await fineTappa(p); await mappaPronta(p);
    s = await tappa(); ok('6. «Cerca»: la frase del civico, la mappa, e il nome della tappa resta il suo', s.hint.includes(SENZA_NUMERO) && s.mappa && s.luogo === 'Cena da Marta' && s.nome === 'Cena da Marta' && /Via Don Evaristo Peccedi 5/.test(s.ind), JSON.stringify(s));
    await salva(); let u = await ultima(); ok('6. salvata col numero scritto', !!u && /Via Don Evaristo Peccedi 5/.test(u.ind || ''), JSON.stringify(u));
    // una casa col suo numero: la via non si perde
    await foglioTappa(p); await p.fill('#adName', 'Da Luca'); await p.fill('#adAddr', 'via roma 12 bormio'); await salva(); await p.waitForFunction(() => !document.getElementById('mActDetail').classList.contains('active'), null, { timeout: 12000 }).catch(() => {});
    u = await ultima(); ok('6. «Salva» senza aver cercato, con un indirizzo buono: lo trova e salva in un tocco solo', !!u && u.nome === 'Da Luca' && km(u, 46.4671, 10.3722) < 0.05 && /Via Roma 12/.test(u.ind || ''), JSON.stringify(u));
    // la via che non c'e'
    await foglioTappa(p); await p.fill('#adName', 'Baita di Gino'); await p.fill('#adAddr', VIA_VERA); await p.press('#adAddr', 'Enter'); await p.waitForTimeout(300); await fineTappa(p); await mappaPronta(p); await p.waitForTimeout(300);
    s = await tappa(); ok('6. la via che non c\'è: la mappa su Bormio, e il testo resta l\'indirizzo', s.mappa && km(await centro(p), 46.4677, 10.3775) < 0.5 && s.ind === VIA_VERA && s.hint.includes('ho aperto la mappa su Bormio') && s.hint.includes(VIA_VERA), JSON.stringify(s));
    await p.evaluate(() => alMappaObj.jumpTo({ center: [10.3802, 46.4693], zoom: 18 })); await tocca(p, '#mActDetail', 'Usa questo punto'); await p.waitForTimeout(400);
    s = await tappa(); ok('6. col punto scelto sulla mappa anche', s.ind === VIA_VERA && s.luogo === 'Baita di Gino', JSON.stringify([s.luogo, s.ind]));
    await salva(); u = await ultima(); ok('6. e salvata', !!u && u.ind === VIA_VERA && km(u, 46.4693, 10.3802) < 0.02, JSON.stringify(u));
    // niente da nessuna parte: si salva lo stesso, e l'indirizzo si ritrova
    await foglioTappa(p); await p.fill('#adName', 'Boh'); await p.fill('#adAddr', 'asdkjh qweoiu 7'); await salva(); await fineTappa(p); await p.waitForTimeout(300);
    ok('6. un indirizzo che non esiste: «Salva» lo dice e resta lì', await p.evaluate(() => document.getElementById('mActDetail').classList.contains('active')) && (await tappa()).addr === 'asdkjh qweoiu 7', await messaggi(p));
    await salva(); u = await ultima(); ok('6. salvata di nuovo, l\'indirizzo scritto resta della tappa', !!u && u.nome === 'Boh' && u.address === 'asdkjh qweoiu 7', JSON.stringify(u));
    if (u) { await foglioTappa(p, u.id); s = await tappa(); ok('6. e riaprendola c\'è ancora', s.addr === 'asdkjh qweoiu 7', JSON.stringify(s.addr)); }
    // senza rete non si resta bloccati
    await p.evaluate(() => closeSheet('mActDetail')); await foglioTappa(p); p.osm.giu = { photon: true, nominatim: true };
    await p.fill('#adName', 'Senza rete'); await p.fill('#adAddr', 'via del campo 3 livigno'); await salva(); await p.waitForFunction(() => !document.getElementById('mActDetail').classList.contains('active'), null, { timeout: 15000 }).catch(() => {});
    u = await ultima(); ok('6. senza rete la tappa si salva subito, con l\'indirizzo scritto', !!u && u.nome === 'Senza rete' && u.address === 'via del campo 3 livigno', JSON.stringify(u));
    p.osm.giu = {};
    await p.close();
  });

  // ══ 7. Scopri ════════════════════════════════════════════════════════════
  if (fare(7)) await prova('7. Scopri', async () => {
    const p = await apri(b);
    await p.evaluate(() => { go('discover'); setDiscover('search'); }); await p.waitForTimeout(400); p.osm.azzera();
    const leggi = () => p.evaluate(() => document.getElementById('searchResults').innerText.trim());
    await p.locator('#poiSearch').pressSequentially('via peccedi 5 bormio', { delay: 25 }); await p.waitForTimeout(1700);
    let x = await leggi();
    ok('7. mentre si scrive: le righe da Photon, mai Nominatim, e il tasto per la ricerca intera', /Via Don Evaristo Peccedi/.test(x) && /Cerca «via peccedi 5 bormio»/.test(x) && maiNominatim(p), x.replace(/\n+/g, ' · ').slice(0, 160) + ' — ' + domande(p));
    await p.press('#poiSearch', 'Enter'); await p.waitForFunction(() => !!document.querySelector('#searchResults .mini-map, #searchResults .mappina, #searchResults .res button'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500);
    x = await leggi(); ok('7. con Invio la ricerca intera, con le schede da salvare', /Via Don Evaristo Peccedi/.test(x) && /Salva/.test(x) && p.osm.quante('nominatim') > 0, x.replace(/\n+/g, ' · ').slice(0, 200));
    await p.fill('#poiSearch', VIA_VERA); await p.press('#poiSearch', 'Enter');
    await p.waitForFunction(() => /ho trovato solo/.test(document.getElementById('searchResults').innerText), null, { timeout: 25000 }).catch(() => {});
    x = await leggi(); ok('7. la via che non c\'è: lo dice, e mostra il paese', /Questa via sulla mappa non c'è: ho trovato solo Bormio/.test(x), x.replace(/\n+/g, ' · ').slice(0, 200));
    await p.close();
  });

  // ══ 8. le citta' del viaggio ═════════════════════════════════════════════
  if (fare(8)) await prova('8. le città', async () => {
    const p = await apri(b, { viaggi: [viaggio('Lombardia', { lat: 45.8, lng: 9.8 }, { multiCity: true, cities: [] })] });
    await p.evaluate(() => { openSheet('mMeteo'); renderCityEditor(); }); await p.waitForTimeout(400); p.osm.azzera();
    await p.locator('#cityInp').click(); await p.locator('#cityInp').pressSequentially('Mil', { delay: 40 }); await p.waitForTimeout(900);
    ok('8. le città: con tre lettere non si chiede niente', p.osm.chieste.length === 0, domande(p));
    await p.locator('#cityInp').pressSequentially('an', { delay: 40 }); await p.waitForTimeout(1200);
    const x = await p.evaluate(() => [...document.querySelectorAll('#citySug .chip')].map(e => e.innerText.trim()));
    ok('8. «Milan» propone Milano: da Photon, solo fra le città, mai da Nominatim', x[0] === 'Milano' && p.osm.quante('photon') === 1 && maiNominatim(p) && /layer=city/.test(p.osm.chieste[0].url), JSON.stringify(x) + ' ' + domande(p));
    await p.locator('#citySug .chip').first().click(); await p.waitForTimeout(200);
    ok('8. e il tocco la scrive', await p.evaluate(() => /^Milano, $/.test(document.getElementById('cityInp').value)), await p.evaluate(() => document.getElementById('cityInp').value));
    await p.close();
  });

  // ══ 9. lingue e larghezze ════════════════════════════════════════════════
  if (fare(9)) await prova('9. lingue e larghezze', async () => {
    const ITALIANO = /\b(sulla|della|scritto|scritta|trovato|trovata|sposta|spostala|numero civico|questa via|questo punto|cerca|resta|indirizzo|mappa)\b/i;
    const casi = [['it', 320], ['it', 430], ['en', 320], ['es', 320], ['fr', 320], ['pt', 390], ['fr', 1024], ['it', 1024]];
    const guarda = (p, foglio) => p.evaluate(foglio => {
      const s = document.querySelector(foglio + ' .sheet'), q = s.getBoundingClientRect(), fuori = [];
      s.querySelectorAll('button,input,p,.riga,.al-nota,.al-posto,label').forEach(e => { const b = e.getBoundingClientRect(); if (!b.width || !b.height) return; if (b.right > q.right + 1 || b.left < q.left - 1) fuori.push((e.id || e.className || e.tagName) + ' ' + Math.round(b.right - q.right)); });
      const alti = [...s.querySelectorAll('.al-ris,.cerca-riga .btn,.al-mappa-tasto,.al-mappa-a .btn')].filter(e => e.getBoundingClientRect().height).map(e => { const b = e.getBoundingClientRect(); const su = document.elementFromPoint(b.left + b.width / 2, b.top - 3), giu = document.elementFromPoint(b.left + b.width / 2, b.bottom + 3);
        const mio = x => !!x && (x === e || e.contains(x)); return { t: e.innerText.trim().split('\n')[0].slice(0, 20), h: Math.round(b.height + (mio(su) ? 4 : 0) + (mio(giu) ? 4 : 0)) }; });
      return { largo: s.scrollWidth - s.clientWidth, fuori: fuori.slice(0, 4), bassi: alti.filter(x => x.h < 43) };
    }, foglio);
    const testoDi = (p, sel) => p.evaluate(sel => { const c = document.querySelector(sel).cloneNode(true); c.querySelectorAll('[translate="no"]').forEach(x => x.remove()); return c.innerText || c.textContent; }, sel);
    const uno = async ([lingua, larghezza]) => {
      const n = `9. ${lingua}, ${larghezza} px`, p = await apri(b, { lingua, larghezza, altezza: larghezza > 700 ? 768 : 844 });
      await foglioAlloggio(p); await p.fill('#alCerca', 'via peccedi 5 bormio'); await p.waitForSelector('#alRisultati .al-ris', { timeout: 10000 });
      const a = await guarda(p, '#mAlloggio'), ta = await testoDi(p, '#alRisultati');
      await p.fill('#alCerca', VIA_VERA); await p.press('#alCerca', 'Enter'); await p.waitForFunction(() => !document.getElementById('alMappaWrap').hidden, null, { timeout: 25000 }); await p.waitForTimeout(400);
      const c = await guarda(p, '#mAlloggio'), tc = await testoDi(p, '#alRisultati');
      await p.evaluate(() => closeSheet('mAlloggio')); await foglioTappa(p);
      await p.fill('#adAddr', VIA_VERA); await p.press('#adAddr', 'Enter'); await p.waitForFunction(() => !document.getElementById('adMappaWrap').hidden, null, { timeout: 25000 }); await p.waitForTimeout(400);
      const d = await guarda(p, '#mActDetail'), td = (await p.evaluate(() => document.getElementById('adAddrHint').innerText)).split(VIA_VERA).join('');
      const tutti = [a, c, d];
      ok(n + ': niente esce di lato', tutti.every(x => x.largo <= 1 && !x.fuori.length), JSON.stringify(tutti.map(x => [x.largo, x.fuori])));
      ok(n + ': tasti e righe da 44', tutti.every(x => !x.bassi.length), JSON.stringify(tutti.map(x => x.bassi)));
      if (lingua !== 'it') ok(n + ': niente italiano nei messaggi', [ta, tc, td].every(x => x.trim() && !ITALIANO.test(x)), [ta, tc, td].map(x => x.replace(/\s+/g, ' ').trim().slice(0, 90)).join(' | '));
      await p.close();
    };
    for (let i = 0; i < casi.length; i += 2) await Promise.all(casi.slice(i, i + 2).map(uno));
  });

  // ══ 10. axe ══════════════════════════════════════════════════════════════
  if (fare(10)) await prova('10. axe', async () => {
    for (const tema of ['chiaro', 'scuro']) {
      const p = await apri(b, { tema }); await p.addScriptTag({ path: AXE });
      const guarda = async (nome, sel) => {
        await p.waitForTimeout(350);
        const v = await p.evaluate(async sel => { const x = await axe.run({ include: [document.querySelector(sel)], exclude: ['.brand-name', '.maplibregl-canvas'] }, { resultTypes: ['violations'] }); return x.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => v.id + ': ' + v.nodes.slice(0, 2).map(n => n.target.join(' ') + ' ' + ((n.any[0] || {}).message || '')).join(', ').slice(0, 200)); }, sel);
        ok(`10. axe, tema ${tema}: ${nome}`, !v.length, v.slice(0, 3).join(' | '));
      };
      await foglioAlloggio(p); await p.fill('#alCerca', 'via peccedi 5 bormio'); await p.waitForSelector('#alRisultati .al-ris', { timeout: 10000 }); await guarda('l\'alloggio coi suggerimenti', '#mAlloggio');
      await p.fill('#alCerca', VIA_VERA); await p.press('#alCerca', 'Enter'); await p.waitForFunction(() => !document.getElementById('alMappaWrap').hidden, null, { timeout: 25000 }); await guarda('l\'alloggio con la mappa aperta e l\'indirizzo a mano', '#mAlloggio');
      await p.evaluate(() => closeSheet('mAlloggio')); await foglioTappa(p); await p.fill('#adAddr', 'via peccedi 5 bormio'); await p.waitForSelector('#adAddrSug .al-ris', { timeout: 10000 }); await guarda('la tappa coi suggerimenti', '#mActDetail');
      await p.press('#adAddr', 'Enter'); await p.waitForFunction(() => !document.getElementById('adMappaWrap').hidden, null, { timeout: 25000 }); await guarda('la tappa con la mappa aperta', '#mActDetail');
      await p.evaluate(() => { closeSheet('mActDetail'); go('discover'); setDiscover('search'); }); await p.waitForTimeout(400);
      await p.fill('#poiSearch', 'via peccedi 5 bormio'); await p.waitForSelector('#searchResults .al-ris', { timeout: 10000 }); await guarda('Scopri coi suggerimenti', '#searchResults');
      await p.fill('#poiSearch', VIA_VERA); await p.press('#poiSearch', 'Enter'); await p.waitForFunction(() => /ho trovato solo/.test(document.getElementById('searchResults').innerText), null, { timeout: 25000 }); await guarda('Scopri con la via che non c\'è', '#searchResults');
      await p.close();
    }
  });
  await b.close();

  // ══ 11. WebKit come un iPhone ════════════════════════════════════════════
  if (fare(11)) await prova('11. WebKit', async () => {
    let w; try { w = await apriWebKit(); } catch (e) {
      ok('11. WebKit', !process.env.PROVE_TUTTE, 'saltata: WebKit non è installato (npx playwright install webkit)' + (process.env.PROVE_TUTTE ? ' — e qui non si può saltare' : '')); return;
    }
    const file = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
    const srv = await serverFinti({ html: fs.readFileSync(file, 'utf8') });
    try {
      const p = await apri(w, { opzioni: { deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' }, indirizzo: srv.app + '/Index%202.1.html', attesa: 600 });
      await foglioAlloggio(p); await p.tap('#alCerca'); await p.locator('#alCerca').pressSequentially('via peccedi bormio', { delay: 40 });
      await p.waitForSelector('#alRisultati .al-ris', { timeout: 10000 }); const attivo = await p.evaluate(() => document.activeElement && document.activeElement.id);
      await p.tap('#alRisultati .al-ris'); await p.waitForTimeout(700);
      let s = await alloggio(p);
      ok('11. l\'alloggio: il dito sul suggerimento lo prende al primo tocco, con la tastiera aperta', attivo === 'alCerca' && km(s.pos, 46.4658, 10.3727) < 0.05 && maiNominatim(p), attivo + ' ' + JSON.stringify(s.pos) + ' ' + domande(p));
      await p.evaluate(() => closeSheet('mAlloggio')); await foglioTappa(p); await p.tap('#adName'); await p.locator('#adName').pressSequentially('hotel stela alpina', { delay: 40 });
      await p.waitForSelector('#adNameSug .al-ris', { timeout: 10000 }); await p.tap('#adNameSug .al-ris'); await p.waitForTimeout(700);
      const t = await p.evaluate(() => [document.getElementById('adPoiCur').style.display, document.getElementById('adPoiName').innerText]);
      ok('11. la tappa: lo stesso, anche se lasciando il campo parte la verifica', t[0] === 'flex' && /Stella Alpina/.test(t[1]), JSON.stringify(t));
      await p.close();
    } finally { await srv.chiudi(); await w.close(); }
  });

  // ══ 12. errori ═══════════════════════════════════════════════════════════
  ok('12. nessun errore in pagina', !errori.length, [...new Set(errori)].slice(0, 3).join(' | '));
  console.log(r.join('\n'));
  const no = r.filter(x => x.startsWith(' FALLITO')).length;
  console.log(`\n${r.length - no}/${r.length} passati`);
  process.exit(no ? 1 : 0);
})().catch(e => { console.log(r.join('\n')); console.error(e); process.exit(1); });
