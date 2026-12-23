# GeppGo — regole di progetto

## Cos'è

PWA per organizzare viaggi di gruppo, in un unico file HTML: **`Index 2.1.html`**
(~33.000 righe; `index.html` rimanda solo lì). JavaScript vanilla, niente
framework, niente build step per lavorare: l'unico passaggio è la copia
senza commenti che va online, fatta da sola (vedi «La copia che va online»). Interfaccia scritta in italiano; l'app si traduce
da sola in inglese, spagnolo, francese e portoghese seguendo la lingua del
telefono (i dizionari stanno dentro l'HTML). Sviluppatore singolo che lavora da
iPhone. Hosting statico su GitHub Pages: **ogni push su `main` va online**
(i rami no), quindi su `main` arriva solo codice verificato.

La versione è la costante **`VERSIONE_APP`** in `Index 2.1.html` (data e ora,
`'AAAA-MM-GG HH:MM'`). È l'unico numero di versione che l'utente vede: il
Profilo la mostra nella scheda dell'account («GeppGo · 2026-10-06 12:00») e
nella scheda Versione («Versione del 6 ottobre 2026, 12:00», nella lingua
scelta). Il valore di adesso si legge nel codice, non qui. Non esiste un numero
di build: la vecchia «build rXX» era scritta a mano, non la aggiornava nessuno
ed è stata tolta. La `version` di `package.json` non compare da nessuna parte.

## Leggi prima di tutto

**`DA-FARE.md`** — a che punto è il progetto, cosa manca, e le cose scoperte a
caro prezzo che non conviene riscoprire. Le sessioni non si ricordano fra loro:
quel file è la memoria.

## Com'è fatta (vincoli fissi)

- **L'app sta tutta in `Index 2.1.html`**: niente file JS/CSS separati
  dell'app. Fuori ci sta solo quello che non può stare dentro: `sw.js` (il
  service worker deve essere un file a sé), `manifest.webmanifest`,
  `privacy.html` con le sue traduzioni (`privacy-en/es/fr/pt.html`: l'app
  apre quella della sua lingua, e in caso di dubbio vale l'italiano),
  `index.html`, le icone (`icona.svg` e i PNG in `icone/`, fatti dal logo
  con `npm run icone`, cioè `test/fai-le-icone.js`), i caratteri del PDF
  del fotolibro (`caratteri/`), le sagome del Manifesto (`dati/`), le funzioni Supabase
  in `supabase/functions/`, le prove in `test/`, il test book e il
  viaggio di prova in `docs/` (vedi «Il test book»). Le librerie arrivano da CDN (MapLibre GL JS per
  le mappe, supabase-js, jsQR, ZXing, bwip-js, SheetJS per i file di Excel,
  fflate per il file del backup, jsPDF per il PDF dell'itinerario, exifr per
  le foto del rullino del fotolibro; pdf.js per i PDF),
  **mai bloccanti**: stanno in
  `LIBRERIE` dentro l'HTML, ognuna con la versione esatta e un file che esiste
  davvero nel pacchetto, e si caricano con `caricaLibreria` — supabase-js
  all'avvio senza fermarlo, le altre quando servono. La stessa
  lista sta in `sw.js`, che le tiene per l'offline: una prova le confronta.
  SheetJS, che pesa più di tutte le altre insieme, non si scarica in
  sottofondo: ha `alMomento:true` nell'app e sta in `LIBRERIE_AL_MOMENTO` di
  `sw.js`; arriva la prima volta che si apre l'importazione, e da lì resta.
  Lo stesso jsPDF (420 KB): arriva la prima volta che si crea il PDF
  dell'itinerario. E MapLibre (un mega, col suo foglio di stile): arriva la
  prima volta che a schermo c'è una mappa (vedi «Le mappe»). E exifr, la
  prima volta che si fa un fotolibro dalle foto del rullino; le sagome dei
  paesi del fotolibro (`world-atlas`, un file di dati) arrivano la prima
  volta che un libro ha una mappa, e `sw.js` le tiene in `DATI_AL_MOMENTO`;
  le sagome del Manifesto (`dati/sagome-manifesto-N.json`, un file nostro)
  la prima volta che una copertina le vuole, e `sw.js` le tiene in
  `DATI_LIBRO` come i caratteri del libro.
  SheetJS viene da `cdn.sheetjs.com` (il pacchetto «xlsx» su npm è fermo
  alla 0.18.5, con falle note): anche le prove lo installano da lì, quindi
  l'ambiente di lavoro deve poter raggiungere quel dominio.
  I caratteri di Google arrivano con un `<link>` che non ferma la pagina
  (mai un `@import`), e la service worker li tiene da parte.
- **La copia che va online è generata.** Pages non pubblica il repo così
  com'è: a ogni push su `main`, `.github/workflows/pubblica.yml` fa con
  `test/fai-il-sito.js` (`npm run sito`) la cartella `_site/`, cioè gli
  stessi file del sito senza i commenti di JavaScript, CSS e HTML (restano
  solo quelli di licenza, `/*! … */`), senza i rientri del JavaScript e coi
  dizionari in tabella (ogni frase italiana una volta sola, con accanto le
  sue traduzioni: per questo in un dizionario le lingue hanno le stesse
  frasi nello stesso ordine), e pubblica quella: circa 340 KB compressi in
  meno a ogni avvio, quasi sette secondi col campo debole. Si
  lavora sempre su `Index 2.1.html`, coi commenti: **la copia non si
  modifica mai a mano**, si rifà, e non sta nel repo (`_site/` è in
  `.gitignore`). Prima di uscire la copia si confronta con l'originale
  token per token (stessi token, stessi a capo dove contano; i dizionari,
  riletti, voce per voce), e le prove
  girano anche su di lei: le parti «copia» di `prove.yml`, cioè
  `APP_URL=file://…/_site/Index%202.1.html npm run test:app` divisa in
  quattro. Un file nuovo
  che il telefono deve aprire va aggiunto alle liste in cima a
  `fai-il-sito.js`, se no online non c'è; prove, documenti, SQL e funzioni
  non vanno online. Perché Pages pubblichi la copia, in Settings › Pages la
  fonte dev'essere «GitHub Actions»: finché resta sul ramo, online va il file
  coi commenti, e il flusso lo dice con un avviso.
- **Le anteprime di stile** (`anteprime/`, novembre 2026) non sono l'app:
  pagine a sé, con dati finti, approvate come riferimento per ridisegnare le
  schermate (vedi «Stile»). Non hanno traduzioni, non entrano in
  `MAPPA_APP`, e cambiarle non cambia `VERSIONE_APP` né `CACHE_NAME`. Vanno
  online così come sono (`anteprime` è fra le `CARTELLE` di
  `fai-il-sito.js`), e si guardano con `node test/anteprime-dal-vivo.js`,
  che esce in rete apposta e non fa parte di `npm test`. Cosa c'è dentro, da
  dove vengono mappa e foto e quanti pezzi di mappa costano sta in
  `DA-FARE.md`. `anteprime/copertine.html` (dicembre 2026) sono le
  copertine del fotolibro in sei stili e una doppia pagina: SVG in
  millimetri coi caratteri del PDF del libro (`../caratteri/`), senza rete,
  stampabili a 20 × 20 cm. Biglietto, Passaporto, Mappa d'oro e Manifesto
  sono approvati e stanno nell'app uguali (vedi «Il fotolibro»). Si rifà con
  `node test/fai-le-copertine.js`, mai a mano. `anteprime/sagome.html` sono
  le sagome del Manifesto, una per città o paese: le disegna
  `test/fai-le-sagome.js`, che scrive anche il file che l'app scarica
  (`dati/sagome-manifesto-N.json`; cambiando le sagome si alza N, nel
  generatore, in `SAGOME_M_URL` e in `DATI_LIBRO` di `sw.js`, perché il
  telefono non tenga il file vecchio). `anteprime/interni-libro.html`
  (dicembre 2026, approvata, e nell'app uguale: vedi «Il fotolibro») sono
  le pagine dentro il libro nello stile di ognuna delle cinque copertine:
  per ognuna la copertina, un giorno e una pagina di foto. Si rifà con
  `node test/fai-gli-interni.js`, che
  prende copertine e pezzi da `fai-le-copertine.js`. La prova
  `test/prova-copertine.js` (in `npm test`) guarda che le tre pagine si
  aprano senza errori, che copertine e doppie pagine restino della loro
  misura e che pagine e file siano quelli dei generatori.
- **Backend: Supabase** — account, sincronizzazione dei viaggi, foto, le
  funzioni `vicini` e `geo` (il ponte della mappa), `link-mappe` (apre i
  link corti di Google Maps) e `calendario` (il calendario che si aggiorna:
  si pubblica senza il controllo della chiave, perché il calendario del
  telefono non ne manda, e la protezione è il codice lungo nel link, uno per
  persona e per viaggio, tabella `calendari`), «A raccolta», la valigia, il
  tetto di spesa personale e le impostazioni.
  Le funzioni si pubblicano da sole con `.github/workflows/funzioni.yml` a
  ogni push su `main` che le tocca: una funzione nuova va aggiunta lì. Senza
  account i dati restano solo sul telefono. `supabase-schema.sql` è la verità
  sul database: si rilancia quante volte si vuole senza danni. Una tabella
  nuova si consegna anche come file a sé in `supabase/migrazioni/`, da
  lanciare a mano nel SQL Editor; finché non c'è, l'app lavora in locale
  senza dire niente. Prima di modificare un progetto Supabase vero si
  guarda com'è fatto (`test/guarda-il-database.sql`).
- **I dati di chi non ha l'account** (blocco I DATI AL SICURO nell'HTML):
  l'app lo dice alla prima apertura a chi ha già viaggi, dopo il primo
  viaggio, e poi al massimo una volta a settimana; spiega la Home a chi usa
  Safari su iPhone, chiede la memoria persistente, e il backup è uno zip con
  dati, valigie e le foto messe dall'utente (fflate; quelle dei compagni no)
  che si consegna col foglio Condividi; il ripristino accetta anche il
  vecchio JSON. Con l'account un viaggio condiviso non si ripristina mai
  sopra quello del gruppo: torna come copia privata, con un id nuovo. Un
  viaggio che arriva nel cloud creando l'account si porta dietro le sue
  foto. «Esci» non lascia indietro modifiche o foto senza dirlo.
- **Dentro finché non si esce** (dicembre 2026, blocco «DENTRO FINCHE' NON
  SI ESCE»; il guasto e le prove in `DA-FARE.md`): la schermata di accesso
  compare solo se si esce (Esci, «Annulla» del recupero, account eliminato)
  o se il server dice chiaramente che la sessione non vale più (un 400, 401
  o 403 in JSON al rinnovo: allora supabase-js la toglie, arriva
  SIGNED_OUT, e il modulo dice «La sessione non vale più…» con l'email già
  scritta). Mai per la rete, il tempo o una ricarica: se il rinnovo del
  biglietto d'accesso non riesce, l'app resta dentro coi dati del telefono
  (`dentroSenzaRete`, il Profilo mostra l'account e «Il cloud aspetta la
  rete…»), il cloud aspetta e supabase-js riprova da solo; appena il
  rinnovo riesce (TOKEN_REFRESHED) il cloud riparte. Chi chiede «chi è
  dentro» usa `utenteDelTelefono()`, non `session`. `fetchCloud` (il
  `fetch` di supabase-js) dà al rinnovo 15 secondi e fa diventare errore di
  rete tutto quello che non è un no chiaro del server (troppe richieste, le
  pagine d'errore di chi sta in mezzo, una rete d'albergo); la sessione si
  scrive anche col telefono pieno (`memoriaSessione`). Le uscite volute
  passano da `esciDaSupabase`, che toglie la sessione subito anche mentre
  il rinnovo aspetta. `test/prova-sessione.js` (WebKit come un iPhone).
- **Due telefoni, nessuna perdita**: un viaggio si unisce lista per lista
  (spese, tappe, alberghi, biglietti, posti, persone: per id, con le lapidi
  `_del*` di quello che è stato tolto) e, per il resto, campo per campo con
  l'ora della modifica (`_ct`, che mette `save()`); gli alloggi anche dentro,
  campo per campo, ognuno con le sue ore (`h._ct`, `unisciAlloggi`), e dopo
  l'unione le loro tappe di check-in e check-out non si doppiano
  (`alloggiRiparaTappe`); le tappe si uniscono una per una, campo per campo, a
  tre vie con l'ultima copia arrivata al cloud (`unisciTappe`: l'orario tutto
  insieme, e così la posizione), e stanno in un giorno solo, quello di chi le
  ha spostate; i viaggi senza ore si
  uniscono a tre vie con l'ultima copia arrivata al cloud. `syncPush` legge
  il cloud prima di scrivere. La valigia, le impostazioni e il tetto di spesa
  della persona (chiave `tetto:<id del viaggio>`) stanno nella tabella
  `dati_personali`, che ognuno legge e scrive solo per sé (i compagni no),
  unite voce per voce e chiave per chiave. Restano del telefono lingua,
  permessi, piano e memorie di lavoro. I tetti di spesa del gruppo sono campi
  del viaggio, uno per tetto (`tetto`, `tettoCat_<categoria>`): li cambiano
  solo gli admin (`sonoAdmin`), nel cloud il guardiano `trips_tetti_custoditi`
  li rimette com'erano, ore in `_ct` comprese, senza respingere il resto
  dell'aggiornamento, e il telefono di chi admin non è li prende sempre dal
  cloud (`tettiDalCloud`).
