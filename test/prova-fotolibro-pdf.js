/* IL PDF DEL FOTOLIBRO (novembre 2026): il file da dare a una tipografia o
   a un servizio di stampa online, fatto sul telefono (PdfLibro e «IL
   FOTOLIBRO» in Index 2.1.html). Le prove lo leggono con un lettore piccolo
   (fotolibro-aiuti.js, leggiPdf) e guardano com'e' fatto davvero.

   1. le misure: nei tre formati (20 × 20 cm, A4, 28 × 21 cm) ogni pagina e'
      il formato con 3 mm di abbondanza per lato (MediaBox e BleedBox) e il
      taglio a 3 mm dal bordo (TrimBox); lo sfondo e la foto della copertina
      arrivano fino al bordo dell'abbondanza; ogni oggetto sta dove dice la
      tabella xref;
   2. i caratteri: tutti dentro il file, interi; il testo si legge (titolo,
      date, tappe, numeri, crediti); una riga in un altro alfabeto entra come
      immagine coi trasparenti a 600 dpi, mai come lettere che il carattere
      non ha; le scritte del libro hanno il contrasto della miglioria 11
      (4,5:1, 3:1 quelle grandi) sulla carta su cui stanno, anche nelle
      pagine nello stile della copertina, e nessuna sta sopra una foto (a
      schermo le pagine sono disegni, e prova-accessibilita non le misura);
   3. le foto: alla qualita' dello scatto fino ai 300 dpi della loro misura,
      mai ingrandite, in JPEG; l'avviso per quelle sotto i 300 dpi dice in
      che pagina sono, e con foto grandi non c'e';
   4. le pagine bianche: «Numero pari» e «Multiplo di 4» le mettono prima
      dell'ultima, che resta quella con la firma; «Come sono» nessuna;
   5. la firma «Creato con GeppGo», nella lingua dell'app: col piano gratuito
      solo sull'ultima pagina, col logo, col Premium mai; una pagina a tutta
      foto arriva al bordo dell'abbondanza e non ha il numero;
   6. 60 pagine e 200 foto, col Premium: il PDF si fa senza fermare il
      telefono (nessun lavoro lungo), la barra va avanti e dice a che punto
      e', e alla fine il file si scarica col nome del libro;
   7. con WebKit, il motore di Safari: il libro coi suoi caratteri, le
      pagine che girano, il PDF sano e il rullino con data e posizione;
   8. le foto alla risoluzione piu' alta che c'e' (le foto sfocate,
      dicembre 2026): quella di un compagno che sul telefono e' solo una
      miniatura va nel PDF intera, dal cloud; se non arriva il PDF si ferma
      e lo dice (mai la miniatura); quella di Wikimedia al gradino che basta
      ai 300 dpi della sua scatola (non 1280); e l'avviso dei 300 dpi si fa
      sui pixel veri del file usato: prima del PDF con quelli che si sanno
      (anche gli originali di Wikimedia), dopo con quelli messi nel PDF.

   `node test/prova-fotolibro-pdf.js 2 4` fa solo le prove 2 e 4. */
const fs = require('fs');
const path = require('path');
const { apriBrowser, apriWebKit, APP, RADICE } = require('./browser');
const { serverFinti } = require('./rete-finta');
const { apriPagina, att, giornoA, iso } = require('./schermate');
const { instrada, semina, leggiPdf, conExif, jpegDalBrowser } = require('./fotolibro-aiuti');
const { wikimediaFinto, miniatura } = require('./wikimedia-finto');

const r = [];
const ok = (nome, cond, extra = '') => r.push(`${cond ? '  OK  ' : ' FALLITO '} ${nome}${extra ? ' — ' + extra : ''}`);
const errori = [];
const SCELTE = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const fare = n => !SCELTE.length || SCELTE.includes(String(n));
const prova = async (nome, fn) => { try { await fn(); } catch (e) { ok(nome, false, 'si è fermata: ' + e.message.split('\n')[0]); } };

const PT = 72 / 25.4;
const FORMATI = { quadrato: [200, 200], verticale: [210, 297], orizzontale: [280, 210] };
const vicino = (a, b, tol = 0.05) => Math.abs(a - b) <= tol;
/* il contrasto come lo conta la WCAG */
const lum = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const contrasto = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/* le immagini fotografiche di una pagina (il logo e le righe in un altro
   alfabeto sono immagini coi trasparenti, non JPEG) */
const fotoDi = g => g.immagini.filter(i => i.jpeg);
const dpiDi = i => i.w / (i.wPt / 72);

/* Un viaggio lungo, finito: n giorni, ognuno con una tappa. */
const lungo = n => {
  const giorni = []; for (let i = 0; i < n; i++) giorni.push({ id: 'g' + i, date: iso(giornoA(i - n - 3)), title: '', activities: [att(100 + i, 'Tappa ' + (i + 1), '10:00', '11:00', 41.9 + i * 0.01, 12.48 + i * 0.01)] });
  return { id: 7, name: 'Lunga Italia', destination: 'Roma', currency: 'EUR', status: 'closed', start: giorni[0].date, end: giorni[n - 1].date,
    participants: [{ id: 1, name: 'Zelda', isMe: true }, { id: 2, name: 'Yuri' }], guests: [], pois: [], hotels: [], tickets: [], expenses: [], weather: {}, createdAt: 3, days: giorni };
};
async function apri(browser, opz = {}) {
  const page = await apriPagina(browser, Object.assign({ errori }, opz));
  await instrada(page, {});
  return page;
}
/* Il PDF del libro di un viaggio, fatto dall'app e letto qui. */
async function pdfDi(page, id = 1, parita = '') {
  const b64 = await page.evaluate(async ([id, parita]) => {
    const t = app.trips.find(x => x.id === id), l = await libroPrepara(t);
    const b = await libroCreaPdf(t, l, { parita });
    return new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1]); fr.readAsDataURL(b); });
  }, [id, parita]);
  return leggiPdf(Buffer.from(b64, 'base64'));
}
const cambia = (page, fn, arg) => page.evaluate(async ([fn, arg]) => { const t = T(), l = libroDi(t) || await libroPrepara(t); (0, eval)('(' + fn + ')')(t, l, arg); libroCambiato(t, l); }, [fn.toString(), arg]);

