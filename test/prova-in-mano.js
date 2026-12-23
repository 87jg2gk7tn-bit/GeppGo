/* ELENCO: LA TAPPA IN MANO, ORARI E DURATA A CINQUE MINUTI (23 dicembre 2026).
   Dall'iPhone, nel viaggio in Giappone: per passare dalle 14:45 alle 14:50, o
   per allungare una tappa, l'elenco non bastava e si tornava alla griglia.
   Qui, col dito (test/dito.js: tocchi veri in Chromium, gli eventi di Safari
   in WebKit), come un iPhone da 390 × 844 a densita' 3:
   1. il tocco breve apre la scheda, come sempre;
   2. tenuta premuta 350 ms la tappa si prende in mano: sollevata, bordo
      d'oro, la maniglia in fondo, i quattro tasti; un tocco fuori la posa, e
      nella giornata non apre niente;
   3. si sposta di 5 minuti ogni 12 pixel, senza staccare il dito o
      riprendendola; l'orario si legge sopra il dito, mai coperto; le altre
      non si muovono, la giornata si rifa' una volta sola, al rilascio, e la
      pagina resta ferma a ogni fotogramma per due secondi; un messaggio solo,
      con «Annulla»;
   4. la maniglia cambia la durata, coi passi di sempre, da cinque minuti a
      mezzanotte; e lo stesso due dita;
   5. senza tenere premuto la giornata scorre libera, anche con una tappa in
      mano; e il dito che ferma la pagina non prende niente;
   6. vicino ai bordi la pagina scorre da sola, e il tempo con lei;
   7. la mezzanotte: chi la passa, chi non ci arriva, chi continua da ieri;
   8. le tappe accavallate si affiancano, e l'altra resta dov'e';
   9. le attivita' dentro una tappa: vanno con lei, si spostano da sole, ed
      escono;
   10. i tasti, per VoiceOver, la tastiera e chi non trascina;
   11. col mouse, sullo schermo largo;
   12. cinque lingue, da 320 a 430 px e larga, due temi: niente fuori, niente
      tagliato, niente coperto; axe;
   13. nessun errore in pagina.
   `node test/prova-in-mano.js 3 4` fa solo la 3 e la 4. */
const fs = require('fs');
const path = require('path');
const { apriBrowser, apriWebKit, APP, RADICE } = require('./browser');
const { serverFinti } = require('./rete-finta');
const { apriPagina } = require('./schermate');
const { viaggioProgramma, viaggioAffiancate } = require('./viaggio-programma');
const { dito, tieni, spia, guarda, leggi, ferma, dico } = require('./dito');

const r = [], errori = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (nome, f) => { try { await f(); } catch (e) { ok(nome + ' — si è fermata', false, String((e && e.message) || e).split('\n')[0].slice(0, 240)); } };
const J = JSON.stringify;
const min = s => +s.slice(0, 2) * 60 + +s.slice(3, 5);