- **Indirizzo pubblico**: la costante `INDIRIZZO_PUBBLICO` (nella
  configurazione, dentro l'HTML) vale
  `https://87jg2gk7tn-bit.github.io/GeppGo/Index%202.1.html`. È dove tornano
  i link delle email di Supabase e da dove partono gli inviti. **Quando l'app
  passerà su un dominio suo va aggiornata**, insieme a Site URL e Redirect
  URLs in Supabase (Authentication › URL Configuration): un indirizzo che non
  sta lì Supabase lo scarta senza dirlo. E insieme alla chiave di Esri
  (`ESRI_CHIAVE`, vedi «Le mappe»), che vale solo dagli indirizzi scritti in
  lei. I link delle email usano il flusso
  «implicit»: si aprono in Safari anche quando la richiesta parte dall'app
  sulla Home, quindi un flusso che pretende la stessa memoria (PKCE) non va.
  Le email di accesso (recupero, link d'accesso, conferma) le spedisce
  Supabase: col servizio di serie arrivano solo agli indirizzi del team del
  progetto, due all'ora, quindi per chi usa l'app serve un servizio SMTP
  collegato (`DA-FARE.md`). Gli errori dell'invio passano tutti da
  `erroreEmail`, che legge codice e stato dell'errore (non il messaggio
  inglese) e dice il perché senza dare la colpa a chi usa l'app; un'email
  senza account risponde come un invio riuscito, per non dire chi ha un
  account (`test/prova-recupero.js`).
- **Le mappe** (novembre 2026): **MapLibre GL JS** (5.24.0, l'ultima che si
  carica con un `<script>`: dalla 6 è solo a moduli) con le mappe di base di
  **Esri** (ArcGIS Location Platform, account gratuito, permesso
  «Basemaps»): il satellite coi **colori veri**, senza viraggi — nel tema
  chiaro com'è, nel tema scuro solo un po' più scuro (`raster-brightness-max`,
  che abbassa i tre colori della stessa misura), mai grigio, seppia, sopra
  un fondo colorato o con un velo colorato (`MAPPA_TONI`, e le mappine ferme
  di Scopri col foglio di stile; correzioni dal telefono, novembre 2026: i
  toni delle anteprime, grigio sopra l'arancio e blu notte, facevano
  sembrare la foto una vecchia cartina) — e, da `ZOOM_CITTA` in su, strade
  e nomi dallo stesso stile di Esri, nella lingua dell'app.
  **La chiave sta nella costante `ESRI_CHIAVE`** (in `Index 2.1.html`,
  blocco «LE MAPPE»), e solo lì (`test/prova-mappe.js` lo controlla su tutti
  i file del repo; le prove la leggono da lì). È pubblica per forza — sta
  nella pagina, come in ogni mappa sul web — ma vale solo da
  `https://87jg2gk7tn-bit.github.io` e solo per le mappe di base: copiata
  altrove Esri la rifiuta. **Scade a novembre 2027**: va rifatta prima, dal
  sito di ArcGIS Location Platform. Un indirizzo nuovo (un dominio suo,
  l'app nativa) va aggiunto alla chiave, e cambiare gli indirizzi la rende
  non valida: si rifà. Tutte le mappe nascono da `nuovaMappa` (Oggi,
  Programma, Tutto il viaggio col globo, la scheda del viaggio, la scheda di
  un posto); le mappine dei risultati di Scopri sono immagini ferme
  (`mappinaFerma`), perché otto mappe WebGL una sotto l'altra un telefono
  non le regge. Una mappa WebGL non si rifà a ogni disegno: quella di Oggi
  resta viva fra un disegno della Home e l'altro (`homeMapTenibile`), e si
  rifanno solo segnaposto e percorso. E non lavora per niente: la misura la
  segue `nuovaMappa` (non MapLibre, che ridisegnava tutto quando il
  riquadro si nascondeva), `rimisura` e `datiMappa` non fanno niente se
  misura e dati sono quelli di prima, e sopra una mappa niente si muove per
  sempre (l'eco della prossima tappa batte tre volte): ogni fotogramma
  sopra WebGL è un disegno, e con la pagina ferma il telefono deve poter
  dormire. Una mappa nascosta (quella di Oggi mentre si guarda un'altra
  schermata: il riquadro misura 0×0) non si muove e non disegna: i
  fotogrammi che chiede (`triggerRepaint`, rifatto in `nuovaMappa`)
  aspettano che torni a vista; col globo MapLibre si ridisegnava a ogni
  fotogramma, e su GitHub il lavoro ammucchiato fermava la pagina dopo
  (`prova-mappe` 8, `DA-FARE.md`). Un conto che prova tante camere
  (l'inquadratura di Oggi) le prova su una copia (`m.transform.clone()`),
  mai spostando la mappa vera in un giro: ogni spostamento risveglia mappa
  e segnaposto, e con l'orologio finto delle prove l'avvio durava secondi.
  La mappa di Oggi (novembre 2026) e' inclinata e a tutta larghezza, col
  cielo dentro (sopra la foto e sotto i segnaposto, `ogCieloNellaMappa`),
  e **si muove con due dita**
  (`cooperativeGestures`, opzione `dueDita` di `nuovaMappa`): con un dito si
  scorre la pagina, e se ci si prova la mappa lo dice, tradotto; sul
  computer Ctrl o ⌘ con la rotellina. «Tutto il viaggio» in Oggi allarga la
  stessa mappa alle citta' del viaggio, con «Torna a oggi»; la mappa con
  tutte le tappe resta nel Programma e nella scheda del viaggio. La
  cartina della scheda di un posto e' ferma (`ferma`). **Da lontano le
  tappe vicine fanno un gruppo** (dicembre 2026, blocco «I GRUPPI SULLA
  MAPPA»): in Oggi, nel Programma e in Tutto il viaggio i segni che si
  coprirebbero diventano uno solo col numero («9 tappe», `gruppoHtml`, col
  letto se dentro c'è un alloggio, che ci entra come le tappe); il tocco
  avvicina la mappa finché si separano, e nello stesso posto o allo zoom
  massimo apre il loro elenco (`gruppoAvvicina`, `ogApriGruppo`). Niente
  sta sotto quello che sta sopra la mappa (la testata di Oggi, il meteo,
  «Tutto il viaggio», i tasti, la citazione: `mappaOstacoli`, `copertoDa`
  di `nuovaMappa`): un segno lì sotto si nasconde, e l'inquadratura lascia
  libero il lato del comando (`cameraLibera`, opzione `raggio` di
  `camera`); finché nessuno muove la mappa, l'inquadratura si rifà quando
  quello che sta sopra cambia (la citazione che si allunga all'arrivo
  dello stile di Esri, l'avviso, la misura: `reinquadra`). I cartellini
  dei mezzi stanno solo dove c'è posto
  (`ogCartellini`). `test/prova-gruppi.js`. MapLibre si chiede a schermata
  d'apertura sparita (`dopoLApertura`), mai durante l'avvio, perché non
  contenda la banda alla prima schermata. Ogni mappa porta la citazione
  «Powered by Esri · ©
  OpenStreetMap · Fonti» (`dirittiMappa`; «Fonti» apre l'elenco di chi ha
  fatto immagini e dati) in un angolo senza tasti, e nello stesso angolo
  l'avviso quando la mappa satellitare non c'è. **Senza rete**: la service
  worker tiene i pezzi già guardati solo come permettono le condizioni di
  Esri (`pezzoDiMappa` in `sw.js`): per il tempo delle intestazioni
  (Cache-Control), al massimo 1.500, mai una zona scaricata in anticipo, e
  tutto buttato se Esri rifiuta la chiave (401, 403, 498, 499). Senza rete,
  quando lo stile di Esri (che vale dieci minuti) e' scaduto, la mappa si
  disegna con uno stile fatto dall'app (`stileRiserva`) che usa solo la foto
  dal satellite gia' guardata e ancora valida (`?geppgo=memoria`: la service
  worker risponde solo dalla memoria, mai dalla rete), con la citazione di
  Esri e l'avviso tradotto; le condizioni lo permettono (E204 3.1 d.6.A, la
  cache «as permitted by the caching headers»; d.3 solo per vedere la
  mappa; d.4 la citazione resta), e non permettono il contrario (E300, nota
  109: gli stili di Esri solo coi servizi di Esri). Il perche' sta in
  `DA-FARE.md`. Se Esri non risponde la mappa lo dice, tradotto, con
  «Riprova», e va avanti coi segnaposto; **il ripiego sulle mattonelle di OpenStreetMap
  (`MAPPA_RIPIEGO_OSM`) serve alle prove e va tolto prima del lancio**
  (`DA-FARE.md`). Le prove non parlano con Esri: `test/esri-finto.js`
  risponde come lui (anche alla service worker, in `rete-finta.js`), e
  `test/prova-mappe.js` e `test/prova-mappa.js` provano le mappe e l'offline.
- **AI**: passa dal Worker Cloudflare `geppgo-ai`, il cui codice è
  **`worker/ponte-ai.js`** (si pubblica a mano dalla dashboard, `GUIDA-AI.md`).
  Il modello è Gemma 4 su **Cloudflare Workers AI** (collegamento `AI` del
  Worker, quota gratuita del giorno); la ricerca sul web è **Tavily** (secret
  `TAVILY_KEY`), solo per «serve prenotare?» e per le domande in chat che
  chiedono fatti aggiornati, e a Tavily vanno solo nomi di posti, destinazione
  e date. Orari di apertura e controllo dei posti sono OpenStreetMap, senza
  modello. Nell'app non c'è nessuna chiave, e l'utente non ne deve inserire;
  le chiavi stanno solo nei secret del Worker. Ogni richiesta passa da
  **`chiediAI`**, e c'è una sola `fetch` verso il ponte: tempo massimo (30 s,
  60 con una foto o un PDF), un secondo tentativo solo per rete e 5xx, una
  richiesta per volta, «Annulla» dopo 10 s, JSON letto anche sporco, risposta
  nella lingua dell'app, dati personali tolti prima di spedire, quota finita
  detta con l'ora del ritorno. Il formato fra app e ponte resta quello di
  sempre: un campo nuovo è facoltativo, così app e ponte si pubblicano in
  qualunque ordine. Una chiamata nuova all'assistente si fa con `chiediAI`,
  mai con un `fetch` suo (`test/prova-ai.js` lo controlla; il ponte lo prova
  `test/prova-ponte-ai.js`).
- **Lingue**: ogni testo nuovo dell'interfaccia va aggiunto in tutte le lingue
  supportate (it, en, es, fr, pt) con il sistema di traduzioni esistente
  (`DIZIONARIO`; `tv()` per i testi con variabili). L'italiano resta la lingua
  di riferimento. La chiave è la frase italiana intera: un testo cucito a pezzi
  (`'Fatto: '+nome`, o un template con `${nome}` dentro) non si traduce mai.
  I plurali passano da `tp(n,'{1} giorno','{1} giorni')`, che sceglie con
  `Intl.PluralRules`: in francese lo zero va col singolare, quindi anche la
  frase al singolare ha il buco `{1}`. Una parola che in italiano non cambia
  («foto», «attività») usa la stessa frase due volte, e la traduzione porta
  le due forme separate da «|». Soldi, numeri ed elenchi di nomi passano da
  `fmtMoney`, `fmtNum` ed `elenco`, date e ore da `loc()`: mai `toFixed` o
  `'it-IT'` a mano. Dentro una funzione con `const t=T()` (il viaggio) la
  traduzione si chiama con `tv()`, non con `t()`. Quello che non si traduce
  (il logo, i nomi propri) ha `translate="no"`. `FRASI_IN_TUTTO` si conta da
  solo. `test/prova-traduzioni.js` gira tutte le schermate di `MAPPA_APP` in
  cinque lingue e boccia l'italiano rimasto, i messaggi cuciti e le frasi
  senza traduzione. Anche le frasi del Premium sono tradotte (dalla
  miglioria 11: «non toccare il Premium» riguarda come funziona, non le
  parole). Le migliaia seguono la regola di ogni lingua (`Intl`, senza
  forzarle): in spagnolo e portoghese «1234 €» e «12.345 €»/«12 345 €».
  Il portoghese dell'app è quello del Portogallo (`pt-PT`, «telemóvel»,
  «ecrã»), anche per chi ha il telefono in portoghese del Brasile.
- **Mobile-first**: ogni modifica deve funzionare bene su iPhone (Safari,
  schermo stretto, tocco), e anche sugli schermi grandi (vedi «Schermi
  grandi»).
- **Nessuna funzione nascosta.** Le funzioni d'uso frequente si raggiungono
  dalla Home o dalla barra in basso in al massimo 2 tocchi; impostazioni e
  azioni rare (per esempio rinominare, cambiare i giorni o eliminare un
  viaggio) in al massimo 3. Sempre tramite voci con un testo leggibile, mai
  solo icone o gesti. Prima di aggiungere o spostare una funzione, verifica
  dove l'utente la cercherebbe. L'unica
  eccezione voluta è mCloud, nascosto di proposito dietro la pressione lunga
  sulla versione nel Profilo. (I bagagli stavano solo dentro la scheda del
  viaggio, e per trovarli bisognava chiederlo all'assistente. Dalla Layout 2
  stanno, con «A raccolta», «Compagni», «Condividi», «Viaggio» (la scheda
  del viaggio) e «Fotolibro», nel menu dei viaggi, sotto il nome del viaggio
  aperto: le righine o il nome in alto, poi la voce. La barra in basso (sugli schermi
  larghi sta di lato, la stessa) ha cinque voci con la parola sotto l'icona: Oggi · Programma · Scopri · Spese ·
  Prenotazioni; Alloggi (fino a dicembre 2026 «Hotel») e Biglietti sono le
  due schede di Prenotazioni,
  Identifica è una riga in cima a Scopri. In francese la barra dice Accueil
  · Agenda · Découvrir · Dépenses · Réservations: «Aujourd'hui» e
  «Programme» a 320 px non ci stavano, e la schermata si chiama «Agenda»
  ovunque. Le voci della scheda del viaggio sono a 3 tocchi dalla Home, e va
  bene così: sono impostazioni e azioni rare. Dal ridisegno di Oggi
  (novembre 2026) il menu della tappa e il foglio «Luogo» sono una cosa
  sola, la **scheda del posto** (`apriPosto`, `#mPosto`): la stessa da Oggi
  (schede-foto e biglietto), Programma, Scopri, Identifica e luoghi
  salvati, con le voci scritte (Naviga, Modifica, Sposta, Aggiungi
  biglietto, le note sui foglietti, «Come ci arrivi», Elimina in fondo). Com'è andata la regola sta in
  `DA-FARE.md`, alla voce «Nessuna funzione nascosta». `test/prova-a-portata.js` tocca i
  percorsi come farebbe un dito, `test/prova-navigazione.js` la barra, il
  menu dei viaggi e i vecchi indirizzi.) Un tasto è da 44×44 quando lo è
  toccandolo, non sommando i numeri del foglio di stile: l'area invisibile
  (`::after`) parte dall'interno del bordo.
- **Accessibilità** (miglioria 11, `test/prova-accessibilita.js`, axe-core
  solo nelle prove): contrasto WCAG AA nei due temi — 4,5:1 il testo, 3:1 il
  testo grande, i simboli e i bordi dei campi. I colori vengono dai token:
  `--ink-faint` per il testo tenue, `--oro-su` (l'inchiostro del logo) per
  il testo sull'oro, mai bianco; `--bordo-campo` per i bordi dei campi. Un
  div o uno span con `onclick` diventa tasto da solo (`rendiAccessibile`:
  ruolo, tastiera, nome dal `title` per i tasti fatti di un simbolo); una
  scheda con dentro altri tasti no, e allora il suo tocco lo fa anche un
  tasto vero lì dentro. Un campo prende il nome dall'etichetta del suo `.fg`.
  I fogli si aprono e chiudono con `openSheet`/`closeSheet`, che li fanno
  finestre (`role="dialog"`) e portano il fuoco dentro e indietro. I messaggi
  in basso passano da `toast()` (durata in base alla lunghezza, un tocco li
  chiude, VoiceOver li legge, non coprono i tasti principali). Gli
  scorrimenti fatti da JavaScript usano `comeScorrere()`: con «Riduci
  movimento» niente scivola. Lo zoom con due dita non si blocca, e i campi
  stanno a 16 px perché iPhone non ingrandisca da solo.
- **Messaggi per chi usa l'app**: dicono cosa è successo e cosa si può fare
  (riprovare, controllare la rete). Niente guide, passi, file o nomi di
  servizi tecnici (Supabase, Worker, ponte) e niente testo grezzo del server:
  il dettaglio va in `console.log`. Unica eccezione mCloud, il pannello per
  chi ha un Supabase suo, che non ha un tasto (pressione lunga sulla versione
  nel Profilo).
- **Posizione**: mai chiesta all'apertura. La si chiede quando si usa una
  funzione che ne ha bisogno, dopo il foglio che spiega a cosa serve
  (`chiediPosizione`); chi ha già dato il permesso non vede niente di nuovo.
  Quando servono anche le notifiche (il GPS con gli avvisi vicino alle
  tappe) il foglio è uno solo (`chiediPosizioneEAvvisi`), poi le domande del
  telefono una dopo l'altra.
- **Avvisi**: passano tutti da `avvisa()`, mai da `new Notification`. Con
  il sì dentro l'app e il permesso del telefono diventano notifiche della
  service worker (`registration.showNotification`), e il tocco porta nel
  punto giusto (`notificationclick` in `sw.js`, poi `vaiAllAvviso`); senza,
  o con l'app davanti agli occhi, sono un banner nell'app. Arrivano solo con
  GeppGo aperta: ad app chiusa servono le push, cioè l'app nativa, e niente
  nell'app deve promettere di più. In Safari su iPhone senza Home le
  notifiche non si chiedono: si spiega e si rimanda alla guida della Home.
  Il ponte Capacitor (`nNotify`) resta com'è.
- **Logo**: Il logo è oro #C9962C con il tratto #14110B, con la scritta GeppGo: non va modificato.
  Sta nell'SVG dentro l'HTML (`.brand-logo`); `icona.svg` e le icone PNG in
  `icone/` (quella per la Home di iPhone e quelle del manifest) si rifanno da
  lì con `npm run icone`, e `test/prova-installazione.js` boccia le icone
  rimaste indietro. (La variabile `--green` si chiama così per storia: vale
  `#B8863C`, un ocra.)
- **Temi**: chiaro color panna (`--paper:#F6EEDD`) come predefinito, «Tema
  scuro» come dark mode (Oggi e la scheda di un posto, nel tema scuro,
  stanno sul blu notte di oggi-b: `body.dark.su-oggi` e `body.dark
  .ps-foglio` ridanno i token della pagina, delle schede e dei campi; il
  resto dell'app resta sul nero caldo); si sceglie col tondo luna/sole nella barra in alto,
  fra il GPS e il Profilo (`cambiaTema`; la Layout 1 l'aveva tolto, la 1b
  l'ha rimesso), e anche nel Profilo. «Cielo» non è un tema: è la veste della home,
  col cielo grande e la città in cima, e il cielo grande sta solo lì. La sua
  sfumatura invece sta in cima a tutte le schermate (Layout 2, come prima
  della Layout 1): è la scena della Home (`cieloSullePagine` passa le sue
  classi al contenitore delle pagine), quindi segue il tempo, l'ora e il
  tema, e sfuma nel panna all'82% di 440 px. Le scritte che ci stanno sopra
  senza un fondo loro le colora `tingiPagina` perché restino a norma (dove
  né il nero né il bianco reggono, la scritta prende un fondo del colore del
  cielo, sfumato); la testata del Programma è trasparente al suo posto e
  panna quando resta ferma. I tasti di vetro sul cielo scuro restano solo
  in Home. La barra di stato del telefono (`theme-color`)
  prende il colore della testata del tema scelto (`coloreBarra`); finché c'è
  la schermata d'apertura resta `#14110B`, come `background_color` e
  `theme_color` del manifest. Su iPhone `apple-mobile-web-app-status-bar-style`
  resta `default`: con `black-translucent` le scritte del telefono sono
  bianche e sul panna sparirebbero.
- **Gli alloggi** (dicembre 2026, blocchi «GLI ALLOGGI» nell'HTML): dove
  si dorme ogni notte, anche senza un nome. Stanno dove stavano gli hotel
  (`t.hotels`, con `checkIn` e `checkOut`: le notti dal check-in al giorno
  prima del check-out, sempre di seguito), con tre campi in più: `tipo`
  (`ALLOGGI_TIPI`: hotel, casa, bb, ostello, campeggio, amici, altro, ognuno
  con la sua icona), `via` e `note`. Senza `tipo` un alloggio è un Hotel, e
  lo dice chi lo legge (`tipoAlloggio`): niente si riscrive, se no ogni
  telefono aggiornato rimanderebbe al cloud tutti i viaggi. Il nome è
  facoltativo, e si mostra sempre con `nomeAlloggio` (il nome, se no il
  tipo e la via: «Casa · Via Roma 12»), mai con `h.name`; la posizione no:
  il foglio «Alloggio» (`apriAlloggio`, lo stesso dal Programma, «+
  Aggiungi › Alloggio», dalla Home, dove «+ Aggiungi» chiede «Cosa
  aggiungi?», «Nuova attività» o «Alloggio» per la notte del giorno
  guardato (`homeAdd`), e da Prenotazioni › Alloggi) la vuole, in uno dei
  tre modi del campo «Dove» (la ricerca degli indirizzi, vedi sotto; un link
  di Google Maps, anche corto; «Scegli sulla mappa», col segno fermo al
  centro). La via di un punto (la mappa, un link) non si chiede sul punto:
  la posizione esce sempre arrotondata a circa 200 metri, e «che via c'è
  qui» darebbe quella di un isolato vicino. Si chiedono a Overpass, dal
  ponte, gli indirizzi del quadretto, e il più vicino al punto vero lo
  sceglie il telefono (`viaVicina`, entro 60 m: se no niente via, e il foglio
  lo dice); quartiere e città vengono da Nominatim (`reverseDettagli`). Un
  punto rimasto senza via (la campagna, una baita, mezzo Giappone) prende
  sotto la posizione il campo «Indirizzo a mano» (`alViaManoScrivi`): quello
  che si scrive è la via dell'alloggio, nel nome mostrato e nell'indirizzo
  davanti a quartiere e città, e la posizione resta il punto scelto. Quello
  che si è scritto è del foglio, non del punto (`alStato.mano`): spostando il
  segno resta, e lo cambia solo chi lo riscrive o chi sceglie un altro
  indirizzo dalla ricerca. La mail di conferma dice anche il
  tipo (`tipoAlloggioDaTesto`): prima il nome («Hostel», «Appartamento»,
  «B&B»; «Villa» e «Casa» da sole no, tanti alberghi si chiamano così), poi
  quello che dice l'assistente, poi le parole del testo («Entire
  apartment», «Airbnb», «campsite»; «B&B» solo davanti a un nome, perché è
  anche la tariffa con la colazione); senza indizi resta Hotel, e
  l'anteprima della mail ha «Tipo» per cambiarlo. Lo stesso da un foglio
  di Excel (`impAlloggioDi`): il tipo dalla colonna «Tipo» («Casa»,
  «B&B», «Ostello»; se dice solo «Alloggio», dal nome), e una riga
  «Check-in» col solo indirizzo fa un alloggio senza nome, con la via. Un
  alloggio per notte: se una notte ce l'ha già, il foglio chiede
  «Sostituisci» (l'altro si accorcia, si divide in due o se ne va) o
  «Lascia» (il nuovo prende solo le notti libere; se sono in due pezzi,
  due alloggi uguali). Le tappe di check-in e check-out portano
  `alloggio:'in'|'out'` (quelle di prima si riconoscono dal nome, in cinque
  lingue) e si cambiano al loro posto, con lo stesso id (`alTappe`): le ore
  scelte (se no 15:00 e 10:00) solo quando la tappa nasce o l'ora cambia,
  così quella spostata a mano resta. «Rientro all'alloggio» (era «Rientro
  in hotel», `alloggio:'rientro'`) porta all'alloggio di quella notte, di
  qualsiasi tipo; senza, propone di aggiungerlo. La categoria delle spese
  resta `Hotel` (le spese e i tetti di prima, `tettoCat_Hotel`) e si
  mostra «Alloggio» (`nomeCat`). I vecchi indirizzi (`#hotel`, `#hotels`,
  `vaiAlPosto('hotel')`, `apriPrenotazioni('hotel')`) aprono Alloggi. Il
  calendario dà il nome nella lingua del suo link (`nomeAlloggio` in
  `calendario/regole.mjs`, con le parole dell'app: una prova le
  confronta). Niente da cambiare nel database: gli alloggi stanno nel
  viaggio. `test/prova-alloggi.js`.
- **La ricerca degli indirizzi** (dicembre 2026, blocco «LA RICERCA DEGLI
  INDIRIZZI» nell'HTML): una sola per tutta l'app — «Dove» dell'alloggio, il
  nome e l'indirizzo di una tappa, «Cerca» di Scopri, le città del viaggio,
  la mail dell'hotel, gli elenchi. **Mentre si scrive** risponde **Photon**
  (`suggerisci`, da `mentreScrivi`: 400 ms di attesa, almeno 4 lettere, una
  domanda per volta, 200 risposte in memoria, 12 secondi di riposo se dice
  basta), **mai Nominatim**: le sue regole vietano di interrogarlo a ogni
  lettera. **Alla fine** («Cerca», Invio, il salvataggio) `cercaIndirizzo`
  chiede a Nominatim, dal ponte, con Photon accanto, e scende per gradi: il
  testo com'è, l'indirizzo a pezzi, la via senza il numero («Ho trovato la
  via, non il numero: sposta il punto se serve»), il paese (la mappa si apre
  lì). **Il testo scritto non si perde mai**: nell'alloggio passa da solo in
  «Indirizzo a mano», nella tappa resta in `a.address`, ed è l'indirizzo
  mostrato anche col punto messo sulla mappa. A Photon parla il telefono (il
  ponte fa una domanda al secondo per tutti): partono il testo e la zona del
  viaggio arrotondata a un ventesimo di grado, mai dove si è, e la privacy lo
  dice. Photon accetta solo `lang=default|de|en|fr` (con `it` risponde
  errore, `photonLingua`) e risponde sempre qualcosa: si tiene solo quello
  che ha dentro le parole cercate (`combacia`). Un errore di rete non si
  chiama mai «non lo trovo». Un campo nuovo dove si scrive un posto usa
  questa, mai una `fetch` sua. Le prove rispondono con `test/osm-finto.js`;
  `test/prova-indirizzi.js`, e coi servizi veri
  `test/indirizzi-dal-vivo.js` (Actions › «Le fonti del qui intorno» ›
  «indirizzi»).
- **Il Programma a linea del tempo** (dicembre 2026, blocchi «IL
  PROGRAMMA A LINEA DEL TEMPO» nel foglio di stile e nel codice): la
  giornata si guarda come un elenco (`plElenco`): le ore a sinistra, da 00
  a 24 (vedi «La giornata intera e le tappe affiancate»), una linea d'oro
  con un pallino per tappa, le schede a destra (`plScheda`) col
  colore del loro tipo (`plTipo`, i token `--pl-*`: alloggi blu notte, pasti
  terracotta, monumenti ed esperienze oro, parchi, natura e panorami verde
  salvia; il pallino e l'icona prendono la tinta più scura del tipo,
  `--pl-*-i`, che sul panna regge 3:1), accanto al pallino l'orario vero della
  tappa («14:45»), e fra una scheda e l'altra il mezzo, il tempo e i
  chilometri (`plTratto`, `plMezzo`). La testata sta sul cielo come nelle
  altre schermate («PROGRAMMA · GIORNO 2 DI 15», la città, l'umore, i gradi
  e la data: `ttTestaRiempi`); i giorni e la riga «Elenco | Griglia» · «+
  Aggiungi» restano fermi in alto (`#ttTestata`). La griglia oraria di prima
  resta, con tutte le sue funzioni, dietro «Griglia»: la scelta
  (`app.settings.ttVista`), i giorni affiancati (`ttElGiorni` per l'elenco,
  `ttGiorni` per la griglia) e la mappa (`ttMappa`) restano sul telefono,
  fuori da `IMP_CHIAVI`. Sul telefono la
  mappa della giornata c'è solo col tasto «Mappa» (`ttVuoleMappa`); con 600
  px di spazio sta sempre a destra. Una tappa si sposta e si allunga come
  dice «L'elenco fa tutto quello che fa la griglia», qui sotto. Tutta la
  scheda apre la tappa (il nome è il suo tasto per VoiceOver e
  la tastiera); le etichette sotto il nome (la metro, «Mappa», i biglietti,
  gli avvisi: `plEtichette`) sono alte 28 e si toccano su 44, e quando vanno
  a capo stanno a 16 l'una dall'altra. **La metro più vicina**
  (`plMetroChiedi`): una domanda a Overpass per giornata, dal ponte, coi
  quadretti di circa 200 metri delle tappe, solo stazioni entro 600 m,
  tenute sul telefono un mese (`geppgo2_metro`); il nome nella lingua
  dell'app, se no in inglese quando il nome è in un altro alfabeto. «+
  Aggiungi» apre «Aggiungi al giorno» (`addSceltaMenu`) con sette voci
  (Tappa o luogo, Pasto, Spostamento, Alloggio, Rientro all'alloggio,
  Attività dentro una tappa, Su misura) e, sotto «Altro», quelle di prima;
  la Home chiede ancora «Cosa aggiungi?». Un tragitto si toglie con «Non
  necessario» nella scelta del mezzo (`mezzoNonServe`).
  `test/prova-elenco.js`, col viaggio `test/viaggio-programma.js` (il
  Giappone: 15 giorni, sei persone, tre alloggi).
- **La giornata intera e le tappe affiancate** (22 dicembre 2026, blocco «LA
  GIORNATA INTERA E LE TAPPE AFFIANCATE» nell'HTML): nell'elenco le ore a
  sinistra coprono tutta la giornata. Quelle libere stanno in una riga
  sottile («00–07», `plVuote`) che si tocca: apre «Aggiungi al giorno» con
  quell'ora già scritta (`addFromDay(ora)`, il campo `#addOra`), che vale per
  qualunque voce si scelga dopo; della notte propone l'ultima ora prima
  della prima tappa. Le altre ci sono tutte, una per una, accanto a chi le
  occupa (`plOre`), mai più basse di 18 px. L'orario di una tappa sta nella
  sua scheda (`plQuando`); chi passa la mezzanotte ha «+1», e il giorno dopo
  comincia con «continua da ieri» (`ttIeri`). Le tappe che si accavallano
  stanno affiancate, e la regola delle colonne è una sola per l'elenco e la
  griglia (`ttFasce`: ogni tappa prende la prima colonna libera, meglio
  quella dove c'era già la sua gente). Nell'elenco una fascia è una griglia
  sola (`plFascia`): due colonne a fianco, da tre in su la fila scorre di
  lato e sfuma dove continua; le righe sono i tagli della giornata, così
  quello che succede alla stessa ora sta alla stessa altezza e una tappa
  lunga copre quelle brevi che ha accanto; ogni scheda ha orario, nome
  intero (a capo fra le parole, mai i puntini) e chi partecipa. **Ogni gruppo
  ha il suo tragitto**, quando ci si divide dall'alloggio (`ramiDaCasa`) e
  quando ci si ritrova (`arriviAltri`, persona per persona): il suo mezzo e
  il suo «Non necessario» stanno sulla tappa d'arrivo (`a.arrivi`, per l'id
  della tappa da cui si viene, o `casa`; con una strada sola tutto resta
  dov'era), e il totale del giorno li conta tutti. Una tappa lasciata nelle
  ore di un'altra ci entra dentro solo se chi la fa è lì (`hostAt`): quella
  di un altro gruppo le sta accanto. Un orario di fine non si scrive mai
  «24:00» (il campo dell'ora non lo prende): è 23:59, e nei conti vale la
  fine del giorno (`fineOra`, `actRange`). `test/prova-affiancate.js`.
- **L'elenco fa tutto quello che fa la griglia** (23 dicembre 2026, blocchi
  «LA TAPPA IN MANO, NELL'ELENCO» e «DUE O TRE GIORNI AFFIANCATI» nell'HTML;
  il confronto voce per voce in `DA-FARE.md`). La griglia un giorno si
  toglierà: **quello che si aggiunge a lei va aggiunto anche all'elenco**. Un
  tocco breve apre la scheda; tenendola premuta 350 ms (`PL_PREMI_MS`) la
  tappa si prende **in mano** (`plPresa`, `plPrendi`, `plPosa`): si solleva
  col bordo d'oro, con la maniglia in fondo e i tasti «−5 min», «+5 min»,
  «Più corta», «Più lunga» (`#plStrumenti`). Se il dito si muove prima, sta
  scorrendo; un dito che ferma una pagina che scorre non prende niente. Da
  lì si trascina senza staccare il dito, o si lascia e si riprende: **12 px
  di dito sono 5 minuti** (`PL_PASSO_PX`, `PL_PASSO_MIN`), qualunque sia
  l'altezza delle schede, e l'orario si legge grande sopra il dito
  (`plEtichetta`), mai coperto; ai bordi la pagina scorre da sola. La
  maniglia (o due dita) cambia la durata, minimo 5 minuti. Le altre tappe non
  si spostano; al rilascio un messaggio solo con «Annulla» (`markDrag`), e i
  tocchi di fila sui tasti sono una modifica sola. Restano ferme, col motivo
  detto in breve (`plNonSiPuo`): la durata di chi finisce il giorno dopo o
  continua da ieri, e check-in e check-out in un altro giorno (seguono le date
  dell'alloggio, `plSegueAlloggio`); voli e treni si spostano, anche col
  biglietto, come nella griglia: sono appunti, il volo vero non cambia. Per
  VoiceOver e la tastiera ogni scheda ha «Sposta o cambia durata»
  (`.pl-prendi`, si vede quando ha il fuoco). **«1 | 2 | 3» giorni**
  (`plGiorniN`, `plAffianca`): colonne con le stesse ore, una linea fra i
  giorni, giorno e data fermi in alto; le schede compatte (`plMini`) alte in
  proporzione alla durata, mai sotto i 44 px, col nome intero; una tappa in
  mano passa da un giorno all'altro. La larghezza si divide fra i giorni
  secondo le parole che devono starci (`plLarghezze`); se il gruppo si divide
  e i nomi a fianco non ci stanno, quelle tappe stanno in fila in una cornice
  (`.pl-fila`). Sotto i 360 px di schermo al massimo due giorni.
  `test/prova-in-mano.js` e `test/prova-piu-giorni.js` (WebKit come un
  iPhone, col dito di `test/dito.js`).
- **Il mezzo che propone l'app** (23 dicembre 2026, blocco «IL MEZZO CHE
  PROPONE L'APP»): se nessuno ne ha scelto uno si va a piedi, ma solo fino a
  30 minuti (`PIEDI_MAX_MIN`: quelli veri del servizio dei percorsi quando si
  sanno, se no la stima). Oltre: la metro fra due tappe della stessa città
  che ce l'ha (`METRO_CITTA`, o una stazione già trovata accanto), il treno
  fra due di quelle città o per la gita da una di loro (fino a 130 km),
  l'auto negli altri casi; oltre i mille chilometri niente (`senzaStrada`: ci
  si vola). **Un mezzo scelto a mano, sul tratto o sul giorno, vince
  sempre**, e la proposta non si scrive mai nel viaggio: si rifà dalle
  posizioni. Chi ha bisogno di un mezzo passa da `mezzoTratta`, in tutta
  l'app (elenco, griglia, Oggi, scheda di un posto, navigatore, avvisi, PDF):
  mai `'walk'` scritto a mano. `test/prova-mezzo-proposto.js`.
- **La griglia: giorni divisi e nomi interi** (22 dicembre 2026, blocco «LE
  SCRITTE DEI RIQUADRI» nell'HTML): con due o tre giorni affiancati una
  linea (`--bordo-campo`) divide un giorno dall'altro, e in cima a ogni
  colonna il giorno e la data (`ttColTitolo`) restano fermi sotto la testata
  mentre si scorre. **Una scritta non si taglia mai a metà**: ogni riquadro
  sceglie come scriversi misurando le parole (`ttScritte`, `ttAdatta`). Il
  nome va a capo solo fra le parole e prende tutta l'altezza, se serve
  scende di gradino (15, 13, 12), e in una colonna più stretta di una sua
  parola si scrive in piedi (`v-piedi`); poi, dove avanza posto, il
  tragitto, l'ora, chi partecipa; in un riquadro basso una riga sola, coi
  puntini. Quello che non ci sta resta per VoiceOver (`.tt-via`). Le misure
  si contano dai numeri del disegno (`data-f`, lo stile in linea), mai dal
  riquadro a schermo: mentre le schede scorrono al posto nuovo è ancora
  largo com'era. **Lo spostamento è una striscia sola, tutta da toccare, coi
  minuti sempre in vista** (`ttTrattoPezzi`: se ne vanno prima la benzina, i
  chilometri, l'icona), e «Non necessario» sta nel foglio che apre; dove fra
  due tappe non c'è posto i minuti stanno accanto all'orario (`ttInlinea`).
  **I consigli per la pioggia** («Alternative al coperto», «Sposta a …», gli
  scambi) solo da oggi in poi e in un viaggio non concluso, e così il giorno
  proposto (`pioggiaServe`). `test/prova-griglia.js`.
- **Il Programma resta fermo** (22 dicembre 2026, blocco «IL PROGRAMMA RESTA
  FERMO» nell'HTML; il guasto e le prove in `DA-FARE.md`): dopo una modifica,
  un «Annulla» o qualcosa che arriva da solo (i tempi dei percorsi, la metro,
  le foto, il meteo, la modifica di un compagno) la pagina non si sposta. In
  Safari riscrivere quello che sta dentro un contenitore che si misura da
  solo (`.tt-sheet`, `#homeHero`: le container query) riporta lo scorrimento
  a zero: **ogni `innerHTML` lì dentro passa da `senzaSalto`** (`buildTT` e
  `openDay` lo fanno già), e quello che arriva da solo da `ttDaSolo` o da
  `buildTT({daSolo:true})`, che tengono ferme le tappe in vista. Una modifica
  fatta da un foglio finisce con `renderAll()`, che ridisegna la giornata
  aperta (`ttRinfresca`), e `ttDopo(giorno, tappa)`, che apre un altro giorno
  (su di lei) solo se la tappa è finita lì. Le schede scorrono al posto nuovo in 200 ms (`ttScorrono`, niente
  con «Riduci movimento»): si riconoscono da un disegno all'altro da
  `data-id` (le tappe) e `data-tr` (i tragitti). Col dito su una tappa non si
  ridisegna niente (`ttPresa`, `ttStaSpostando`), e il gesto finisce sempre
  in `ttFineGesto`, che rilegge la tappa dal viaggio. **Un messaggio solo**,
  in basso: «Uniqlo Ginza finisce alle 12:15 · si accavalla con Itoya
  Hontren» con «Annulla» (`markDrag`, `fraseAccavalla`; dai fogli «Salvato ·
  si accavalla con …»), mai un avviso sopra la testata.
  `test/prova-resta-fermo.js` (WebKit come un iPhone, ogni fotogramma).
- **Link di Google Maps**: si leggono tutti con `leggiLinkMappa` (Scopri,
  il campo «Dove» del foglio dell'alloggio, mail dell'hotel, indirizzo di una
  tappa, tasto Condividi). Un posto trovato col solo nome scritto nel link
  resta «approssimativo», e l'app lo dice. Quelli corti li apre la funzione `link-mappe`, che segue i
  rimandi solo dentro Google Maps, legge «continue» dalla pagina dei consensi,
  si ferma a 8 secondi e ha un limite di richieste (le regole in
  `link-mappe/regole.mjs`, provate da `test/prova-installazione.js`). Senza
  coordinate ma col nome, il posto lo cerca la ricerca di sempre. Ogni mappa
  porta «Powered by Esri», «© OpenStreetMap» col link ai diritti e «Fonti»
  (`dirittiMappa`), in un angolo senza tasti (vedi «Le mappe»).
- **PDF dell'itinerario e calendario** (miglioria 13b, dalla scheda del
  viaggio): il PDF lo fa il telefono con jsPDF. I caratteri di base del PDF
  hanno solo le lettere dell'Europa occidentale: una riga in un altro
  alfabeto (giapponese, cirillico, un'emoji) la disegna il telefono coi suoi
  caratteri e nel PDF entra come immagine, così non si scarica nessun
  carattere. Si consegna in due tempi, come il backup: «Crea il PDF», poi
  «Condividi o salva», perché iPhone apre il foglio Condividi solo dentro un
  tocco. I codici dei biglietti nel PDF non vanno mai. Il calendario che si
  aggiorna (regole in `supabase/functions/calendario/regole.mjs`): ogni
  evento ha l'UID fatto dall'id della tappa o dell'albergo, le ore si
  scrivono in UTC dal fuso del posto (quello del meteo di quel giorno, se no
  `t.fuso`, chiesto a Open-Meteo aprendo il foglio), e restano «fluttuanti»
  finché il fuso non si sa; le note non ci vanno. Senza account, o per un
  viaggio solo sul telefono, resta il file .ics (`exportICS`).
- **Il fotolibro** (novembre 2026, blocchi «IL FOTOLIBRO», «IL LIBRO E IL
  CLOUD» e «LE SCHERMATE DEL FOTOLIBRO» nell'HTML): il libro del viaggio,
  uno per persona e per viaggio, da sfogliare nell'app (le pagine girano;
  due affiancate da 640 px) e da stampare con una tipografia qualsiasi. Si
  apre dalla scheda del viaggio (accanto a «Il ricordo»), dal menu dei
  viaggi, dal foglietto di Oggi a viaggio finito, e senza aver organizzato
  niente dalla Home senza viaggi e da «Nuovo viaggio» («Crea un fotolibro
  dalle tue foto», `apriLibroRullino`). L'app lo impagina da sola
  (`libroImpagina`: copertina, percorso, i giorni, i numeri, i crediti se
  servono) finché nessuno lo cambia; dalla prima modifica resta com'è. Ogni
  pagina è un disegno in millimetri (`libroDisegno`) che diventa SVG a
  schermo e istruzioni nel PDF, con gli stessi caratteri: quello che si vede
  è quello che si stampa, e il libro resta carta anche nel tema scuro.
  **Il PDF lo fa il telefono con uno scrittore suo (`PdfLibro`), non con
  jsPDF**: il formato (20 × 20, A4, 28 × 21) più 3 mm di abbondanza per
  lato (MediaBox e BleedBox) col taglio segnato (TrimBox); i caratteri
  TrueType dentro il file (cartella `caratteri/`, fatti da
  `test/fai-i-caratteri.py`, licenza OFL; la service worker li tiene, e un
  carattere rifatto cambia nome); una riga in un altro alfabeto entra come
  immagine; le foto in JPEG alla qualità dello scatto fino a 300 dpi, mai
  ingrandite, sempre dal file più grande che c'è (la foto piena del
  telefono, quella dei compagni dal cloud, per Wikimedia il gradino che
  basta ai 300 dpi; mai la miniatura: se la foto piena di un compagno non
  arriva il PDF si ferma e lo dice), con l'avviso per quelle che restano
  sotto, contato sui pixel veri del file usato; una pagina per
  volta, con la barra; le pagine bianche per la tipografia prima
  dell'ultima. Si consegna in due tempi, come il backup. **La memoria**
  (dicembre 2026: iPhone chiudeva la pagina): le foto si decodificano con
  `fotoDecodifica` (createImageBitmap dal file o dal base64, poi close),
  mai con un'immagine o un `fetch` su un indirizzo `data:`, che restano
  nella memoria della pagina con la loro stringa; la foto piena si legge e
  si riduce una alla volta (`libroInCoda`), a schermo mai oltre il gradino
  più grande (2160 px) e gli originali solo nel PDF; a schermo, quando una
  foto chiede più della miniatura, si parte dalla **foto media** (1440 px,
  `LIBRO_MEDIA`, nel magazzino del libro, «medie»: fatta entrando dal
  rullino con la stessa decodifica della miniatura, o la prima volta che
  serve) e si mostra il gradino che basta (`LIBRO_GRADINI`, da 600 px);
  le tele della riduzione stanno sul processore (`willReadFrequently`) e
  la grana della carta nel PDF è un'immagine sola; le tele si mettono a
  zero appena usate; `test/prova-libro-memoria.js` fa un libro di 200 foto
  e il PDF sotto i 600 MB, misurati dopo la pulizia della memoria e
  l'avviso della memoria che scarseggia (come fa iOS prima di chiudere una
  pagina: la scorta di immagini decodificate del motore non conta). **Mai perso niente**: ogni lettera, didascalia o
  inquadratura va subito nel telefono (la bozza del solo libro,
  `libroBozza`, poi il salvataggio intero), e se iPhone chiude la pagina
  alla riapertura si torna al libro, alla pagina che si stava cambiando
  (`libroRiapri`, non più di due volte di fila se si richiude subito).
  Quello che arriva da solo (le sagome dei paesi, i colori della copertina)
  non toglie la casella a chi sta scrivendo: si rifà l'anteprima, e il foglio
  intero quando la casella si lascia (`libroPaginaDaSola`).
  **Gratis fino a 20
  pagine** (la copertina e le bianche non contano), coi modelli di base e la
  firma «Creato con GeppGo» sull'ultima; col Premium pagine e modelli senza
  limite e niente firma (`app.premium`; tornati al Gratis le pagine del
  Premium si disegnano coi modelli di base, `libroModelloVero`). **Le mappe
  del libro non sono di Esri**: le condizioni (E204 3.1 d) le vogliono solo
  da guardare dentro l'app, e un libro va in tipografia; le sagome dei paesi
  sono di Natural Earth (pubblico dominio), il percorso lo disegna l'app, e
  la pagina dei crediti lo dice. Le foto dei compagni entrano coi loro nomi
  nei crediti, e si tengono fuori persona per persona o foto per foto;
  quelle di Wikimedia solo se si vuole, con l'autore. Dal rullino: exifr
  legge data e posizione, i giorni vengono dalle date, le tappe dalle
  posizioni (il nome del posto da Nominatim) e dove le foto non la dicono
  (iPhone spesso la toglie) i luoghi si scrivono a mano; il viaggio nasce
  concluso, quindi non occupa un posto del piano gratuito; le foto restano
  intere sul telefono (`soloQui`) e vanno nel cloud, alla qualità Alta, solo
  se il libro si condivide. Il libro sta in `app.libri` e, con l'account,
  nella tabella `libri` (una riga per persona e per viaggio, vince l'ultima
  modifica; i compagni lo leggono solo se è condiviso; l'admin del viaggio
  può togliere un libro condiviso): la migrazione
  `supabase/migrazioni/2026-11-30-fotolibri.sql` si lancia a mano, e finché
  non c'è «Condividi coi compagni» dice che per ora non si può. **Le
  copertine** (dicembre 2026, blocco «LE COPERTINE»): «Mappa d'oro» e «La
  tua foto» col piano gratuito, «Biglietto», «Passaporto» e «Manifesto» col
  Premium (`LIBRO_COPERTINE`; col Gratis una copertina del Premium si
  disegna e si stampa come Mappa d'oro, `libroStileVero`, e il foglio lo
  dice). Un libro nuovo parte dalla Mappa d'oro se il viaggio ha posti sulla
  mappa, se no da «La tua foto»; quelli di prima diventano Mappa d'oro
  (quelli con la cartina) o «La tua foto». Sul quadrato ogni copertina è
  l'anteprima, misura per misura; A4 e 28 × 21 tengono le stesse parti
  appoggiate in alto, in mezzo e in basso (`libroCopPosto`). Niente più
  sottile di mezzo punto. «La tua foto»: una foto del libro o dal rullino,
  inquadrata col dito o coi cursori (`pag.taglio`), le scritte in alto o in
  basso con la sfumatura calcolata sulla foto perché si leggano
  (`libroVeloCalcola`), e l'avviso dei 300 dpi sui pixel veri del file.
  I colori d'accento delle sue pagine dentro (il cielo dei giorni senza
  meteo, la striscia sopra le foto, lo scotch, gli adesivi) vengono dalla
  parte di foto che si vede in copertina (blocco «I COLORI DALLA FOTO DI
  COPERTINA», `libroAccentiDa`): la tinta fredda che c'è di più e la calda
  più viva, saturazioni da quadricromia, e la luce che fa leggere le
  scritte sopra a 4,5:1 (`pag.accenti`, con la versione del conto); senza
  una tinta, quella dell'anteprima, adattata. Si calcolano col velo, e per
  i libri che non li hanno (automatici, di prima, dei compagni) all'apertura
  e prima del PDF, senza fermare l'impaginazione automatica
  (`libroAccentiSeMancano`).
  Il Manifesto ha una sagoma della città o del paese (19, in
  `dati/sagome-manifesto-N.json`, vedi «Le anteprime di stile»), scelta
  dall'app (`libroSagomaAuto`: la città nel nome del libro; in un paese
  solo, la città con almeno un terzo delle notti, se no il paese; con più
  paesi quello con più notti, se il nome non ne cita altri; se no niente
  sagoma e il percorso grande) o a mano («Cambia la sagoma»), e le coppie
  di colori delle anteprime. **Ogni scritta del libro si cambia**: chi
  disegna una pagina dice le sue scritte (`libroScrittaDi`, `ctx.scritte`),
  il foglio le elenca in «Le scritte», quelle cambiate stanno in
  `pag.testi` con «Ripristina»; il viaggio non cambia, e quello che scrive
  chi fa il libro non si traduce mai (`translate="no"`). **Tutto il libro
  ha lo stile della copertina** (7 dicembre 2026, blocco «GLI INTERNI NELLO
  STILE DELLA COPERTINA»), uguale all'anteprima `anteprime/interni-libro.html`
  nei tre formati: lo stile è `libroStileInterno` (cioè `libroStileVero`:
  col Gratis una copertina del Premium, e con lei tutto il libro, si
  disegna come Mappa d'oro). I disegni sono fatti sul quadrato da 200 mm e
  portati sugli altri formati con `iZona`. Ogni giorno ha due pagine
  affiancate: l'**apertura** (tipo `apertura`: la cartina disegnata della
  Mappa d'oro, il biglietto del giorno, il blu notte coi timbri del
  Passaporto, il nome enorme del Manifesto, il cielo di «La tua foto») e di
  fronte la pagina del giorno con le foto e l'orario. I giorni senza foto
  vicini vanno insieme (al
  massimo tre); col Gratis, per stare nelle 20 pagine, prima se ne va il
  percorso, poi si uniscono i gruppi con meno foto. L'impaginazione
  automatica ha l'impronta `c3` (i libri ancora automatici si rifanno una
  volta). La cartina della Mappa d'oro mette le tappe dove sono, allarga i
  gruppi stretti e si stira fino a 2,4 volte (`libroIntPosa`); la foto
  tonda sta attaccata alla sua tappa, lontana dal percorso e dalle
  scritte. L'umore del giorno sta nella riga sotto il titolo quando quel
  giorno non si viaggia (arrivando da un'altra città la riga dice da
  dove). Una pagina del giorno senza la sua apertura davanti (i libri
  cambiati a mano prima, o aggiunta) prende in cima il giorno e la città
  (`libroIntConTesta`), e «Aggiungi l'apertura del giorno» la mette. Le
  parole di chi fa il libro non si perdono: la frase a mano e il foglietto
  che lo stile non disegna vanno in una riga in fondo alla pagina
  (`libroIntResto`), e restano in «Le scritte»; la didascalia si scrive
  solo dove lo stile la disegna (`libroDidVisibili`). Cambiando stile la
  foto dell'apertura passa di fronte e torna (`libroApertureFoto`). Il
  percorso prende i colori dello stile (`INT_TINTE_MAPPA`), i numeri e i
  crediti la sua carta. Pezzi nuovi del disegno, a schermo e nel PDF:
  `ritaglio` (un tracciato che ritaglia) e le fermate di `sfuma` coi loro
  colori. **Le foto messe direttamente** (blocco «LE FOTO MESSE
  DIRETTAMENTE NEL LIBRO»): «Dal rullino» e «Scatta una foto» (la
  fotocamera, `capture="environment"`) nella pagina, in cima a «Scegli una
  foto» e nel foglio «Le foto»; come le originali del rullino restano
  intere sul telefono (`soloQui`) e vanno nel giorno dello scatto (senza
  data in quello della pagina); nella pagina prima i posti liberi, poi un
  modello con più foto («Due foto» col Gratis, fino a «Sei foto» col
  Premium; «A tutta pagina» e «La mappa del giorno» restano loro), e
  quelle che non ci stanno restano nel viaggio e lo si dice. Le prove:
  `test/prova-fotolibro.js`, `test/prova-fotolibro-pdf.js`,
  `test/prova-copertine-libro.js` (le copertine accanto alle anteprime, il
  PDF disegnato da Poppler accanto allo schermo: serve `pdftoppm`, del
  pacchetto poppler-utils, che `test/installa-i-browser.sh` mette),
  `test/prova-interni-libro.js` (le pagine dentro accanto all'anteprima,
  col viaggio `test/viaggio-interni.js`, il PDF, Gratis e Premium,
  l'impaginazione, le foto messe direttamente),
  `test/supabase-prova-libri.sql`.
- **Le foto di Wikimedia e le loro licenze** (dicembre 2026, blocco «LE
  LICENZE DELLE FOTO DI WIKIMEDIA»): in tutta l'app (schede delle tappe,
  schede-foto di Oggi, scheda di un posto, fotolibro) si usano solo le foto
  in CC0, pubblico dominio, CC BY o CC BY-SA; mai NC, ND, «non libere» o
  senza licenza, e nemmeno quelle che non vengono da Wikimedia (la loro
  licenza non si sa: `fotoPlausibile` le scarta, e all'avvio quelle salvate
  se ne vanno e si ricercano). La licenza arriva con le misure, nella stessa domanda a
  Commons (`fotoMisure`, `extmetadata`), e una foto non si scarica finché
  non si sa (`fotoAttr`, `fotoLibera`); i giudizi restano sul telefono
  (`geppgo2_licenze`). I crediti dicono autore, licenza col suo link, la
  pagina della foto e «modificata» quando l'app la ritaglia o ci mette carta
  strappata, scotch o filtri (sempre, nelle stampe): «Crediti delle foto» in
  Oggi, sotto la copertina della scheda di un posto, nella pagina dei
  crediti del libro.

## Stile

Dalla Layout 1 (ottobre 2026) l'app ha un sistema di stile solo. Le regole
valgono per ogni schermata nuova e per ogni schermata che si tocca. La
Layout 1b ha ridato calore: la Layout 1 aveva lasciato tutto bianco e
inchiostro, ammassato e di un colore solo.

- **Decisione di stile (16 novembre 2026): le anteprime sono approvate.**
  `anteprime/oggi-a.html` (Oggi, tema chiaro), `anteprime/oggi-b.html`
  (Oggi, tema scuro) e `anteprime/luogo.html` (la scheda di un posto, per
  Scopri e Identifica) sono il riferimento per il ridisegno delle schermate:
  mappa protagonista, foto vere, scritte a mano (solo etichette brevi e
  inclinate, mai testi lunghi), profondità, e sempre l'identità di GeppGo
  (panna, inchiostro, oro del logo, il cielo, Fraunces, il corsivo oro).
  Sono pagine a sé, con colori, misure e icone loro e solo in italiano:
  nell'app si rifanno coi token e le regole di questo file (cinque lingue,
  accessibilità, schermi grandi, `MAPPA_APP`), e dove una regola qui sotto e
  l'anteprima non vanno d'accordo si aggiorna la regola, insieme alla
  schermata. Il fornitore della mappa è Esri, con la chiave dell'app (vedi
  «Le mappe»); le anteprime usano Esri World Imagery senza chiave solo per
  provare (costi e pezzi in `DA-FARE.md`). **La foto della mappa no**: dalle
  correzioni dal telefono (novembre 2026) ha i colori veri, non i toni delle
  anteprime (grigio sopra l'arancio, blu notte), vedi «Le mappe».
- **I componenti delle anteprime** (ridisegno di Oggi e scheda di un posto,
  novembre 2026). **Ogni schermata ridisegnata d'ora in poi usa questi**,
  così l'app resta coerente con Oggi; lo stile sta in «LE STAMPE» nel
  foglio di stile, e c'è una funzione sola che scrive ognuno («IL KIT DELLE
  STAMPE», nel codice):
  - **foglietto con lo scotch** (`foglietto()`, `.foglietto`): un'informazione
    breve (orari, prenotazione, indirizzo, contatti) o una nota di chi usa
    l'app; a mano solo se è breve, un tasto se si tocca; «vuoto» col bordo
    tratteggiato per invitare a scrivere. L'indirizzo è breve (via e numero,
    quartiere, città: niente regione, «Francia metropolitana», codice
    postale, paese, `indirizzoBreve`) e un tocco lo mostra completo;
  - **biglietto con lo strappo** (`biglietto()`, `.biglietto`): qualcosa con
    un'ora o un biglietto vero (la tappa in mano in Oggi, i biglietti
    collegati a una tappa); l'ora cerchiata d'oro di là dallo strappo; i
    codici dei biglietti non ci vanno mai;
  - **scheda-foto inclinata** (`schedaFoto()`, `.stampa`): un posto con la sua
    foto in una fila che scorre (le tappe di Oggi), o appiccicata col nastro
    (`.stampa.appiccicata`, le altre foto di un posto); senza foto il
    colore e l'icona del tipo (`tipoStampa`), mai un'immagine rotta, mai
    una mappa, una cartina, uno stemma, uno schema, un logo o un disegno
    vettoriale (`fotoPlausibile`, anche sulle foto già salvate); check-in e
    check-out solo con la foto dell'albergo (`fotoTappa`). Il nome va a capo
    solo fra le parole, in tre righe al massimo e poi i puntini: se una
    parola non ci sta il nome scende di gradino, e solo una parola
    impossibile prende i puntini (`nomiFraParole`; a capo fra le parole anche
    la chiave, il biglietto e il titolo della copertina). Sulle schede e nel titolo il
    nome è senza l'indirizzo che a volte si porta dietro (`nomeDaMostrare`);
    il nome salvato resta intero;
  - **adesivo scritto a mano** (`adesivo()`, `.adesivo`, Caveat Brush): una
    parola vera («primo giorno!», «da non perdere», «prenotato»), solo con un
    motivo, **al massimo tre per schermata**; sempre intero, mai coperto da
    altro. Quello del giorno sta sulla riga dell'umore, mai a capo: se non ci
    sta, l'umore scende di gradino nella scala fino a 15 px, e solo dopo
    prende i puntini (`ogUmoreInRiga`);
  - **foto con il bordo di carta strappata** (`copertina()`, `.copertina`):
    la cima di una schermata dedicata a un posto, col nome enorme in due
    parti e il credito della foto in piedi;
  - **cielo che sfuma nella mappa** (`.cielo-mappa`): la cima di una
    schermata fatta di mappa (Oggi), col cielo del tempo che fa. Le scritte
    della testata stanno tutte nel cielo pieno (almeno al 90%: fino al 76%
    della sua altezza, e il cielo si allunga se la testata cresce,
    `ogCieloCopre`), e non hanno mai un fondo pieno: era una fascia larga
    tutta la riga che tagliava la mappa. Se né il nero né il bianco reggono,
    la scritta prende un alone del colore del cielo stretto attorno alle
    lettere (`tingiCielo`).
  Inclinazioni sotto i 4 gradi e tasti da 44: si leggono e si toccano come
  le cose dritte; scotch, strappi e cerchi sono nascosti a VoiceOver, che
  legge il testo dei foglietti come testo normale; con «Riduci movimento»
  niente si muove. Le entrate (le schede che arrivano, i segnaposto che
  spuntano, il cerchio che si scrive) partono da «from» con
  `animation-fill-mode: backwards`, mai `both` o `forwards`: un'animazione
  che tiene la sua fine resta in vigore per sempre, e il browser tiene un
  livello grafico per ogni elemento che ce l'ha (con 20 tappe un'ottantina,
  ricopiati a ogni fotogramma di qualunque mappa). Si vedono quando la
  schermata o il giorno compaiono, non a ogni ridisegno, e un foglio che si
  apre chiude quelle della pagina sotto (`chiudiLeEntrate`). **Le foto
  nitide** (dicembre 2026): una foto è nitida se la larghezza a cui è
  disegnata, in punti CSS, per il `devicePixelRatio` non supera la sua
  larghezza in pixel. Disegnata, non quella del riquadro: con
  `object-fit:cover` una foto orizzontale in un riquadro alto si allarga
  finché ne copre l'altezza (la copertina di un posto su iPhone: 390 × 524
  punti, una foto 3:2 disegnata larga 786, cioè 2358 pixel). Le foto si
  scaricano solo quando servono (`fotoAttr`: `srcset`, `sizes`,
  `loading="lazy"`; `sizes` della copertina segue la proporzione
  dell'originale quando si sa, `copertinaSizes`: una foto verticale si
  disegna larga quanto lo schermo, una orizzontale il doppio), poi
  `fotoNitide` chiede a Wikimedia la misura
  dell'originale e prende il gradino più piccolo che basta, o l'originale.
  Wikimedia fa le miniature solo nei suoi gradini (`FOTO_MISURE`, fino a
  3840; un'altra larghezza, come i vecchi 400 px, risponde 400) e mai più
  grandi dell'originale; le foto salvate da `thumb.wikimedia.org` (coi
  parametri «utm_»), da `upload.wikimedia.org` e da `Special:FilePath` si
  riconoscono tutte (`fotoWiki`). Un file si cambia solo quando quello nuovo
  è arrivato (`fotoCambia`): in Safari un'immagine che cambia indirizzo a
  metà caricamento può dare l'errore di quello di prima. Mai ingrandite: un
  originale troppo piccolo per la copertina diventa una stampa con lo
  scotch alla sua misura nitida, sopra il colore del tipo di tappa
  (`fotoStampina`, `.cp-stampa`; sotto i 120 punti il colore e l'icona); sulle
  schede-foto, sui segnaposto e sulle foto appiccicate resta il colore e
  l'icona del tipo. Nel fotolibro a schermo vale la stessa regola: la
  miniatura quando basta, se no la foto piena ridotta a un gradino
  (`LIBRO_GRADINI`), scaricata dal cloud per quelle dei compagni. Le prove:
  `test/prova-nitide.js` (WebKit, come un iPhone a densità 3),
  `prova-dal-telefono` 6, `prova-fotolibro-pdf` 8.
  Colori, spazi, raggi e ombre delle stampe (e del vetro sul cielo di Oggi)
  sono quelli delle anteprime: disegnano carta, nastro, foto e vetro veri,
  come il cielo e il logo, e sono l'unica eccezione ai token qui sotto
  (`test/prova-stile.js` la lascia passare solo lì: `STAMPE`).
- **Evoluzione, non rivoluzione**: riconoscibile e con stile, mai generica o
  da modello standard.
- **Pagine pulite senza perdere funzioni**: all'apertura solo quello che
  serve in quel momento, il resto a un tocco con voci scritte (vale la regola
  «Nessuna funzione nascosta»).
- **Una sola azione principale in oro per schermata.** Gli altri accenti
  d'oro ci sono, purché non siano tasti che le fanno concorrenza: lo stato
  scelto, le schede del totale in Spese e del Budget, i numeri importanti, i
  sottotitoli in corsivo, le etichette in maiuscolo. Terracotta e rosso solo
  per avvisi ed eliminazioni.
- **Icone a linea per i comandi**, tutte dal blocco SVG unico (`ico()`), a
  due toni: inchiostro con un tratto d'oro. Le emoji restano solo come
  contenuto (le categorie delle spese, il meteo, i tipi di tappa).
- **Niente tasti fatti di sola icona**: icona più parola. Fa eccezione la
  crocetta di chiusura, con l'etichetta per VoiceOver. Eccezioni dichiarate,
  per ora: i controlli della mappa (+/− e posizione), il tondo del tema
  nella barra in alto (luna/sole, col nome per VoiceOver) e «1 | 2 | 3» dei
  giorni affiancati nel Programma (cifre accanto alla scritta
  «Giorni affiancati», col nome per VoiceOver «2 giorni»). La barra in basso,
  dalla Layout 2, ha la parola sotto ogni icona.
- **Eliminare**: sempre testo rosso, in fondo e staccato dal resto.
- **Le spiegazioni lunghe** diventano una riga più il link «Come funziona».
- **I puntini stanno dopo una parola intera**: un testo che si accorcia passa
  da `accorcia(testo, max)`, mai da uno `slice` («kuro-tamag…»), e una riga
  che lo stile taglia dove capita non porta una descrizione.
- **Avvisi** compatti e chiudibili, mai più di uno in evidenza alla volta.
- **Respiro**: fra le sezioni di una schermata 24–32 px, fra le cose dello
  stesso gruppo 4–12. Le schermate non devono sembrare ammassate.
- **La firma visiva**: il cielo della Home, Fraunces per il titolo della
  schermata e per i numeri grandi, il sottotitolo in corsivo oro, le
  etichette in maiuscolo spaziato color oro, panna, inchiostro e oro. L'oro
  è il colore della firma di GeppGo.

Come si fa (le variabili stanno in cima al foglio di stile dell'app, `:root` e
`body.dark`):
- caratteri: solo `--fs-xs` 12, `--fs-s` 13, `--fs-m` 15, `--fs-l` 17,
  `--fs-xl` 22 e `--fs-xxl` 32 px; l'unica eccezione è `--fs-cielo`, il nome
  della città nel cielo della Home. Niente sotto i 12 px. I componenti delle
  anteprime hanno la loro scala, **solo per loro** (la scala delle stampe, in
  `:root`): `--fs-vetro` 14, `--fs-mano` 19, `--fs-foto` 21, `--fs-frase` 27,
  `--fs-gradi` 28, `--fs-ora` 30, `--fs-nome-sotto` 34, `--fs-distanza` 42,
  e i titoli enormi `--fs-citta` (la città di Oggi) e `--fs-nome` (il nome di
  un posto). Fraunces si carica con SOFT 100 fissato (un file solo, più
  piccolo); il corsivo e Caveat Brush arrivano dopo la schermata
  d'apertura (`CARATTERI_DOPO`), e anche la service worker li tiene. I campi da riempire
  stanno a 17, perché sotto i 16 iPhone ingrandisce da solo (le tendine no:
  il tocco lo prende il foglio di scelta dell'app). Pesi 500, 600 e
  700; 800 solo per i numeri grandi;
- spazi: `--sp-1` … `--sp-6` (4, 8, 12, 16, 24, 32 px); 1 e 2 px solo per i
  ritocchi fini. Fra le sezioni `--sp-5`/`--sp-6`, dentro un gruppo
  `--sp-1`…`--sp-3`. Raggi: `--r-ctl` (controlli), `--r-card` (schede e fogli),
  `--r-pill` (pillole e tondi). Ombre: `--sh-1` (appoggiata) e `--sh-2`
  (galleggiante);
- colori solo dalle variabili; lo stato «scelto» è l'oro (`--scelto`, con
  la scritta d'inchiostro `--su-scelto`): il giorno scelto è un tondo d'oro,
  la pillola accesa è d'oro, nel controllo a schede la scheda scelta è
  bianca con la scritta oro. La barra in basso resta col tondo d'inchiostro
  dietro l'icona della voce scelta, con la parola sotto (12 px, mai
  tagliata: se nella pillola non ci sta, la barra prende tutta la larghezza,
  `navAdatta`, e se nemmeno così la pista scorre; dalla Layout 3 non succede
  in nessuna lingua, perché in francese le voci sono «Accueil» e «Agenda»);
- componenti: tasti `.btn` con `.btn-primario` (oro), `.btn-secondario`
  (beige caldo col bordo leggero, `--tasto-fondo` e `--tasto-bordo`: mai
  bianco; sul cielo scuro della Home diventa di vetro, con la scritta
  bianca), `.btn-terziario` (solo testo) e `.btn-elimina` (testo
  rosso), più `.btn-compatto` dove serve basso (36 a vederlo, 44 al tocco);
  una scheda (`.card`), un controllo a schede (`.seg`), una pillola
  (`.chip`, accesa con `.on`; le etichette che non si toccano hanno la sua
  stessa forma), un selettore dei giorni (`caselleGiorni`, con `.giorni` e
  `.giorno`: tondi beige, lo scelto d'oro, le notti con l'albergo oro
  chiaro), una riga di elenco (`.riga`: icona, `.riga-txt` col titolo e
  la riga sotto, a destra un valore o la freccia `.riga-freccia`); i fogli con
  titolo e crocetta in alto e l'azione principale fissa in fondo
  (`.sheet-piede`); l'eliminazione in fondo, staccata (`.zona-elimina`). Una
  famiglia vecchia (`.tt-az`, `.hh-rapido`, `.auth-link`…) resta per la
  disposizione, ma il tasto porta anche la classe del suo tipo. Le schede
  del totale in Spese e del Budget sono d'oro (`--grad`) con tutto
  d'inchiostro dentro (4,6:1 sull'oro più scuro); il loro tasto principale
  è d'inchiostro col panna sopra, perché un tasto d'oro sull'oro non si
  vede;
