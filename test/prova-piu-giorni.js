/* ELENCO: DUE E TRE GIORNI AFFIANCATI (23 dicembre 2026).
   Li aveva solo la griglia. Nell'elenco, come un iPhone da 390 × 844:
   1. «1 | 2 | 3»: con un giorno l'elenco di sempre; la scelta resta dopo aver
      chiuso l'app, e' del telefono (non passa dal cloud) e non e' quella della
      griglia; sotto i 360 px al massimo due;
   2. colonne con le stesse ore a sinistra, una linea fra un giorno e l'altro,
      e il giorno con la data sempre a vista scorrendo;
   3. le schede compatte: il bordo del tipo, l'orario, il nome intero su piu'
      righe, alte in proporzione alla durata, mai sotto i 44 px;
   4. una tappa si trascina da un giorno all'altro, coi passi di cinque
      minuti, e con lei le attivita' che ha dentro; la colonna d'arrivo si
      accende, la pagina resta ferma a ogni fotogramma per due secondi,
      «Annulla» la riporta; check-in e check-out no, e si dice perche';
   5. due telefoni con lo stesso viaggio (test/nuvola-finta.js): la tappa
      spostata di giorno col dito arriva all'altro in un giorno solo; e se
      intanto l'altro, senza rete, cambia la stessa tappa o un'altra, restano
      le modifiche di tutti e due;
   6. un'ora libera sotto uno dei giorni aggiunge li'; il titolo di un giorno
      lo sceglie; strisciando si va ai giorni dopo;
   7. il gruppo che si divide: le tappe affiancate, o in fila dove i nomi non
      ci stanno; la mezzanotte; il giorno vuoto; le tappe senza orario;
   8. cinque lingue, da 320 a 430 px e larga, due temi: nomi interi, niente
      fuori ne' coperto; axe;
   9. nessun errore in pagina.
   `node test/prova-piu-giorni.js 2 4` fa solo la 2 e la 4. */
const fs = require('fs');
const path = require('path');
const { apriBrowser, apriWebKit, APP, RADICE } = require('./browser');
const { serverFinti } = require('./rete-finta');
const { apriPagina } = require('./schermate');
const { viaggioProgramma, viaggioAffiancate } = require('./viaggio-programma');
const { dito, spia, guarda, leggi, ferma, dico } = require('./dito');
const { Nuvola, SUPA_FINTO } = require('./nuvola-finta');

const r = [], errori = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (nome, f) => { try { await f(); } catch (e) { ok(nome + ' — si è fermata', false, String((e && e.message) || e).split('\n')[0].slice(0, 240)); } };
const J = JSON.stringify;
const min = s => +s.slice(0, 2) * 60 + +s.slice(3, 5);