/* quello che si vede della tappa in mano */
const STATO = () => {
  const su = document.querySelector('#ttBody .pl-voce.presa .pl-scheda, #ttBody .pl-figlio.presa'), box = document.getElementById('plStrumenti'), voce = su && (su.closest('.pl-figlio') || su.closest('.pl-voce'));
  const ri = e => { if (!e || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') return null; const q = e.getBoundingClientRect(); return { l: q.left, r: q.right, t: q.top, b: q.bottom, w: q.width, h: q.height }; };
  const eti = document.querySelector('.pl-ora-dito'), man = document.getElementById('plManiglia'), mq = box && !box.hidden ? ri(man) : null;
  if (mq) mq.y = mq.t + parseFloat(getComputedStyle(man).paddingTop) + parseFloat(getComputedStyle(man, '::before').height) / 2;
  return { id: voce ? +(voce.dataset.id || voce.dataset.figlio) : null, carta: ri(su), maniglia: mq, tasti: box && !box.hidden ? ri(document.getElementById('plTasti')) : null,
    eti: eti ? { testo: eti.innerText.replace(/\u00a0/g, ' ').trim().split('\n').map(x => x.trim()).filter(Boolean), q: ri(eti) } : null, foglio: (document.querySelector('.modal.active') || {}).id || '' };
};

(async () => {
  const motori = [];
  try { motori.push({ nome: 'WebKit', b: await apriWebKit(), opz: { deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' }, http: true }); } catch (e) {
    ok('WebKit', !process.env.PROVE_TUTTE, 'saltata: WebKit non è installato (npx playwright install webkit)' + (process.env.PROVE_TUTTE ? ' — e qui non si può saltare' : ''));
  }
  motori.push({ nome: 'Chromium', b: await apriBrowser(), opz: { deviceScaleFactor: 3, isMobile: true, hasTouch: true }, http: false });
  const file = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
  const srv = await serverFinti({ html: fs.readFileSync(file, 'utf8') });

  for (const M of motori) {
    const N = s => `${M.nome}, ${s}`, CR = M.nome === 'Chromium';
    const entrata = p => p.waitForFunction(() => { const a = document.querySelector('.page.active'); return a && !a.getAnimations().some(x => x.playState === 'running' || x.pending) && !new DOMMatrix(getComputedStyle(a).transform).f; }, null, { timeout: 15000 });
    const apri = async (giorno = 1, o = {}) => {
      const p = await apriPagina(M.b, Object.assign({ viaggi: [o.viaggio || viaggioProgramma(3)], errori, chiave: 'mano-' + Math.random(), larghezza: 390, altezza: 844, attesa: 400,
        opzioni: Object.assign({}, M.opz, o.opzioni), indirizzo: M.http ? srv.app + '/Index%202.1.html' : APP }, o.pagina));
      await p.evaluate(g => { localStorage.setItem('geppgo2_scorri_visto', '1'); openTimetable(); openDay(g); }, giorno);
      await entrata(p); await p.waitForTimeout(350);
      await spia(p);
      if (!o.mouse) p.d = await dito(p, M.nome);
      return p;
    };
    const SEL = id => `#ttBody .pl-voce[data-id="${id}"] .pl-scheda, #ttBody .pl-figlio[data-figlio="${id}"]`;
    const carta = (p, id) => p.evaluate(s => { const c = document.querySelector(s); if (!c) return null; const q = c.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, l: q.left, r: q.right, t: q.top, b: q.bottom, w: q.width, h: q.height }; }, SEL(id));
    /* la tappa a un'altezza dello schermo, con l'apertura del Programma finita (ttTieni) */
    const porta = async (p, id, dove = 380) => { await p.evaluate(([s, dove]) => { ttLascia(); const c = document.querySelector(s); document.querySelector('.scroll').scrollTop += c.getBoundingClientRect().top - dove; }, [SEL(id), dove]); await p.waitForTimeout(300); return carta(p, id); };
    const stato = p => p.evaluate(STATO);
    const dati = (p, id) => p.evaluate(id => { for (const d of T().days) { const a = d.activities.find(x => x.id === id); if (a) return { ora: a.time, fine: a.timeEnd || '', domani: !!a.nextDay, dentro: a.parentId || null }; } return null; }, id);
    /* tutte le altre tappe della giornata, com'erano */
    const altre = (p, via) => p.evaluate(via => JSON.stringify(T().days.map(d => d.activities.filter(a => !via.includes(a.id)).map(a => [a.id, a.time, a.timeEnd, !!a.nextDay, a.parentId || null]))), via);
    /* se una tappa e' gia' in mano si posa prima: se no la pressione breve su di lei la apre */
    const posa = p => p.evaluate(() => { if (document.querySelector('#ttBody .presa')) plPosa(); });
    /* presa e lasciata subito: resta in mano */
    const prendi = async (p, id, dove) => { await posa(p); const q = await porta(p, id, dove); await tieni(p, q.x, q.t + Math.min(20, q.h / 2)); await p.d.su(); await p.waitForTimeout(120); return carta(p, id); };
    /* tenuta e portata di dy pixel, senza lasciarla */
    const trascina = async (p, id, dy, dove) => { await posa(p); const q = await porta(p, id, dove), y = q.t + Math.min(20, q.h / 2); await tieni(p, q.x, y); await p.d.porta(q.x, y + dy); await p.waitForTimeout(60); return { q, y }; };
    const avvisi = p => p.evaluate(() => [...document.querySelectorAll('.toast')].map(x => x.textContent.replace(/\u00a0/g, ' ')).join(' | '));
    const annulla = async p => { await p.evaluate(() => document.getElementById('ttUndo').click()); await p.waitForTimeout(450); };
    const chiudi = async p => { await p.evaluate(() => document.querySelectorAll('.modal.active').forEach(m => closeSheet(m.id))); await p.waitForTimeout(400); };

    // ══ 1. il tocco breve ═════════════════════════════════════════════════
    if (fare(1)) await prova(N('1'), async () => {
      const p = await apri(), prima = await altre(p, []); let q = await porta(p, 2002);
      await p.d.tocca(q.x, q.y); await p.waitForTimeout(600);
      const s = await stato(p), nome = await p.evaluate(() => document.getElementById('mPosto').textContent.includes('Mercato di Nakamise'));
      ok(N('1. il tocco breve apre la scheda della tappa, e non prende niente in mano'), s.foglio === 'mPosto' && nome && s.id == null && !s.maniglia, J([s.foglio, s.id]));
      await chiudi(p); q = await carta(p, 2002);
      await p.d.giu(q.x, q.y); await p.waitForTimeout(180); await p.d.su(); await p.waitForTimeout(600);
      const l = await stato(p);
      ok(N('1. … anche un tocco lento, di due decimi di secondo'), l.foglio === 'mPosto' && l.id == null, J([l.foglio, l.id]));
      ok(N('1. … e la giornata è quella di prima'), await altre(p, []) === prima);
      await p.close();
    });

    // ══ 2. prenderla in mano ══════════════════════════════════════════════
    if (fare(2)) await prova(N('2'), async () => {
      const p = await apri(), prima = await altre(p, []), q = await porta(p, 2002);
      /* quanto ci mette, con l'orologio vero della pagina */
      await p.evaluate(() => {
        const ora = () => (window.__pwClock ? __pwClock.builtins.performance : performance).now();
        window.__dopo = null; let t0 = 0;
        document.addEventListener('pointerdown', () => { t0 = ora(); }, { capture: true, once: true });
        new MutationObserver((x, o) => { if (document.querySelector('#ttBody .presa')) { window.__dopo = ora() - t0; o.disconnect(); } }).observe(document.getElementById('ttBody'), { subtree: true, attributes: true, attributeFilter: ['class'] });
      });
      const com = await p.evaluate(s => { const c = document.querySelector(s), k = getComputedStyle(c); return { ombra: k.boxShadow, m: new DOMMatrix(k.transform).f }; }, SEL(2002));
      await tieni(p, q.x, q.y);
      const dopo = await p.evaluate(() => window.__dopo), s = await stato(p);
      const vede = await p.evaluate(s => { const c = document.querySelector(s), k = getComputedStyle(c), i = document.createElement('i'); i.style.color = 'var(--scelto)'; document.body.appendChild(i); const oro = getComputedStyle(i).color; i.remove(); return { bordo: k.outlineColor === oro && parseFloat(k.outlineWidth) >= 2 && k.outlineStyle === 'solid', ombra: k.boxShadow, m: new DOMMatrix(k.transform).f }; }, SEL(2002));
      /* il timer e' quello dell'orologio finto delle prove, che resta indietro
         anche di 60 ms rispetto a quello vero: la misura e' larga, il numero e'
         quello del codice (e la prova 1 dice che a 180 ms non si prende) */
      ok(N('2. tenuta premuta circa 350 ms la tappa si prende in mano'), s.id === 2002 && dopo >= 250 && dopo < 900 && await p.evaluate(() => PL_PREMI_MS) === 350, `${Math.round(dopo)} ms`);
      ok(N('2. … si solleva, col bordo d\'oro e l\'ombra'), vede.bordo && vede.m < com.m && vede.ombra !== 'none', J([vede.bordo, com.m, vede.m, vede.ombra]));
      ok(N('2. … e compare la maniglia, sul bordo in fondo'), s.maniglia && Math.abs(s.maniglia.y - s.carta.b) <= 3 && s.maniglia.w >= 44 && s.maniglia.h >= 44, J([s.maniglia, s.carta]));
      await p.d.su(); await p.waitForTimeout(500);
      const l = await stato(p), v = await altre(p, []);
      ok(N('2. lasciata senza muoverla resta in mano, non apre la scheda e non cambia niente'), l.id === 2002 && !l.foglio && v === prima && !(await avvisi(p)), J([l.id, l.foglio]));
      const mani = await p.evaluate(() => { const m = document.getElementById('plManiglia'), q = m.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2;
        return [[0, -21], [0, 21], [-21, 0], [21, 0], [0, 0]].map(([a, b]) => { const e = document.elementFromPoint(x + a, y + b); return !!e && m.contains(e); }); });
      ok(N('2. … la maniglia si tocca su 44 px'), mani.every(Boolean), J(mani));
      const t = await p.evaluate(() => [...document.querySelectorAll('#plTasti button')].filter(b => b.getBoundingClientRect().width > 2 && getComputedStyle(b).visibility !== 'hidden').map(b => { const q = b.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; return { t: b.textContent.replace(/\s+/g, ' ').trim(), w: q.width, alto: [-21.5, 21.5].every(d => { const e = document.elementFromPoint(x, y + d); return e && b.contains(e); }), dentro: q.left >= 0 && q.right <= innerWidth }; }));
      ok(N('2. … e ci sono «−5 min», «+5 min», «Più corta», «Più lunga», da 44 px'), t.map(x => x.t).join('|') === '−5 min|+5 min|Più corta|Più lunga' && t.every(x => x.alto && x.w >= 44 && x.dentro), J(t));
      /* un tocco su un'altra tappa la posa, e non apre quella */
      const a = await carta(p, 2003);
      await p.d.tocca(a.x, a.y); await p.waitForTimeout(500);
      const f = await stato(p);
      ok(N('2. un tocco fuori la posa, e non apre la tappa su cui è caduto'), f.id == null && !f.maniglia && !f.tasti && !f.foglio, J([f.id, f.foglio]));
      await p.d.tocca(a.x, a.y); await p.waitForTimeout(500);
      ok(N('2. … quello dopo la apre, come sempre'), (await stato(p)).foglio === 'mPosto'); await chiudi(p);
      /* in mano, un tocco su di lei apre la sua scheda; tenuta ancora no */
      const b = await prendi(p, 2002);
      await p.d.giu(b.x, b.y); await p.waitForTimeout(550); await p.d.su(); await p.waitForTimeout(400);
      const c = await stato(p); await p.d.tocca(b.x, b.y); await p.waitForTimeout(500); const e = await stato(p);
      ok(N('2. già in mano: tenuta ancora resta in mano, un tocco breve apre la sua scheda'), c.id === 2002 && !c.foglio && e.foglio === 'mPosto', J([c.id, c.foglio, e.foglio]));
      await chiudi(p);
      await p.close();
    });

    // ══ 3. spostarla di cinque minuti ═════════════════════════════════════
    if (fare(3)) await prova(N('3'), async () => {
      const p = await apri(), prima = await altre(p, [2002]), q = await porta(p, 2002), y = q.t + 20;
      await p.evaluate(() => { window.__fatti = { disegni: 0, salvati: 0 }; const b = buildTT, s = save; buildTT = function () { __fatti.disegni++; return b.apply(this, arguments); }; save = function () { __fatti.salvati++; return s.apply(this, arguments); }; });
      await tieni(p, q.x, y); await guarda(p);
      /* il passo: 12 px ogni cinque minuti, misurato pixel per pixel. Il primo
         strappo e' lungo: Chrome (non Safari) i primi quindici pixel li tiene per se' */
      await p.d.porta(q.x, y + 30, 3); const letti = [], attesi = [];
      for (const [px, passi] of [[0, 0], [5, 0], [7, 1], [12, 1], [17, 1], [19, 2], [24, 2], [36, 3], [120, 10], [-5, 0], [-7, -1], [-12, -1], [-60, -5]]) {
        await p.d.muovi(q.x, y + px); await p.waitForTimeout(30);
        const m = 630 + passi * 5, o = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
        letti.push(`${px}: ${((await stato(p)).eti || { testo: ['—'] }).testo.join(' / ')}`); attesi.push(`${px}: ${passi ? '10:30 → ' + o : '10:30'}`);
      }
      ok(N('3. ogni 12 pixel sono 5 minuti esatti, avanti e indietro'), J(letti) === J(attesi), letti.filter((x, i) => x !== attesi[i]).slice(0, 4).join(' | ') || letti.slice(-3).join(' | '));
      await p.d.muovi(q.x, y + 12); await p.waitForTimeout(60);
      const s = await stato(p), sopra = await p.evaluate(() => { const e = document.querySelector('.pl-ora-dito'); if (!e) return null; e.style.pointerEvents = 'auto'; const q = e.getBoundingClientRect(); const v = [[.5, .5], [.04, .1], [.96, .1], [.04, .9], [.96, .9]].map(([a, b]) => { const x = document.elementFromPoint(q.left + q.width * a, q.top + q.height * b); return !!x && e.contains(x); }); e.style.pointerEvents = ''; return { v, px: parseFloat(getComputedStyle(e.querySelector('b')).fontSize) }; });
      ok(N('3. l\'orario si legge in un\'etichetta grande, sopra il dito e sopra tutto il resto: «10:30 → 10:35»'), s.eti && s.eti.testo[0] === '10:30 → 10:35' && s.eti.q.b <= y + 12 - 34 && s.eti.q.t >= 0 && s.eti.q.l >= 0 && s.eti.q.r <= 390 && sopra.v.every(Boolean) && sopra.px >= 22, J([s.eti, y + 12, sopra]));
      const intanto = await p.evaluate(() => Object.assign({}, __fatti)), mosso = await leggi(p, 100);
      ok(N('3. mentre si sposta la pagina non scorre, non si salva e la giornata non si rifà'), ferma(mosso) && !intanto.disegni && !intanto.salvati && await altre(p, [2002]) === prima, dico(mosso) + ' · ' + J(intanto));
      await guarda(p); await p.d.su(); const m = await leggi(p, 2000), d = await dati(p, 2002), f = await stato(p), fatti = await p.evaluate(() => __fatti);
      ok(N('3. lasciata: dalle 10:30 alle 10:35, e la durata resta'), d.ora === '10:35' && d.fine === '11:20', J(d));
      ok(N('3. … e la pagina resta ferma a ogni fotogramma per due secondi'), ferma(m), dico(m));
      ok(N('3. … le altre tappe non si sono spostate'), await altre(p, [2002]) === prima);
      ok(N('3. … un messaggio solo, in basso, con «Annulla»'), m.barra === 'Mercato di Nakamise spostata alle 10:35' && !m.toast && !f.foglio, J([m.barra, m.toast]));
      ok(N('3. … salvata una volta sola, e la giornata rifatta al rilascio'), fatti.salvati === 1 && fatti.disegni >= 1 && fatti.disegni <= 3, J(fatti));
      /* ancora in mano: si riprende e si trascina subito */
      ok(N('3. … e resta in mano'), f.id === 2002 && !!f.maniglia, J(f.id));
      const k = await carta(p, 2002), y2 = k.t + 20;
      await p.d.giu(k.x, y2); await p.d.porta(k.x, y2 + 60, 8); await p.waitForTimeout(50); const e = (await stato(p)).eti; await guarda(p); await p.d.su(); const m2 = await leggi(p, 900);
      ok(N('3. ripresa si trascina subito, senza tenere premuto'), e && e.testo[0] === '10:35 → 11:00' && (await dati(p, 2002)).ora === '11:00' && ferma(m2), J([e && e.testo, await dati(p, 2002)]) + ' · ' + dico(m2));
      ok(N('3. … e le schede scorrono al posto nuovo, poi si fermano'), m2.schede >= 1 && m2.fine === 0, `${m2.schede} in moto, alla fine ${m2.fine}`);
      await guarda(p); await annulla(p); const u = await leggi(p, 700), du = await dati(p, 2002);
      ok(N('3. «Annulla» torna a prima dell\'ultimo spostamento, con la pagina ferma'), du.ora === '10:35' && du.fine === '11:20' && ferma(u) && /annullato/.test(u.toast), J([du, u.toast]) + ' · ' + dico(u));
      await p.close();
    });

    // ══ 4. la maniglia della durata ═══════════════════════════════════════
    if (fare(4)) await prova(N('4'), async () => {
      const p = await apri(), prima = await altre(p, [2002]); await prendi(p, 2002);
      const M0 = (await stato(p)).maniglia, x = (M0.l + M0.r) / 2, y = M0.y;
      await p.d.giu(x, y); await p.d.porta(x, y + 30, 3); const letti = [], attesi = [];
      for (const [px, eti] of [[0, 'fino alle 11:15 · 45′'], [12, 'fino alle 11:20 · 50′'], [96, 'fino alle 11:55 · 1 h 25′'], [-12, 'fino alle 11:10 · 40′'], [-96, 'fino alle 10:35 · 5′'], [-300, 'fino alle 10:35 · 5′'], [48, 'fino alle 11:35 · 1 h 05′']]) {
        await p.d.muovi(x, y + px); await p.waitForTimeout(30); letti.push(((await stato(p)).eti || { testo: ['—'] }).testo.join(' / ')); attesi.push(eti);
      }
      ok(N('4. tirando la maniglia la durata cambia di 5 minuti ogni 12 pixel, e non scende sotto i 5'), J(letti) === J(attesi), J(letti));
      const s = await stato(p), sag = await p.evaluate(() => { const q = document.getElementById('plSagoma').getBoundingClientRect(); return { b: q.bottom, h: q.height }; });
      ok(N('4. … la maniglia segue il dito, e il bordo d\'oro con lei'), Math.abs(s.maniglia.y - (y + 48)) <= 3 && Math.abs(sag.b - (y + 48)) <= 3, J([s.maniglia, sag, y + 48]));
      await guarda(p); await p.d.su(); const m = await leggi(p, 2000), d = await dati(p, 2002);
      ok(N('4. lasciata: finisce alle 11:35, l\'inizio resta, le altre pure, e la pagina è ferma per due secondi'), d.ora === '10:30' && d.fine === '11:35' && ferma(m) && await altre(p, [2002]) === prima, J(d) + ' · ' + dico(m));
      ok(N('4. … con un messaggio solo'), m.barra === 'Mercato di Nakamise finisce alle 11:35' && !m.toast, J([m.barra, m.toast]));
      await annulla(p); ok(N('4. … e «Annulla» rimette la fine di prima'), (await dati(p, 2002)).fine === '11:15' && /Durata di prima/.test(await avvisi(p)), await avvisi(p));
      /* due dita sulla tappa in mano */
      const q = await prendi(p, 2002, 400), c = q.t + q.h / 2;
      await p.d.giu([[q.x - 40, c - 12], [q.x + 40, c + 12]]); for (let i = 1; i <= 8; i++) { await p.d.muovi([[q.x - 40, c - 12 - i * 5], [q.x + 40, c + 12 + i * 5]]); await p.waitForTimeout(16); }
      await p.waitForTimeout(60); const e = (await stato(p)).eti; await guarda(p); await p.d.su(); const m2 = await leggi(p, 600), d2 = await dati(p, 2002);
      ok(N('4. allargando due dita la tappa si allunga, a passi di 5 minuti'), e && /^fino alle \d\d:\d\d · /.test(e.testo[0]) && min(d2.fine) > 675 && min(d2.fine) % 5 === 0 && d2.ora === '10:30' && ferma(m2) && /finisce alle/.test(m2.barra), J([e && e.testo, d2, m2.barra]));
      await p.close();
    });

    // ══ 5. lo scorrimento resta libero ════════════════════════════════════
    if (fare(5)) await prova(N('5'), async () => {
      const p = await apri(), prima = await altre(p, []); const scorri = () => p.evaluate(() => Math.round(document.querySelector('.scroll').scrollTop));
      const striscia = async (id, dy, dove) => { const q = await porta(p, id, dove), a = await scorri(); await p.d.giu(q.x, q.y); await p.d.porta(q.x, q.y + dy, 10); await p.waitForTimeout(60); const b = await scorri(); await p.d.su(); await p.waitForTimeout(700); return { da: a, a: b, fine: await scorri(), s: await stato(p) }; };
      let t = await striscia(2003, -200, 500);
      ok(N('5. strisciando su una tappa la pagina scorre col dito, e non si prende niente'), t.a - t.da >= 170 && t.a - t.da <= 215 && t.s.id == null && !t.s.foglio && await altre(p, []) === prima, J([t.da, t.a, t.s.id]));
      t = await striscia(2004, 160, 300);
      ok(N('5. … anche all\'indietro'), t.da - t.a >= 130 && t.s.id == null, J([t.da, t.a]));
      /* piano, e partendo con un'esitazione: un attimo fermo, poi si scorre.
         Con la macchina carica il primo movimento arriva dopo i 350 ms, e
         allora la tappa si prende, giustamente: quel giro non dice niente, e
         si rifa'. Quanto e' stato fermo il dito lo dicono i tempi degli eventi */
      await p.evaluate(() => { let da = 0, x0 = 0, y0 = 0; document.addEventListener('pointerdown', e => { da = e.timeStamp; x0 = e.clientX; y0 = e.clientY; window.__sosta = null; }, true); document.addEventListener('pointermove', e => { if (window.__sosta == null && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) window.__sosta = Math.round(e.timeStamp - da); }, true); });
      let piano = null;
      for (let giro = 0; giro < 5 && !(piano && piano.sosta < 340); giro++) {
        if (piano) { await posa(p); await p.evaluate(() => { const b = document.getElementById('ttUndoBar'); if (b && b.classList.contains('on')) document.getElementById('ttUndo').click(); }); await p.waitForTimeout(450); }
        const q = await porta(p, 2003, 480), a = await scorri();
        await p.d.giu(q.x, q.y); await p.waitForTimeout(150); await p.d.porta(q.x, q.y - 120, 16, 40); await p.waitForTimeout(60); const b = await scorri(); await p.d.su(); await p.waitForTimeout(500);
        piano = { a, b, sosta: await p.evaluate(() => window.__sosta), id: (await stato(p)).id };
      }
      ok(N('5. … anche piano, dopo un\'esitazione'), piano.sosta < 340 && piano.b - piano.a >= 90 && piano.id == null, J(piano));
      /* con una tappa in mano, strisciando altrove */
      await prendi(p, 2002, 300); const z = await carta(p, 2004), a2 = await scorri();
      await p.d.giu(z.x, Math.min(z.y, 640)); await p.d.porta(z.x, Math.min(z.y, 640) - 60, 8); await p.waitForTimeout(60); const b2 = await scorri(); await p.d.su(); await p.waitForTimeout(500);
      ok(N('5. con una tappa in mano, strisciando altrove la pagina scorre, e lei resta in mano'), b2 - a2 >= 40 && (await stato(p)).id === 2002 && await altre(p, []) === prima, J([a2, b2, (await stato(p)).id]));
      /* il dito che ferma la pagina che scorre da sola non prende niente (gli
         eventi a mano, tutti nella pagina: nello stesso istante dello
         scorrimento). Coi fotogrammi radi, `pausa` ms l'uno: su GitHub, in
         WebKit, erano piu' di 120, e l'app non capiva che stava scorrendo */
      if (!p.d.vero) {
        await p.evaluate(() => plPosa()); const k = await porta(p, 2003, 420);
        const fermata = (dito, volte, pausa) => p.evaluate(([x, y, dito, volte, pausa]) => new Promise(fatto => {
          const s = document.querySelector('.scroll'), ora = () => new Event('x').timeStamp, fra = []; let n = 0, prec = 0;
          const senti = e => {
            if (prec) fra.push(Math.round(e.timeStamp - prec)); prec = e.timeStamp;
            if (++n < volte) { s.scrollTop += 2; const da = ora(); while (ora() - da < pausa); return; }
            s.removeEventListener('scroll', senti); const sotto = !!document.elementFromPoint(x, y).closest('#ttBody .pl-scheda');
            __dito.manda('touchStart', [{ x, y, id: 1 }]);
            setTimeout(() => { const presa = !!document.querySelector('#ttBody .presa'); __dito.manda('touchEnd', []); fatto({ presa, sotto, fra }); }, 700);
          };
          /* il dito che la spinge: su e giu', cosi' torna dov'era */
          if (dito) { __dito.manda('touchStart', [{ x, y, id: 1 }]); [12, 24, 36, 24, 12, 0].forEach(d => __dito.manda('touchMove', [{ x, y: y - d, id: 1 }])); __dito.manda('touchEnd', []); }
          s.addEventListener('scroll', senti); s.scrollTop += 2;
        }), [k.x, k.y, dito, volte, pausa]);
        /* col telefono occupato proprio mentre il dito parte: il movimento
           arriva all'app col primo fotogramma libero, dopo l'orologio dei 350
           ms, ma il dito era gia' andato: sta scorrendo (con gli orologi veri:
           quello finto delle prove i fotogrammi li fa lui) */
        const occupato = await p.evaluate(([x, y]) => new Promise(fatto => {
          const veri = (window.__pwClock && window.__pwClock.builtins) || window, finti = {}, ora = () => new Event('x').timeStamp;
          ['setTimeout', 'clearTimeout', 'requestAnimationFrame'].forEach(k => { finti[k] = window[k]; window[k] = veri[k].bind(window); });
          const s = document.querySelector('.scroll'), da = Math.round(s.scrollTop), sotto = !!document.elementFromPoint(x, y).closest('#ttBody .pl-scheda'), t0 = ora();
          setTimeout(() => { while (ora() - t0 < 600); }, 100);
          setTimeout(() => requestAnimationFrame(() => [12, 30, 48, 66].forEach(d => __dito.manda('touchMove', [{ x, y: y - d, id: 1 }]))), 340);
          __dito.manda('touchStart', [{ x, y, id: 1 }]);
          setTimeout(() => { const q = { presa: !!document.querySelector('#ttBody .presa'), sotto, da, a: Math.round(s.scrollTop) }; __dito.manda('touchEnd', []); Object.assign(window, finti); fatto(q); }, 1100);
        }), [k.x, k.y]);
        ok(N('5. col telefono occupato mentre il dito parte, la pagina scorre e la tappa non si prende'), occupato.sotto && !occupato.presa && occupato.a - occupato.da >= 40, J(occupato));
        await p.evaluate(() => plPosa()); await porta(p, 2003, 420);
        const pulisci = async () => { await p.evaluate(() => plPosa()); await p.waitForTimeout(300); await chiudi(p); };
        const f1 = await fermata(true, 8, 0); await pulisci(); const f2 = await fermata(true, 5, 130); await pulisci();
        ok(N('5. il dito che ferma la pagina mentre scorre non prende la tappa che ha sotto'), f1.sotto && !f1.presa, J(f1));
        ok(N('5. … nemmeno su un telefono occupato, coi fotogrammi radi'), f2.sotto && !f2.presa && Math.min(...f2.fra) > 120, J(f2));
        /* ma un aggiustamento dell'app (una foto che arriva) non e' la pagina
           che scorre: la pressione vale. Prima si perdeva, e su GitHub una
           volta su quattro cadeva la prova dei giorni affiancati */
        const f3 = await fermata(false, 1, 0); await pulisci(); const f4 = await fermata(false, 4, 0); await pulisci();
        ok(N('5. … dopo un aggiustamento fatto dall\'app invece la prende, anche dopo più d\'uno di fila'), f3.sotto && f3.presa && f4.sotto && f4.presa, J([f3, f4]));
      }
      await p.close();
    });

    // ══ 6. vicino ai bordi ════════════════════════════════════════════════
    if (fare(6)) await prova(N('6'), async () => {
      const p = await apri(), scorri = () => p.evaluate(() => Math.round(document.querySelector('.scroll').scrollTop));
      const fondo = await p.evaluate(() => sopraLaBarra()), q = await porta(p, 2002, 440), y = q.t + 20, y0 = await scorri();
      await tieni(p, q.x, y); await p.d.porta(q.x, fondo - 14, 10); await p.waitForTimeout(900);
      const s = await stato(p), y1 = await scorri();
      ok(N('6. col dito vicino al bordo in basso la pagina scorre da sola'), y1 - y0 > 60, `${y0} → ${y1}`);
      const atteso = Math.round((fondo - 14 - y + (y1 - y0)) / 12) * 5, scritto = s.eti && /→ (\d\d:\d\d)/.exec(s.eti.testo[0]);
      ok(N('6. … e il tempo va avanti con lei, scritto sopra il dito'), scritto && Math.abs(min(scritto[1]) - 630 - atteso) <= 25 && s.eti.q.b < fondo - 14 - 30, J([s.eti && s.eti.testo, atteso]));
      /* si guarda da quando il dito si alza */
      await p.evaluate(() => window.addEventListener('pointerup', () => { const e = document.querySelector('.pl-ora-dito'); window.__ultima = e && e.innerText; __guarda(null); }, { capture: true, once: true }));
      await p.d.su(); const m = await leggi(p, 2000), d = await dati(p, 2002), u = await p.evaluate(() => window.__ultima);
      ok(N('6. … lasciata lì prende l\'orario che si leggeva, e la pagina resta dov\'è'), u.includes('→ ' + d.ora) && ferma(m), J([u, d]) + ' · ' + dico(m));
      await annulla(p); await p.evaluate(() => plPosa());
      /* e in alto, sotto la testata che resta ferma */
      const testa = await p.evaluate(() => document.getElementById('ttTestata').getBoundingClientRect().bottom), k = await porta(p, 2004, testa + 150), a0 = await scorri();
      await tieni(p, k.x, k.t + 20); await p.d.porta(k.x, testa + 12, 10); await p.waitForTimeout(700); const a1 = await scorri(), e = await stato(p);
      ok(N('6. … e lo stesso in alto, con l\'etichetta sempre dentro lo schermo'), a0 - a1 > 40 && e.eti && e.eti.q.t >= 0 && e.eti.q.b <= 844 && e.eti.q.l >= 0 && e.eti.q.r <= 390, J([a0, a1, e.eti]));
      await p.d.su(); await p.close();
    });

    // ══ 7. la mezzanotte ══════════════════════════════════════════════════
    if (fare(7)) await prova(N('7'), async () => {
      const p = await apri(3, { viaggio: viaggioAffiancate() });
      /* il karaoke 22:30-01:30: la durata si cambia da «Modifica» */
      await prendi(p, 29, 560); const g = (await stato(p)).maniglia, x = (g.l + g.r) / 2, y = g.y;
      await p.d.giu(x, y); await p.d.porta(x, y + 40, 5); await p.waitForTimeout(60); const s = await stato(p); await p.d.su(); await p.waitForTimeout(200);
      ok(N('7. chi passa la mezzanotte: la maniglia non lo cambia, e lo dice'), !s.eti && /Finisce il giorno dopo/.test(await avvisi(p)) && (await dati(p, 29)).fine === '01:30', await avvisi(p));
      const q = await carta(p, 29); await p.d.giu(q.x, q.t + 20); await p.d.porta(q.x, q.t + 20 - 12 * 20, 12); await p.waitForTimeout(60); const su = await stato(p); await p.d.su(); await p.waitForTimeout(500); let d = await dati(p, 29);
      ok(N('7. … spostato indietro di cento minuti finisce prima di mezzanotte, lo stesso giorno'), su.eti && su.eti.testo[0] === '22:30 → 20:50' && d.ora === '20:50' && d.fine === '23:50' && !d.domani, J([su.eti && su.eti.testo, d]));
      await annulla(p); d = await dati(p, 29);
      ok(N('7. … «Annulla» lo rimette a cavallo della mezzanotte'), d.ora === '22:30' && d.fine === '01:30' && d.domani, J(d));
      /* il giorno dopo: continua da ieri */
      await p.evaluate(() => openDay(4)); await entrata(p); await p.waitForTimeout(350);
      const i = await p.evaluate(() => { ttLascia(); const c = document.querySelector('#ttBody .pl-ieri .pl-scheda'); document.querySelector('.scroll').scrollTop += c.getBoundingClientRect().top - 420; const k = c.getBoundingClientRect(); return { x: k.left + k.width / 2, y: k.top + k.height / 2 }; }); await p.waitForTimeout(300);
      await p.d.giu(i.x, i.y); await p.waitForTimeout(600); await p.d.su(); await p.waitForTimeout(400);
      ok(N('7. chi continua da ieri non si prende, e l\'app dice perché'), (await stato(p)).id == null && !(await stato(p)).foglio && /Comincia il giorno prima/.test(await avvisi(p)), await avvisi(p));
      /* il ramen delle 00:30 non va prima delle 00:00 */
      await trascina(p, 41, -200, 420); const e = (await stato(p)).eti; await p.d.su(); await p.waitForTimeout(400); d = await dati(p, 41);
      ok(N('7. la prima della giornata si ferma alle 00:00'), e && e.testo[0] === '00:30 → 00:00' && d.ora === '00:00' && d.fine === '00:45', J([e && e.testo, d]));
      /* la cena delle 23:00: spostata passa la mezzanotte, allungata arriva a mezzanotte */
      await p.evaluate(() => { clearDragUndo(); openDay(1); }); await entrata(p); await p.waitForTimeout(350);
      await trascina(p, 3, 72, 420); const n = (await stato(p)).eti; await p.d.su(); await p.waitForTimeout(400); d = await dati(p, 3);
      ok(N('7. una cena spostata oltre la mezzanotte lo dice sotto il dito, e finisce il giorno dopo'), n && n.testo[0] === '23:00 → 23:30' && n.testo[1] === 'finisce alle 00:15 del giorno dopo' && d.ora === '23:30' && d.fine === '00:15' && d.domani, J([n && n.testo, d]));
      await annulla(p); d = await dati(p, 3); const tornata = d.ora === '23:00' && d.fine === '23:45' && !d.domani;
      await prendi(p, 3, 420); const h = (await stato(p)).maniglia; await p.d.giu((h.l + h.r) / 2, h.y); await p.d.porta((h.l + h.r) / 2, h.y + 120, 8); await p.waitForTimeout(60); const f = (await stato(p)).eti; await p.d.su(); await p.waitForTimeout(400); d = await dati(p, 3);
      ok(N('7. … allungata si ferma a mezzanotte'), tornata && f && /^fino alle 23:59 · 1 h$/.test(f.testo[0]) && d.fine === '23:59' && !d.domani, J([tornata, f && f.testo, d]));
      await p.close();
    });

    // ══ 8. le tappe che si accavallano ════════════════════════════════════
    if (fare(8)) await prova(N('8'), async () => {
      const p = await apri(), prima = await altre(p, [2002]);
      await trascina(p, 2002, 144, 330); await guarda(p); await p.d.su(); const m = await leggi(p, 2000);
      const a = await carta(p, 2002), b = await carta(p, 2003), d = await dati(p, 2002);
      ok(N('8. portata sopra il pranzo si affianca a lui, che resta dov\'era'), d.ora === '11:30' && d.fine === '12:15' && a && b && (a.r <= b.l + 1 || b.r <= a.l + 1) && a.t < b.b && b.t < a.b && await altre(p, [2002]) === prima, J([d, a, b]));
      ok(N('8. … con la pagina ferma, e il messaggio che lo dice'), ferma(m) && m.barra === 'Mercato di Nakamise spostata alle 11:30 · si accavalla con Pranzo a Asakusa' && !m.toast, J([m.barra, m.toast]) + ' · ' + dico(m));
      const s = await stato(p); ok(N('8. … e nella colonna stretta la maniglia resta sulla sua scheda'), s.maniglia && Math.abs(s.maniglia.y - a.b) <= 3 && (s.maniglia.l + s.maniglia.r) / 2 > a.l && (s.maniglia.l + s.maniglia.r) / 2 < a.r, J([s.maniglia, a]));
      await annulla(p); const v = await carta(p, 2002);
      ok(N('8. … «Annulla» la rimette da sola, larga quanto l\'elenco'), (await dati(p, 2002)).ora === '10:30' && v.w > 240, J(v));
      await p.close();
    });

    // ══ 9. le attività dentro una tappa ═══════════════════════════════════
    if (fare(9)) await prova(N('9'), async () => {
      const p = await apri();
      await trascina(p, 2005, 48, 380); await p.d.su(); await p.waitForTimeout(400); let a = await dati(p, 2005), b = await dati(p, 2006);
      ok(N('9. il parco spostato di 20 minuti porta con sé il tè che ha dentro'), a.ora === '16:05' && a.fine === '17:50' && b.ora === '16:35' && b.fine === '17:05' && b.dentro === 2005, J([a, b]));
      await annulla(p); a = await dati(p, 2005); b = await dati(p, 2006);
      ok(N('9. … e «Annulla» rimette tutti e due'), a.ora === '15:45' && b.ora === '16:15', J([a, b]));
      await p.evaluate(() => plPosa());
      await trascina(p, 2006, 60, 420); const e = await stato(p); await guarda(p); await p.d.su(); const m = await leggi(p, 900); a = await dati(p, 2005); b = await dati(p, 2006);
      ok(N('9. il tè si prende e si sposta da solo, dentro il parco'), e.id === 2006 && e.eti && e.eti.testo[0] === '16:15 → 16:40' && b.ora === '16:40' && b.fine === '17:10' && b.dentro === 2005 && a.ora === '15:45' && ferma(m), J([e.id, e.eti && e.eti.testo, a, b]) + ' · ' + dico(m));
      /* e fuori: dopo la fine del parco e' una tappa per conto suo */
      const q = await carta(p, 2006); await p.d.giu(q.x, q.y); await p.d.porta(q.x, q.y + 240, 12); await p.waitForTimeout(60); await p.d.su(); await p.waitForTimeout(500); b = await dati(p, 2006);
      const barra = await p.evaluate(() => document.getElementById('ttUndoTxt').textContent.replace(/\u00a0/g, ' ')), sola = await p.evaluate(() => !!document.querySelector('#ttBody .pl-voce[data-id="2006"]'));
      ok(N('9. … portato dopo la fine del parco ne esce, e il messaggio lo dice'), b.ora === '18:20' && b.dentro == null && sola && /ora è indipendente/.test(barra), J([b, barra]));
      await annulla(p); b = await dati(p, 2006);
      ok(N('9. … «Annulla» lo rimette dentro'), b.ora === '16:40' && b.dentro === 2005, J(b));
      await p.close();
    });
    if (!CR) continue;

    // ══ 10. i tasti ═══════════════════════════════════════════════════════
    if (fare(10)) await prova(N('10'), async () => {
      const p = await apri(), tasto = t => p.evaluate(t => { const b = [...document.querySelectorAll('#plTasti button')].find(x => x.textContent.trim() === t); b.click(); }, t).then(() => p.waitForTimeout(120)); await prendi(p, 2002);
      await guarda(p); await tasto('+5 min'); await tasto('+5 min'); await tasto('+5 min'); let d = await dati(p, 2002); const m = await leggi(p, 700);
      ok(N('10. «+5 min» tre volte: un quarto d\'ora dopo, un messaggio solo e la pagina ferma'), d.ora === '10:45' && d.fine === '11:30' && m.barra === 'Mercato di Nakamise spostata alle 10:45' && !m.toast && ferma(m), J([d, m.barra, m.toast]) + ' · ' + dico(m));
      await annulla(p); d = await dati(p, 2002);
      ok(N('10. … e un «Annulla» solo le riprende tutte e tre'), d.ora === '10:30' && d.fine === '11:15', J(d));
      await tasto('−5 min'); d = await dati(p, 2002); const meno = d.ora; await tasto('Più lunga'); d = await dati(p, 2002);
      ok(N('10. «−5 min» e «Più lunga»'), meno === '10:25' && d.ora === '10:25' && d.fine === '11:15', J([meno, d]));
      await annulla(p); for (let i = 0; i < 9; i++) await tasto('Più corta'); d = await dati(p, 2002);
      ok(N('10. «Più corta» si ferma a cinque minuti, e lo dice'), d.ora === '10:30' && d.fine === '10:35' && /Più corta di così non si può/.test(await avvisi(p)), J([d, await avvisi(p)]));
      await annulla(p); d = await dati(p, 2002); ok(N('10. … «Annulla» rimette la durata intera'), d.fine === '11:15', J(d));
      /* VoiceOver e la tastiera: il tasto nella scheda, il fuoco, Esc */
      await p.evaluate(() => plPosa()); await porta(p, 2002);
      await p.evaluate(() => { const n = document.querySelector('#ttBody .pl-voce[data-id="2002"] .pl-nome'); n.focus(); });
      for (let i = 0; i < 12 && !await p.evaluate(() => document.activeElement.classList.contains('pl-prendi')); i++) await p.keyboard.press('Tab');
      const v = await p.evaluate(async () => {
        const b = document.activeElement; if (!b.classList.contains('pl-prendi') || !b.closest('.pl-voce[data-id="2002"]')) return { manca: b.className };
        const nome = b.textContent.trim(), q = b.getBoundingClientRect(), vede = q.width > 60 && q.height >= 24; b.click(); await new Promise(x => setTimeout(x, 200));
        const f = document.activeElement, nomi = [...document.querySelectorAll('#plTasti button')].map(x => x.textContent.trim()); return { nome, vede, fuoco: f.closest('#plTasti') ? f.textContent.trim() : f.id || f.tagName, nomi, presa: !!document.querySelector('.pl-voce.presa[data-id="2002"]') };
      });
      ok(N('10. per VoiceOver e la tastiera: «Sposta o cambia durata» la prende, e il fuoco va sui tasti'), v.presa && /^Sposta o cambia durata$/.test(v.nome || '') && v.vede && v.fuoco === '−5 min' && v.nomi.includes('Fatto'), J(v));
      await p.keyboard.press('Enter'); await p.waitForTimeout(300); const f1 = await p.evaluate(() => (document.activeElement.textContent || '').trim());
      ok(N('10. … il tasto premuto resta sotto il fuoco dopo la modifica'), (await dati(p, 2002)).ora === '10:25' && f1 === '−5 min', J([await dati(p, 2002), f1]));
      await p.keyboard.press('Escape'); await p.waitForTimeout(200); const f2 = await p.evaluate(() => { const a = document.activeElement, li = a.closest('.pl-voce'); return { id: li && li.dataset.id, presa: !!document.querySelector('#ttBody .presa') }; });
      ok(N('10. … ed Esc la posa e riporta il fuoco sulla tappa'), f2.id === '2002' && !f2.presa, J(f2));
      /* quello che si annuncia */
      await p.evaluate(() => plPrendi(2002, true)); await p.waitForTimeout(400); const detto = await p.evaluate(() => [...document.querySelectorAll('[aria-live]')].map(x => x.textContent).join(' '));
      ok(N('10. … VoiceOver sente cosa può fare'), /Mercato di Nakamise in mano: trascinala, o usa i tasti/.test(detto), detto.slice(0, 160));
      /* un compagno la elimina, un altro giorno, la griglia: gli attrezzi se ne vanno */
      await p.evaluate(() => { ttVista('griglia'); }); await p.waitForTimeout(400); const gr = await p.evaluate(() => document.getElementById('plStrumenti').hidden);
      await p.evaluate(() => { ttVista('elenco'); plPrendi(2002); openDay(2); }); await p.waitForTimeout(500); const al = await p.evaluate(() => document.getElementById('plStrumenti').hidden);
      ok(N('10. passando alla griglia o a un altro giorno la tappa si posa da sola'), gr && al, J([gr, al]));
      await p.close();
    });

    // ══ 11. col mouse, sullo schermo largo ════════════════════════════════
    if (fare(11)) await prova(N('11'), async () => {
      const p = await apri(1, { mouse: true, pagina: { larghezza: 1280, altezza: 900 }, opzioni: { isMobile: false, hasTouch: false, deviceScaleFactor: 1 } }), q = await porta(p, 2002, 420);
      await guarda(p); await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.waitForTimeout(600); await p.mouse.move(q.x, q.y + 30, { steps: 5 }); await p.mouse.move(q.x, q.y + 60, { steps: 5 }); await p.waitForTimeout(60);
      const s = await stato(p); await p.mouse.up(); const m = await leggi(p, 1200), d = await dati(p, 2002), f = await stato(p);
      ok(N('11. col mouse: stessi passi, il clic dopo il trascinamento non apre la scheda, e la pagina sta ferma'), s.eti && s.eti.testo[0] === '10:30 → 10:55' && d.ora === '10:55' && !f.foglio && f.id === 2002 && ferma(m), J([s.eti && s.eti.testo, d, f.foglio]) + ' · ' + dico(m));
      const g = f.maniglia, x = (g.l + g.r) / 2, y = g.y; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x, y + 24, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(500);
      ok(N('11. … e la maniglia'), (await dati(p, 2002)).fine === '11:50' && !(await stato(p)).foglio, J(await dati(p, 2002)));
      await p.mouse.click(q.x, 300); await p.waitForTimeout(300); const z = await carta(p, 2003); await p.mouse.click(z.x, z.y); await p.waitForTimeout(400);
      ok(N('11. … un clic fuori la posa, e quello dopo su una tappa fa quello di sempre'), (await stato(p)).id == null);
      await p.close();
    });

    // ══ 12. lingue, larghezze, temi, axe ══════════════════════════════════
    if (fare(12)) await prova(N('12'), async () => {
      const giri = [['it', 320, 568, 'chiaro'], ['pt', 320, 700, 'scuro'], ['fr', 360, 740, 'chiaro'], ['es', 375, 812, 'scuro'], ['en', 390, 844, 'chiaro'], ['fr', 390, 844, 'scuro'], ['es', 430, 932, 'chiaro'], ['it', 430, 932, 'scuro'], ['pt', 820, 1180, 'chiaro'], ['it', 1280, 800, 'scuro']];
      for (const [lingua, w, h, tema] of giri) {
        const p = await apri(1, { pagina: { lingua, larghezza: w, altezza: h, tema } }), alto = Math.round(h * .45);
        const { q } = await trascina(p, 2002, 48, alto), male = [];
        const s = await stato(p); if (!s.eti || !/^10:30 → 10:50$/.test(s.eti.testo[0]) || s.eti.q.l < 0 || s.eti.q.r > w || s.eti.q.b > q.t + 20 + 48 - 34) male.push('etichetta ' + J(s.eti));
        await p.d.su(); await p.waitForTimeout(700);
        const f = await p.evaluate(() => {
          const ri = e => e.getBoundingClientRect(), t = document.getElementById('plTasti'), m = document.getElementById('plManiglia'), c = document.querySelector('.pl-voce.presa .pl-scheda'), bar = document.getElementById('ttUndoBar'), out = [];
          const qt = ri(t), qm = ri(m), qb = ri(bar), fondo = Math.min(sopraLaBarra(), qb.top);
          if (qt.left < -.5 || qt.right > innerWidth + .5) out.push(`i tasti escono: ${qt.left}…${qt.right}`);
          if (qt.top < ri(document.getElementById('ttTestata')).bottom - 1) out.push('i tasti sotto la testata');
          if (qt.bottom > fondo + .5) out.push(`i tasti sotto la barra: ${qt.bottom} > ${fondo}`);
          if (qt.top < ri(c).bottom && qt.bottom > ri(c).top) ['.pl-quando', '.pl-nome'].forEach(x => { const e = c.querySelector(x), q = e && ri(e); if (q && q.top < qt.bottom && q.bottom > qt.top) out.push('i tasti coprono ' + x); });
          if (!(qt.top >= qm.bottom || qt.bottom <= qm.top)) out.push(`i tasti sulla maniglia: ${qt.top}…${qt.bottom} e ${qm.top}…${qm.bottom}`);
          [...t.querySelectorAll('.btn')].filter(b => b.getClientRects().length && !b.classList.contains('pl-prendi')).forEach(b => { const q = ri(b), g = document.createRange(); g.selectNodeContents(b); const x = g.getBoundingClientRect(); if (x.left < q.left - .5 || x.right > q.right + .5 || b.scrollWidth > b.clientWidth + 1 || g.getClientRects().length > 2) out.push(`«${b.textContent.trim()}» non ci sta`); if (q.height < 43.5) out.push(`«${b.textContent.trim()}» alto ${q.height}`); });
          const u = document.getElementById('ttUndoTxt'); if (u.scrollWidth > u.clientWidth + 1) out.push('il messaggio è tagliato');
          if (Math.abs(qm.top + 12 - ri(c).bottom) > 3) out.push('la maniglia non è sul bordo');
          return { out, nomi: [...t.querySelectorAll('.btn')].map(b => b.textContent.trim()).join('|'), barra: u.textContent };
        });
        ok(N(`12. ${lingua}, ${w} px, tema ${tema}: l'etichetta, la maniglia, i tasti e il messaggio interi e al loro posto`), !male.length && !f.out.length, male.concat(f.out).join(' | ') || f.nomi + ' · ' + f.barra);
        await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
        const v = await p.evaluate(async () => (await axe.run('#mDay', { resultTypes: ['violations'] })).violations.filter(x => ['serious', 'critical'].includes(x.impact)).map(x => x.id + ': ' + x.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')));
        ok(N(`12. … axe: niente di grave con la tappa in mano (${lingua}, ${w} px, ${tema})`), !v.length, v.join(' | '));
        await p.close();
      }
    });
    await M.b.close();
  }

  if (fare(13)) ok('13. nessun errore in pagina', !errori.length, errori.slice(0, 4).join(' | '));
  if (srv.chiudi) await srv.chiudi();
  console.log(r.join('\n'));
  const ko = r.filter(x => x.startsWith(' FALLITO')).length;
  console.log(`\n${r.length - ko}/${r.length} passati`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.log(r.join('\n')); console.error(e); process.exit(1); });