- le icone: `ico('nome')` nel JavaScript, `<svg class="ico">…<use
  href="#i-nome"/></svg>` nell'HTML; un'icona nuova va nel blocco
  `<svg class="icone">` in cima al body, a linea, viewBox 24, senza fill, e
  il suo tratto di dettaglio porta `style="stroke:var(--ico-d,currentColor)"`
  (il tratto d'oro: `--ico-d` è l'unica cosa che passa dentro un `<use>`).
  Sui fondi d'oro e sui tasti rossi l'icona torna di un colore solo;
- il Programma (fino alla Layout 2 si chiamava Time Table; da dicembre
  2026 è un elenco a linea del tempo, con la griglia dietro «Griglia», vedi
  sopra): «Annulla» compare solo dopo una modifica, per otto secondi, nella
  barra in basso che dice cosa è cambiato; «Scorri con un dito» una volta
  sola (`geppgo2_scorri_visto`), dentro il Programma. I giorni e la riga
  «Elenco | Griglia» · «+ Aggiungi» restano fermi in alto mentre la
  giornata scorre.
  Si apre sulla tappa in corso, o sulla prossima, solo oggi in un viaggio in
  corso (non concluso a mano); in ogni altro caso (viaggio concluso o
  futuro, un altro giorno, oggi a giornata finita) in cima, con la data e i
  giorni a vista, anche se la prima tappa resta sotto la barra (dicembre
  2026: scendere «quanto basta» a vederla apriva a metà pagina le giornate
  piene, `ttApriDoveServe`). La griglia parte dall'ora piena prima della
  prima tappa, anche di notte (`ttInizio`, i conti passano tutti da `ttDa`),
  e «Mostra le ore prima» rimette le 06:00. Dopo l'apertura niente sposta la pagina: per
  quattro secondi il punto scelto si tiene mentre arrivano foto, mappa e
  meteo (`ttTieni`, finché non si tocca, si scorre o qualcosa la porta
  altrove apposta), e lo stesso giorno
  riaperto dopo una modifica resta dov'era (`openDay` senza `apri`).
  `test/prova-dove-si-apre.js` (WebKit come un iPhone). Mai in fondo alla
  pagina (nell'elenco solo quando la tappa di adesso è fra le ultime del
  giorno: non può salire sotto la testata, e la pagina si ferma in fondo con
  lei a vista); cambiando pagina si riparte dalla cima. Ogni pagina entra salendo di 10 px
  (`.page`, animazione `fade`): un conto fatto all'apertura toglie quello
  spostamento, o aspetta che finisca;