/* ── quello che si vede nei giorni affiancati, e quello che non va ───────── */
const LEGGI = () => {
  const ri = e => { const q = e.getBoundingClientRect(); return { l: q.left, r: q.right, t: q.top, b: q.bottom, w: q.width, h: q.height }; }, male = [];
  const tab = document.querySelector('#ttBody .pl-tabella'); if (!tab) return { manca: true, male: ['non ci sono colonne'], voci: [], cols: [], ore: [], titoli: [] };
  const t = T(), dentro = (x, y, d = .8) => x.l >= y.l - d && x.r <= y.r + d && x.t >= y.t - d && x.b <= y.b + d;
  const cols = [...tab.querySelectorAll('.pl-col')].map(c => ({ di: +c.dataset.di, q: ri(c), linea: getComputedStyle(c).borderLeftStyle === 'solid' ? parseFloat(getComputedStyle(c).borderLeftWidth) : 0 }));
  const titoli = [...document.querySelectorAll('#ttBody .pl-titoli .tt-col-t')].map(h => ({ t: h.textContent.replace(/\s+/g, ' ').trim(), nome: h.querySelector('button').getAttribute('aria-label'), q: ri(h), scelto: h.classList.contains('scelta') }));
  const voci = [...tab.querySelectorAll('.pl-voce[data-id], .pl-voce.pl-ieri, .pl-voce-libera')].map(li => {
    const c = li.querySelector('.pl-scheda'), n = li.querySelector('.pl-nome'), q = li.querySelector('.pl-quando'), col = li.closest('.pl-col'), k = ri(c), g = document.createRange(), cs = getComputedStyle(n), di = +col.dataset.di, a = t.days[di].activities.find(x => String(x.id) === li.dataset.id);
    g.selectNodeContents(n); const righe = [...g.getClientRects()], nome = n.textContent, chi = `${nome} (giorno ${di + 1})`;
    const tn = { l: Math.min(...righe.map(x => x.left)), r: Math.max(...righe.map(x => x.right)), t: Math.min(...righe.map(x => x.top)), b: Math.max(...righe.map(x => x.bottom)) };
    if (!dentro(tn, k, 1.2)) male.push(`«${chi}» esce dalla sua scheda (${Math.round(tn.l)}…${Math.round(tn.r)} in ${Math.round(k.l)}…${Math.round(k.r)}, ${Math.round(tn.b)} su ${Math.round(k.b)})`);
    if (/…$/.test(nome) || cs.webkitLineClamp !== 'none' && cs.webkitLineClamp || n.scrollHeight > n.clientHeight + 2 && cs.overflowY === 'hidden') male.push(`«${chi}» è tagliato`);
    if (parseFloat(cs.fontSize) < 12) male.push(`«${chi}» a ${cs.fontSize}`);
    if (k.h < 43.5) male.push(`«${chi}» alta ${k.h}`);
    if (k.l < ri(col).l - .6 || k.r > ri(col).r + .6) male.push(`«${chi}» esce dal suo giorno`);
    /* i pezzi della scheda: nessuno esce, nessuno si taglia */
    li.querySelectorAll('.pl-quando,.pl-sotto,.pl-chi,.pl-et,.pl-figlio').forEach(e => { const x = ri(e); if (x.w && (x.l < k.l - 1 || x.r > k.r + 1 || x.b > k.b + 1.2)) male.push(`«${chi}»: ${e.className} esce`); });
    return { id: li.dataset.id || '', nome, di, quando: q ? q.textContent : '', q: k, bordo: cs && getComputedStyle(c).borderLeftColor, tipo: getComputedStyle(c).getPropertyValue('--pl-c').trim(), righe: new Set(righe.map(x => Math.round(x.top))).size, px: parseFloat(cs.fontSize), da: a && a.time ? tMin(a.time) : null, dur: a && a.time ? (tMin(a.timeEnd) || tMin(a.time) + 60) - tMin(a.time) : 0, fila: !!li.closest('.pl-fila'), libera: li.classList.contains('pl-voce-libera'), ieri: li.classList.contains('pl-ieri') };
  });
  /* nessuna scheda sopra un'altra */
  voci.forEach((a, i) => voci.slice(i + 1).forEach(b => { const w = Math.min(a.q.r, b.q.r) - Math.max(a.q.l, b.q.l), h = Math.min(a.q.b, b.q.b) - Math.max(a.q.t, b.q.t); if (w > 1.5 && h > 1.5) male.push(`«${a.nome}» e «${b.nome}» si coprono (${Math.round(w)}×${Math.round(h)})`); }));
  /* i tragitti: dentro il loro giorno, sopra la tappa a cui portano */
  tab.querySelectorAll('.pl-tratto > *').forEach(e => { const x = ri(e), c = ri(e.closest('.pl-col')); if (x.w && (x.l < c.l - 1 || x.r > c.r + 1)) male.push(`il tragitto «${e.textContent.replace(/\s+/g, ' ').trim()}» esce (${Math.round(x.l)}…${Math.round(x.r)} in ${Math.round(c.l)}…${Math.round(c.r)})`); });
  const ore = [...tab.querySelectorAll('.pl-h')].filter(x => x.textContent.trim()).map(x => { const q = x.getBoundingClientRect(); return { t: x.textContent.trim(), y: q.top + q.height / 2 }; }).sort((a, b) => a.y - b.y);
  /* da 00 a 24, senza buchi */
  let da = 0; ore.forEach(o => { const m = /^(\d\d)(?:–(\d\d))?$/.exec(o.t); if (!m) { male.push('ora «' + o.t + '»'); return; } if (m[1] === '24') return; if (+m[1] !== da) male.push(`dopo le ${da} c'è ${o.t}`); da = m[2] ? +m[2] : +m[1] + 1; }); if (da !== 24) male.push('le ore finiscono alle ' + da);
  if (document.scrollingElement.scrollWidth > innerWidth + 1 || document.querySelector('.scroll').scrollWidth > document.querySelector('.scroll').clientWidth + 1) male.push('la pagina scorre di lato');
  return { cols, titoli, voci, ore, male, testa: document.getElementById('ttTestata').getBoundingClientRect().bottom, giorno: ttDay };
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
    const apri = async (giorno = 1, n = 3, o = {}) => {
      const p = await apriPagina(M.b, Object.assign({ viaggi: [o.viaggio || viaggioProgramma(3)], errori, chiave: 'giorni-' + Math.random(), larghezza: 390, altezza: 844, attesa: 400,
        opzioni: Object.assign({}, M.opz, o.opzioni), indirizzo: M.http ? srv.app + '/Index%202.1.html' : APP }, o.pagina));
      await p.evaluate(([g, n]) => { localStorage.setItem('geppgo2_scorri_visto', '1'); if (n) app.settings.ttElGiorni = n; openTimetable(); openDay(g); }, [giorno, n]);
      await entrata(p); await p.waitForTimeout(400);
      await spia(p); p.d = await dito(p, M.nome);
      return p;
    };
    const vedi = p => p.evaluate(LEGGI);
    const premi = async (p, n) => { const q = await p.evaluate(n => { ttLascia(); const b = [...document.querySelectorAll('#ttBody .pl-giorni-n .seg-btn')].find(x => x.textContent.trim() === String(n)); if (!b) return null; b.scrollIntoView({ block: 'center' }); const q = b.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }, n); if (!q) throw new Error('non c\'è il tasto «' + n + '»'); await p.d.tocca(q.x, q.y); await p.waitForTimeout(500); };
    const carta = (p, id) => p.evaluate(id => { const c = document.querySelector(`#ttBody .pl-voce[data-id="${id}"] .pl-scheda`); if (!c) return null; const q = c.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, l: q.left, r: q.right, t: q.top, b: q.bottom, w: q.width, h: q.height, di: +(c.closest('.pl-col') || { dataset: {} }).dataset.di }; }, id);
    const porta = async (p, id, dove = 420) => { await p.evaluate(([id, dove]) => { ttLascia(); const c = document.querySelector(`#ttBody .pl-voce[data-id="${id}"] .pl-scheda`); document.querySelector('.scroll').scrollTop += c.getBoundingClientRect().top - dove; }, [id, dove]); await p.waitForTimeout(300); return carta(p, id); };
    const tieni = async (p, x, y) => { await p.d.giu(x, y); await p.waitForFunction(() => !!document.querySelector('#ttBody .presa'), null, { timeout: 4000 }).catch(() => {}); };
    const dove = (p, id) => p.evaluate(id => T().days.map((d, i) => { const a = d.activities.find(x => x.id === id); return a && `${i}: ${a.time}-${a.timeEnd || ''}`; }).filter(Boolean).join(' + '), id);
    const colonna = (p, di) => p.evaluate(di => { const q = document.querySelector(`#ttBody .pl-col[data-di="${di}"]`).getBoundingClientRect(); return q.left + q.width / 2; }, di);
    const annulla = async p => { await p.evaluate(() => document.getElementById('ttUndo').click()); await p.waitForTimeout(450); };
    const avvisi = p => p.evaluate(() => [...document.querySelectorAll('.toast')].map(x => x.textContent.replace(/\u00a0/g, ' ')).join(' | '));

    // ══ 1. «1 | 2 | 3» ════════════════════════════════════════════════════
    if (fare(1)) await prova(N('1'), async () => {
      const p = await apri(1, 0);
      const com = await p.evaluate(() => ({ linea: !!document.querySelector('#ttBody .pl-linea'), tab: !!document.querySelector('#ttBody .pl-tabella'), tasti: [...document.querySelectorAll('#ttBody .pl-giorni-n .seg-btn')].map(b => [b.textContent, b.getAttribute('aria-label'), b.getAttribute('aria-pressed'), Math.round(b.getBoundingClientRect().height)]) }));
      ok(N('1. con un giorno l\'elenco è quello di sempre, e c\'è «1 | 2 | 3»'), com.linea && !com.tab && com.tasti.map(x => x[0]).join('') === '123' && com.tasti[0][2] === 'true' && com.tasti[2][1] === '3 giorni', J(com));
      await premi(p, 3); let v = await vedi(p);
      ok(N('1. «3» ne affianca tre, dal giorno aperto'), v.cols.map(c => c.di).join() === '1,2,3' && v.titoli.length === 3 && v.giorno === 1, J(v.cols.map(c => c.di)));
      await premi(p, 2); v = await vedi(p); ok(N('1. … «2» due'), v.cols.map(c => c.di).join() === '1,2', J(v.cols.map(c => c.di)));
      await premi(p, 3); await p.reload(); await p.waitForFunction(() => typeof openTimetable === 'function' && !document.getElementById('bootSplash'), null, { timeout: 30000 });
      await p.evaluate(() => { openTimetable(); openDay(2); }); await p.waitForTimeout(700); v = await vedi(p);
      const imp = await p.evaluate(() => ({ el: app.settings.ttElGiorni, gr: app.settings.ttGiorni, cloud: IMP_CHIAVI.includes('ttElGiorni') }));
      ok(N('1. chiusa e riaperta l\'app, la scelta c\'è ancora: è del telefono, e non è quella della griglia'), v.cols.map(c => c.di).join() === '2,3,4' && imp.el === 3 && imp.gr !== 3 && !imp.cloud, J([v.cols.map(c => c.di), imp]));
      if (CR) {
        await p.setViewportSize({ width: 350, height: 740 }); await p.evaluate(() => { openDay(1); }); await p.waitForTimeout(500); v = await vedi(p);
        const t = await p.evaluate(() => [...document.querySelectorAll('#ttBody .pl-giorni-n .seg-btn')].map(b => b.textContent).join(''));
        ok(N('1. sotto i 360 px al massimo due'), v.cols.length === 2 && t === '12', J([v.cols.length, t]));
        await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => { openDay(1); }); await p.waitForTimeout(500);
        ok(N('1. … e tornando largo ne mostra ancora tre'), (await vedi(p)).cols.length === 3);
        await premi(p, 1); ok(N('1. «1» torna all\'elenco di sempre'), await p.evaluate(() => !!document.querySelector('#ttBody .pl-linea') && !document.querySelector('#ttBody .pl-tabella')));
      }
      await p.close();
    });

    // ══ 2. le ore, la linea, i titoli ═════════════════════════════════════
    if (fare(2)) await prova(N('2'), async () => {
      for (const n of [2, 3]) {
        const p = await apri(1, n), v = await vedi(p), male = [];
        v.voci.filter(x => /^\d\d:00/.test(x.quando) && !x.fila).forEach(x => { const o = v.ore.find(y => y.t === x.quando.slice(0, 2)); if (!o || Math.abs(o.y - x.q.t) > 9) male.push(`${x.nome}: ${Math.round(x.q.t)} e le ${x.quando.slice(0, 2)} a ${o && Math.round(o.y)}`); });
        const stesse = new Map(); v.voci.filter(x => x.da != null && !x.fila).forEach(x => { (stesse.get(x.da) || stesse.set(x.da, []).get(x.da)).push(x); });
        const storte = [...stesse.values()].filter(a => Math.max(...a.map(x => x.q.t)) - Math.min(...a.map(x => x.q.t)) > 1.5), confronti = [...stesse.values()].filter(a => new Set(a.map(x => x.di)).size > 1).length;
        ok(N(`2. ${n} giorni: le stesse ore a sinistra, e ogni tappa accanto alla sua`), !male.length && !storte.length && confronti >= 2 && !v.male.length, male.concat(v.male).slice(0, 4).join(' | ') || `${v.ore.map(o => o.t).join(' ')} · ${confronti} orari in comune`);
        ok(N(`2. … una linea sottile fra un giorno e l'altro, da cima a fondo`), v.cols.length === n && v.cols.slice(1).every(c => c.linea >= 1 && c.linea <= 2) && v.cols.every(c => c.q.h > 400), J(v.cols.map(c => [c.linea, Math.round(c.q.h)])));
        const testi = [];
        for (const y of [0, 500, 1200]) {
          await p.evaluate(y => { ttLascia(); document.querySelector('.scroll').scrollTop = y; }, y); await p.waitForTimeout(250); const s = await vedi(p);
          testi.push(s.titoli.every((h, i) => h.q.t >= -1 && h.q.b < 700 && Math.abs(h.q.l - s.cols[i].q.l) < 1.6 && Math.abs(h.q.r - s.cols[i].q.r) < 1.6) && (!y || s.titoli.every(h => Math.abs(h.q.t - s.testa) < 3)) && s.titoli.map(h => h.t).join() === v.titoli.map(h => h.t).join());
        }
        const visti = await p.evaluate(() => [...document.querySelectorAll('#ttBody .pl-titoli .tt-col-t button')].map(b => { const q = b.getBoundingClientRect(), e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !!e && b.contains(e); }));
        ok(N(`2. … e il giorno con la data sopra la sua colonna, a vista anche scorrendo`), v.titoli.length === n && visti.length === n && testi.every(Boolean) && visti.every(Boolean) && v.titoli.every(h => /[a-z]{3}/i.test(h.t) && /\d/.test(h.t)), J([testi, visti, v.titoli.map(h => h.t)]));
        await p.close();
      }
    });

    // ══ 3. le schede compatte ═════════════════════════════════════════════
    if (fare(3)) await prova(N('3'), async () => {
      for (const n of [2, 3]) {
        const p = await apri(1, n), v = await vedi(p);
        ok(N(`3. ${n} giorni a 390 px: ogni nome intero, a capo fra le parole, dentro la sua scheda`), v.voci.length >= 15 && !v.male.length && v.voci.some(x => x.righe >= n) && v.voci.every(x => x.px >= 12), v.male.slice(0, 4).join(' | ') || `${v.voci.length} schede, da ${Math.min(...v.voci.map(x => x.px))} px`);
        ok(N('3. … con l\'orario e il bordo del colore del tipo'), v.voci.filter(x => !x.libera).every(x => /^\d\d:\d\d/.test(x.quando)) && new Set(v.voci.map(x => x.bordo)).size >= 3 && v.voci.every(x => x.bordo !== 'rgba(0, 0, 0, 0)'), J([...new Set(v.voci.map(x => x.bordo))]));
        /* in proporzione: almeno 52 px l'ora, e chi dura di piu' e' piu' alta */
        const basse = v.voci.filter(x => x.da != null && !x.fila && !x.ieri && x.q.h < x.dur / 60 * 52 - 4), alt = d => { const a = v.voci.filter(x => x.dur === d && !x.fila); return a.length ? a.reduce((s, x) => s + x.q.h, 0) / a.length : 0; };
        ok(N('3. … alte in proporzione alla durata, mai sotto i 44 px'), !basse.length && alt(105) > alt(45) + 40 && alt(105) > alt(60), J([basse.map(x => [x.nome, x.dur, x.q.h]), 'media per 45, 60, 105 minuti', [45, 60, 105].map(d => Math.round(alt(d)))]));
        await p.close();
      }
    });

    // ══ 4. da un giorno all'altro ═════════════════════════════════════════
    if (fare(4)) await prova(N('4'), async () => {
      const p = await apri(1, 3), altre = () => p.evaluate(() => JSON.stringify(T().days.map(d => d.activities.filter(a => ![2002, 2005, 2006].includes(a.id)).map(a => [a.id, a.time, a.timeEnd])))), prima = await altre();
      const q = await porta(p, 2002), y = q.t + 16, x3 = await colonna(p, 2);
      await tieni(p, q.x, y); await p.d.porta(x3, y + 96, 10); await p.waitForTimeout(80);
      const m = await p.evaluate(() => { const e = document.querySelector('.pl-ora-dito'), g = document.querySelector('.pl-fantasma'), q = e && e.getBoundingClientRect(); return { eti: e ? e.innerText.split('\n').map(x => x.trim()).filter(Boolean) : [], q: q && { l: q.left, r: q.right, t: q.top, b: q.bottom }, qui: [...document.querySelectorAll('#ttBody .pl-col.qui')].map(c => +c.dataset.di), g: g && g.getBoundingClientRect().left }; });
      const g3 = await p.evaluate(() => ttGiornoLungo(T().days[2]));
      ok(N('4. trascinata nella colonna accanto: l\'etichetta dice il giorno e l\'ora nuova, e la colonna si accende'), m.eti[0] === g3 && m.eti[1] === '10:30 → 11:10' && m.qui.join() === '2' && m.q.l >= 0 && m.q.r <= 390 && m.q.b <= y + 96 - 34, J([m, g3]));
      await guarda(p); await p.d.su(); const f = await leggi(p, 2000);
      ok(N('4. lasciata, sta in quel giorno alle 11:10, una volta sola, e gli altri non si sono mossi'), await dove(p, 2002) === '2: 11:10-11:55' && await altre() === prima && (await carta(p, 2002)).di === 2, await dove(p, 2002));
      ok(N('4. … la pagina resta ferma per due secondi, e i giorni che si vedono sono gli stessi'), ferma(f) && (await vedi(p)).cols.map(c => c.di).join() === '1,2,3' && (await vedi(p)).giorno === 1, dico(f));
      ok(N('4. … con un messaggio solo, che dice dove'), f.barra === `Mercato di Nakamise spostata a ${g3} alle 11:10 · si accavalla con Tappa 3.3` && !f.toast, J([f.barra, f.toast]));
      await guarda(p); await annulla(p); const u = await leggi(p, 900);
      ok(N('4. «Annulla» la riporta nel suo giorno, al suo posto'), await dove(p, 2002) === '1: 10:30-11:15' && ferma(u) && (await p.evaluate(() => T().days[1].activities[1].id)) === 2002, await dove(p, 2002) + ' · ' + dico(u));
      /* il parco col te' dentro, al giorno prima (di qua) */
      await p.evaluate(() => { plPosa(); openDay(0); }); await p.waitForTimeout(600); const k = await porta(p, 2005, 380), x1 = await colonna(p, 0);
      await tieni(p, k.x, k.t + 16); await p.d.porta(x1, k.t + 16, 10); await p.waitForTimeout(80); await p.d.su(); await p.waitForTimeout(500);
      ok(N('4. una tappa con un\'attività dentro la porta con sé, alla stessa ora'), await dove(p, 2005) === '0: 15:45-17:30' && await dove(p, 2006) === '0: 16:15-16:45' && await p.evaluate(() => T().days[0].activities.find(a => a.id === 2006).parentId === 2005 && !!document.querySelector('#ttBody .pl-col[data-di="0"] .pl-figlio[data-figlio="2006"]')), J([await dove(p, 2005), await dove(p, 2006)]));
      await annulla(p); ok(N('4. … e «Annulla» le riporta tutte e due'), await dove(p, 2005) === '1: 15:45-17:30' && await dove(p, 2006) === '1: 16:15-16:45', J([await dove(p, 2005), await dove(p, 2006)]));
      /* il check-in segue le date dell'alloggio */
      await p.evaluate(() => plPosa()); const c = await porta(p, 5011, 420), x2 = await colonna(p, 1);
      await tieni(p, c.x, c.t + 14); await p.d.porta(x2, c.t + 14 + 24, 10); await p.waitForTimeout(80); await p.d.su(); await p.waitForTimeout(400);
      ok(N('4. il check-in in un altro giorno no, e l\'app dice perché'), /^0: 15:00/.test(await dove(p, 5011)) && /seguono le date dell'alloggio/.test(await avvisi(p)), J([await dove(p, 5011), await avvisi(p)]));
      const c2 = await carta(p, 5011); await p.d.giu(c2.x, c2.t + 14); await p.d.porta(c2.x, c2.t + 14 + 24, 6); await p.waitForTimeout(60); await p.d.su(); await p.waitForTimeout(400);
      ok(N('4. … ma nel suo giorno l\'ora si cambia'), /^0: 15:10/.test(await dove(p, 5011)), await dove(p, 5011));
      /* nella colonna stretta la maniglia e i tasti restano sullo schermo */
      await p.evaluate(() => plPosa()); const z = await porta(p, 2003, 380); await tieni(p, z.x, z.t + 14); await p.d.su(); await p.waitForTimeout(200);
      const a = await p.evaluate(() => { const ri = i => { const q = document.getElementById(i).getBoundingClientRect(); return { l: q.left, r: q.right, t: q.top, b: q.bottom }; }; return { m: ri('plManiglia'), t: ri('plTasti'), c: (q => ({ l: q.left, r: q.right, b: q.bottom }))(document.querySelector('.pl-voce.presa .pl-scheda').getBoundingClientRect()) }; });
      ok(N('4. … e con la scheda stretta la maniglia e i quattro tasti stanno sullo schermo'), a.t.l >= 0 && a.t.r <= 390 && a.t.b < 844 && Math.abs(a.m.t + 12 - a.c.b) <= 3 && (a.m.l + a.m.r) / 2 > a.c.l && (a.m.l + a.m.r) / 2 < a.c.r, J(a));
      const h0 = a.m; await p.d.giu((h0.l + h0.r) / 2, h0.t + 12); await p.d.porta((h0.l + h0.r) / 2, h0.t + 12 + 36, 6); await p.waitForTimeout(60); await p.d.su(); await p.waitForTimeout(400);
      ok(N('4. … e la maniglia allunga di un quarto d\'ora'), await dove(p, 2003) === '1: 12:00-13:15', await dove(p, 2003));
      await p.close();
    });
    if (!CR) continue;

    // ══ 5. due telefoni ═══════════════════════════════════════════════════
    if (fare(5)) await prova(N('5'), async () => {
      const ANNA = 'u-anna', BRUNO = 'u-bruno', nuvola = new Nuvola(), v = viaggioProgramma(3);
      v.participants[0].name = 'Anna'; v.participants[1].name = 'Bruno'; delete v.participants[0].isMe; v.id = 1001;
      const semina = () => { nuvola.azzera(); nuvola.t.trips.push({ id: 'cid-1', owner: ANNA, invite_code: 'inv-1', data: JSON.parse(JSON.stringify(v)), updated_by: ANNA });
        nuvola.t.trip_members.push({ trip_id: 'cid-1', user_id: ANNA, participant_id: 1, ruolo: 'admin', member_name: 'Anna' }, { trip_id: 'cid-1', user_id: BRUNO, participant_id: 2, ruolo: 'compagno', member_name: 'Bruno' }); };
      const telefono = async (utente, nome) => {
        const p = await M.b.newPage(Object.assign({ viewport: { width: 390, height: 844 } }, M.opz));
        p.on('pageerror', e => errori.push(`PAGEERROR (${nome}): ` + e.message.split('\n')[0]));
        await p.exposeBinding('__nuvolaRpc', (src, q) => nuvola.esegui(q, src.page));
        await p.route('**/supabase-js@*/**', ro => ro.fulfill({ status: 200, contentType: 'application/javascript', body: SUPA_FINTO }));
        await p.addInitScript(([u, n]) => {
          window.__sessione = { user: { id: u, email: u + '@x.it' }, access_token: 'x', refresh_token: 'y' }; window.__offline = false;
          if (sessionStorage.getItem('due')) return; sessionStorage.setItem('due', '1'); localStorage.clear(); localStorage.setItem('geppgo2_intro', '1'); localStorage.setItem('geppgo2_scorri_visto', '1');
          localStorage.setItem('geppgo2', JSON.stringify({ trips: [], currentTripId: null, settings: { proxRadius: 200, ttElGiorni: 3 }, myName: n, skipAuth: false, consentNotif: true }));
        }, [utente, nome]);
        await p.goto(APP, { waitUntil: 'domcontentloaded' });
        await p.waitForFunction(() => typeof window.renderAll === 'function' && !document.getElementById('bootSplash'), null, { timeout: 30000 });
        await p.waitForFunction(() => typeof app !== 'undefined' && app.trips.length === 1 && !!session && !syncBusy && app.trips.every(t => t.cid && allineato(t.cid, t)), null, { timeout: 15000 });
        await p.evaluate(() => { app.currentTripId = app.trips[0].id; openTimetable(); openDay(1); }); await p.waitForTimeout(700);
        p.d = await dito(p, M.nome); return p;
      };
      const rete = (p, si) => p.evaluate(v => { window.__offline = !v; }, si);
      const sincronizza = p => p.evaluate(async () => { for (let i = 0; i < 50 && syncBusy; i++) await new Promise(x => setTimeout(x, 100)); await syncPush(); });
      /* preso il viaggio, qualcosa arriva ancora per conto suo: si aspetta che siano d'accordo */
      const dAccordo = p => p.waitForFunction(() => !syncBusy && app.trips.every(t => allineato(t.cid, t)), null, { timeout: 12000 }).then(() => true, () => false);
      const nelCloud = id => { const t = nuvola.t.trips[0].data; return t.days.map((d, i) => { const a = d.activities.find(x => x.id === id); return a && `${i}: ${a.time}-${a.timeEnd || ''}`; }).filter(Boolean).join(' + '); };
      const sposta = async (p, id, di, dy) => { await p.evaluate(() => plPosa()); const q = await porta(p, id), x = await colonna(p, di); await tieni(p, q.x, q.t + 14); await p.d.porta(x, q.t + 14 + dy, 10); await p.waitForTimeout(80); await p.d.su(); await p.waitForTimeout(400); };

      semina(); const A = await telefono(ANNA, 'Anna'), B = await telefono(BRUNO, 'Bruno');
      await sposta(A, 2002, 2, 60); await sincronizza(A); await dAccordo(A);
      const arriva = await B.waitForFunction(() => { const c = document.querySelector('#ttBody .pl-voce[data-id="2002"]'); return c && c.closest('.pl-col').dataset.di === '2'; }, null, { timeout: 8000 }).then(() => true, () => false);
      ok(N('5. due telefoni: la tappa spostata col dito in un altro giorno arriva all\'altro, nella colonna giusta e una volta sola'), arriva && await dove(A, 2002) === '2: 10:55-11:40' && await dove(B, 2002) === '2: 10:55-11:40' && nelCloud(2002) === '2: 10:55-11:40', J([await dove(A, 2002), await dove(B, 2002), nelCloud(2002)]));
      /* tutti e due senza rete: Anna la porta nel giorno 4, Bruno ne cambia il
         nome e allunga il pranzo */
      await dAccordo(B); await rete(A, false); await rete(B, false);
      await sposta(A, 2002, 3, 0);
      await B.evaluate(() => { plPosa(); const d = T().days; d[2].activities.find(a => a.id === 2002).name = 'Mercato coperto di Nakamise'; save(); renderAll(); }); const z = await porta(B, 2003, 380);
      await tieni(B, z.x, z.t + 14); await B.d.su(); await B.waitForTimeout(150); const h = await B.evaluate(() => { const q = document.getElementById('plManiglia').getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + 12 }; });
      await B.d.giu(h.x, h.y); await B.d.porta(h.x, h.y + 24, 6); await B.waitForTimeout(60); await B.d.su(); await B.waitForTimeout(300);
      const intanto = [await dove(A, 2002), await dove(B, 2002), await dove(B, 2003)];
      await rete(A, true); await sincronizza(A); await rete(B, true); await sincronizza(B); await sincronizza(A); await dAccordo(A); await dAccordo(B); await A.waitForTimeout(500);
      const fine = []; for (const p of [A, B]) fine.push([await dove(p, 2002), await dove(p, 2003), await p.evaluate(() => { for (const d of T().days) { const a = d.activities.find(x => x.id === 2002); if (a) return a.name; } return ''; }), await p.evaluate(() => T().days.reduce((s, d) => s + d.activities.length, 0))]);
      ok(N('5. senza rete uno la porta in un altro giorno e l\'altro le cambia nome e allunga il pranzo: alla fine c\'è tutto, su tutti e due'), intanto.join(' | ') === '3: 10:55-11:40 | 2: 10:55-11:40 | 1: 12:00-13:10' && J(fine[0]) === J(fine[1]) && fine[0][0] === '3: 10:55-11:40' && fine[0][1] === '1: 12:00-13:10' && fine[0][2] === 'Mercato coperto di Nakamise', J([intanto, fine]));
      ok(N('5. … e nessuna tappa si è doppiata'), fine[0][3] === v.days.reduce((s, d) => s + d.activities.length, 0) && nelCloud(2002) === '3: 10:55-11:40', J([fine[0][3], nelCloud(2002)]));
      /* al contrario: chi non ha toccato niente vede arrivare lo spostamento mentre tiene un'altra tappa */
      await B.evaluate(() => plPosa()); const q = await porta(B, 2004, 420); await tieni(B, q.x, q.t + 14); await B.d.porta(q.x, q.t + 14 + 24, 4);
      await sposta(A, 2002, 1, 0); await sincronizza(A); await B.waitForTimeout(700); await B.d.su(); await B.waitForTimeout(900); await sincronizza(B); await dAccordo(A); await A.waitForTimeout(400);
      ok(N('5. quella che arriva mentre l\'altro ha una tappa sotto il dito non perde né la sua né la propria'), await dove(B, 2002) === '1: 10:55-11:40' && await dove(B, 2004) === '1: 13:55-15:40' && await dove(A, 2004) === '1: 13:55-15:40' && await dove(A, 2002) === '1: 10:55-11:40', J([await dove(A, 2002), await dove(A, 2004), await dove(B, 2002), await dove(B, 2004)]));
      await A.close(); await B.close();
    });

    // ══ 6. aggiungere, scegliere, cambiare giorni ═════════════════════════
    if (fare(6)) await prova(N('6'), async () => {
      const p = await apri(1, 3);
      const vuota = await p.evaluate(() => { ttLascia(); const b = [...document.querySelectorAll('#ttBody .pl-col[data-di="2"] .pl-vuota button')].pop(); b.scrollIntoView({ block: 'center' }); const q = b.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, nome: b.getAttribute('aria-label'), h: q.height }; });
      await p.waitForTimeout(250); await p.d.tocca(vuota.x, vuota.y); await p.waitForTimeout(500);
      const f = await p.evaluate(() => ({ su: document.getElementById('mAddScelta').classList.contains('active'), ora: (document.getElementById('addOra') || {}).value, giorno: ttDay, cols: [...document.querySelectorAll('#ttBody .pl-col')].map(c => +c.dataset.di) }));
      ok(N('6. un\'ora libera sotto il secondo giorno apre «Aggiungi al giorno» per quel giorno, con l\'ora, e le colonne non si spostano'), f.su && f.giorno === 2 && /^\d\d:00$/.test(f.ora || '') && f.cols.join() === '1,2,3' && vuota.h >= 43.5 && /aggiungi qui/.test(vuota.nome), J([f, vuota]));
      await p.evaluate(() => { [...document.querySelectorAll('#addSceltaBody .riga')].find(b => b.querySelector('b').textContent === 'Tappa o luogo').click(); }); await p.waitForTimeout(500);
      await p.fill('#adName', 'Gelato'); await p.evaluate(() => saveActDetail()); await p.waitForTimeout(700);
      const g = await p.evaluate(() => ({ dove: T().days.findIndex(d => d.activities.some(a => a.name === 'Gelato')), cols: [...document.querySelectorAll('#ttBody .pl-col')].map(c => +c.dataset.di), col: ([...document.querySelectorAll('#ttBody .pl-col .pl-nome')].find(n => n.textContent === 'Gelato') || { closest: () => null }).closest('.pl-col')?.dataset.di }));
      ok(N('6. … e quello che si aggiunge finisce lì'), g.dove === 2 && g.col === '2', J(g));
      /* il titolo di un giorno */
      await p.evaluate(() => { openDay(1); }); await p.waitForTimeout(500);
      const t = await p.evaluate(() => { const b = document.querySelector('#plT2 button'), q = b.getBoundingClientRect(); const x = q.left + q.width / 2, y = q.top + q.height / 2; let h = 0; for (let k = -30; k <= 30; k++) { const e = document.elementFromPoint(x, y + k); if (e && b.contains(e)) h++; } return { x, y, h }; }); await p.d.tocca(t.x, t.y); await p.waitForTimeout(600);
      const s = await vedi(p); ok(N('6. toccando il titolo di un giorno si sceglie quello'), s.giorno === 2 && s.titoli.some(h => h.scelto) && t.h >= 44, J([s.giorno, s.titoli.map(h => h.scelto), t.h]));
      /* strisciando di lato */
      await p.evaluate(() => openDay(1)); await p.waitForTimeout(500); const q = await porta(p, 2002, 420);
      await p.d.giu(q.x + 150, q.y); await p.d.porta(q.x - 60, q.y, 8); await p.d.su(); await p.waitForTimeout(700); const a = await vedi(p);
      ok(N('6. strisciando di lato si va avanti'), a.cols[0].di > 1 && a.cols.length === 3, J(a.cols.map(c => c.di)));
      await p.close();
    });

    // ══ 7. le giornate difficili ══════════════════════════════════════════
    if (fare(7)) await prova(N('7'), async () => {
      const p = await apri(1, 2, { viaggio: viaggioAffiancate() }), due = x => { const F = x.voci.find(y => y.nome === 'Fujiyoshida'), D = x.voci.find(y => y.nome === 'Disneysea'); return F && D && !F.fila && F.q.r <= D.q.l + 1 && F.q.t < D.q.b && D.q.t < F.q.b; };
      let v = await vedi(p); ok(N('7. Fujiyoshida e Disneysea, insieme: con due giorni una accanto all\'altra, e intere'), due(v) && !v.male.length, v.male.slice(0, 3).join(' | '));
      await premi(p, 3); v = await vedi(p);
      ok(N('7. … con tre, dove affiancate non ci starebbe il nome, una sotto l\'altra nel loro riquadro'), v.voci.filter(x => /Fujiyoshida|Disneysea/.test(x.nome)).every(x => x.fila && x.di === 1) && !v.male.length, v.male.slice(0, 3).join(' | '));
      const quattro = v.voci.filter(x => ['Bagni termali di Oedo', 'Teatro Kabuki-za', 'Giardini di Hamarikyu', 'Tokyo Tower'].includes(x.nome));
      ok(N('7. quattro tappe insieme, che affiancate non si leggerebbero, stanno in fila nel loro riquadro'), quattro.length === 4 && quattro.every(x => x.fila && x.di === 3 && x.px >= 12), J(quattro.map(x => [x.nome, x.fila, x.q.t])));
      await p.evaluate(() => openDay(3)); await p.waitForTimeout(600); v = await vedi(p);
      const k = v.voci.filter(x => x.nome === 'Karaoke a Shibuya'), senza = v.voci.find(x => x.libera), fino = k.find(x => x.ieri);
      ok(N('7. il karaoke passa la mezzanotte: «+1» nel suo giorno, «fino alle 01:30» in quello dopo'), k.length === 2 && k.some(x => x.di === 3 && /\+1/.test(x.quando)) && fino && fino.di === 4 && fino.quando === 'fino alle 01:30' && !v.male.length, J(k.map(x => [x.di, x.quando])) + ' ' + v.male.slice(0, 3).join(' | '));
      await p.evaluate(() => openDay(5)); await p.waitForTimeout(600); const n = await p.evaluate(() => (document.querySelector('#ttBody .pl-col[data-di="6"] .pl-niente') || {}).textContent || '');
      ok(N('7. il giorno vuoto accanto agli altri lo dice'), n === 'Questa giornata è ancora vuota', n);
      await p.close();
      const p2 = await apri(1, 3); v = await vedi(p2); const l = v.voci.find(x => x.libera);
      ok(N('7. una tappa senza orario sta in cima al suo giorno, intera'), l && l.nome === 'Libreria Daikanyama T-Site' && l.di === 1 && v.voci.filter(x => x.di === 1 && !x.libera).every(x => x.q.t > l.q.t), J([l && l.nome, senza && senza.nome]));
      await p2.close();
    });

    // ══ 8. lingue, larghezze, temi ════════════════════════════════════════
    if (fare(8)) await prova(N('8'), async () => {
      const giri = [['it', 320, 568, 'chiaro', 2], ['fr', 320, 700, 'scuro', 2], ['pt', 360, 740, 'chiaro', 3], ['es', 375, 812, 'scuro', 3], ['it', 390, 844, 'scuro', 3], ['en', 390, 844, 'chiaro', 3], ['fr', 430, 932, 'chiaro', 3], ['es', 430, 932, 'scuro', 2], ['en', 820, 1180, 'scuro', 3], ['pt', 1280, 800, 'chiaro', 3]];
      for (const [lingua, w, h, tema, n] of giri) {
        const male = []; let quante = 0;
        for (const viaggio of [viaggioProgramma(3), viaggioAffiancate()]) {
          const p = await apri(1, w < 360 ? 3 : n, { viaggio, pagina: { lingua, larghezza: w, altezza: h, tema } });
          for (const g of viaggio.status === 'closed' ? [1, 3] : [0, 4]) {
            await p.evaluate(g => openDay(g), g); await p.waitForTimeout(450); const v = await vedi(p); quante += v.voci.length;
            if (v.cols.length !== n) male.push(`${v.cols.length} colonne invece di ${n}`); v.male.forEach(x => male.push(`giorno ${g + 1}: ${x}`));
          }
          if (viaggio.status !== 'closed') {
            await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
            const x = await p.evaluate(async () => (await axe.run('#mDay', { resultTypes: ['violations'] })).violations.filter(x => ['serious', 'critical'].includes(x.impact)).map(x => x.id + ': ' + x.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')));
            x.forEach(y => male.push('axe: ' + y));
          }
          await p.close();
        }
        ok(N(`8. ${lingua}, ${w} px, tema ${tema}, ${n} giorni: nomi interi, niente fuori né coperto, axe pulito`), !male.length, male.slice(0, 5).join(' | ') || `${quante} schede`);
      }
    });
    await M.b.close();
  }

  if (fare(9)) ok('9. nessun errore in pagina', !errori.length, errori.slice(0, 4).join(' | '));
  if (srv.chiudi) await srv.chiudi();
  console.log(r.join('\n'));
  const ko = r.filter(x => x.startsWith(' FALLITO')).length;
  console.log(`\n${r.length - ko}/${r.length} passati`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.log(r.join('\n')); console.error(e); process.exit(1); });
