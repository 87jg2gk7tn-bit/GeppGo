/* LE CORREZIONI DAL TELEFONO (novembre 2026): la nuova Oggi e la scheda
   della tappa viste su un iPhone vero (Parigi, l'ultimo giorno, tema chiaro).
   Quello che non andava, misurato:
   1. la fascia: dietro «2 in viaggio» coi tondi delle persone c'era una
      striscia piena del colore del cielo, larga tutta la riga, che tagliava
      la mappa. Adesso la riga sta nel cielo (pieno al 90% almeno), senza
      fondo e senza alone, per ogni tempo, nei due temi, da 320 a 430 px;
   2. l'adesivo del giorno («ultimo giorno!») con un umore lungo andava a
      capo: adesso sta sulla riga dell'umore, intero, senza toccare il meteo,
      anche con l'umore e l'adesivo piu' lunghi di ogni lingua; e con un
      umore corto la riga resta quella dell'anteprima (32 px).
   (Lo scorrimento della fila lo provano prova-iphone, con WebKit, e
   prova-oggi 4; i colori della mappa prova-mappe 2.)
   Sul codice di prima la 1 e la 2 bocciano. */
const { apriBrowser } = require('./browser');
const { apriPagina } = require('./schermate');
const { PNG_FOTO, pngPieno } = require('./esri-finto');

const r = [], err = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
/* `node test/prova-dal-telefono.js 2` fa solo la sezione 2 */
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const sezione = async (n, f) => {
  if (SCELTE.length && !SCELTE.includes(String(n))) return;
  try { await f(); } catch (e) { ok(`${n}. si è fermata`, false, String((e && e.message) || e).split('\n')[0].slice(0, 200)); }
};
/* il tempo del primo giorno, col giorno dalle 0 alle 24 (il cielo di giorno) */
const cielo = codice => "(()=>{const w=T().weather[T().days[0].date];w.code=" + codice + ";w.sunrise=w.sunrise.slice(0,11)+'00:00';w.sunset=w.sunset.slice(0,11)+'23:59';renderAll();go('plan')})()";
const TEMPI = [[0, 'sereno'], [2, 'velato'], [3, 'nuvoloso'], [45, 'nebbia'], [61, 'pioggia'], [71, 'neve'], [95, 'temporale']];