- in testa all'HTML c'è solo lo stile della schermata d'apertura: il resto
  del foglio di stile sta nel body, subito dopo `#bootSplash`. Così la prima
  schermata si disegna senza aspettare 170 KB di CSS (con la rete lenta da
  1,4 s a mezzo secondo), e sotto la schermata d'apertura niente si vede
  senza stile. Una regola nuova va nel foglio del body, mai in testa;
- `test/prova-stile.js` controlla queste regole su tutte le schermate,
  `test/prova-carattere.js` quelle della Layout 1b (tema in alto, apertura
  del Programma, oro, beige, icone a due toni, respiro) e
  `test/prova-navigazione.js` quelle della Layout 2 (il cielo in cima a
  tutte le schermate, la barra con le parole, il menu dei viaggi,
  Prenotazioni, Identifica in Scopri, i vecchi indirizzi).

## Schermi grandi

Dalla Layout 3 (ottobre 2026) l'app ha anche la versione larga: l'interno
dell'iPhone Duo, l'iPad, il computer. Sarà la stessa dell'app nativa
(Capacitor): quello che si fa qui deve funzionare in Safari e nella WebView.

- **Ogni schermata ridisegnata ha anche la versione larga.** Sotto i 640 px
  è il telefono, e su un iPhone normale l'aspetto non cambia. Da 640 px la
  pagina si allarga quanto lo schermo (il cielo va da bordo a bordo), il
  testo sta in una colonna da leggere al centro (`--testo-max`, 720 px; il
  margine lo misura `misuraBordi()` e sta in `--bordo`), e dove ha senso il
  contenuto va su due colonne. Il Programma è la prima schermata pilota: le
  tappe a sinistra, la mappa grande a destra e ferma, i giorni sopra tutte e
  due, la tappa e il suo segnaposto accesi insieme (`ttLargo`, `ttMisure`,
  `ttEvidenzia`). Oggi è la seconda (novembre 2026), con le stesse
  soluzioni: da 640 px il palco va da bordo a bordo; con 600 px di spazio
  (container query su `#homeHero`, `--og-largo`, letto da `ogLargo`) a
  sinistra la testata, la fila delle schede-foto e il biglietto, a destra
  la mappa alta quanto lo schermo fino al bordo, il cielo sopra tutte e due,
  e la scheda in mano accesa insieme al suo segnaposto. La scheda di un
  posto da 640 px è una scheda al centro, come gli altri fogli. Le altre
  prendono la loro quando le si ridisegna.