(async () => {
  const browser = await apriBrowser();

  /* ── 1. le misure e l'abbondanza ───────────────────────────────────── */
  if (fare(1)) await prova('1', async () => {
    const p = await apri(browser);
    await semina(p, [{ giorno: 0, w: 2400, h: 1600 }, { giorno: 0 }, { giorno: 1, w: 1200, h: 1600 }]);
    await p.evaluate(() => libroPrepara(T()));
    /* la copertina «La tua foto»: la foto a tutta pagina, abbondanza compresa */
    for (const [k, [w, h]] of Object.entries(FORMATI)) {
      await cambia(p, (t, l, k) => { l.formato = k; l.pagine[0].stile = 'foto'; }, k);
      const pdf = await pdfDi(p);
      const W = (w + 6) * PT, H = (h + 6) * PT, A = 3 * PT;
      const g0 = pdf.pagine[0] || {};
      const scatole = pdf.pagine.length >= 4 && pdf.pagine.every(g => g.media && g.bleed && g.trim
        && vicino(g.media[0], 0) && vicino(g.media[1], 0) && vicino(g.media[2], W) && vicino(g.media[3], H)
        && g.bleed.every((v, i) => vicino(v, g.media[i]))
        && vicino(g.trim[0], A) && vicino(g.trim[1], A) && vicino(g.trim[2], W - A) && vicino(g.trim[3], H - A));
      ok(`1. ${k}: ogni pagina è ${w + 6} × ${h + 6} mm (MediaBox e BleedBox), col taglio a 3 mm (TrimBox ${w} × ${h})`, scatole,
        `${pdf.pagine.length} pagine, ${JSON.stringify(g0.media)} / ${JSON.stringify(g0.trim)}`);
      /* il primo rettangolo dipinto di ogni pagina e' lo sfondo: copre tutto,
         abbondanza compresa (l'origine e' spostata sul bordo di taglio) */
      const fondi = pdf.pagine.every(g => {
        const o = /^1 0 0 1 ([\d.]+) ([\d.]+) cm/.exec(g.ops), re = /(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) re/.exec(g.ops);
        return o && re && vicino(+o[1] + +re[1], 0) && vicino(+o[2] + +re[2], 0) && vicino(+re[3], W) && vicino(+re[4], H);
      });
      ok(`1. ${k}: lo sfondo di ogni pagina arriva al bordo dell'abbondanza`, fondi);
      const cop = fotoDi(g0)[0];
      ok(`1. ${k}: anche la foto della copertina (larga ${w + 6} mm)`, !!cop && vicino(cop.wPt, W), cop ? (cop.wPt / PT).toFixed(2) + ' mm' : 'nessuna foto');
      ok(`1. ${k}: il file è sano: intestazione, fine e tabella xref giusta`, /^%PDF-1\.\d/.test(pdf.intestazione) && pdf.fine && pdf.xref.ok, pdf.xref.errori.slice(0, 3).join('; '));
    }
    await p.close();
  });

  /* ── 2. i caratteri, il testo e i colori ───────────────────────────── */
  if (fare(2)) await prova('2', async () => {
    const p = await apri(browser);
    await semina(p, [{ giorno: 0, w: 2400, h: 1600 }, { giorno: 0 }, { giorno: 1 }, { giorno: 1, chi: 'u-bruno' }]);
    const pdf = await pdfDi(p);
    const nomi = pdf.caratteri.map(c => c.nome).sort();
    ok('2. i caratteri del libro sono tutti dentro il file, interi (TrueType)', pdf.caratteri.length >= 4 && pdf.caratteri.every(c => c.incorporato), nomi.join(', '));
    ok('2. e sono quelli del libro: Fraunces, Plus Jakarta Sans, Caveat Brush', ['Fraunces-SemiBold', 'Fraunces-MediumItalic', 'PlusJakartaSans-Bold', 'PlusJakartaSans-Medium', 'CaveatBrush-Regular'].every(n => nomi.includes(n)), nomi.join(', '));
    const [date, gente] = await p.evaluate(() => [libroDateDi(T()).toLocaleUpperCase(loc()), T().participants.map(x => x.name).join(' · ').toLocaleUpperCase(loc())]);
    const cop = pdf.pagine[0].testo;
    ok('2. il testo si legge: in copertina il titolo, le date e le persone (in maiuscolo spaziato)', /Giappone/.test(cop) && cop.includes(date) && cop.includes(gente), cop.replace(/\n/g, ' | '));
    const tutto = pdf.pagine.map(g => g.testo).join('\n');
    ok('2. e nelle pagine: il percorso, le tappe, i numeri, i crediti con Natural Earth', /Il percorso/.test(tutto) && /Fushimi Inari/.test(tutto) && /IL VIAGGIO IN NUMERI/.test(tutto) && /Natural Earth/.test(tutto), tutto.replace(/\n/g, ' | ').slice(0, 200));
    /* un titolo in giapponese: il carattere del libro non ha quelle lettere */
    const copre = await p.evaluate(() => libroCopre('titolo', '京都の旅'));
    await cambia(p, (t, l) => { l.titolo = '京都の旅'; });
    const pdf2 = await pdfDi(p), c0 = pdf2.pagine[0];
    /* le ombre delle foto sulla Mappa d'oro sono anche loro immagini coi
       trasparenti (a 152 dpi): le righe sono quelle in piu' */
    const trasparenti = g => g.immagini.filter(i => i.trasparente && !i.jpeg);
    const nuove = trasparenti(c0).length - trasparenti(pdf.pagine[0]).length, righe = trasparenti(c0).filter(i => dpiDi(i) >= 590);
    ok('2. una riga in un altro alfabeto (京都の旅) entra come immagine coi trasparenti, a 600 dpi', !copre && nuove >= 1 && righe.length === nuove && !/京/.test(c0.testo),
      `${nuove} righe in piu', ${trasparenti(c0).map(i => Math.round(dpiDi(i))).join(',')} dpi`);
    const vuoti = [...pdf2.pagine.map(g => g.ops).join('\n').matchAll(/<([0-9a-f]+)> Tj/g)].filter(x => (x[1].match(/.{4}/g) || []).includes('0000')).length;
    ok('2. e nessuna lettera finisce nel quadratino vuoto (il glifo 0)', !vuoti, vuoti + ' righe');
    /* I colori delle scritte, sulla carta su cui stanno: si gira il disegno di
       ogni pagina di un libro con tutti i modelli (Premium), col foglietto,
       la frase, le didascalie, le pagine che continuano un giorno. Il fondo
       di una scritta e' il primo pezzo pieno del suo gruppo (la carta del
       foglietto, il bianco della stampa, il nastro dell'adesivo), se no la
       pagina; sopra una foto non si legge niente, e non ci deve stare. */
    const coppie = await p.evaluate(async () => {
      app.premium = true;
      const t = T(), l = libroDi(t), ctx0 = await libroContesto(t, l);
      const mie = [...ctx0.schede.keys()].filter(k => k.startsWith('l:'));
      const giorno = t.days[0].date, pp = l.pagine.filter(x => x.tipo !== 'giorno');
      Object.keys(LIBRO_MODELLI).forEach(m => [false, true].forEach(seg => pp.splice(-2, 0, { id: libroNuovoId(), tipo: 'giorno', modello: m, giorni: [giorno], foto: mie.slice(0, LIBRO_MODELLI[m].n),
        frase: 'Una giornata da ricordare', nota: 'Il pranzo al mercato di Nishiki, con la pioggia', did: { [mie[0]]: 'il tempio' }, seguito: seg })));
      l.pagine = pp; libroCambiato(t, l);
      const ctx = await libroContesto(t, l), out = [];
      const mescola = (c, a, sotto) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const s = h(c), u = h(sotto); return '#' + s.map((v, i) => Math.round(v * a + u[i] * (1 - a)).toString(16).padStart(2, '0')).join(''); };
      const sopra = (a, b) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
      /* Dagli interni nello stile della copertina (dicembre 2026) le scritte
         sono anche righe (k:'riga', come nelle copertine), i gruppi possono
         avere una matrice (m), un tracciato pieno fa da carta (il biglietto,
         il visto, la scheda), un ritaglio ha dentro i suoi pezzi, e la carta
         della pagina e' quella dello stile (il blu notte del Passaporto, il
         colore pieno del Manifesto): il primo pezzo pieno del disegno. Le
         scritte segnate deco (la scritta piccola della trama del Passaporto,
         un disegno di sicurezza) non sono da leggere. */
      const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
      const scatola = (M, x, y, w, h) => { const q = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([u, v]) => [M[0] * u + M[2] * v + M[4], M[1] * u + M[3] * v + M[5]]); const xs = q.map(c => c[0]), ys = q.map(c => c[1]); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; };
      const piena = e => e && (e.k === 'rett' || e.k === 'poli' || (e.k === 'cerchio' && !e.tratto) || (e.k === 'tracciato' && !!e.col));
      ['quadrato', 'verticale', 'orizzontale'].forEach(formato => l.pagine.forEach((pag, n) => {
        const d = libroDisegno(pag, Object.assign({}, ctx, { formato, numero: n, firma: n === l.pagine.length - 1 }));
        const foto = [], f0 = d.els.find(e => (e.k === 'rett' || e.k === 'tracciato') && e.col && !(e.a != null && e.a < 1)), carta = f0 ? f0.col : LIBRO_COL.pagina;
        const giro = (els, fondo, M, tondo) => els.forEach(e => {
          /* una foto in un ritaglio tondo: conta il quadrato dentro il tondo */
          if (e.k === 'foto') { const b = scatola(M, e.x, e.y, e.w, e.h), r = tondo ? 0.15 : 0; foto.push({ x: b.x + b.w * r, y: b.y + b.h * r, w: b.w * (1 - 2 * r), h: b.h * (1 - 2 * r) }); }
          else if ((e.k === 'testo' || e.k === 'riga') && !e.deco) {
            const box = e.k === 'testo' ? scatola(M, e.x, e.y, e.w, e.h) : scatola(M, e.x, e.y - e.mm * 0.72, e.w, e.mm * 0.86);
            const mm = (e.k === 'testo' ? e.pt * 25.4 / 72 : e.mm) * Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2]));
            out.push({ dove: formato + ' p' + n + ' ' + (pag.modello || pag.tipo), testo: e.k === 'testo' ? e.righe.join(' ') : e.testo, col: e.col, mm, fondo: fondo || (foto.some(r => sopra(box, r)) ? 'foto' : carta) });
          } else if (e.k === 'mappa') {
            if (libroSegni(e).some(x => x.n)) out.push({ dove: formato + ' p' + n, testo: '(i numeri sulla mappa)', col: LIBRO_COL.ink, fondo: LIBRO_COL.oro });
          } else if (e.k === 'gruppo' || e.k === 'ritaglio') {
            const p0 = (e.figli || [])[0], pieno = e.k === 'gruppo' && piena(p0);
            const sotto = fondo || carta;
            const M2 = e.m ? mul(M, e.m) : mul(M, [1, 0, 0, 1, e.x || 0, e.y || 0]);
            giro(e.figli || [], pieno ? (p0.a != null && p0.a < 1 ? (sotto === 'foto' ? 'foto' : mescola(p0.col, p0.a, sotto)) : p0.col) : fondo, M2, tondo || (e.k === 'ritaglio' && /a[\d.]+ [\d.]+ 0 1/.test(e.d || '')));
          }
        });
        giro(d.els, null, [1, 0, 0, 1, 0, 0], false);
      }));
      return out;
    });
    /* come nella miglioria 11: 4,5:1 il testo, 3:1 quello grande (da 18
       punti, 6,35 mm: il titolo, la frase della copertina, i numeri) */
    const male = coppie.filter(c => c.fondo === 'foto' || contrasto(c.col, c.fondo) < (c.mm >= 6.35 ? 3 : 4.5));
    ok('2. le scritte del libro hanno il contrasto 4,5:1 (3:1 quelle grandi) sulla carta su cui stanno, e nessuna sta sopra una foto', coppie.length > 100 && !male.length,
      `${coppie.length} scritte · ` + male.slice(0, 4).map(c => `${c.dove} «${c.testo.slice(0, 24)}» ${c.fondo === 'foto' ? 'sopra una foto' : contrasto(c.col, c.fondo).toFixed(2)}`).join(' | '));
    await p.close();
  });

  /* ── 3. le foto: la qualita' dello scatto, fino a 300 dpi ──────────── */
  if (fare(3)) await prova('3', async () => {
    const p = await apri(browser);
    const [grande, piccola] = await semina(p, [{ giorno: 0, w: 4000, h: 3000 }, { giorno: 1, w: 600, h: 450 }]);
    const info = await p.evaluate(async ([g, pc]) => {
      const t = T(), l = await libroPrepara(t), ctx = await libroContesto(t, l);
      const dov = k => l.pagine.findIndex(x => x.tipo === 'giorno' && (x.foto || []).includes(k));
      const iP = dov('l:' + pc);
      return { basse: libroFotoBasse(l, ctx), iP, iG: dov('l:' + g), numero: libroNumeroDi(l, l.pagine[iP]) };
    }, [grande, piccola]);
    const pdf = await pdfDi(p);
    const tutte = pdf.pagine.flatMap(fotoDi);
    ok('3. le foto vanno nel PDF in JPEG, mai sopra i 300 dpi', tutte.length >= 3 && tutte.every(i => dpiDi(i) <= 301), tutte.map(i => Math.round(dpiDi(i))).join(','));
    const gr = [...fotoDi(pdf.pagine[0]), ...fotoDi(pdf.pagine[info.iG] || { immagini: [] })];
    ok('3. la foto grande (4000 × 3000) entra alla qualità dello scatto fino a 300 dpi: copertina e pagina del giorno a 300', gr.length >= 2 && gr.every(i => dpiDi(i) >= 295), gr.map(i => `${i.w} px, ${Math.round(dpiDi(i))} dpi`).join(' · '));
    const pc = fotoDi(pdf.pagine[info.iP] || { immagini: [] });
    ok('3. la foto piccola (600 × 450) non si ingrandisce: nel PDF resta coi suoi pixel', pc.length === 1 && pc[0].w <= 600 && pc[0].h <= 450, pc.map(i => `${i.w} × ${i.h}`).join(','));
    const b = info.basse.find(x => x.ref === 'l:' + piccola);
    ok('3. ed è quella che si dice sotto i 300 dpi, alla sua pagina, coi punti per pollice giusti', info.basse.length === 1 && b && b.pagina === info.numero && pc[0] && Math.abs(b.dpi - dpiDi(pc[0])) <= 3,
      JSON.stringify(info.basse) + ' / PDF ' + (pc[0] ? Math.round(dpiDi(pc[0])) : '?'));
    const avviso = await p.evaluate(async () => { await apriLibro(1); apriLibroPdf(); await new Promise(r => setTimeout(r, 500)); return document.getElementById('lbdAvvisi').textContent; });
    ok('3. il foglio della stampa lo dice, con la pagina', avviso.includes(`1 foto verrebbe meno nitida, sotto i 300 punti per pollice: pagina ${info.numero}. Mettila più piccola, o scegline una più grande.`), avviso.slice(0, 160));
    const senza = await p.evaluate(async ([g, iP]) => { const t = T(), l = libroDi(t); l.pagine[iP].foto = ['l:' + g]; libroCambiato(t, l); await libroPdfDisegna(); return document.getElementById('lbdAvvisi').textContent; }, [grande, info.iP]);
    ok('3. con le foto grandi l\'avviso non c\'è', !/meno nitid/.test(senza), senza.slice(0, 120));
    await p.close();
  });

  /* ── 4. le pagine bianche per la tipografia ────────────────────────── */
  if (fare(4)) await prova('4', async () => {
    const p = await apri(browser);
    await semina(p, [{ giorno: 0 }, { giorno: 1 }]);
    const n = await p.evaluate(async () => (await libroPrepara(T())).pagine.length);
    for (const [par, nome] of [['', 'Come sono'], ['2', 'Numero pari'], ['4', 'Multiplo di 4']]) {
      const pdf = await pdfDi(p, 1, par), N = pdf.pagine.length;
      const attese = par === '4' ? Math.ceil(n / 4) * 4 : par === '2' ? Math.ceil(n / 2) * 2 : n;
      const bianca = g => !g.testo.trim() && !g.immagini.length;
      ok(`4. «${nome}»: ${attese} pagine in stampa (il libro ne ha ${n}, copertina compresa)`, N === attese, N + ' pagine');
      ok(`4. «${nome}»: le bianche (${attese - n}) stanno prima dell'ultima, che resta quella con la firma`,
        pdf.pagine.filter(bianca).length === attese - n && pdf.pagine.slice(n - 1, N - 1).every(bianca) && /Creato con GeppGo/.test((pdf.pagine[N - 1] || {}).testo || ''));
    }
    const nota = await p.evaluate(async () => { await apriLibro(1); apriLibroPdf(); await new Promise(r => setTimeout(r, 400)); libroParita('4'); await new Promise(r => setTimeout(r, 400)); return document.getElementById('lbdBody').textContent; });
    ok('4. il foglio della stampa dice quante pagine si stampano', nota.includes(`In stampa: ${Math.ceil(n / 4) * 4} pagine, copertina compresa.`), nota.slice(0, 200));
    await p.close();
  });

  /* ── 5. la firma, la lingua, la pagina a tutta foto ───────────────── */
  if (fare(5)) await prova('5', async () => {
    const p = await apri(browser, { lingua: 'fr' });
    await semina(p, [{ giorno: 0, w: 2400, h: 1600 }, { giorno: 1 }]);
    const pdf = await pdfDi(p);
    const con = pdf.pagine.map(g => /Créé avec GeppGo/.test(g.testo)), ult = pdf.pagine[pdf.pagine.length - 1];
    const logo = g => g.immagini.some(i => i.trasparente && !i.jpeg && i.w === 480 && i.h === 480);
    ok('5. col piano gratuito la firma, nella lingua dell\'app («Créé avec GeppGo»), col logo, solo sull\'ultima pagina', con[con.length - 1] && con.filter(Boolean).length === 1 && logo(ult) && pdf.pagine.filter(logo).length === 1,
      ult.testo.replace(/\n/g, ' | ').slice(-80));
    ok('5. e il file dice la sua lingua (/Lang fr)', pdf.lingua === 'fr', pdf.lingua);
    /* col Premium: niente firma; e una pagina a tutta foto */
    const iP = await p.evaluate(async () => { app.premium = true; save(); const t = T(), l = libroDi(t); const i = l.pagine.findIndex(x => x.tipo === 'giorno'); l.pagine[i].modello = 'piena'; libroCambiato(t, l); return i; });
    const pdf2 = await pdfDi(p);
    ok('5. col Premium la firma non c\'è, né il logo', !pdf2.pagine.some(g => /Créé avec GeppGo/.test(g.testo) || logo(g)));
    const g = pdf2.pagine[iP], W = 206 * PT, f = fotoDi(g)[0];
    const righe = g.testo.split('\n').filter(Boolean);
    ok('5. la pagina a tutta foto arriva al bordo dell\'abbondanza, e non ha il numero', f && vicino(f.wPt, W) && vicino(f.hPt, W) && !righe.includes(String(iP)), `${f ? (f.wPt / PT).toFixed(1) : '?'} mm · ${righe.join(' | ')}`);
    await p.close();
  });

  /* ── 6. 60 pagine e 200 foto, senza fermare il telefono ───────────── */
  if (fare(6)) await prova('6', async () => {
    const p = await apri(browser, { viaggi: [lungo(60)] });
    await p.evaluate(() => { app.currentTripId = 7; app.premium = true; save(); });
    const foto = [];
    for (let g = 0; g < 60; g++) for (let k = 0; k < (g < 20 ? 4 : 3); k++) foto.push({ giorno: g, w: k % 3 === 2 ? 1200 : 1600, h: k % 3 === 2 ? 1600 : 1200 });
    await semina(p, foto, 7);
    const libro = await p.evaluate(async () => { await apriLibro(7); const l = libroDi(app.trips.find(x => x.id === 7)); return { pagine: l.pagine.length, foto: l.pagine.reduce((n, x) => n + (x.foto || []).length, 0) }; });
    ok('6. il libro ha 60 pagine dei giorni e tutte le 200 foto', libro.pagine >= 63 && libro.foto >= 201, `${libro.pagine} pagine, ${libro.foto} foto messe`);
    const lavoro = await p.evaluate(async () => {
      apriLibroPdf(); await new Promise(r => setTimeout(r, 500));
      /* prima, che la misura funzioni: un lavoro lungo apposta si deve vedere */
      const misura = await new Promise(ok => {
        const v = [], po = new PerformanceObserver(l => l.getEntries().forEach(e => v.push(Math.round(e.duration))));
        po.observe({ type: 'longtask' });
        let x = 0; for (let i = 0; i < 6e8; i++) x = (x + i) % 1000003; window.__x = x;
        /* la voce del lavoro lungo arriva dopo, quando il browser ha tempo
           (su GitHub a volte dopo 300 ms): la si aspetta, fino a tre secondi */
        let n = 0;
        const guarda = () => { if (v.length || ++n > 30) { po.disconnect(); ok(v); } else setTimeout(guarda, 100); };
        setTimeout(guarda, 100);
      });
      const lunghi = [], valori = [], stati = [];
      const po = new PerformanceObserver(l => l.getEntries().forEach(e => lunghi.push(Math.round(e.duration))));
      po.observe({ type: 'longtask' });
      const bar = document.getElementById('lbdBarra'), st = document.getElementById('lbdStato');
      const mo = new MutationObserver(() => {
        const v = bar.getAttribute('aria-valuenow'); if (v && !bar.hidden && valori[valori.length - 1] !== v) valori.push(v);
        const s = st.textContent; if (s && stati[stati.length - 1] !== s) stati.push(s);
      });
      mo.observe(bar, { attributes: true }); mo.observe(st, { childList: true, characterData: true, subtree: true });
      const t0 = Date.now();
      document.querySelector('#lbdAzioni button').click();
      await new Promise(r => setTimeout(r, 300));
      while (libroPdfInCorso && Date.now() - t0 < 600000) await new Promise(r => setTimeout(r, 250));
      /* anche qui le voci degli ultimi lavori arrivano dopo: un secondo */
      await new Promise(r => setTimeout(r, 1000));
      po.disconnect(); mo.disconnect();
      return { misura, lunghi, valori: valori.map(Number), stati, ms: Date.now() - t0, pronto: !!libroPdfPronto, nome: libroPdfPronto && libroPdfPronto.name, peso: libroPdfPronto && libroPdfPronto.size,
        tasto: document.querySelector('#lbdAzioni button').textContent, stato: st.textContent };
    });
    const piuLungo = Math.max(0, ...lavoro.lunghi);
    /* dagli interni nello stile della copertina (dicembre 2026) ogni giorno
       ha la sua apertura e la pagina di fronte, e le foto in piu' le loro
       pagine: le pagine del PDF sono quelle del libro (piu' la bianca per
       il numero pari) */
    const nPdf = libro.pagine + (libro.pagine % 2);
    ok(`6. il PDF di ${nPdf} pagine e 200 foto si fa`, lavoro.pronto, `${Math.round(lavoro.ms / 1000)} s, ${Math.round((lavoro.peso || 0) / 1048576)} MB · ${lavoro.stato}`);
    ok('6. (la misura dei lavori lunghi funziona: uno fatto apposta si vede)', lavoro.misura.some(d => d >= 50), lavoro.misura.join(',') + ' ms');
    ok('6. senza fermare il telefono: nessun lavoro lungo più di 400 ms', piuLungo < 400, `il più lungo ${piuLungo} ms, ${lavoro.lunghi.length} sopra i 50 ms`);
    const sale = lavoro.valori.every((v, i) => !i || v >= lavoro.valori[i - 1]);
    ok('6. la barra va avanti, sempre in su, fino in fondo', lavoro.valori.length >= 20 && sale && lavoro.valori[lavoro.valori.length - 1] >= 95, lavoro.valori.slice(0, 6).join(',') + '…' + lavoro.valori.slice(-3).join(','));
    ok(`6. e dice a che punto è («Pagina 12 di ${nPdf} · foto 40 di 201»)`, lavoro.stati.some(s => new RegExp(`^Pagina \\d+ di ${nPdf} · foto \\d+ di 201$`).test(s)) && /Il PDF è pronto: Fotolibro - Lunga Italia\.pdf/.test(lavoro.stato), lavoro.stati.slice(0, 3).join(' | ') + ' … ' + lavoro.stato);
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#lbdAzioni button')]);
    const buf = fs.readFileSync(await dl.path()), pdf = leggiPdf(buf);
    ok('6. «' + lavoro.tasto.trim() + '» consegna il file, col nome del libro', dl.suggestedFilename() === 'Fotolibro - Lunga Italia.pdf' && buf.length === lavoro.peso, dl.suggestedFilename() + ' · ' + buf.length);
    const jpeg = pdf.pagine.flatMap(fotoDi);
    ok(`6. ed è sano: ${nPdf} pagine, tutte le foto in JPEG fino a 300 dpi, tabella xref giusta`, pdf.pagine.length === nPdf && jpeg.length >= 201 && jpeg.every(i => dpiDi(i) <= 301) && pdf.xref.ok,
      `${pdf.pagine.length} pagine, ${jpeg.length} foto, ${pdf.xref.errori.slice(0, 2).join('; ')}`);
    await p.close();
  });

  /* ── 7. con WebKit, il motore di Safari ───────────────────────────── */
  if (fare(7)) await prova('7', async () => {
    let wk;
    try { wk = await apriWebKit(); } catch (e) {
      console.log('WebKit non parte: ' + String(e.message).split('\n')[0]);
      ok('7. WebKit', !process.env.PROVE_TUTTE, 'saltata: WebKit non è installato (npx playwright install webkit)' + (process.env.PROVE_TUTTE ? ' — e qui non si può saltare' : ''));
      return;
    }
    /* Da file:// WebKit non legge i file accanto alla pagina (i caratteri del
       libro): l'app si apre in http, come sul sito. Senza service worker, che
       chiederebbe exifr e le sagome alla CDN vera: le prove non escono. La
       pagina e' quella che si sta provando (anche la copia che va online). */
    const file = APP.startsWith('file://') ? decodeURIComponent(APP.slice(7)) : path.join(RADICE, 'Index 2.1.html');
    const srv = await serverFinti({ html: fs.readFileSync(file, 'utf8') });
    try {
      const opzioni = { hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: 'block' };
      const p = await apriPagina(wk, { indirizzo: srv.app + '/Index%202.1.html', errori, chiave: 'wk-' + Math.random(), opzioni });
      await instrada(p, {});
      await semina(p, [{ giorno: 0, w: 2400, h: 1600 }, { giorno: 0, w: 1200, h: 1600 }, { giorno: 1 }]);
      const v = await p.evaluate(async () => {
        await apriLibro(1); await new Promise(r => setTimeout(r, 500));
        /* la copertina (la Mappa d'oro) mette le foto tonde quando le ha lette
           dal telefono: si aspetta che ci siano, fino a 8 secondi (su GitHub
           WebKit ci mette piu' di mezzo secondo) */
        for (let i = 0; i < 80 && !document.querySelector('#lbBody .lb-copertina image[href]'); i++) await new Promise(r => setTimeout(r, 100));
        const car = [...document.fonts].filter(f => /^Libro /.test(f.family) && f.status === 'loaded').length;
        const pagine = document.querySelectorAll('#lbBody svg.lb-pag').length, foto = !!document.querySelector('#lbBody .lb-copertina image[href]');
        await libroSfoglia(0); await new Promise(r => setTimeout(r, 600));
        const n0 = document.getElementById('lbsN').textContent;
        libroGira(1); await new Promise(r => setTimeout(r, 1500));
        return { car, pagine, foto, n0, n1: document.getElementById('lbsN').textContent };
      });
      /* il percorso, l'apertura e la pagina dei due giorni, i numeri */
      ok('7. in WebKit il libro si apre coi suoi caratteri, con le foto, e le pagine girano', v.car === 5 && v.pagine >= 7 && v.foto && v.n0 === 'Copertina' && v.n1 === 'Pagina 1 di 6', JSON.stringify(v));
      const pdf = await pdfDi(p, 1, '2'), W = 206 * PT, g0 = pdf.pagine[0] || {};
      ok('7. e il PDF è sano: misure, abbondanza, caratteri dentro, foto in JPEG, tabella xref', pdf.pagine.length === 8 && !!g0.media && vicino(g0.media[2], W) && vicino(g0.trim[0], 3 * PT) && pdf.caratteri.length === 5 && pdf.caratteri.every(c => c.incorporato) && pdf.pagine.flatMap(fotoDi).length >= 3 && pdf.xref.ok && /Giappone/.test(g0.testo),
        `${pdf.pagine.length} pagine, ${pdf.caratteri.length} caratteri, ${pdf.pagine.flatMap(fotoDi).length} foto, xref ${pdf.xref.ok}`);
      await p.close();
      const q = await apriPagina(wk, { indirizzo: srv.app + '/Index%202.1.html', errori, viaggi: [], chiave: 'wk2-' + Math.random(), opzioni });
      await instrada(q, {});
      const base = await jpegDalBrowser(q, { w: 1600, h: 1200 });
      await q.evaluate(() => apriLibroRullino()); await q.waitForTimeout(400);
      await q.setInputFiles('#lbrFile', [
        { name: 'a.jpg', mimeType: 'image/jpeg', buffer: conExif(base, { quando: '2025:06:01 10:15:00', lat: 41.9010, lng: 12.4834 }) },
        { name: 'b.jpg', mimeType: 'image/jpeg', buffer: conExif(base, { quando: '2025:06:02 11:40:00' }) }]);
      await q.waitForFunction(() => !document.getElementById('mLibroRullino').classList.contains('active') && !!document.querySelector('#lbBody .lb-mini'), null, { timeout: 60000 }).catch(() => {});
      const w = await q.evaluate(() => { const t = app.trips[app.trips.length - 1]; return t ? { nome: t.name, giorni: t.days.map(d => d.date), tappe: t.days.map(d => d.activities.map(a => a.name)) } : null; });
      ok('7. e dal rullino legge data e posizione dello scatto', !!w && w.nome === 'Roma 2025' && JSON.stringify(w.giorni) === '["2025-06-01","2025-06-02"]' && JSON.stringify(w.tappe) === '[["Fontana di Trevi"],[]]', JSON.stringify(w));
      await q.close();
    } finally { srv.chiudi(); await wk.close(); }
  });

  /* ── 8. le foto alla risoluzione piu' alta che c'e' ────────────────── */
  if (fare(8)) await prova('8', async () => {
    const ORIG = { 'Kinkakuji_inverno.jpg': [4000, 3000], 'Ryoanji_piccola.jpg': [1000, 750] };
    let wiki = null;
    /* Wikimedia finto sopra instrada (le sagome, Nominatim): le rotte posate
       dopo vincono */
    const p = await apriPagina(browser, { errori, chiave: 'pdf8-' + Math.random(), prima: async q => { await instrada(q, {}); wiki = await wikimediaFinto(q, ORIG); } });
    /* un cloud finto quanto basta: la foto piena di un compagno da un
       indirizzo firmato (un data: fatto qui), se c'e' */
    await p.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 2000; c.height = 1500;
      const g = c.getContext('2d'); g.fillStyle = '#4a6b8a'; g.fillRect(0, 0, c.width, c.height);
      window.__piene = { 'c1/yuri.jpg': c.toDataURL('image/jpeg', 0.8) };
      const q = { select() { return q; }, eq() { return q; }, then(ok) { return Promise.resolve({ data: [], error: null }).then(ok); } };
      sb = { from: () => q, storage: { from: () => ({ createSignedUrl: percorso => Promise.resolve({ data: window.__piene[percorso] ? { signedUrl: window.__piene[percorso] } : null }) }) } };
      session = { user: { id: 'uid-zelda', email: 'q@x.it' } }; myUid = 'uid-zelda';
    });
    const ids = await semina(p, [{ giorno: 0, w: 3000, h: 2000 }, { giorno: 1, w: 480, h: 360, chi: 'uid-yuri', cloudId: 'k-yuri', soloMini: true }]);
    await p.evaluate(async id => {
      const db = await idbP(), v = await new Promise(ok => { const q = db.transaction('ph').objectStore('ph').get(id); q.onsuccess = e => ok(e.target.result); });
      v.percorso = 'c1/yuri.jpg';
      await new Promise(ok => { const q = db.transaction('ph', 'readwrite').objectStore('ph').put(v); q.onsuccess = ok; });
      const t = T(), l = await libroPrepara(t); libroCambiato(t, l);
    }, ids[1]);
    /* la foto del compagno in copertina («La tua foto»), a tutta pagina: 206
       mm con l'abbondanza vogliono 2433 pixel; il cloud ne ha 2000 × 1500,
       e sul quadrato se ne vede un quadrato di 1500 (la miniatura ne avrebbe
       360) */
    await cambia(p, (t, l) => { Object.assign(l.pagine[0], { stile: 'foto', mia: 'c:k-yuri', foto: ['c:k-yuri'] }); });
    const prima = await p.evaluate(async () => { await apriLibro(1); apriLibroPdf(); await new Promise(r => setTimeout(r, 700)); return document.getElementById('lbdAvvisi').textContent; });
    const pdf = await pdfDi(p);
    const cop = fotoDi(pdf.pagine[0]);
    ok('8. la foto di un compagno che sul telefono è solo una miniatura (480 px) va nel PDF intera, dal cloud (2000 × 1500: in copertina il quadrato di 1500)', cop.length === 1 && cop[0].w === 1500 && cop[0].h === 1500, cop.map(i => `${i.w} × ${i.h}`).join(','));
    const dopo = await p.evaluate(async () => { await libroCreaPdfOra(); await new Promise(r => setTimeout(r, 600)); return { avvisi: document.getElementById('lbdAvvisi').textContent, stato: document.getElementById('lbdStato').textContent }; });
    ok('8. l\'avviso dei 300 dpi si fa sui pixel veri: prima del PDF quella foto non si sa, fatto il PDF dice la copertina (1500 px per 206 mm: 185 dpi)',
      !/meno nitid/.test(prima) && /1 foto verrebbe meno nitida, sotto i 300 punti per pollice: la copertina\./.test(dopo.avvisi) && /pronto/.test(dopo.stato), JSON.stringify({ prima: prima.slice(0, 90), dopo }));
    /* senza la foto piena nel cloud (o senza rete): il PDF non si fa con la
       miniatura, si ferma e lo dice */
    const senza = await p.evaluate(async () => {
      const db = await idbP(), tutte = await new Promise(ok => { const q = db.transaction('ph').objectStore('ph').getAll(); q.onsuccess = e => ok(e.target.result); });
      for (const v of tutte.filter(x => x.cloudId === 'k-yuri')) { delete v.data; await new Promise(ok => { const q = db.transaction('ph', 'readwrite').objectStore('ph').put(v); q.onsuccess = ok; }); }
      delete window.__piene['c1/yuri.jpg'];
      apriLibroPdf(); await new Promise(r => setTimeout(r, 400));
      await libroCreaPdfOra(); await new Promise(r => setTimeout(r, 400));
      return { stato: document.getElementById('lbdStato').textContent, pronto: !!libroPdfPronto };
    });
    ok('8. se la foto piena del compagno non arriva, il PDF non usa la miniatura: si ferma e dice di collegarsi e riprovare', !senza.pronto && senza.stato === 'Le foto dei compagni vanno nel PDF intere, e ora non arrivano: collegati e riprova.', JSON.stringify(senza));
    /* Wikimedia: in copertina chiede il gradino per i 300 dpi (3840, non
       1280) e lo riduce alla misura della stampa (la foto del compagno torna
       nel cloud: e' ancora nelle pagine dei giorni) */
    await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 2000; c.height = 1500; c.getContext('2d').fillRect(0, 0, 2000, 1500); window.__piene['c1/yuri.jpg'] = c.toDataURL('image/jpeg', 0.8); });
    await cambia(p, (t, l, u) => { Object.assign(l.pagine[0], { mia: 'w:' + u, foto: ['w:' + u] }); }, miniatura('Kinkakuji_inverno.jpg', 400));
    const da = wiki.richieste.length;
    const pw = await pdfDi(p), cw = fotoDi(pw.pagine[0]), chieste = wiki.richieste.slice(da).map(u => decodeURIComponent(u.split('/').pop()));
    ok('8. una foto di Wikimedia a tutta pagina: si chiede il gradino che basta ai 300 dpi (3840 px) e nel PDF è a 300 dpi', chieste.includes('3840px-Kinkakuji_inverno.jpg') && cw.length === 1 && dpiDi(cw[0]) >= 295,
      `chieste ${chieste.join(', ')} · nel PDF ${cw.map(i => `${i.w} px, ${Math.round(dpiDi(i))} dpi`).join(',')}`);
    /* l'originale di Wikimedia troppo piccolo: l'avviso c'e' gia' prima del PDF */
    await cambia(p, (t, l, u) => { Object.assign(l.pagine[0], { mia: 'w:' + u, foto: ['w:' + u] }); }, miniatura('Ryoanji_piccola.jpg', 330));
    const avvisoW = await p.evaluate(async () => { libroPdfPronto = null; await libroPdfDisegna(); return document.getElementById('lbdAvvisi').textContent; });
    ok('8. e con un originale di Wikimedia troppo piccolo (1000 px) l\'avviso dei 300 dpi c\'è già prima di fare il PDF', /1 foto verrebbe meno nitida, sotto i 300 punti per pollice: la copertina\./.test(avvisoW), avvisoW.slice(0, 160));
    await p.close();
  });

  console.log('\n' + r.join('\n'));
  const falliti = r.filter(x => x.includes('FALLITO')).length;
  console.log(`\n${r.length - falliti}/${r.length} passati`);
  const veri = errori.filter(e => !/ERR_BLOCKED_BY_CLIENT|Failed to load resource/.test(e));
  if (veri.length) console.log('\nErrori in pagina:\n' + [...new Set(veri)].slice(0, 15).join('\n'));
  await browser.close();
  process.exit(falliti || veri.length ? 1 : 0);
})();
