/* UN DITO SULLO SCHERMO, per le prove che tengono premuto, trascinano e
   allargano (23 dicembre 2026).

   In Chromium il tocco e' vero: passa da CDP (Input.dispatchTouchEvent), e
   gli eventi, lo scorrimento della pagina e il clic li decide il browser. In
   WebKit quella strada non c'e' (Playwright sa fare solo il tocco breve,
   touchscreen.tap): gli eventi si mandano a mano, nell'ordine di Safari su
   iPhone, e la pagina scorre come la fa scorrere lui:
   - pointerdown e touchstart sull'elemento sotto il dito; da li' in poi tutto
     arriva a quell'elemento, anche se la giornata si ridisegna sotto;
   - pointermove, poi touchmove. Se il primo touchmove oltre i dieci pixel
     non lo ferma nessuno, e `touch-action` lo permette, il gesto e' della
     pagina: pointercancel, e il contenitore scorre col dito;
   - pointerup e touchend; col dito rimasto fermo, il clic. Dopo una
     pressione lunga iPhone a volte lo manda e a volte no: qui si manda
     sempre, che e' il caso peggiore.
   `DITO=finto` usa gli eventi a mano anche in Chromium: serve a provare
   questo file senza WebKit.

     const d = await dito(pagina, motore);        // motore: 'Chromium' | 'WebKit'
     await d.giu(x, y); await d.porta(x2, y2); await d.su();
     await d.tocca(x, y);                         // il tocco breve
     await tieni(pagina, x, y);                   // premuto finche' la tappa e' in mano (pagina.d e' il dito)

   E la spia: la pagina letta a ogni fotogramma vero, anche con l'orologio
   finto delle prove (spia, guarda, leggi, ferma). */