- **I margini sicuri sinistro e destro si trattano sempre separati**:
  `padding-left:calc(… + env(safe-area-inset-left))` e
  `padding-right:calc(… + env(safe-area-inset-right))`, mai una forma
  abbreviata (`padding:0 env(…)`) che dà lo stesso valore ai due lati:
  sull'iPhone Duo fotocamera e barra di stato stanno da una parte sola. Gli
  sfondi arrivano al bordo, il contenuto resta fuori dalla fotocamera.
- **Mai riconoscere il dispositivo**: si decide dallo spazio che c'è, con
  media query e container query. Le soglie: 640 px (pagine larghe e fogli a
  scheda, `LARGO_MQ`); 900 px, o in orizzontale su uno schermo grande
  (720 × 500), per la barra laterale (`LATERALE_MQ`); 600 px di spazio nella
  pagina per le due colonne del Programma (container query su `.tt-sheet`);
  700 px di altezza per gli schermi bassi (il cielo della Home più basso, la
  scena a `--s:.75`; in Oggi la città più piccola, le schede da 112×140, la
  scheda della tappa in mano sopra la barra e la citazione della mappa
  sdraiata sotto la testata, perché in piedi non ci sta). Le soglie stanno scritte uguali nel foglio di stile e
  in JavaScript (una prova le confronta), e JavaScript legge dal foglio di
  stile se le due colonne ci sono (`--tt-largo`) invece di rifare il conto.
  Le funzioni web sulla piega del Duo sono solo un'anteprima: non si usano.
