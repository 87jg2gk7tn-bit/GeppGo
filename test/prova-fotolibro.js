/* IL FOTOLIBRO (novembre 2026): il libro del viaggio, da sfogliare e da
   stampare. Il PDF ha la sua prova (prova-fotolibro-pdf); qui il resto.

   1. l'impaginazione automatica: copertina con la foto piu' bella, il
      percorso, una pagina per ogni giorno che ha qualcosa da raccontare con
      le sue foto, i numeri; i crediti solo se servono;
   2. il limite del piano gratuito: fino a 20 pagine (la copertina non
      conta), i modelli di base, la firma «Creato con GeppGo» sull'ultima
      pagina; oltre, un messaggio chiaro con «Scopri Premium». Col Premium
      pagine senza limite, tutti i modelli e niente firma; tornati al Gratis,
      le pagine del Premium si disegnano coi modelli di base;
   3. le modifiche: il modello, la foto (col foglio delle foto), la
      didascalia, la frase scritta a mano, il foglietto, il titolo, la
      copertina, sposta, togli, aggiungi, rifai da capo; da quando si cambia
      qualcosa il libro non si rifa' da solo;
   4. sfogliare: le pagine che girano (col dito, coi tasti, con le frecce),
      due pagine affiancate sugli schermi larghi, niente movimento con
      «Riduci movimento»;
   5. le foto dei compagni ci sono, coi loro nomi nei crediti, e si tengono
      fuori persona per persona o foto per foto; le foto dei posti da
      Wikimedia solo se si vuole, con l'autore nei crediti;
   6. dalle foto del rullino: i giorni dalla data dello scatto, il viaggio
      che nasce concluso, le tappe col nome dove le foto hanno la
      posizione, i luoghi scritti a mano dove non ce l'hanno; le originali
      restano sul telefono; e le originali aggiunte a un viaggio che c'e'
      vanno nel loro giorno;
   7. condividere coi compagni: il libro va nel cloud solo con le chiavi del
      cloud, le originali solo-qui partono alla qualita' Alta, i libri dei
      compagni si sfogliano e l'admin ne toglie uno; senza la tabella nel
      cloud il libro resta sul telefono e lo si dice;
   8. gli ingressi: menu dei viaggi, scheda del viaggio, Oggi a viaggio
      finito, il riepilogo di un viaggio concluso, la Home senza viaggi e
      «Nuovo viaggio»;
   9. cinque lingue, da 320 a 430 px e largo: niente che esce di lato, tasti
      da 44, axe senza violazioni gravi, nei due temi.

   `node test/prova-fotolibro.js 3 6` fa solo le prove 3 e 6. */
const { apriBrowser } = require('./browser');
const { apriPagina, VIAGGIO, PORTO, D, att, giornoA, iso } = require('./schermate');
const { instrada, semina, conExif, jpegDalBrowser } = require('./fotolibro-aiuti');
const { misura } = require('./prova-accessibilita');

const r = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const errori = [];
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (nome, fn) => { try { await fn(); } catch (e) { ok(nome, false, 'si è fermata: ' + e.message.split('\n')[0]); } };
const LINGUE = ['it', 'en', 'es', 'fr', 'pt'];

/* Un viaggio lungo: n giorni, ognuno con una tappa. */
const lungo = n => {
  const giorni = []; for (let i = 0; i < n; i++) giorni.push({ id: 'g' + i, date: iso(giornoA(i - n - 3)), title: '', activities: [att(100 + i, 'Tappa ' + (i + 1), '10:00', '11:00', 41.9 + i * 0.01, 12.48 + i * 0.01)] });
  return { id: 7, name: 'Lunga Italia', destination: 'Roma', currency: 'EUR', status: 'closed', start: giorni[0].date, end: giorni[n - 1].date,
    participants: [{ id: 1, name: 'Zelda', isMe: true }, { id: 2, name: 'Yuri' }], guests: [], pois: [], hotels: [], tickets: [], expenses: [], weather: {}, createdAt: 3, days: giorni };
};
async function apri(browser, opz = {}) {
  const page = await apriPagina(browser, Object.assign({ errori }, opz));
  page.__nominatim = []; page.__wiki = [];
  await instrada(page, { nominatim: page.__nominatim, wikimedia: page.__wiki });
  return page;
}
/* apre il libro e aspetta che sia disegnato */
const apriLibroE = (page, id = 1) => page.evaluate(async id => { await apriLibro(id); await new Promise(r => setTimeout(r, 60)); return libroDi(app.trips.find(t => t.id === id)); }, id);
const pagineDi = (page, id = 1) => page.evaluate(id => (libroDi(app.trips.find(t => t.id === id)) || { pagine: [] }).pagine, id);
/* il disegno di una pagina, per leggerne i pezzi (testi e foto) */
const disegno = (page, i, id = 1, extra = {}) => page.evaluate(async ([i, id, extra]) => {
  const t = app.trips.find(x => x.id === id), l = libroDi(t), ctx = await libroContesto(t, l);
  const pag = l.pagine[i], n = libroNumeroDi(l, pag);
  const d = libroDisegno(pag, Object.assign({}, ctx, { numero: n, firma: !ctx.premium && i === l.pagine.length - 1 }, extra));
  const testi = [], foto = []; let logo = false;
  const giro = els => els.forEach(e => { if (e.k === 'gruppo') giro(e.figli); else if (e.k === 'testo') testi.push(e.righe.join(' ')); else if (e.k === 'foto') foto.push(e.ref); else if (e.k === 'logo') logo = true; });
  giro(d.els);
  return { testi, foto, logo };
}, [i, id, extra]);