const FINTO = () => {
  if (window.__dito) return;
  const D = window.__dito = { attivi: new Map(), pan: null, fermati: 0, passati: 0 };
  const touch = p => (document.createTouch ? document.createTouch(window, p.el, p.id, p.x, p.y, p.x, p.y)
    : new Touch({ identifier: p.id, target: p.el, clientX: p.x, clientY: p.y, pageX: p.x, pageY: p.y, screenX: p.x, screenY: p.y }));
  const lista = a => { const t = a.map(touch); return document.createTouchList ? document.createTouchList(...t) : t; };
  const punta = (tipo, p) => p.el.dispatchEvent(new PointerEvent(tipo, { pointerId: 100 + p.id, pointerType: 'touch', isPrimary: p.primo, button: tipo === 'pointermove' ? -1 : 0,
    buttons: /up|cancel/.test(tipo) ? 0 : 1, clientX: p.x, clientY: p.y, bubbles: true, cancelable: tipo !== 'pointercancel', composed: true, view: window }));
  const tocco = (tipo, cambiati, fermabile = true) => {
    const p = cambiati[0], tutti = [...D.attivi.values()];
    const e = new TouchEvent(tipo, { touches: lista(tutti), targetTouches: lista(tutti.filter(x => x.el === p.el)), changedTouches: lista(cambiati), bubbles: true, cancelable: fermabile, composed: true });
    p.el.dispatchEvent(e);
    return e.defaultPrevented;
  };
  /* chi scorre sotto il dito, nella direzione del dito, se si puo' */
  const scorrevole = (el, dx, dy) => {
    const giu = Math.abs(dy) >= Math.abs(dx);
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const s = getComputedStyle(e), ta = s.touchAction || 'auto';
      if (ta === 'none' || (giu && /^pan-x$/.test(ta)) || (!giu && /^pan-y$/.test(ta))) return null;
      if (giu ? (/auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1) : (/auto|scroll/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1)) return { e, giu };
    }
    return null;
  };
  D.manda = (tipo, punti) => {
    if (tipo === 'touchStart') {
      punti.filter(q => !D.attivi.has(q.id)).forEach(q => {
        const el = document.elementFromPoint(q.x, q.y) || document.body;
        const p = { id: q.id, x: q.x, y: q.y, x0: q.x, y0: q.y, el, primo: !D.attivi.size, mosso: false };
        D.attivi.set(q.id, p);
        punta('pointerdown', p);
        p.preso = tocco('touchstart', [p]);
      });
      return;
    }
    if (tipo === 'touchMove') {
      const cambiati = punti.map(q => { const p = D.attivi.get(q.id); if (!p) return null; const px = p.x, py = p.y; p.x = q.x; p.y = q.y; p.dx = q.x - px; p.dy = q.y - py; return p; }).filter(Boolean);
      if (!cambiati.length) return;
      if (D.pan) { D.pan.e[D.pan.giu ? 'scrollTop' : 'scrollLeft'] -= D.pan.giu ? cambiati[0].dy : cambiati[0].dx; tocco('touchmove', cambiati, false); return; }
      cambiati.forEach(p => punta('pointermove', p));
      const fermato = tocco('touchmove', cambiati);
      const p = cambiati[0], dx = p.x - p.x0, dy = p.y - p.y0;
      if (Math.hypot(dx, dy) > 10) p.mosso = true;
      if (fermato || p.preso) { D.fermati++; p.suo = true; return; }
      D.passati++;
      if (p.suo || D.attivi.size > 1 || !p.mosso) return;
      const s = scorrevole(p.el, dx, dy);
      if (s) { D.pan = s; punta('pointercancel', p); s.e[s.giu ? 'scrollTop' : 'scrollLeft'] -= s.giu ? dy : dx; }
      return;
    }
    /* touchEnd: restano giu' solo le dita elencate */
    const su = [...D.attivi.values()].filter(p => !punti.some(q => q.id === p.id));
    su.forEach(p => {
      if (!D.pan) punta('pointerup', p);
      D.attivi.delete(p.id);
      const fermato = tocco('touchend', [p]);
      if (!D.attivi.size && !D.pan && !p.mosso && !fermato && !p.preso) {
        const el = document.elementFromPoint(p.x, p.y);
        if (el) ['mousedown', 'mouseup', 'click'].forEach(t => el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: p.x, clientY: p.y })));
      }
    });
    if (!D.attivi.size) D.pan = null;
  };
};

async function dito(p, motore = 'Chromium') {
  const vero = motore === 'Chromium' && process.env.DITO !== 'finto';
  let manda;
  if (vero) {
    const cdp = await p.context().newCDPSession(p);
    manda = (type, punti) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: punti });
  } else {
    await p.evaluate(FINTO);
    manda = (type, punti) => p.evaluate(([t, q]) => window.__dito.manda(t, q), [type, punti]);
  }
  let qui = [];
  const d = {
    vero,
    /* un dito (x, y), o piu' d'uno: [[x, y], [x, y]] */
    async giu(x, y) { const nuovi = Array.isArray(x) ? x : [[x, y]]; qui = nuovi.map(([a, b], i) => ({ x: a, y: b, id: i + 1 })); if (vero) await manda('touchStart', qui); else for (let i = 0; i < qui.length; i++) await manda('touchStart', qui.slice(0, i + 1)); },
    async muovi(x, y) { const pos = Array.isArray(x) ? x : [[x, y]]; qui = pos.map(([a, b], i) => ({ x: a, y: b, id: i + 1 })); await manda('touchMove', qui); },
    async su() { qui = []; await manda('touchEnd', []); },
    /* fino a (x, y), a passi, un fotogramma l'uno */
    async porta(x, y, passi = 8, ms = 16) {
      const da = qui[0];
      for (let i = 1; i <= passi; i++) { await d.muovi(da.x + (x - da.x) * i / passi, da.y + (y - da.y) * i / passi); if (ms) await p.waitForTimeout(ms); }
    },
    async tocca(x, y) { await p.touchscreen.tap(x, y); }
  };
  return d;
}