- **La barra laterale**: da 900 px la barra in basso sta in piedi a
  sinistra (`--lato`, 96 px più il margine sicuro), con icona e parola e il
  tondo d'inchiostro sulla scelta. Chi misura lo spazio in basso usa
  `sopraLaBarra()`, non il bordo alto della barra.
- **I fogli** da 640 px sono schede al centro, larghe al massimo 560 px (la
  mappa del viaggio 640; il fotolibro da sfogliare fino a 1120, perché ci
  stanno due pagine affiancate), con l'azione principale in fondo
  (`.sheet-piede`).
- Una container query non va su un elemento che ha dentro elementi fissi
  (`position:fixed`): su qualche Safari il contenitore se li tiene. Per
  questo il contenitore del Programma è `.tt-sheet`, e «Aggiungi» e
  «Annulla» stanno fuori.
- `test/prova-schermi-grandi.js` prova 385, 466 × 678, 670 × 870, 950 × 585,
  1024 e 1280 px in cinque lingue e due temi, la fotocamera da un lato solo
  (la finge Chromium, `Emulation.setSafeAreaInsetsOverride`), la barra, i
  fogli, il Programma largo, e che a 390 × 844 le schermate siano quelle di
  prima della Layout 3, pixel per pixel.

## Due regole che non si toccano

