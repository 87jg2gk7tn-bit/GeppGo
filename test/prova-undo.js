const { apriBrowser, APP, RADICE } = require('./browser');


const stato = {
  trips: [{
    id: 't1', name: 'Prova', destination: 'Roma', currency: 'EUR', status: 'open',
    start: '2026-09-01', end: '2026-09-02',
    participants: [{ id: 'p1', name: 'Gepp' }],
    suggested: [], pois: [], expenses: [], tickets: [], weather: {}, createdAt: Date.now(),
    days: [{
      id: 'd1', date: '2026-09-01', title: '', activities: [
        { id: 1, name: 'Colosseo', time: '10:00', timeEnd: '11:00', type: 'any', notes: '',
          who: ['p1'], completed: false, booking: { needed: false, done: false },
          poiId: null, lat: null, lng: null },
        { id: 2, name: 'Senza fine', time: '15:00', timeEnd: '', type: 'any', notes: '',
          who: ['p1'], completed: false, booking: { needed: false, done: false },
          poiId: null, lat: null, lng: null }
      ]
    }]
  }],
  /* skipAuth serve, e il motivo non e' ovvio: senza, l'app apre il pannello
     "accedi o crea account" a tutto schermo, e quel pannello si mangia i
     tocchi sul tasto ↩. Qui non succedeva perche' la libreria di Supabase
     arriva da una CDN irraggiungibile da questa macchina, quindi il pannello
     non si apriva proprio; sul server delle prove, dove la rete c'e', si
     apriva e la prova andava in scadenza dopo trenta secondi. Una prova che
     dipende da cosa riesce a scaricare non e' una prova. */
  currentTripId: 't1', settings: { proxRadius: 200, ttVista: 'griglia' }, myName: 'Gepp', skipAuth: true
};
/* ttVista: la griglia, coi riquadri e la maniglia per allungarli. Dal
   dicembre 2026 il Programma si apre a elenco (prova-elenco prova li'
   lo spostamento e «Annulla»); la griglia sta dietro «Griglia». */

const err = [];