(async () => {
  const browser = await apriBrowser();

  // ── 1. niente fascia dietro «in viaggio» ─────────────────────────────
  await sezione(1, async () => {
    const casi = [];
    for (const tema of ['chiaro', 'scuro']) {
      for (const larghezza of [390, 320, 430]) {
        const tempi = larghezza === 390 ? TEMPI : TEMPI.filter(([c]) => c === 0 || c === 61);
        const p = await apriPagina(browser, { tema, larghezza, errori: err, chiave: 'tel-1-' + Math.random() });
        for (const [codice, nome] of tempi) {
          await p.evaluate(cielo(codice));
          await p.waitForTimeout(500);
          const m = await p.evaluate(() => {
            const hh = document.querySelector('#plan .og-palco'), meta = hh && hh.querySelector('.og-testa .hh-meta'), ci = hh && hh.querySelector('.cm-cielo');
            if (!meta || !ci) return { manca: true };
            /* un fondo o un'ombra a riquadro su una scritta della testata, o
               l'alone stretto attorno alle lettere della riga */
            const fondi = [...hh.querySelectorAll('.og-testa *')].filter(e => {
              const cs = getComputedStyle(e);
              if (e.closest('.og-gente,.adesivo,.og-vetro,.og-gradi')) return false;
              const c = (cs.backgroundColor.match(/[\d.]+/g) || []).map(Number);
              return (c.length > 3 ? c[3] > .05 : c.length === 3) || cs.backgroundImage !== 'none' || (cs.boxShadow && cs.boxShadow !== 'none');
            }).map(e => e.className.split(' ')[0] + ' ' + Math.round(e.getBoundingClientRect().width) + 'px');
            const alone = /(0px 0px \d+px[^,]*,\s*){3}/.test(meta.style.textShadow || '');
            /* le lettere della riga, e quanto cielo hanno dietro: pieno fino al
               66% dell'altezza, 0,9 al 76% (la maschera di .cm-cielo) */
            const rr = [], w = document.createTreeWalker(meta, NodeFilter.SHOW_TEXT);
            for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.data.trim() || n.parentElement.closest('.og-gente')) continue; const g = document.createRange(); g.selectNodeContents(n); rr.push(...[...g.getClientRects()].filter(x => x.width)); }
            const c = ci.getBoundingClientRect(), giu = Math.max(...rr.map(x => x.bottom));
            return { fondi, alone, dove: +((giu - c.top) / c.height).toFixed(3), colore: getComputedStyle(meta).color };
          });
          casi.push({ tema, larghezza, nome, ...m });
        }
        await p.close();
      }
    }
    const male = casi.filter(c => c.manca || c.fondi.length || c.alone || c.dove > .765);
    ok('1. la riga «in viaggio» sta nel cielo: nessun fondo pieno e nessun alone, e il cielo dietro è pieno al 90% almeno — sette tempi, due temi, 320, 390 e 430 px',
      casi.length === 22 && !male.length,
      male.length ? male.slice(0, 4).map(c => `${c.tema} ${c.larghezza} ${c.nome}: ${c.manca ? 'manca' : (c.fondi.join(', ') || '') + (c.alone ? ' alone' : '') + ' al ' + Math.round(c.dove * 100) + '%'}`).join('; ') : `${casi.length} casi, la riga fino al ${Math.round(Math.max(...casi.map(c => c.dove)) * 100)}% del cielo`);
  });

  // ── 2. l'adesivo del giorno su una riga ──────────────────────────────
  await sezione(2, async () => {
    const casi = [];
    for (const lingua of ['it', 'en', 'es', 'fr', 'pt']) {
      for (const [larghezza, altezza] of [[320, 568], [375, 667], [390, 844], [430, 932]]) {
        const p = await apriPagina(browser, { lingua, larghezza, altezza, errori: err, chiave: 'tel-2-' + Math.random() });
        await p.evaluate(cielo(0));
        await p.waitForTimeout(400);
        const m = await p.evaluate(() => {
          const hh = document.querySelector('#plan .og-palco'), mood = hh && hh.querySelector('.og-testa .hh-mood'), ad = mood && mood.querySelector('.adesivo');
          if (!ad) return { manca: true };
          /* il testo dell'umore: lo span nuovo, o il testo che stava dentro la
             riga prima delle correzioni */
          const nodo = () => { const w = document.createTreeWalker(mood, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.data.trim() && !n.parentElement.closest('.adesivo')) return n; return null; };
          const umori = Object.keys(DIZIONARIO.en).filter(k => /^(mattina|pomeriggio|sera|notte) /.test(k)).map(k => tv(k));
          const adesivi = ['primo giorno!', 'ultimo giorno!'].map(k => tv(k));
          /* il piu' lungo a schermo, misurato col carattere vero */
          const sonda = document.createElement('span'); sonda.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap'; mood.appendChild(sonda);
          const largo = l => l.map(x => { sonda.textContent = x; return [x, sonda.getBoundingClientRect().width]; }).sort((a, b) => b[1] - a[1])[0][0];
          const umore = largo(umori); sonda.remove();
          const scritte = () => [...hh.querySelectorAll('.og-testa .og-gradi b,.og-testa .og-gradi .hh-grado-m')].map(s => s.getBoundingClientRect()).filter(g => g.width);
          const misura = () => {
            const n = nodo(), g = document.createRange(); g.selectNodeContents(n);
            const righe = [...g.getClientRects()].filter(x => x.width), t = g.getBoundingClientRect(), a = ad.getBoundingClientRect(), ts = hh.querySelector('.og-testa').getBoundingClientRect();
            const tocca = (x, y) => x.right > y.left && x.left < y.right && x.bottom > y.top && x.top < y.bottom;
            const meta = hh.querySelector('.og-testa .hh-meta'), ci = hh.querySelector('.cm-cielo');
            /* una riga: un solo alto, anche quando coi puntini il testo da' due
               riquadri (quello intero e quello che si vede) */
            return {
              unaRiga: righe.length > 0 && new Set(righe.map(x => Math.round(x.top))).size === 1, insieme: (a.top + a.bottom) / 2 > t.top && (a.top + a.bottom) / 2 < t.bottom,
              intero: a.left >= ts.left - 1 && a.right <= ts.right + 1 && getComputedStyle(ad).display !== 'none',
              meteo: scritte().some(s => tocca(a, s) || tocca(t, s)), px: parseFloat(getComputedStyle(mood).fontSize),
              puntini: n.parentElement.scrollWidth > n.parentElement.clientWidth + 1,
              cielo: meta && ci ? +((meta.getBoundingClientRect().bottom - ci.getBoundingClientRect().top) / ci.getBoundingClientRect().height).toFixed(3) : 0
            };
          };
          /* prima com'e' (l'umore di oggi, «primo giorno!»), poi il caso peggiore */
          const solito = misura();
          ad.textContent = largo(adesivi); nodo().data = umore;
          tingiCielo(document.getElementById('homeHero'));
          return { solito, peggio: misura(), umore, adesivo: ad.textContent };
        });
        casi.push({ lingua, larghezza, ...m });
        await p.close();
      }
    }
    const giusto = x => x && x.unaRiga && x.insieme && x.intero && !x.meteo && x.px >= 15 && x.cielo <= .765;
    const male = casi.filter(c => c.manca || !giusto(c.peggio));
    ok('2. l\'adesivo del giorno sta sulla riga dell\'umore, intero e lontano dal meteo, anche con l\'umore e l\'adesivo più lunghi di ogni lingua (320–430 px); l\'umore non scende sotto i 15 px e la riga «in viaggio» resta nel cielo',
      casi.length === 20 && !male.length,
      male.length ? male.slice(0, 3).map(c => `${c.lingua} ${c.larghezza}: ${c.manca ? 'manca' : `«${c.umore}» + «${c.adesivo}» ${JSON.stringify(c.peggio)}`}`).join('; ') :
        casi.filter(c => c.peggio.puntini).map(c => `${c.lingua} ${c.larghezza} coi puntini`).join(', ') || 'mai i puntini');
    const solito = casi.find(c => c.lingua === 'it' && c.larghezza === 390);
    ok('2. con l\'umore di tutti i giorni la riga è quella dell\'anteprima: l\'umore a 32 px e l\'adesivo accanto',
      !!solito && !solito.manca && giusto(solito.solito) && solito.solito.px === 32, solito && JSON.stringify(solito.solito));
  });

  // ── 3. gli adesivi delle schede interi e sopra ───────────────────────
  await sezione(3, async () => {
    const casi = [];
    for (const lingua of ['it', 'en', 'es', 'fr', 'pt']) {
      for (const [larghezza, tema] of [[390, 'chiaro'], [320, 'chiaro'], [430, 'chiaro'], [390, 'scuro']]) {
        if (lingua !== 'it' && larghezza !== 390) continue;
        const p = await apriPagina(browser, { lingua, larghezza, tema, errori: err, chiave: 'tel-3-' + Math.random() });
        /* l'adesivo non prende il tocco (pointer-events:none): qui si',
           perche' elementFromPoint dica chi sta sopra in quel punto */
        await p.addStyleTag({ content: '#plan .og-tappe .adesivo,#plan .og-tappe .s-n{pointer-events:auto!important}' });
        for (const giro of ['il primo giorno', 'tutte essenziali e prenotate']) {
          if (giro !== 'il primo giorno') await p.evaluate(() => {
            const d = T().days[0];
            d.activities.forEach(a => { a.priority = 'essential'; a.booking = { needed: true, done: true }; });
            for (let k = 0; k < 3; k++) d.activities.push({ id: 900 + k, name: 'Extra ' + k, time: '1' + (6 + k) + ':00', timeEnd: '', lat: 35.0 + k / 100, lng: 135.76, type: 'outdoor', who: [1], completed: false, booking: { needed: true, done: true }, priority: 'essential', notes: '' });
            renderHomeHero();
          });
          await p.waitForTimeout(1800);
          const m = await p.evaluate(async () => {
            const fila = document.querySelector('#plan .og-tappe');
            const visti = [...document.querySelectorAll('#plan .adesivo')].filter(a => getComputedStyle(a).display !== 'none' && a.getBoundingClientRect().width);
            const out = [];
            for (const a of [...fila.querySelectorAll('.adesivo')].filter(x => visti.includes(x))) {
              const c = a.closest('.stampa');
              fila.scrollLeft = Math.max(0, c.offsetLeft - (parseFloat(getComputedStyle(fila).paddingLeft) || 0) - 20);
              await new Promise(x => requestAnimationFrame(() => requestAnimationFrame(x)));
              const q = a.getBoundingClientRect(), y = (q.top + q.bottom) / 2;
              /* lungo la riga di mezzo dell'adesivo (e' storto di pochi gradi) */
              const sotto = [.1, .3, .5, .7, .9].map(f => { const e = document.elementFromPoint(q.left + q.width * f, y); return e && e.closest('.adesivo') === a ? '' : (e ? (e.closest('.stampa,.og-chiave') ? 'una scheda' : e.className || e.tagName) : 'fuori'); }).filter(Boolean);
              /* e i numeri delle schede, che le legano ai segnaposto: quello
                 della scheda e quello della scheda dopo restano a vista */
              const numeri = [c, c.nextElementSibling].filter(x => x && x.matches('.stampa')).map(x => x.querySelector('.s-n')).filter(Boolean).filter(b => {
                const k = b.getBoundingClientRect(), e = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2);
                return !(e && e.closest('.s-n') === b);
              }).map(b => b.textContent);
              out.push({ testo: a.textContent.trim(), sotto, numeri });
            }
            fila.scrollLeft = 0;
            return { visti: visti.map(a => a.textContent.trim()), coperti: out.filter(x => x.sotto.length || x.numeri.length) };
          });
          casi.push({ lingua, larghezza, tema, giro, ...m });
        }
        await p.close();
      }
    }
    const male = casi.filter(c => c.coperti.length || c.visti.length > 3);
    ok('3. gli adesivi delle schede sono interi e sopra le schede (nessuna scheda né altro adesivo li copre), i numeri delle schede restano a vista, mai più di tre adesivi a schermo — cinque lingue, 320–430 px, due temi',
      casi.length === 24 && !male.length && casi.every(c => c.giro !== 'il primo giorno' || c.visti.length === 2),
      male.length ? male.slice(0, 3).map(c => `${c.lingua} ${c.larghezza} ${c.tema}, ${c.giro}: ${c.coperti.map(x => x.sotto.length ? `«${x.testo}» sotto ${x.sotto[0]}` : `il numero ${x.numeri.join(', ')} coperto`).join(', ') || c.visti.length + ' adesivi'}`).join('; ') :
        casi.map(c => c.visti.length).join(' '));
  });

  // ── 4. i nomi: a capo fra le parole, senza l'indirizzo; l'indirizzo breve ──
  await sezione(4, async () => {
    const LUNGO = 'Giardini del Lussemburgo: Jardin du Luxembourg, 75006 Paris, Francia';
    const IND = 'Jardin du Luxembourg, Rue de Médicis, Quartiere dell\'Odéon, Parigi 6e Arrondissement, Parigi, Île-de-France, Francia metropolitana, 75006, Francia';
    const casi = [];
    for (const lingua of ['it', 'en', 'es', 'fr', 'pt']) {
      for (const larghezza of lingua === 'it' ? [320, 375, 390, 430] : [390]) {
        const p = await apriPagina(browser, { lingua, larghezza, errori: err, chiave: 'tel-4-' + Math.random() });
        await p.evaluate(([LUNGO, IND]) => {
          const t = T(), d = t.days[0];
          t.destination = 'Parigi';
          const nomi = [LUNGO, 'Cattedrale di Notre-Dame de Paris', 'Neuschwanstein', 'Museo Nazionale di Arte Moderna e Contemporanea del Granducato'];
          d.activities.forEach((a, k) => { a.name = nomi[k % nomi.length]; });
          t.pois = t.pois || []; t.pois.push({ id: 777, name: LUNGO, address: IND, lat: 48.846, lng: 2.337 });
          d.activities[0].poiId = 777;
          (t.hotels || []).forEach(h => { h.name = 'Grand Hôtel des Gobelins, 57 Boulevard Saint-Marcel, 75013 Paris, France'; });
          renderHomeHero();
        }, [LUNGO, IND]);
        await p.waitForTimeout(1600);
        /* ogni nome: nessuna parola su due righe, al massimo tre righe, mai
           sotto i 12 px, e senza l'indirizzo */
        const guarda = sel => p.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().width).map(e => {
          const spezzate = [], cs = getComputedStyle(e), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.1;
          const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
          /* la parola coi puntini sta su una riga sola per forza (nowrap) */
          for (let n = w.nextNode(); n; n = w.nextNode()) if (getComputedStyle(n.parentElement).whiteSpace !== 'nowrap') for (const m of n.data.matchAll(/\S+/g)) {
            const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length);
            const alti = new Set([...g.getClientRects()].filter(x => x.width > .5).map(x => Math.round(x.top)));
            if (alti.size > 1) spezzate.push(m[0]);
          }
          const vis = e.getBoundingClientRect().height, piccolo = Math.min(...[e, ...e.querySelectorAll('*')].map(x => parseFloat(getComputedStyle(x).fontSize)));
          return { testo: e.textContent.trim(), spezzate, righe: Math.round(vis / lh), px: piccolo, tre: e.matches('.s-nome, .cp-nome > *') };
        }), sel);
        const schede = await guarda('#plan .og-tappe .s-nome, #plan .og-chiave .c-nome, #plan .biglietto .b-nome');
        const salvato = await p.evaluate(() => T().days[0].activities[0].name);
        /* la scheda della tappa: il titolo e il foglietto dell'indirizzo */
        await p.evaluate(() => apriPosto({ di: 0, id: T().days[0].activities[0].id }));
        await p.waitForFunction(() => document.querySelector('#mPosto.active #psNome'), null, { timeout: 8000 }).catch(() => {});
        await p.waitForTimeout(900);
        const titolo = await guarda('#mPosto .cp-nome > span, #mPosto .cp-nome > em');
        const fg = () => p.evaluate(() => { const f = document.querySelector('#mPosto .ps-indirizzo') || [...document.querySelectorAll('#mPosto .foglietto')].find(x => /Indirizzo|Address|Dirección|Adresse|Morada/i.test(x.textContent)); return f ? { testo: (f.querySelector('.fg-x') || f).textContent.trim(), aperto: f.getAttribute('aria-expanded'), tasto: f.tagName === 'BUTTON' } : null; });
        const breve = await fg();
        if (breve && breve.tasto) await p.click('#mPosto .ps-indirizzo');
        const tutto = await fg();
        casi.push({ lingua, larghezza, schede, salvato, titolo, breve, tutto });
        await p.close();
      }
    }
    const sporchi = s => /75006|75013|Francia|France|Jardin du|Boulevard|:\s/.test(s);
    /* tre righe al massimo sulle schede-foto (s-nome) e nel titolo; chiave e
       biglietto hanno posto, e vanno a capo quanto serve (ma fra le parole) */
    const maleNomi = casi.flatMap(c => [...c.schede, ...c.titolo].filter(x => x.spezzate.length || (x.tre && x.righe > 3) || x.px < 12).map(x => `${c.lingua} ${c.larghezza}: «${x.testo}» ${x.spezzate.length ? 'spezza ' + x.spezzate.join(', ') : x.righe > 3 ? x.righe + ' righe' : x.px + ' px'}`));
    ok('4. i nomi sulle schede di Oggi, sulla chiave, sul biglietto e sul titolo della scheda vanno a capo solo fra le parole (sulle schede e nel titolo in tre righe al massimo), mai sotto i 12 px — 320–430 px, cinque lingue',
      casi.length === 8 && casi.every(c => c.schede.length >= 4 && c.titolo.length >= 1) && !maleNomi.length, maleNomi.slice(0, 4).join('; ') || `${casi.reduce((s, c) => s + c.schede.length + c.titolo.length, 0)} nomi guardati`);
    const maleTitoli = casi.filter(c => [...c.schede, ...c.titolo].some(x => sporchi(x.testo)) || c.titolo.map(x => x.testo).join(' ') !== 'Giardini del Lussemburgo');
    ok('4. sulle schede e nel titolo il nome senza l\'indirizzo («Giardini del Lussemburgo», «Grand Hôtel des Gobelins»), e il nome salvato non cambia',
      !maleTitoli.length && casi.every(c => c.salvato === LUNGO && c.schede.some(x => x.testo === 'Grand Hôtel des Gobelins')),
      maleTitoli.length ? maleTitoli.slice(0, 2).map(c => `${c.lingua} ${c.larghezza}: ${[...c.schede, ...c.titolo].map(x => x.testo).join(' | ')}`).join('; ') : casi[0].titolo.map(x => x.testo).join(' / '));
    const maleInd = casi.filter(c => !c.breve || c.breve.testo !== 'Rue de Médicis, Quartiere dell\'Odéon, Parigi' || c.breve.aperto !== 'false' || !c.tutto || c.tutto.testo !== IND || c.tutto.aperto !== 'true');
    ok('4. il foglietto dell\'indirizzo dice via, quartiere e città (niente regione, «Francia metropolitana», codice postale, paese), e un tocco lo mostra completo',
      !maleInd.length, maleInd.length ? maleInd.slice(0, 2).map(c => `${c.lingua} ${c.larghezza}: ${JSON.stringify(c.breve)} → ${JSON.stringify(c.tutto)}`).join('; ') : casi[0].breve.testo);
  });

  // ── 5. foto: niente mappe, stemmi, schemi, loghi; gli alberghi la loro ──
  await sezione(5, async () => {
    const W = 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/';
    const SCARTO = [W + 'Plan_de_Paris_1878.jpg/400px-Plan_de_Paris_1878.jpg', W + 'Carte_du_13e_arrondissement.jpg/400px-Carte_du_13e_arrondissement.jpg',
      W + 'Stadtplan_Paris_1850.jpg/400px-Stadtplan_Paris_1850.jpg', W + 'Karte_Paris.png/400px-Karte_Paris.png', W + 'Blason_Paris.svg/400px-Blason_Paris.svg.png',
      W + 'Logo_Grand_Hotel.png/400px-Logo_Grand_Hotel.png', W + 'Paris_location_map.jpg/400px-Paris_location_map.jpg', W + 'Coat_of_arms_of_Paris.png/400px-Coat_of_arms_of_Paris.png',
      W + 'Schema_metro_Paris.jpg/400px-Schema_metro_Paris.jpg', W + 'Mapa_de_Lisboa.jpg/400px-Mapa_de_Lisboa.jpg', 'https://example.org/disegno.svg'];
    const BUONE = [W + 'Jardin_du_Luxembourg.jpg/400px-Jardin_du_Luxembourg.jpg', W + 'Esplanade_des_Invalides.jpg/400px-Esplanade_des_Invalides.jpg',
      W + 'Planetarium_Paris.jpg/400px-Planetarium_Paris.jpg', W + 'Notre-Dame_de_Paris.jpg/400px-Notre-Dame_de_Paris.jpg'];
    const p = await apriPagina(browser, { errori: err, chiave: 'tel-5-' + Math.random() });
    /* le foto di Wikimedia arrivano (una scacchiera finta): una foto che non
       arriva lascia la scheda col suo tipo da sola (fotoRotta), e non si
       vedrebbe la differenza */
    await p.route(/upload\.wikimedia\.org/, r => r.fulfill({ status: 200, contentType: 'image/png', body: PNG_FOTO }));
    const filtro = await p.evaluate(([S, B]) => ({ passano: S.filter(u => fotoPlausibile(u)), scartate: B.filter(u => !fotoPlausibile(u)) }), [SCARTO, BUONE]);
    ok('5. le immagini che sono mappe, cartine, piante, stemmi, schemi, loghi o disegni vettoriali (anche in PNG) si scartano, nelle cinque lingue; le foto vere no',
      !filtro.passano.length && !filtro.scartate.length, JSON.stringify(filtro));
    /* le schede di Oggi: una tappa con la cartina gia' salvata, il check-out
       con la foto trovata in rete per posizione (la voce del quartiere) */
    const leggi = () => p.evaluate(() => [...document.querySelectorAll('#plan .og-tappe .stampa .lastra')].map(l => ({ nome: (l.querySelector('.s-nome') || {}).textContent || '', img: (l.querySelector('img') || {}).getAttribute ? l.querySelector('img').getAttribute('src') || '' : '', tipo: l.dataset.tipo })));
    await p.evaluate(([S, B]) => {
      const t = T(), d = t.days[0], h = t.hotels[0];
      d.activities[0].photo = S[0]; delete d.activities[0].poiId;
      d.activities.push({ id: 99, name: 'Check-out · ' + h.name, time: '17:30', timeEnd: '', type: 'any', notes: '', who: [1, 2, 3], completed: false, booking: { needed: false, done: false }, hotelId: h.id, lat: h.lat, lng: h.lng, photo: B[0] });
      renderHomeHero();
    }, [SCARTO, BUONE]);
    await p.waitForTimeout(900);
    const prima = await leggi();
    await p.evaluate(B => { T().hotels[0].photo = B[3].replace('Notre-Dame_de_Paris', 'Ryokan_Hoshi'); renderHomeHero(); }, BUONE);
    await p.waitForTimeout(900);
    const dopo = await leggi();
    /* e la scheda del check-out: la copertina senza la foto trovata in rete */
    await p.evaluate(() => { delete T().hotels[0].photo; renderHomeHero(); apriPosto({ di: 0, id: 99 }); });
    await p.waitForFunction(() => document.querySelector('#mPosto.active .copertina'), null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(600);
    const cop = await p.evaluate(() => { const c = document.querySelector('#mPosto .copertina'); return c ? { img: !!c.querySelector('img.cp-foto'), senza: c.classList.contains('senza-foto'), tipo: c.dataset.tipo } : null; });
    await p.close();
    const mappa = prima.find(x => /Fushimi/.test(x.nome)), co = prima.find(x => /Check-out/.test(x.nome)), coDopo = dopo.find(x => /Check-out/.test(x.nome));
    ok('5. sulle schede di Oggi una cartina già salvata non si mostra: al suo posto il colore e l\'icona del tipo', !!mappa && !mappa.img, JSON.stringify(mappa));
    ok('5. il check-out mostra la scheda dell\'albergo (il colore e il letto) e non la foto trovata per posizione; con la foto dell\'albergo, quella',
      !!co && !co.img && co.tipo === 'letto' && !!coDopo && /Ryokan_Hoshi/.test(coDopo.img), JSON.stringify({ co, coDopo }));
    ok('5. e la sua scheda ha la copertina col colore e l\'icona dell\'albergo, senza la foto trovata in rete', !!cop && !cop.img && cop.senza && cop.tipo === 'letto', JSON.stringify(cop));
  });

  // ── 6. foto nitide: la misura giusta, mai ingrandite oltre la loro ────
  await sezione(6, async () => {
    /* Wikimedia finto: gli originali hanno la loro misura, le miniature si
       fanno solo piu' piccole dell'originale (piu' grandi: errore, come quello
       vero), e l'API dice quanto sono grandi */
    const ORIG = { 'Grande.jpg': [4000, 3000], 'Media.jpg': [1024, 683], 'Piccola.jpg': [640, 427], 'Minuscola.jpg': [300, 200], 'Microscopica.jpg': [100, 80] };
    const B = 'https://upload.wikimedia.org/wikipedia/commons';
    const salvata = f => ORIG[f][0] > 320 ? `${B}/thumb/a/ab/${f}/320px-${f}` : `${B}/a/ab/${f}`;
    const fintoWiki = async p => {
      await p.route(/upload\.wikimedia\.org/, r => {
        const u = decodeURIComponent(new URL(r.request().url()).pathname);
        const t = /\/thumb\/[0-9a-f]\/[0-9a-f]{2}\/([^/]+)\/(\d+)px-/.exec(u), o = /\/[0-9a-f]\/[0-9a-f]{2}\/([^/]+)$/.exec(u);
        const f = t ? t[1] : o && o[1], m = ORIG[f];
        if (!m) return r.fulfill({ status: 404, body: '' });
        const w = t ? +t[2] : m[0];
        if (w > m[0]) return r.fulfill({ status: 400, contentType: 'text/html', body: 'Image was not scaled, is the requested width bigger than the source?' });
        return r.fulfill({ status: 200, contentType: 'image/png', body: pngPieno(w, Math.round(w * m[1] / m[0])) });
      });
      await p.route(/commons\.wikimedia\.org\/w\/api\.php/, r => {
        const q = new URL(r.request().url()).searchParams, titoli = (q.get('titles') || '').split('|');
        const pages = {}; titoli.forEach((t, i) => { const f = t.replace(/^File:/, '').replace(/ /g, '_'), m = ORIG[f]; pages[-1 - i] = m ? { title: t, imageinfo: [{ width: m[0], height: m[1] }] } : { title: t, missing: '' }; });
        r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ query: { pages } }) });
      });
    };
    /* quanto e' ingrandita ogni foto a schermo (1 = la sua misura). La misura
       vera si legge dall'indirizzo (le foto finte sono grandi quanto dice il
       nome): naturalWidth di Chromium resta «corretto per la densita'» di
       srcset quando l'indirizzo scelto poi non cambia */
    const ingrandite = (p, sel) => p.evaluate(([sel, ORIG]) => [...document.querySelectorAll(sel)].filter(img => img.complete && img.naturalWidth).map(img => {
      const u = decodeURIComponent(img.currentSrc || img.src), t = /\/(\d+)px-([^/]+)$/.exec(u), f = t ? t[2] : u.split('/').pop(), m = ORIG[f] || [1, 1];
      const nw = t ? +t[1] : m[0], nh = nw * m[1] / m[0];
      return { src: u.split('/').pop(), nw, w: img.offsetWidth, h: img.offsetHeight, x: +Math.max(img.offsetWidth / nw, img.offsetHeight / nh).toFixed(2) };
    }), [sel, ORIG]);
    const casi = [];
    for (const [larghezza, dpr] of [[390, 3], [320, 2], [430, 3]]) {
      const p = await apriPagina(browser, { larghezza, errori: err, chiave: 'tel-6-' + Math.random(), opzioni: { deviceScaleFactor: dpr } });
      await fintoWiki(p);
      const file = Object.keys(ORIG);
      await p.evaluate(([F, S]) => {
        const d = T().days[0];
        while (d.activities.length < F.length) d.activities.push({ id: 800 + d.activities.length, name: 'Tappa ' + d.activities.length, time: '1' + d.activities.length + ':30', timeEnd: '', lat: 35, lng: 135.76, type: 'outdoor', who: [1], completed: false, booking: { needed: false, done: false }, notes: '' });
        d.activities.forEach((a, k) => { a.photo = S[k]; delete a.poiId; a.name = F[k].replace('.jpg', ''); });
        renderHomeHero();
      }, [file, file.map(salvata)]);
      await p.waitForTimeout(1500);
      const schede = await p.evaluate(() => [...document.querySelectorAll('#plan .og-tappe .stampa .lastra')].map(l => ({ nome: (l.querySelector('.s-nome') || {}).textContent, img: !!l.querySelector('img'), tipo: l.classList.contains('senza-foto') })));
      const xs = await ingrandite(p, '#plan .og-tappe .stampa .lastra img');
      const copertine = {};
      for (const f of ['Grande', 'Media', 'Piccola', 'Minuscola']) {
        await p.evaluate(n => { const a = T().days[0].activities.find(x => x.name === n); apriPosto({ di: 0, id: a.id }); }, f);
        await p.waitForFunction(() => document.querySelector('#mPosto.active .copertina'), null, { timeout: 8000 }).catch(() => {});
        await p.waitForTimeout(900);
        const c = await p.evaluate(() => { const c = document.querySelector('#mPosto .copertina'); return c ? { alta: c.offsetHeight, tipo: c.classList.contains('senza-foto') } : null; });
        if (c) c.img = (await ingrandite(p, '#mPosto .copertina img.cp-foto'))[0] || null;
        copertine[f] = c;
        await p.evaluate(() => { try { closeSheet('mPosto'); } catch (e) {} });
        await p.waitForTimeout(300);
      }
      casi.push({ larghezza, dpr, schede, xs, copertine });
      await p.close();
    }
    const troppo = casi.flatMap(c => [...c.xs.map(x => ({ ...x, dove: 'scheda' })), ...Object.entries(c.copertine).filter(([, v]) => v && v.img).map(([f, v]) => ({ ...v.img, dove: 'copertina ' + f }))].filter(x => x.x > 1.01).map(x => `${c.larghezza}: ${x.dove} ${x.src} ×${x.x}`));
    ok('6. nessuna foto, sulle schede di Oggi o in copertina, è mostrata più grande della sua misura (390 e 430 px a densità 3, 320 a densità 2)', casi.length === 3 && !troppo.length, troppo.slice(0, 4).join('; ') || 'tutte alla loro misura o più piccole');
    const misura = casi.map(c => {
      const g = c.copertine.Grande, m = c.copertine.Media, serve = Math.min(1600, c.larghezza * c.dpr), gradino = [120, 250, 330, 500, 960, 1280].find(n => n >= serve) || 1280;
      /* Media e' larga 1024: col gradino 1280 si prende l'originale */
      const media = gradino > 1024 ? 'Media.jpg' : `${gradino}px-Media.jpg`;
      return { c, ok: !!g && !!g.img && g.img.src === `${gradino}px-Grande.jpg` && !!m && !!m.img && m.img.src === media, gradino };
    });
    ok('6. la copertina chiede a Wikimedia la larghezza dello schermo per la densità (sui gradini di Wikimedia, al massimo 1600), e l\'originale quando è più piccolo del gradino',
      misura.every(x => x.ok), misura.filter(x => !x.ok).map(x => `${x.c.larghezza}: attesa ${x.gradino}px-Grande.jpg, ${JSON.stringify({ g: x.c.copertine.Grande, m: x.c.copertine.Media })}`).join('; ') || misura.map(x => x.c.larghezza + '→' + x.gradino).join(', '));
    const ripiego = casi.filter(c => {
      const pi = c.copertine.Piccola, mi = c.copertine.Minuscola, normale = c.copertine.Grande && c.copertine.Grande.alta;
      const scheda = c.schede.find(s => s.nome === 'Microscopica');
      return !(pi && pi.img && pi.alta < normale && pi.alta >= 300 && mi && mi.tipo && !mi.img && scheda && scheda.tipo && !scheda.img);
    });
    ok('6. con una foto piccola la copertina si abbassa (non sotto i 300 px); con una troppo piccola restano il colore e l\'icona del tipo, in copertina e sulla scheda di Oggi',
      !ripiego.length, ripiego.map(c => `${c.larghezza}: ${JSON.stringify({ piccola: c.copertine.Piccola, minuscola: c.copertine.Minuscola, scheda: c.schede.find(s => s.nome === 'Microscopica') })}`).join('; ') ||
        casi.map(c => `${c.larghezza}: copertina ${c.copertine.Grande.alta}→${c.copertine.Piccola.alta}`).join(', '));
  });

  await browser.close();
  ok('nessun errore in pagina', !err.length, err.slice(0, 3).join(' | '));
  console.log(r.join('\n'));
  const buoni = r.filter(x => x.startsWith('  OK')).length;
  console.log(`\n${buoni}/${r.length} passati`);
  process.exit(buoni === r.length ? 0 : 1);
})().catch(e => { console.log(r.join('\n')); console.log('si è fermata: ' + (e && e.stack || e)); process.exit(1); });