- **Le foto si vedono solo dentro il viaggio.** Niente bacheca, niente
  indirizzi pubblici. È la difesa più solida che il progetto ha, e il motivo
  per cui il resto delle tutele regge. Il perché sta in `DA-FARE.md`. Vale
  anche per il fotolibro: un libro condiviso lo vedono solo i compagni di
  quel viaggio, e il PDF è un file che chi usa l'app si fa sul suo telefono
  e si porta dove vuole lui.
- **Il limite del piano gratuito conta solo i viaggi creati dall'utente.**
  Essere invitati è libero: l'app si diffonde perché chi organizza invita
  cinque persone, e far pagare loro il pedaggio spegne l'unica crescita che
  c'è.

## A ogni modifica dell'app

1. Aggiorna la versione, sempre in questi due posti e solo in questi:
   - `VERSIONE_APP` in `Index 2.1.html`: data e ora della modifica (ora
     italiana), formato `'AAAA-MM-GG HH:MM'`. L'ora serve: due versioni dello
     stesso giorno devono leggersi diverse;
   - `CACHE_NAME` in `sw.js`: `geppgo-shell-vNN`, con NN alzato di uno. Se
     resta uguale, il telefono continua a usare la copia vecchia dell'app.

   `test/prova-versione.js` controlla il formato e che nessuna «build rNN»
   ricompaia. Le modifiche che non toccano l'app (solo documenti o prove) non
   cambiano versione.