(async () => {
  const browser = await apriBrowser();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  page.on('pageerror', e => err.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') err.push('CONSOLE: ' + m.text()); });

  await page.addInitScript(s => localStorage.setItem('geppgo2', JSON.stringify(s)), stato);
  await page.goto(APP, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof window.openDay === 'function', { timeout: 15000 });
  await page.evaluate(() => openDay(0));
  await page.waitForTimeout(600);

  const leggi = id => page.evaluate(i => {
    const a = app.trips[0].days[0].activities.find(x => x.id === i);
    return { time: a.time, timeEnd: a.timeEnd };
  }, id);
  /* Dal dicembre 2026 «Annulla» sta in una barra in basso che dice cosa e'
     cambiato («Colosseo spostata alle 11:00»), la stessa dell'elenco. */
  const undoVisibile = () => page.evaluate(() => {
    const b = document.getElementById('ttUndo'), bar = document.getElementById('ttUndoBar');
    if (!b || !bar) return null;
    const r = b.getBoundingClientRect();
    return {
      on: bar.classList.contains('on'),
      title: b.getAttribute('aria-label') || b.title,
      scritta: (document.getElementById('ttUndoTxt') || {}).textContent || '',
      // "si vede" davvero: ha dimensioni, sta nello schermo, ed e' lui in cima
      siVede: r.width > 0 && r.y > 0 && r.y + r.height < innerHeight
              && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b,
      opacita: getComputedStyle(b).opacity,
      /* nascosta del tutto: VoiceOver non la trova */
      spenta: getComputedStyle(bar).display === 'none'
    };
  });

  const risultati = [];
  const check = (nome, cond, extra = '') => {
    risultati.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
    return cond;
  };
  /* se il tasto non e' visibile il test non deve fermarsi: si segna e si tira
     dritto, cosi' si vedono tutti i risultati in un colpo solo */
  const clickUndo = async () => {
    const v = await undoVisibile();
    if (!v.on) { risultati.push(' FALLITO  il tasto ↩ non e\' visibile, non posso premerlo'); return false; }
    await page.click('#ttUndo');
    return true;
  };

  // ── il blocco esiste e la maniglia c'e' ──────────────────────────────
  const maniglia = () => page.evaluate(() => {
    const el = document.querySelector('.tt-block[data-id="1"] .tszr');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  let box = await maniglia();
  if (!box) { console.log('NON TROVO la maniglia .tszr — test interrotto'); await browser.close(); process.exit(1); }

  check('stato di partenza 10:00–11:00', JSON.stringify(await leggi(1)) === '{"time":"10:00","timeEnd":"11:00"}');

  // ── 0. «Annulla» non c'è finché non si sposta niente ─────────────────
  /* Fino alla Layout 1 la freccina si vedeva sempre, spenta, e premuta da
     spenta diceva «non c'è niente da annullare». Adesso un tasto che non può
     fare niente non si mostra: compare dopo uno spostamento, per otto
     secondi (lo guarda anche prova-stile, alla prova 7). */
  const v0 = await undoVisibile();
  check('appena aperta la time-table «Annulla» non c\'è', !v0.siVede && !v0.on, `si vede: ${v0.siVede}`);
  check('e nemmeno per VoiceOver: la barra è nascosta', v0.spenta);
  /* chiamato lo stesso, da un'altra strada, non deve rompere niente: la
     risposta è un messaggio */
  await page.evaluate(() => undoDrag());
  await page.waitForTimeout(250);
  check('chiamato a vuoto non cambia gli orari', JSON.stringify(await leggi(1)) === '{"time":"10:00","timeEnd":"11:00"}');
  // il messaggio va aspettato, non fotografato al volo: appare e poi svanisce
  const avviso = await page.evaluate(async () => {
    for (let i = 0; i < 40; i++) {
      const t = document.querySelector('.toast');
      if (t && /niente da annullare/i.test(t.textContent)) return t.textContent;
      await new Promise(r => setTimeout(r, 50));
    }
    const t = document.querySelector('.toast');
    return t ? t.textContent : '';
  });
  check('e avvisa invece di non fare niente', /niente da annullare/i.test(avviso), avviso || '(nessun avviso)');

  // ── la freccina non deve spuntare fuori dalla time-table ─────────────
  await page.evaluate(() => go('plan'));
  await page.waitForTimeout(400);
  check('in Home la freccina non c\'e\'', !(await undoVisibile()).siVede);
  await page.evaluate(() => openDay(0));
  await page.waitForTimeout(400);
  check('e tornando in time-table, senza aver spostato niente, non c\'è ancora', !(await undoVisibile()).siVede);
  /* la maniglia si rimisura qui, dove il dito la prende: uscendo dal
     Programma il suggerimento «Scorri con un dito» se ne va, e tornando la
     giornata sta una riga piu' su */
  box = await maniglia();

  // ── 1. allungo tirando la maniglia ───────────────────────────────────
  const TT_H = await page.evaluate(() => TT_H);   // px per ora
  await page.mouse.move(box.x, box.y);
  await page.mouse.down();
  await page.mouse.move(box.x, box.y + TT_H, { steps: 10 });   // +1 ora
  await page.mouse.up();
  await page.waitForTimeout(300);

  const dopo = await leggi(1);
  check('allungato di un\'ora → 12:00', dopo.timeEnd === '12:00', JSON.stringify(dopo));
  const u1 = await undoVisibile();
  /* chi c'e' al centro del tasto, se non e' lui: il messaggio «Non c'è
     niente da annullare» di poco prima restava in basso e copriva la barra */
  const alCentro = await page.evaluate(() => { const b = document.getElementById('ttUndo'), r = b.getBoundingClientRect(), h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return h && h !== b && !b.contains(h) ? `al centro ${h.id || h.className || h.tagName} «${h.textContent.slice(0, 40)}»` : ''; });
  check('il tasto ↩ si ACCENDE dopo l\'allungamento, e nessun messaggio lo copre', u1.on && u1.siVede, `opacita ${u1.opacita}${alCentro ? '; ' + alCentro : ''}`);
  check('la scritta del tasto parla di allungamento', /allungamento/i.test(u1.title), u1.title);
  check('e la barra dice cosa è cambiato', u1.scritta === 'Colosseo: ora finisce alle 12:00', u1.scritta);

  // ── 2. annullo ───────────────────────────────────────────────────────
  await page.click('#ttUndo');
  await page.waitForTimeout(300);
  const ripristino = await leggi(1);
  check('↩ rimette 11:00', ripristino.timeEnd === '11:00', JSON.stringify(ripristino));
  check('l\'ora d\'inizio non si e\' mossa', ripristino.time === '10:00', ripristino.time);
  const spento = await undoVisibile();
  check('il tasto ↩ si spegne dopo l\'uso', !spento.on);
  check('e se ne va: non c\'è più niente da annullare', !spento.siVede);
  const salvato = await page.evaluate(() => JSON.parse(localStorage.getItem('geppgo2')).trips[0].days[0].activities[0].timeEnd);
  check('e il ripristino e\' anche salvato su disco', salvato === '11:00', salvato);

  // ── 3. la tappa che non aveva un orario di fine ──────────────────────
  const box2 = await page.evaluate(async () => {
    const el = document.querySelector('.tt-block[data-id="2"] .tszr');
    if (!el) return null;
    el.scrollIntoView({ block: 'center' });
    await new Promise(r => setTimeout(r, 250));
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, inVista: r.y > 0 && r.y < innerHeight };
  });
  risultati.push(`  info   maniglia tappa 2 a y=${box2 ? Math.round(box2.y) : '?'} (viewport 844) in vista: ${box2 && box2.inVista}`);
  if (box2) {
    await page.mouse.move(box2.x, box2.y);
    await page.mouse.down();
    await page.mouse.move(box2.x, box2.y + TT_H, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(300);
    const d2 = await leggi(2);
    check('la tappa senza fine ne prende una', !!d2.timeEnd, JSON.stringify(d2));
    const diag = await page.evaluate(() => {
      const a = app.trips[0].days[0].activities.find(x => x.id === 2);
      const el = document.querySelector('.tt-block[data-id="2"]');
      return { range: typeof actRange === 'function' ? actRange(a) : 'n/d',
               classi: el ? el.className : 'nessun blocco',
               alt: el ? Math.round(el.getBoundingClientRect().height) : 0 };
    });
    risultati.push(`  info   tappa 2: range=${JSON.stringify(diag.range)} classi="${diag.classi}" altezza=${diag.alt}px`);
    await clickUndo();
    await page.waitForTimeout(300);
    const r2 = await leggi(2);
    check('↩ gliela toglie di nuovo (non resta un orario inventato)', !r2.timeEnd, JSON.stringify(r2));
  }

  // ── 4. lo spostamento continua a funzionare come prima ───────────────
  await page.evaluate(() => {
    const a = app.trips[0].days[0].activities.find(x => x.id === 1);
    a.time = '10:00'; a.timeEnd = '11:00'; save(); buildTT();
  });
  const bb = await page.evaluate(async () => {
    /* Un messaggio in basso si chiude con un tocco, quindi i tocchi li prende
       (miglioria 11); in Time Table, dove in basso ci sono «＋ Aggiungi» e
       «↩ Annulla», sta sotto la testata, e «↩ Durata di prima» copriva proprio
       la tappa da premere. Un dito lo chiuderebbe col primo tocco: qui lo si
       chiude prima, perché la prova è sullo spostamento. */
    document.querySelectorAll('.toast').forEach(x => x.remove());
    /* Dalla Layout 1b la testata del giorno resta ferma in alto e copre
       quello che le scorre sotto: la tappa si porta in vista, come farebbe
       chi la vuole spostare. */
    const el = document.querySelector('.tt-block[data-id="1"]');
    el.scrollIntoView({ block: 'center' });
    await new Promise(r => setTimeout(r, 250));
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + 6 };
  });
  await page.mouse.move(bb.x, bb.y);
  await page.mouse.down();
  await page.waitForTimeout(750);                       // pressione lunga
  await page.mouse.move(bb.x, bb.y + TT_H, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const sp = await leggi(1);
  check('spostato in giu\' di un\'ora → 11:00', sp.time === '11:00', JSON.stringify(sp));
  const u2 = await undoVisibile();
  check('il tasto ↩ compare anche per lo spostamento', u2.on);
  check('e la scritta torna a parlare di spostamento', /spostamento/i.test(u2.title), u2.title);
  check('e la barra dice dove è andata', u2.scritta === 'Colosseo spostata alle 11:00', u2.scritta);
  await page.click('#ttUndo');
  await page.waitForTimeout(300);
  const sp2 = await leggi(1);
  check('↩ rimette lo spostamento a posto', sp2.time === '10:00' && sp2.timeEnd === '11:00', JSON.stringify(sp2));

  // ── 5. cambiando giorno l'undo si azzera ─────────────────────────────
  await page.evaluate(() => {
    const a = app.trips[0].days[0].activities.find(x => x.id === 1);
    markDrag(a, { time: a.time, timeEnd: a.timeEnd, parentId: null }, 'durata');
  });
  check('(preparato) tasto acceso', (await undoVisibile()).on);
  await page.evaluate(() => openDay(0));
  await page.waitForTimeout(300);
  check('riaprendo il giorno il tasto si spegne', !(await undoVisibile()).on);

  // ── 6. la pinza a due dita ───────────────────────────────────────────
  await page.evaluate(() => {
    const a = app.trips[0].days[0].activities.find(x => x.id === 1);
    a.time = '10:00'; a.timeEnd = '11:00'; save(); buildTT();
    document.querySelector('.tt-block[data-id="1"]').scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(300);
  const cdp = await page.context().newCDPSession(page);
  const c = await page.evaluate(() => {
    const r = document.querySelector('.tt-block[data-id="1"]').getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  const dita = (dy, type) => cdp.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [
      { x: c.x, y: c.y - dy, id: 1 },
      { x: c.x, y: c.y + dy, id: 2 }
    ]
  });
  await dita(20, 'touchStart');
  for (const d of [30, 45, 60, 75]) { await dita(d, 'touchMove'); await page.waitForTimeout(40); }
  await dita(75, 'touchEnd');
  await page.waitForTimeout(300);

  const pz = await leggi(1);
  check('la pinza allarga la tappa', pz.timeEnd !== '11:00', JSON.stringify(pz));
  const u3 = await undoVisibile();
  check('il tasto ↩ compare anche dopo la pinza', u3.on);
  if (u3.on) {
    await clickUndo();
    await page.waitForTimeout(300);
    const pz2 = await leggi(1);
    check('↩ rimette la durata di prima anche dopo la pinza', pz2.timeEnd === '11:00' && pz2.time === '10:00', JSON.stringify(pz2));
  }

  console.log('\n' + risultati.join('\n'));
  const falliti = risultati.filter(r => r.includes('FALLITO')).length;
  console.log(`\n${risultati.length - falliti}/${risultati.length} passati`);
  if (err.length) console.log('\nErrori in pagina:\n' + err.slice(0, 10).join('\n'));
  await browser.close();
  process.exit(falliti ? 1 : 0);
})();