/* ── la spia ──────────────────────────────────────────────────────────────
   A ogni fotogramma vero (l'orologio finto delle prove rifa' anche
   requestAnimationFrame, con un timer) annota lo scorrimento, dove sta la
   tappa `id`, e quante schede stanno scorrendo al posto nuovo. */
const SPIA = () => {
  if (window.__guarda) return;
  const vero = window.__pwClock && window.__pwClock.builtins && window.__pwClock.builtins.requestAnimationFrame, raf = (vero || window.requestAnimationFrame).bind(window);
  const s = document.querySelector('.scroll');
  window.__f = null;
  window.__guarda = id => { window.__f = { id, y0: Math.round(s.scrollTop), y: [], top: [], schede: 0, fine: 0 }; };
  const giro = () => {
    const f = window.__f;
    if (f) {
      f.y.push(Math.round(s.scrollTop));
      const el = f.id != null ? document.querySelector(`#ttBody [data-id="${f.id}"]`) : null;
      if (el) f.top.push(Math.round(el.getBoundingClientRect().top));
      f.fine = document.getAnimations().filter(a => !(a instanceof CSSAnimation) && !(typeof CSSTransition !== 'undefined' && a instanceof CSSTransition) && a.effect && a.effect.target && a.effect.target.closest('#ttBody')).length;
      f.schede = Math.max(f.schede, f.fine);
    }
    raf(giro);
  };
  raf(giro);
};
const spia = p => p.evaluate(SPIA);
const guarda = (p, id = null) => p.evaluate(id => window.__guarda(id), id);
/* `ms` dopo, e almeno una dozzina di fotogrammi: con la macchina carica in
   un secondo ne passava uno solo */
const leggi = async (p, ms = 2000) => {
  await p.waitForTimeout(ms);
  await p.waitForFunction(() => window.__f.y.length >= 12, null, { timeout: 20000 }).catch(() => {});
  return p.evaluate(() => {
    const f = window.__f, b = document.getElementById('ttUndoBar'), t = [...document.querySelectorAll('.toast')].map(x => x.textContent.replace(/\u00a0/g, ' '));
    return { y0: f.y0, n: f.y.length, min: Math.min(...f.y), max: Math.max(...f.y), schede: f.schede, fine: f.fine, topMin: Math.min(...f.top), topMax: Math.max(...f.top),
      barra: b && b.classList.contains('on') ? document.getElementById('ttUndoTxt').textContent.replace(/\u00a0/g, ' ') : '', toast: t.join(' | ') };
  });
};
const ferma = m => m.n >= 12 && m.min === m.y0 && m.max === m.y0;
const dico = m => `scorrimento ${m.y0} → ${m.min}…${m.max} in ${m.n} fotogrammi`;

/* Tenere premuto finche' la tappa e' in mano. Se non ci va, la prova lo dice
   con quello che serve a capire perche': da quanto la pagina non scorreva,
   che foglio c'e' davanti, cosa c'e' sotto il dito. Prima si andava avanti lo
   stesso, e il guasto (una volta su quattro, in WebKit su GitHub) si leggeva
   tre righe dopo come «null is not an object». */
const tieni = async (p, x, y) => {
  await p.d.giu(x, y);
  if (await p.waitForFunction(() => !!document.querySelector('#ttBody .presa'), null, { timeout: 4000 }).then(() => true, () => false)) return;
  const q = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), f = document.querySelector('.modal.active'); return { fermaDa: Math.round(new Event('x').timeStamp - plScorsaAl), foglio: f && f.id, sotto: e && (e.className.baseVal != null ? e.tagName : e.className || e.tagName) }; }, [x, y]);
  throw new Error('tenuta premuta, la tappa non si è presa: ' + JSON.stringify(q));
};

module.exports = { dito, tieni, spia, guarda, leggi, ferma, dico };
