/* LA GRIGLIA DEL PROGRAMMA: GIORNI DIVISI E NOMI INTERI (22 dicembre 2026).
   Dall'iPhone, nel viaggio in Giappone, con due e tre giorni affiancati: i
   giorni non si distinguevano, scorrendo non si sapeva piu' di che giorno era
   una colonna, i nomi erano tagliati («Fujiyos…», «Disney…», «Pranzo» a
   meta') con mezza pagina vuota sotto, «non necessario» copriva i minuti
   dello spostamento, e un avviso di pioggia proponeva di spostare tappe di un
   viaggio gia' finito. Qui, coi viaggi di test/viaggio-programma.js:
   1. con 2 e 3 giorni una linea divide un giorno dall'altro per tutta
      l'altezza, titoli compresi, nei due temi (guardata nei pixel: 3:1);
   2. sopra ogni colonna il giorno e la data, che restano fermi sotto la
      testata mentre si scorre;
   3. i nomi: a capo fra le parole, su tutta l'altezza del riquadro; mai una
      riga o una lettera tagliata a meta', e dove non ci stanno i puntini;
   4. lo spostamento: i minuti si leggono sempre, e «Non necessario» sta nel
      foglio che si apre toccando la striscia;
   5. la pioggia: niente avviso nei viaggi conclusi e nei giorni passati, e
      mai la proposta di spostare a un giorno gia' passato;
   6. allungando e accorciando una tappa le scritte la seguono;
   7. la notte: una tappa alle 00:30 sta nella griglia, accanto a quella che
      continua da ieri, e non sopra la testata;
   8. le attivita' dentro una tappa: i nomi interi, niente li copre;
   9. cinque lingue, da 320 a 440 px e sullo schermo largo, nei due temi;
   10. axe: niente di grave;
   11. nessun errore in pagina.
   Le scritte si misurano coi caratteri del motore, e i titoli restano fermi
   come sa fare lui: per questo gira anche in WebKit come un iPhone.
   `node test/prova-griglia.js 1 4` fa solo la 1 e la 4. */
const fs = require('fs');
const path = require('path');
const { apriBrowser, apriWebKit, APP, RADICE } = require('./browser');
const { serverFinti } = require('./rete-finta');
const { apriPagina } = require('./schermate');
const { viaggioAffiancate, viaggioProgramma, giornoA, iso } = require('./viaggio-programma');

const r = [], errori = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (nome, f) => { try { await f(); } catch (e) { ok(nome + ' — si è fermata', false, String((e && e.message) || e).split('\n')[0].slice(0, 240)); } };
const J = JSON.stringify;

/* ── quello che si legge nella griglia ─────────────────────────────────────
   Per ogni riquadro, attivita' e striscia: le parole una per una, coi loro
   rettangoli, contro quello che le taglia (il riquadro e la scritta). */