(async () => {
  const browser = await apriBrowser();

  /* ── 1. l'impaginazione automatica ─────────────────────────────────── */
  if (fare(1)) await prova('1', async () => {
    const p = await apri(browser);
    await semina(p, [{ giorno: 0 }, { giorno: 0, w: 900, h: 1300 }, { giorno: 0 }, { giorno: 1, w: 2400, h: 1600 }, { giorno: 1 }, { giorno: 3 }]);
    const l = await apriLibroE(p);
    const tipi = l.pagine.map(x => x.tipo);
    ok('1. il libro nasce da solo: copertina, percorso, i giorni, i numeri', tipi[0] === 'copertina' && tipi[1] === 'percorso' && tipi[tipi.length - 1] === 'numeri' && tipi.filter(x => x === 'giorno').length >= 3, tipi.join(', '));
    const s = await p.evaluate(async () => { const t = T(), l = libroDi(t), ctx = await libroContesto(t, l);
      const cop = ctx.schede.get(l.pagine[0].foto[0]);
      const giorni = l.pagine.filter(x => x.tipo === 'giorno').map(x => ({ giorni: x.giorni, date: x.foto.map(k => (ctx.schede.get(k) || {}).date), modello: x.modello, frase: x.frase }));
      const aperture = l.pagine.filter(x => x.tipo === 'apertura').map(x => { const c = document.createElement('div'); c.innerHTML = libroHtml(x, ctx, 'a'); return c.textContent; });
      return { cop: cop && [cop.w, cop.h], giorni, aperture, auto: l.auto, crediti: l.pagine.some(x => x.tipo === 'crediti') }; });
    ok('1. in copertina la foto più grande, orizzontale (2400 × 1600)', JSON.stringify(s.cop) === '[2400,1600]', JSON.stringify(s.cop));
    ok('1. ogni pagina del giorno ha solo le foto di quel giorno', s.giorni.every(g => g.date.every(d => g.giorni.includes(d))), JSON.stringify(s.giorni.map(g => g.date)));
    ok('1. col piano gratuito solo i modelli di base', s.giorni.every(g => ['una', 'due', 'frase'].includes(g.modello)), s.giorni.map(g => g.modello).join(','));
    /* dagli interni nello stile della copertina (dicembre 2026) le tappe del
       giorno, con le ore, stanno nella sua pagina d'apertura (sulla cartina
       della Mappa d'oro); la frase a mano la scrive chi fa il libro */
    ok('1. e le tappe del giorno, con le ore, stanno nella sua apertura', s.aperture.some(g => /Fushimi Inari/.test(g)), s.aperture.map(g => g.slice(0, 60)).join(' | '));
    ok('1. senza foto dei compagni né di Wikimedia, niente pagina dei crediti', !s.crediti);
    ok('1. ed è ancora automatico: le foto nuove ci entrano da sole', s.auto === true);
    await semina(p, [{ giorno: 2 }]);
    const l2 = await p.evaluate(async () => (await libroPrepara(T())).pagine.filter(x => x.tipo === 'giorno').flatMap(x => x.giorni));
    ok('1. una foto nuova nel giorno 3 fa nascere la sua pagina', l2.includes(D[2]), l2.join(','));
    const sez = await p.evaluate(() => ({ mini: document.querySelectorAll('#lbBody .lb-mini').length, conta: (document.querySelector('#lbBody .lb-conta') || {}).textContent, svg: document.querySelectorAll('#lbBody svg.lb-pag').length }));
    ok('1. la sezione mostra la copertina, il conto delle pagine e le miniature', sez.mini >= 5 && /GRATIS FINO A 20/i.test(sez.conta || '') && sez.svg >= 6, JSON.stringify(sez));
    await p.close();
  });

  /* ── 2. il limite del piano gratuito ──────────────────────────────── */
  if (fare(2)) await prova('2', async () => {
    const t = lungo(30);
    const p = await apri(browser, { viaggi: [t] });
    await p.evaluate(() => { app.currentTripId = 7; save(); });
    await semina(p, Array.from({ length: 30 }, (_, i) => ({ giorno: i, w: 800, h: 600 })), 7);
    const g = await apriLibroE(p, 7);
    const conta = await p.evaluate(() => libroContate(libroDi(app.trips.find(x => x.id === 7))));
    ok('2. col piano gratuito un viaggio di 30 giorni sta in 20 pagine (la copertina non conta)', conta <= 20 && conta >= 15, conta + ' pagine');
    const ultima = await disegno(p, g.pagine.length - 1, 7);
    ok('2. e sull\'ultima pagina c\'è la firma «Creato con GeppGo», col logo', ultima.logo && ultima.testi.includes('Creato con GeppGo'), ultima.testi.slice(-2).join(' | '));
    const penultima = await disegno(p, g.pagine.length - 2, 7);
    ok('2. solo sull\'ultima', !penultima.logo && !penultima.testi.includes('Creato con GeppGo'));
    /* oltre le 20: il messaggio chiaro, e Premium */
    const oltre = await p.evaluate(async () => {
      const t = app.trips.find(x => x.id === 7), l = libroDi(t);
      while (libroContate(l) < 20) l.pagine.splice(2, 0, { id: libroNuovoId(), tipo: 'giorno', modello: 'frase', giorni: [t.days[0].date], foto: [], frase: 'x', nota: '', did: {} });
      libroCambiato(t, l); await libroDisegnaSezione();
      await libroAggiungiPagina();
      const c = document.getElementById('mConfirm');
      return { aperto: c.classList.contains('active'), titolo: document.getElementById('cfTitle').textContent, msg: document.getElementById('cfMsg').textContent, tasto: document.getElementById('cfOk').textContent, contate: libroContate(l) };
    });
    ok('2. alla 21ª pagina: «Fino a 20 pagine col piano gratuito», cosa c\'è col Premium, e «Scopri Premium»', oltre.aperto && /Fino a 20 pagine/.test(oltre.titolo) && /Premium: pagine senza limite, tutti i modelli e niente firma/.test(oltre.msg) && /Scopri Premium/.test(oltre.tasto) && oltre.contate === 20,
      `${oltre.titolo} · ${oltre.tasto} · ${oltre.contate}`);
    const premium = await p.evaluate(async () => {
      document.getElementById('cfOk').click(); await new Promise(r => setTimeout(r, 300));
      const prem = document.getElementById('mPremium').classList.contains('active');
      const riga = /Fotolibro senza limiti/.test(document.getElementById('mPremium').textContent);
      closeSheet('mPremium'); app.premium = true; save();
      const t = app.trips.find(x => x.id === 7);
      await libroPrepara(t, { rifai: true });
      return { prem, riga, contate: libroContate(libroDi(t)), modelli: [...new Set(libroDi(t).pagine.map(x => x.modello).filter(Boolean))] };
    });
    ok('2. «Scopri Premium» apre il Premium, che dice cosa cambia per il fotolibro', premium.prem && premium.riga);
    ok('2. col Premium le pagine sono senza limite (30 giorni, una pagina ciascuno)', premium.contate >= 31, premium.contate + ' pagine');
    const l3 = await pagineDi(p, 7);
    const fine = await disegno(p, l3.length - 1, 7);
    ok('2. e niente firma', !fine.logo && !fine.testi.includes('Creato con GeppGo'));
    /* tornati al Gratis con un libro di 31 pagine e modelli del Premium */
    const torna = await p.evaluate(async () => {
      app.premium = false; save();
      const t = app.trips.find(x => x.id === 7), l = libroDi(t);
      l.pagine[2].modello = 'quattro'; libroCambiato(t, l);
      await libroDisegnaSezione();
      const av = document.querySelector('#lbBody .lb-avviso'), oltre = document.querySelectorAll('#lbBody .lb-mini-v.oltre').length;
      const ctx = await libroContesto(t, l);
      const vero = libroModelloVero(l.pagine[2], false);
      apriLibroPdf(); await new Promise(r => setTimeout(r, 200));
      await libroCreaPdfOra();
      const c = document.getElementById('mConfirm').classList.contains('active') && /Fino a 20 pagine/.test(document.getElementById('cfTitle').textContent);
      closeSheet('mConfirm');
      return { av: av ? av.textContent : '', oltre, vero, c, pronto: !!libroPdfPronto };
    });
    ok('2. tornati al Gratis la sezione dice quante pagine togliere, con «Scopri Premium», e segna quelle oltre', /Questo libro ha \d+ pagine: col piano gratuito se ne stampano fino a 20\. Togli \d+ pagine/.test(torna.av) && /Scopri Premium/.test(torna.av) && torna.oltre >= 10, torna.av.slice(0, 120) + ' · ' + torna.oltre);
    ok('2. il PDF non si fa oltre le 20 pagine: si dice perché', torna.c && !torna.pronto);
    ok('2. e una pagina fatta col Premium si disegna col modello di base', torna.vero === 'due', torna.vero);
    await p.close();
  });

  /* ── 3. le modifiche ──────────────────────────────────────────────── */
  if (fare(3)) await prova('3', async () => {
    const p = await apri(browser);
    /* quattro foto il primo giorno: una va nell'apertura del giorno (la
       Mappa d'oro ne mette una sulla cartina), e una resta fuori dal libro,
       da scegliere */
    await semina(p, [{ giorno: 0 }, { giorno: 0 }, { giorno: 0, w: 1200, h: 1600 }, { giorno: 0 }, { giorno: 1 }]);
    await apriLibroE(p);
    const pid = await p.evaluate(() => libroDi(T()).pagine.find(x => x.tipo === 'giorno').id);
    await p.evaluate(pid => apriLibroPagina(pid), pid);
    await p.waitForTimeout(300);
    /* il modello: uno di base va, uno del Premium dice che e' del Premium */
    await p.click('#lbpBody .lbp-modello:has-text("Una foto")');
    await p.waitForTimeout(250);
    const m1 = await p.evaluate(pid => libroDi(T()).pagine.find(x => x.id === pid).modello, pid);
    await p.click('#lbpBody .lbp-modello:has-text("Sei foto")');
    await p.waitForTimeout(250);
    const prem = await p.evaluate(() => ({ c: document.getElementById('mConfirm').classList.contains('active'), t: document.getElementById('cfTitle').textContent }));
    await p.evaluate(() => closeSheet('mConfirm'));
    ok('3. il modello si cambia toccandolo; quelli del Premium dicono «Questo modello è del Premium»', m1 === 'una' && prem.c && /del Premium/.test(prem.t), m1 + ' · ' + prem.t);
    await p.evaluate(pid => { const x = libroDi(T()).pagine.find(y => y.id === pid); x.foto = x.foto.slice(0, 1); }, pid);
    await p.click('#lbpBody .lbp-modello:has-text("Due foto")');
    await p.waitForTimeout(300);
    const due = await p.evaluate(pid => libroDi(T()).pagine.find(x => x.id === pid).foto.length, pid);
    ok('3. passando a «Due foto» il posto in più si riempie con una foto del giorno che il libro non usa', due === 2, due + ' foto');
    /* la foto: dal foglio delle foto */
    const prima = await p.evaluate(pid => libroDi(T()).pagine.find(x => x.id === pid).foto[0], pid);
    await p.click('#lbpBody .lbp-foto >> nth=0');
    await p.waitForTimeout(300);
    const scegli = await p.evaluate(() => ({ aperto: document.getElementById('mLibroScegli').classList.contains('active'), n: document.querySelectorAll('#lbcBody .lbc-foto').length, gia: document.querySelectorAll('#lbcBody .lbc-foto.gia').length }));
    await p.click('#lbcBody .lbc-foto:not(.gia) >> nth=0');
    await p.waitForTimeout(300);
    const dopo = await p.evaluate(pid => libroDi(T()).pagine.find(x => x.id === pid).foto[0], pid);
    ok('3. toccando una foto si sceglie un\'altra foto dal foglio (quelle già nel libro sono segnate)', scegli.aperto && scegli.n >= 4 && scegli.gia >= 1 && dopo && dopo !== prima, JSON.stringify(scegli));
    /* scrivere sulla pagina: le caselle di «Le scritte» (#lbs0, #lbs1…,
       nell'ordine in cui la pagina le disegna) */
    /* Dagli interni (dicembre 2026) la pagina del giorno della Mappa d'oro ha
       la frase a mano e le didascalie sotto i tondi; il titolo sta
       nell'apertura del giorno, il foglietto nelle pagine di «La tua foto» */
    const casella = chiave => p.evaluate(c => '#lbs' + libroScritteOra.findIndex(x => x.chiave === c), chiave);
    await p.fill(await casella('frase'), 'Che giornata, ragazzi!');
    await p.fill('#lbpBody .lbp-did >> nth=0', 'al tramonto');
    await p.waitForTimeout(900);
    const scritto = await p.evaluate(pid => { const l = libroDi(T()), x = l.pagine.find(y => y.id === pid), tt = x.testi || {}; return { frase: tt.frase, did: Object.values(x.did || {}), auto: l.auto, svg: document.getElementById('lbpAnte').textContent }; }, pid);
    const aid = await p.evaluate(pid => { const l = libroDi(T()), i = l.pagine.findIndex(x => x.id === pid); return (l.pagine[i - 1] || {}).id; }, pid);
    await p.evaluate(aid => apriLibroPagina(aid), aid);
    await p.waitForTimeout(400);
    await p.fill(await casella('titolo'), 'Kyoto di sera');
    await p.waitForTimeout(900);
    const titolo = await p.evaluate(aid => { const x = libroDi(T()).pagine.find(y => y.id === aid); return { titolo: (x.testi || {}).titolo, svg: document.getElementById('lbpAnte').textContent }; }, aid);
    await p.evaluate(pid => apriLibroPagina(pid), pid);
    await p.waitForTimeout(400);
    ok('3. la frase a mano e la didascalia nella pagina del giorno, il titolo nell\'apertura: si scrivono e si vedono subito sulla pagina',
      scritto.frase === 'Che giornata, ragazzi!' && scritto.did.includes('al tramonto') && titolo.titolo === 'Kyoto di sera'
      && /Che giornata/.test(scritto.svg) && /al tramonto/.test(scritto.svg) && /Kyoto di sera/.test(titolo.svg), JSON.stringify({ scritto, titolo }).slice(0, 200));
    ok('3. e da adesso il libro non si rifà da solo', scritto.auto === false);
    /* Le sagome dei paesi che arrivano mentre si scrive: il foglio rifatto
       intero toglieva la casella da sotto le dita (la tastiera si chiude, e
       le lettere vanno perse). Su GitHub capitava una volta ogni tanto a
       prova-sessione, col cambio fra il fuoco e la scrittura: qui apposta. */
    const cf = await casella('frase');
    await p.focus(cf);
    const inCasella = await p.evaluate(async c => {
      const el = document.querySelector(c); el.select();
      const ante = document.querySelector('#lbpAnte svg');
      libroRidisegnaTutto(); await new Promise(r => setTimeout(r, 200));
      return { stessa: document.querySelector(c) === el, fuoco: document.activeElement === el, anteprima: document.querySelector('#lbpAnte svg') !== ante };
    }, cf);
    await p.keyboard.insertText('Le sagome sono arrivate adesso');
    await p.waitForTimeout(900);
    const scr2 = await p.evaluate(([pid, c]) => { const x = libroDi(T()).pagine.find(y => y.id === pid); return { libro: (x.testi || {}).frase, campo: document.querySelector(c).value, svg: /sagome sono arrivate/.test(document.getElementById('lbpAnte').textContent) }; }, [pid, cf]);
    ok('3. le sagome dei paesi che arrivano mentre si scrive non tolgono la casella: l\'anteprima si rifà, e quello che si scrive resta', inCasella.stessa && inCasella.fuoco && inCasella.anteprima
      && scr2.libro === 'Le sagome sono arrivate adesso' && scr2.campo === scr2.libro && scr2.svg, JSON.stringify(Object.assign({}, inCasella, scr2)));
    const dopoLe = await p.evaluate(async c => {
      const el = document.querySelector(c), did = document.querySelector('#lbpBody .lbp-did'); el.focus(); libroRidisegnaTutto();
      did.focus(); await new Promise(r => setTimeout(r, 900));
      const altra = document.activeElement === did && did.isConnected;
      did.blur(); const subito = did.isConnected; await new Promise(r => setTimeout(r, 900));
      return { altra, subito, rifatto: !did.isConnected };
    }, cf);
    ok('3. passando a un\'altra casella si aspetta ancora; lasciate le caselle, il foglio si rifà intero, e non sotto il dito', dopoLe.altra && dopoLe.subito && dopoLe.rifatto, JSON.stringify(dopoLe));
    await semina(p, [{ giorno: 3 }]);
    const fermo = await p.evaluate(async () => { const n = libroDi(T()).pagine.length; await libroPrepara(T()); return [n, libroDi(T()).pagine.length]; });
    ok('3. (una foto nuova non lo cambia)', fermo[0] === fermo[1], fermo.join(' → '));
    /* sposta, togli, aggiungi */
    const sp = await p.evaluate(async pid => {
      const l = libroDi(T()), i = l.pagine.findIndex(x => x.id === pid);
      libroSposta(1); await new Promise(r => setTimeout(r, 100));
      const j = libroDi(T()).pagine.findIndex(x => x.id === pid);
      libroSposta(-1); return [i, j, libroDi(T()).pagine.findIndex(x => x.id === pid)];
    }, pid);
    ok('3. «Sposta dopo» e «Sposta prima» spostano la pagina', sp[1] === sp[0] + 1 && sp[2] === sp[0], sp.join(' → '));
    const toglie = await p.evaluate(async pid => {
      const n = libroDi(T()).pagine.length;
      libroTogliPagina(); await new Promise(r => setTimeout(r, 200));
      const c = document.getElementById('mConfirm').classList.contains('active'), tasto = document.getElementById('cfOk');
      const rosso = tasto.classList.contains('btn-elimina');
      tasto.click(); await new Promise(r => setTimeout(r, 300));
      return { c, rosso, prima: n, dopo: libroDi(T()).pagine.length, via: !libroDi(T()).pagine.some(x => x.id === pid) };
    }, pid);
    ok('3. «Togli la pagina» chiede conferma (in rosso) e la toglie', toglie.c && toglie.rosso && toglie.dopo === toglie.prima - 1 && toglie.via, JSON.stringify(toglie));
    const aggiunge = await p.evaluate(async () => {
      const n = libroDi(T()).pagine.length;
      await libroAggiungiPagina(); await new Promise(r => setTimeout(r, 300));
      const l = libroDi(T()), nuova = l.pagine.find(x => x.id === libroPag);
      return { prima: n, dopo: l.pagine.length, aperta: document.getElementById('mLibroPagina').classList.contains('active'), giorno: nuova && nuova.giorni[0], posto: l.pagine.indexOf(nuova) };
    });
    ok('3. «Aggiungi una pagina» aggiunge il giorno che non ha ancora una pagina, al suo posto, e la apre', aggiunge.dopo === aggiunge.prima + 1 && aggiunge.aperta && !!aggiunge.giorno && aggiunge.posto > 0, JSON.stringify(aggiunge));
    /* la copertina */
    await p.evaluate(async () => {
      closeSheet('mLibroPagina'); const l = libroDi(T());
      await apriLibroPagina(l.pagine[0].id);
      libroStile('mappa'); await new Promise(r => setTimeout(r, 500));
    });
    await p.fill(await casella('titolo'), 'Il nostro Giappone');
    await p.fill(await casella('frase'), 'primavera 2026');
    await p.waitForTimeout(900);
    const cop = await p.evaluate(() => { const l = libroDi(T()); return { stile: l.pagine[0].stile, ante: document.getElementById('lbpAnte').textContent, titolo: libroTitolo(T(), l) }; });
    ok('3. la copertina: la Mappa d\'oro, il titolo e la frase scritti', cop.stile === 'mappa' && cop.titolo === 'Il nostro Giappone' && /Il nostro Giappone/.test(cop.ante) && /primavera 2026/.test(cop.ante), JSON.stringify(cop).slice(0, 120));
    const capo = await p.evaluate(async () => {
      closeSheet('mLibroPagina');
      libroDaCapo(); await new Promise(r => setTimeout(r, 200));
      document.getElementById('cfOk').click(); await new Promise(r => setTimeout(r, 400));
      const l = libroDi(T());
      return { auto: l.auto, frase: l.pagine.some(x => x.frase === 'Che giornata, ragazzi!'), titolo: l.titolo };
    });
    ok('3. «Rifai il libro da capo» lo rimpagina (e torna automatico)', capo.auto === true && !capo.frase, JSON.stringify(capo));
    await p.close();
  });

  /* ── 4. sfogliare ─────────────────────────────────────────────────── */
  if (fare(4)) await prova('4', async () => {
    const p = await apri(browser);
    await semina(p, [{ giorno: 0 }, { giorno: 1 }, { giorno: 3 }]);
    await apriLibroE(p);
    await p.click('#lbBody .lb-azioni .btn-primario');
    await p.waitForTimeout(500);
    const a = await p.evaluate(() => ({ aperto: document.getElementById('mLibroSfoglia').classList.contains('active'), n: document.getElementById('lbsN').textContent, pagine: document.querySelectorAll('#lbsPalco .lbs-lato').length, prima: document.getElementById('lbsPrima').disabled, nome: (document.querySelector('#lbsPalco svg[role=img]') || {}).getAttribute && document.querySelector('#lbsPalco svg[role=img]').getAttribute('aria-label') }));
    ok('4. «Sfoglia il libro» apre la copertina, una pagina per volta sul telefono, col nome per VoiceOver', a.aperto && a.n === 'Copertina' && a.pagine === 1 && a.prima && /Copertina/.test(a.nome || ''), JSON.stringify(a));
    await p.click('#lbsDopo');
    await p.waitForTimeout(250);
    const gira = await p.evaluate(() => !!document.querySelector('#lbsPalco .lbs-gira'));
    await p.waitForTimeout(1000);
    const n1 = await p.evaluate(() => document.getElementById('lbsN').textContent);
    ok('4. «Pagina dopo» gira la pagina (si vede la pagina che gira) e arriva alla pagina 1', gira && /^Pagina 1 di \d+$/.test(n1), `${gira} · ${n1}`);
    /* col dito: da destra a sinistra avanti, al contrario indietro */
    const box = await p.locator('#lbsPalco').boundingBox();
    const dito = async (da, a) => { await p.mouse.move(box.x + da, box.y + box.height / 2); await p.mouse.down(); await p.mouse.move(box.x + a, box.y + box.height / 2 + 4, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(1150); };
    await dito(box.width * 0.8, box.width * 0.2);
    const n2 = await p.evaluate(() => document.getElementById('lbsN').textContent);
    await dito(box.width * 0.2, box.width * 0.8);
    const n3 = await p.evaluate(() => document.getElementById('lbsN').textContent);
    ok('4. col dito si gira avanti e indietro', /^Pagina 2/.test(n2) && /^Pagina 1/.test(n3), `${n2} · ${n3}`);
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1150);
    const n4 = await p.evaluate(() => document.getElementById('lbsN').textContent);
    await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(1150);
    const n5 = await p.evaluate(() => document.getElementById('lbsN').textContent);
    ok('4. e con le frecce della tastiera', /^Pagina 2/.test(n4) && /^Pagina 1/.test(n5), `${n4} · ${n5}`);
    /* Le prove che misurano le foto (prova-nitide) aspettano che
       libroMeglioInCorso si vuoti: ci deve stare anche il giro la cui
       miniatura sta ancora arrivando. Prima in quel momento l'insieme era
       vuoto, e su GitHub una volta si è misurata la miniatura da 480 px. */
    const attesa = await p.evaluate(async () => {
      const vuota = async () => { for (let n = 0; n < 50 && libroMeglioInCorso.size; n++) await Promise.allSettled([...libroMeglioInCorso]); return libroMeglioInCorso.size; };
      const i = libroVista.pagine.findIndex(x => (x.foto || []).length);
      libroVista.i = libroVista.viste.findIndex(v => v.includes(i)); libroVistaDisegna();
      await new Promise(r => setTimeout(r, 400));
      const prima = await vuota();
      const copia = document.getElementById('lbsPalco').cloneNode(true);
      copia.querySelectorAll('[data-pronta]').forEach(x => x.removeAttribute('data-pronta'));
      const vera = window.libroMiniUrl;
      let sblocca; const ferma = new Promise(r => { sblocca = r; });
      window.libroMiniUrl = async f => { await ferma; return vera(f); };
      const giro = libroRiempi(copia, libroVista.ctx, true);
      await Promise.resolve();
      const durante = libroMeglioInCorso.size;
      sblocca(); window.libroMiniUrl = vera;
      await giro;
      return { pagina: i, foto: copia.querySelectorAll('image[data-ref]').length, prima, durante, dopo: await vuota() };
    });
    ok('4. chi aspetta le foto del libro le aspetta tutte, anche quella la cui miniatura sta ancora arrivando', attesa.foto >= 1 && attesa.prima === 0 && attesa.durante >= 1 && attesa.dopo === 0, JSON.stringify(attesa));
    await p.close();
    /* «Riduci movimento»: niente pagina che gira, si cambia e basta */
    const q = await apri(browser, { opzioni: { reducedMotion: 'reduce' } });
    await semina(q, [{ giorno: 0 }]);
    await apriLibroE(q);
    await q.evaluate(() => libroSfoglia(0)); await q.waitForTimeout(400);
    await q.click('#lbsDopo'); await q.waitForTimeout(60);
    const fermo = await q.evaluate(() => ({ gira: !!document.querySelector('#lbsPalco .lbs-gira'), n: document.getElementById('lbsN').textContent }));
    ok('4. con «Riduci movimento» la pagina cambia subito, senza girare', !fermo.gira && /^Pagina 1/.test(fermo.n), JSON.stringify(fermo));
    await q.close();
    /* largo: il libro aperto, due pagine affiancate, la copertina da sola */
    const w = await apri(browser, { larghezza: 1024, altezza: 768 });
    await semina(w, [{ giorno: 0 }, { giorno: 1 }]);
    await apriLibroE(w);
    await w.evaluate(() => libroSfoglia(0)); await w.waitForTimeout(500);
    const l0 = await w.evaluate(() => ({ lati: [...document.querySelectorAll('#lbsPalco .lbs-lato')].map(x => x.classList.contains('vuoto') ? 'vuoto' : 'pagina'), foglio: Math.round(document.querySelector('#mLibroSfoglia .sheet').getBoundingClientRect().width) }));
    await w.click('#lbsDopo'); await w.waitForTimeout(1200);
    const l1 = await w.evaluate(() => ({ lati: [...document.querySelectorAll('#lbsPalco .lbs-lato')].map(x => x.classList.contains('vuoto') ? 'vuoto' : 'pagina'), n: document.getElementById('lbsN').textContent }));
    ok('4. sugli schermi larghi il libro è aperto: la copertina da sola, poi due pagine affiancate', JSON.stringify(l0.lati) === '["vuoto","pagina"]' && JSON.stringify(l1.lati) === '["pagina","pagina"]' && /^Pagina 1–2 di/.test(l1.n) && l0.foglio > 600,
      JSON.stringify([l0, l1]));
    await w.close();
  });

  /* ── 5. le foto dei compagni, e quelle di Wikimedia ─────────────────── */
  if (fare(5)) await prova('5', async () => {
    const p = await apri(browser);
    await p.evaluate(() => { const t = T(); t.cid = 'c1'; myUid = 'uid-zelda'; t.days[2].activities = [Object.assign({}, t.days[1].activities[0], { id: 31, name: 'Kinkakuji', photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Kinkaku-ji.jpg/400px-Kinkaku-ji.jpg' })]; save(); });
    await semina(p, [{ giorno: 0, chi: 'uid-zelda', cloudId: 'f1' }, { giorno: 0, chi: 'uid-yuri', cloudId: 'f2' }, { giorno: 1, chi: 'uid-yuri', cloudId: 'f3' }, { giorno: 1, chi: 'uid-ximena', cloudId: 'f4' }]);
    await p.evaluate(() => { nomeDiChiHaCaricato = rec => ({ 'uid-yuri': 'Yuri', 'uid-ximena': 'Ximena', 'uid-zelda': 'tu' })[rec.chi] || 'qualcuno'; });
    const l = await apriLibroE(p);
    const s = await p.evaluate(async () => { const t = T(), l = libroDi(t), ctx = await libroContesto(t, l); return { usate: libroFotoUsate(l, ctx).map(k => (ctx.schede.get(k) || {}).chi), autori: ctx.autori, crediti: l.pagine.some(x => x.tipo === 'crediti') }; });
    ok('5. nei viaggi condivisi il libro usa anche le foto dei compagni', s.usate.includes('uid-yuri') && s.usate.includes('uid-ximena'), JSON.stringify(s.usate));
    ok('5. e i loro nomi vanno nella pagina dei crediti', s.crediti && s.autori.includes('Yuri') && s.autori.includes('Ximena'), s.autori.join(', '));
    const i = l.pagine.findIndex(x => x.tipo === 'crediti');
    const cr = await disegno(p, i);
    ok('5. la pagina dei crediti dice «Foto dei compagni di viaggio: Yuri, Ximena» e le sagome di Natural Earth', cr.testi.some(x => /FOTO DEI COMPAGNI/.test(x)) && cr.testi.some(x => /Yuri/.test(x) && /Ximena/.test(x)) && cr.testi.some(x => /Natural Earth/.test(x)), cr.testi.join(' | ').slice(0, 200));
    /* fuori persona per persona: il foglio delle foto */
    await p.evaluate(() => apriLibroFoto()); await p.waitForTimeout(400);
    const righe = await p.evaluate(() => [...document.querySelectorAll('#lbfBody .lbf-chi')].map(x => x.textContent.replace(/\s+/g, ' ').trim()));
    await p.click('#lbfBody .lbf-chi:has-text("Yuri") input');
    await p.waitForTimeout(500);
    const senza = await p.evaluate(async () => { const t = T(), l = libroDi(t), ctx = await libroContesto(t, l); return { usate: libroFotoUsate(l, ctx).map(k => (ctx.schede.get(k) || {}).chi), autori: ctx.autori }; });
    ok('5. «Le foto di Yuri» si tolgono con una spunta: niente più foto sue, né il suo nome nei crediti', righe.some(x => /Le foto di Yuri · 2 foto/.test(x)) && !senza.usate.includes('uid-yuri') && !senza.autori.includes('Yuri'), JSON.stringify(senza));
    /* fuori una foto sola */
    const k = await p.evaluate(() => { const b = [...document.querySelectorAll('#lbfBody .lbf-foto')].find(x => /Ximena/.test(x.getAttribute('aria-label'))); b.click(); return b.getAttribute('aria-label'); });
    await p.waitForTimeout(500);
    const unaFuori = await p.evaluate(async () => { const t = T(), l = libroDi(t), ctx = await libroContesto(t, l); return libroFotoUsate(l, ctx).map(k => (ctx.schede.get(k) || {}).chi); });
    ok('5. e una foto sola si tiene fuori toccandola', !unaFuori.includes('uid-ximena'), k);
    /* rimettere dentro una foto di chi era fuori tutto: torna solo quella */
    const torna = await p.evaluate(async () => {
      [...document.querySelectorAll('#lbfBody .lbf-foto')].find(x => /Yuri/.test(x.getAttribute('aria-label'))).click();
      await new Promise(r => setTimeout(r, 600));
      const t = T(), l = libroDi(t), ctx = await libroContesto(t, l);
      const riga = [...document.querySelectorAll('#lbfBody .lbf-chi')].find(x => /Yuri/.test(x.textContent));
      return { yuri: ctx.lista.filter(f => f.chi === 'uid-yuri').map(f => ctx.fuori(libroChiave(f))).sort(), spunta: !!(riga && riga.querySelector('input').checked), autori: ctx.autori };
    });
    ok('5. rimettendo dentro una foto di chi era fuori tutto, torna solo quella (e il suo nome nei crediti)', JSON.stringify(torna.yuri) === '[false,true]' && torna.spunta && torna.autori.includes('Yuri'), JSON.stringify(torna));
    /* Wikimedia solo se si vuole */
    const prima = await p.evaluate(() => libroFotoUsate(libroDi(T()), null).filter(k => k.startsWith('w:')).length);
    await p.click('#lbfBody .lbf-chi:has-text("Wikimedia") input');
    await p.waitForTimeout(600);
    const wk = await p.evaluate(async () => { const l = libroDi(T()); await libroCreditiWiki(T(), l); const ctx = await libroContesto(T(), l); return { w: libroFotoUsate(l, ctx).filter(k => k.startsWith('w:')), crediti: ctx.crediti, pag: l.pagine.findIndex(x => x.tipo === 'crediti') }; });
    const cr2 = await disegno(p, wk.pag);
    ok('5. le foto dei posti da Wikimedia arrivano solo se si accendono, nei giorni senza foto', prima === 0 && wk.w.length >= 1, `${prima} → ${wk.w.length}`);
    ok('5. e chi le ha fatte va nei crediti, con la licenza', cr2.testi.some(x => /Zeta Fotografa, CC BY-SA 4\.0/.test(x)) && p.__wiki.some(x => /Kinkaku/.test(x)), cr2.testi.join(' | ').slice(0, 240));
    await p.close();
  });

  /* ── 6. dalle foto del rullino ─────────────────────────────────────── */
  if (fare(6)) await prova('6', async () => {
    const p = await apri(browser, { viaggi: [] });
    const base = await jpegDalBrowser(p, { w: 1600, h: 1200 });
    const files = [
      { name: 'IMG_1.jpg', mimeType: 'image/jpeg', buffer: conExif(base, { quando: '2025:06:01 10:15:00', lat: 41.9010, lng: 12.4834 }) },
      { name: 'IMG_2.jpg', mimeType: 'image/jpeg', buffer: conExif(base, { quando: '2025:06:01 11:40:00', lat: 41.9011, lng: 12.4832 }) },
      { name: 'IMG_3.jpg', mimeType: 'image/jpeg', buffer: conExif(base, { quando: '2025:06:01 17:05:00', lat: 41.8901, lng: 12.4921 }) },
      { name: 'IMG_4.jpg', mimeType: 'image/jpeg', buffer: conExif(base, { quando: '2025:06:03 09:30:00', lat: 43.7732, lng: 11.2561 }) },
      { name: 'IMG_5.jpg', mimeType: 'image/jpeg', buffer: conExif(base, { quando: '2025:06:03 12:00:00' }) }
    ];
    /* dalla Home senza viaggi */
    const tasto = await p.evaluate(() => { const b = [...document.querySelectorAll('#plan button')].find(x => /Crea un fotolibro dalle tue foto/.test(x.textContent)); if (b) b.click(); return !!b; });
    await p.waitForTimeout(400);
    const foglio = await p.evaluate(() => document.getElementById('mLibroRullino').classList.contains('active'));
    ok('6. in Home, senza viaggi, «Crea un fotolibro dalle tue foto» apre il foglio del rullino', tasto && foglio);
    await p.setInputFiles('#lbrFile', files);
    await p.waitForFunction(() => !document.getElementById('mLibroRullino').classList.contains('active') && !!document.querySelector('#lbBody .lb-mini'), null, { timeout: 60000 });
    const v = await p.evaluate(async () => {
      const t = app.trips[app.trips.length - 1];
      const ff = await phAll(t.id);
      return { stato: t.status, start: t.start, end: t.end, giorni: t.days.map(d => d.date), citta: t.days.map(d => d.city || ''), dest: t.destination, nome: t.name,
        tappe: t.days.map(d => d.activities.map(a => a.name + '@' + a.time)), perGiorno: t.days.map(d => ff.filter(f => f.date === d.date).length),
        orig: ff.every(f => f.originale && f.soloQui && /^data:image\/jpeg/.test(f.data || '') && !!f.mini), libro: !!libroDi(t), conto: app.trips.filter(x => x.status !== 'closed').length };
    });
    ok('6. nasce il viaggio, già concluso (non occupa un posto del piano gratuito), dai giorni delle foto', v.stato === 'closed' && v.start === '2025-06-01' && v.end === '2025-06-03' && v.giorni.length === 3 && v.conto === 0, JSON.stringify([v.stato, v.start, v.end, v.giorni.length]));
    ok('6. le foto vanno nel giorno dello scatto (3, 0, 2)', JSON.stringify(v.perGiorno) === '[3,0,2]', JSON.stringify(v.perGiorno));
    ok('6. le tappe dove le foto hanno la posizione: le foto vicine sono un posto solo, col nome dalla mappa e l\'ora', JSON.stringify(v.tappe) === JSON.stringify([['Fontana di Trevi@10:15', 'Colosseo@17:05'], [], ['Duomo di Firenze@09:30']]), JSON.stringify(v.tappe));
    ok('6. e la città del giorno e la destinazione vengono dalla mappa', v.citta[0] === 'Roma' && v.citta[2] === 'Firenze' && /Roma/.test(v.dest) && /Roma 2025/.test(v.nome), JSON.stringify([v.citta, v.dest, v.nome]));
    ok('6. le foto restano intere sul telefono (originali, solo qui, con la miniatura)', v.orig);
    ok('6. e il libro è già impaginato, aperto', v.libro);
    ok('6. la posizione va a Nominatim solo per i nomi dei posti, nella lingua dell\'app', p.__nominatim.length === 3 && p.__nominatim.every(x => x.lingua === 'it'), p.__nominatim.length + ' domande');
    await p.close();
    /* senza posizione: i giorni dalle date, il luogo scritto a mano */
    const q = await apri(browser, { viaggi: [] });
    const b2 = await jpegDalBrowser(q, { w: 800, h: 1200 });
    await q.evaluate(() => apriLibroRullino()); await q.waitForTimeout(300);
    await q.fill('#lbrNome', 'Weekend a Lisbona'); await q.fill('#lbrDove', 'Lisbona');
    await q.setInputFiles('#lbrFile', [{ name: 'a.jpg', mimeType: 'image/jpeg', buffer: conExif(b2, { quando: '2024:10:12 15:00:00' }) }, { name: 'b.jpg', mimeType: 'image/jpeg', buffer: conExif(b2, { quando: '2024:10:13 10:00:00' }) }]);
    await q.waitForFunction(() => !document.getElementById('mLibroRullino').classList.contains('active') && !!document.querySelector('#lbBody .lb-mini'), null, { timeout: 60000 });
    const w = await q.evaluate(() => { const t = app.trips[app.trips.length - 1], l = libroDi(t); return { nome: t.name, dest: t.destination, giorni: t.days.length, tappe: t.days.reduce((n, d) => n + d.activities.length, 0), sotto: libroSottoDi(t), titoloPag: libroCittaDi(t, t.days[0]) }; });
    ok('6. senza posizione: i giorni dalle date, il nome e il luogo scritti a mano, nessuna tappa inventata', w.nome === 'Weekend a Lisbona' && w.dest === 'Lisbona' && w.giorni === 2 && w.tappe === 0 && w.sotto === 'Lisbona', JSON.stringify(w));
    ok('6. e nessuna domanda a Nominatim', q.__nominatim.length === 0);
    /* le originali aggiunte a un viaggio che c'e' */
    const tutte = await q.evaluate(async () => { const t = app.trips[app.trips.length - 1]; libroAperto = { id: t.id }; libroDalRullinoQui(); return t.id; });
    await q.setInputFiles('#lbrFile', [{ name: 'c.jpg', mimeType: 'image/jpeg', buffer: conExif(b2, { quando: '2024:10:13 18:00:00' }) }, { name: 'd.jpg', mimeType: 'image/jpeg', buffer: conExif(b2, { quando: '2024:10:20 18:00:00' }) }]);
    await q.waitForFunction(() => !document.getElementById('mLibroRullino').classList.contains('active'), null, { timeout: 60000 });
    const agg = await q.evaluate(async id => { const t = app.trips.find(x => x.id === id), ff = await phAll(t.id); return t.days.map(d => ff.filter(f => f.date === d.date).length); }, tutte);
    ok('6. le originali aggiunte a un viaggio vanno nel loro giorno (o nel più vicino)', JSON.stringify(agg) === '[1,3]', JSON.stringify(agg));
    /* lo spazio che il telefono da' all'app finisce (le originali pesano):
       ci si ferma e lo si dice, invece di chiamarle foto che non si leggono */
    await q.evaluate(id => {
      window.__detto = []; const prima = toast; window.toast = (m, ...r) => { window.__detto.push(String(m)); return prima(m, ...r); };
      const vera = preparaFoto; let n = 0;
      window.preparaFoto = async (...a) => { if (++n >= 2) throw new DOMException('spazio finito', 'QuotaExceededError'); return vera(...a); };
      libroDalRullinoQui();
    }, tutte);
    const tre = ['e', 'f', 'g'].map((x, i) => ({ name: x + '.jpg', mimeType: 'image/jpeg', buffer: conExif(b2, { quando: '2024:10:12 1' + i + ':00:00' }) }));
    await q.setInputFiles('#lbrFile', tre);
    await q.waitForFunction(() => !document.getElementById('mLibroRullino').classList.contains('active'), null, { timeout: 60000 });
    await q.waitForTimeout(3400);
    const detto = await q.evaluate(() => window.__detto);
    ok('6. se lo spazio del telefono per le foto finisce, ci si ferma e lo si dice (non «non si è potuta leggere»)',
      detto.some(m => /^1 foto nel libro/.test(m)) && detto.some(m => /Lo spazio del telefono per le foto è finito: le altre non sono entrate\. Libera un po' di spazio, o scegli meno foto\./.test(m)) && !detto.some(m => /leggere/.test(m)), detto.join(' | '));
    const niente = await q.evaluate(async () => { libroDalRullinoQui(); return true; });
    await q.setInputFiles('#lbrFile', tre.slice(0, 1));
    await q.waitForFunction(() => /spazio/.test(document.getElementById('lbrStato').textContent), null, { timeout: 60000 }).catch(() => {});
    const st = await q.evaluate(() => ({ testo: document.getElementById('lbrStato').textContent, aperto: document.getElementById('mLibroRullino').classList.contains('active') }));
    ok('6. e se non ne entra nessuna il foglio resta aperto e dice di liberare spazio', niente && st.aperto && /Lo spazio del telefono per le foto è finito: libera un po' di spazio, o scegli meno foto\./.test(st.testo), JSON.stringify(st));
    await q.close();
  });

  /* ── 7. condividere coi compagni ──────────────────────────────────── */
  if (fare(7)) await prova('7', async () => {
    const p = await apri(browser);
    /* un cloud finto, quanto basta: la tabella libri e il magazzino delle foto */
    await p.evaluate(() => {
      window.__cloud = { libri: [{ trip_id: 'c1', autore: 'uid-yuri', condiviso: true, dati: { titolo: 'Il Giappone di Yuri', formato: 'quadrato', pagine: [{ id: 'y0', tipo: 'copertina', foto: [], mappa: true }, { id: 'y1', tipo: 'numeri' }] } }], upsert: [], cancellati: [], caricate: [], foto: [] };
      const C = window.__cloud;
      const tabella = nome => {
        const q = { _f: {}, select() { return q; }, eq(k, v) { q._f[k] = v; return q; },
          then(ok) { return Promise.resolve(nome === 'libri' ? { data: C.libri, error: C.assente ? { code: 'PGRST205', message: 'Could not find the table' } : null } : { data: [], error: null }).then(ok); },
          upsert(r) { C.upsert.push(JSON.parse(JSON.stringify(r))); const i = C.libri.findIndex(x => x.trip_id === r.trip_id && x.autore === r.autore); if (i >= 0) C.libri[i] = r; else C.libri.push(r); return Promise.resolve({ error: C.assente ? { code: 'PGRST205', message: 'Could not find the table' } : null }); },
          insert(r) { C.foto.push(r); return Promise.resolve({ error: null }); },
          delete() { const d = { _f: {}, eq(k, v) { d._f[k] = v; return d; }, select() { const via = C.libri.filter(x => x.trip_id === d._f.trip_id && x.autore === d._f.autore); C.cancellati.push(d._f); C.libri = C.libri.filter(x => !via.includes(x)); return Promise.resolve({ data: via, error: null }); } }; return d; } };
        return q;
      };
      sb = { from: tabella, storage: { from: () => ({ upload: (percorso) => { C.caricate.push(percorso); return Promise.resolve({ error: null }); }, remove: () => Promise.resolve({}) }) } };
      session = { user: { id: 'uid-zelda', email: 'q@x.it' } }; myUid = 'uid-zelda'; libriAssente = false;
      const t = T(); t.cid = 'c1'; t._owner = true; save();
    });
    /* una foto dal rullino (solo qui) e una del diario gia' nel cloud */
    await semina(p, [{ giorno: 0, chi: 'uid-zelda', cloudId: 'k1' }]);
    await p.evaluate(async () => {
      const db = await idbP(), c = document.createElement('canvas'); c.width = 3000; c.height = 2000; c.getContext('2d').fillRect(0, 0, 3000, 2000);
      const rec = { id: 'orig1', tripId: T().id, date: T().days[1].date, data: c.toDataURL('image/jpeg', 0.9), ts: Date.now(), chi: 'uid-zelda', originale: true, soloQui: true };
      await new Promise(ok => { const q = db.transaction('ph', 'readwrite').objectStore('ph').put(rec); q.onsuccess = ok; });
    });
    await apriLibroE(p);
    await p.evaluate(() => libriSync()); await p.waitForTimeout(300);
    const s1 = await p.evaluate(() => ({ righe: window.__cloud.upsert.length, condiviso: window.__cloud.upsert.map(x => x.condiviso), altri: [...document.querySelectorAll('#lbBody .lb-altro')].map(x => x.textContent.replace(/\s+/g, ' ').trim()), tasto: !!document.querySelector('#lbBody .lb-cond .btn') }));
    ok('7. con l\'account il libro va nel cloud, non condiviso', s1.righe >= 1 && s1.condiviso.every(x => x === false), JSON.stringify(s1.condiviso));
    ok('7. e in fondo alla sezione ci sono «I libri dei compagni» che li hanno condivisi', s1.altri.some(x => /Il Giappone di Yuri/.test(x)), s1.altri.join(' | '));
    /* «Condividi coi compagni» */
    await p.click('#lbBody .lb-cond .btn');
    await p.waitForTimeout(250);
    const conf = await p.evaluate(() => document.getElementById('cfMsg').textContent);
    await p.click('#cfOk');
    await p.waitForFunction(() => libroDi(T()).condiviso === true && window.__cloud.upsert.some(x => x.condiviso), null, { timeout: 15000 });
    /* E che l'app abbia finito: dopo l'upsert la sezione si ridisegna, ma
       prima rilegge le foto (libroContesto, un giro di IndexedDB), e su una
       macchina lenta la nota si leggeva quando ancora non c'era (1° dicembre
       2026, su main). Si aspetta la fine, non la si regala: se la nota non
       arriva, il controllo qui sotto lo dice. */
    await p.waitForFunction(() => !libroCondivisione && /vedono questo libro/.test((document.querySelector('#lbBody .lb-cond .lb-nota') || {}).textContent || ''), null, { timeout: 15000 }).catch(() => {});
    const s2 = await p.evaluate(async () => {
      const u = window.__cloud.upsert.filter(x => x.condiviso).pop(), chiavi = u.dati.pagine.flatMap(x => x.foto || []);
      const rec = await fotoUna('orig1');
      return { chiavi, caricate: window.__cloud.caricate, soloQui: rec.soloQui, cloudId: rec.cloudId, nota: (document.querySelector('#lbBody .lb-cond .lb-nota') || {}).textContent };
    });
    ok('7. condividere chiede conferma e dice che le foto solo sul telefono vanno nel cloud, alla qualità Alta', /qualità Alta/.test(conf), conf.slice(0, 90));
    ok('7. l\'originale solo-qui del libro parte (non più solo qui) e il libro va condiviso con le chiavi del cloud', s2.soloQui === false && !!s2.cloudId && s2.caricate.length >= 2 && s2.chiavi.length >= 1 && s2.chiavi.every(k => /^c:/.test(k)) && /vedono questo libro/.test(s2.nota || ''),
      JSON.stringify({ soloQui: s2.soloQui, cloudId: !!s2.cloudId, nota: s2.nota || null, caricate: s2.caricate.length, chiavi: s2.chiavi }).slice(0, 300));
    /* sfogliare quello di un compagno; l'admin lo toglie */
    await p.click('#lbBody .lb-altro');
    await p.waitForTimeout(600);
    const altrui = await p.evaluate(() => ({ titolo: document.getElementById('lbsTitolo').textContent, di: document.getElementById('lbsPiede').textContent, cambia: !!document.querySelector('#lbsPiede .lbs-cambia') }));
    ok('7. il libro di un compagno si sfoglia, e non si cambia', altrui.titolo === 'Il Giappone di Yuri' && /Il libro di/.test(altrui.di) && !altrui.cambia, JSON.stringify(altrui));
    await p.click('#lbsPiede .btn-elimina');
    await p.waitForTimeout(200);
    await p.click('#cfOk');
    await p.waitForTimeout(500);
    const tolto = await p.evaluate(() => ({ canc: window.__cloud.cancellati, altri: document.querySelectorAll('#lbBody .lb-altro').length }));
    ok('7. l\'admin del viaggio toglie un libro condiviso (dal cloud, e dalla sezione)', tolto.canc.some(x => x.autore === 'uid-yuri' && x.trip_id === 'c1') && tolto.altri === 0, JSON.stringify(tolto));
    /* tolto dall'admin: il proprio libro torna non condiviso, e lo si dice */
    const mio = await p.evaluate(async () => {
      window.__cloud.libri = window.__cloud.libri.filter(x => x.autore !== 'uid-zelda');
      await libriSync(); await new Promise(r => setTimeout(r, 200));
      return { condiviso: libroDi(T()).condiviso, avviso: (document.querySelector('#lbBody .lb-avviso') || {}).textContent || '' };
    });
    ok('7. se un admin toglie il tuo libro dai condivisi, resta tuo e non torna condiviso; la sezione lo dice', mio.condiviso === false && /ha tolto il tuo libro/.test(mio.avviso), JSON.stringify(mio).slice(0, 160));
    /* senza la tabella nel cloud */
    const assente = await p.evaluate(async () => {
      window.__cloud.assente = true; libriAssente = false;
      await libriSync();
      let detto = ''; const prima = window.toast; window.toast = m => { detto = String(m); };
      libroCondividi(); window.toast = prima;
      return { assente: libriAssente, detto };
    });
    ok('7. senza la tabella nel cloud il libro resta sul telefono, e «Condividi coi compagni» dice che per ora non si può', assente.assente && /non si può condividere/.test(assente.detto), JSON.stringify(assente));
    await p.close();
  });

  /* ── 8. gli ingressi ───────────────────────────────────────────────── */
  if (fare(8)) await prova('8', async () => {
    const p = await apri(browser);
    const viaMenu = await p.evaluate(async () => {
      apriViaggi(); await new Promise(r => setTimeout(r, 400));
      const b = [...document.querySelectorAll('#vgAzioni .vg-az')].find(x => /Fotolibro/.test(x.textContent));
      const largo = b && b.classList.contains('largo');
      b.click(); await new Promise(r => setTimeout(r, 400));
      return { b: !!b, largo, aperto: document.getElementById('mLibro').classList.contains('active'), cassetto: document.getElementById('mViaggi').classList.contains('active') };
    });
    ok('8. dal menu dei viaggi: «Fotolibro», sotto il nome del viaggio (due tocchi)', viaMenu.b && viaMenu.aperto && !viaMenu.cassetto, JSON.stringify(viaMenu));
    const viaScheda = await p.evaluate(async () => {
      closeSheet('mLibro'); openTripZoom(1); await new Promise(r => setTimeout(r, 400));
      const tasti = [...document.querySelectorAll('#tripZoomBody .tz-azioni button')].map(b => b.textContent.trim());
      const i = tasti.findIndex(x => /Il ricordo/.test(x)), j = tasti.findIndex(x => /Fotolibro/.test(x));
      [...document.querySelectorAll('#tripZoomBody .tz-azioni button')][j].click(); await new Promise(r => setTimeout(r, 400));
      return { accanto: j === i + 1, aperto: document.getElementById('mLibro').classList.contains('active') };
    });
    ok('8. dalla scheda del viaggio, accanto a «Il ricordo»', viaScheda.accanto && viaScheda.aperto, JSON.stringify(viaScheda));
    const viaOggi = await p.evaluate(async () => {
      closeSheet('mLibro'); const t = T(); t.status = 'closed'; save(); renderAll(); go('plan'); await new Promise(r => setTimeout(r, 500));
      const f = document.querySelector('#plan .og-libro .foglietto'), b = document.getElementById('ogBiglietto');
      const sotto = f && b && f.getBoundingClientRect().top >= b.getBoundingClientRect().bottom - 2;
      f && f.click(); await new Promise(r => setTimeout(r, 400));
      return { f: !!f, sotto, testo: f && f.textContent, aperto: document.getElementById('mLibro').classList.contains('active') };
    });
    ok('8. in Oggi a viaggio finito: il foglietto «Fotolibro» sotto il biglietto «Viaggio concluso»', viaOggi.f && viaOggi.sotto && viaOggi.aperto && /Fotolibro/.test(viaOggi.testo), JSON.stringify(viaOggi));
    const viaDettaglio = await p.evaluate(async () => {
      closeSheet('mLibro'); openDetail(1); await new Promise(r => setTimeout(r, 300));
      const b = [...document.querySelectorAll('#detailBody button')].find(x => /Fotolibro/.test(x.textContent));
      b && b.click(); await new Promise(r => setTimeout(r, 400));
      return { b: !!b, aperto: document.getElementById('mLibro').classList.contains('active') };
    });
    ok('8. dal riepilogo di un viaggio concluso (Profilo)', viaDettaglio.b && viaDettaglio.aperto);
    const viaNuovo = await p.evaluate(async () => {
      closeSheet('mLibro'); app.premium = true; openNewTrip(); await new Promise(r => setTimeout(r, 300));
      const b = [...document.querySelectorAll('#mNewTrip .imp-entra')].find(x => /Crea un fotolibro dalle tue foto/.test(x.textContent));
      b && b.click(); await new Promise(r => setTimeout(r, 500));
      return { b: !!b, aperto: document.getElementById('mLibroRullino').classList.contains('active') };
    });
    ok('8. e da «Nuovo viaggio»: «Crea un fotolibro dalle tue foto»', viaNuovo.b && viaNuovo.aperto);
    await p.close();
  });

  /* ── 9. cinque lingue, schermi stretti e larghi, accessibilità ───────── */
  if (fare(9)) await prova('9', async () => {
    const SCHERMATE = [
      ['sezione', 'apriLibro(1)'],
      ['pagina', "apriLibro(1).then(()=>apriLibroPagina(libroDi(T()).pagine.find(x=>x.tipo==='giorno').id))"],
      ['copertina', 'apriLibro(1).then(()=>apriLibroPagina(libroDi(T()).pagine[0].id))'],
      ['foto da scegliere', "apriLibro(1).then(()=>apriLibroPagina(libroDi(T()).pagine.find(x=>x.tipo==='giorno').id)).then(()=>apriLibroScegli(0))"],
      ['le foto del libro', 'apriLibro(1).then(()=>apriLibroFoto())'],
      ['sfoglia', 'apriLibro(1).then(()=>libroSfoglia(2))'],
      ['stampa', 'apriLibro(1).then(()=>apriLibroPdf())'],
      ['rullino', 'apriLibroRullino()']
    ];
    const fuori = [], piccoli = [], axe = [], contrasti = [];
    for (const [w, h] of [[320, 640], [430, 932], [1024, 768]]) {
      for (const lingua of LINGUE) {
        const p = await apri(browser, { lingua, larghezza: w, altezza: h });
        await semina(p, [{ giorno: 0, chi: 'uid-yuri' }, { giorno: 0 }, { giorno: 1 }]);
        for (const [nome, js] of SCHERMATE) {
          await p.evaluate(() => document.querySelectorAll('.modal.active').forEach(m => closeSheet(m.id)));
          await p.waitForTimeout(350);
          await p.evaluate(js => eval(js), js);
          await p.waitForTimeout(700);
          const e = await p.evaluate(() => {
            const m = [...document.querySelectorAll('.modal.active')].pop(), s = m && m.querySelector('.sheet');
            const out = { largo: document.documentElement.scrollWidth > innerWidth + 1 || (s && s.scrollWidth > s.clientWidth + 1), esce: [] };
            if (s) s.querySelectorAll('button,.btn,input,textarea,label').forEach(b => { const q = b.getBoundingClientRect(); if (q.width && (q.right > innerWidth + 1 || q.left < -1)) out.esce.push((b.className || b.tagName).toString().split(' ')[0]); });
            return out;
          });
          if (e.largo || e.esce.length) fuori.push(`${lingua} ${w}px ${nome}${e.esce.length ? ': ' + e.esce.slice(0, 3).join(',') : ''}`);
          /* axe e i tasti da 44 a 390 px circa (430) e larghi; il contrasto in italiano e francese */
          if (w !== 320) {
            const mm = await misura(p, { axe: true, contrasto: lingua === 'it' || lingua === 'fr', tocchi: true });
            mm.axe.forEach(x => axe.push(`${lingua} ${w} ${nome}: ${x}`));
            mm.piccoli.forEach(x => piccoli.push(`${lingua} ${w} ${nome}: ${typeof x === 'string' ? x : JSON.stringify(x)}`));
            (mm.testi || []).forEach(x => contrasti.push(`${lingua} ${w} ${nome}: «${x.testo}» ${x.r}`));
          }
        }
        await p.close();
      }
    }
    ok('9. in cinque lingue, a 320, 430 e 1024 px, niente esce di lato', !fuori.length, fuori.slice(0, 5).join(' | '));
    ok('9. axe senza violazioni gravi o critiche', !axe.length, axe.slice(0, 4).join(' | '));
    ok('9. i tasti si toccano da 44 × 44', !piccoli.length, piccoli.slice(0, 4).join(' | '));
    ok('9. e i testi hanno il contrasto della miglioria 11', !contrasti.length, contrasti.slice(0, 4).join(' | '));
    /* il tema scuro, la sezione e lo sfoglia */
    const s = await apri(browser, { tema: 'scuro', larghezza: 390 });
    await semina(s, [{ giorno: 0 }]);
    const scuro = [];
    for (const js of ['apriLibro(1)', 'apriLibro(1).then(()=>libroSfoglia(1))', 'apriLibro(1).then(()=>apriLibroPdf())']) {
      await s.evaluate(() => document.querySelectorAll('.modal.active').forEach(m => closeSheet(m.id))); await s.waitForTimeout(350);
      await s.evaluate(js => eval(js), js); await s.waitForTimeout(700);
      const mm = await misura(s, { axe: true, contrasto: true, tocchi: true });
      mm.axe.concat((mm.testi || []).map(x => `«${x.testo}» ${x.r}`)).forEach(x => scuro.push(js.slice(0, 30) + ': ' + x));
    }
    ok('9. anche nel tema scuro (le pagine restano carta)', !scuro.length, scuro.slice(0, 4).join(' | '));
    await s.close();
    /* le parole di chi scrive non si traducono: con l'app in inglese, una
       frase uguale a una del dizionario («Il percorso») resta com'e' */
    const e = await apri(browser, { lingua: 'en' });
    await semina(e, [{ giorno: 0 }]);
    const scritto = await e.evaluate(async () => {
      await apriLibro(1); const l = libroDi(T()), pg = l.pagine.find(x => x.tipo === 'giorno');
      pg.frase = 'Il percorso'; pg.nota = 'Il viaggio in numeri'; libroCambiato(T(), l);
      await apriLibroPagina(pg.id); traduciPagina();
      const id = c => 'lbs' + libroScritteOra.findIndex(x => x.chiave === c);
      return { frase: document.getElementById(id('frase')).value, nota: document.getElementById(id('nota')).value, etichetta: document.querySelector(`label[for="${id('frase')}"]`).textContent };
    });
    ok('9. le parole scritte nella pagina restano come sono, anche con l\'app in un\'altra lingua', scritto.frase === 'Il percorso' && scritto.nota === 'Il viaggio in numeri' && scritto.etichetta === 'Handwritten line', JSON.stringify(scritto));
    await e.close();
  });

  console.log('\n' + r.join('\n'));
  const falliti = r.filter(x => x.includes('FALLITO')).length;
  console.log(`\n${r.length - falliti}/${r.length} passati`);
  const veri = errori.filter(e => !/ERR_BLOCKED_BY_CLIENT|Failed to load resource/.test(e));
  if (veri.length) console.log('\nErrori in pagina:\n' + [...new Set(veri)].slice(0, 15).join('\n'));
  await browser.close();
  process.exit(falliti || veri.length ? 1 : 0);
})();