2. Controlla la sintassi degli script inline, uno per uno (insieme darebbero
   errori finti di variabili dichiarate due volte). Non fare commit se fallisce:
   ```sh
   D=$(mktemp -d) && node -e 'const fs=require("fs");let n=0;for(const m of fs.readFileSync(process.argv[1],"utf8").matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g))fs.writeFileSync(process.argv[2]+"/b"+(++n)+".js",m[1])' "Index 2.1.html" "$D" && for f in "$D"/*.js; do node --check "$f" || exit 1; done
   ```
3. Verifica che funzioni, ID ed elementi citati dal codice esistano davvero, e
   che i `div` siano bilanciati (`grep -o '<div\b'` e `grep -o '</div>'`
   devono dare lo stesso numero).
4. Prima di ogni commit verifica con Playwright (`test/browser.js`) le
   funzioni toccate: aprile, toccale come farebbe una persona e guarda che in
   console non compaiano errori. `test/browser.js` blocca la rete, quindi le
   librerie da CDN risultano assenti: quelle che servono vanno servite in
   locale, come fa il recinto con MapLibre (e Esri risponde finto,
   `test/esri-finto.js`). Per l'avvio, la service worker e
   la rete lenta c'è `test/rete-finta.js`: app in http locale, CDN servite
   dai pacchetti npm installati.
5. Lancia **`npm test`** (vedi `test/README.md`; gira anche da solo a ogni
   push, su GitHub in parti che girano insieme: quattro sul file di lavoro,
   quattro sulla copia che va online e una sul database, e i lavori «prove»
   e «copia» le aspettano tutte e guardano che ogni prova sia girata una
   volta sola; una prova nuova si aggiunge da sola alla parte con meno
   lavoro). Prima di dire che una modifica funziona, la si prova — e quando si
   corregge un guasto, la prova va fatta fallire sul codice vecchio, altrimenti
   non dimostra niente.
6. Modifiche mirate: non riscrivere né riformattare parti del file che non
   c'entrano.
7. Se cambia l'interfaccia, aggiorna `MAPPA_APP` (dentro l'HTML): è la mappa
   che l'assistente dell'app usa per rispondere all'utente.
8. **A ogni funzione nuova o cambiata aggiorna anche il test book**
   (`docs/TEST-BOOK.txt`, vedi «Il test book»): la prova che la tocca, o
   una nuova nella sua area, coi nomi dei tasti di adesso, e in cima la
   versione dell'app fino a cui è stato controllato.
9. Se l'app inizia a raccogliere un dato nuovo o a parlare con un servizio
   nuovo, aggiorna `privacy.html` e `PRIVACY-STORE.md`: devono restare **veri**.
   Una prova confronta i servizi chiamati dal codice con quelli dichiarati.
   Le quattro traduzioni (`privacy-en/es/fr/pt.html`) si cambiano insieme
   all'italiano: devono dire la stessa cosa, e una prova controlla almeno che
   abbiano le stesse sezioni.
10. A fine lavoro, riassumi in poche righe cosa hai cambiato e la nuova
    versione.

## Il test book

`docs/TEST-BOOK.txt` sono le prove da fare a mano, sul telefono, per chi
prova l'app prima di chi la usa (dicembre 2026). Testo semplice, righe da 46
caratteri al massimo (si legge sul telefono, da
`https://raw.githubusercontent.com/87jg2gk7tn-bit/GeppGo/main/docs/TEST-BOOK.txt`),
niente tabelle. In testa la versione dell'app a cui si riferisce, come
preparare il telefono, come caricare il viaggio di prova, come segnare
l'esito e riportare un problema, e i limiti noti che non sono guasti. Poi 23
aree nell'ordine d'uso, e per ogni prova: il codice (`PROG-04`), la
priorità (A deve funzionare sempre, B importante, C rara), «Prima:», i
passi numerati coi nomi esatti dei tasti fra «», «Atteso:» e la riga
«Esito: OK / KO — note:». In fondo il giro rapido (al massimo 15 prove A, da
rifare dopo ogni aggiornamento) e le funzioni che le prove automatiche non
possono provare.

- Si ricava dal codice vero e da `MAPPA_APP`, non dalla memoria: ogni nome
  fra «» deve esistere nell'app, e lo controlla `test/nomi-test-book.js`
  (`node test/nomi-test-book.js docs/TEST-BOOK.txt` dice riga per riga
  quelli che non trova). Fra " " sta quello che scrive chi prova, o un dato.
- La riga «Versione dell'app» dice fino a quale versione il test book è
  stato controllato: si rifà quando si aggiorna il test book, non a ogni
  versione (la versione dell'app resta in due posti soli, vedi «A ogni
  modifica dell'app»), e non può essere più nuova di `VERSIONE_APP`.
- Il viaggio di prova (`docs/viaggio-di-prova.xlsx`, cinque giorni a
  Lisbona da «Importa da Excel») lo scrive `test/fai-il-viaggio-di-prova.js`,
  mai a mano: si cambiano le righe lì e si rifà il file. I numeri che IMP-01
  promette (righe, giorni, attività, alloggi, spese, luoghi) vengono da
  quelle righe.
- `docs/` non va online: il test book si legge da GitHub, come gli altri
  documenti.
- `test/prova-test-book.js` guarda com'è fatto, i nomi, il file Excel, e
  importa il viaggio di prova nell'app (incollando le celle e dal file)
  controllando i numeri di IMP-01 e gli alloggi di IMP-02.

## Come si lavora

- **Tutto va su `main` senza chiedere.** Ramo di lavoro → PR → squash merge →
  il ramo si riparte da `origin/main` (`git checkout -B <ramo> origin/main`,
  poi force-with-lease), altrimenti le PR successive vanno in conflitto.
- I commenti sono **in italiano** e spiegano *perché* una cosa è fatta così,
  non *cosa* fa. Si scrive come parla l'app: piano, senza gergo.
- Risposte concise e dirette; se una richiesta è ambigua, una sola domanda
  prima di procedere.
- **Impegno per modello**: lo fissa `.claude/settings.json` (`modelSettings`):
  Sonnet medium, Opus high, Fable high quando c'è. Un impegno scelto dentro
  la sessione, o mandato dall'app del telefono, vince sul file e `/model`
  non lo cambia: `/effort status` dice cosa vale davvero. Come funziona e
  cosa è stato provato sta in `DA-FARE.md`.
- **Lavori molto difficili**: se Fable non c'è, si usa Opus con
  «ultrathink» nel prompt (vale per quel turno) o con l'impegno al massimo
  (`/effort max`, solo per la sessione: nelle impostazioni «max» non si può
  scrivere).
- Quando cambia una decisione di progetto, aggiorna questo file.