const LEGGI = () => {
  const V = 2.6;   // le lettere escono un po' dalla loro riga (gli apici, le code)
  const taglio = (el, su) => { let q = { l: -1e5, t: -1e5, r: 1e5, b: 1e5 }; for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e); if (c.overflowX !== 'visible' || c.overflowY !== 'visible') { const x = e.getBoundingClientRect(); q = { l: Math.max(q.l, x.left), t: Math.max(q.t, x.top), r: Math.min(q.r, x.right), b: Math.min(q.b, x.bottom) }; } if (e === su) break; } return q; };
  const parole = el => {
    const out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) {
      if (n.parentElement.closest('.tt-via') || getComputedStyle(n.parentElement).visibility === 'hidden') continue;
      const re = /[^\s\-‐–]+/g; let m;
      while ((m = re.exec(n.data))) {
        const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length);
        const q = [...g.getClientRects()].filter(x => x.width > .5 && x.height > .5);
        /* senza un rettangolo: e' spento (display:none), o e' oltre i puntini */
        if (n.parentElement.getClientRects().length && getComputedStyle(n.parentElement).clipPath !== 'inset(50%)') out.push({ t: m[0], q, da: n.parentElement });
      }
    }
    return out;
  };
  const puntini = (da, su) => { for (let e = da; e; e = e.parentElement) { const c = getComputedStyle(e); if (c.overflowX !== 'visible' && c.textOverflow === 'ellipsis' && /nowrap|pre$/.test(c.whiteSpace)) return true; if (c.webkitLineClamp && c.webkitLineClamp !== 'none') return true; if (e === su) return false; } return false; };
  /* Se una riga finisce coi puntini lo dice la sua misura: in WebKit le parole
     oltre i puntini non hanno un rettangolo e quella a meta' lo ha gia' corto,
     in Chrome tutte e due come se i puntini non ci fossero. */
  const sborda = (da, su) => { for (let e = da; e; e = e.parentElement) { const c = getComputedStyle(e); if (c.overflowX !== 'visible' && c.display !== 'inline' && (/^vertical/.test(c.writingMode) ? e.scrollHeight > e.clientHeight + 1 : e.scrollWidth > e.clientWidth + 1)) return true; if (e === su) return false; } return false; };
  /* guarda le parole di `el` dentro `b`: intere, tagliate, spezzate */
  const guarda = (el, b) => {
    const r = { intero: true, male: [], righe: 0, q: null }, inPiedi = /^vertical/.test(getComputedStyle(el).writingMode), capi = new Set();
    parole(el).forEach(p => {
      if (sborda(p.da, el)) r.intero = false;
      if (!p.q.length) { r.intero = false; if (!puntini(p.da, b)) r.male.push(`«${p.t}» non si vede`); return; }
      const T = taglio(p.da, b), una = p.q[0], [a0, a1, A0, A1] = inPiedi ? [una.left, una.right, T.l, T.r] : [una.top, una.bottom, T.t, T.b];
      if (new Set(p.q.map(x => Math.round(inPiedi ? x.left : x.top))).size > 1) { r.male.push(`«${p.t}» spezzata`); r.intero = false; return; }
      if (a0 >= A1 - V || a1 <= A0 + V) { r.intero = false; if (!puntini(p.da, b)) r.male.push(`«${p.t}» sparisce senza puntini`); return; }
      if (a0 < A0 - V || a1 > A1 + V) { r.intero = false; r.male.push(`«${p.t}» tagliata a metà in altezza (${Math.round(a0 - A0)}, ${Math.round(A1 - a1)})`); return; }
      const [f, F] = inPiedi ? [una.bottom, T.b] : [una.right, T.r];
      if (f > F + 1) { r.intero = false; if (!puntini(p.da, b)) r.male.push(`«${p.t}» tagliata di lato (${Math.round(f - F)} px)`); }
      capi.add(Math.round(a0));
      r.q = r.q ? { l: Math.min(r.q.l, una.left), t: Math.min(r.q.t, una.top), r: Math.max(r.q.r, Math.min(una.right, T.r)), b: Math.max(r.q.b, Math.min(una.bottom, T.b)) } : { l: una.left, t: una.top, r: Math.min(una.right, T.r), b: Math.min(una.bottom, T.b) };
    });
    r.righe = capi.size; r.piedi = inPiedi; r.px = parseFloat(getComputedStyle(el).fontSize);
    return r;
  };
  const tocca = (p, q) => p && q && Math.min(p.r, q.r) - Math.max(p.l, q.l) > 1.5 && Math.min(p.b, q.b) - Math.max(p.t, q.t) > V;
  const griglie = [...document.querySelectorAll('#ttBody .ttgrid')], out = { voci: [], strisce: [], male: [], giorni: griglie.length };
  griglie.forEach(g => {
    const di = +((g.closest('.tt-col') || { dataset: {} }).dataset.di || ttDay);
    g.querySelectorAll('.tt-block,.tt-child').forEach(b => {
      const n = b.querySelector(':scope>.tname,:scope>.tc-n') || b, s = b.querySelector(':scope>.tsub,:scope>.tc-s'), m = guarda(n, b), q = b.getBoundingClientRect(), z = b.querySelector(':scope>.tszr');
      const nome = (n.querySelector('.tn-n') || n).textContent.replace(/^\d\d:\d\d\s/, '').trim(), dove = `«${nome}» (giorno ${di + 1}, ${Math.round(q.width)}×${Math.round(q.height)})`;
      m.male.forEach(x => out.male.push(dove + ': ' + x));
      if (!m.q) out.male.push(dove + ': nome che non si vede');
      if (m.px < 12) out.male.push(`${dove}: ${m.px} px`);
      let sotto = '';
      if (s) { const x = guarda(s, b); x.male.forEach(y => out.male.push(`${dove}, sotto il nome: ${y}`)); if (tocca(m.q, x.q)) out.male.push(dove + ': il nome e la riga sotto si coprono'); sotto = parole(s).map(p => p.t).join(' ');
        if (z && z.offsetHeight && x.q && x.q.b > q.bottom - 4) out.male.push(dove + ': la riga sotto sta sulla maniglia'); }
      if (z && m.q && m.q.b > q.bottom - 2) out.male.push(dove + ': il nome sta sulla maniglia');
      /* le attivita' dentro e le loro targhette non coprono il nome */
      b.querySelectorAll(':scope>.tt-child,:scope>.tt-travel').forEach(k => { const c = k.getBoundingClientRect(); if (tocca(m.q, { l: c.left, t: c.top, r: c.right, b: c.bottom })) out.male.push(dove + ': coperto da «' + k.textContent.trim().slice(0, 24) + '»'); });
      if (b.classList.contains('tt-child')) [...b.parentElement.querySelectorAll(':scope>.tt-travel')].forEach(k => { const c = k.getBoundingClientRect(); if (tocca(m.q, { l: c.left, t: c.top, r: c.right, b: c.bottom })) out.male.push(dove + ': coperto dalla targhetta «' + k.textContent.trim().slice(0, 24) + '»'); });
      out.voci.push({ nome, di, intero: m.intero, righe: m.righe, piedi: !!m.piedi, px: m.px, w: Math.round(q.width), h: Math.round(q.height), sotto, dentro: b.classList.contains('tt-child'), t: q.top, l: q.left, r: q.right, b: q.bottom });
    });
    /* le strisce dei tragitti: i minuti, tutti e in vista */
    [...g.querySelectorAll('.tt-travel')].concat(g.closest('.tt-col') ? [] : [...document.querySelectorAll('#ttBody .tt-hotel-travel')]).forEach(k => {
      const q = k.getBoundingClientRect(), dove = `striscia (giorno ${di + 1}, ${Math.round(q.width)}×${Math.round(q.height)}) «${k.textContent.replace(/\s+/g, ' ').trim().slice(0, 50)}»`;
      const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT); let n, min = null;
      while ((n = w.nextNode())) { const m = /\d+\s?(min|['’′])/.exec(n.data); if (m && !n.parentElement.closest('.tt-via')) { const x = document.createRange(); x.setStart(n, m.index); x.setEnd(n, m.index + m[0].length); min = { t: m[0], q: x.getBoundingClientRect(), T: taglio(n.parentElement, k) }; break; } }
      const mostra = /tt-travel-(skip|toggle)/.test(k.className);
      let visti = false;
      if (min) { const x = min.q, T = min.T, f = 1.5; visti = x.width > 4 && x.left >= Math.max(T.l, q.left) - f && x.right <= Math.min(T.r, q.right) + f && x.top >= Math.max(T.t, q.top) - V && x.bottom <= Math.min(T.b, q.bottom) + V; }
      if (!mostra && !visti) out.male.push(dove + ': i minuti non si vedono');
      const t = guarda(k, k); t.male.forEach(x => out.male.push(`${dove}: ${x}`));
      if (/non necessario|not needed|no necesario|pas nécessaire|não necessário/i.test(k.textContent)) out.male.push(dove + ': «non necessario» sulla striscia');
      out.strisce.push({ t: k.textContent.replace(/\s+/g, ' ').trim(), min: min && min.t, visti, mostra, di, w: Math.round(q.width), h: Math.round(q.height), tasto: k.tagName === 'BUTTON', nome: k.getAttribute('aria-label') || '' });
    });
  });
  if (document.documentElement.scrollWidth > innerWidth + 1) out.male.push('la pagina scorre di lato');
  document.querySelectorAll('#ttBody .tt-col-t button').forEach(b => guarda(b, b).male.concat(guarda(b, b).intero ? [] : ['non intero']).forEach(x => out.male.push(`titolo «${b.textContent}»: ${x}`)));
  return out;
};
const v = (m, nome) => m.voci.find(x => x.nome === nome);

/* una giornata al parco, con le attivita' dentro: due di seguito, una
   attaccata all'altra, e due insieme */
function conDentro(da) {
  const V = viaggioAffiancate(da), b = V.days[1].activities[0], n = (id, name, time, timeEnd, lat, lng, x = {}) => Object.assign({}, b, { id, name, time, timeEnd, lat, lng, who: [1, 2, 3, 4, 5, 6], notes: '' }, x);
  V.days[1].activities = [n(901, 'Parco di Ueno', '09:00', '17:00', 35.7148, 139.7737),
    n(902, 'Museo nazionale di Tokyo', '09:45', '11:30', 35.7188, 139.7765, { parentId: 901 }), n(903, 'Pranzo al chiosco', '12:00', '13:00', 35.7130, 139.7720, { parentId: 901 }),
    n(904, 'Zoo di Ueno', '13:00', '15:00', 35.7165, 139.7710, { parentId: 901 }), n(905, 'Santuario Toshogu', '13:30', '14:30', 35.7155, 139.7700, { parentId: 901 }),
    n(906, 'Ameya-Yokocho', '17:30', '18:15', 35.7100, 139.7745, { booking: { needed: true, done: false }, type: 'indoor' })];
  return V;
}

(async () => {
  const motori = [];
  try { motori.push({ nome: 'WebKit', b: await apriWebKit(), opz: { deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' }, http: true }); } catch (e) {
    ok('WebKit', !process.env.PROVE_TUTTE, 'saltata: WebKit non è installato (npx playwright install webkit)' + (process.env.PROVE_TUTTE ? ' — e qui non si può saltare' : ''));
  }
  motori.push({ nome: 'Chromium', b: await apriBrowser(), opz: { deviceScaleFactor: 2, isMobile: true, hasTouch: true }, http: false });
  const file = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
  const srv = await serverFinti({ html: fs.readFileSync(file, 'utf8') });

  for (const M of motori) {
    const N = s => `${M.nome}, ${s}`;
    const ferma = p => p.waitForFunction(() => { const a = document.querySelector('.page.active'); return a && !a.getAnimations().some(x => x.playState === 'running' || x.pending) && !new DOMMatrix(getComputedStyle(a).transform).f; }, null, { timeout: 15000 });
    const apri = async (giorno, giorni, o = {}) => {
      const p = await apriPagina(M.b, Object.assign({ viaggi: [o.viaggio || viaggioAffiancate()], errori, chiave: 'griglia-' + Math.random(), larghezza: 390, altezza: 844, attesa: 400,
        opzioni: Object.assign({}, M.opz, o.opzioni), indirizzo: M.http ? srv.app + '/Index%202.1.html' : APP }, o.pagina));
      await p.evaluate(n => { localStorage.setItem('geppgo2_scorri_visto', '1'); app.settings.ttVista = 'griglia'; app.settings.ttGiorni = n; openTimetable(); }, giorni);
      await vai(p, giorno, giorni);
      return p;
    };
    const vai = async (p, g, n) => { await p.evaluate(([g, n]) => { if (n) app.settings.ttGiorni = n; openDay(g); }, [g, n]); await ferma(p); await p.waitForTimeout(350); };
    const leggi = p => p.evaluate(LEGGI);
    const scorri = async (p, y) => { await p.evaluate(y => { ttLascia(); const s = document.querySelector('.scroll'); s.scrollTop = y === 'fine' ? 1e6 : y; }, y); await p.waitForTimeout(300); };
    /* i pixel di una striscia verticale: per ogni riga il contrasto piu' alto
       con la carta */
    const contrasti = async (p, q) => {
      const img = (await p.screenshot({ clip: { x: q.x, y: q.y, width: q.w, height: q.h } })).toString('base64');
      return p.evaluate(async src => {
        const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode();
        const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data, lum = (r, g, b) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
        const prova = document.createElement('i'); prova.style.color = 'var(--paper)'; document.body.appendChild(prova); const carta = getComputedStyle(prova).color.match(/[\d.]+/g).slice(0, 3).map(Number); prova.remove();
        const L = lum(...carta), righe = [];
        for (let y = 0; y < c.height; y++) { let max = 1; for (let k = 0; k < c.width; k++) { const j = (y * c.width + k) * 4, l = lum(d[j], d[j + 1], d[j + 2]); max = Math.max(max, (Math.max(l, L) + .05) / (Math.min(l, L) + .05)); } righe.push(max); }
        return righe;
      }, img);
    };

    // ══ 1. la linea fra i giorni ══════════════════════════════════════════
    if (fare(1)) for (const tema of ['chiaro', 'scuro']) await prova(N('1'), async () => {
      const p = await apri(1, 2, { pagina: { tema } });
      for (const n of [2, 3]) {
        await vai(p, 1, n); const detto = [], male = [];
        for (const y of [0, 330, 'fine']) {
          await scorri(p, y);
          const q = await p.evaluate(() => {
            const col = [...document.querySelectorAll('#ttBody .tt-col')].map(e => e.getBoundingClientRect()), nav = [...document.querySelectorAll('.nav-item')].map(e => e.getBoundingClientRect()).filter(x => x.width), tit = [...document.querySelectorAll('#ttBody .tt-col-t')].map(e => e.getBoundingClientRect());
            const testa = document.getElementById('ttTestata').getBoundingClientRect();
            return { x: col.slice(1).map((c, i) => [col[i].right, c.left]), alto: Math.max(testa.bottom + 1, Math.min(...tit.map(t => t.top))), basso: Math.min(innerHeight, nav.length ? Math.min(...nav.map(x => x.top)) - 14 : innerHeight, ...col.map(c => c.bottom)), titoli: [Math.min(...tit.map(t => t.top)), Math.max(...tit.map(t => t.bottom))] };
          });
          if (q.x.length !== n - 1) { male.push(`${q.x.length + 1} colonne invece di ${n}`); break; }
          for (const [a, b] of q.x) {
            const c = await contrasti(p, { x: Math.floor(a) - 1, y: Math.ceil(q.alto), w: Math.ceil(b - a) + 3, h: Math.floor(q.basso - q.alto) }), si = c.filter(k => k >= 3).length / c.length;
            detto.push(`${Math.round(si * 100)}% di ${Math.floor(q.basso - q.alto)} px`); if (si < .985) male.push(`scorso ${y}: la linea c'è solo sul ${Math.round(si * 100)}% dell'altezza (contrasto più alto ${Math.max(...c).toFixed(1)})`);
          }
        }
        ok(N(`1. tema ${tema}, con ${n} giorni una linea divide un giorno dall'altro per tutta l'altezza, titoli compresi`), !male.length, male.slice(0, 3).join(' | ') || detto.join(', '));
      }
      await p.close();
    });

    // ══ 2. il giorno e la data restano in vista ═══════════════════════════
    if (fare(2)) await prova(N('2'), async () => {
      const p = await apri(1, 2);
      for (const n of [2, 3]) {
        await vai(p, 1, n); const male = []; let nomi = null, fermi = 0;
        for (const y of [0, 200, 420, 700, 'fine']) {
          await scorri(p, y);
          const t = await p.evaluate(() => {
            const H = document.getElementById('ttTestata').getBoundingClientRect(), s = document.querySelector('.scroll').scrollTop;
            return { s, H: H.bottom, tit: [...document.querySelectorAll('#ttBody .tt-col-t')].map(e => { const q = e.getBoundingClientRect(), b = e.querySelector('button'), c = b.getBoundingClientRect(), h = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2), f = getComputedStyle(e).backgroundColor; return { t: b.innerText.replace(/\s+/g, ' ').trim(), voce: b.getAttribute('aria-label') || '', top: q.top, suo: e.closest('.tt-col').getBoundingClientRect().top, su: b.contains(h), fondo: !/^rgba\(.*, 0\)$|^transparent$/.test(f), di: +e.closest('.tt-col').dataset.di, ok: b.scrollWidth <= b.clientWidth + 1 }; }) };
          });
          nomi = t.tit;
          t.tit.forEach(x => {
            if (!x.su) male.push(`scorso ${Math.round(t.s)}: «${x.t}» non si vede`);
            /* al suo posto finche' non arriva alla testata, poi fermo li' sotto */
            const sotto = x.suo < t.H; if (sotto) fermi++;
            if (Math.abs(x.top - (sotto ? t.H : x.suo)) > 2) male.push(`scorso ${Math.round(t.s)}: «${x.t}» a ${Math.round(x.top)}, la testata finisce a ${Math.round(t.H)}`);
            if (sotto && !x.fondo) male.push(`scorso ${Math.round(t.s)}: sotto «${x.t}» si vedono le tappe`);
          });
        }
        const atteso = await p.evaluate(n => [1, 2, 3].slice(0, n).map(i => { const d = new Date(T().days[i].date); return ['weekday', 'day', 'month'].map(k => d.toLocaleDateString('it-IT', k === 'weekday' ? { weekday: 'short' } : k === 'day' ? { day: 'numeric' } : { month: 'short' })).join(' '); }), n);
        ok(N(`2. con ${n} giorni, sopra ogni colonna il giorno e la data restano fermi sotto la testata mentre si scorre`), !male.length && fermi >= 3 * n && J(nomi.map(x => x.t)) === J(atteso) && nomi.every(x => x.ok && /novembre|dicembre|gennaio|ottobre|\w{4,}/.test(x.voce)), male.slice(0, 3).join(' | ') || J(nomi.map(x => x.t)));
      }
      /* il titolo e' un tasto: apre quel giorno */
      await scorri(p, 400); const q = await p.evaluate(() => { const c = document.querySelectorAll('#ttBody .tt-col-t button')[1].getBoundingClientRect(); return { x: c.left + c.width / 2, y: c.top + c.height / 2 }; });
      await p.mouse.click(q.x, q.y); await p.waitForTimeout(500);
      ok(N('2. … e toccandone uno si apre quel giorno'), await p.evaluate(() => ttDay) === 2, String(await p.evaluate(() => ttDay)));
      await p.close();
    });

    // ══ 3. i nomi ═════════════════════════════════════════════════════════
    if (fare(3)) await prova(N('3'), async () => {
      const p = await apri(1, 1, { pagina: { larghezza: 440, altezza: 900 } });
      /* quelli della richiesta, con 1, 2 e 3 giorni, sull'iPhone grande e su quello normale */
      const INTERI = ['Fujiyoshida', 'Disneysea', 'Cena a Shinjuku', 'Monte Takao e il tempio Yakuo-in', 'Museo Mori', 'Shopping a Ginza', 'Izakaya di Omoide Yokocho'];
      for (const w of [440, 390]) {
        await p.setViewportSize({ width: w, height: 900 }); const male = [], detto = [];
        for (const n of [1, 2, 3]) {
          for (const g of n === 1 ? [1, 2] : [1]) {
            await vai(p, g, n); const m = await leggi(p); m.male.forEach(x => male.push(`${n} giorni, ${x}`));
            INTERI.concat(n < 3 ? ['Colazione da Bills', 'Pranzo a Roppongi'] : []).forEach(x => { const e = v(m, x); if (e && !e.intero) male.push(`${n} giorni: «${x}» non è intero (${e.w}×${e.h})`); });
            ['Fujiyoshida', 'Disneysea'].forEach(x => { const e = v(m, x); if (e) detto.push(`${n}: ${x} ${e.w} px${e.piedi ? ' in piedi' : ''} ${e.px}`); });
          }
        }
        ok(N(`3. a ${w} px, con 1, 2 e 3 giorni, «Fujiyoshida», «Disneysea» e gli altri nomi si leggono interi`), !male.length, male.slice(0, 4).join(' | ') || detto.join(', '));
      }
      /* un nome lungo usa l'altezza del riquadro, uno basso sta in una riga coi puntini
         (lunghi tanto che i puntini ci siano con qualunque carattere) */
      await p.evaluate(() => { const d = T().days[1], a = d.activities; a[0].name = 'Fujiyoshida e la pagoda Chureito al tramonto coi ciliegi in fiore'; a[2].name = 'Cena a Shinjuku con la famiglia Yamamoto e gli amici di Osaka, di Kyoto e di Kobe, venuti apposta in treno'; a[2].timeEnd = '23:25'; });
      await p.setViewportSize({ width: 390, height: 900 }); await vai(p, 1, 1); const m = await leggi(p), L = m.voci[0], B = m.voci.find(x => /^Cena a Shinjuku con/.test(x.nome));
      ok(N('3. un nome lungo va a capo fra le parole e usa l\'altezza del riquadro'), L && L.intero && L.righe >= 3 && !m.male.length, J([L, m.male.slice(0, 3)]));
      ok(N('3. … e in un riquadro basso è una riga sola, intera, coi puntini'), B && !B.intero && B.righe === 1 && B.h <= 32, J(B));
      await p.close();
    });

    // ══ 4. i minuti dello spostamento ═════════════════════════════════════
    if (fare(4)) await prova(N('4'), async () => {
      const p = await apri(1, 1); const male = [], detto = [];
      for (const n of [1, 2, 3]) for (const g of [1, 3]) {
        await vai(p, g, n); const m = await leggi(p); m.male.filter(x => /^striscia/.test(x)).forEach(x => male.push(`${n} giorni: ${x}`));
        const s = m.strisce.filter(x => !x.mostra); if (!s.length) male.push(`${n} giorni, giorno ${g + 1}: nessuna striscia`);
        s.forEach(x => { if (!x.tasto || !/\d+ min/.test(x.nome)) male.push(`${n} giorni: «${x.t}» senza il suo nome per VoiceOver (${x.nome})`); }); detto.push(`${n}g: ${s.length}`);
      }
      ok(N('4. nelle strisce dello spostamento i minuti si leggono sempre, con 1, 2 e 3 giorni'), !male.length, male.slice(0, 4).join(' | ') || detto.join(', '));
      /* «Non necessario» sta nel foglio del mezzo, da qualunque striscia */
      for (const n of [1, 3]) {
        await vai(p, 1, n);
        const premi = async (testo, k = 0) => { const q = await p.evaluate(([t, k]) => { const e = [...document.querySelectorAll('#ttBody .ttgrid .tt-travel')].filter(x => new RegExp(t).test(x.textContent))[k]; if (!e) return null; e.scrollIntoView({ block: 'center' }); const c = e.getBoundingClientRect(); return { x: c.left + c.width / 2, y: c.top + c.height * .8 }; }, [testo, k]); if (!q) throw new Error('nessuna striscia «' + testo + '»'); await p.waitForTimeout(250); await p.mouse.click(q.x, q.y); await p.waitForTimeout(450); };
        const prima = (await leggi(p)).strisce.map(x => x.t);
        await premi('min|′'); /* coi mezzi proposti da soli la striscia stretta dice «≈23′» */ const foglio = await p.evaluate(() => ({ su: document.getElementById('mMezzo').classList.contains('active'), voci: [...document.querySelectorAll('#mezziLista .mezzo-voce')].map(x => x.textContent) }));
        if (foglio.su) await p.evaluate(() => document.querySelector('#mezziLista .mezzo-salta').click()); await p.waitForTimeout(500);
        const dopo = (await leggi(p)).strisce; await premi('Mostra il tragitto'); await p.waitForTimeout(300); const poi = (await leggi(p)).strisce.map(x => x.t);
        ok(N(`4. … con ${n} ${n > 1 ? 'giorni' : 'giorno'} toccando la striscia si sceglie il mezzo o «Non necessario», e «Mostra il tragitto» la rimette`), foglio.su && foglio.voci.some(x => /^Non necessario/.test(x)) && dopo.filter(x => /Mostra il tragitto/.test(x.t)).length === 1 && J(poi) === J(prima), J([foglio.su, dopo.map(x => x.t).slice(0, 4)]));
      }
      await p.close();
    });

    // ══ 5. la pioggia ═════════════════════════════════════════════════════
    if (fare(5)) await prova(N('5'), async () => {
      /* piove il terzo giorno e oggi; asciutto (e basta) il secondo e l'ottavo */
      const bagnato = (V, k) => { V.days.forEach((d, i) => { V.weather[d.date] = { code: k.includes(i) ? 63 : 3, tempMax: 14, tempMin: 6, precipitation: k.includes(i) ? 14 : i === 1 ? 0 : i === 7 ? .2 : 2 }; }); return V; };
      const avviso = p => p.evaluate(() => ({ t: document.getElementById('dayRainTip').innerText.replace(/\s+/g, ' ').trim(), h: document.getElementById('dayRainTip').getBoundingClientRect().height }));
      const conclusa = async (da, dico) => { const p = await apri(2, 1, { viaggio: bagnato(viaggioProgramma(da, { stato: 'closed' }), [2, 5]) }), a = await avviso(p); await vai(p, 5); const b = await avviso(p); ok(N('5. ' + dico), !a.t && !b.t, J([a, b])); await p.close(); };
      await conclusa(-40, 'in un viaggio concluso nessun avviso di pioggia');
      await conclusa(3, '… nemmeno se è stato concluso a mano prima di partire');
      const V = bagnato(viaggioProgramma(-5), [2, 5]), p = await apri(2, 1, { viaggio: V }), ieri = await avviso(p); await vai(p, 5); const oggi = await avviso(p);
      ok(N('5. in un viaggio in corso, in un giorno già passato nessun avviso'), !ieri.t, ieri.t);
      const giusto = await p.evaluate(() => new Date(T().days[7].date).toLocaleDateString('it-IT', { weekday: 'long' }));
      ok(N('5. … oggi sì, e il giorno asciutto che propone deve ancora venire (non il secondo giorno, già passato)'), /Alternative al coperto/.test(oggi.t) && new RegExp('Sposta a [^·]*' + giusto, 'i').test(oggi.t), `${oggi.t} · atteso ${giusto}`);
      /* gli scambi di tappe fra due giorni, e il consiglio nel foglio della tappa */
      const altro = await p.evaluate(() => { const t = T(), passato = findRainSwaps(t, 2).length, s = findRainSwaps(t, 5); openActDetail(2, t.days[2].activities[0].id); updateAdWx(); return { passato, giorni: s.map(x => x.inDay), wx: document.getElementById('adWx').innerText }; });
      ok(N('5. … e nemmeno gli scambi di tappe o il foglio della tappa propongono di cambiare un giorno passato'), altro.passato === 0 && altro.giorni.every(j => j > 5) && !/asciutto|coperto/.test(altro.wx), J(altro));
      await p.close();
    });

    // ══ 6. allungare e accorciare ═════════════════════════════════════════
    if (fare(6)) await prova(N('6'), async () => {
      const p = await apri(4, 2); const tira = async (id, quarti, prima) => {
        const q = await p.evaluate(id => { const e = document.querySelector(`#ttBody [data-id="${id}"]`); e.scrollIntoView({ block: 'center' }); const c = e.querySelector('.tszr').getBoundingClientRect(); return { x: c.left + c.width / 2, y: c.top + c.height / 2, H: TT_H }; }, id);
        const dy = quarti / 4 * q.H; await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.waitForTimeout(40);
        for (let i = 1; i <= 6; i++) { await p.mouse.move(q.x, q.y + dy * i / 6); await p.waitForTimeout(20); }
        await prima(); await p.mouse.up(); await p.waitForTimeout(700);
      };
      await p.evaluate(() => { T().days[4].activities.find(a => a.id === 43).name = 'Uniqlo Ginza e il negozio di stoviglie di Kappabashi coi coltelli da sushi e le ciotole'; openDay(4); }); await p.waitForTimeout(400);
      const prima = v(await leggi(p), 'Uniqlo Ginza e il negozio di stoviglie di Kappabashi coi coltelli da sushi e le ciotole'); let durante, basso;
      await tira(43, 6, async () => { const m = await leggi(p); durante = [m.voci.find(x => /^Uniqlo/.test(x.nome)), m.male]; });
      const m1 = await leggi(p), dopo = m1.voci.find(x => /^Uniqlo/.test(x.nome));
      ok(N('6. allungando una tappa il nome prende le righe in più, già mentre la si tira'), prima && !prima.intero && durante[0].h > prima.h && durante[0].righe > prima.righe && !durante[1].length && dopo.righe >= durante[0].righe && !m1.male.length, J([prima, durante, dopo]));
      await tira(43, -8, async () => { const m = await leggi(p); basso = [m.voci.find(x => /^Uniqlo/.test(x.nome)), m.male]; });
      const m2 = await leggi(p), corto = m2.voci.find(x => /^Uniqlo/.test(x.nome));
      ok(N('6. … e accorciandola si stringe senza righe tagliate'), basso[0].h < prima.h && !basso[1].length && corto && !m2.male.length, J([basso, corto, m2.male.slice(0, 2)]));
      await p.close();
    });

    // ══ 7. la notte ═══════════════════════════════════════════════════════
    if (fare(7)) await prova(N('7'), async () => {
      const p = await apri(4, 1);
      for (const n of [1, 2]) {
        await vai(p, 4, n); await scorri(p, 0); const m = await leggi(p), ram = v(m, 'Ramen di mezzanotte'), kar = m.voci.find(x => x.di === 4 && /Karaoke/.test(x.nome));
        const g = await p.evaluate(() => { const q = document.querySelector('#ttBody .ttgrid').getBoundingClientRect(); return { t: q.top, ore: [...document.querySelectorAll('#ttBody .ttgrid')][0].querySelector('.tt-line span').textContent, testa: document.getElementById('ttTestata').getBoundingClientRect().bottom }; });
        ok(N(`7. con ${n} ${n > 1 ? 'giorni' : 'giorno'}, una tappa alle 00:30 sta nella griglia, che comincia da 00, accanto a quella che continua da ieri`), ram && kar && g.ore === '00' && ram.t >= g.t - 1 && ram.t > g.testa - 1 && (ram.l >= kar.r - 1 || kar.l >= ram.r - 1) && !m.male.length, J([g, ram, kar, m.male.slice(0, 2)]));
      }
      await p.close();
    });

    // ══ 8. le attivita' dentro una tappa ══════════════════════════════════
    if (fare(8)) await prova(N('8'), async () => {
      const p = await apri(1, 1, { viaggio: conDentro(-40) }), male = [], detto = [];
      for (const n of [1, 2]) {
        await vai(p, 1, n); const m = await leggi(p); m.male.forEach(x => male.push(`${n} giorni, ${x}`));
        ['Parco di Ueno', 'Museo nazionale di Tokyo', 'Pranzo al chiosco', 'Zoo di Ueno', 'Santuario Toshogu'].forEach(x => { const e = v(m, x); if (!e || !e.intero) male.push(`${n} giorni: «${x}» ${e ? 'non è intero (' + e.w + '×' + e.h + ')' : 'manca'}`); });
        const z = v(m, 'Zoo di Ueno'), s = v(m, 'Santuario Toshogu'); if (z && s && !(z.r <= s.l + 1 || s.r <= z.l + 1)) male.push(n + ' giorni: zoo e santuario, alla stessa ora, si coprono');
        detto.push(m.voci.filter(x => x.dentro).map(x => x.sotto).filter(Boolean).join(' · '));
      }
      ok(N('8. le attività dentro una tappa hanno il nome intero, quelle alla stessa ora stanno affiancate, e la targhetta della strada non copre niente'), !male.length, male.slice(0, 4).join(' | ') || detto.join(' / '));
      await p.close();
    });

    // ══ 9. le lingue, le misure, i temi ═══════════════════════════════════
    if (fare(9)) await prova(N('9'), async () => {
      const guasti = []; let viste = 0;
      for (const [i, lingua] of ['it', 'en', 'es', 'fr', 'pt'].entries()) {
        const tema = i % 2 ? 'scuro' : 'chiaro', p = await apri(1, 1, { pagina: { lingua, tema, larghezza: 320, altezza: 760 } });
        /* in WebKit, che e' piu' lento, le misure degli iPhone e una larga */
        for (const w of M.nome === 'Chromium' ? [320, 360, 390, 430, 440, 820, 1280] : [320, 390, 430, 1280]) {
          await p.setViewportSize({ width: w, height: w > 700 ? 900 : 760 }); await p.waitForTimeout(300);
          for (const [n, gg] of [[1, [1, 2, 3, 4]], [2, [1, 3]], [3, [1, 4]]]) for (const g of gg) {
            await p.evaluate(([n, g]) => { app.settings.ttGiorni = n; openDay(g); }, [n, g]); await p.waitForTimeout(170); viste++;
            const m = await leggi(p); if (m.giorni !== n) guasti.push(`${lingua} ${w}: ${m.giorni} griglie invece di ${n}`);
            m.male.forEach(x => guasti.push(`${lingua} ${w} ${tema} ${n} giorni: ${x}`));
          }
        }
        await p.close();
      }
      ok(N(`9. in cinque lingue, da 320 a 440 px e sullo schermo largo, nei due temi (${viste} griglie): niente tagliato a metà, niente coperto, i minuti sempre in vista`), !guasti.length, guasti.length ? guasti.length + ': ' + guasti.slice(0, 6).join(' | ') : '');
    });

    // ══ 10. axe ═══════════════════════════════════════════════════════════
    if (fare(10)) for (const tema of ['chiaro', 'scuro']) await prova(N('10'), async () => {
      const p = await apri(1, 1, { pagina: { tema } }), male = []; await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      for (const [n, g] of [[1, 1], [1, 3], [2, 1], [3, 3]]) {
        await vai(p, g, n);
        (await p.evaluate(async () => (await axe.run('#mDay', { resultTypes: ['violations'] })).violations.filter(x => ['serious', 'critical'].includes(x.impact)).map(x => `${x.id}: ${x.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')}`))).forEach(x => male.push(`${n} giorni, giorno ${g + 1}: ${x}`));
      }
      ok(N(`10. axe, tema ${tema}: niente di grave nella griglia con 1, 2 e 3 giorni`), !male.length, male.slice(0, 4).join(' | '));
      await p.close();
    });
  }

  ok('11. nessun errore in pagina', !errori.length, errori.slice(0, 4).join(' | '));
  for (const M of motori) await M.b.close();
  await srv.chiudi();
  console.log(r.join('\n'));
  const male = r.filter(x => x.startsWith(' FALLITO')).length;
  console.log(`\n${r.length - male}/${r.length} passati`);
  process.exit(male ? 1 : 0);
})();
