# GeppGo — a che punto siamo

Aggiornato: 23 dicembre 2026.

Questo file esiste perché le sessioni di lavoro non si ricordano fra loro.
Chi riprende in mano il progetto — Giacomo o un assistente — legge qui e sa
dov'era rimasto, senza rifare ragionamenti già fatti.

---

## ⚠️ DA FARE SUBITO

~~**Lanciare su Supabase lo schema aggiornato**~~ ✅ **fatto l'11 settembre**:
i sette permessi rispondono tutti `ok`, quindi la colonna `percorso_mini` (le
miniature) e la tabella `raccolte` («A raccolta») ci sono.

~~**Guardare in quale regione sta il progetto Supabase**~~ ✅ **fatto il 13
settembre**: `eu-north-1`, North EU (Stockholm). I server sono in Svezia,
dentro lo Spazio economico europeo — il caso migliore. `privacy.html` adesso
lo dice per nome e il paragrafo sulle clausole contrattuali standard non c'è
più: per conservare i dati non si esce dall'Europa.

~~**Rinnovare il token che pubblica le funzioni Supabase**~~ ✅ **fatto il 19
ottobre**: token nuovo col solo permesso Edge Functions, in lettura e
scrittura, e `SUPABASE_ACCESS_TOKEN` aggiornato su GitHub. «Funzioni» è
tornata verde (esecuzione 10): `vicini`, `geo` e `link-mappe` pubblicate. Il
permesso basta per quello che fa `funzioni.yml`; se un giorno la CI dovesse
fare altro su Supabase, il token va allargato.

Restano queste cose, e non sono codice:

- **Collegare un servizio email a Supabase (SMTP).** Il recupero della
  password provato da iPhone il 6 dicembre 2026 non arrivava: il servizio
  email di serie di Supabase scrive solo agli indirizzi del team del
  progetto (risponde «Email address "…" cannot be used as it is not
  authorized», codice `email_address_not_authorized`) e al massimo due
  email all'ora («email rate limit exceeded»). Vale per tutte le email di
  accesso: recupero, link d'accesso, conferma della registrazione. Si
  sistema in Supabase › Authentication › Emails › SMTP Settings con un
  servizio vero (Resend, Brevo, Postmark, Amazon SES…: un mittente del tuo
  dominio, o almeno uno verificato), poi in Authentication › Rate Limits si
  alza il limite delle email. L'app non va toccata: da quel giorno dice
  l'errore com'è (vedi «Il recupero della password e gli errori delle
  email»), e appena il servizio c'è le email partono.

- **Prima del lancio: togliere il ripiego delle mappe su OpenStreetMap.**
  Dalle mappe nuove (18 novembre 2026) se Esri non risponde la mappa usa le
  mattonelle di `tile.openstreetmap.org`: serve finché la chiave di Esri non
  si può provare da qui (vale solo dal sito pubblicato). Quei server sono di
  volontari e un'app vera non ci si appoggia. Si toglie così:
  `MAPPA_RIPIEGO_OSM=false` in `Index 2.1.html` (la mappa resta col fondo
  color carta, i segnaposto e l'avviso), via la riga di
  `tile.openstreetmap.org` dalla privacy (cinque lingue) e da
  `PRIVACY-STORE.md`, e da `eMappa` in `sw.js` e da `test/prova-privacy.js`.
- **Prima del lancio: rivedere Photon** (`photon.komoot.io`, i suggerimenti
  mentre si scrive un indirizzo, dal 22 dicembre 2026). È il server pubblico
  di komoot: gratis, senza chiave, «per un uso ragionevole» e senza
  garanzie, e a chi chiede troppo in fretta risponde 503 (misurato: sopra
  una domanda al secondo di fila, contate per indirizzo di rete, quindi un
  telefono solo non ci arriva). Se l'app cresce le strade sono due: un
  Photon nostro (il programma è libero, ma i dati di tutto il mondo pesano e
  vogliono un server vero) o un servizio a pagamento. Se un giorno si spegne, i suggerimenti
  spariscono e «Cerca» continua con Nominatim. È già nella privacy (cinque
  lingue) e in `PRIVACY-STORE.md`; cambiandolo si cambia anche lì.
- **Rifare la chiave di Esri prima di novembre 2027**, quando scade (sito di
  ArcGIS Location Platform, chiave col solo permesso «Basemaps», limitata
  all'indirizzo del sito), e scriverla in `ESRI_CHIAVE`, l'unico posto. Va
  rifatta anche quando cambia l'indirizzo (un dominio suo, l'app nativa):
  cambiare gli indirizzi di una chiave la rende non valida.
- **Per la fase dell'app nativa: valutare una mappa offline permessa.** Le
  condizioni di Esri non permettono di scaricare zone in anticipo, solo di
  tenere quello che si è guardato per il tempo che dicono le sue risposte.
  Per un vero «scarica la città» serve una mappa che lo permetta: per
  esempio mappe vettoriali ospitate da noi, fatte dai dati di OpenStreetMap
  (licenza ODbL: si possono scaricare e ridistribuire, con la citazione),
  con un costo di spazio e di banda da valutare.

- **Lanciare su Supabase la migrazione dei fotolibri**
  (`supabase/migrazioni/2026-11-30-fotolibri.sql`, nel SQL Editor come le
  altre; si rilancia senza danni). Crea la tabella `libri` coi suoi
  permessi: ognuno legge e scrive solo il suo libro, i compagni dello
  stesso viaggio leggono quelli condivisi, l'admin del viaggio puo'
  togliere un libro condiviso, chi esce dal viaggio non ce l'ha piu'.
  Finché non la si lancia il fotolibro funziona lo stesso sul telefono
  (si fa, si sfoglia, si stampa) e «Condividi coi compagni» dice che per
  ora non si può. Dopo, `supabase-prova-libri.sql` dice cosa provare.
- ~~**Lanciare su Supabase la migrazione del calendario che si aggiorna**~~
  ✅ **fatto**: Giacomo dice (22 ottobre, con la richiesta della Layout 2)
  che `supabase/migrazioni/2026-10-20-calendario.sql` è già stata lanciata.
  Il foglio «🗓️ Calendario che si aggiorna» crea il link; la funzione
  `calendario` la pubblica da sola «Funzioni» al push su `main` (senza il
  controllo della chiave: è nel workflow), e per vedere se risponde c'è
  Actions → «Il ponte risponde?».
- ~~**Lanciare su Supabase la tabella personale e il guardiano dei tetti di
  spesa**~~ ✅ **fatto il 20 ottobre**: Giacomo dice che la migrazione della
  valigia e delle impostazioni (12 ottobre) era già stata lanciata — qui
  sopra la si credeva ancora da fare — e ha lanciato anche quella dei tetti
  di spesa (`supabase/migrazioni/2026-10-19-tetti-di-spesa.sql`). Valigia,
  impostazioni e tetto personale adesso passano da un telefono all'altro, e
  i tetti del gruppo li custodisce anche il database.
- ⚠️ **Pubblicare il nuovo ponte dell'assistente** (`worker/ponte-ai.js`,
  ottobre 2026), con il collegamento «AI» e il secret `TAVILY_KEY`: i passi,
  dal telefono, sono in `GUIDA-AI.md` §2. Finché su Cloudflare gira il ponte
  vecchio l'app funziona lo stesso (il formato è uguale), ma le richieste
  vanno ancora al servizio di prima mentre `privacy.html` descrive già quello
  nuovo: va fatto subito, non «quando capita». Dopo, dal Worker si cancella
  il vecchio secret con la chiave del servizio di prima (l'unico oltre a
  `TAVILY_KEY`), e quella chiave si revoca da Google AI Studio.
- **Far leggere a un avvocato la privacy policy**, in particolare la parte
  «A raccolta». Il riassunto pronto da mandargli, con le sei garanzie
  strutturali e le domande, sta in fondo a `PRIVACY-STORE.md` — dove ora c'è
  anche la domanda su Supabase Inc., che è una società statunitense pur
  tenendo i server in Svezia. **Dal 16 ottobre i testi sono cinque**:
  `privacy.html` e le traduzioni `privacy-en/es/fr/pt.html`, che in cima
  dicono che in caso di dubbio vale l'italiano. Da chiedere anche se quella
  frase basta, o se le traduzioni vanno rese vincolanti.
- **Decidere le email di Supabase** (accesso, recupero, conferma): oggi c'è un
  modello solo, in italiano, per tutte le lingue. La proposta (16 ottobre,
  niente ancora cambiato su Supabase): subito un testo in italiano e in
  inglese nello stesso messaggio; più avanti un testo per lingua, con l'app
  che manda la lingua quando si registra (`options.data.lingua`) e i modelli
  che scelgono la frase in base a quella. I dettagli sono nel riepilogo della
  miglioria 10 e qui sotto, al punto 6.
- ~~**Guardare le tre anteprime di stile e scegliere**~~ ✅ **fatto il 16
  novembre**: Giacomo le ha approvate. `oggi-a` (tema chiaro), `oggi-b`
  (tema scuro) e `luogo` sono il riferimento per il ridisegno delle
  schermate (`CLAUDE.md`, «Stile»). **Resta da scegliere il fornitore della
  mappa**, guardando costi e condizioni: i numeri sono più sotto, in
  «Anteprime di stile: a che punto è».

~~**Le condizioni del servizio dell'assistente per l'Europa**~~ ✅ **risolto
l'8 ottobre cambiando servizio.** Sul piano gratuito quel servizio non era
permesso a chi offre un'app a persone in Europa, Svizzera e Regno Unito, e
pagare non era la strada scelta. Adesso il modello è Gemma 4 su Cloudflare
Workers AI (gratis, niente addestramento sui dati) e la ricerca sul web è
Tavily (le sue condizioni gli permettono di usare le ricerche per migliorare
i suoi modelli: a lui vanno solo posti, destinazione e date, e la privacy lo
dice). Il perché delle scelte è in `GUIDA-AI.md` §1.

**Come si rilancia lo schema**, quando servirà di nuovo: Supabase → **SQL
Editor** → **New query** → incolla **tutto** il contenuto di
`supabase-schema.sql` (in GitHub: apri il file, tasto **Copy raw file**) →
**Run**. Alla fine deve dire *Success*: se compare un errore in rosso, **non**
proseguire e riportalo, perché vuol dire che il file si è fermato a metà
lasciando il database scoperto.

⚠️ **Il file si può rilanciare quante volte si vuole — ma solo dal 9
settembre.** Prima non era vero: al secondo lancio si fermava con *«cannot
drop function is_trip_member because other objects depend on it»*, perché la
pulizia toglieva quella funzione mentre i permessi delle foto ci si
appoggiavano ancora. Nessuna prova lo prendeva, perché tutte partivano da un
database dove quel file non era ancora passato. Adesso c'è una prova
(`rilanciabile`) che lo lancia **tre volte di fila** e ricontrolla i permessi
dopo.

---

## Dove si sta andando

**App nativa sugli store.** L'ordine deciso: prima lo scheletro solido sul
link, poi l'IA a posto, poi la nativa. Le critiche del tipo "non puoi
incassare" non valgono: è una data, non un difetto.

**Il posizionamento è il gruppo.** Quello che GeppGo ha dimostrato in Giappone
(sei persone, due settimane, uso quotidiano) non è "un'app di viaggi": sono
sei persone che condividono giornata, spese e orari senza litigare. Oggi
userebbero Splitwise + TripIt + Google Maps + WhatsApp. È un posizionamento
più difendibile, e si diffonde da solo: chi organizza deve far installare
l'app agli altri cinque. Un utente ne porta cinque, gratis — l'unica leva di
distribuzione che una persona sola può permettersi.

Da qui discende una regola: **il limite del piano gratuito conta solo i viaggi
che crei tu.** Essere invitati è libero e illimitato, altrimenti il paywall
combatte l'unico motore di crescita che c'è.

---

## Il piano, in ordine

### Blocchi veri per lo store

1. ~~**Togliere il setup Supabase**~~ ✅ fatto. Chiave dentro l'app, si entra
   con la sola email. Schema versionato in `supabase-schema.sql`, 48 prove sui
   permessi.
2. ~~**Foto nel cloud**~~ ✅ fatto, con le tutele dentro (vedi sotto).
3. ~~**Cancellazione account dentro l'app**~~ ✅ fatto. `elimina_account()`
   nel database, tasto in Profilo. La parte delicata era non portarsi via i
   viaggi degli altri: chi si cancella lascia a chi resta i viaggi con
   qualcuno dentro, passando ruolo e proprietà. 21 prove sul database, 16
   sull'app.
4. ~~**Privacy policy + scheda dati**~~ ✅ fatto. `privacy.html` (raggiungibile
   sotto `/privacy`), linkata alla registrazione e dal Profilo.
   `PRIVACY-STORE.md` dice voce per voce cosa rispondere ad Apple e Google.
   I server stanno a Stoccolma (`eu-north-1`), dentro lo Spazio economico
   europeo, e la policy lo dice per nome. **Resta una cosa che non è codice:**
   far leggere il testo a un avvocato — vedi in fondo a `PRIVACY-STORE.md`.
5. ~~**Test e CI nel repo**~~ ✅ fatto. `npm test` le lancia tutte;
   `.github/workflows/prove.yml` le fa girare da sole a ogni push e a ogni PR,
   con un Postgres vero per i permessi. Le prove che vivevano in una cartella
   temporanea sono tutte nel repo.
   **Il 5 settembre è diventata verde per la prima volta:** per dieci run era
   rossa e nessuno l'aveva guardata. Appena ha funzionato ha fatto uscire due
   difetti veri nel giro di mezz'ora — il pallino del GPS che tornava, e il
   pannello dell'account che si mangia i tocchi.

**I cinque blocchi per lo store sono chiusi.** Quello che resta prima di
pubblicare non è codice: l'avvocato e la società.

⚠️ **Con «A raccolta» (punto 13) la privacy policy è cambiata**: adesso c'è un
caso in cui una posizione viene conservata, ed è dichiarato in `privacy.html`
e in `PRIVACY-STORE.md`. Se il testo è già passato da un avvocato, quel pezzo
va rifatto vedere.

### Poi, per crescere

6. ~~**Cinque lingue**~~ ✅ **finito** (italiano, inglese, spagnolo, francese,
   portoghese). **2299 frasi per lingua** (16 ottobre, contate da sole:
   `FRASI_IN_TUTTO` è l'unione delle frasi del dizionario, non più un numero
   scritto a mano), e a schermo **non resta più niente in italiano**: lo dice
   `prova-traduzioni`, che apre tutte le schermate e le finestre di
   `MAPPA_APP` in cinque lingue, da 320 a 430 px.

   ⚠️ **Questa riga ha già detto una bugia una volta, il 13 settembre.** La
   prova diceva zero, e Giacomo ha aperto l'app in inglese e ha trovato
   «Esci», «Saldi», «Recupero», «Condividi», «Bagagli», tutti i tasti del
   Profilo. Il riconoscitore cercava frasi contenenti una parolina italiana e
   quelle parole non ne hanno nessuna. Adesso il metodo **confronta** la
   stessa schermata in italiano e nella lingua da provare, invece di
   indovinare: 801 frasi messe una accanto all'altra, nessuna uguale. Se un
   giorno questa riga dovesse tornare a mentire, il posto da guardare è il
   metro, non l'app. Superata la soglia dell'80%, **le lingue si
   accendono da sole**: chi apre l'app con il telefono in spagnolo la trova in
   spagnolo, senza che nessuno abbia toccato una riga di codice per
   accenderla. Era il modo di finire il lavoro senza mai lasciare l'app in
   mezzo al guado, e ha funzionato.

   ⚠️ **E il metro ha mentito una seconda volta, scoperto il 16 ottobre.** Il
   confronto scartava ogni testo con dentro un nome del viaggio di prova,
   perché un nome non si traduce e sarebbe sembrato italiano dimenticato. Ma
   così passavano anche «Spostamento verso Nishiki» e «Zelda (tu)»: italiano
   cucito a un nome, scartato intero. Adesso i nomi si coprono con un
   segnaposto e il resto della frase si confronta lo stesso; e i nomi del
   viaggio di prova sono strani apposta (Zelda, Yuri, Ximena, Teamlab),
   perché un nome che è anche una parola («Museo», «Ingresso») coprirebbe le
   parole vere dell'app.

   **Miglioria 10, «Traduzioni al 100%» (16 ottobre).** La copertura,
   misurata da `prova-traduzioni` girando le 103 schermate e finestre da 320
   a 430 px (testi diversi da tradurre, circa 900 per lingua, coi nomi
   coperti), sul codice di prima e su quello di adesso: inglese 82,5% →
   100%, spagnolo 82,6% → 100%, francese 82,4% → 100%, portoghese 82,6% →
   100%. Prima restavano in italiano circa 157 testi per lingua. Il numero
   del Profilo (pezzi di testo, compresi quelli ripetuti, contati all'avvio)
   passa da 91,8% a 99,9% (739 pezzi su 740). Cosa c'è dentro:
   - 969 frasi nuove per lingua (il lotto `DIZIONARIO_CENTO`) e circa 300
     punti del codice passati a `tv()`/`tp()`: i Saldi, la finestra
     Condividi, le email, «Spostamento verso», le frasi composte e quelle
     cucite a pezzi. Le etichette della valigia nascono già tradotte, e
     quelle vecchie salvate in italiano si traducono quando si mostrano
     (`etichettaVoce`); lo stesso per i nomi e le note dei posti vicini;
   - **i plurali** con `tp(n,'{1} giorno','{1} giorni')`, che sceglie con
     `Intl.PluralRules`. In francese lo zero va col singolare («0 jour»):
     per questo anche la frase al singolare ha il buco `{1}`, e non un «1»
     scritto dentro. Le parole che in italiano non cambiano («1 foto», «3
     foto», «attività», «voucher») hanno una frase sola, ripetuta nei due
     posti, e la traduzione porta le due forme separate da «|»;
   - **le valute** con `Intl.NumberFormat` (`fmtMoney`): il simbolo dove lo
     mette la lingua e i suoi separatori («1.234,50 €» in italiano,
     «€1,234.50» in inglese, «1 234,50 €» in francese e portoghese), lo yen
     senza decimali, il simbolo della lista `CURR` («A$» e non «$»). Le
     migliaia qui erano sempre separate (`useGrouping:'always'`); **dal 18
     ottobre (miglioria 11) seguono la regola di ogni lingua**, come ha
     chiesto Giacomo: in spagnolo e portoghese quattro cifre stanno
     attaccate («1234 €») e i gruppi partono dalla quinta («12.345 €»,
     «12 345 €»). L'italiano a quattro cifre dipende dal browser: «1.234»
     con i dati delle lingue di prima del 2025, «1234» con quelli nuovi, e
     tutte e due sono giuste. Gli spazi dentro l'importo non vanno a capo. I decimali di km e MB passano
     da `fmtNum`, gli elenchi di nomi da `elenco` (`Intl.ListFormat`);
   - l'anello di «Fra poco» in francese diceva «là», che vuol dire «lì»:
     adesso «en cours», su due righe più piccole quando la parola è lunga
     (`anelloLungo`), dentro il cerchio;
   - il logo e i nomi propri hanno `translate="no"`: restano uguali e non
     contano nella copertura. `traduciPagina` cerca anche senza il simbolo
     davanti («⚠️ », «✦ »), che il codice attacca in decine di punti;
   - **la privacy in cinque lingue**, aperta in quella dell'app (qui sotto).
   Decisione cambiata il 5 settembre: non solo inglese, ma le lingue in cui
   arriva la gente. Per non rifare il lavoro a ogni schermata che cambia,
   prima si è costruito l'impianto e le lingue si versano dentro.

   **Come funziona, ed è la scelta che regge tutto:** la chiave del dizionario
   è *la frase italiana stessa*, non un codice. Niente tremila nomi da
   inventare, niente tremila punti del codice da toccare — e quello che non è
   ancora tradotto **resta in italiano** invece di mostrare
   `menu.spese.aggiungi` a qualcuno che sta viaggiando. La traduzione passa
   una volta sui nodi di testo della pagina (e su placeholder, title e
   aria-label) all'avvio e dopo ogni ridisegno.

   Due punti di passaggio obbligati, e sono il motivo per cui il lavoro è
   stato fattibile: `toast()` e `confirmDo()` traducono **da soli**. I messaggi
   nell'app sono 182 e le domande decine: metterci `t()` a mano sarebbe stato
   altrettante occasioni di dimenticarsene.

   **Le frasi cucite dal codice, e come sono state sciolte.** Erano l'ultimo
   pezzo rimasto in italiano e il più insidioso: «1 TAPPA», «Devi 12,00»,
   «GIAPPONE · GIORNO 1 DI 3», «3 luoghi». Cucite da pezzi funzionavano solo
   in italiano — altrove il numero va da un'altra parte, l'articolo cambia con
   la parola che segue e il plurale non si fa allo stesso modo. Ora la chiave
   del dizionario è **la frase intera con i buchi segnati `{1}`, `{2}`**, e si
   riempie con `tv('{1} TAPPE', n)`. Quello che esce da `tv()` è già nella
   lingua giusta e finisce in `GIA_TRADOTTE`, perché il conteggio della
   copertura sappia che è tradotto: senza quel passaggio queste frasi
   risultavano non tradotte **proprio perché** erano tradotte bene, e la
   percentuale in Profilo mentiva verso il basso.

   **Le date e i numeri seguono la lingua** (`loc()`, e `LOCALI` accanto a
   `fmtMoney`). Erano trentasette `'it-IT'` scritti a mano: «martedì 1
   settembre» in mezzo a una schermata inglese è la prima cosa che salta
   all'occhio, e «2.400,00» letto da un inglese fa due virgola quattro.

   Restano uguali solo i nomi propri (GeppGo, Android, Google Maps) e gli
   indirizzi. **E restano in italiano, su richiesta, le frasi del Premium**
   («non toccare Premium e pubblicità», 16 ottobre): «Sei Premium ✨», il
   testo lungo del foglio, «Piano Gratis», «Gestisci piano», «Eliminare è del
   Premium» (in `openPremium`, `togglePremium`, `renderAds`,
   `premiumNienteElimina`). Gli spazi pubblicitari e il resto del foglio
   erano già tradotti. La percentuale in Profilo dice 99,9%: dal 99 in su la
   nota dice solo quanto è tradotto, senza parlare di italiano.

   **Misurare, non leggere.** L'elenco di cosa mancava è stato tirato fuori
   girando l'app con un browser vero, non guardando il codice. Due trappole
   pagate per intero: le chiavi ricopiate a mano da un elenco **troncato a 95
   caratteri** non corrispondevano a niente (si prendono per indice dal file
   misurato, mai a occhio), e il riconoscitore di frasi italiane segnalava
   frasi inglesi perché `\bi\b` prende anche l'«I» inglese — prima di
   chiedersi «sembra italiana?» bisogna scartare quello che è già una
   traduzione.

   `traduciPagina()` da solo non bastava: girava all'avvio e dopo un
   ridisegno, ma i pannelli che si riempiono al momento restavano indietro.
   C'è un `MutationObserver` che traduce quello che compare dopo.

   **La privacy è in cinque lingue (16 ottobre).** `privacy.html` resta il
   testo di riferimento; `privacy-en/es/fr/pt.html` sono traduzioni che lo
   dicono in cima («se le due versioni non coincidono, vale l'italiano») e
   hanno in testa i link alle altre lingue. L'app apre quella della sua
   lingua (`indirizzoPrivacy`), dal Profilo e dal link sotto «Crea account».
   **Chi cambia `privacy.html` cambia anche le quattro traduzioni**:
   `prova-traduzioni` controlla che abbiano le stesse sezioni e i punti
   fermi (email, età, 112, regione, servizi), ma non può controllare che
   dicano la stessa cosa. All'avvocato vanno fatti vedere tutti e cinque i
   testi, e chiesto se la frase «vale l'italiano» basta.

   **Le email di Supabase** (accesso, recupero, conferma) hanno un modello
   solo, in italiano. La proposta, niente ancora cambiato su Supabase:
   subito un testo in italiano e in inglese nello stesso messaggio (due righe
   in italiano, le stesse in inglese, un tasto solo); poi, quando servirà
   davvero, un testo per lingua. Per quello l'app manda la lingua quando ci
   si registra (`signUp` con `options.data.lingua`) e la aggiorna quando la
   si cambia nel Profilo (`updateUser({data:{lingua}})`), e i modelli di
   Supabase scelgono il testo con `{{ if eq .Data.lingua "en" }}…{{ end }}`.
   Chi si è registrato prima, senza lingua salvata, riceve il testo doppio.

   Nelle prove le pagine nascono sempre in italiano (`test/browser.js`):
   ereditare la lingua del computer su cui girano vorrebbe dire provare l'app
   in inglese senza averlo deciso.

   Il metodo che funziona: **una frase per volta in tutte e quattro le lingue
   insieme**, non una lingua alla volta. Il dizionario le tiene allineate (c'è
   una prova che lo impone) e si passa sul testo una volta sola invece di
   quattro.

   **Una lingua si accende da sola solo all'80% del dizionario.** Sotto quella
   soglia l'app resta tutta in italiano anche se il telefono è spagnolo,
   perché un'app mezza tradotta è peggio di una tutta in una lingua sola: chi
   la apre pensa che sia rotta. Sceglierla a mano dal Profilo si può sempre.
   La soglia si regola da sé: man mano che il dizionario si riempie, le lingue
   si accendono senza toccare una riga di codice. **È il modo di finire il
   lavoro senza mai lasciare l'app in mezzo al guado.**

   La regola per chi scrive righe nuove: **una frase intera per volta, mai
   cucita da pezzi.** «Mancano 3 giorni» si scrive come una frase con un buco,
   perché in un'altra lingua le parole vanno in un altro ordine.
7. ~~**Cache delle ricerche POI**~~ ✅ fatto. Le risposte si tengono un giorno
   (un'ora se non hanno trovato niente) e si riusano se la ricerca di prima è
   stata fatta entro 150 metri. Non a griglia: due punti a venti metri
   finivano in celle diverse ogni volta che in mezzo cadeva un confine — l'ha
   trovato una prova, non un ragionamento.
8. ~~**Togliere gli slot pubblicitari vuoti**~~ ❌ **rimesso, ed è giusto così.**
   I nove riquadri erano stati tolti perché sembravano vuoti e inutili. Non lo
   erano: **fanno vedere la differenza fra il piano gratuito e il Premium.**
   Senza, i due piani sono identici a schermo e non si capisce che cosa si
   compra — e sono l'unico posto dell'app dove quella differenza si vede.
   Ora `PUBBLICITA_ATTIVA` è acceso: li vede chi non è Premium, non li vede
   chi lo è. Una prova tiene ferma proprio quella differenza, così non
   spariscono di nuovo.
   Il giorno che dentro ci finirà pubblicità vera vanno rifatte le schede
   privacy sugli store, perché la pubblicità cambia le risposte su
   tracciamento e identificatori.
9. ~~**Il "dopo viaggio"**~~ ✅ fatto. Concludendo un viaggio si apre da solo
   (ed è l'unico momento in cui uno ha voglia di guardarlo); si riapre dalla
   scheda del viaggio. Dentro: i numeri, dove è andata di più la spesa, il
   giorno più pieno, e una cartolina con il filo delle tappe disegnato, da
   mandare col tasto Condividi del telefono.
   ⚠️ **Non è diventata una pagina pubblica**, e non deve diventarlo: la
   cartolina si disegna sul telefono e non viene appoggiata da nessuna parte.
   Due prove tengono ferma la regola — aprire il ricordo non chiama nessun
   server, e il racconto **non contiene il codice d'invito** (un racconto si
   gira, un invito no). Le foto ci vanno solo se uno le mette apposta.
10. ~~**Import prenotazioni dalle mail**~~ ✅ fatto. Il lettore riconosce voli,
    treni, autobus, traghetti, alloggi, noleggio auto, ristoranti e attività,
    in **cinque lingue** (la mail arriva nella lingua del sito su cui hai
    prenotato, non nella tua), e trova andata e ritorno come due prenotazioni
    separate. Ne ricava luoghi, date, orari, codice, totale, e mette gate,
    binario, carrozza e posto nelle note.
    Quanto era messo male prima, misurato sulle stesse mail: la conferma
    inglese perdeva la data e prendeva come ora di partenza le 09:00, che era
    l'orario dell'assistenza clienti; spagnolo e francese erano «non
    riconosciuti» e si chiamavano *Estimado cliente,* e *Bonjour,*.
    ⚠️ **Gira tutto sul telefono**, e deve restare così: il testo di una
    conferma ha il nome, il codice e a volte il documento. C'è una prova che
    conta le chiamate di rete.
11. ~~**Mappe offline**~~ ✅ fatto. Le zone che guardi restano nel telefono e
    si rivedono senza campo. Misurato: la stessa zona, guardata con la rete e
    riaperta senza, prima mostrava **0 tessere su 9**, ora **9 su 9**. Dove la
    mappa non c'è ancora resta un riquadro neutro, e sopra si vedono lo stesso
    il giro e le tappe. In Profilo si legge quanto occupa e si libera.
    ⚠️ **Non esiste "scarica tutta la città", ed è una scelta.** Scaricare
    tessere in blocco dai server di OpenStreetMap è vietato dalle loro
    condizioni: sono volontari, e ti bloccano — lo stesso ragionamento della
    cache di Overpass. Tenere da parte quello che si è già guardato è invece
    proprio quello che quelle condizioni chiedono di fare. Una prova controlla
    che una schermata chieda una ventina di tessere e non centinaia.
12. ~~**Le miniature delle foto**~~ ✅ fatto l'8 settembre. Era il difetto di
    progetto scritto più sotto, fra i costi del cloud: ogni telefono si
    scaricava ogni foto di ogni viaggio, intera, per sempre. Ora di ogni foto
    parte anche una copia da 480 px nella stessa cartella del viaggio (quindi
    con gli stessi permessi, senza regole nuove); è quella che scende
    sincronizzando, e la foto vera arriva solo quando qualcuno la apre — una
    volta, e poi resta sul telefono. **Misurato nella prova: 1316 KB a foto
    prima, 34 KB adesso.** Chi la salva nel rullino se la prende comunque
    intera, nella qualità con cui è stata caricata.
13. ~~**A raccolta**~~ ✅ fatto l'8 settembre. Il tasto con cui chi organizza
    chiama gli altri quando bisogna ripartire e non ci si trova: sui telefoni
    dei compagni arriva un avviso col punto dove sta chi ha chiamato e il
    tasto «Portami lì», che apre il navigatore (Apple, Google o quello di
    GeppGo). Sta in home, in evidenza, e **lo vede solo un admin** di un
    viaggio condiviso con altre persone.
    ⚠️ **Qui una posizione esce dal telefono e arriva ad altre persone: è
    l'unico posto dell'app dove succede.** Le quattro cose che lo rendono
    accettabile sono strutturali, non buone intenzioni — 17 prove sul database
    e 39 sull'app le tengono ferme:
    - è la posizione di **chi chiama**, mai di chi riceve. Nessuno viene
      localizzato: uno dice dove sta, gli altri decidono se andarci;
    - è presa **in quell'istante** e **non si aggiorna mai**: non esiste
      nessuna policy di `update`, quindi nessuna riga può diventare un puntino
      che segue qualcuno per due ore;
    - la può scrivere **solo un admin**, e solo a nome proprio;
    - **scade in due ore**, e le due ore sono un `check` del database
      (`scade_il <= creata_il + 2 ore`) più la regola di lettura. Non è l'app
      a nascondere la riga: è il database a non consegnarla. Senza quel
      vincolo si sarebbe potuta scrivere una chiamata che dura un anno, e la
      privacy policy avrebbe detto una cosa falsa.

    L'avviso **a telefono spento vuole l'app nativa** e non c'è ancora. Con
    l'app aperta — anche in un'altra scheda — la chiamata arriva nell'istante
    in cui parte; riaprendo l'app si trova comunque, finché non è scaduta.
    Quando il telefono torna in mano l'app riattacca l'orecchio e ricontrolla,
    perché è esattamente il momento in cui la chiamata deve saltare fuori.

### Quello che resta, in ordine

14. **Rivedere il layout e i movimenti.** In corso.

    **Fatto il 13 settembre — al Profilo non si arrivava.** Le voci della
    pillola in basso chiedevano 426 px; su un iPhone da 390 ce ne sono 361.
    (Il 14 settembre il Meteo è uscito dalla barra e sono scese a otto: non
    basta lo stesso, la pillola scorre ancora anche su un Pro Max da 430.)
    Misurato su quattro larghezze: il **Profilo resta fuori su ogni telefono
    esistente**, anche su un Pro Max da 430, e a 390 resta fuori anche
    Identifica. Dentro il Profilo ci sono l'account, la lingua, i ripristini,
    la cancellazione e la scheda del viaggio: non può essere la voce che non
    si vede mai. La pillola scorreva già — è una scelta di progetto, scritta
    nel commento fin dall'inizio — ma non lo diceva a nessuno: scrollbar
    nascosta, nessun bordo sfumato, nessuno che portasse in vista la voce
    attiva. L'unico indizio era l'ultima icona tagliata a metà, che non sembra
    un invito a scorrere: sembra un difetto.
    Stringere le icone **non si può**: sono a 44,8 px e sotto i 44 si perde il
    bersaglio minimo del dito, sistemato apposta poche settimane fa. Quindi si
    è lavorato sull'onestà dello scorrimento: quando vai da qualche parte la
    pillola porta quella voce in mezzo.

    **Rifatto il 14 settembre, e adesso si capisce.** Le icone sono passate da
    23 a 27 px: a 23, camminando per una città che non conosci e con una mano
    sola, un'icona la guardi due volte prima di riconoscerla. E lo scorrimento
    non si annuncia più con un'ombra, si vede: la fila delle voci scorre in una
    **pista dentro la pillola**, e ai bordi le icone **svaniscono sotto il
    vetro** invece di essere tagliate di netto. Chi guarda non legge un
    messaggio — vede che di là c'è dell'altro, e la mano va da sola. La
    sfumatura sta solo dalla parte dove c'è davvero qualcosa: arrivati in
    fondo quel lato torna netto, ed è l'unico modo per sapere che è finita.

    **Fatto il 14 settembre — il meteo è uscito dalla barra ed è salito in
    cima.** Era una delle nove voci in basso, cioè una sezione dove andare. Ma
    che tempo fa non è un posto: è una cosa che si guarda di sfuggita dieci
    volte al giorno mentre si sta facendo altro, e per farlo si dovevano
    lasciare la home, guardare, e tornare indietro. Adesso sta **in cima alla
    home**, di fianco ai nomi dei viaggi, in un riquadro che disegna il cielo
    di quella giornata; toccandolo scende una tendina dall'alto con la
    giornata in grande, le **ore una per una**, e sotto tutti i giorni del
    viaggio. La barra in basso ci ha guadagnato una voce in meno.

    Il cielo è **disegnato, non scaricato**, e non è una scorciatoia: una
    fotografia vera vorrebbe dire chiamare un servizio di immagini a ogni
    giornata — un altro nome nella privacy, un'altra cosa che smette di
    funzionare in aereo. Così è tutto CSS: sfumatura per il tipo di cielo,
    sole o luna con l'alone, nuvole sfocate che passano, pioggia su due
    strati, il bagliore e la saetta nel temporale, le stelle quando è sereno
    di notte. Costa niente, funziona senza rete, e cambia davvero col tempo
    che fa.

    **Rifatto lo stesso giorno: il primo tentativo era un riquadro, ed era
    sbagliato.** Avevo messo il cielo dentro una card da 120×54 in fondo alla
    riga dei viaggi, con dentro la temperatura e — quando la previsione non
    c'era ancora — la scritta «fra 9 gg». Giacomo l'ha guardata e ha detto che
    era brutta: *deve esserci un'immagine bella grande fusa con lo sfondo*, e
    quanti giorni mancano lo dice già l'anello della prossima tappa poco più
    sotto. Aveva ragione su tutt'e due le cose. Un riquadro, per quanto
    curato, resta un oggetto in più su una schermata già piena; e riempire di
    parole il posto dove doveva esserci un'immagine è il contrario di quello
    che serviva.

    Adesso il meteo **è lo sfondo dell'intestazione**: il colore in alto lo
    decide il tempo che fa e si scioglie nella carta della pagina esattamente
    dove si scioglieva prima — cambia il colore, non il modo in cui finisce.
    Sopra ci passa un velo con la scena, che svanisce verso il basso invece di
    finire con un taglio (un taglio si vede, ed è quello che fa sembrare
    un'immagine incollata). Non chiede spazio a niente, perché sta dove il
    fondo stava già. La temperatura resta, **senza scatola intorno**, in fondo
    alla riga dei viaggi. Se la previsione non c'è, non c'è nulla: nessun
    cielo finto, nessuna scritta, l'intestazione di sempre.

    Le misure della scena sono in **pixel**, non in `em`, e c'è un motivo: una
    goccia di pioggia è una goccia, non diventa otto volte più grande perché
    la finestra è più grande. Quello che cambia è `--s`, e sposta di poco: 1
    nell'intestazione, 0,62 nel riquadro della tendina.

    **Il sole stava a cavallo del bordo.** Misurato: il disco partiva quattro
    pixel sopra l'inizio del velo, e la linea in alto lo tagliava di netto —
    insieme all'alone, che è proprio la parte che lo fa sembrare luce e non un
    cerchio giallo. Fra l'inizio del velo e la riga dei viaggi ci sono 72 px,
    quindi lo spazio c'era: adesso è un disco da 52 con **9 px d'aria sopra e
    11 prima delle pillole**. E l'alone è diventato **doppio** — uno stretto e
    denso attaccato al disco, uno largo e molto più tenue — perché uno solo,
    largo 78 px e alla stessa intensità del nucleo, arrivava fin sotto la
    temperatura e si leggeva come una macchia gialla addosso al numero. Tre
    controlli geometrici lo tengono fermo: tutto dentro, lontano dalle pillole,
    lontano dalla temperatura.

    Una cosa che il disegno impone al testo: quando il cielo in alto è scuro
    (pioggia, temporale, notte) l'intestazione prende la classe `cl-buio` e i
    nomi dei viaggi passano all'inchiostro chiaro. Inchiostro tenue su un
    temporale non si legge, e non è un dettaglio estetico: è la riga con cui
    si cambia viaggio.

    **⚠️ Il difetto più grosso che il meteo abbia mai avuto, e dal codice non
    si vedeva.** Un viaggio con destinazione **«Giappone»** prendeva le
    previsioni dal **centro geografico del Giappone**: cercando un paese,
    Nominatim risponde col suo centroide — le montagne del Gunma, mille metri
    di quota, forse il posto più diverso da Tokyo che ci sia in Giappone. Le
    previsioni erano giuste, era il *posto* a essere sbagliato, e si leggeva
    «1 grado e neve» mentre a Tokyo ce n'erano venti. **Lo ha trovato
    Giacomo usandola, non la suite.**

    Adesso: un paese intero non è un posto, e non si usa (si guarda
    `addresstype`/`place_rank` di Nominatim, che ora vengono salvati). Prima
    di rinunciare si prova con le **tappe delle giornate intorno** — se il 3
    è vuoto ma il 2 e il 4 sei a Kyoto, Kyoto è una risposta e il centro del
    Giappone no — poi l'hotel, poi le città del viaggio. Quando è
    un'approssimazione il riquadro lo dice con un `≈` davanti al nome del
    posto. E se davvero non si sa dove guardare, **si dice quello** invece di
    mostrare un numero preso a caso: *«Giappone» è un paese intero: aggiungi
    una tappa o una città*.

    **Sulla fonte:** 3B Meteo non ha un'API pubblica gratuita, servirebbe una
    licenza commerciale. Open-Meteo, che usiamo già, è gratuito, senza chiave,
    e instrada da solo sul modello nazionale del posto — per il Giappone
    **JMA**, il servizio meteorologico giapponese, cioè la stessa fonte che
    qualunque altro servizio rivenderebbe. Il problema non era la fonte.

    **⚠️ E il secondo difetto, più silenzioso del primo: una previsione non
    si aggiornava mai.** Una volta scaricata restava lì per sempre — si
    rifaceva solo cambiando le tappe o premendo il tasto a mano. Quindi una
    previsione per domani presa una settimana fa stava a schermo con l'aria
    di essere fresca, e uno ci fa la valigia. **Peggiore del primo proprio
    perché non si vede**: col Giappone almeno il numero era strano, qui è
    plausibile e sbagliato.

    Ora ogni previsione porta l'ora in cui è stata presa (`preso`), e **scade
    da sola**: per oggi e domani dopo un'ora, entro tre giorni dopo tre ore,
    più in là dopo dodici — più lontano si guarda, meno cambia da un'ora
    all'altra. Quando è scaduta si rifà senza che nessuno prema niente, al
    massimo una volta ogni venti minuti per non martellare un'API che non è
    nostra. Le previsioni salvate prima di questa modifica non hanno l'ora:
    contano come scadute e si rifanno una volta, quindi si sistema da sé.

    E di fianco al nome del viaggio, nella tendina, c'è scritto **da quanto
    sta lì** («vista 20 min fa»): è l'unico modo di accorgersene senza doversi
    fidare.

    **Coordinate che non vogliono dire niente.** Zero-zero è un punto
    nell'oceano al largo della Guinea, ed è quello che esce da una tappa
    salvata male o da un geocodificatore che non ha trovato niente. Adesso
    ogni punto passa da un controllo prima di diventare una domanda al meteo:
    numeri finiti, latitudine entro il polo, e non lo zero-zero.

    **La pioggia, rifatta tre volte.** Il primo tentativo erano trattini
    fitti tutti alla stessa velocità: una grata che si muove, non pioggia. Il
    secondo, gocce ferme sul vetro disegnate ad anello: sembravano bolle di
    sapone, e Giacomo l'ha detto subito. Quello che mancava a tutti e due non
    era la velocità né la forma: era la **varietà**. La pioggia vera non ha
    due gocce uguali — una è lunga e vicina, quella dietro è corta e
    sbiadita, e nessuna delle due cade come l'altra.

    Adesso non c'è più una piastrella ripetuta: ci sono **ventisei gocce (o
    quarantaquattro se piove forte), una per una**, ognuna con la sua
    lunghezza, il suo spessore, la sua trasparenza e la sua velocità. Le
    sbiadite sono le lontane e cadono un filo più piano, ed è così che
    l'occhio legge la profondità in una scena piatta. I numeri sono sparsi ma
    sempre gli stessi (il vecchio trucco del seno): con `Math.random()` la
    pioggia salterebbe di posto a ogni ridisegno della home.

    **Sulla velocità ci si è sbagliati due volte, in due direzioni opposte.**
    Prima troppo veloce e tutte uguali: una grata che si muove. Poi, per
    correggere, l'ho fatta lenta — due, tre secondi per goccia — e Giacomo:
    *«hai mai visto una pioggia così lenta? Sembrano stelle cadenti»*. Aveva
    ragione. **Quello che impedisce alla pioggia di sembrare una grata non è
    la lentezza, è che non ce n'è una uguale all'altra.** Ora sta a mezzo
    secondo scarso, e le strisce sono corte: una striscia lunga che scende
    adagio non è pioggia, è una stella cadente — la lunghezza va con la
    velocità, non contro.

    Una cosa contata, non guardata a occhio: la caduta arriva a 330 px e non
    a 600, perché **su ventisei gocce ne arrivava UNA** nella fascia in cui
    si guardano — tutte le altre passavano la vita nella parte già dissolta
    dalla maschera.

    **Il «+» si è spostato di fianco ai viaggi.** Stava all'estremo destro
    della riga, staccato dai nomi a cui appartiene. Adesso gli sta appiccicato,
    e resta **fuori** dallo scorrevole apposta: se scorresse insieme ai nomi,
    con tre viaggi in lista non lo vedresti mai. I nomi, dove la fila continua,
    **svaniscono** invece di essere tagliati di netto — la stessa cura data
    alla barra in basso, e per la stessa ragione: un nome mozzato sembra un
    difetto, un nome che sfuma dice «scorri».

    **Le ore si chiedono solo per la giornata che stai guardando**, e solo
    quando la tendina è aperta: sono una chiamata in più a un'API che non è
    nostra, e chiederle per tutti i sette giorni quando ne guardi uno
    sarebbe sprecarne sei. Non si salvano sul telefono — fra un'ora sarebbero
    già vecchie.

    **E per strada è saltato fuori un buco vecchio.** Le parole del tempo —
    «pioggia leggera», «cielo limpido», «mattina piovosa», l'avviso della
    pioggia in time-table con le tappe all'aperto a rischio — **non erano
    tradotte in nessuna delle quattro lingue**, e la prova non poteva
    accorgersene: il viaggio di prova non aveva meteo, quindi quelle frasi non
    si disegnavano mai. Adesso il viaggio di prova ce l'ha, e sono tradotte
    tutte e sessantanove. Due erano cucite a pezzi e a pezzi non si traducono:
    la chiave è la frase intera col buco.

    **Fatto — al buio, senza campo, la mappa non è più una lastra chiara.** Il
    riquadro che sostituisce le tessere mancanti era disegnato una volta sola
    all'avvio, color crema, e non sapeva niente del tema: veniva fuori una
    lastra chiarissima in mezzo a una schermata nera, e **proprio nella
    situazione per cui la mappa offline esiste** — all'estero, senza rete,
    quasi sempre di sera. Adesso ce n'è uno per tema e quelle già appese
    vengono ridipinte quando il tema cambia.

    **Fatto — la giornata si apre dov'è la giornata.** La griglia della Time
    Table parte dalle 06:00 perché lì comincia il sistema di coordinate, ma
    nessuno ha una tappa alle sei: si aprivano due ore e mezza di righe vuote
    e la prima tappa restava sotto la piega (misurato: a 507 px su uno schermo
    da 844). La griglia non si tocca — i riquadri e il trascinamento contano
    tutti da quell'ora — si sposta lo sguardo: si apre sulla prima tappa, o su
    *adesso* se è oggi e siamo in mezzo alla giornata, con un'ora di griglia
    sopra per capire che è una linea del tempo e non un elenco.

    **Risolto il 14 settembre — i quattro tasti erano due cose diverse.**
    Erano quattro inviti in tre stili diversi, uno accanto all'altro, e
    spingevano la giornata sotto la piega. La domanda giusta non era «quali
    tolgo» ma «quali si usano quando»: Giacomo ha risposto che **«Naviga la
    giornata» e «Chiedi all'assistente» si usano camminando**, mentre
    **«Ordina il giro con l'IA» e «Autopilota» si usano in fase di
    prenotazione e costruzione del viaggio**. Quindi i due da strada restano
    in vista, uguali fra loro e larghi uguale — un invito solo, in due modi —
    e i due da tavolino stanno dietro «Costruisci la giornata», dove ognuno
    ha una riga che dice cosa fa (perché «Autopilota» da solo non lo sa
    nessuno). **Cambiato il 15 ottobre:** la porta voleva tre tocchi e dal
    suo nome non si capiva cosa ci fosse dietro; adesso «✦ Ordina il giro» e
    «🪄 Autopilota» sono due tasti con la scritta, nella seconda fila sotto
    quelli da strada (vedi «Nessuna funzione nascosta»).

    **Rifatta l'aria della Time Table.** Era l'unico posto dell'app rimasto
    coi rettangoli color sabbia e il bordo di un pixel, mentre tutto il resto
    è passato a schede bianche con l'ombra morbida: sembrava una schermata di
    un'altra app, più vecchia. Adesso le tappe sono schede come le altre, col
    nome nel serif con cui l'app scrive i nomi e una **bandella d'oro** sul
    fianco che le fa leggere come una fila anche quando sono lontane fra
    loro. La riga dell'ora parte **dopo** la colonna delle ore, così il numero
    non ha più bisogno di un rettangolo bianco dietro per tagliarla — ed era
    quel rettangolo, più di ogni altra cosa, a farla sembrare una tabella di
    vent'anni fa. Le targhette dei tratti hanno perso il bordo tratteggiato.
    Sulla testata avevo provato a fare come la home — occhiello piccolo e
    grande **la data**, perché la cosa di cui parla la schermata è il giorno —
    e **Giacomo l'ha bocciata**: il titolo è tornato «Time Table», con la data
    sotto. La ragione regge: alla time-table ci si arriva anche da un link o
    dopo aver messo giù il telefono, e «Lunedì 14 settembre» da solo non dice
    in che parte dell'app sei finito. Il nome della schermata non è un
    doppione, è un appiglio.

    **E adesso dice a che punto della giornata sei.** Una riga color mattone
    attraversa la griglia all'ora che è adesso, con l'orario scritto nella
    colonna, e **si sposta da sola** ogni minuto — spostando solo la riga, non
    ridisegnando la giornata: un ridisegno ogni minuto farebbe saltare un
    trascinamento a metà. Su un giorno che non è oggi non compare: una riga
    che non vuol dire niente uno la legge lo stesso.

    **Fatto l'8 settembre — i fogli salgono davvero.** Era il difetto più
    longevo del progetto: la salita era scritta nel CSS dal primo giorno,
    sembrava giusta, e **non è mai partita**. Misurata fotogramma per
    fotogramma, il foglio era già arrivato al primo frame — in *tutti* i fogli
    dell'app, e sono decine. Chiudendoli, sparivano invece di scendere.
    Ora salgono (111 → 88 → 68 → 51 → 36 → 23 → 13 px), scendono, non si
    mangiano i tocchi mentre scendono, ed escono dal layout quando hanno
    finito. Anche i tre punti che chiudevano «a mano» passano da `closeSheet`.

    **Fatto — «riduci il movimento».** L'app non guardava l'interruttore che
    iPhone e Android hanno apposta. Per chi soffre di vertigini o emicrania
    non è un vezzo. Ora le animazioni non spariscono, **diventano istantanee**:
    tutto arriva dov'era diretto, senza il viaggio — togliere le animazioni e
    basta lascerebbe le cose a metà strada.

    **Fatto — tutto quello che si tocca arriva a 44×44.** Misurato: la barra
    in basso era alta 41 px, le scorciatoie della home 27, il «+» della
    giornata 26, la X della pubblicità 14, i tasti a icona delle liste 30 e
    32. Apple indica 44 come minimo e qui non è burocrazia: l'app si usa
    camminando, con una mano sola, e un tasto da 27 px lo si sbaglia.
    **L'aspetto non è cambiato**: cresce solo l'area invisibile che risponde
    al dito (`::after`), che è il mestiere che fa iOS per conto suo. Due sole
    cose si vedono, e sono volute: i due tondi col «+» erano più piccoli di
    qualunque altra cosa nella loro riga e non sembravano tasti, e le
    scorciatoie della home hanno più aria fra una riga e l'altra — è lo spazio
    che serve perché la riga di sotto non si prenda i tocchi di quella sopra.
    La prova controlla tutt'e due le cose: la misura **e** che nessuna area
    rubi il tocco alla vicina.

    **Fatto — il giorno vuoto è un tasto, non un cartello.** Diceva *«tocca il
    titolo per aprire la giornata»* e mandava la persona a cercare un titolo,
    mentre il tasto che fa quella cosa le stava due centimetri sopra: adesso
    il riquadro **è** il tasto e dice «Aggiungi la prima tappa».

    Avevo fatto lo stesso a spese e biglietti, ed era sbagliato: **quelle due
    schermate avevano già l'azione a un centimetro di distanza** — un tasto
    «Aggiungi spesa» sotto, e in cima ai biglietti tutta una scheda «Aggiungi
    biglietto» con tre modi. Il risultato erano due tasti identici uno sopra
    l'altro. Tolto. La regola: *prima di aggiungere un'azione a una schermata,
    si guarda la schermata* — con uno screenshot, non a memoria.

    **Fatto — i Biglietti dicevano di non avere quello che avevano.** Il
    filtro «di chi vuoi vedere i biglietti» partiva su **te** quando il
    viaggio ha più di una persona. Ma i biglietti sono per le **attrazioni** —
    un ingresso al castello preso per il gruppo non è «di» nessuno in
    particolare — e quasi mai uno si ferma a dire di chi è ciascuno. Così
    aprendo la sezione si leggeva *«Nessun biglietto intestato a Gepp»* mentre
    il viaggio i biglietti ce li aveva, e l'unico appiglio era una scritta
    grigia da dodici pixel. Partire da te sembrava un riguardo ed era un
    inganno: adesso si parte da **tutti**, e il filtro per persona resta come
    affinamento.

    E l'aria: i tre modi per aggiungere un biglietto erano **tre tasti in due
    stili** (uno pieno, due vuoti), come se il primo contasse più degli altri
    — e non è vero, dipende solo da dove ce l'hai il biglietto. Adesso sono
    tre tasti uguali, con l'emoji sopra e la parola sotto: andando a capo da
    sole le etichette si spezzavano ognuna a modo suo, e se il capo è voluto
    diventa un incolonnamento. Le **sei righe di grigio** prima di poter fare
    qualcosa — il muro di testo più alto dell'app — sono dietro «Come funziona
    la lettura»: sono cose vere e vanno tenute, soprattutto quella sul codice
    che leggendolo non si consuma, ma si leggono una volta, non a ogni
    apertura.

    Infine i gruppi dicono anche **quando**: «Castello di Praga · Giorno 2 ·
    mar 15 set · 11:00». Un biglietto è di un'attrazione ma anche di un
    momento, e prima quella metà non c'era. E i biglietti non attaccati a
    nessuna tappa hanno un titolo loro invece di restare orfani in fondo.

    **Fatto — Hotel non diceva quali notti hai coperto.** Un viaggio dal 14
    al 18 ha **quattro** notti. Se un albergo copre il 14-16 e un altro il
    17-18, la notte del 16 non ce l'ha nessuno — e la schermata mostrava due
    schede piatte con le loro date, lasciando la sottrazione a chi guardava.
    È la domanda per cui una pagina di alloggi si apre, e non aveva risposta.

    Adesso in cima c'è la **striscia delle notti**: una casella per notte,
    piena se un letto c'è e tratteggiata se manca, e sotto una riga che dice
    quale notte manca *col suo nome* e il tasto che porta sulla ricerca. Con
    tutto coperto la riga lo dice piano e il tasto sparisce: un tasto che non
    serve è rumore. Senza nessun alloggio la riga dice «Nessuna delle 4 notti
    ha un letto» — non «mancano 4 su 4», che è un conto inutile — e il tasto
    diventa quello pieno, perché lì è l'unica cosa da fare. Il cartello
    «Nessun hotel: cercalo qui sopra» — un cartello che indicava in su —
    non c'è più: resta solo nei viaggi **senza date**, dove di notti non ce
    n'è nessuna da disegnare, e lì ha l'azione accanto.

    E due cose che c'erano e non si vedevano: **quanto costa** l'albergo e se
    è **ancora da pagare** stavano nel viaggio da sempre, nella spesa
    collegata, ma per saperlo bisognava andare in Spese a cercare la riga.
    Adesso sono due targhette sulla scheda, insieme a quante notti copre.
    Il tasto pieno «Portami qui» compare **solo sull'albergo di stanotte**
    (prima di sera, su nessuno): ripetuto su ogni scheda faceva urlare tutte
    le sere insieme, e la strada serve per il letto di adesso. E i due
    tondini senza nome in alto a destra adesso hanno un nome per chi non
    vede le icone.

    **Fatto — gli ultimi stati vuoti, guardati uno per uno.** Guardarli era
    la parte importante, e ha dato tre risposte diverse:

    - **«Nessun luogo salvato»** e **«Niente in time-table, per ora»**, i due
      riquadri in fondo a Scopri: erano cartelli davvero. Per il primo
      l'azione — la ricerca — sta in cima alla *stessa* pagina, ma dopo una
      schermata intera di scorrimento, e «a un centimetro» lì non valeva; per
      il secondo l'azione sta proprio in un'altra schermata. Adesso hanno
      «Cerca un posto» (che riporta sulla ricerca e ci mette il cursore) e
      «Apri la time-table».
    - **La time-table vuota** non prende niente: la griglia *è* la cosa, e il
      «+» che la riempie è già lì in fondo a destra. Un riquadro «niente qui»
      sopra uno strumento che funziona sarebbe solo rumore.
    - **«Nessuna voce ancora» nei bagagli** quasi non si vede mai: la lista
      arriva già scritta, generata da durata, meteo e attività. Lasciato
      com'è.

    `test/prova-vuoti.js` tiene ferme tutt'e tre le risposte, compresa quella
    negativa: la prova fallisce anche se qualcuno aggiunge un cartello alla
    time-table vuota.

    **Quello che resta di questo punto:** le attese (oggi l'app dice «Cerco…»
    a parole, che è onesto e leggibile — non serve metterci scheletri sopra
    per forza). Il passaggio fra una schermata e l'altra è stato misurato ed è
    già a posto: è un'`animation`, che a differenza di una `transition` parte
    anche su un elemento appena mostrato.
15. **Poi l'app nativa, e non prima.** Prima si mette a posto tutto sul link —
    funzioni, aspetto, lingue — e solo dopo ci si muove sul nativo, dove ogni
    modifica costa una pubblicazione invece di un salvataggio. Quello che il
    nativo sblocca e che oggi non si può avere: **gli avvisi a telefono
    spento** (che servono ad «A raccolta» e agli avvisi di partenza), gli
    acquisti dentro l'app per il Premium, e la presenza sugli store.

    **Per la fase nativa, dalla Layout 3** (schermi grandi, 26 ottobre):
    - compilare con Xcode e l'SDK di iOS 27.1 o successivo: così l'app usa
      tutto lo schermo interno dell'iPhone Duo, invece di girarci dentro in
      una finestra da telefono. Su App Store Connect vanno caricati anche gli
      screenshot per il Duo, che danno l'etichetta «Made for iPhone Duo»;
    - un plugin Capacitor per l'API della cerniera di iOS 27.1: col telefono
      piegato a metà, la mappa nella metà alta e il Programma in quella
      bassa. La disposizione larga c'è già (le due colonne del Programma);
      con la piega si mette in verticale;
    - nell'app nativa il codice sta dentro l'app e non si scarica: allora
      valutare se caricare i dizionari delle altre quattro lingue solo
      quando servono (oggi sono una buona parte dei 550 KB compressi);
    - finché si è in Safari, le funzioni web sulla posizione della piega
      (`screen.viewport`, i segmenti, `horizontal-viewport-segments`) sono
      solo un'anteprima: non usarle. Per ora si decide tutto dallo spazio che
      c'è, e va bene anche col Duo aperto.

### Accessibilità: a che punto è

Miglioria 11, 18 ottobre 2026. `test/prova-accessibilita.js` gira tutte le
schermate e le finestre di `MAPPA_APP` nei due temi e da 320 a 430 px, e
boccia quello che resta fuori: axe-core (sta solo nelle prove, nell'app non
entra), il contrasto di ogni testo (sui fondi sfumati, come il cielo della
Home, si guardano i pixel veri col testo nascosto), il dito in nove punti
intorno al centro di ogni tasto, i nomi e i ruoli per VoiceOver, il fuoco dei
fogli, i messaggi in basso, «Riduci movimento», i testi tagliati in cinque
lingue.

**Le regole, d'ora in poi** (le prove le controllano):
- **Colori.** `--ink-faint` è `#6B6256` (era `#9B9184`: 2,7:1 sul panna,
  3,1:1 sul bianco): adesso 5,2:1 e 6:1; nel tema scuro `#A19585` (era
  `#8C8171`). Il testo sull'oro è `--oro-su` (`#14110B`, l'inchiostro del
  logo), non più bianco (3,2:1 nel chiaro, 2,2:1 nello scuro): 4,6–5,8:1
  sulla sfumatura dei tasti, che adesso parte da `#A1763E` (era `#8C6229`) e
  arriva a `#B8863C` come prima; 8,7:1 sull'oro del tema scuro. I bordi dei
  campi sono `--bordo-campo` (`#8A8270`, scuro `#776D5F`; prima `--line`,
  fra 1,2 e 1,4:1), a 3:1 col fondo. Il colore del logo e di «Go» non si è toccato:
  WCAG non chiede contrasto alle scritte di un logo.
- **Il cielo della Home** sceglie per ogni scritta il colore che si legge su
  quello che ha dietro (`tingiCielo`): le nuvole e la nebbia restano sopra
  la riga delle scritte, e nel tema scuro i cieli di giorno sono più scuri.
- **Tocchi da 44.** Il blocco «TOCCHI DA 44 PER TUTTI» nel foglio di stile:
  l'area invisibile (`::after`) parte dall'interno del bordo, e due tasti
  vicini devono avere i centri a 44 px. Dentro una striscia che scorre l'area
  invisibile di chi sta sul bordo viene tagliata: serve un margine ai capi.
  Nelle due mappe col 🧭 (del viaggio e della giornata) la scritta «Leaflet |
  © OSM» sta in basso a sinistra: a destra copriva il bordo del tasto e se ne
  prendeva il tocco. I tasti dello zoom sono da 44 (Leaflet li fa da 30).
- **VoiceOver.** Un div o uno span con `onclick` diventa da solo un tasto
  (`role="button"`, `tabindex`, Invio e spazio) e un tasto fatto di un
  simbolo prende un nome (il suo `title`, o quello che il simbolo vuol dire):
  lo fa `rendiAccessibile`, che guarda la pagina cambiare come le traduzioni.
  Una scheda con dentro altri tasti non può diventare un tasto: il suo tocco
  deve farlo anche un tasto vero lì dentro (il nome del biglietto, del luogo,
  del viaggio nel Profilo; il ✎ della spesa). Un campo prende il nome
  dall'etichetta del suo `.fg` (`aria-labelledby`, non `for`: col `for` un
  tocco sull'etichetta aprirebbe la tendina del telefono).
- **Fogli.** Sono `role="dialog"` con `aria-modal` e un nome; aprendoli il
  fuoco va sul titolo, chiudendoli torna al tasto che li ha aperti (anche
  sull'iPhone, dove un tasto toccato non prende il fuoco: si ricorda
  l'ultimo toccato). Esc chiude, Tab gira dentro.
- **Messaggi in basso** (`toast`): da 2,6 a 8 secondi, 60 ms per carattere;
  un tocco li chiude; VoiceOver li legge da `#annunci`, una regione che c'è
  sempre; non coprono i tasti principali (le barre, il + della giornata, la
  ✕ e i tasti delle azioni del foglio aperto): se sopra la barra ce n'è uno,
  vanno sotto la testata o in cima. Prima erano bianchi su `--ink`, che nel
  tema scuro è panna: 1,1:1.
- **Zone**: `nav` (la barra in basso, fatta di tasti veri con
  `aria-current`), `main` (le pagine), la testata `banner`. La lingua della
  pagina (`lang`) segue quella dell'app — c'era già.
- **Movimento.** Con «Riduci movimento» il foglio di stile spegne animazioni e
  transizioni (c'era già), e da qui anche quelle fatte da JavaScript: gli
  scorrimenti morbidi (`comeScorrere()`) e lo zoom che scivola delle mappe.
- **Zoom.** Il meta viewport non blocca più lo zoom con due dita (era
  `user-scalable=no`, che WCAG non permette e che axe, guardato sul documento
  intero, dà come critico). Per non far ingrandire la pagina da sola a ogni
  tocco su un campo, i campi sono a 16 px (erano 15,2); il doppio tocco non
  ingrandisce più (`touch-action:manipulation`).

**Le misure, prima e dopo**, con la stessa misura sul codice di prima e su
quello di adesso (119 schermate e finestre a 390 px nei due temi; i tocchi
anche a 320 e 430): coppie testo/fondo sotto soglia, chiaro 145 coppie
diverse (919 testi) → 0, scuro 95 (311 testi) → 0; bordi dei campi sotto
3:1, 94 → 0; tasti sotto 44×44 toccando, 106 (108 a 320 px, 105 a 430) → 0;
tasti senza nome 62 → 0, con un nome fatto solo di simboli 23 → 0, div e
span toccabili senza ruolo 56 → 0; axe, violazioni gravi o critiche, 758
nodi in 5 regole nel chiaro e 371 nello scuro → 0; fogli con la gestione
del fuoco, 0 su 64 → 64.

**Quello che resta**
- **Provarla con VoiceOver vero, su un iPhone.** Le prove dicono che i nomi,
  i ruoli e il fuoco ci sono; come suona davvero lo dice solo il telefono.
- **La grandezza del testo del telefono** (Impostazioni › Accessibilità ›
  Testo più grande) non arriva all'app: le scritte sono in `rem` fissi. Si
  può ingrandire con due dita. Seguirla vorrebbe dire rivedere tutte le
  schermate a testo grande: una miglioria a sé.
- I tasti a due stati (le schede di Scopri, i chip accesi) si vedono accesi
  dal colore, ma VoiceOver non lo dice (manca `aria-pressed`, che c'è solo sui
  voti del gruppo e sulla barra in basso).
- I due campi di mCloud (il pannello nascosto per chi ha un Supabase suo)
  restano a 12 px: toccandoli l'iPhone ingrandisce. È voluto, è un pannello
  da sviluppatore.
- I segnaposto sulle mappe restano piccoli (da 23 a 34 px) e VoiceOver li
  legge con quello che hanno dentro («1», «🏠»): sono disegni sulla mappa, e
  tappe e alberghi hanno già i loro tasti negli elenchi. Dare a ognuno il
  nome della tappa è poco lavoro, se servirà: un `aria-label` sull'elemento
  del segnaposto (`getElement()`), perché il `title` perde contro il testo
  che c'è dentro.
- **Un messaggio in basso prende i tocchi**, perché si chiude con un tocco:
  quello che c'è sotto (mai un tasto principale, ma il contenuto della
  pagina sì) per qualche secondo non si tocca, e il primo tocco chiude il
  messaggio. In Time Table, dove in basso ci sono «＋ Aggiungi» e «↩ Annulla»,
  il messaggio sta sotto la testata, sopra le prime tappe. Se dà fastidio,
  l'alternativa è un messaggio che lascia passare i tocchi e ha una ✕ sua.

### Installazione e link di Google Maps: a che punto è

Miglioria 12, 19 ottobre 2026. `test/prova-installazione.js` lo controlla.

- **Le icone** si fanno dal logo della testata (`.brand-logo`) con `npm run
  icone` (`test/fai-le-icone.js`, che disegna con Chromium): `icona.svg` (la
  scheda del browser), `icone/apple-touch-icon.png` (180×180, pieno, sul
  fondo `#14110B` della schermata d'apertura: iPhone l'SVG non lo usa e la
  trasparenza la riempie di nero), `icone/icona-192.png` e `icona-512.png`
  (il tondo su fondo trasparente), `icone/icona-maskable-512.png` (fondo fino
  ai bordi, logo dentro il cerchio dell'80%). Prima c'era un globo marrone di
  una versione vecchia, e per iPhone un SVG che iPhone ignorava. La prova
  ridisegna le icone e le confronta con quelle nel repo: se il logo cambia,
  si rifanno.
- **Il manifest** ha `id` (lo stesso `./index.html` di prima, così chi l'ha
  già installata non si ritrova un'app nuova), solo PNG fra le icone,
  `background_color` e `theme_color` `#14110B` come la schermata d'apertura,
  che è uguale nei due temi. Dopo l'apertura la barra di stato prende il
  colore della testata del tema scelto (`coloreBarra`). Su iPhone resta
  `default`: con `black-translucent` le scritte del telefono sono bianche e
  sul panna non si leggerebbero.
- **share_target** resta (Android). Un posto condiviso da Google Maps adesso
  va in Scopri › Cerca, da aprire e salvare; prima finiva al lettore delle
  prenotazioni. Su iPhone non c'è, e non fa danni: l'app si apre normale, e
  il Comando (`#testo=`) arriva nello stesso punto.
- **I link corti di Google Maps** li apre la funzione `link-mappe` su
  Supabase, che si pubblica da sola con `funzioni.yml` (una riga in più là
  dentro): non c'è niente da pubblicare a mano. Segue i rimandi solo dentro
  Google Maps, si ferma a 8 secondi, 30 richieste in 10 minuti per indirizzo
  IP (nella memoria della funzione, mai scritte), e dalla pagina dei consensi
  europei legge «continue». L'app (`leggiLinkMappa`) prende le coordinate
  dall'indirizzo finale, o il nome del posto da cercare con la ricerca di
  sempre; vale nei cinque punti dove si incolla un posto.
- **«© OpenStreetMap»** col link ai diritti su tutte le mappe
  (`dirittiMappa`), senza la scritta di Leaflet davanti, in un angolo senza
  tasti: in basso a sinistra nella mappa del viaggio e della giornata (a
  destra c'è il 🧭), in alto a sinistra nella Home, in basso a destra
  nell'anteprima di un posto e nelle mappine dei risultati. Ha i colori del
  tema su un fondo pieno: quello di Leaflet (bianco all'80%, link azzurro)
  sopra la mappa scura della Home non arrivava a 4,5:1, e axe l'ha visto.
  Nelle schede dei risultati il nome è diventato un tasto vero: la citazione
  è un link, e un link dentro una scheda-tasto VoiceOver non lo legge.

**Quello che resta**
- ~~**Pubblicare `link-mappe`**~~ ✅ **fatto il 19 ottobre.** Al merge
  «Funzioni» si era fermata con «401 Invalid access token»: il token di
  Supabase era scaduto o revocato. Rinnovato lo stesso giorno (vedi in cima),
  e l'esecuzione 10 ha pubblicato `vicini`, `geo` e `link-mappe`.
- **Provarla col link vero.** Da qui Google non si raggiunge (il proxy delle
  sessioni ferma `maps.app.goo.gl`): il comportamento dei rimandi viene da
  quello che si legge in giro e dalla prova col Google finto. Pubblicata la
  funzione, dal telefono: Google Maps › un posto › Condividi › Copia, e
  incollarlo nella ricerca di Scopri. Se non funziona, «Il ponte risponde?»
  dice almeno se la funzione c'è.
- **Il link senza coordinate** (succede spesso: il rimando di Google porta il
  nome del posto e un codice suo, non la posizione) si affida alla ricerca
  per nome, che con un nome comune può sbagliare: l'app lo dice («trovato
  dal nome nel link») e segna l'albergo come posizione approssimativa.
- **L'icona sulla Home di iPhone e la barra di stato** vanno guardate su un
  telefono vero: come iPhone usi theme-color nelle app sulla Home non è
  scritto da nessuna parte di sicuro.

### Tetti di spesa e mappa del viaggio: a che punto è

Miglioria 13a, 19 ottobre 2026. `test/prova-budget-mappa.js` e
`test/supabase-prova-tetti.sql` lo controllano.

- **I tetti di spesa**, tutti facoltativi e nella valuta del viaggio: quello
  del gruppo (`t.tetto`), quelli per categoria (`t.tettoCat_Cibo`… uno per
  campo: il viaggio si unisce campo per campo, e due admin che cambiano due
  tetti diversi non si cancellano a vicenda) e il proprio (`app.tettiMiei`,
  privato). Si fissano nel foglio «🎯 Tetti di spesa», da ✈️ Viaggio (2
  tocchi) o dal Budget. Nel Budget, per ognuno: speso, quanto resta,
  percentuale e «restano X per i prossimi N giorni, cioè Y al giorno» (N
  conta oggi; a viaggio finito la riga non c'è); le previste a parte («con
  le previste arriveresti a…»), perché possono non succedere; le spese in
  attesa di cambio fuori, con la riga che lo dice.
- **Chi li cambia.** Quelli del gruppo solo gli admin (`sonoAdmin`: il ruolo,
  o chi ha creato il viaggio, come nella regola del cloud). Al compagno il
  foglio li mostra spenti. Nel cloud il guardiano `trips_tetti_custoditi`
  rimette tetti e ore della modifica com'erano quando a mandarli cambiati non
  è un admin, e lascia passare il resto: rifiutare l'aggiornamento intero
  terrebbe il compagno fuori dal viaggio. Il telefono di un compagno i tetti
  li prende sempre dal cloud (`tettiDalCloud`), anche se gliene è rimasto uno
  suo da quando era admin.
- **Il tetto personale** va in `dati_personali` con la chiave `tetto:<id del
  viaggio>` (la regola della tabella adesso accetta anche quella), unito fra
  due telefoni con l'ora della modifica. I compagni non lo vedono.
- **Gli avvisi** all'80% e al 100%, una volta per soglia e per valore del
  tetto (un tetto nuovo riarma le soglie), passano da `avvisa()`: notifica
  col permesso, banner senza, e il tocco porta al Budget. Se le due soglie
  passano insieme, l'avviso è uno, quello del 100%; e se una spesa fa
  passare più tetti insieme l'avviso è uno solo, che parte dal più grave e
  dice gli altri in una riga («Anche: …», miglioria 13b). In Home, solo sopra
  l'80%, una scheda col tetto messo peggio, che porta al Budget.
- **La mappa di tutto il viaggio** («🗺️ Tutto il viaggio»): un colore per
  giorno (ventuno dalla 13b, poi si ripetono), i numeri nell'ordine della giornata (gli
  stessi della Home), una linea per giorno, la casetta degli alberghi nelle
  notti in cui ci si dorme; «Tutti i giorni» o un giorno solo; toccando un
  segnaposto la scheda con nome, giorno e ora, e «Apri la tappa». I
  segnaposto a meno di 30 px si raccolgono in un tondo col numero, rifatto a
  ogni zoom: poche righe, niente libreria in più da scaricare e da tenere per
  l'offline. Con 200 tappe si apre in meno di mezzo secondo. Si arriva dalla
  pillola «Tutto il viaggio ›» sulla mappa della Home e su quella della
  giornata (1 tocco), da ✈️ Viaggio (2 tocchi, c'è sempre) e, nei giorni
  senza mappa, da una riga nella Time Table. Per VoiceOver c'è «Elenco»: le
  stesse tappe giorno per giorno, anche quelle senza posizione, ognuna un
  tasto.

**Quello che resta**
- ~~Lanciare la migrazione~~ ✅ fatto il 20 ottobre.
- ~~Più avvisi per una spesa sola~~ ✅ 13b: uno solo, dal più grave.
- Da lontano la casetta di un albergo può finire sotto il tondo delle tappe
  (le tappe stanno sopra apposta); avvicinandosi esce.
- ~~I colori dopo l'ottavo giorno~~ ✅ 13b: ventuno colori, tutti diversi
  fino a tre settimane (CIEDE2000 almeno 16 fra due qualunque, numero bianco
  ad almeno 4,5:1). Dal ventiduesimo giorno ricominciano.
- ~~La crocetta delle altre mappe~~ ✅ 13b: su ogni mappa risponde su 44 px
  e si chiama «Chiudi» nella lingua dell'app (`leafletSistemato`, che
  `caricaLibreria` chiama una volta quando arriva Leaflet), e le schede si
  aprono a 16 px dal bordo.

### PDF dell'itinerario e calendario che si aggiorna: a che punto è

Miglioria 13b, 20 ottobre 2026. `test/prova-pdf-calendario.js` e
`test/supabase-prova-calendario.sql` lo controllano.

**Com'era prima** (il passo 1 della miglioria). Il «Diario PDF» costruisce il
diario nella pagina e chiama `window.print()`: il PDF lo fa il foglio di
stampa del telefono, che nell'app aggiunta alla Home di iPhone non è
affidabile. «Esporta nel calendario» faceva un file .ics una volta sola, con
`<a download>` su un blob (dalla Home di iPhone i download di blob per anni
non sono partiti: in Safari sì), le ore «fluttuanti» e un UID nuovo a ogni
esportazione: reimportando, tutto doppio. Le ore delle tappe sono «del
posto», senza fuso; il fuso della destinazione l'app lo conosce solo dal
meteo (`weather[data].fuso`, da Open-Meteo), cioè nei giorni entro le due
settimane.

- **Il PDF dell'itinerario** («📋 PDF dell'itinerario», in ✈️ Viaggio accanto
  al Diario): copertina (nome, date, destinazioni, compagni), giorno per
  giorno le tappe con ora, posto, indirizzo e «Apri in Google Maps», gli
  spostamenti col mezzo e il tempo, l'albergo della notte con l'indirizzo e
  il check-in. A scelta i costi, le note e l'elenco dei biglietti, mai i
  codici. Lo fa il telefono con jsPDF 4.2.1 (420 KB, scaricato solo la prima
  volta e poi tenuto dalla service worker): i caratteri di base del PDF
  hanno le lettere dell'Europa occidentale, e una riga in un altro alfabeto
  la disegna il telefono e entra come immagine. Così i nomi giapponesi e
  cinesi si leggono senza scaricare caratteri (quelli giapponesi da soli
  sono megabyte); quelle righe però non si selezionano. Si consegna in due
  tempi, come il backup («Crea il PDF», poi «Condividi o salva»): iPhone
  apre il foglio Condividi solo dentro un tocco, e un file preparato prima
  ci arriva in tempo. Il nome è «Itinerario - <viaggio>.pdf» nella lingua
  dell'app.
- **Il calendario che si aggiorna** («🗓️ Calendario che si aggiorna», per i
  viaggi nel cloud): un link webcal:// a `…/functions/v1/calendario/<codice>.ics`.
  Il codice (64 caratteri a caso) lo sceglie il database, uno per persona e
  per viaggio (tabella `calendari`, con le regole: ognuno vede e cancella
  solo il suo, e solo per un viaggio di cui fa parte); il link si copia, si
  rifà e si spegne dal foglio, e uscendo dal viaggio smette di funzionare (la
  funzione lo controlla ogni volta, e la riga se ne va). La funzione si
  pubblica senza il controllo della chiave perché il calendario di iPhone
  non ne manda. Eventi: le tappe con l'ora (dentro ci sono i check-in, i
  check-out e i viaggi dei biglietti messi in un giorno), il viaggio di un
  biglietto senza ora per tutto il giorno, il check-in e il check-out di un
  albergo la cui tappa non c'è. L'UID è l'id della tappa (o dell'albergo):
  una tappa spostata cambia ora, una cancellata sparisce. Niente note (ci si
  scrivono codici di prenotazione), niente spese, niente nomi.
- **Il fuso.** Le ore si scrivono in UTC, calcolate dal fuso del posto: a
  casa, prima di partire, il calendario mostra l'ora di casa (la
  descrizione dice anche quella del posto: «Ora del posto: 09:30 (Tokyo)»),
  in viaggio quella di lì, e i promemoria suonano al momento giusto. Il fuso
  di un giorno è quello del suo meteo; se no `t.fuso`, che il foglio chiede
  una volta a Open-Meteo per la destinazione e mette nel viaggio di tutti;
  se no l'ora resta fluttuante (alle 09:30 dovunque) e si corregge da sola
  appena il fuso arriva. Il file si rifà a ogni richiesta, con la tabella
  dei fusi di adesso: un cambio d'ora legale deciso dopo si prende da solo.
- **Senza account** resta il file .ics di sempre: la voce si chiama «🗓️
  Esporta nel calendario», e c'è anche in fondo al foglio del calendario.

**Quello che resta**
- Lanciare la migrazione (vedi in cima). Dopo il merge «Funzioni» pubblica
  `calendario`; «Il ponte risponde?» dice se risponde senza chiave.
- Provare su un iPhone vero: il foglio Condividi del PDF nell'app sulla
  Home; l'iscrizione al calendario dal tasto webcal://; ogni quanto il
  calendario si aggiorna (lo decide iPhone: Impostazioni › Calendario ›
  Account › Scarica nuovi dati; Google Calendar ci mette ore).
- ~~L'.ics «una volta sola» (senza account, e nel Profilo alla scheda
  «Calendario») si scarica ancora con `<a download>`: dall'app sulla Home di
  iPhone può non partire. Si può passare al foglio Condividi come il PDF.~~
  ✅ fatto il 21 ottobre (Layout 1, passo 6): passa dal foglio Condividi,
  con gli UID fissi e senza le note; dove il foglio non c'è si scarica come
  prima. Resta: la scheda «Calendario» del Profilo offre solo l'.ics, e per
  i viaggi nel cloud potrebbe portare al foglio nuovo.
- Nel PDF le righe in un alfabeto non latino sono immagini: non si cercano e
  non si copiano. Per averle testo bisognerebbe mettere nel PDF un pezzo di
  carattere giapponese o cinese (megabyte da scaricare).
- In un viaggio che cambia fuso (Italia → Giappone) i giorni senza meteo,
  oltre le due settimane, prendono il fuso della destinazione: un giorno
  ancora in Italia sarebbe scritto all'ora di Tokyo finché il meteo di quel
  giorno non arriva.
- ~~**La prima schermata è al limite di `prova-avvio`** (vedi le lezioni in
  fondo): ogni riga di CSS in testa la ritarda.~~ ✅ fatto il 21 ottobre
  (Layout 1, passo 5): in testa solo lo stile della schermata d'apertura, e
  il `<style>` grande subito dopo di lei nel `<body>`. Con la rete finta la
  prima schermata è passata da 1400 a circa 490 ms. Resta da guardare su un
  iPhone vero: Safari decide da sé quando disegnare la prima volta.

### Nessuna funzione nascosta: a che punto è

La regola sta in `CLAUDE.md`: ogni funzione a non più di 2 tocchi dalla
Home o dalla barra in basso, con una voce che ha una scritta. Il 13 ottobre
(miglioria 9b) la lista bagagli si trovava solo dentro la scheda del
viaggio, e Giacomo l'ha dovuta chiedere all'assistente: da lì la fila
«🧳 Bagagli · 👥 Compagni · 🔗 Condividi» in Home e il conto di tutto il
resto. Il 15 ottobre (miglioria 9c, «Tutto a portata») Giacomo ha scelto le
proposte, e sono fatte. `test/prova-a-portata.js` tocca ogni percorso come
farebbe un dito (30 funzioni, Playwright si rifiuta se sopra la voce c'è
altro) e misura le schermate da 320 a 430 px in 5 lingue, chiaro e scuro.

**Fatto il 15 ottobre**
- In alto: «Lisbona ▾» accanto alle righine apre i viaggi, con «+ Aggiungi
  viaggio», «📊 Importa da Excel» e «🔑 Ho un codice»; il Profilo è il tondo
  con l'iniziale in alto a destra (senza un nome, la scritta «Profilo»), a
  un tocco; la pillola dice «GPS». Perché tutto stia a 320 px il marchio
  GeppGo compare solo senza un viaggio aperto, e il tema è un tasto solo
  (☾ o ☀; c'è anche nel Profilo).
- Home: «22° · Meteo ›»; «+ Aggiungi» accanto a «La giornata»; «✈️ Viaggio»
  quarta voce della fila (sugli schermi stretti, o con le parole lunghe, due
  righe da due); «✦ Su misura» in un viaggio senza giorni.
- Scheda del viaggio: «📖 Il ricordo» anche a viaggio in corso, «📄 Diario
  PDF», «🗓️ Esporta nel calendario»; la pillola dei punti di ripristino si
  chiama così (diceva «✓ Salvato 2 min fa»); le pillole sono alte 36 px, con
  44 da toccare.
- Time Table: «✦ Ordina il giro» e «🪄 Autopilota» sono due tasti dove
  stava la porta «Costruisci la giornata» (che non c'è più), sotto «Naviga
  la giornata» e «Chiedi all'assistente»; «＋ Aggiungi»; «↩ Annulla»; l'icona
  del mezzo resta senza scritta, con 44×44 da toccare.
- Scopri: «📎 PDF» (anche nella chat della giornata) e l'interruttore
  «Consigli nei dintorni», che è lo stesso della scheda del viaggio. «✦ Su
  misura» anche come spunta nel «Nuovo viaggio». Biglietti: «📩 Prenotazione
  dalla mail». Spese: «+ Spesa» e «✓ Pagato». Profilo: «Punti di ripristino»
  al posto di «Recupero».
- In portoghese a 320 px «Cosa cerchi» passa alla forma corta, intera («O
  que procuras?»), e «Toca a reunir» va a capo; «ADESSO», «ora», «IN
  PROGRAMMA» e le altre scritte del riquadro «Fra poco» sono tradotte.

**Le parole sotto le icone della barra in basso: decise e fatte (Layout 2,
22 ottobre).** Giacomo ha scelto le cinque voci: **Oggi · Programma · Scopri ·
Spese · Prenotazioni** (Hotel e Biglietti sono le due schede di Prenotazioni,
Identifica è una riga in cima a Scopri). Le parole sono a 12 px
(`600 12px Plus Jakarta Sans`, ogni voce larga la sua parola più 4 px, e
almeno 44): se nella pillola non ci stanno la barra prende tutta la
larghezza (`navAdatta`), e così ci stanno da 320 a 430 px in italiano,
inglese, spagnolo e portoghese. **Il francese a 320 px: deciso e fatto
(Layout 3, 26 ottobre).** Con «Aujourd'hui» e «Programme» servivano 345 px
e a 320 px la pista ne ha 310, quindi la barra scorreva. Giacomo ha scelto
**Accueil · Agenda · Découvrir · Dépenses · Réservations**: 298 px su 310,
12 d'aria (misurate a 12 px coi caratteri veri, ogni voce è la parola più
4 px e almeno 44). La schermata si chiama «Agenda» ovunque: titolo, testi
che la nominano («dans l'agenda», «Ouvrir l'agenda») e i nomi che
l'assistente riceve con MAPPA_APP; «au programme», che vuol dire
«previsto», resta com'era. Le altre parole misurate allora: «Accueil» e
«Planning» 302; «Résas» da solo 309,8 su 310, troppo poco per fidarsi di
un altro telefono; una parola sola fra «Accueil», «Agenda» e «Planning» non
bastava (321–326). Adesso `test/prova-navigazione.js` (prova 4) boccia la
barra che scorre, in qualunque lingua.

**A 3 tocchi dalla Home, e va bene così (deciso nella Layout 3):** la regola
adesso dice 2 tocchi per le funzioni d'uso frequente e 3 per le impostazioni
e le azioni rare. Sono le voci dentro la scheda del viaggio, che si apre dal
menu dei viaggi (le righine › «Viaggio» › la voce):
«Rinomina», «Giorni», «Elimina viaggio», «Il ricordo», «PDF dell'itinerario»
e «Calendario che si aggiorna». Prima la scheda si apriva dalla fila in
Home, a un tocco. Altre strade a 2 ci sono per «Concludi» (Spese, nella
scheda d'oro), i consigli (Scopri), i punti di ripristino e il diario
(Profilo), la mappa del viaggio (Home) e i tetti (Spese › Budget).
`prova-a-portata` e `prova-budget-mappa` le contano fra le azioni rare, e
lo dicono.

**Restano a 3 tocchi dalla Home** (per questi la richiesta era la scritta):
«📎 PDF» (barra › Scopri › «Assistente» › «📎 PDF») e «✓ Pagato» (barra ›
Spese › «Saldi» › «✓ Pagato»); dalla loro pagina della barra sono 2. Per
portarli a 2 anche dalla Home: Scopri e Spese potrebbero riaprirsi
sull'ultima scheda usata, oppure le righe di «Come pareggiare» potrebbero
comparire anche in cima a Spese quando c'è qualcosa da pareggiare.

**Va bene così, deciso:** l'icona del mezzo senza scritta (44×44 da
toccare); spostare e allungare le tappe col dito (gli orari si cambiano
anche da «✎ Modifica attività»); il menu della tappa (3 tocchi, con le
scritte); il Programma (allora Time Table) dalla Home passa per l'occhiello
«LISBONA · GIORNO 1 DI 4 ›» o per la barra; mCloud nascosto apposta.

**Trovato per strada, non toccato:**
- ~~In Spese › Saldi restano in italiano in tutte le lingue «deve ricevere»,
  «deve dare», «in pari», «+ Aggiungi persona» e «Come pareggiare»~~ ✅
  sistemato il 16 ottobre (miglioria 10): frasi intere con `tv()` e `tp()`,
  e `prova-traduzioni` apre i Saldi in ogni lingua.
- Le righe con la spunta nei fogli della spesa («fra chi si divide») e
  dell'attività sono alte circa 39 px, sotto i 44. Quelle del «Nuovo
  viaggio» sono state portate a 44.

### Layout 1, fondamenta di stile: a che punto è

21 ottobre 2026. Le regole stanno in `CLAUDE.md`, alla sezione «Stile», e
`test/prova-stile.js` le controlla su tutte le schermate (10 prove). Non è
il ridisegno delle schermate: è il sistema su cui si ridisegnano, applicato
a tutto il file senza togliere funzioni.

**Prima e dopo**, contati allo stesso modo (valori diversi scritti nel
foglio di stile e negli `style=""`; prima è `main` ae98355):

| | prima | dopo |
|---|---|---|
| grandezze del testo | 58 | 8: le sei della scala, il nome della città nel cielo, i 2rem della schermata d'apertura |
| pesi | 6 | 4: 500, 600, 700, e 400 per i «+» grandi |
| colori scritti a mano | 69 | 30, tutti nel cielo, nel logo, nelle illustrazioni, nelle maschere e nella stampa |
| spazi | 74 | 7, quasi tutti 1 e 2 px di ritocco |
| raggi | 24 | 10: i tre della scala, più i tondi (50%) e gli angoli di un lato solo |
| ombre | 20 | 10: le due della scala e l'anello, più quelle del cielo e dei segnaposto |
| famiglie di tasti | 58 | 36, ognuna di uno dei 9 tipi o di un'eccezione dichiarata |
| tasti con un'emoji | 200 | 0 (restano, come contenuto, le categorie delle spese e il meteo) |
| stile in testa | 163,6 KB (44,5 compressi) | 3,6 KB (1,8) |
| prima schermata, rete finta | 1412 ms | circa 490 ms |

**Cosa è cambiato**
- Le variabili: caratteri (`--fs-xs` … `--fs-xxl`, più `--fs-cielo`), spazi
  (`--sp-1` … `--sp-6`), tre raggi, due ombre, i colori senza doppioni (via
  `--blue*` e `--brown*`); «scelto» è sempre l'inchiostro (`--scelto`).
- I componenti: `.btn` coi suoi quattro tipi, una pillola (`.chip`), un
  controllo a schede (`.seg`), una riga d'elenco (`.riga`), il selettore dei
  giorni (`caselleGiorni`, lo stesso in Home, Time Table e Hotel), i fogli
  col titolo, la crocetta e l'azione principale fissa in fondo
  (`.sheet-piede`), l'eliminare in fondo e staccato (`.zona-elimina`).
- Le icone: un blocco SVG solo con i simboli a linea, `ico(nome)` in
  JavaScript; ☾ ✎ ✕ e le emoji dei comandi sono diventate icone. Le frasi
  col simbolo davanti nel dizionario valgono anche senza (le aggiunge l'app).
- Le correzioni: il cielo solo in Home; il tema solo nel Profilo; «Scorri
  con un dito» solo la prima volta, dentro la Time Table; «Annulla» solo
  dopo uno spostamento, per 8 secondi; l'etichetta dell'ora attuale non
  copre più i numeri delle ore; +/− della mappa scuri nel tema scuro; la
  voce della valigia si cambia in un foglio (era un `prompt`); «Elimina» in
  fondo al foglio dell'albergo; nel Profilo il tasto del piano è oro solo
  con l'account (senza, l'oro va ad «Accedi o crea account»).
- Lo stile in testa (passo 5) e l'.ics col foglio Condividi (passo 6): vedi
  la 13b, qui sopra.
- Trovato con le prove, sistemato: senza un viaggio aperto le righine dicono
  «I tuoi viaggi» (erano un tasto di solo segno), e quando non c'è posto
  per la scritta e il marchio vince la scritta (`testataStretta`): a 320 px
  in tutte le lingue, a 375 in portoghese. Con il fondo panna pulito si
  sono visti due menu a tendina col bordo troppo chiaro (la valuta e il
  viaggio): ora hanno `--bordo-campo`. Le voci della barra in basso erano
  scese a 43 px di altezza (44 con l'area invisibile, che la barra che
  scorre però taglia): adesso 44 di loro. La casella del selettore dei
  giorni da 52 a 44 px, e un po' meno margine sopra e sotto la fila e
  intorno a «La giornata»: con la casella alta la mappa della Home finiva
  9 px sotto la barra a 390×844 (`prova-piega`); adesso ci sono 14 px
  d'aria, 8 col nome del viaggio lungo. In Home il giorno scelto torna in
  vista sulle strisce lunghe (il centraggio cercava ancora la classe di
  prima). «Info», nel menu della tappa, restava in italiano in tutte le
  lingue (vedi le lezioni in fondo). Tre campi da scrivere stavano sotto i
  16 px, e iPhone ingrandiva la pagina a ogni tocco: la ricerca di Scopri
  (15,2 px già in `main`), il codice d'invito e la chiave di mCloud (12):
  adesso 17 come gli altri, col bordo dei campi, e `prova-stile` lo
  controlla. La ricerca ha la lente a linea e un esempio più corto
  («Museo, stazione, hotel…»), che ci sta intero anche a 320 px. Le
  tendine piccole (la valuta) restano a 13: il tocco lo prende il foglio di
  scelta dell'app, e iPhone non ingrandisce.
- Trovato per strada, non toccato: nella Time Table, in inglese, sotto una
  tappa per una persona sola c'è «1 people» (`tv(' · {1} pers.')`, che in
  italiano è un'abbreviazione uguale per tutti e due i numeri). Va passato a
  `tp()` con le due forme inglesi separate da «|».

**Da decidere, o da fare dopo**
- Le parole sotto le icone della barra in basso (vedi «Nessuna funzione
  nascosta», qui sopra): resta un'eccezione dichiarata, coi controlli della
  mappa (+/− e posizione) e i segnaposto.
- In alto le righine col nome, il GPS e il Profilo con l'iniziale sono
  un'eccezione anche loro: hanno una scritta, ma non sono `.btn`.
- Nella striscia dello spostamento della Time Table l'icona del mezzo resta
  senza scritta (deciso il 15 ottobre, 44×44 da toccare).
- «Elimina viaggio» nella scheda del viaggio è provvisorio (lo dice il
  commento nel codice): col Premium resterà solo «Concludi».
- Le schermate sono quelle di prima con lo stile nuovo: ridisegnarle una per
  una (cosa si vede all'apertura, cosa va a un tocco) è il lavoro delle
  prossime Layout.
- Da guardare su un iPhone vero: la prima schermata col `<style>` grande
  nel `<body>` (Safari decide da sé quando disegnare) e il foglio Condividi
  dell'.ics dall'app sulla Home.

### Layout 1b, carattere e correzioni: a che punto è

21 ottobre 2026. La Layout 1 aveva lasciato l'app tutta bianca e
inchiostro, ammassata e di un colore solo. La 1b tiene le variabili, i
componenti e la velocità (lo stile in testa resta 3,6 KB), e ridà calore.
Le regole stanno in `CLAUDE.md` («Temi» e «Stile»); `test/prova-carattere.js`
le controlla (7 prove).

**Cosa è cambiato**
- Il tondo del tema (luna/sole) è tornato nella barra in alto, fra il GPS e
  il Profilo (`cambiaTema`); c'è ancora «Tema scuro» nel Profilo, e i due
  vanno d'accordo. Col tondo in più, sotto i 360 px la pillola del viaggio
  e quella del GPS si stringono di qualche pixel: così a 320 px un nome
  corto come «Lisbona» ci sta ancora intero (`prova-a-portata` lo
  pretende), mentre uno più lungo («Giappone», «Parigi 26») si accorcia coi
  puntini, come prima della Layout 1; da 375 ci stanno.
- Il Programma (la Time Table):
  - non si apre mai in fondo. Cambiando pagina si riparte dalla cima (le
    pagine scorrono tutte nello stesso contenitore, e una pagina si apriva
    all'altezza a cui si era lasciata l'altra: dopo una Home lunga, la
    Time Table o le Spese comparivano in fondo);
  - la testata del giorno (la data, in corsivo oro, e i giorni) resta ferma
    in alto mentre la giornata scorre;
  - oggi, se è un giorno del viaggio, si apre sulla tappa in corso o sulla
    prossima, appena sotto la testata; in ogni altro caso in cima;
  - perché in cima la prima tappa si veda, la griglia non disegna più le ore
    vuote prima della prima tappa: parte dall'ora piena prima (`ttInizio`;
    tutti i conti di posizione e di trascinamento passano da `ttDa`).
    «Mostra le ore prima» rimette le 06:00, per spostare una tappa più
    presto. La mappa del giorno è scesa da 180 a 130 px e i quattro tasti a
    44; su un telefono basso, o con l'avviso della pioggia, si scende solo
    quanto basta a vedere la prima tappa intera.
- Il colore: lo stato scelto è d'oro (il giorno è un tondo d'oro come nella
  vecchia Time Table, la pillola accesa d'oro, nel controllo a schede la
  scheda bianca con la scritta oro); la barra in basso resta col tondo
  d'inchiostro. I tasti secondari sono beige caldo col bordo leggero
  (`--tasto-fondo`, `--tasto-bordo`), anche le pillole e i giorni. Le schede
  del totale in Spese e del Budget sono di nuovo d'oro, con tutto
  d'inchiostro dentro e «+ Spesa» d'inchiostro col panna. Le icone sono a
  due toni: ogni icona ha un tratto d'oro (`--ico-d`, l'unica cosa che passa
  dentro un `<use>`), anche quelle della barra in basso; restano di un
  colore solo i segni puri (crocetta, più, meno, frecce, spunta, pausa) e
  quelli d'avviso e d'eliminazione. L'oro come firma: le etichette in
  maiuscolo, le date nella scheda del viaggio e nella testata del giorno in
  corsivo oro, i numeri della scheda del viaggio, i tondi delle persone, le
  notti con l'albergo.
- Il respiro: 24–32 px fra le sezioni di Home, Programma, Spese e Budget,
  4–12 dentro i gruppi. In Home la riga sotto la frase in corsivo è scesa
  da 16 a 8 px (fa parte del titolo): gli 8 px in più fra «Fra poco» e i
  giorni li paga lei, e la mappa resta tutta sopra la barra (`prova-piega`
  a 390×844: 11 px d'aria, 3 col nome del viaggio su due righe).
- L'avviso della pioggia nella Time Table è compatto e chiudibile: la
  crocetta fa quello che faceva «Ignora», e la spiegazione sta dietro
  «Come funziona» (da 250 a 184 px).

**Trovato per strada, sistemato**
- «Oggi» in Italia era ieri: `oggiISO` passava da `toISOString`, cioè l'ora
  di Greenwich, e la mezzanotte di oggi in Italia a Greenwich è ancora ieri.
  La riga rossa di adesso compariva sul giorno prima, e la Time Table fino
  alle 2 di notte apriva il giorno vecchio. Le prove non se ne accorgevano
  perché girano in UTC: `prova-carattere` adesso prova anche col fuso di
  Roma.
- Sulla mappa della giornata, scesa a 130 px, Leaflet porta una scheda
  aperta fino al bordo alto, e lì la pillola «Tutto il viaggio ›» copriva
  mezza crocetta: un tocco sulla × apriva la mappa del viaggio. La pillola
  sta sopra tutto il pannello della mappa, schede comprese (le schede
  vivono dentro la mappa, e lei deve stare sopra le tessere), quindi non
  basta uno z-index: finché una scheda è aperta la pillola si fa da parte
  (`con-scheda`, in `buildDayMap`). L'ha trovato `prova-pdf-calendario`.
- **Ogni pagina entra salendo di 10 px** (`.page{animation:fade}`), e chi
  misura appena aperta una pagina misura a metà salita. `ttApriDoveServe`
  vedeva la prima tappa 10 px più in basso di dove si ferma: su GitHub,
  dove Leaflet arriva e la mappa del giorno c'è, la tappa sembrava a filo
  della barra e la giornata scendeva di 8 px per niente. Qui non si vedeva
  perché `prova-movimento` non serviva Leaflet: al posto della mappa c'era
  la riga «Tutto il viaggio», 86 px più bassa. Adesso il conto toglie lo
  spostamento dell'animazione, si scende solo se la barra taglia davvero la
  prima tappa, e la prova serve Leaflet come le altre. Vale per qualunque
  conto fatto all'apertura di una pagina: si toglie l'entrata, o si aspetta
  che finisca.
- **In portoghese il giorno abbreviato è il nome intero**: Intl, per
  `pt-PT` e `weekday:'short'`, dà «segunda», «sábado», «domingo», che dal
  tondo da 46 px uscivano (prima della 1b la casella si allargava). Ora
  `caselleGiorni` tiene tre lettere (seg, sáb, dom: le abbreviazioni di
  sempre; nelle altre lingue il nome corto ne ha già tre). Si è visto solo
  di giovedì: le prove mettono i viaggi a partire da oggi, e solo certi
  giorni della settimana fanno cadere un sabato o un lunedì nella fila. Una
  prova verde un giorno può essere rossa un altro: quando una misura dipende
  dal nome del giorno, va guardata coi sette.
- **La testata ferma copre le tappe che le scorrono sotto**, e le prove che
  trascinano una tappa la devono portare al centro (`prova-undo`,
  `prova-tempi`): `scrollIntoViewIfNeeded` non basta, perché per il browser
  una tappa sotto la testata è già a vista, e il dito prende la testata.
  `prova-tempi` cadeva solo a mezzogiorno, quando il viaggio di prova è di
  oggi e la Time Table si apre sulla tappa delle 12, con quella delle 10
  sotto la testata.
- **Le prove su GitHub avevano un tetto di 55 minuti** e la batteria ormai
  ne chiede circa 60 (la Layout 1 era già a 52, la 1b ha aggiunto
  `prova-carattere`): le esecuzioni venivano fermate a cinque prove dalla
  fine, tutte verdi fin lì, e risultavano «cancellate», né verdi né rosse.
  Il tetto ora è 80 (`.github/workflows/prove.yml`). Se la batteria continua
  a crescere, la strada è dividerla in due macchine, non alzare il tetto
  all'infinito.

**Da decidere, o da guardare**
- Sul cielo scuro della Home (di notte, o nel tema scuro) i tasti restano di
  vetro con la scritta bianca, come prima della Layout 1: fanno parte del
  cielo. Se li si vuole beige anche lì, è una riga.
- Sull'iPhone vero, nell'app sulla Home, la barra in alto e quella in basso
  sono più alte (le zone sicure): la prima tappa in cima ci starà solo se il
  telefono è alto; se no si scende quel tanto, con la testata ferma in alto.

### Layout 2, navigazione, menu dei viaggi e cielo: a che punto è

22–24 ottobre 2026. Le regole stanno in `CLAUDE.md` («Temi», «Nessuna funzione
nascosta», «Stile»); `test/prova-navigazione.js` le controlla (9 prove).
Nessuna funzione tolta; Premium e pubblicità come prima (una pubblicità per
schermata: in Prenotazioni c'è quella della scheda che si vede).

**Cosa è cambiato**
- **Il cielo in cima a tutte le schermate**, come prima della Layout 1, ma
  adesso è quello della Home: le classi della scena (`cielo c-sereno notte`…)
  passano dal riquadro della Home al contenitore delle pagine
  (`cieloSullePagine`), e la sfumatura (`.page:not(#plan)`, 440 px, panna
  all'82%) segue il tempo, l'ora e il tema. Una volta al minuto
  `cieloSeguiOra` guarda se la scena è cambiata (il tramonto) e ridisegna.
  Il cielo grande con la città resta solo in Home. Le scritte che ci stanno
  sopra senza un fondo loro le colora `tingiPagina`, come `tingiCielo` in
  Home; dove il cielo passa dallo scuro al chiaro proprio dietro una scritta
  (la pioggia e la sera, nel tema chiaro) né il nero né il bianco reggono su
  tutta la sua altezza, e lì la scritta prende un fondo suo, del colore del
  cielo dove sta, sfumato ai bordi. La testata del Programma è trasparente
  finché sta al suo posto e torna panna quando resta ferma in alto.
- **Il menu dei viaggi** (le righine, o «Giappone 26 ▾»): sotto l'elenco dei
  viaggi, col nome del viaggio aperto come titolo, «A raccolta» (nei viaggi
  con almeno un'altra persona), «Bagagli», «Compagni», «Condividi» e
  «Viaggio», beige, con l'icona a due toni sopra la parola. Senza un viaggio
  aperto il gruppo non c'è. In Home «Cosa cerchi qui intorno?» resta da
  solo, largo quanto la riga; la scheda «Prepara la valigia» è quella di
  prima.
- **La barra in basso**: cinque voci con la parola sotto l'icona, Oggi ·
  Programma · Scopri · Spese · Prenotazioni, 12 px; la scelta col tondo
  d'inchiostro dietro l'icona, `aria-current`, la zona `nav` col suo nome.
  Quando le parole non ci stanno nella pillola, la barra prende tutta la
  larghezza (`navAdatta`, misura coi caratteri veri).
- **«Time Table» si chiama «Programma»** ovunque: titolo, barra, testi (21
  frasi, cinque lingue), `MAPPA_APP`. In inglese «Schedule», in spagnolo
  «Programa», in francese «Programme» (dalla Layout 3 «Agenda»), in
  portoghese «Roteiro» (era già la sua traduzione).
- **Prenotazioni**: una schermata col controllo a schede «Biglietti | Hotel»;
  le schede sono le schermate di prima, tali e quali (gli id `tickets` e
  `hotels` restano). Si apre su Biglietti se c'è un biglietto oggi o nelle
  prossime 24 ore (il giorno e l'ora della tappa a cui è attaccato), se no
  sull'ultima scheda scelta (`geppgo2_pren_scheda`), la prima volta su
  Biglietti. `go('hotels')` e `go('tickets')` portano alla scheda giusta.
- **Identifica in Scopri**: una riga in cima a Scopri, «Identifica — Fotografa
  un monumento: ti dico cos'è», che apre la sua schermata (con «Scopri» per
  tornare; la barra accende Scopri). Una quarta scheda accanto a Cerca,
  Assistente e Importa a 320 px non ci sta intera in italiano, spagnolo,
  francese e portoghese: il controllo a schede ha 278 px, e con le quattro
  parole ne servono 292 in italiano, 301 in spagnolo, 321 in francese, 318
  in portoghese (272 in inglese). `prova-navigazione` lo misura a ogni giro,
  sull'insieme: una scheda non si stringe sotto la sua parola, quindi presa
  da sola sembra sempre a filo.
- **I vecchi indirizzi interni**: `#hotel`, `#biglietti`, `#identifica`,
  `#programma`, `#spese`, `#budget`… (e i nomi inglesi) portano al posto
  nuovo, all'avvio e con l'app aperta (`vaiAlPosto`), e l'indirizzo torna
  pulito. Le notifiche portano dove portavano: la tappa nel Programma, il
  tetto in Spese › Budget.
- **I plurali**: «1 people» nel Programma in inglese («1 person»), e altre
  dieci frasi che con «1» davano il plurale («IN 1 DAYS», «Import 1 rows»,
  «…e altre 1 righe», «1 days» nel Profilo…) passano da `tp()`.

**Trovato per strada, sistemato**
- Mentre la pagina entra salendo di 10 px, la testata del Programma sembrava
  non ancora ferma anche quando lo era: restava trasparente sopra la
  giornata già scorsa (la foto della prova di contrasto l'ha vista). Il
  conto toglie lo spostamento dell'entrata, e a entrata finita le scritte
  si ricolorano.
- Il tasto «Salva in Hotel e time-table» della mail dell'albergo non si
  traduceva mai: nel dizionario la chiave aveva un «✓» davanti che il tasto
  non ha.
- Rinominando le frasi della Time Table, «Apri la time-table» (il tasto
  della Home quando la giornata è vuota) era cambiata nel dizionario ma non
  nella chiamata, e restava italiana in tutte le lingue: l'ha vista
  `prova-traduzioni`. Adesso anche `prova-navigazione` (prova 5) guarda le
  frasi nel codice, non solo quelle a schermo.
- Le icone della barra erano scese a 24 px per far posto alla parola:
  `prova-tocchi` ricorda che erano state portate a 27 apposta, perché
  camminando si riconoscessero al primo sguardo. Sono tornate a 26, dentro
  lo stesso tondo da 32, e la voce resta alta 52.
- **L'avvio col campo debole era al limite.** La prova 10 di `prova-avvio`
  vuole l'app usabile in meno del 75% dei 21,1 s di prima della miglioria 5,
  cioè sotto 15,85 s, a 400 kbps: su `main` passava per 10 ms (15 840). A
  quella velocità ogni KB compresso dell'HTML costa 20 ms, e i 5 KB della
  Layout 2 l'hanno fatta cadere (15 925). La schermata d'apertura restava
  sempre altri 320 ms dopo la fine dell'avvio: adesso quell'attimo si conta
  da quando la schermata si vede (`hideBootSplash`), quindi ad avvio veloce
  resta 320 ms come prima e col campo debole sparisce appena l'app è pronta
  (15 622 ms, 230 di margine).

**Deciso nella Layout 3**: il francese della barra (Accueil e Agenda) e le
voci della scheda del viaggio a 3 tocchi (la regola dei 2 e 3 tocchi, vedi
«Nessuna funzione nascosta»).

**Il tetto dell'avvio col campo debole**, che restava a 230 ms: deciso e
fatto nella Layout 3. La copia che va online è senza commenti (vedi sotto),
e col campo debole l'app si usa più di tre secondi prima.

### Layout 3, schermi grandi: a che punto è

26 ottobre 2026. L'interno e l'esterno dell'iPhone Duo, l'iPad, il computer:
la stessa interfaccia sarà quella dell'app nativa (Capacitor), quindi tutto
vale anche dentro la WebView. Le regole stanno in `CLAUDE.md` («Schermi
grandi»), `test/prova-schermi-grandi.js` le controlla (10 prove). Nessuna
funzione tolta; Premium e pubblicità come prima; su un iPhone normale
(390 × 844) le schermate sono quelle di prima, pixel per pixel (prova 9).

**Passo 0, i dubbi della Layout 2**
- Francese: la barra dice **Accueil · Agenda**, e la schermata si chiama
  «Agenda» ovunque (titolo, 23 frasi, i nomi che l'assistente riceve). A
  320 px le parole stanno intere, e la barra non scorre più in nessuna
  lingua (`prova-navigazione` ora lo pretende). Le traduzioni confermate:
  Programma = Schedule / Programa / Agenda / Roteiro, Prenotazioni =
  Bookings / Reservas / Réservations / Reservas.
- La regola dei tocchi: 2 per le funzioni d'uso frequente, 3 per
  impostazioni e azioni rare (in `CLAUDE.md`); la scheda del viaggio a 3
  tocchi va bene così.
- **La copia che va online è senza commenti.** `test/fai-il-sito.js`
  (`npm run sito`) scrive `_site/`: gli stessi file del sito senza i
  commenti di JavaScript (letti da acorn), CSS e HTML, tranne quelli di
  licenza (`/*! … */`). Si ferma se un solo token della copia è diverso
  dall'originale, a capo compresi (contano per il punto e virgola
  automatico), o se resta un commento. Prove, documenti, SQL, funzioni e
  ponte non vanno online: con la pubblicazione dal ramo andava online tutto
  il repo, `DA-FARE.md` compreso.
  Misure con la rete lenta di `prova-avvio` (400 kbps, 400 ms), il meglio di
  tre giri:

  |                                  | compresso (gzip -9) | app usabile dopo |
  |----------------------------------|---------------------|------------------|
  | `main` prima, coi commenti       | 731,6 KB            | 15 651 ms        |
  | `main` prima, senza commenti     | 553,5 KB            | 12 003 ms        |
  | Layout 3, coi commenti           | 737,5 KB            | 15 726 ms        |
  | Layout 3, senza commenti (online) | 556,2 KB            | 12 033 ms        |

  Senza commenti −181 KB (−25%) e −3,7 s. Il tetto della prova 10 di
  `prova-avvio` (15 850 ms) sul file di lavoro ha ancora 124 ms di margine,
  cioè sei KB compressi; sulla copia che va online ne ha 3,8 secondi.
  Quando il file di lavoro lo supererà, la prova 10 andrà fatta solo sulla
  copia (gira già sulla copia nel secondo lavoro di `prove.yml`): è quella
  che scarica il telefono.
  ~~⚠️ **Da fare a mano, una volta:** in GitHub, Settings › Pages, alla voce
  Source scegliere «GitHub Actions» al posto di «Deploy from a branch».~~
  ✅ **fatto**: il 12 novembre online c'è la copia senza commenti
  (`Index 2.1.html` pesa 2 022 KB contro i 2 466 del file di lavoro, e di
  commenti HTML ne ha 3 su 63). Se un giorno la fonte tornasse sul ramo,
  Pages pubblicherebbe di nuovo il file coi commenti: `pubblica.yml` fa la
  copia e la controlla, ma non la pubblica, e lo dice con un avviso giallo
  nel riepilogo dell'esecuzione.

**Passo 1, bordi e misure**
- I margini sicuri sinistro e destro sono separati ovunque (barra in alto,
  pagine, barra in basso e di lato, fogli, cassetto, presentazione,
  accesso, messaggi, «+», «Annulla»): sul Duo la fotocamera sta da una parte
  sola. La prova 3 li finge davvero (48 px da un lato) e guarda che niente
  ci finisca sotto e che l'altro lato non prenda gli stessi 48 px.
- **Schermi bassi** (sotto i 700 px di altezza): il cielo della Home si
  abbassa di 48 px. La scena (sole, luna, nuvole, nebbia e la sua maschera)
  è in pixel per `--s`, e lì va a tre quarti, con le scritte che cominciano
  a 48 px invece di 64: il tempo resta sopra di loro, e i conti dei
  contrasti (`tingiCielo`) tengono conto della scala. Vale anche per
  l'iPhone SE (667 px di altezza).

**Passo 2, struttura adattiva** (soglie scelte dallo spazio, mai dal
dispositivo: media query e una container query)
- **640 px**: sotto è un telefono (anche Split View a 385 e l'esterno del Duo
  a 466). Da lì le pagine si allargano quanto lo schermo, così il cielo va da
  bordo a bordo, ma il contenuto sta in una colonna da leggere di 720 px al
  centro (`--testo-max`, il margine lo misura `misuraBordi`). 640 perché è
  la prima larghezza dove una colonna da telefono (fino a 430) più l'aria
  intorno lascia spazio vuoto, e perché l'interno del Duo in verticale (670)
  deve già avere le due colonne del Programma.
- **900 px, o in orizzontale su uno schermo grande (720 × 500 almeno)**: la
  barra in basso diventa una barra laterale di 96 px (più il margine sicuro
  di sinistra), con icona e parola sotto, la scelta col tondo d'inchiostro.
  L'iPad in verticale (768–834) tiene la barra in basso, l'interno del Duo
  in orizzontale (950 × 585) e ogni iPad in orizzontale l'hanno di lato. Un
  telefono in orizzontale (844 × 390) la tiene in basso: alto 390 px non è
  uno schermo grande, e la barra di lato gli toglierebbe un ottavo della
  larghezza per niente.
- **I fogli** da 640 px sono schede al centro, larghe al massimo 560 px (la
  mappa del viaggio 640), con l'azione principale in fondo; anche il meteo e
  la scheda del viaggio, che prima scendevano dall'alto. Prima, in
  orizzontale, arrivavano a 920 px.
- Le altre schermate (Home, Scopri, Spese, Prenotazioni, Profilo) per ora
  hanno la colonna da leggere: le due colonne le prenderanno quando le si
  ridisegnerà una per una, come ha fatto il Programma.

**Passo 3, il Programma largo** (la prima schermata pilota)
- Quando la pagina ha almeno **600 px di spazio** (container query su
  `.tt-sheet`; 600 perché la giornata non scende sotto i 320 px, la larghezza
  del telefono più stretto, e la mappa sotto i 260): le tappe della giornata
  a sinistra, la mappa grande a destra, ferma mentre la giornata scorre
  (`position: sticky` sotto la testata dei giorni, che sta sopra tutte e
  due); le misure le prende `ttMisure`.
- Toccando una tappa si accende, d'oro, e si accende il suo segnaposto
  (scuro con l'anello d'oro, la mappa ci va, la scheda del segnaposto si
  apre con «Apri»); un altro tocco, o «Apri», apre il menu della tappa come
  sul telefono. Toccando un segnaposto si accende la sua tappa e la giornata
  scorre fin lì. Con la tastiera o VoiceOver il tocco apre subito il menu:
  a chi la mappa non la vede, accenderla non dice niente. Sotto la giornata
  l'aiuto lo dice, nelle cinque lingue.
- «Aggiungi» e «Annulla» stanno sotto la colonna delle tappe: sopra la
  mappa coprivano i suoi tasti.
- **Tolti i giorni affiancati in orizzontale** (fino a tre colonne di giorni
  da 700 px in orizzontale). Con le due colonne nuove non sarebbero mai più
  comparsi: ogni schermo largo abbastanza per tre giorni ha la mappa. Gli
  altri giorni stanno a un tocco nella testata. Se mancano, si possono
  rimettere come una scelta (Giorni affiancati | Mappa).

**Trovato per strada, sistemato**
- `prova-tocchi` pretendeva che su almeno uno schermo la barra scorresse
  (era il francese a 320 px). Adesso non scorre più da nessuna parte: la
  prova la mette alla prova con le parole lunghe di prima, messe al posto di
  quelle vere, così la rete per una parola nuova troppo lunga resta provata.
- `prova-pubblicita` cercava un commento nella pagina che gira: sulla copia
  senza commenti non c'è. Lo cerca nel file di lavoro.
- Chi misurava lo spazio sopra la barra in basso (la chat dell'assistente,
  il Programma che si apre sulla tappa di adesso) prendeva il bordo alto
  della barra: con la barra di lato è in cima allo schermo, e lo spazio
  sarebbe stato zero. Adesso passano da `sopraLaBarra()`.
- Le prove cadevano a mezzanotte. `schermate.js` prendeva le date del
  viaggio di prova all'avvio e l'orologio della pagina a ogni apertura: la
  prova delle traduzioni, partita alle 23:59 su GitHub, ha aperto le pagine
  al secondo giorno del viaggio (l'anello di «Fra poco» diceva ✓, la Home
  mostrava il meteo di un altro giorno). `prova-a-portata` aveva lo stesso
  difetto al contrario. Adesso il giorno si prende una volta sola
  (`OGGI`), e «mm» conta come unità di misura e non come italiano. Per
  riprovarlo: un `node -r` che sposta l'orologio di Node alle 23:59:50.

### Anteprime di stile: a che punto è

12 novembre 2026. Giacomo: l'app «sembra ancora generata da un'AI», e la
vuole accattivante come le migliori app di viaggio (mappa protagonista, foto
vere, dettagli scritti a mano, profondità) senza perdere la sua faccia:
panna, inchiostro, l'oro del logo, il cielo, Fraunces, il sottotitolo in
corsivo oro. Prima di toccare l'app, tre pagine di prova per scegliere.
**L'app non è cambiata**: stessa versione, stesso `CACHE_NAME`.

**Cosa c'è**
- `anteprime/oggi-a.html`, «mappa protagonista, giorno»: il cielo sfuma
  nella mappa della giornata, il satellite riportato in due toni caldi
  (bruno e panna). Il percorso tratteggiato in oro coi cartellini del mezzo
  (trattini la metro, puntini a piedi), le tappe come segnaposto tondi con
  la foto e il numero, sotto la fila di schede-foto inclinate e
  sovrapposte, la prossima tappa come un biglietto con lo strappo, tre
  adesivi a mano («ultimo giorno!», «da non perdere», «prenotato»), la
  barra di vetro a cinque voci. «Tutto il viaggio» porta al globo, col giro
  del Giappone.
- `anteprime/oggi-b.html`, «satellite di notte»: la stessa pagina col
  satellite scuro a tutto schermo, il cielo di notte, i comandi di vetro e
  l'oro come unico colore acceso. È nata da A (stesso codice, un blocco di
  stile in coda, «B · SATELLITE DI NOTTE», e pochi valori diversi: i toni,
  l'inclinazione), ma sono due file a sé: una modifica ad A va riportata
  in B a mano.
- `anteprime/luogo.html`, la scheda di un posto (per Scopri e Identifica):
  la foto grande col bordo di carta strappata, il nome enorme, la frase a
  mano, «+ Aggiungi al programma», la riga dell'assistente in corsivo oro,
  tre stampe col nastro e l'etichetta a mano, la cartina con la distanza
  dall'alloggio.
- Dati finti e fissi: Osaka, giorno 15 di 15, Kuromon Ichiba Market alle
  09:30, Castello di Osaka alle 11:30, Shinsekai alle 15:00, Dōtonbori alle
  19:00, la notte al «Ryokan Tsubaki» (inventato), sei compagni, «notte
  velata». Le pagine non leggono e non scrivono niente dell'app. Le voci
  che nell'anteprima non portano da nessuna parte (Programma, Spese,
  Prenotazioni, il meteo, il menu dei viaggi, il profilo) lo dicono con un
  messaggio; «Aggiungi al programma» fa vedere com'è dopo il tocco.
- Sono solo in italiano, pensate a 390 × 844 (da 320 px in su; sugli
  schermi larghi una colonna da 480 px al centro), coi loro colori e le
  loro misure: per entrare nell'app vanno rifatte coi token e le regole
  dell'app (cinque lingue, accessibilità, schermi grandi, `MAPPA_APP`).
- Online: `https://87jg2gk7tn-bit.github.io/GeppGo/anteprime/oggi-a.html`,
  `…/oggi-b.html`, `…/luogo.html`, con `noindex`. Ci arrivano perché
  `anteprime` sta fra le `CARTELLE` di `test/fai-il-sito.js`, copiata così
  com'è con le sue sottocartelle: prima la copia era a un livello solo, e
  le foto restavano a casa (la prova 2 di `prova-schermi-grandi` adesso
  controlla che le cartelle arrivino intere).
- Si guardano con `node test/anteprime-dal-vivo.js` (vedi `test/README.md`,
  «Le anteprime di stile»): non è una prova, esce in rete apposta.

**Da dove viene quello che si vede**
- Mappa: immagini satellitari **Esri World Imagery**, dall'indirizzo
  pubblico senza chiave
  (`server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}`),
  con «Powered by Esri» sulla mappa e nei crediti «Fonte: Esri, Vantor,
  Earthstar Geographics e la comunità degli utenti GIS» (è il testo che dà
  il servizio). Le disegna **MapLibre GL JS 5.24.0** (BSD a 3 clausole), da
  unpkg.
- Foto, da Wikimedia Commons, ritagliate e ridotte; autore e licenza stanno
  in fondo a ogni pagina, col collegamento al file:
  «黒門市場 2024(2).jpg» e «黒門市場 2024(1).jpg» di ほっきー (CC0 1.0);
  «Tenshu of Osaka Castle 6.jpg» di そらみみ (CC BY-SA 4.0); «Shinsekai
  street and Tsutenkaku 2022-04-23.jpg» di Dick Thomas Johnson (CC BY 2.0);
  «Dotonbori, Osaka, at night, November 2016.jpg» di Martin Falbisoner
  (CC BY-SA 4.0); «Seafood in Kuromon Market, Osaka on June 7th, 2017.jpg»
  di Choi2451 (CC BY-SA 3.0); «Kuromon Market - panoramio (5).jpg» di DVMG
  (CC BY 3.0).
- Caratteri, da Google Fonts (SIL Open Font 1.1): Fraunces (con gli assi
  SOFT e WONK), Plus Jakarta Sans e **Caveat Brush** per le scritte a mano,
  solo etichette brevi e inclinate.
- Icone: disegnate apposta, inchiostro con una macchia d'oro fuori
  registro. Nessuna libreria.

**I pezzi di mappa** (misurati il 12 novembre con
`node test/anteprime-dal-vivo.js pezzi`: ogni misura parte da un browser
nuovo, con la memoria vuota)

| schermo                         | oggi-a | oggi-b | luogo |
|---------------------------------|--------|--------|-------|
| 360 × 740, Android piccolo      | 15     | 22     | 4     |
| 390 × 844, iPhone 14, 15 e 16   | 17     | 17     | 4     |
| 393 × 852, iPhone 15 e 16 Pro   | 17     | 18     | 4     |
| 430 × 932, iPhone Pro Max       | 15     | 13     | 6     |
| 390 × 664, Safari con le barre  | 17     | 22     | 4     |
| **in media**                    | **16** | **18** | **4** |

- Un'apertura di «Oggi» costa in media **17 pezzi** (300–550 KB), la
  scheda di un posto 4 (110–150 KB). I gesti, a 390 × 844: toccare le
  schede 0; «Tutto il viaggio» 12 in A e 17 in B; tornare a oggi 0;
  trascinare la mappa 2–4; avvicinare di un livello 15.
- La soglia gratuita di Esri (ArcGIS Location Platform, guardata a novembre
  2026: **2 milioni di pezzi al mese**, poi 0,15 $ ogni mille) copre quindi
  circa **116 000 aperture a freddo** al mese. Chi riapre nello stesso
  giorno non chiede niente: l'indirizzo pubblico dà i pezzi buoni per 24
  ore, e il browser li tiene. Una giornata d'uso generosa (l'apertura, il
  giro del viaggio, qualche trascinamento, una volta più vicino) sta sui
  60 pezzi: circa 33 000 giornate di viaggio al mese, cioè sulle 4 700
  persone in viaggio per una settimana.
- ⚠️ Le anteprime usano l'indirizzo pubblico, senza chiave. Nell'app
  servirà l'account con la sua chiave e il suo indirizzo: è lì che i pezzi
  si contano, e la durata in memoria può essere diversa. I numeri qui sopra
  servono a decidere, non sono un preventivo: prezzi e condizioni vanno
  riletti quando si sceglie il fornitore (anche se i pezzi si possono
  tenere da parte per l'offline).
- Esri ha anche un conto **a sessioni** al posto di quello a pezzi: 1 000
  sessioni gratis al mese, poi 4 $ ogni mille. Sotto la soglia gratuita
  conviene di gran lunga il conto a pezzi; sopra, una sessione costa come
  27 pezzi, quindi conviene a chi in una sessione ne chiede di più (la
  giornata generosa, sui 60). Cosa sia di preciso una sessione va letto
  nelle condizioni.
- `tileSize: 362` è la scelta che tiene basso il conto: i pezzi di Esri
  sono da 256 px, e dichiarandoli da 362 (256 per radice di due) MapLibre
  sceglie sempre il livello meno fitto dei due possibili. Con 256, su un
  telefono largo B saltava al livello dopo e chiedeva 34 pezzi invece di
  17. Il prezzo è un'immagine appena più morbida: nitidezza e numero di
  pezzi si pagano l'una con l'altro.
- «Tutto il viaggio» è una dissolvenza con un salto (`jumpTo`), non un
  volo: `flyTo` scaricava anche i livelli di mezzo.

**Cose imparate, da non riscoprire**
- **MapLibre 5, non 6**: la 6 è solo a moduli, e con un `<script>` normale
  non si carica. Quando la mappa entrerà nell'app va messa in `LIBRERIE`
  con la versione esatta e nella lista di `sw.js`, come le altre.
- **I toni si fanno nella mappa**, con le proprietà del livello
  (saturazione, contrasto, luminosità, opacità sopra un fondo colorato):
  A è una stampa in due toni (grigio al 77% su un fondo arancio), B è la
  notte (fondo blu, mezza saturazione). Da lontano resta un filo di colore,
  perché il mare si stacchi dalla terra.
- **Il percorso è un SVG sopra la mappa** e sotto i segnaposto, ridisegnato
  a ogni movimento con `map.project`: curve, trattini tondi e cartellini a
  metà tratto MapLibre da sola non li fa così. I segnaposto che si coprono
  si scostano (`sgombra`), e l'inquadratura si calcola (`inquadra`,
  `migliore`: prova le direzioni di 15° in 15° e tiene quella che permette
  di stare più vicini), perché i punti stiano nella striscia libera fra il
  titolo e le schede a ogni larghezza.
- MapLibre scrive `opacity` sui segnaposto (per il globo): per nasconderli
  si usa `visibility`. Un `clip-path` su un gruppo SVG nascondeva tutto il
  percorso: l'animazione sta sull'`<svg>`.
- **Il colore dentro un'icona usata con `<use>`** passa solo da una
  variabile: `style="fill:var(--ico-oro,#C9962C)"` nel simbolo. Una classe
  non ci arriva.
- **I contrasti sopra foto, cielo e mappa si misurano sui pixel**: due foto
  dello schermo, con le lettere e senza, e il rapporto fra il colore della
  scritta e il punto peggiore del fondo vero. Il foglio di stile lì non sa
  che colore c'è dietro. Lo fa `anteprime-dal-vivo.js`; il più basso è
  5,45.
- **Un collegamento vuoto (`href="#"`) riporta la pagina in cima.** I
  tasti finti delle anteprime lo facevano tutti: sul telefono sembra un
  guasto. Adesso si fermano e dicono che è un'anteprima.
- **La service worker dell'app vede anche le anteprime**, perché stanno
  nella sua cartella. L'HTML lo prende dalla rete, ma se in 3 secondi non
  arriva ripiega sulla copia che ha: alla prima apertura, col campo molto
  debole, può comparire l'app al posto dell'anteprima (si ricarica e
  passa). Le foto invece le dà dalla copia che ha, e intanto le riprende
  dalla rete: una foto cambiata si vede dalla seconda apertura. Per vederla
  subito le si cambia nome.
- Le foto sono `.jpg` perché `.gitignore` scarta i `.png`.
- **Wikimedia Commons** da qui: l'API risponde 429 (regole per i robot),
  le pagine normali e `upload.wikimedia.org` no. Una richiesta alla volta,
  con un User-Agent che dice chi si è, e solo le misure standard delle
  miniature.
- In questo ambiente `cdn.sheetjs.com` è chiuso dal proxy: `npm install`
  intero non riesce, e le prove che vogliono SheetJS girano solo su
  GitHub. Per le anteprime sono stati aperti, col permesso di Giacomo,
  Wikimedia, Esri, unpkg e `github.io`.

**Trovato per strada, sistemato**
- **Le prove cadevano a novembre.** `prova-traduzioni` è diventata rossa su
  GitHub il 12 novembre senza che l'app fosse cambiata: «Tokyo · 12 nov –
  15 nov» in spagnolo e «12 novembre – 15 novembre 2026 · Tokyo» in
  francese passavano per italiano rimasto, perché a novembre il mese si
  scrive uguale (in spagnolo anche feb, mar, ago e dic). Una data da sola
  la prova la lasciava passare, col nome di un posto accanto no: adesso i
  nomi si tolgono prima. La prova era nata a settembre e il giro vede solo
  il mese in cui gira, quindi ora due controlli provano i dodici mesi senza
  guardare il calendario. È la seconda volta che le prove cadono per la
  data (la prima a mezzanotte, con la Layout 3): per riprovare un giorno
  qualunque c'è `test/sposta-orologio.js`
  (`SPOSTA_A=2027-02-10T10:00:00 node -r ./test/sposta-orologio.js
  test/prova-traduzioni.js 2`).

**Cosa resta da decidere** (Giacomo)
- ~~Quale strada: A, B, o A di giorno e B col tema scuro. E se la scheda del
  posto va bene così per Scopri e Identifica.~~ ✅ **deciso il 16 novembre**:
  A col tema chiaro, B col tema scuro, e la scheda del posto va bene così.
- ~~Il fornitore della mappa, guardando costi e condizioni coi numeri qui
  sopra.~~ ✅ **deciso il 17 novembre**: Esri, con l'account gratuito di
  ArcGIS Location Platform di Giacomo (vedi «Mappe nuove» qui sotto).
- ~~Quando la mappa entra nell'app è un servizio nuovo: va dichiarato.~~ ✅
  **fatto il 18 novembre**: Esri sta in `privacy.html`, nelle quattro
  traduzioni e in `PRIVACY-STORE.md`.

### Mappe nuove (MapLibre ed Esri): a che punto è

18 novembre 2026. Tutte le mappe sono passate da Leaflet con le mattonelle di
OpenStreetMap a **MapLibre GL JS 5.24.0** col satellite di **Esri** (chiave in
`ESRI_CHIAVE`, vedi CLAUDE.md «Le mappe»).

- **Le mappe**: Oggi (segnaposto col numero e la foto del posto dove c'è,
  percorso d'oro tratteggiato, la scheda, la fila delle tappe che segue),
  Programma stretto e largo (la tappa e il suo segnaposto accesi insieme),
  Tutto il viaggio (il globo col suo cielo, un colore per giorno, i gruppi
  delle tappe vicine; sulla mappa solo i segnaposto a vista, tutti
  nell'Elenco), la scheda del viaggio (i posti col cerchio
  dell'avviso, gli alberghi con «Portami qui», + e −), la scheda di un posto,
  le mappine di Scopri (immagini ferme, non mappe WebGL). Il ricordo del
  viaggio è un disegno su tela, senza mappa: non è cambiato.
- **Lo stile** era quello delle anteprime: nel tema chiaro la foto grigia al
  77% sopra un arancio (la stampa calda), nel tema scuro più bassa sopra il
  blu notte. Visto sul telefono (Parigi, 29 novembre 2026) sembrava una
  vecchia cartina color seppia: ora la foto ha i colori veri, com'è nel
  tema chiaro e solo un po' più scura nello scuro (`raster-brightness-max`
  0,8: i tre colori della stessa misura; un'opacità sopra il blu notte, o la
  saturazione, la virerebbero), e il velo ai bordi di Oggi è grigio, non
  bruno. Le mappine ferme di Scopri fanno lo stesso col foglio di stile
  (`brightness(.8)`). `prova-mappe` 2 legge i colori sulla tela. Strade e
  nomi di Esri solo da `ZOOM_CITTA` (13) in su, coi colori dell'app; più
  indietro la foto si legge da sola.
- **Lo stile di Esri si chiede senza la chiave nelle risposte**
  (`echoToken=false`), come fa il plugin di Esri per MapLibre, e la chiave la
  aggiunge l'app a pezzi, caratteri e simboli (`conChiave`). La forma delle
  risposte di Esri qui non si poteva vedere (la chiave vale solo dal sito):
  viene dalle prove del plugin ufficiale (`@esri/maplibre-arcgis` su npm), ed
  è quella che imita `test/esri-finto.js`. **Guardata dal vivo il 20
  novembre** (`node test/mappe-dal-vivo.js`, sul sito pubblicato): stile e
  pezzi arrivano tutti (stato 200), la forma è quella del finto (foto da
  `ibasemaps-api.arcgis.com/…/World_Imagery`, strade e nomi da
  `basemaps-api.arcgis.com/…/World_Basemap_v2`, simboli da `cdn.arcgis.com`),
  e la citazione porta le fonti vere.
- **Quanto si possono tenere, secondo le intestazioni di Esri** (20 novembre):
  la foto dal satellite 1 giorno (`max-age=86400`), strade e nomi 12 ore
  (43200), lo stile 10 minuti (600), simboli e caratteri 5 minuti (300). La
  service worker tiene ognuno per il suo tempo, non di più. **Il limite che
  conta è lo stile**: con l'app aperta resta in memoria e la mappa va
  anche senza rete per tutto il giorno dei pezzi guardati; ma se l'app
  riparte senza rete più di 10 minuti dopo, lo stile non c'è. **Deciso e
  fatto il 23 novembre** (ridisegno di Oggi, «passo 0»): in quel caso la
  mappa si disegna con uno stile fatto dall'app (`stileRiserva`), che usa
  solo la foto dal satellite (`ESRI_FOTO_PEZZI`, l'indirizzo dei pezzi è
  quello noto) e solo i pezzi già guardati e ancora validi: l'indirizzo porta
  `geppgo=memoria`, e la service worker per quelli risponde solo dalla
  memoria (mai dalla rete) e solo entro il loro Cache-Control; fuori, 404, e
  quel pezzo resta color carta. La citazione resta quella di Esri, con le
  fonti della foto (`ESRI_FONTI_FOTO`), e l'avviso dice «Sei senza rete: vedi
  solo le foto dal satellite già guardate.». Le condizioni lette (E204 rev.
  21/11/2025 ed E300): **3.1 d.6.A** permette la cache «as permitted by the
  caching headers (HTTP/1.1) returned by the Services, to the extent
  necessary for enabling or optimizing the use of the Customer
  Application» — è esattamente quello che si usa; **3.1 d.3** solo per
  vedere la mappa nell'app (è così); **3.1 d.4** la citazione non si toglie
  (resta); **E300 nota 109** dice «Basemap Styles are for use only with
  ArcGIS Location Platform Basemap Services», cioè il contrario (gli stili
  di Esri con dati d'altri): qui è uno stile dell'app coi pezzi di Esri, e
  non lo vieta; l'unico punto da interpretare è **3.1 b.4** («may not
  unbundle or independently use individual or component parts»), letto come
  smontare la piattaforma per usarne i pezzi fuori: la foto resta servita e
  pagata da Esri, guardata nell'app, con la sua citazione. Le prove:
  `test/prova-mappa.js` (la rete staccata e lo stile scaduto). Per
  l'offline vero resta la strada dell'app nativa (vedi in cima).
- **Senza rete, cosa permette Esri** (ArcGIS Location Platform Agreement,
  E204, rev. 21/11/2025): 3.1 d.6 vieta di scaricare o estrarre dati in
  blocco, e permette la cache solo «come permesso dalle intestazioni di
  cache (HTTP/1.1) restituite dai servizi, quanto serve all'applicazione»;
  7.3 b chiede di cancellare la cache quando l'accordo finisce. Quindi
  (`pezzoDiMappa` in `sw.js`): si tiene solo quello che si è guardato, per il
  tempo di Cache-Control/Expires (stale-if-error solo se Esri lo scrive),
  no-store e no-cache non si tengono, al massimo 1.500 pezzi, e tutto via se
  Esri risponde 401, 403, 498 o 499. Il Profilo dice quanti, quanto pesano e
  per quanto restano. I pezzi presi dalla cache del telefono non si pagano.
- **Pezzi per apertura** (390×844, con Esri finto): Oggi **4** pezzi della
  foto (più qualche pezzo di strade e nomi e lo stile, una volta sola),
  il Programma **3**; dal vivo, con Esri vero, Oggi **6** e il Programma
  **3**. Prima del ritocco Oggi ne chiedeva **20–24**: la mappa
  nasceva inquadrando la giornata e poi volava sulla tappa in mano, e il volo
  chiede tutti i pezzi che attraversa. Ora nasce già lì, a `ZOOM_TAPPA`
  (14,5), e la prima scelta salta senza volare.
- **Il ripiego** su OpenStreetMap (`MAPPA_RIPIEGO_OSM`) va tolto prima del
  lancio: vedi in cima, «DA FARE SUBITO».
- I pezzi per apertura qui sopra sono di prima del ridisegno di Oggi: con
  la mappa a tutta larghezza e inclinata delle anteprime Oggi ne chiede
  quanti le anteprime (vedi la sezione qui sotto).

### Oggi ridisegnata e scheda del posto: a che punto è

23 novembre 2026. Oggi è come le anteprime approvate (`anteprime/oggi-a`
nel tema chiaro, `oggi-b` nel tema scuro) e la scheda di un posto come
`anteprime/luogo.html`, coi dati veri e senza funzioni tolte. Le risposte
di Giacomo ai nove punti del piano sono la regola: ricerca, giorni con
«+ Aggiungi», valigia e tetto sotto il biglietto; «Tutto il viaggio» nel
cielo allarga la stessa mappa con «Torna a oggi»; le note nel biglietto,
le persone nella scheda; «Fra poco» è il biglietto; la riga in cima perde
il nome del viaggio e apre il Programma; menu della tappa e foglio «Luogo»
sono la scheda del posto; «+ Aggiungi al programma» con un tocco (giorno
guardato, primo orario libero, «Aggiunto · Cambia»); la frase a mano da
Wikidata/Wikipedia nella lingua dell'app, se no dall'assistente, se no
niente; le altre foto da Commons con «foto di …».

**Dove sta nel codice**: «OGGI COME L'ANTEPRIMA» (`ogPalco`, `ogAdesivi`,
`renderHomeHero`), «LA MAPPA DI OGGI» (`ogDisegna`, `ogInquadra`,
`ogStriscia`, `ogSgombra`, `ogTuttoIlViaggio`), «LA SCHEDA DI UN POSTO»
(`apriPosto`, `psDati`, `psDisegna`, `psArricchisci`), «IL KIT DELLE
STAMPE» (`foglietto`, `biglietto`, `schedaFoto`, `adesivo`, `copertina`,
`fotoAttr`), e nel foglio di stile «LE STAMPE» e «Oggi larga». I
componenti e quando usarli sono in CLAUDE.md, «Stile».

**Scelte fatte, e perché**
- **Due dita per la mappa** (`cooperativeGestures`, opzione `dueDita`): con
  un dito si scorre la pagina, e se ci si prova la mappa lo dice (tradotto);
  col tocco per attivarla si sarebbe aggiunto un passo a ogni uso.
- **Il percorso è un segno di penna sullo schermo** (`.og-tratto`, SVG
  sopra la foto), non un livello della mappa: curve, tratteggio, cartellini
  dei minuti come nell'anteprima. Si ridisegna a ogni movimento.
- **La mappa non rinasce** ridisegnando la Home (`homeMapTenibile`): si
  rifanno segnaposto e percorso. Le schede e i segnaposto si accendono
  insieme senza spostare la mappa (spostarla vuol dire pezzi in più).
- **Schermi bassi** (sotto i 700 px: SE, esterno del Duo): città più
  piccola, schede da 112×140, la mappa resta in mezzo con la giornata
  leggibile e la scheda della tappa in mano sopra la barra; il biglietto
  si affaccia sotto e si raggiunge scorrendo. La citazione in piedi non ci
  sta (le servono 236 px fra meteo e schede): lì è sdraiata sotto la riga
  dell'alba. Provato a stringere tutto perché anche il biglietto stesse
  sopra la barra: la mappa restava una striscia di 60 px coi segnaposto
  sulla città, peggio.
- **Il tasto della posizione** sta sopra le schede, accanto alla citazione
  in piedi (non addosso: la sua area da 44 px resta libera).
- **Le scritte sul cielo** le colora `tingiCielo`: le nuvole contano solo
  dove passano davvero (si muovono e sono sfocate: si conta tutta la strada
  che fanno, e dove due si sovrappongono il bianco si somma); dove né il
  nero né il bianco reggono (il meteo sopra una foto chiara) la scritta
  prende un fondo del colore del cielo, sfumato, come fa `tingiPagina`.
- **Il cielo grigio** (la pioggia di giorno, tema chiaro, `og-grigio`): è
  «scuro» per le scritte ma non abbastanza per il vetro trasparente
  dell'anteprima, che lo schiariva fino a 4,2:1 col bianco sopra. Lì i tasti
  sono quelli dei cieli chiari, vetro panna e inchiostro (11:1). Un vetro
  scuro si leggeva, ma axe (che la mappa non la vede) a volte lo misurava
  sul panna della pagina e lo bocciava. Di notte resta il vetro chiaro
  dell'anteprima, sul blu della notte.
- **L'adesivo del giorno** sta in riga con l'umore come nell'anteprima; se
  tocca le scritte del meteo («sera tempestosa», o un'altra lingua) va a
  capo (`ogAdesivoACapo`). Prima copriva «Meteo ›».
- **Nomi di città con le code** (la y di Kyoto, la g di Parigi): l'interlinea
  stretta dell'anteprima (.86) le infila nella frase sotto; `conCoda` dà
  aria solo a quei nomi, così «Osaka» resta identica all'anteprima.
- **Le icone dei tasti sul cielo** usano `--green` per il tratto d'oro (le
  anteprime avevano un oro più chiaro): i colori vengono dai token. Le icone
  del tipo di un posto (sulle schede-foto, nei segnaposto) sono contenuto,
  come le emoji dei tipi, col tratto `--oro-chiaro`.
- **Colori, spazi, raggi e ombre delle stampe** sono quelli delle anteprime
  (carta, nastro, foto, vetro): l'eccezione dichiarata in CLAUDE.md, che
  `test/prova-stile.js` lascia passare solo lì (`STAMPE`).

**I pezzi di mappa**: aprire Oggi (390 × 844, Esri finto) ne chiede **19**,
come le anteprime dal vivo (17 in media, fino a 22); il Programma 3–4. La
prova (`prova-mappe.js` 7) tiene Oggi sotto i 24.

**Le prove**: `test/prova-oggi.js` (49 controlli: confronto con le
anteprime nei due temi, schede-foto e segnaposto, adesivi, scorrimento con
un dito, stati, 320–430 px e larga, la mappa che non rinasce, la rete
lenta) e `test/prova-posto.js` (59: la stessa scheda da cinque posti,
foglietti e biglietti, «Ti piacerà perché…» una volta sola, Wikidata,
Wikipedia e Commons nella lingua dell'app, le azioni, cinque lingue,
larghezze, axe). Le prove vecchie che cercavano la Home di prima (il
riquadro «Fra poco», il menu della tappa, `.hh-cards`, i gradi su una riga
loro) guardano adesso il biglietto, la scheda del posto e la fila.

**Cose imparate, da non riscoprire**
- Qui `Input.synthesizeScrollGesture` di Chromium non scorre niente: lo
  scorrimento col dito si prova con `Input.dispatchTouchEvent`, un tocco
  alla volta.
- Un elemento dentro la mappa sta nel suo contesto di sovrapposizione: la
  fila delle schede (sopra la mappa) gli rubava il tocco anche dove era
  vuota. ~~La fila ha `pointer-events:none` e le schede `auto`: scorre lo
  stesso~~ — **vero solo in Chromium**: su iPhone la fila non scorreva per
  niente (correzioni dal telefono, 29 novembre, più sotto). La fila si tocca
  tutta; tasto della posizione e citazione stanno fuori da lei.
- In questo ambiente i caratteri di Google arrivano davvero: un confronto
  di pixel fra due versioni che chiedono Fraunces diverse (la morbida delle
  anteprime) li deve fermare in tutte e due (`senzaCaratteri`).
- Una foto che non arriva l'app la toglie (mai un'immagine rotta): nelle
  prove le foto di Wikimedia vanno servite finte, se no spariscono.
- Le risposte finte di OpenStreetMap devono riguardare solo il posto
  provato: Oggi, dietro, cerca le foto delle tappe per conto suo, e con una
  risposta valida per tutti le tappe si prendono i dati del posto sbagliato.
- **Il costo del disegno** (23 novembre): la batteria su GitHub era passata
  da 69 a 116 minuti (limite 120), schermi-grandi fermata ai 15 minuti, e
  le prove che aprono spesso Oggi ci mettevano il doppio. Il JavaScript era
  lo stesso: era il disegno, cinque lavori inutili che a occhio non si
  vedono. (1) `tingiCielo` rifaceva il suo ResizeObserver a ogni conto, e un
  osservatore nuovo si sveglia sempre una volta appena nato: sessanta conti
  al secondo a pagina ferma (c'era anche su `main`, ma lì ridava gli stessi
  colori e non si ridisegnava niente; adesso rimette fondi e ombre). (2)
  MapLibre, col riquadro nascosto (si cambia pagina), prendeva la misura di
  ripiego, 400×300, e ridisegnava subito tutta la mappa, e di nuovo al
  ritorno: la misura la segue `nuovaMappa` (`trackResize:false`) e un
  riquadro nascosto si lascia stare. (3) `rimisura` chiamava `resize()`
  anche alla stessa misura, che rifà la tela WebGL. (4) Il pallino della
  posizione, rimesso uguale a ogni disegno della Home, rifaceva la sorgente
  (`setData`, otto disegni): `datiMappa` non rimanda gli stessi dati. (5)
  L'eco della prossima tappa non finiva mai: batte tre volte. Stesso giro
  di schermate, processore del browser: 48 s → 18,6 (`main` 17).
  **Ma su GitHub non cambiava niente** (corse 499 e 501: ancora oltre i 120
  minuti). Il peso vero era l'avvio: con l'orologio finto di Playwright
  (`page.clock.install`, in ogni `apriPagina`) la schermata d'apertura
  spariva dopo 4–6 secondi invece di 0,9. (6) `ogInquadra` cercava
  l'inquadratura spostando la mappa vera fino a 384 volte, e ogni
  spostamento risvegliava la mappa e ogni segnaposto: 2.500 richieste di
  fotogramma. In un browser vero finiscono in un fotogramma solo; l'orologio
  finto invece esegue i suoi timer uno alla volta, con un passaggio vero fra
  l'uno e l'altro, e resta indietro di secondi (il timer da 380 ms che toglie
  la schermata d'apertura scattava dopo 4 secondi, col processore fermo).
  Adesso la ricerca si fa su una copia della camera (`m.transform.clone()`,
  regolata come fa `jumpTo`) e la mappa si sposta una volta: stessa
  inquadratura al decimo di millesimo, 35–60 ms invece di 320–380 nel
  browser delle prove (sul telefono non è stato misurato, ma il lavoro tolto
  è lo stesso). Aprire Oggi cinque volte: 44 s → 17 (`main` 14). Per trovarlo:
  avvio misurato **con** l'orologio finto (senza, era veloce come `main`),
  il profilo che mostrava il processore fermo per 5 secondi su 6, e le
  richieste di fotogramma contate con la loro pila.
  Come si misura: i `/proc/<pid>/stat` dei processi di Chromium figli di
  node (il «gpu-process» è quello che disegna, qui con SwiftShader);
  `document.getAnimations()` per le animazioni che non finiscono; le
  chiamate a `requestAnimationFrame` contate con la loro pila per i giri a
  vuoto; gli eventi `render` e `sourcedata` della mappa per chi la fa
  ridisegnare.
- **Le entrate che non finivano** (24 novembre): con la mappa del viaggio di
  200 tappe aperta sopra Oggi, lo zoom era un terzo più lento che su `main`
  (300–520 ms contro 90–460; `prova-budget-mappa` 8 sforava il mezzo secondo
  due volte su quattro, anche a macchina scarica). La traccia del browser
  (`browser.startTracing`) diceva dove: «Commit» (la pagina passata al
  compositore) 457 ms contro 271, e disegno e livelli 139 contro 37. I livelli
  del compositore (CDP `LayerTree`, coi motivi): 181 contro 92. Tre cause:
  (1) le entrate di schede, segnaposto, cartellini, chiave e biglietto
  avevano `animation-fill-mode: both`, e un'animazione che tiene la sua fine
  resta in vigore per sempre: ogni elemento teneva il suo livello (e la
  scheda che si accende scattava invece di salire con la sua transizione,
  anche nell'anteprima); (2) a ogni ridisegno dello stesso giorno (una
  spunta, il tema, il cloud) le schede e il biglietto rientravano volando;
  (3) le entrate correvano anche sotto un foglio aperto, dove nessuno le
  vede, col percorso che si ridisegna a ogni fotogramma. Adesso: `backwards`
  (la posa d'attesa è la stessa, finita l'animazione resta lo stile di
  sempre), le entrate solo quando il giorno compare (`entra`, come già la
  mappa), e `openSheet` le chiude sulla posa finale (`chiudiLeEntrate`).
  Tempi tornati quelli di `main`, quattro corse su quattro. A riposo Oggi è
  uguale pixel per pixel, salvo il bordo della scheda storta in mano (prima
  la sfumava il compositore, ora la disegna la pagina). Restano in più i
  cartellini dei mezzi (`will-change`, per non ridisegnarli a ogni
  movimento della mappa) e il vetro dei tasti sul cielo: voluti.
  Dopo la correzione il ramo resta un 5–10% sopra `main` in quel caso
  (compiti della pagina 944–963 ms contro 838–885 su tre zoom; il processo
  che disegna uguale, con qualche corsa più alta): la Oggi sotto il foglio è
  più ricca, e il foglio la sfoca. Il controllo dei 500 ms di
  `prova-budget-mappa` 8 misura anche l'orologio finto di Playwright, e
  sulle macchine lente di GitHub è al limite anche su `main` (qui, con il
  processore occupato da altro: ramo 2 cadute su 3, `main` 1 su 3). Se
  ricade, prima si guarda se è la macchina (nessun «blocco» lungo, gli altri
  tempi bassi) o un lavoro nuovo, con la traccia (`browser.startTracing`) e
  il conto dei livelli (CDP `LayerTree`). Dopo l'unione su `main` è ricaduto
  in 3 lavori su 13 (392/523/549, 251/550/164, 387/518/534 ms), sempre senza
  blocchi lunghi e con uno o due zoom appena sopra il mezzo secondo: era la
  causa più frequente del rosso su `main`, più della citazione. Dove va il
  tempo (misurato la sera stessa): Oggi sotto il foglio non c'entra
  (nasconderla, togliere la sfocatura del velo del foglio, i livelli dei
  segnaposto o gli altri vetri non cambia niente, e il `main` di prima del
  ridisegno fa gli stessi tempi). Va nel disegno WebGL della mappa del
  viaggio, che sulle macchine delle prove fa il processore: «Commit» circa
  70 ms a zoom, e la prima volta che lo zoom arriva dove compaiono strade e
  nomi MapLibre ne compila gli shader (`getShaderParameter` 81 ms) e carica
  i pezzi nuovi della foto. Il codice dell'app (raggruppare, creare e
  togliere segnaposto) pesa pochi millisecondi: allo zoom più vicino ne
  nascono 17 e se ne tolgono 145, in 5–8 ms. E la prova aspettava la fine
  dello zoom con un `setTimeout(0)`, che con l'orologio finto di Playwright
  aspetta da solo fino a 80 ms (un `MessageChannel` passa in 0), e dopo uno
  zoom anche il fotogramma WebGL. Cronometrato fino a pagina libera, con un
  messaggio vero, uno zoom costa 10–50 ms invece di 300–550; nelle corse
  rosse di GitHub non c'era nessun compito sopra i 50 ms. La prova adesso
  misura così, sempre sotto il mezzo secondo, e i fotogrammi restano nei
  blocchi lunghi (deciso con Giacomo). Rifare la serie due volte non bastava:
  a caldo lo zoom più vicino era ancora 559 ms una volta su tre.
- **Il biglietto che si rifaceva da solo** (24 novembre): 220 ms dopo ogni
  disegno della Home `homeCardsSync` passava da `homeSoonFill`, che rifaceva
  il biglietto anche con la stessa tappa: il cerchio dell'ora ripartiva da
  zero, anche sotto un foglio appena aperto (su GitHub `prova-oggi` 10
  cadeva quando la macchina era abbastanza lenta da farli incontrare). E
  ridisegnando lo stesso giorno la fila, rimessa dov'era prima della coda
  (`ogCoda`, lo spazio dopo l'ultima scheda), si fermava più indietro: la
  scheda in mano e il biglietto passavano alla tappa prima. Adesso il
  biglietto ha una chiave di quello che dice (`chiaveBiglietto`) e si rifà
  solo se cambia, col cerchio già scritto (è un aggiornamento, non
  un'entrata); la fila prende la coda prima di tornare dov'era. Le prove che
  dipendono da un timer dell'app fanno avanzare l'orologio finto
  (`page.clock.runFor`) invece di sperare che la macchina sia veloce.
- **La riga dell'assistente già tenuta arrivava tardi** (24 novembre):
  riaperta l'app, la riga «Ti piacerà perché…» di un posto già guardato
  compariva dopo tre secondi, anche se stava nel viaggio. `psPerche` partiva
  in fondo a `psArricchisci`, dopo OpenStreetMap e Wikipedia, e quelle
  richieste, dopo una riapertura, stanno in coda dietro le foto delle tappe
  che Oggi cerca per conto suo. Adesso la riga tenuta sta nel disegno della
  scheda (`psDisegna`): si vede subito, e la scheda non si sposta più sotto
  il dito quando arriva. La frase a mano dell'assistente (quando Wikipedia
  non ne ha una) aspetta ancora la rete, perché solo lei dice se serve.
- **La citazione che toccava il tasto** (24 novembre, dopo l'unione su
  `main`): `prova-mappe` 3 ha detto due volte, nel lavoro «prove», che la
  citazione in piedi di Oggi (tema chiaro) tocca «La mia posizione». Su
  tredici lavori della batteria con lo stesso codice è caduta in due, sempre
  alla prima misura della sezione, mai nel tema scuro; da sola mai: su GitHub
  0 misure su 24, più otto `prova-mappe` intere e sei subito dopo una
  batteria; qui 0 su una quarantina. La disposizione regge: la citazione è
  due colonne da 38,4 px (16,2 di riga per colonna più l'imbottitura) e il
  tasto ha 8,6 px di margine; le colonne avanzano 40–100 px in ogni lingua,
  anche col carattere di ripiego di GitHub (DejaVu Sans: lì `fc-match
  sans-serif` dà quello, qui Inter). Su GitHub le lettere vengono un filo più
  strette (la prima colonna è «Powered by Esri · © OpenStreetMap», 217,9 px
  su 218, mentre qui «OpenStreetMap» va nella seconda), ma le colonne restano
  due. Escluso anche: il processore rallentato 4 e 8 volte (CDP
  `Emulation.setCPUThrottlingRate`), lo scorrimento del riquadro della mappa
  (con un segnaposto fuori dal bordo è scorribile, ma `scrollIntoView` non lo
  scorre), `cambio` e `apre` (scalano mappa e tasto insieme, o non li
  toccano). Uno spostamento vero della disposizione si vedrebbe anche nel
  tema scuro: provato spostando il tasto a mano. Quindi è un momento
  dell'apertura che non si è lasciato fotografare. La prova ora, se tocca,
  riguarda dopo un secondo e boccia solo se tocca ancora; il messaggio ha i
  rettangoli di citazione e tasto, e anche alla seconda misura (prima diceva
  solo il nome del tasto); se toccava solo alla prima lo dice nella riga OK,
  che si legge lanciandola a mano. Sul codice di prima, un tocco di mezzo
  secondo bocciava; adesso passa, e un tocco fisso boccia come prima.

**Da guardare sul telefono**: lo scorrimento con un dito sopra la mappa e
il messaggio «due dita»; la fila delle schede (inclinazione, sovrapposizione,
il segnaposto che si accende); il biglietto e la scheda del posto da Oggi,
Programma, Scopri, Identifica e luoghi salvati; un iPhone SE (schermo
basso); il tema scuro di notte; la frase a mano (Caveat Brush arriva dopo
la schermata d'apertura).

### Correzioni dal telefono (29 novembre 2026): a che punto è

Oggi e la scheda della tappa viste su un iPhone vero (Parigi, l'ultimo
giorno, tema chiaro). Le prove sono `test/prova-iphone.js` (WebKit) e
`test/prova-dal-telefono.js` (sei sezioni); i colori della mappa
`prova-mappe` 2, i trascinamenti della fila `prova-oggi` 4.

- **La fila delle schede non scorreva col dito.** Causa: `.og-tappe` aveva
  `pointer-events:none` e solo le schede `auto`, perché i margini (dove
  sporgono gli adesivi) non rubassero il tocco alla mappa. In Chromium il
  dito che parte da una scheda scorre lo stesso chi la contiene; **in
  Safari un contenitore che non si tocca non riceve il dito** (lo
  scorrimento di iOS è un UIScrollView, e quello della fila non era
  toccabile), il dito andava alla mappa, e la mappa con un dito dice «usa
  due dita». La fila adesso si tocca tutta (margini compresi): un dito di
  lato la scorre, uno in su scorre la pagina (`touch-action` resta quello
  della pagina, `manipulation`: con `pan-x pan-y` si bloccava lo zoom con
  due dita, che CLAUDE.md vieta). Il tasto della posizione e la citazione
  stanno fuori dalla fila. **WebKit di Playwright tocca ma non trascina**
  (niente rotella, niente trascinamenti: solo `Input.dispatchTapEvent`):
  `prova-iphone` prova dove va il dito (chi lo riceve in ogni punto della
  fila, che niente sopra la renda intoccabile, che ci sia da scorrere, che
  un tocco vero apra la scheda) su iPhone 14 nei due temi, iPhone SE e iPad,
  e la mappa coi tocchi fatti da `document.createTouch` (un dito non la
  muove, due sì); i trascinamenti veri della fila li fa `prova-oggi` 4 in
  Chromium. WebKit sta in `prove.yml` (`playwright install webkit`); qui
  si scarica da `cdn.playwright.dev`, aperto nell'ambiente apposta.
- **I colori veri della mappa**: vedi «Mappe nuove», «Lo stile». La prova
  legge la tela (`readPixels` dentro l'evento `render`, perché dopo la tela
  di WebGL può essere vuota) e cerca i due verdi della foto finta.
- **La fascia azzurra dietro «2 in viaggio»**: dove né il nero né il bianco
  reggevano su ogni foto (cielo che sfuma, foto chiara o scura sotto),
  `tingiCielo` dava alla scritta un fondo del colore del cielo, e la riga è
  larga tutta la testata: una fascia che tagliava la mappa. Di giorno il
  cielo sfumava già dal 52% e la riga (al 75%) aveva dietro mezzo cielo.
  Adesso il cielo è pieno fino al 66% come la notte dell'anteprima, si
  allunga se la testata cresce (`ogCieloCopre`: le scritte sempre dove
  copre al 90%), il conto guarda le lettere e non il riquadro (l'alone del
  sole conta solo per chi gli passa davanti), e il ripiego non è più un
  fondo ma un alone stretto attorno alle lettere. Coi colori veri della
  mappa i fondi estremi della foto sono acqua scura e tetto bianco. **Senza
  mappa** il cielo resta quello di prima (il colore che sfuma dal 52%): pieno,
  axe misurava le scritte in fondo contro il colore del cielo, che lì non c'è
  (la maschera axe non la vede), e bocciava «Oggi senza viaggio». Solo di
  giorno (`:not(.notte)`): la regola del senza mappa vince su quella della
  notte, e la copriva col colore del giorno.
- **Le prove che guardano il cielo all'ora vera.** `prova-cielo` controllava
  che il cielo fosse una sfumatura con l'alba e il tramonto di sempre (6:20 e
  20:30 a Praga): di notte il cielo ha il suo gradiente, di giorno adesso è
  pieno con la maschera che lo sfuma. Il primo commit è passato su GitHub
  perché la prova girava alle cinque del mattino di Praga; il secondo,
  all'una del pomeriggio, ha bocciato. Ora la prova forza il giorno (alba
  alle 00:01, tramonto alle 23:59) e guarda la notte a parte (tramonto alle
  00:01), con la mappa e senza; di giorno conta anche la maschera, purché
  finisca trasparente. Un controllo che dipende da giorno o notte va
  guardato in tutti e due: l'ora in cui gira GitHub non si sceglie.
- **L'adesivo del giorno** che toccava il meteo andava a capo e spingeva giù
  la riga «in viaggio». Adesso sta sulla riga: l'umore scende di gradino
  (32, 28, 22, 19, 17, 15) e solo all'ultimo prende i puntini (in portoghese
  a 320 px, il pomeriggio di nebbia). Far scendere la riga sotto il meteo,
  provato, la portava sopra la citazione sdraiata degli schermi bassi.
  L'umore più piccolo tiene l'altezza di riga di quello grande: con la riga
  più bassa la coda della città (la y di Kyoto) restava a 7 px dalla frase,
  e `prova-piega` ne vuole 8.
- **Gli adesivi delle schede**: «da non perdere» sporgeva sulla scheda
  dopo, che sta sopra. Alzare la scheda con l'adesivo copriva il numero di
  quella dopo (che la lega al segnaposto): adesso è la scheda dopo che si
  scosta (`ogAdesiviInteri`), e l'adesivo fa da ponte. Lì le due schede non
  si sovrappongono più: `prova-oggi` 2 lo sa (e sul codice di prima vede
  l'adesivo coperto).
- **I nomi spezzati** («Lussemburg/o»): `overflow-wrap:anywhere` su schede,
  chiave, biglietto e copertina. Adesso `nomiFraParole`. Le tre righe coi
  puntini restano solo sulle schede-foto: messe anche su chiave e biglietto
  (`-webkit-line-clamp` con `overflow:hidden`), sei prove li vedevano
  «tagliati» (con l'interlinea stretta le code delle lettere escono dal
  riquadro; le schede-foto hanno il ritocco apposta, `padding` e margine
  negativo). Attenzione:
  `.copertina .cp-nome span` prendeva anche gli span messi dentro (la sonda
  e la parola coi puntini, diventavano enormi): ora è `> span`.
- **Il titolo con l'indirizzo e l'indirizzo lungo**: `nomeDaMostrare`
  (dopo «: » e dopo la virgola se segue un indirizzo, una città del
  viaggio o un paese; i paesi li dà il telefono, `Intl.DisplayNames`) e
  `indirizzoBreve`. Il nome salvato non cambia.
- **Le foto sbagliate**: il check-out del Grand Hôtel des Gobelins aveva la
  foto trovata per posizione (la voce del quartiere, con la sua cartina
  antica). Check-in e check-out ora mostrano solo la foto dell'albergo
  (`fotoTappa`; gli alberghi oggi non ne hanno, quindi il colore e il
  letto), e la ricerca non la cerca più per loro. `fotoPlausibile` scarta
  anche carte, cartine, piante, stemmi nelle cinque lingue, le parole
  composte («Stadtplan») e le anteprime PNG dei disegni SVG
  («…/Logo.svg/400px-Logo.svg.png»: la guardia guardava solo la fine).
- **Le foto sfocate**: col `srcset` il telefono chiedeva 1280 px; se
  l'originale è più piccolo Wikimedia risponde di no (non ingrandisce), e
  `fotoRotta` tornava alla miniatura salvata da 320 px, stirata su tutto lo
  schermo. `fotoNitide` chiede a Wikimedia la misura dell'originale (una
  domanda per schermata) e prende il gradino giusto. **Nelle prove
  `naturalWidth` di Chromium resta «corretto per la densità» di `srcset`
  quando l'indirizzo scelto poi non cambia**: la misura vera si legge
  dall'indirizzo, e il Wikimedia finto fa le foto grandi quanto dice il
  nome e rifiuta di ingrandire, come quello vero.

**Da guardare sul telefono**: la fila che scorre col dito (e la mappa con
due); i colori della mappa nei due temi; la testata di giorno, di sera e
con la pioggia; l'ultimo giorno con un umore lungo; una giornata con più
tappe da non perdere; la copertina di una tappa con la foto di Wikipedia.

### Le prove in parallelo (1 dicembre 2026): a che punto è

Su GitHub la batteria girava su una macchina sola: con le foto nitide le
prove dell'app erano 96 minuti e mezzo, il lavoro intero 98, su un limite
di 120. Con la prossima funzione grossa non ci sarebbe più stata.

- **Come sono divise**: le prove dell'app in cinque parti che girano
  insieme, ognuna su una macchina sua, sul file di lavoro («lavoro 1/5» …
  «lavoro 5/5») e sulla copia che va online («copia 1/5» … «copia 5/5»);
  quelle sul database in un lavoro a parte («database», un minuto). Undici
  lavori insieme: il piano gratuito ne fa girare fino a venti per un repo
  pubblico, e i minuti non si pagano.
- **Le parti le fa `test/tutte.js --parte k/n`** con le durate misurate su
  GitHub (`test/durate.json`, in secondi, prese dai log della PR delle foto
  nitide): la prova più lunga alla parte con meno lavoro, poi la seguente.
  Erano quattro da 23,9 minuti; dal 23 dicembre 2026 cinque da 26: con le
  prove dell'elenco del Programma (e senza le loro durate nel file) una
  delle quattro è stata fermata dai 40 minuti a prove quasi finite. Una
  prova nuova conta un minuto e mezzo finché `durate.json` non si rifà (il
  riassunto stampa le durate vere delle prove che lì non ci sono); si rifà
  quando una parte dura molto più delle altre.
- **I lavori «prove» e «copia»** hanno gli stessi nomi di prima: aspettano
  tutte le loro parti (e «prove» anche il database), girano anche quando una
  parte è rossa, e leggono gli esiti che le parti lasciano (`--esito`, un
  JSON per parte). Sono verdi solo se ogni prova è girata una volta sola, se
  non ne manca nessuna e se tutte sono andate bene; la sintassi dell'app e i
  percorsi a mano li guarda la prima parte, una volta. Una parte fermata dal
  tempo massimo non lascia l'esito, e le sue prove risultano mancanti.
- **Il controllo obbligatorio**: `main` oggi non ha regole di protezione
  (nessun controllo obbligatorio). Se si mettono, vanno su «prove» e
  «copia», che aspettano tutte le parti. Si usa `if: always()` e non
  `!cancelled()`: un controllo obbligatorio saltato GitHub lo conta come
  passato, e una batteria annullata deve restare rossa.
- **Cache, e il lavoro «prepara»**: le dipendenze delle prove (la cache di
  npm di `setup-node`), i browser (`~/.cache/ms-playwright`, chiave
  `package-lock.json`) e **le loro librerie di sistema** (i pacchetti di
  apt in `~/pacchetti-apt`, chiave l'immagine di Ubuntu della macchina più
  `package-lock.json`; `test/installa-i-browser.sh`). Alla prima corsa in
  parti ogni macchina scaricava tutto per conto suo: i browser dal sito di
  Playwright arrivavano in pochi secondi, ma le librerie (139 MB, quasi
  tutte di WebKit) dal mirror di Ubuntu, e su una macchina andavano a
  91 kB/s: 26 minuti di installazione, e quella parte è stata fermata dal
  tempo massimo dopo quattro prove (le altre installazioni: da 30 secondi a
  9 minuti). La cache dei browser da sola non bastava, perché le librerie
  si riscaricavano comunque. Adesso «prepara» le scarica una volta e le
  mette in cache prima che partano le parti (con la cache piena guarda e
  basta), e le parti le installano senza scaricare niente: l'orologio dei
  40 minuti di ogni parte parte a cache pronta.
- **Durate vere** (1 dicembre 2026, con la cache piena, la corsa del push e
  quella della PR): «prepara» un minuto; ogni parte fra 24 e 27 minuti, di
  cui 23–26 di prove (sul file di lavoro 22,8–25,9, sulla copia
  22,8–25,7) e meno di mezzo minuto per installare browser e librerie; il
  database mezzo minuto; «prove» e «copia» pochi secondi. **La batteria
  intera, dal push al verde, 28 minuti** (in fila erano 98–102). I
  controlli sono gli stessi della batteria in fila: «prove» 83 prove e 2885
  controlli (2692 dell'app più 193 del database), «copia» 75 prove e 2692
  controlli. Alla prima corsa, con la cache vuota, le parti stavano fra 24
  e 32 minuti, e una è stata fermata a 40 dal mirror lento (qui sopra).
- **Da sapere**: «prove» aspetta anche le parti della copia (in GitHub
  Actions un lavoro aspetta tutta la matrice, non solo una sua metà), quindi
  i due verdi arrivano insieme. E ogni push su un ramo con una PR aperta fa
  due corse (push e PR): 24 lavori, e il piano gratuito ne fa girare 20
  insieme, quindi un push nuovo mentre gira la batteria di prima aspetta
  in coda; conviene annullare la corsa superata.
- **Una prova che dipendeva dai tempi**, trovata dalle corse in parti:
  `prova-prenotazioni` («leggere una prenotazione non manda niente a
  nessuno») guarda la rete mentre si legge una mail, e a volte dentro la
  sua finestra cadevano le richieste dei caratteri che l'app chiede dopo la
  schermata d'apertura (il corsivo di Fraunces e Caveat Brush): una volta su
  dodici, su GitHub dentro `schermi-grandi` 2 (prenotazioni 57/58).
  Ritardando di un secondo e mezzo il foglio di quei caratteri la prova di
  prima falliva tre volte su tre. Ora aspetta che la rete sia ferma e i
  caratteri arrivati prima di aprire la finestra; con una fuga vera (il
  testo mandato a un sito) fallisce ancora. E `schermi-grandi` 2 adesso
  dice quale controllo è caduto nelle prove che rifà sulla copia.
- **E altre due, trovate dalla prima batteria su `main`** (partita alle
  22:55 UTC del 1° dicembre):
  - `prova-cielo`, «col sole l'intestazione è un cielo sereno»: la pagina
    «sempre giorno» ha alba alle 00:01 e tramonto alle 23:59, e l'app stima
    l'ora del posto dalla longitudine (Praga, un'ora avanti): fra le 22:59 e
    le 23:01 UTC a Praga è notte, e la batteria ci è passata in mezzo, in
    quattro parti su quattro. L'alba non può essere 00:00 (per l'app vuol
    dire che manca, e ripiega sulle 6:30): ora quella pagina ha l'ora ferma
    alle 11 UTC (`clock.setFixedTime`, come `schermate.js` e
    `prova-carattere`). Con l'ora ferma alle 23:00:30 UTC la prova di prima
    fallisce come su `main`.
  - `prova-fotolibro` 7, «il libro va condiviso con le chiavi del cloud»:
    dopo l'upsert la sezione si ridisegna, ma prima rilegge le foto
    (`libroContesto`, un giro di IndexedDB), e la prova leggeva la nota
    «I compagni di viaggio vedono questo libro» quando ancora non c'era. Ora
    aspetta che la condivisione sia finita; il controllo resta quello. Con
    150 ms di ritardo su `libroContesto` la prova di prima fallisce 3 volte
    su 3, quella nuova passa 3 su 3.

### Il test book e il viaggio di prova (14 dicembre 2026): fatto

Le prove a mano, sul telefono, in un file solo:
`docs/TEST-BOOK.txt` (dal telefono:
https://raw.githubusercontent.com/87jg2gk7tn-bit/GeppGo/main/docs/TEST-BOOK.txt),
e il viaggio che usano, `docs/viaggio-di-prova.xlsx` (cinque giorni a Lisbona,
da caricare con «Importa da Excel»: è la prova IMP-01). Le regole stanno in
CLAUDE.md, «Il test book». Le cose scoperte scrivendolo:

- **Scritto dal codice, non dalla memoria, e lo si vede subito.** La prima
  stesura aveva nomi che sembravano giusti e non c'erano: «Salva la
  password» (è «Salva nuova password»), «Conferma la password» (è «Conferma
  password»), «Leggi la mail», «Che posto è». E una prova sbagliata nel
  merito: «Su misura» in un viaggio senza giorni risponde «Il viaggio non ha
  giorni». Per questo `test/nomi-test-book.js` controlla ogni nome fra «»
  sulle scritte vere dell'app (le stringhe del JavaScript lette con acorn,
  i pezzi fissi dei modelli `…${x}…`, il testo dell'HTML anche dentro le
  stringhe, gli attributi che si leggono).
- **Il controllo dei nomi non deve essere di manica larga.** Con i modelli
  («{1} tappa», «Aggiungi {1}») qualunque frase che finiva con «tappa»
  passava. Un buco si riempie solo con un dato (numeri, ore, durate,
  cifre), con quello che nel modello sta fra «», o con un nome proprio
  (la maiuscola), e un nome proprio di una parola sola solo se la parte
  fissa ne ha almeno due. Provato con 15 nomi inventati: ne passa uno solo,
  «Treno · 40 minuti», perché è fatto di due pezzi che ci sono.
- **Il file Excel senza SheetJS.** Il generatore scrive l'.xlsx a mano (un
  pacchetto zip di cinque file XML, con fflate e la data fissa), così il
  file è uguale byte per byte a ogni giro e la prova lo confronta; le ore
  sono testo («09:30»), perché Excel non le faccia diventare numeri.
- **La casa con la sola via** («Casa · Rua da Rosa 57») ha chiesto il
  lavoro sugli alloggi: prima una riga «Check-in» senza nome diventava un
  Hotel chiamato «Check-in», e una col tipo «Casa» due attività.
- **Quello che resta da fare a mano.** I compagni e le foto l'Excel non li
  porta: il test book li fa aggiungere in pochi passi (IL VIAGGIO DI PROVA,
  punti a–e). Le email vere, le notifiche, la fotocamera, il foglio
  Condividi, la Home di iPhone, il GPS, i navigatori, le mappe di Esri, le
  risposte vere dell'assistente e due telefoni insieme le prova solo un
  telefono vero: l'elenco sta in fondo al test book.
- **Testi vecchi trovati per strada, non cambiati qui:** il riepilogo
  dell'importazione dice ancora «I costi sono in Soldi come spese
  previste…», e così «Aggiunta a Soldi: {1}», «Prevista in Soldi: {1}», la
  mail dell'albergo e una riga di `MAPPA_APP`: la pagina si chiama «Spese»
  dalla Layout 2. E la proposta dell'itinerario «Su misura» dice «va fra
  gli Hotel» per gli alloggi.
- **Un tasto che promette più di quello che fa, non cambiato qui:** in Oggi,
  per un viaggio che non ha ancora giorni, c'è «Su misura» (e `MAPPA_APP`
  dice che lì «l'assistente prepara l'itinerario»), ma porta a «Fammi
  l'itinerario», che risponde «Il viaggio non ha giorni». Il test book
  prova «Su misura» da «+ Aggiungi» del Programma, dove funziona (AI-08).

### L'avvio col campo debole, dicembre 2026: il tetto al 78%, e di nuovo al 75%

La prova 10 di `prova-avvio` (la rete finta a 400 kbps con 400 ms di
latenza, sulla copia che va online) voleva l'app usabile in meno del 75%
dei 21,1 s di ottobre, cioè sotto 15,85 s. Su GitHub il Programma a linea
del tempo l'ha fatta cadere: 16 023 ms. Non è un guasto dell'avvio, è il
peso: a quella velocità ogni KB compresso costa 20 ms, la copia pesa 773 KB
compressi (gzip 6, come la rete finta) e il Programma nuovo ne aggiunge 14.
Prima passava per circa 130 ms. Misure in locale, il meglio di tre avvii
(in locale tutto è 1,8 s più lento; conta la differenza): 17 562 ms prima
del Programma nuovo, 17 864 con lui, 17 959 con gli alloggi e il fotolibro
di dicembre.

**Nel lavoro del Programma il tetto era passato al 78%** (16,48 s,
`TETTO_USABILE`), scelta mai confermata. Stretto apposta: alla prossima
funzione grande sarebbe tornato a cadere, e allora andava alleggerita la
pagina, non alzato il tetto. **È successo il 22 dicembre, e il tetto è
tornato al 75%** (15,85 s): la copia che va online scrive ogni frase dei
dizionari una volta sola (vedi sotto) e resta circa mezzo secondo di spazio,
cioè 25 KB compressi.

Come alleggerirla, misurato sulla copia del 15 dicembre (755 KB compressi
con gzip 9):
- **I dizionari**: 39 blocchi, 906 KB, **243 KB compressi**, un terzo della
  pagina. Un telefono ne usa uno solo (e in italiano nessuno: le chiavi sono
  le frasi italiane). Caricare solo quello della lingua del telefono è il
  taglio grande (fino a quasi 5 s col campo debole), ma cambia una regola di
  `CLAUDE.md` («i dizionari stanno dentro l'HTML») e l'offline (la service
  worker li deve tenere), quindi va deciso prima. Il 22 dicembre non c'è
  ancora: nel repo non è mai arrivato un lavoro «Avvio: solo la lingua del
  telefono». Dopo le tabelle qui sotto i dizionari pesano 192 KB: a caricare
  una lingua sola restano da guadagnare 3,8 s in italiano e 2,3 nelle altre.
- **`MAPPA_APP`**: 67 KB, 24 KB compressi, e serve solo all'assistente.
- **I rientri del JavaScript nella copia: fatto il 22 dicembre 2026.** La
  ricerca degli indirizzi pesa 14,7 KB compressi (gzip 6: 778 → 793 KB) e
  lasciava 3 KB prima del tetto. `fai-il-sito.js` adesso toglie anche gli
  spazi in testa alle righe e le righe vuote (gli stessi token, controllati
  come per i commenti): 12,5 KB compressi, un quarto di secondo. Togliere
  anche gli spazi dentro le righe non aggiunge quasi niente: gzip li
  comprime già.
- **Ogni frase dei dizionari una volta sola, nella copia: fatto il 22
  dicembre 2026.** L'elenco affiancato e la griglia nuova pesano 10,9 KB
  compressi (gzip 6: 782,6 → 793,4), e il tetto è caduto: su GitHub 16 499 ms
  contro 16 484 in una corsa su quattro. Il file di lavoro tiene le lingue
  una dopo l'altra, e ognuna ripete le 3.032 frasi italiane: gzip riconosce
  una ripetizione solo negli ultimi 32 KB, e nei dizionari grandi una lingua
  ne occupa di più. `fai-il-sito.js` adesso li scrive come tabelle (la frase
  e accanto le sue quattro traduzioni) e una funzione di una riga li rimette
  com'erano all'avvio: 54,5 KB compressi in meno (793,4 → 738,9), poco più di
  un secondo a quella velocità. Il file di lavoro non cambia, e la copia si
  controlla rileggendo ogni dizionario, frase per frase e nello stesso
  ordine.
- **Le frasi col simbolo davanti non sono morte.** 136 chiavi («✓ Salva»,
  «↩ Annulla») nel codice non si trovano più, ma l'app ne ricava la frase
  senza il simbolo, che per 88 c'è solo lì. Il 22 dicembre si è provato a
  togliere le 209 chiavi che sembravano morte (14 KB compressi, prima delle
  tabelle) e l'italiano è tornato fuori: `prova-traduzioni` 30 su 35. Quelle
  senza simbolo che nel codice non si trovano, un centinaio, vanno guardate
  una per una.

### L'elenco fa tutto quello che fa la griglia (23 dicembre 2026): fatto

La griglia un giorno si toglierà: prima l'elenco doveva arrivare dove arriva
lei. In questo lavoro la griglia non si è toccata. Com'è fatto sta in
`CLAUDE.md` («L'elenco fa tutto quello che fa la griglia», «Il mezzo che
propone l'app»); qui il confronto e quello che si è scoperto.

**Il confronto, dal codice** (prima → adesso, nell'elenco):

- la giornata con le ore: sì → sì;
- due o tre giorni affiancati, ricordati: no → sì;
- giorno e data fermi sopra le colonne, e il tocco che sceglie il giorno:
  no → sì;
- la linea fra i giorni: no → sì;
- spostare scegliendo l'ora col dito: in parte (si sceglieva fra quali tappe
  lasciarla, e l'ora la faceva l'app, ai quarti) → sì, di 5 minuti;
- la maniglia della durata: no → sì, di 5 minuti; con due dita: no → sì;
- spostare un'attività dentro una tappa, e portarla fuori: no → sì;
- entrare in un'altra tappa e uscirne: sì → sì;
- «Annulla» e un messaggio solo: sì → sì;
- tappe affiancate per gruppo, e un tragitto per gruppo: sì → sì;
- il tragitto con mezzo, minuti, chilometri, benzina, «Non necessario»,
  «Mostra il tragitto», «Calcola il tragitto»: in parte (mancavano i
  chilometri) → sì;
- il tempo fra due attività dentro una tappa: no → sì;
- il totale degli spostamenti con la benzina: in parte → sì;
- la riga dell'ora di adesso: no → sì;
- il meteo accanto alle tappe all'aperto: no → sì;
- i voti del gruppo: no → sì;
- volo da → a, chi partecipa, «Da prenotare», «Senza posizione», senza
  orario, «continua da ieri» e «+1», tappa fatta, il tocco che apre e che
  accende sulla mappa, il cambio di giorno scorrendo, «Elimina questo
  giorno», l'aiuto in fondo: sì → sì.

Non manca niente. Due differenze volute: la griglia va a quarti d'ora e
l'elenco a 5 minuti; con tre giorni sul telefono, quando il gruppo si divide e
i nomi a fianco non ci stanno, l'elenco mette quelle tappe in fila in una
cornice (non più in proporzione alla durata), la griglia li scrive in piedi.

**I blocchi.** Era chiesto di bloccare alloggi, voli e treni col biglietto se
lo fa la griglia: non lo fa. Lei tiene ferma (senza dirlo) solo la durata di
chi passa la mezzanotte e di chi continua da ieri. L'elenco fa lo stesso, e lo
dice; in più check-in e check-out non passano in un altro giorno col dito,
perché le loro date le decide l'alloggio.

Quello che si è scoperto:

- **Il guasto dei due telefoni c'era già.** Le giornate si univano per id, ma
  della tappa che c'era da tutte e due le parti restava la copia intera di chi
  aveva modifiche da mandare: una tappa passata in un altro giorno restava
  anche in quello di prima sull'altro telefono, e l'ora cambiata da un
  compagno tornava indietro appena qui si toccava un'altra tappa. Lo stesso
  per spese, biglietti e posti. Trascinando fra i giorni sarebbe successo di
  continuo: adesso ogni voce si unisce a tre vie con l'ultima copia arrivata
  al cloud (`unisciTappe`, `unisciTreVie`). `prova-piu-giorni` 5.
- **Resta un limite, di prima**: i giorni non hanno lapidi. Un giorno intero
  eliminato su un telefono può tornare da un altro che non l'aveva ancora
  saputo.
- **I voti non si salvavano**: `castVote` li scriveva su `adRef`, che è solo
  il riferimento alla tappa aperta (giorno e id), e non sulla tappa. Trovato
  portandoli nell'elenco.
- **Il mezzo proposto non si scrive nel viaggio.** Scriverlo sembrava comodo,
  ma spostata la tappa restava quello di prima, e non si distingueva più da
  uno scelto a mano. Si rifà ogni volta dalle posizioni; i viaggi già fatti si
  aggiustano da soli senza cambiare una riga.
- **Le velocità medie sono di città**: sui tratti lunghi Tokyo-Kyoto in treno
  faceva sette ore. Oltre un certo pezzo si va da treno veloce o da strada
  fuori città (`CORSA_LUNGA`), e oltre mille chilometri non si propone niente.
- **Le città con la metro** (`METRO_CITTA`) sono un elenco nostro, coi gradi a
  un decimo e due misure di raggio: contandole tutte larghe, da Catania
  all'Etna si andava in metro. Una stazione trovata da Overpass accanto a una
  tappa vale più dell'elenco.
- **Fermare la pagina solo con la tappa in mano.** `touch-action` in Safari si
  legge quando il dito scende, cioè prima di sapere se sarà uno scorrimento o
  una pressione lunga: metterlo dopo non serve. La pagina si ferma con un
  ascoltatore non passivo (`touchmove`, `plLegaMano`) che dice di no solo da
  quando la tappa è in mano: prima, lo scorrimento resta libero.
- **Riprendere la tappa appena lasciata non funzionava**, e l'ha trovato la
  prova prima che uscisse: prendendo il dito (`setPointerCapture`) la scheda
  lo toglie al nome che ha dentro, e il «perso» del nome (`lostpointercapture`)
  risaliva fino a lei e chiudeva il gesto appena cominciato.
- **La pressione lunga persa.** Un dito che ferma una pagina che scorre non
  deve prendere niente, e si guardava solo se la pagina aveva scorso
  nell'ultimo decimo di secondo. Ma la rimette a posto anche l'app (una foto
  che arriva, una scheda che cresce), e lì tenere premuto non faceva niente.
  Distinguerle da quanto spesso scorre (il primo rimedio) non regge: su un
  telefono occupato, e su GitHub in WebKit, fra un fotogramma e l'altro
  passano più di 120 ms, e la pagina che scorreva sembrava un aggiustamento.
  Si parte dal dito: scorre da sola solo se un dito l'ha spinta
  (`plPan`, poi `plInerzia`).
- **L'orologio dei 350 ms scade anche col telefono occupato**, prima che
  arrivi il movimento che il dito ha già fatto: chi cominciava a scorrere si
  trovava la tappa in mano. Allo scadere si aspetta un fotogramma: i
  movimenti in coda arrivano prima di lui.
- **La maniglia sta quasi tutta sotto il bordo della scheda**: a cavallo del
  bordo rubava il tocco al nome delle tappe basse.
- **I numeri sui segnaposto della mappa** erano bianchi sull'oro, 3,2:1 nel
  tema chiaro e 2,2:1 in quello scuro: adesso sono d'inchiostro. C'era già;
  l'ha trovato axe guardando il Programma largo.
- **Il giro di tutte le prove guarda anche le viste nuove**: «programma, tre
  giorni» e «programma, una tappa in mano» stanno in `PASSI`
  (`test/schermate.js`), quindi traduzioni, stile, accessibilità e misure le
  provano da sole. Hanno trovato subito il tasto del mezzo, stretto, che di
  sotto si toccava per 4 px soli.
- Le prove: `prova-in-mano`, `prova-piu-giorni`, `prova-mezzo-proposto`. Sul
  codice di prima passano 14 su 42, 6 su 31 e 9 su 20.

### La griglia: giorni divisi e nomi interi (22 dicembre 2026): fatto

Dall'iPhone, con due e tre giorni affiancati: i giorni non si distinguevano,
scorrendo non si sapeva più di che giorno era una colonna, i nomi erano
«Fujiyos…», «Disney…» e un «Pranzo» a metà con mezzo riquadro vuoto sotto,
«non necessario ✕» copriva i minuti dello spostamento, e un viaggio concluso
proponeva «Sposta a sabato». Com'è adesso sta in `CLAUDE.md` («La griglia:
giorni divisi e nomi interi»); qui quello che si è scoperto.

- **Il foglio di stile da solo non ci arriva.** Con un giorno il nome stava
  su una riga sola coi puntini, qualunque fosse l'altezza; con più giorni due
  righe, spezzate dove capitava (`overflow-wrap:anywhere`) e tagliate dove
  il riquadro finiva. Quante righe ci stanno, se una parola ci sta per il
  largo, cosa togliere per primo: il CSS non lo sa dire. Le container query
  sì, in parte, ma ogni riquadro diventerebbe un contenitore che si misura
  da solo, cioè proprio quello che in Safari fa saltare la pagina in cima
  (vedi «Il Programma resta fermo»). Quindi le parole si misurano, tutte
  insieme e una volta sola, e ogni riquadro sceglie la strada che perde meno
  (`ttAdatta`: ogni rinuncia ha un costo).
- **Mai misurare un riquadro a schermo.** Dopo una modifica le schede
  scorrono al posto nuovo in 200 ms, larghezza compresa: misurandole lì la
  scritta si adattava alla misura di prima, e restava sbagliata. Le misure
  vengono dai numeri del disegno.
- **Le parole si misurano una per una** (`inline-block`): in fila Chrome le
  modella insieme, e mezzo pixel di differenza bastava a mandare a capo una
  parola che a schermo ci stava, o a tagliarne una.
- **In piedi solo quando serve.** «Fujiyoshida» a 12 px è larga 68: con tre
  giorni e due tappe insieme la colonna su un iPhone ne ha 48. L'altezza
  c'è (ottocento pixel), quindi il nome si legge in piedi, dall'alto in
  basso. Restano i puntini solo per una parola troppo lunga in un riquadro
  stretto *e* basso (tre giorni affiancati, un'ora, una colonna divisa).
- **Trovato e sistemato per strada**: una tappa prima delle 06:00 (il ramen
  alle 00:30) si disegnava sopra la griglia, addosso ai tasti: adesso la
  griglia comincia dalla sua ora; quando due gruppi si ritrovano c'era il
  tragitto di uno solo, adesso ce n'è uno per gruppo; dentro una tappa la
  targhetta della strada copriva il nome dell'attività, e due attività alla
  stessa ora stavano una sopra l'altra.
- `test/prova-griglia.js` (WebKit come un iPhone, e Chromium).

### La giornata intera e le tappe affiancate (22 dicembre 2026): fatto

Dall'iPhone, domenica 9 del Giappone: Fujiyoshida 07:00–21:00 in quattro e
Disneysea 09:30–21:00 in due. Nell'elenco stavano una sotto l'altra, come se
si facessero di fila. Adesso stanno affiancate come nella griglia, ognuna con
l'orario, il nome intero e chi partecipa, e a sinistra le ore vanno da 00 a
24. Com'è fatto sta in `CLAUDE.md` («La giornata intera e le tappe
affiancate»); qui quello che si è deciso e quello che si è scoperto.

- **Una fascia è una griglia CSS sola**, con una riga per ogni taglio della
  giornata (le ore intere, e quando ogni tappa comincia e finisce), alta
  almeno in proporzione al tempo. Le schede stanno sulle righe delle loro
  ore, quindi si allineano da sole con le cifre a sinistra e fra loro: due
  colonne indipendenti, ognuna alta quanto quello che dice, non ci
  riuscivano. Le colonne prendono le righe della fascia con `subgrid`
  (Safari dal 16, Chrome dal 117); dove non c'è restano le altezze minime.
- **Dove è una colonna sola non cambia niente**: con le ore a sinistra ogni
  scheda porta il suo orario, che prima stava nella colonna delle ore.
- **I tragitti separati** hanno chiesto un dato nuovo, facoltativo, sulla
  tappa d'arrivo: `arrivi`. Prima il mezzo per arrivare a una tappa era uno
  (`segTravelMode`) e dall'alloggio uno per giorno (`hotelSegTravelMode`):
  cambiandolo a chi andava a Fujiyoshida cambiava anche a chi andava a
  Disneysea. I viaggi di prima restano com'erano (con una strada sola si
  scrive dove si scriveva), e il database non si tocca: le tappe stanno nel
  viaggio. La strada del secondo gruppo prima non entrava nel totale del
  giorno, e la scheda del posto non ne diceva il «Come ci arrivi».
- **Una riga libera propone un'ora sola**, e si cambia nel foglio. Di giorno
  è la prima libera. Della notte che apre la giornata («00–07») nessuno
  vuole le 00:00: è l'ultima prima della prima tappa, al massimo le 9.
- **Trovato e sistemato per strada**: una tappa trascinata nelle ore di
  quella di un altro gruppo ne diventava «parte» e spariva dalla sua colonna
  (adesso entra solo se chi la fa è lì); una tappa trascinata fino a
  mezzanotte prendeva «24:00», che il campo dell'ora non sa scrivere, e
  aprendo «Modifica» perdeva la fine; scorrendo col dito una fila che scorre
  di lato (i tasti beige, le tappe affiancate) si cambiava giorno;
  «Meteo ›» nella testata andava a capo.
- `test/prova-affiancate.js` (WebKit come un iPhone, e Chromium).

### Il Programma resta fermo (22 dicembre 2026): fatto

Dal telefono: allungando «Uniqlo Ginza» sopra «Itoya Hontren» la pagina
saltava in cima, e l'avviso della sovrapposizione copriva la testata. Le
regole di adesso stanno in CLAUDE.md («Il Programma resta fermo»).

- **La causa è Safari, non una regola dell'app.** Il sospetto era che dopo
  il salvataggio ripartisse «viaggio concluso, si apre in cima»: no, dopo una
  modifica non riparte, e una spia sullo scorrimento dice che nessun codice
  lo tocca. `.tt-sheet` e `#homeHero` sono contenitori che si misurano da
  soli (`container-type: inline-size`): riscrivendo quello che c'è dentro,
  WebKit li misura una volta prima di disegnare il contenuto nuovo, la
  pagina per un attimo è corta, lo scorrimento torna a zero e a zero resta.
  Misurato in WebKit 26 come un iPhone, nel fotogramma in cui il dito si
  alza: da 314 a 0 in Griglia, da 302 a 0 con tre giorni, da 408 a 0 in
  Elenco, da 200 a 0 in Oggi. **La sovrapposizione non c'entrava**: saltava
  a ogni spostamento, «Annulla», mezzo cambiato, tempo di percorso arrivato
  dopo. Con una tappa accavallata si notava di più, per l'avviso.
- **Chromium non lo fa**, e le prove giravano lì: `prova-dove-si-apre`
  guardava in WebKit l'apertura, non le modifiche.
- **Il rimedio** (`senzaSalto`): il contenitore tiene la sua altezza finché
  il contenuto nuovo non è misurato. Tenere quella del solo `#ttBody` non
  basta (saltava ancora), e rimettere lo scorrimento dopo si vedeva: un
  fotogramma in cima.
- **L'altro spostamento, di 10 px.** Una schermata entra salendo di 10 px, e
  Safari ci ancora lo scorrimento: chi scorreva in quel momento si trovava la
  pagina a 190, o a 210, invece che a 200 (visto su GitHub una volta su
  dodici, poi rifatto apposta: tre volte su tre se intanto la schermata si
  ridisegna). Finché dura l'entrata l'ancoraggio è spento, dentro
  l'animazione stessa (`fade`, `overflow-anchor:none`).
- **Trovati per strada, e corretti**: una tappa tolta dalla sua scheda, o
  cambiata da un compagno, restava nella giornata aperta finché non si
  usciva; un compagno che cambiava il viaggio mentre il dito teneva una
  tappa faceva perdere lo spostamento; spostando una tappa in un altro
  giorno quel giorno si apriva in cima, con la tappa 1.200 px più giù;
  spostata la prima tappa due ore dopo, la griglia ripartiva più tardi e
  tutta la giornata saliva; toccando il tredicesimo giorno la fila tornava
  ai primi; senza meteo la temperatura restava un tasto vuoto, senza nome
  per VoiceOver; **«Elimina questo giorno» lasciava lo schermo vuoto**.

### Il libro non toglie la casella a chi scrive (22 dicembre 2026): fatto

Una prova rossa su `main`, una volta su molte (`prova-sessione` 3: «con la
scritta appena cambiata», la frase persa e il libro riaperto alla pagina
giusta). Non era la prova: aprendo il libro le sagome dei paesi arrivano un
attimo dopo, e il foglio della pagina si rifaceva tutto, casella compresa.
Chi stava scrivendo perdeva il fuoco: la tastiera si chiude, e le lettere
battute in quel momento non finiscono da nessuna parte. Rifatto apposta (un
ridisegno fra il fuoco e la scrittura), succedeva sempre. Adesso, con una
casella in mano, si rifà solo l'anteprima, e il foglio intero 600 ms dopo
averla lasciata: subito si mangiava il tocco sul tasto appena premuto.
`test/prova-fotolibro.js` 3.

### Il Programma come elenco a linea del tempo (14 dicembre 2026): fatto

Il design era approvato senza anteprima. La giornata si guarda come un
elenco: le ore a sinistra, la linea d'oro coi pallini, le schede col colore
del tipo, e fra una scheda e l'altra il mezzo e il tempo. La griglia oraria
resta dietro «Griglia», con tutte le sue funzioni. Le scelte, e le cose
scoperte:

- **La griglia non perde niente.** Riquadri da trascinare e da allungare, le
  persone in parallelo, «Annulla», e in più «1 | 2 | 3» giorni affiancati
  (le ore alla stessa altezza in tutte le colonne). La scelta fra Elenco e
  Griglia, i giorni affiancati e la mappa del telefono stanno in
  `app.settings` (`ttVista`, `ttGiorni`, `ttMappa`), ma fuori da
  `IMP_CHIAVI`: sono del telefono, come la lingua. Le prove che guardano la
  griglia (undo, giornata, stile, carattere, schermi grandi…) adesso la
  scelgono (`ttVista:'griglia'`); prova-elenco prova l'elenco.
- **«Annulla» è diventato una barra** (`#ttUndoBar`) che dice cosa è
  cambiato («Colosseo spostata alle 11:00 · Annulla»): la stessa per la
  griglia e per l'elenco, e vale per l'ultima modifica della giornata che
  si guarda.
- **Spostare tenendo premuto** nell'elenco usava la stessa pressione lunga
  della griglia: la scheda si sollevava inclinata, «Rilascia qui» segnava
  dove sarebbe andata, e l'ora si ricalcolava da sola. Dal 23 dicembre non è
  più così: vedi «L'elenco fa tutto quello che fa la griglia».
- **Sul telefono la mappa c'è solo col tasto «Mappa».** L'elenco è già
  lungo, e una mappa in cima lo spingeva sotto la barra; nel Programma
  largo (600 px di spazio) la mappa sta sempre a destra, e il tasto non
  c'è.
- **La metro più vicina** è una domanda a Overpass per giornata, dal ponte
  (come «cosa c'è vicino»: il ponte la ammette solo se è fatta come deve,
  `domanda.mjs`), coi quadretti di circa 200 metri delle tappe. Solo
  stazioni entro 600 m, tenute un mese sul telefono (`geppgo2_metro`). Il
  nome nella lingua dell'app, se no in inglese quando l'originale è in un
  altro alfabeto («Asakusa», non «浅草»). Privacy aggiornata nelle cinque
  lingue: nessun servizio nuovo.
- **I colori dei tipi** (`--pl-*`): il colore pieno fa il bordo sinistro, il
  quadretto è lo stesso colore chiarissimo, e icona e pallino prendono la
  tinta più scura (`--pl-*-i`), che sul panna e sull'ardesia regge 3:1. Nel
  tema scuro schede ardesia sul blu notte, l'oro più chiaro.
- **Le etichette sotto il nome sono alte 28**, e il tocco arriva a 44 con
  l'area invisibile: quando vanno a capo stanno a 16 l'una dall'altra,
  perché le aree di due righe non si pestino.
- **«+ Aggiungi» del Programma** apre «Aggiungi al giorno» con le sette voci
  chieste; le voci di prima stanno sotto «Altro». La Home chiede ancora
  «Cosa aggiungi?».
- Le prove: `test/prova-elenco.js` (dieci gruppi), col Giappone di
  `test/viaggio-programma.js` (15 giorni, sei persone, tre alloggi, nove
  tappe al giorno). Sul codice di prima non parte: `#ttVistaElenco` non
  c'è.
- **Trovato strada facendo: i dati cambiavano da soli dopo l'avvio.** Il
  controllo dei tetti di spesa (`controllaTetti`, 400 ms dopo ogni disegno)
  scriveva in `app.tettiAvvisi` un `{}` vuoto per ogni viaggio aperto anche
  senza niente da dire. Su GitHub, quando un disegno in più lo spostava
  dopo, il punto di ripristino dell'importazione non era più il viaggio di
  prima (importa 10, «2 punti» e nessuno uguale). Adesso scrive solo un
  avviso partito. Regola: un controllo che non ha niente da dire non tocca
  i dati.
- **Trovato strada facendo: la mappa di Oggi si disegnava anche nascosta.**
  Su GitHub, dopo il lavoro 3, una pagina ogni tanto restava ferma da 30 a
  96 secondi all'avvio (navigazione 2, dove-si-apre, budget-mappa 9). Non
  era la pagina: era il processo grafico del browser, coi quattro fili di
  SwiftShader (il disegnatore senza scheda grafica di Chromium) al 100%, e
  la pagina nuova aspettava lui per avere la sua mappa. In locale non
  succedeva perché qui Chromium usa un SwiftShader rifatto e più veloce
  (`CHROMIUM_WEBGL_RENDERER=swiftshader` rimette quello di GitHub, e con
  due fili che consumano il processore si riproduce tre volte su tre). La
  causa, con gdb e strace sul processo grafico fermo e coi conti dei
  disegni: la mappa di Oggi resta viva mentre si guardano le altre
  schermate, e a ogni disegno della Home `homeMapSelect` la faceva
  scivolare verso la tappa in mano (sul riquadro nascosto la striscia
  misura zero e ogni tappa sembra fuori). Col globo ogni spostamento si
  porta dietro la misura dell'errore di MapLibre: un disegno sul processo
  grafico e la risposta letta qualche fotogramma dopo, e finché non torna
  la mappa si ridisegna a ogni fotogramma. Risultato: 70-80 disegni al
  secondo di una mappa nascosta (navigazione 2 cambia 99 schermate), il
  lavoro si ammucchiava, e chiusa la pagina il processo grafico doveva
  finirlo prima di dare la mappa alla pagina dopo. C'era già dal ridisegno
  di Oggi (#281): il lavoro 3 ha solo cambiato i tempi delle parti su
  GitHub. Adesso una mappa nascosta non si muove (`homeMapSelect` guarda
  che il riquadro si veda) e non disegna (`nuovaMappa`: col riquadro 0×0
  `triggerRepaint` si ricorda del fotogramma, che arriva quando la mappa
  torna a vista). Sul telefono è batteria risparmiata. Prova:
  `prova-mappe.js` 8 (sul codice di prima 124 disegni da nascosta, e la
  mappa si spostava); navigazione 1 e 2 col disegnatore di GitHub e la
  macchina carica: prima ferma 40 secondi, adesso al verde in 50 secondi.
- **Trovato strada facendo: le prove del libro a volte misuravano la
  miniatura.** `prova-nitide` 5 è fallita una volta su GitHub con «blob
  480 px per 470 punti × 3». Le prove aspettano che `libroMeglioInCorso` si
  vuoti, ma `libroRiempi` ci metteva ogni foto solo dopo averne aspettata
  la miniatura: in quel momento l'insieme era vuoto, e la prova misurava la
  miniatura prima che la foto giusta fosse chiesta. Adesso il giro intero
  ci sta dentro da subito e se ne va quando le sue foto sono arrivate.
  Prova: `prova-fotolibro.js` 4, con la miniatura trattenuta (sul codice di
  prima l'insieme resta vuoto).
  (Il 23 dicembre è successo di nuovo, e lì la colpa era della prova: il libro
  si apre disegnando al fotogramma dopo, e con la macchina carica si guardava
  l'insieme prima che la pagina ci fosse. Adesso aspetta la pagina.)

### Il Programma si apre nel punto giusto (13 dicembre 2026, terzo giro): fatto

Nel Giappone 26 (concluso, quindici giorni, tante tappe) il Programma si
apriva ancora a metà pagina, dopo due correzioni (la pagina che ereditava
lo scorrimento della Home, poi la griglia che partiva dalle 06:00).

- **La causa vera**: la regola «in cima, ma se la barra in basso taglia la
  prima tappa si scende quanto basta a vederla intera». In una giornata vera
  sopra la griglia ci sono la mappa, i quattro tasti, le foto del giorno, il
  meteo, le tappe senza orario e i tragitti dall'alloggio: la prima tappa
  stava sempre sotto la barra, e la pagina si apriva scorsa di cento-
  trecento pixel, la mappa e i tasti via, la giornata a metà. Con un viaggio
  piccolo (quello delle prove) la prima tappa ci stava, e le prove non lo
  vedevano. Due guasti vicini: un viaggio concluso a mano andava lo stesso
  sulla tappa di adesso, se oggi era un suo giorno; e dopo aver salvato una
  tappa la pagina si riapriva da capo (tornava su). Niente teneva fermo il
  punto scelto mentre arrivavano foto, mappa e meteo.
- **Le prove**: `test/prova-dove-si-apre.js`, un viaggio come il Giappone 26
  in WebKit come un iPhone, con una spia che guarda lo scorrimento a ogni
  fotogramma per 3,5 secondi e dice chi lo sposta (la pila). Sul codice di
  prima 3 su 13 (in Chromium: WebKit qui non c'è, gira su GitHub):
  concluso scorso di 107 px (`ttApriDoveServe`, la riga del
  «quanto basta»), un altro giorno 213, il viaggio concluso a mano 804 (la
  tappa delle 10:30), dopo il salvataggio da 1145 a 169. Ripristino dello
  scorrimento del browser, scroll-snap, overflow-anchor, scrollIntoView del
  selettore dei giorni e pagina salvata non c'entrano: ogni spostamento che
  la spia vede ha come autore `ttApriDoveServe` (o `openDay` dopo il
  salvataggio).
- **La regola**: viaggio concluso o futuro, un altro giorno, oggi a giornata
  finita: in cima, sempre. Solo oggi, in un viaggio in corso, sulla tappa in
  corso o sulla prossima. Lo stesso giorno riaperto col Programma davanti
  (dopo una modifica) resta dov'era; si riapplica la regola solo entrando
  (`openDay(i,{apri:true})` da `openTimetable`) o cambiando giorno.
- **Tenere fermo il punto** (`ttTieni`): per quattro secondi, finché non si
  tocca, si scorre o si usa la tastiera, la pagina resta dove l'apertura
  l'ha messa. Il conto si rifà a ogni cambio della pagina (un
  MutationObserver, che risponde prima del fotogramma dopo: con il solo
  ResizeObserver la tappa di oggi saltava di 62 px per un fotogramma quando
  arrivavano le foto del giorno) e a ogni cambio di misura (ResizeObserver).
  Il tempo è un setTimeout, non l'ora del telefono: le prove la fermano.
- **Si corregge solo quello che sposta la pagina da solo.** La prima
  versione ascoltava anche lo scorrimento e rimetteva la pagina al suo
  punto ogni volta: chi la portava altrove apposta (un tasto che va a una
  tappa, `scrollIntoView`, le prove che scorrono per guardare una sezione)
  veniva riportato indietro. Su GitHub lo dicevano prova-carattere 5 e 6
  (il tratto d'oro e il respiro del Programma misurati con la pagina tornata
  in cima) e prova-installazione 2 (la citazione della mappa della giornata,
  portata a schermo e subito tolta). Adesso la protezione ricorda lo
  scorrimento che ha messo lei: se ne trova un altro, qualcuno ha spostato
  la pagina, e lascia. Le prove non hanno avuto bisogno di ritocchi.
- In WebKit come un iPhone la rotellina di Playwright non c'è («not
  supported in mobile WebKit»): chi scorre, nella prova, è un dito che si
  posa (pointerdown, touchstart) e poi la pagina che scorre.
- **Le scritte d'inchiostro su nero** (prova-stile 8, solo su GitHub, a
  «a raccolta»: «GIAPPONE · GIORNO 1 DI 4» a 1,21:1). Non era lo
  scorrimento: la prova dei contrasti, per fotografare il fondo, rende
  trasparenti tutte le scritte per un attimo, e se in quell'attimo
  `tingiPagina` rifaceva il conto (un fotogramma dopo un cambio della
  pagina, più probabile dove le prove girano lente) la sonda dei colori
  leggeva tutto trasparente, cioè nero: fondo nero e scritta
  d'inchiostro, rimasti lì fino alla schermata dopo. `tingiCielo` aveva
  già la guardia (se il bianco non si legge bianco, si lascia stare);
  adesso ce l'ha anche `tingiPagina`. Nell'uso vero non succede, ma la
  misura deve guardare quello che vede chi usa l'app. prova-navigazione
  2: sul codice di prima le stesse cinque scritte su nero, su quello
  nuovo le tinte restano quelle di prima.
- **Il browser che sposta la pagina per conto suo** (su GitHub, in WebKit,
  una volta su due: la tappa delle 10:30 si spostava di 10 px, e lo
  scorrimento passava da 804 a 866 e poi a 856 senza che nessun codice lo
  toccasse). È l'ancoraggio dello scorrimento: quando sopra quello che si
  guarda arriva qualcosa (la striscia delle foto del giorno, 62 px),
  Chromium e WebKit spostano lo scorrimento da soli perché la vista resti
  ferma. La protezione dell'app (`ttTieni`) vedeva lo scorrimento diverso
  da quello messo da lei, pensava a qualcuno che aveva spostato la pagina
  apposta, e lasciava. Quello che arrivava dopo, mentre la pagina entra
  (i browser lì non ancorano, la pagina si sta muovendo), restava senza
  correzione; WebKit invece ancorava anche la salita della pagina, 10 px.
  Adesso, finché l'app tiene il punto, lo scorrimento ha `overflow-anchor:
  none`, e a correggere è solo lei; finita la tenuta, l'ancoraggio torna.
  prova-dove-si-apre 4 ha il caso a comando (un blocco alto come le foto
  che arriva 120 ms dopo, mentre la pagina entra): sul codice di prima la
  tappa salta di 62 px, anche in Chromium.

### Le mappe ordinate anche da lontano (13 dicembre 2026): fatto

Nel Giappone 26, giorno 2, allontanando la mappa fino al globo i
segnaposto numerati, i cartellini dei mezzi, il letto dell'alloggio e la
riga «6 in viaggio» coi tondi delle persone stavano uno sopra l'altro. Ora
da lontano le tappe vicine fanno un gruppo col numero («9 tappe», col letto
se dentro c'è l'alloggio), che al tocco avvicina; niente sta sotto quello
che sta sopra la mappa. Come funziona sta in CLAUDE.md («Le mappe»); qui le
scelte e le cose scoperte.

- **Un blocco solo per le tre mappe** («I GRUPPI SULLA MAPPA»): Oggi, il
  Programma e Tutto il viaggio facevano ognuna a modo suo (Oggi scostava i
  segni senza mai unirli, il Programma niente, Tutto il viaggio unirli in
  un tondo senza contare gli alberghi). Ora le voci (tappe e alloggi) vanno
  in `mappaGruppi`, che le unisce quando si coprono, e `mappaMostra` mette a
  vista i singoli e i gruppi.
- **In Oggi e nel Programma prima si scosta, poi si unisce**: a quella
  distanza due tappe a seicento metri sono due tondi che si toccano, e
  unirle subito faceva sparire la giornata in un «2 tappe» anche da vicino.
  Si uniscono solo quelle che si coprirebbero molto (`vicini`), poi
  `mappaSgombra` scosta le altre, e chi resta sopra un altro o finirebbe
  lontano dal suo posto (`scosta`) va in gruppo. Fino a tre tappe nello
  stesso posto (il check-in e il suo letto) restano separate: un «1 tappa»
  col letto si capiva peggio.
- **La misura vera del segno**: la larghezza di un gruppo si stima prima
  che esista (la scritta misurata su una tela), e due gruppi vicini a volte
  si toccavano di un pixel (la prova 1 una volta su tre: «3 tappe × 3
  tappe»). Ora il segno appena nato si misura e, se è più largo della
  stima, il conto si rifà subito (`mappaOrdina`); quando arriva Fraunces le
  misure si rifanno.
- **Sotto i comandi si nasconde, ma l'inquadratura li evita**: un segno
  sotto la citazione o un tasto si nasconde (mezzo coperto sembrava un
  errore). Nascondere da solo però toglieva tappe a mappa appena aperta
  (prova-budget-mappa 7: Todaiji in basso, sotto la citazione). Ora
  `cameraLibera` prova le inquadrature su una copia della camera, lasciando
  libero il lato di ogni comando solo se sotto ci finisce qualcosa, e
  sceglie quella coi punti più grandi: nella mappa bassa del Programma, con
  «Tutto il viaggio» in alto a destra e la posizione in basso, la giornata
  si sposta a sinistra invece di rimpicciolire.
- **Il tocco su un gruppo nella mappa bassa del Programma**: inquadrare le
  sue tappe in 130 px allontanava invece di avvicinare. Se l'inquadratura
  non avvicina, si va due passi verso il gruppo; l'elenco solo nello stesso
  posto o allo zoom massimo.
- **La riga «6 in viaggio» conta per quello che ha dentro**: una scritta
  corta lascia libera la sua riga (`rettoVero`).
- **Quello che sta sopra cambia dopo l'inquadratura.** La mappa nasce
  prima che arrivi lo stile di Esri, con la citazione corta («©
  OpenStreetMap»); quando arriva, la citazione diventa «Powered by Esri · ©
  OpenStreetMap · Fonti» e può coprire una tappa che l'inquadratura aveva
  messo libera, a destra di quella corta. Adesso l'inquadratura fatta
  dall'app resta sua finché nessuno (la persona o l'app) sposta la mappa, e
  si rifà quando cambiano la citazione, l'avviso o la misura
  (`reinquadra`, `reinquadraPresto`). prova-gruppi 7 lo prova con lo stile
  che arriva due secondi e mezzo dopo; sul codice di prima la tappa resta
  sotto la citazione.
- **La scheda di un segnaposto saltava sotto e tornava su** (trovato su
  GitHub, una volta su due: prova-pdf-calendario 1, la crocetta della
  scheda sopra «Fonti»; qui sempre, con la macchina carica). MapLibre
  sceglie a ogni movimento se mettere la scheda sopra o sotto il
  segnaposto, e la prima volta la misura senza la punta, 20 px in meno
  (finché non ha la classe del lato, la scheda è una riga e la punta le sta
  accanto). Nella mappa della giornata, alta 130 px, la scheda si apriva
  sopra; al primo fotogramma dello spostamento che le fa posto (`aggiusta`)
  MapLibre la rimisurava intera e la metteva sotto, sopra la citazione, e a
  spostamento finito di nuovo sopra: per un attimo, lungo quanto la
  macchina è lenta, la crocetta stava sopra «Fonti». Adesso il lato resta
  quello dell'apertura (`fermaLato` in `schedaMappa`) e torna a sceglierlo
  MapLibre solo quando la mappa la muove il dito. prova-mappe 1 segna il
  lato a ogni cambio: sul codice di prima sopra, sotto, sopra, ogni volta.

### La ricerca degli indirizzi (22 dicembre 2026): fatto

Dal telefono: «Via capitano grandi 5 bormio» nel foglio dell'alloggio dava
«Non lo trovo». Come funziona adesso sta in CLAUDE.md («La ricerca degli
indirizzi»).

- **La causa: quella via su OpenStreetMap non c'è.** Chiesta dal vivo ai due
  servizi (22 dicembre): né com'era scritta, né col nome ufficiale «Via
  Capitano Giuseppe Grandi 5, 23032 Bormio», né senza numero o senza CAP.
  Il sospetto era che i nomi parziali non andassero: vanno, «via peccedi 5
  bormio» trova «Via Don Evaristo Peccedi» su tutti e due. Quelli che non
  andavano erano gli errori di battitura (Nominatim non li regge, Photon sì).
- **Ma l'app ci metteva del suo.** Senza una virgola non cercava mai il
  paese, quindi diceva «Non lo trovo» e basta; un errore di rete diceva la
  stessa cosa; e tutte le domande a Photon partivano con `lang=it`, che
  Photon rifiuta con un 400: il ripiego su Photon e i suggerimenti delle
  città non avevano mai funzionato, e nessuno se n'era accorto perché le
  prove rispondevano al posto suo senza guardare la lingua. Ora il finto
  risponde 400 come il vero.
- **Photon risponde sempre qualcosa**, anche a mille chilometri: per «via
  capitano grandi bormio» dava Via Achille Grandi in Sardegna e un palazzo
  in Brasile, per «grandi» Grandin, nel Nord Dakota. Senza `combacia`, che
  tiene solo quello che ha dentro le parole cercate, i suggerimenti
  sarebbero stati peggio di niente.
- **Il paese si indovina senza inventarlo**: è quello dopo il numero o dopo
  una virgola, se no le ultime due parole, e si accetta solo se tutto il suo
  nome è nel testo.
- **La ricerca finale è più svelta di prima** quando non trova: 1,1 secondi
  invece di 2,2 per un nome che non c'è, 3,3 invece di 5,5 per l'indirizzo
  di Bormio (coi servizi finti, quindi solo l'attesa fra una domanda e
  l'altra). La stessa domanda non si fa due volte.
- **Una tappa con un indirizzo che non si trova lo perdeva**: ora resta in
  `a.address`. E «Salva» toccato prima di «Cerca» cerca da solo.

### Gli alloggi, due rifiniture (14 dicembre 2026): fatto

Il tipo dalla mail di conferma, e l'indirizzo scritto a mano dove la mappa
non ha la via. Come funziona sta in CLAUDE.md («Gli alloggi»).

- **Il tipo dalla mail** (`tipoAlloggioDaTesto`): prima il nome della
  struttura, poi quello che dice l'assistente, poi le parole della mail
  contate per tipo (a pari merito l'hotel). I falsi amici trovati
  scrivendo le prove: «B&B» è anche la tariffa con la colazione di un
  albergo («Room: Double, B&B rate») e una catena di alberghi («B&B
  HOTEL Lisboa»), quindi nel testo vale solo davanti a un nome; «Villa» e
  «Casa» da sole nel nome no, tanti alberghi si chiamano così («Casa do
  Rio» la riconosce solo l'assistente); «amici» dall'assistente non vale,
  una mail di conferma non viene da un amico. L'anteprima della mail ha la
  tendina «Tipo», per cambiarlo prima di salvare. prova-alloggi 10: tredici
  casi in cinque lingue.
- **L'indirizzo a mano**: dove gli indirizzi del quadretto mancano
  (campagna, baite, mezzo Giappone) la via del punto resta vuota, e prima
  il foglio diceva di scriverla nel nome. Ora compare «Indirizzo a mano»:
  quello che si scrive è la via (`via`, con `viaMano`), davanti a quartiere
  e città, e la posizione resta il punto scelto; un punto nuovo lo
  svuotava, dal 22 dicembre resta. prova-alloggi 11.
- **Anche da Excel** (`impAlloggioDi`): l'importazione faceva sempre un
  Hotel, e una riga «Check-in» col solo indirizzo diventava un hotel di
  nome «Check-in». Ora il tipo viene dalla colonna «Tipo» (la parola della
  colonna vale più del nome; se dice solo «Alloggio», decide il nome) e
  quella riga fa un alloggio senza nome, «Casa · Rua da Rosa 123». Serviva
  anche al viaggio di prova di Lisbona (`docs/viaggio-di-prova.xlsx`).
  prova-alloggi 12: sul codice di prima 2 su 5 (la casa non era nemmeno un
  alloggio).

### Gli alloggi: hotel, case e altro (10 dicembre 2026): fatto

Ogni notte del viaggio ha il suo alloggio, di qualsiasi tipo (Hotel, Casa o
appartamento, B&B, Ostello, Campeggio, Da amici o parenti, Altro), anche
senza un nome: basta l'indirizzo. Si aggiunge dal Programma («+ Aggiungi ›
Alloggio») e da Prenotazioni › Alloggi (era «Hotel»). Come funziona sta in
CLAUDE.md («Gli alloggi»); qui le scelte e le cose scoperte facendolo.

- **Le scelte, col via del 9 dicembre**: le notti di un alloggio sono
  sempre di seguito (restano `checkIn` e `checkOut`, che leggono il PDF, il
  calendario e i telefoni non ancora aggiornati); «Lascia» con le notti
  libere in due pezzi fa due alloggi uguali; senza ore il check-in va alle
  15:00 e il check-out alle 10:00, come prima; la categoria delle spese
  resta `Hotel` e si legge «Alloggio»; la ricerca dell'albergo per nome è
  entrata nel foglio, nel campo «Dove».
- **Niente si riscrive**: il tipo che manca lo legge `tipoAlloggio` come
  Hotel. Scriverlo in ogni alberghetto di prima, all'avvio, avrebbe fatto
  rimandare al cloud tutti i viaggi da ogni telefono aggiornato (prova 4).
- **Le tappe si cambiano al loro posto**: prima, salvando un albergo, le
  sue tappe si cancellavano e si rifacevano alle ore di serie: il check-in
  spostato a mano alle 16:30 tornava alle 15:00, e con due telefoni la
  tappa cancellata da uno e rifatta dall'altro con un id nuovo diventava un
  doppione. Ora `alTappe` tiene lo stesso id e cambia solo quello che è
  cambiato.
- **Due telefoni, la tappa spostata in due giorni** (trovato dalla prova
  6): spostare il check-out a un altro giorno non è una cancellazione. Le
  giornate si uniscono giorno per giorno, e l'unione vedeva la stessa tappa
  nel giorno vecchio (dal telefono che non l'aveva spostata) e nel nuovo, e
  le teneva tutte e due. `alloggiRiparaTappe`, dopo l'unione, tiene una
  tappa sola per alloggio e per ruolo, nel giorno giusto (a parità quella
  con l'id più piccolo: la stessa scelta sui due telefoni, così non si
  rimbalzano), e non ne crea mai: due telefoni ne creerebbero due diverse.
- **La via di un punto sulla mappa** (trovato rileggendo il ponte): dal
  telefono una posizione esce solo arrotondata a 0,002 gradi (circa 220 ×
  160 metri a Milano), e il ponte rifiuta le altre. Il «che via c'è qui» di
  Nominatim, chiesto sul punto arrotondato, dava la via di un isolato vicino
  e un civico quasi sempre sbagliato: «Casa · Via Dante 21» per una casa in
  Via Roma. Ora la via viene dagli indirizzi del quadretto (Overpass, dal
  ponte, come le ricerche qui intorno), e il più vicino al punto vero lo
  sceglie il telefono, entro 60 metri (`viaVicina`); se non ce n'è, niente
  via e il foglio lo dice. Le prove della prima versione non lo vedevano: il
  Nominatim finto dava una via per qualunque punto. Ora un Overpass finto ha
  gli indirizzi a griglia, col civico che dice dove stanno (prova 1).
- **Il link col solo nome**: nel foglio dell'hotel di prima un posto
  trovato col nome scritto nel link restava «approssimativo». Nella prima
  versione del foglio nuovo il link si prendeva da solo come esatto: ora
  resta approssimativo e l'app lo dice (prova-installazione 7).
- **Un alloggio per notte anche da fuori**: la mail di conferma, se le sue
  notti hanno già un alloggio, apre il foglio già riempito con la domanda
  (prima ne faceva un secondo sulla stessa notte); la lista dell'assistente
  lascia le notti a chi le aveva, come «Lascia», e lo dice: spesso è lo
  stesso albergo scritto in un altro modo, e un doppione non serve.
- **Le parole del calendario**: la funzione `calendario` non legge il
  dizionario dell'app, quindi i nomi dei tipi stanno scritti due volte. Una
  prova li confronta (prova 5): «Altro» era «Place to stay» e «Logement»
  nel calendario, «Accommodation» e «Hébergement» nell'app.
- **Le notti nel foglio vanno a capo**: in una fila che scorre di lato una
  notte fuori vista non si sceglie senza scorrere, e a 320 px sette notti
  non ci stanno. Nella striscia di Alloggi la fila scorre ancora: è il
  selettore dei giorni di tutta l'app.
- **Le funzioni non si pubblicavano più** (trovato all'unione, 10
  dicembre): dalla CLI 3 di Supabase `functions deploy` chiede una
  conferma, e su GitHub nessuno risponde: si fermava con «Nothing was
  changed», e la funzione del calendario online restava quella di prima
  (l'ultima pubblicazione riuscita era del 20 ottobre). In `funzioni.yml`
  c'è ora `--yes`. `--project-ref` è deprecato e sparirà con la CLI 4
  («version: latest» la prenderà da sola): allora diventa `--remote=<ref>`.
- **Dalla Home** (12 dicembre, chiesto dal telefono): «+ Aggiungi» accanto
  a «La giornata» apriva dritto la nuova attività, e l'alloggio dalla Home
  non si trovava. Ora chiede «Cosa aggiungi?» nello stesso pannello del
  Programma: «Nuova attività» (il giorno guardato) o «Alloggio» (la notte
  di quel giorno). La scheda «Aggiungi la prima tappa» del giorno vuoto
  resta dritta all'attività, perché lo dice (prova-alloggi 9).
- **Cosa resta, se servirà**: un viaggio senza notti (in giornata) non ha
  alloggi, e il foglio lo dice; «Da amici o parenti» ha il costo come gli
  altri, anche se di solito non serve. (La mail che faceva sempre un Hotel
  è sistemata: vedi «Gli alloggi, due rifiniture».)

### I colori dalla foto di copertina (14 dicembre 2026): fatto

«La tua foto» prende i colori d'accento delle pagine dentro dalla sua foto
di copertina, come l'anteprima (il cielo sopra il Fuji e il rosso della
pagoda): il cielo in cima ai giorni senza meteo, la striscia sopra le pagine
di foto, lo scotch dei foglietti e gli adesivi. Blocco «I COLORI DALLA FOTO
DI COPERTINA».

- **Due tinte, scelte in due modi.** La fredda (dai verdi ai viola) è
  quella che c'è di più, ogni punto pesato per quanto è colorato: il cielo,
  il mare, il bosco. La calda (dai rosa ai gialli) è la più viva, ogni punto
  pesato per la quarta potenza del suo colore: con lo stesso peso della
  fredda, su una spiaggia vinceva la sabbia (tanti punti, poco colore) e
  non la barca rossa, e un adesivo beige sulla carta panna non si vede. È la
  logica del colore «vivace» degli estrattori di tavolozze. Grigi, neri e
  bianchi non contano; una tinta che copre meno del 3% (la fredda) o
  dell'1% (la calda) non vale, e resta quella dell'anteprima. Provato sulle
  foto delle anteprime: dal Fuji il cielo a 242° e la pagoda a 27°; a
  Kiyomizu e Fushimi Inari, senza cielo, il cielo dell'anteprima.
- **Adattati in OKLab**, dove la luce si cambia senza cambiare la tinta. La
  saturazione resta da quadricromia (il cielo e i chiari non oltre quelli
  dell'anteprima, il caldo fino a 0,15): i blu e i verdi accesi dello
  schermo in stampa vengono spenti e diversi. La luce del cielo è la più
  scura con cui l'occhiello d'oro scuro (`COP.oroTesto`) si legge a 4,5:1
  dove la striscia è più scura sotto le lettere, sull'apertura e sulla
  striscia delle foto. **Il cielo dell'anteprima ci arriva a 3,6:1**: i
  colori presi dalla foto sono più chiari di lui (luce OKLab circa 0,82
  invece di 0,71). Un libro coi colori di prima o con il meteo resta com'è:
  i cieli del meteo sono quelli dell'anteprima approvata, con lo stesso
  3,6:1 per l'occhiello, e non sono stati toccati.
- **Dove stanno.** In `pag.accenti` della copertina (con `v`, la versione
  del conto: cambiando il conto si alza, e i libri li ricalcolano), così
  schermo e PDF usano gli stessi. Si calcolano nello stesso giro del velo
  (`libroCopPunti` legge la parte che si vede una volta sola), che parte
  solo da un tocco di chi fa il libro. Un libro automatico invece non
  passa mai di lì (la copertina «La tua foto» la sceglie l'app, per i
  viaggi senza posti sulla mappa, cioè il caso tipico del rullino):
  `libroAccentiSeMancano` li calcola all'apertura del libro, prima del PDF
  e per il libro di un compagno, e li salva solo nel telefono, senza
  `libroCambiato`, che avrebbe fermato l'impaginazione automatica. Se il
  libro automatico si rifà (il viaggio cambia) i colori si perdono con le
  sue pagine, e tornano alla prossima apertura.
- **La prova di confronto con l'anteprima** (`prova-interni-libro` 1 e 2)
  non deve vedere i colori calcolati dalla foto del Fuji, che non sono
  quelli scelti a mano: `viaggio-interni.js` mette nella copertina quelli
  dell'anteprima, con la versione del conto, e l'app non li ricalcola.
- **Le prove** (`prova-interni-libro` 7): tre foto dai colori noti (il mare
  con la barca rossa, il bosco con le foglie arancio, una grigia); le tinte
  entro 15°; l'occhiello misurato sui pixel della pagina disegnata (4,62–
  4,67:1 sull'apertura, 5,15–5,18 sulla striscia delle foto); il cielo in
  cima è il colore calcolato; l'inchiostro sugli adesivi; le saturazioni;
  il PDF fatto subito dopo aver tolto i colori li ha già (l'adesivo col suo
  «rg»); un libro automatico li prende all'apertura, li salva e resta
  automatico; scegliendo un'altra foto dal libro cambiano. Sul codice di
  prima la prova si ferma: i colori non si calcolano.

### Le pagine dentro il libro nello stile della copertina, nell'app (7 dicembre 2026): fatto

Tutto il libro prende lo stile della copertina, uguale all'anteprima
approvata (`anteprime/interni-libro.html`, qui sotto), nei tre formati, a
schermo e nel PDF; e le foto si mettono nel libro direttamente, dal rullino
o con la fotocamera. Come funziona sta in CLAUDE.md («Il fotolibro»); qui
le cose scoperte facendolo.

- **Com'è fatto**: blocco «GLI INTERNI NELLO STILE DELLA COPERTINA».
  Un tipo di pagina nuovo, `apertura`, e `libroInterno` che sceglie il
  disegno per stile e per pagina (apertura, pagina di fronte, pagine di
  foto, la mappa del giorno e a tutta pagina). I pezzi dell'anteprima sono
  funzioni piccole come nel generatore (`iTondo`, `iTagliando`,
  `iFotoVisto`, `iStampa`, `iConvalida`, `iCerchiata`…). Si disegna sul
  quadrato da 200 mm e si porta sugli altri formati con `iZona` (k per le
  misure, kx e ky per i punti; `Z.porta` per un pezzo disegnato attorno a
  un punto): l'A4 e il 28 × 21 tengono le parti in alto, in mezzo e in
  basso, e le righe dell'orario si allargano dove c'è posto.
- **Quanto somiglia** (prova-interni-libro 1, a quadretti di 2 mm): il
  Biglietto, il Passaporto e «La tua foto» fra 0 e 0,6%; la Mappa d'oro 0–2%
  tranne l'apertura (8%: la cartina mette le tappe dove sono, l'anteprima
  le aveva sistemate a mano); il Manifesto 0–0,2% tranne l'apertura (4%: il
  percorso del giorno lo traccia l'app) e la seconda pagina di foto (9,5%:
  la foto tagliata sulla sua misura vera). Lo stile più vicino degli altri
  è sempre sopra il 14%. Il PDF di Poppler è lo schermo al massimo allo
  0,25%.
- **La cartina della Mappa d'oro** (`libroIntPosa`): le tappe dove sono
  (equirettangolare), i gruppi stretti allargati attorno al loro centro,
  una spinta leggera fra le coppie troppo vicine, poi stirata fino a 2,4
  volte per riempire il riquadro. Spingendo le tappe solo dopo averle
  strette nel riquadro, Kasuga finiva a nord del Parco di Nara: l'ordine
  sulla carta va tenuto, si spinge prima e si stira dopo. La foto tonda sta
  attaccata alla sua tappa (quella in corso all'ora dello scatto) dove non
  copre il percorso, i nomi e il filo che la lega.
- **Due parole che si scontrano nel dizionario**: «Fine» è già «Done» (i
  tasti) e «di {1}» è già «for {1}» (il biglietto di Yuri). Sul biglietto
  del giorno senza un mezzo le etichette sono «Prima tappa» e «Ultima
  tappa»; il «di 15» sotto il numero del giorno è il pezzo dopo il numero
  della frase intera «Giorno {1} di {2}» (`libroIntDiN`), così ogni lingua
  lo dice con le sue parole («of 15», «sur 15»). E «treno 09:12» non si
  cuce: è la frase «treno {1}» (`LIBRO_MEZZI_ORA`).
- **Un guasto vecchio dell'impronta** (trovato qui): per un libro che non
  c'era ancora l'impronta finiva con «|», alla volta dopo con «|/». Il
  libro appena nato si rifaceva alla prima occasione, con pagine nuove: la
  pagina aperta nel foglio non c'era più (con le foto messe direttamente si
  vedeva subito). Ora la parte di chi è tenuto fuori è uguale anche senza
  libro (prova-interni-libro 4: sul codice di prima le pagine cambiano).
- **Le parole dei libri di prima**: un libro cambiato a mano non si rifà,
  e le sue pagine dei giorni non hanno l'apertura davanti: prendono in
  cima il giorno e la città (`libroIntConTesta`). La frase a mano e il
  foglietto scritti su una pagina che nello stile nuovo non li disegna
  vanno in una riga in corsivo in fondo alla pagina (`libroIntResto`) e
  restano in «Le scritte»; la didascalia di una foto si scrive solo dove
  lo stile la disegna (`libroDidVisibili`: non di fronte all'apertura del
  Passaporto, non a tutta pagina), e dove la disegna si vede (sotto i
  tondi della Mappa d'oro, sulle stampe di «La tua foto», sotto le foto del
  Manifesto, sui tagliandi del Biglietto).
- **Il corsivo d'oro delle note** nelle pagine dentro è un poco più scuro
  di quello dell'anteprima (`INT.oroFrase`, #896621 invece di #9C7426): le
  note piccole delle tappe (3 mm) arrivavano a 3,7:1 sulla panna, e la
  prova del contrasto del PDF (prova-fotolibro-pdf 2) le boccia sotto
  4,5:1. Quella prova guardava solo le scritte vecchie (`testo`): ora
  guarda anche le righe (`riga`, delle copertine e degli interni), i gruppi
  con la matrice, i tracciati pieni come carta e la carta dello stile (576
  scritte invece di 72), con la regola dell'app: 3:1 per le scritte da 18
  punti in su. La scritta piccola della trama del Passaporto è un disegno
  di sicurezza (`deco`), non una scritta da leggere. Le copertine restano
  col corsivo dell'anteprima (la loro frase è grande, 7 mm).
- **L'umore del giorno** sta nella riga sotto il titolo dell'apertura (Mappa
  d'oro, Passaporto, «La tua foto») quando quel giorno non si viaggia:
  arrivando da un'altra città la riga dice da dove, come nell'anteprima. In
  un gruppo di più giorni senza foto non c'è (il tempo cambia).
- **La memoria col libro di 200 foto** (prova-libro-memoria, su GitHub
  rossa dopo il primo push): con le pagine nuove le foto a schermo sono più
  grandi (un tondo da 92 mm su un telefono chiede 494 px, la miniatura ne
  ha 480), e sfogliando si leggeva l'originale da 12 milioni di pixel per
  ognuna: 629 MB sfogliando, 684 col PDF (prima 442 e 527). Provato, coi
  numeri: senza la grana a schermo niente (625); decodificare già ridotta
  (createImageBitmap con resizeWidth) peggio (667: Chromium decodifica
  intera e poi riduce); senza mai leggere l'originale 491, leggendolo ma
  mostrando la miniatura 581, mostrando la media intera 759 (le immagini
  decodificate grandi costano più della lettura). Fatto: la **foto media**
  (1440 px, magazzino del libro «medie», fatta entrando dal rullino con la
  stessa decodifica della miniatura, o la prima volta che serve), da cui si
  fa il gradino che basta; gradini da 600 e 900; le tele della riduzione
  sul processore; la grana della carta nel PDF un'immagine sola (il PDF da
  45 a 17 MB). Così 555 e 640. Il resto era la scorta di immagini
  decodificate di Chromium (fino a 128 MB, la tiene finché la memoria non
  scarseggia): la prova ora manda anche l'avviso della memoria che
  scarseggia («critical», come iOS prima di chiudere una pagina), e misura
  347 e 420 (main 292 e 370; il codice di prima delle correzioni della
  memoria, 7fcdd14, 1,3 GB anche con l'avviso). Il renderer cresce, il
  disegno (gpu-process) resta sugli 80 MB in tutti i casi.
- **Le tappe senza ora né posto**, un giorno senza tappe: le pagine si
  disegnano in tutti gli stili senza «undefined» o «NaN» (la prova gira
  tutte le pagine in tutti gli stili).
- I colori d'accento di «La tua foto» dalla foto di copertina: fatto il
  14 dicembre, vedi «I colori dalla foto di copertina». La sagoma della
  città nell'apertura del Manifesto c'è solo per le 19 città e paesi delle
  sagome.
- **Le foto messe direttamente** (blocco «LE FOTO MESSE DIRETTAMENTE NEL
  LIBRO»): due `<input type="file">` nascosti, uno col rullino (`multiple`)
  e uno con la fotocamera (`capture="environment"`: su iPhone apre la
  fotocamera, sul computer la scelta di un file). Il tocco deve aprire
  l'input dentro il gesto: il tasto chiama `click()` subito, e quello che
  serve dopo (dove va la foto) aspetta in `libroDirette`. La data viene da
  exifr come per il rullino (`libroLeggiScatto`); una foto scattata adesso,
  a viaggio finito, non ha un giorno del viaggio e va nel giorno della
  pagina. In un libro ancora automatico la foto entra da sola
  (`libroPrepara`), in uno cambiato a mano nei posti liberi del suo giorno.
- **Le prove**: `prova-interni-libro` (sei gruppi, `viaggio-interni.js`);
  cambiate per gli interni `prova-fotolibro` 1 e 3 (le tappe con le ore
  stanno nell'apertura, la frase a mano la scrive chi fa il libro, il
  titolo sta nell'apertura; una foto in più il primo giorno, perché la
  Mappa d'oro ne mette una nell'apertura) e `prova-copertine-libro` 6
  (l'orario nell'apertura del Biglietto, l'umore nella Mappa d'oro in un
  giorno senza viaggio).

### Le pagine dentro il libro nello stile della copertina (7 dicembre 2026): anteprima

`anteprime/interni-libro.html`, online su
`https://87jg2gk7tn-bit.github.io/GeppGo/anteprime/interni-libro.html`:
per ognuno dei cinque stili delle copertine la copertina e due doppie
pagine, il giorno 14 (giovedì 20 agosto, da Kyoto a Nara) e una pagina di
foto (Kyoto, Nara e Osaka). **Non tocca l'app**. La scrive
`test/fai-gli-interni.js`; la prova è il gruppo 7 di
`test/prova-copertine.js`.

- **Mappa d'oro**: carta panna con la grana; il giorno ha la sua cartina
  disegnata (illustrata, non in scala: il treno fa trenta chilometri e le
  tre tappe di Nara stanno in uno, le distanze si stringono e l'ordine
  resta), col fiume, le colline, la ferrovia, il percorso d'oro a curve
  morbide, le tappe numerate, un tondo con la foto e la rosa dei venti; a
  destra la foto grande in un tondo col suo numero, la frase del giorno e
  la legenda. Le foto: tondi di misure diverse legati dal percorso, e il
  Giappone in un tondo col punto su Kyoto.
- **Biglietto**: il giorno si apre col suo biglietto con lo strappo (DA
  Kyoto A Nara, partenza, arrivo, posti, il treno, e di là dallo strappo il
  numero del giorno e l'ora cerchiata d'oro), il timbro di convalida e
  l'orario del giorno; le foto sono tagliandi numerati, con le tacche e lo
  strappo, il posto e l'ora; un tagliando senza foto per un ingresso.
- **Passaporto**: la pagina che apre il giorno ha il blu notte della
  copertina, coi timbri dorati della città lasciata e di quella dove si
  arriva; di fronte il foglio del visto, con la trama di sicurezza leggera
  (onde, una rosetta, la scritta piccola), la foto dritta e gli ingressi
  del giorno. Le foto: fogli dei visti, ogni foto col suo timbro.
- **Manifesto**: la coppia di colori della copertina (rosso e blu), il nome
  enorme a tutta larghezza, molto spazio vuoto. Nara una sagoma non ce l'ha
  (fra le 19 del Giappone c'è solo il paese): al suo posto il percorso del
  giorno, grande, come nella copertina senza sagoma; dove la città del
  giorno ne ha una (Parigi, Roma, Londra…) la sagoma sta lì.
- **La tua foto**: lo stile di Oggi, il cielo del giorno in cima, le foto
  stampate con la carta strappata e lo scotch, un foglietto scritto a mano,
  il biglietto con le tappe e due adesivi; i colori d'accento vengono dalla
  foto di copertina (il rosso della pagoda e il cielo sopra il Fuji: l'app
  li ricaverà dalla foto). La copertina è quella dell'app.
- **Dopo il via** (il lavoro nell'app): i disegni diventano modelli di
  `libroDisegno` per stile (stessi pezzi: rettangoli, curve, tondi, testo
  su riga e su cerchio, ombre, grana, sfumature); i dati vengono dal
  viaggio (le tappe del giorno con le ore e le coordinate, la città di
  partenza e d'arrivo del giorno, i compagni, le foto); i testi cambiati,
  le foto scelte e l'ordine delle pagine restano quando si cambia la
  copertina; gratis e Premium come per le copertine; a schermo e nel PDF
  nei tre formati.

### Le copertine del fotolibro (1° dicembre 2026): anteprima

`anteprime/copertine.html`, online su
`https://87jg2gk7tn-bit.github.io/GeppGo/anteprime/copertine.html`: le
copertine del fotolibro nel formato quadrato 20 × 20 cm, a tutta larghezza
del telefono, una sotto l'altra col nome dello stile sopra, e in fondo una
doppia pagina interna. **Non tocca l'app**: stessa versione, stesso
`CACHE_NAME`. Dati di esempio fissi: «Giappone», 7–21 agosto 2026, sei
compagni (Mera, Fede, Cezza, Fra, Marti, Luca), Tokyo, Fujiyoshida,
Hakone, Kyoto, Nara, Osaka.

- **Com'è fatta**: ogni copertina è un SVG con le misure in millimetri
  (200 × 200, al taglio), coi caratteri del PDF del libro
  (`../caratteri/`): quello che si vede è quello che si stamperebbe, e non
  serve la rete. Stampata (Cmd/Ctrl+P), una copertina per pagina di 20 × 20
  cm e la doppia pagina su un foglio di 40 × 20. Linee mai sotto il mezzo
  punto, scritte mai sotto gli 8 punti (lo guarda `prova-copertine`). La
  pagina la scrive `node test/fai-le-copertine.js`, che calcola anche le
  sagome del Giappone da Natural Earth: si cambia lì e si rifà, mai a mano
  (la prova controlla che siano uguali).
- **La firma comune**: il nome della meta enorme in Fraunces, la frase del
  viaggio in corsivo oro («quindici giorni di sole velato»), l'etichetta in
  maiuscolo spaziato con date e persone, il percorso tratteggiato d'oro.
- **Gli stili**: «Cielo» (il tramonto di Oggi, sotto una striscia di mappa
  col percorso e le foto sulle città); «Biglietto» (da Milano a Tokyo, le
  date, i compagni come passeggeri, un timbro); «Diario» (carta con la
  grana, cinque foto stampate con lo scotch, il titolo a mano, due
  adesivi); «Passaporto» (blu notte, un timbro dorato per città con la
  data); «Mappa d'oro» (Natural Earth, il mare tinto, il percorso a curve
  morbide, le foto sulle città); «Manifesto» col Fuji, con la Torre Eiffel
  (Parigi) e col Colosseo (Italia), ognuno con la sua coppia di colori, e
  senza sagoma (il nome enorme e il percorso grande, con città e date).
  Le sagome le ha disegnate GeppGo, a forme piatte; come si raccoglierebbero
  nell'app sta in un commento in cima alla pagina (quali mete per prime, e
  come si sceglie la sagoma per un viaggio con più città).
- **La doppia pagina**: il giorno 13 di 15 a Kyoto, come Oggi: la fascia di
  cielo del giorno, «Kyoto» in Fraunces, l'umore in corsivo oro, le foto
  stampate (una con la carta strappata), il biglietto con le tappe e gli
  orari, un adesivo. Sul telefono si scorre di lato, una pagina alla volta.
- **Le foto** (Wikimedia Commons, in `anteprime/foto/`, ridotte e
  ricompresse): Tokyo, l'incrocio di Shibuya (Benh LIEU SONG, CC BY-SA 2.0);
  la pagoda Chūreitō col Fuji (Stjepko Krehula, CC BY 4.0); il santuario di
  Hakone sul lago Ashi (Celuici, CC BY-SA 3.0); Fushimi Inari-taisha e il
  bosco di bambù di Arashiyama (Basile Morin, CC BY-SA 4.0); Kiyomizu-dera
  (Martin Falbisoner, CC BY-SA 4.0); i cervi di Nara (Immanuel Giel, CC0);
  Dōtonbori (Martin Falbisoner, CC BY-SA 4.0, quella delle altre
  anteprime). Per Nara c'era una foto con una bambina in primo piano: si è
  presa quella coi soli cervi. Le sagome del Giappone sono di Natural Earth
  (world-atlas), pubblico dominio. Niente mappe di Esri.
- **Deciso** (5 dicembre): nell'app entrano Biglietto, Passaporto, Mappa
  d'oro e Manifesto, più «La tua foto»; «Cielo» e «Diario» no. Le sagome
  sono diventate 19 (sotto, «Le copertine nell'app»).

### Il recupero della password e gli errori delle email (6 dicembre 2026)

- **Cosa succedeva**: «Password dimenticata?» dall'app sulla Home diceva
  che non ci riusciva, e la password è stata rimessa a mano nel database.
  La causa è il servizio email di serie di Supabase (solo gli indirizzi del
  team, due email all'ora: vedi «DA FARE SUBITO»), ma l'app ci metteva del
  suo: il messaggio inglese («Email address "…" cannot be used as it is not
  authorized») finiva nella regola delle email scritte male e diventava
  «Questa email non sembra valida», la colpa a chi usa l'app; il limite di
  un'ora diventava «aspetta un minuto».
- **Cosa fa adesso** (`erroreEmail`): legge il codice e lo stato che
  supabase-js porta con l'errore, e per ogni email di accesso (recupero,
  link d'accesso, conferma, «Chiedi un link nuovo») dice il perché: il
  servizio che non arriva a quell'indirizzo (senza colpa), il limite
  (un'ora), la richiesta ripetuta (i secondi), troppe richieste, l'email non
  valida, il servizio giù, la rete. In console resta tutto (codice, stato,
  messaggio). Un'email senza account va avanti come un invio riuscito, anche
  per il link d'accesso: prima diceva «Nessun account con questa email» o
  un errore, e si capiva chi aveva un account.
- **Le prove**: `test/prova-recupero.js`, con supabase-js vero e il servizio
  finto che risponde come GoTrue. Sul codice di prima: 0 su 6.
- **Non provato dal vivo**: da questa macchina il progetto Supabase non si
  raggiunge (la rete delle sessioni lo blocca), quindi il testo esatto
  della risposta per l'indirizzo vero non è stato chiesto da qui.

### Buttato fuori preparando il fotolibro (6 dicembre 2026): la causa vera

- **Cosa succedeva**: preparando il fotolibro sull'iPhone (app sulla Home)
  compariva la schermata di accesso.
- **La causa, in due pezzi che si sommano**:
  1. *la sessione* (ipotesi b, e una «d»): il biglietto d'accesso dura
     un'ora. All'avvio, se è scaduto, supabase-js lo rinnova; se il rinnovo
     non riesce per la rete, per il tempo o per un errore del server
     (500-504, 520-530), la libreria tiene la sessione nel telefono ma
     risponde «nessuna sessione» (riprova per mezzo minuto, poi si arrende),
     e l'app la prendeva per un'uscita: la schermata di accesso. E se al
     rinnovo arriva un «troppe richieste» (429) o, al posto del server, la
     pagina di una rete d'albergo (403 in HTML), la libreria la toglie
     proprio dal telefono: fuori davvero, anche tornando dal sottofondo.
     Tutto letto nel codice di supabase-js 2.117 (`__loadSession`,
     `_callRefreshToken`, `handleError`) e rifatto in
     `test/prova-sessione.js`: sul codice di prima la schermata compare in
     tutti e sei i casi.
  2. *la memoria* (ipotesi a): iPhone ricarica la pagina quando la chiude
     per la memoria (e dopo un'ora in tasca: proprio quando il biglietto è
     scaduto, e il pezzo 1 butta fuori). Il fotolibro ne chiedeva troppa:
     ogni foto decodificata con un'immagine dal suo indirizzo `data:`
     restava nella memoria della pagina con la sua stringa da cinque mega,
     e il PDF leggeva le foto con `fetch` sull'indirizzo `data:`, che
     trattiene allo stesso modo. Misurato (Chromium, 200 foto da 12 milioni
     di pixel, `test/prova-libro-memoria.js`): importarle dal rullino 2 GB,
     il PDF 2,2 GB, e dopo la pulizia ne restavano quasi tutti.
  - *Il segno del recupero password* (ipotesi c) no: si scrive solo dopo un
    recupero riuscito (il link o il codice), che con le email ferme non è
    mai successo; e porta al foglio «Nuova password», non all'accesso.
- **Cosa fa adesso**: la schermata di accesso solo se si esce o se il
  server dice chiaramente che la sessione non vale più (vedi «Dentro
  finché non si esce» in CLAUDE.md); senza rete dentro, coi dati del
  telefono, e il cloud riparte da solo. Le foto si decodificano senza
  restare in memoria (`fotoDecodifica`, createImageBitmap e close), una foto
  piena per volta nell'editor, mai oltre 2160 px a schermo, le tele a zero
  appena usate. Ogni lettera del libro va subito nel telefono (la bozza),
  e dopo una chiusura il libro si riapre alla pagina che si stava cambiando.
  Con le stesse 200 foto: 410-535 MB nel momento peggiore, contro 2-2,2 GB.
- **Da guardare sul telefono**: preparare un libro con tante foto (anche
  200, dal rullino) fino al PDF, con l'app sulla Home; lasciare l'app in
  tasca più di un'ora e riaprirla senza rete (modalità aereo): deve restare
  dentro, col Profilo che dice «Il cloud aspetta la rete»; chiudere l'app
  a metà di una scritta del libro (scorrendola via) e riaprirla: si torna
  al libro, alla stessa pagina, con la scritta.
- **Non misurato su un iPhone vero**: le misure sono di Chromium su Linux
  (WebKit su Linux tiene per sé la memoria anche quando non serve, e la
  misura non dice niente). Il tetto di iPhone dipende dal modello.

### Le copertine nell'app, le scritte e le licenze (5 dicembre 2026): a che punto è

- **Le copertine**: cinque stili nel foglio della copertina, «Mappa d'oro» e
  «La tua foto» gratis, «Biglietto», «Passaporto» e «Manifesto» col
  Premium. Sul quadrato sono le anteprime (Biglietto, Passaporto e
  Manifesto con lo 0–0,03% di quadretti di un millimetro diversi; la Mappa
  d'oro 8%, perché le foto sulle città nell'anteprima stavano a mano e
  nell'app le sistema `libroCopTondi`); A4 e 28 × 21 tengono le stesse parti
  in alto, in mezzo e in basso. Il PDF è lo schermo (Poppler lo disegna,
  al 2%), con abbondanza, taglio e caratteri dentro. La vecchia copertina
  con la cartina e le linee rette è diventata la Mappa d'oro, e i libri di
  prima la prendono da soli.
- **Le sagome del Manifesto**: 19, disegnate da `test/fai-le-sagome.js` a
  forme piatte (tre dalle anteprime: Fuji, Torre Eiffel, Colosseo; sedici
  nuove: Londra col Big Ben, Barcellona con la Sagrada Família, Amsterdam
  con le case sui canali, New York coi grattacieli, Firenze col Duomo,
  Venezia col Rialto e la gondola, Atene col Partenone, Lisbona con la
  Torre di Belém, Praga col Ponte Carlo, Napoli col Vesuvio e il pino,
  Egitto con le piramidi, Grecia con la chiesa bianca, Islanda col
  vulcano, Stati Uniti col Golden Gate, Cina con la Muraglia, India col Taj
  Mahal). Stanno in `dati/sagome-manifesto-1.json` (36 KB, col nome in
  cinque lingue, gli altri nomi per riconoscerle nel titolo, il paese, il
  punto e la coppia di colori), scaricato la prima volta che una copertina
  lo vuole; si guardano in `anteprime/sagome.html`. Una sagoma nuova si
  aggiunge nel generatore e si alza il numero del file (`SAGOME_M_URL` e
  `DATI_LIBRO` in `sw.js`).
- **Le scritte**: ogni scritta del libro si cambia nel foglio della sua
  pagina («Le scritte»), con «Ripristina»; stanno in `pag.testi`, il
  viaggio non cambia, e non si traducono. I titoli, le frasi e le date dei
  libri di prima (`libro.titolo`, `libro.sotto`, `pag.occhiello`,
  `pag.titolo`, `pag.frase`, `pag.nota`) valgono ancora come scritte
  cambiate.
- **Le licenze**: solo CC0, pubblico dominio, CC BY e CC BY-SA, in tutta
  l'app; le altre non si mostrano e non si scaricano. Le foto dei posti
  che non vengono da Wikimedia (per esempio il tag «image» di
  OpenStreetMap con un indirizzo qualsiasi) non si usano più come foto di
  un posto, perché la licenza non si può sapere: quelle già salvate nei
  viaggi se ne vanno all'avvio (`migrateData`, con `fotoPlausibile`) e la
  ricerca ne trova una di Wikimedia, se c'è.
- **Da guardare sul telefono**: i cinque stili nel foglio della copertina
  (e il PDF di uno, aperto in Libri o File); «La tua foto» col dito sulla
  foto; «Cambia la sagoma»; «Crediti delle foto» in fondo a Oggi e sotto
  la copertina della scheda di un posto; un libro di prima, che deve
  aprirsi con la Mappa d'oro o con la sua foto.
- **Dubbi**: le foto sulla Mappa d'oro le sistema l'app (vicino alla città,
  verso il fuori del percorso): con città molto vicine fra loro possono
  stare strette; il testo sul cerchio del timbro del Biglietto è spaziato
  da noi, e differisce da quello dell'anteprima (che lo spazia Chromium)
  di meno di un millimetro.

### Le foto sfocate su iPhone (1 dicembre 2026): la causa vera

La copertina della scheda dei Giardini del Lussemburgo (viaggio Parigi 26)
restava sfocata sull'iPhone anche con la correzione di novembre (versione
2026-11-29 14:56). I numeri, misurati come su un iPhone (WebKit, 390 × 844,
`devicePixelRatio` 3):
- la foto salvata e caricata era
  `https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/LuxembourgMontparnasse.JPG/330px-LuxembourgMontparnasse.JPG?utm_source=it.wikipedia.org&utm_campaign=api&utm_content=thumbnail`:
  la miniatura che il riassunto di Wikipedia (`page/summary`) manda ora da
  `thumb.wikimedia.org`, coi parametri «utm_» in fondo;
- il file arrivato: 330 × 221 pixel (41.686 byte); il riquadro della foto
  390 × 524 punti (la copertina è 390 × 468, la foto il 112%), e con
  `object-fit:cover` la foto disegnata larga 783 punti: a densità 3 ne
  servivano 2348 × 1572. Ingrandita sette volte;
- l'originale è 3872 × 2592 (Commons): il gradino giusto è 3840;
- la service worker non c'entra (le foto di Wikimedia non le tiene), e il
  viaggio non aveva l'indirizzo di una miniatura vecchia di `upload`: era
  quello nuovo, che l'app non riconosceva.

La causa vera erano due cose insieme. `fotoWiki` riconosceva solo
`upload.wikimedia.org` senza niente in fondo: con `thumb.wikimedia.org` e i
parametri la foto restava quella salvata, e `fotoNitide` non la guardava
nemmeno. E anche con l'indirizzo giusto la misura si sceglieva sulla
larghezza del riquadro (390), non su quella a cui la foto è disegnata (783),
contando in punti invece che in pixel del telefono, e fermandosi a 1280. In
più Wikimedia oggi fa le miniature **solo nei suoi gradini** (20, 40, 60,
120, 250, 330, 500, 960, 1280, 1920, 3840: https://w.wiki/GHai): le
ricerche dell'app chiedevano 400 px, che ora risponde «400 Bad Request»
(provato), e le miniature degli elenchi, che usavano l'indirizzo salvato
così com'era, restavano rotte. Ora le ricerche chiedono 330.

Cosa costa: la copertina di un posto, su un iPhone a densità 3, con una
foto orizzontale chiede il gradino da 3840 px (1–3 MB a foto, la prima
volta che si apre la scheda; poi resta nella memoria del browser). È il
prezzo della regola: col gradino da 1920 la foto sarebbe ingrandita di un
quarto. Le schede di Oggi chiedono 960, i segnaposto 250 o 330.

Due cose scoperte in WebKit, per chi tocca queste funzioni:
- **dopo uno `srcset`, `naturalWidth` resta «corretto per la densità» anche
  quando lo `srcset` non c'è più** e l'indirizzo è lo stesso (un file da
  960 pixel letto come 231): per le foto di Wikimedia i pixel veri li sa
  `fotoNitide` dall'originale, e `fotoCaricata` guarda `naturalWidth` solo
  per le altre (e per quelle tornate all'indirizzo salvato);
- **un'immagine che cambia indirizzo a metà caricamento può dare l'errore
  di quello di prima**: `fotoRotta` toglieva la foto buona. Ora il file
  nuovo si carica a parte e si scambia quando è arrivato (`fotoCambia`), e
  `fotoRotta` ignora l'errore se la foto di adesso c'è.

E una foto sbagliata trovata per strada: il tag `image` di OpenStreetMap
del punto più vicino al centro dei Giardini era
`https://photos.app.goo.gl/E5v8CXRzUTqf2na37`, un album di Google Foto e non
un'immagine. Ora la ricerca prende solo immagini (`fotoImmagine`; la pagina
di un file di Commons diventa la sua immagine), e all'avvio le foto salvate
che non sono immagini si buttano e si ricercano.

Nel fotolibro: a schermo la miniatura da 480 px non basta più alle pagine
grandi (una pagina larga 352 punti ne vuole 1056): si usa la foto piena
ridotta a un gradino (720, 1080, 1440, 2160), e quella dei compagni si
scarica dal cloud quando serve, e resta sul telefono. Nel PDF la miniatura
non va mai: se la foto piena di un compagno non arriva il PDF si ferma e lo
dice. Le foto di Wikimedia vanno al gradino per i 300 dpi (prima 1280: a
pagina intera erano 158 dpi). L'avviso dei 300 dpi si conta sui pixel
veri: prima del PDF quelli che si sanno (anche gli originali di Wikimedia,
che prima non si guardavano), dopo quelli del file messo nel PDF (prima le
foto dei compagni si stimavano 2560 px a occhio).

**Una foto verticale e l'originale intero** (2 dicembre 2026, trovato da
`prova-nitide` sulla batteria di `main`): `sizes` della copertina valeva
sempre «202vw», la larghezza di una foto orizzontale 3:2 disegnata in un
riquadro alto. Quando la misura dell'originale era già nota prima che la
copertina si disegnasse (l'avevano chiesta le schede di Oggi), `srcset`
arrivava fino all'originale, e per una foto verticale (2000 × 3000) il
telefono scaricava l'originale intero invece del gradino da 1280 che
bastava; `fotoAllaMisura` poi lo teneva, perché era nitido. Ora `sizes` può
dipendere dalla proporzione dell'originale (`fotoAttr`), e la copertina
dice quanto è larga davvero la foto disegnata: `max(100vw, 524 × proporzione
px)`, da 640 px `max(560px, 493 × proporzione px)` (`copertinaSizes`;
`max()` dentro `sizes` lo capiscono sia Chromium sia WebKit, provato).
Finché la proporzione non si sa resta «202vw». Sull'app di prima la prova
nuova (misura chiesta prima della copertina) dà l'originale.

### Fotolibro (30 novembre 2026): a che punto è

Il libro del viaggio: ognuno fa il suo, lo sfoglia, lo stampa con la
tipografia che vuole, e se vuole lo fa vedere ai compagni. Come funziona
sta in `CLAUDE.md` («Il fotolibro»); qui il perché delle scelte e quello che
resta. Le prove: `prova-fotolibro` (impaginazione, limite, modifiche,
sfoglia, compagni, Wikimedia, rullino, condivisione, ingressi, lingue e
schermi), `prova-fotolibro-pdf` (il file) e `supabase-prova-libri.sql` (i
permessi, 19 controlli).

- **Le mappe di Esri non vanno nel libro.** Le condizioni (E204 3.1 d) le
  permettono per guardarle dentro l'app, con la cache che dicono le sue
  risposte; un libro invece va in tipografia, e il PDF lo si manda a chi si
  vuole. Le mappe del libro le disegna l'app: le sagome dei paesi di
  **Natural Earth** (pubblico dominio: `world-atlas` 2.0.2,
  `countries-50m`, alla scala di 1:50 milioni, dalla CDN la prima volta che
  serve) e il filo delle tappe, coi giorni nei tondi d'oro. La pagina dei
  crediti lo dice anche se nessuno lo chiede. Per un viaggio in una città
  sola la mappa non ha strade: il filo delle tappe e il paese in un
  riquadro. Le strade in stampa vorrebbero dati che si possono stampare (per
  esempio OpenStreetMap disegnato da noi, con la citazione che chiede la
  sua licenza): non le mattonelle di qualcun altro.
- **Il PDF è scritto dall'app (`PdfLibro`), non da jsPDF.** jsPDF tiene il
  file intero in memoria come testo, e con duecento foto è troppo per un
  telefono; qui le foto restano `Blob` e il file si scrive un pezzo per
  volta. In più: le foto passano in JPEG così come le fa il canvas (niente
  ricompressione nel PDF), i caratteri TrueType interi dentro il file con la
  tabella che dice che lettere sono (il testo si cerca e si copia), e le
  scatole che le tipografie leggono (TrimBox e BleedBox, 3 mm di abbondanza).
  Provato con `pdfinfo` e `pdffonts` qui (pagine, misure, i cinque caratteri
  dentro): le prove leggono il file con un lettore loro, e guardano anche
  la tabella xref.
- **Le foto alla qualità dello scatto, fino a 300 dpi.** Ogni foto entra
  ritagliata come a schermo e ridotta alla sua misura stampata a 300 punti
  per pollice, mai ingrandita: oltre i 300 dpi una tipografia non vede
  differenza, e il file pesa la metà. Quelle che restano sotto i 300 il
  foglio della stampa le dice, con la pagina, contate sui pixel veri del
  file usato (dicembre 2026: vedi «Le foto sfocate su iPhone»). Le foto dei
  compagni sul telefono sono miniature: la piena si scarica mentre si fa il
  PDF, e il foglio dice che serve la rete; se non arriva il PDF si ferma.
- **Il colore in stampa.** Il PDF è in RGB, coi colori come a schermo, e
  senza profilo di stampa (non è un PDF/X): i servizi di stampa online di
  solito lo convertono da soli, ma una tipografia che vuole PDF/X-1a o CMYK
  lo dirà. Se succede, la strada è aggiungere al PDF un «output intent» con
  un profilo (per esempio FOGRA39 o sRGB) e farlo PDF/X-4, che accetta le
  foto in RGB: lo scrittore è nostro, si può. Le foto dei compagni entrano
  alla qualità con cui le hanno caricate (di solito Alta, 2560 px sul lato
  lungo): bastano per la copertina e per le foto dentro le pagine, non per
  una pagina a tutta foto (sul 20 × 20 circa 240 dpi, sull'A4 fra 160 e
  215), e il foglio della stampa lo dice.
- **Il rullino.** Le foto scelte restano intere sul telefono (`soloQui`,
  qualità «Originale»: 4-6 MB l'una, nel magazzino delle foto del
  telefono), e nel cloud vanno solo se il libro si condivide, alla qualità
  Alta (2560 px), come foto del viaggio: le vedono solo i compagni. Se lo
  spazio che il telefono dà all'app finisce, ci si ferma e lo si dice. Da
  guardare: **quante originali regge un iPhone** (Safari dà a ogni sito una
  parte del disco, e la Home ne ha una sua), e se iPhone toglie la
  posizione alle foto scelte dal foglio di Safari («Opzioni» › «Posizione»
  nel selettore delle foto): in quel caso i giorni vengono dalle date e i
  luoghi si scrivono a mano, come previsto.
- **Il limite gratuito**: 20 pagine (copertina e pagine bianche escluse), i
  modelli «Una foto», «Due foto» e «Foto e frase», la firma «Creato con
  GeppGo» sull'ultima pagina. Col Premium pagine e modelli senza limite e
  niente firma. Tornati al Gratis il libro resta com'è: si vede e si
  sfoglia, le pagine del Premium si disegnano coi modelli di base, e il PDF
  oltre le 20 pagine non si fa (lo si dice, con «Scopri Premium»). Un
  libro condiviso porta il piano di chi l'ha fatto: un compagno lo vede con
  la firma se il suo autore è al Gratis.
- **I costi.** Il libro nel cloud è un JSON (al massimo 256 KB, lo controlla
  il database); le foto dal rullino ci arrivano solo condividendo, come le
  foto del diario. Il PDF lo fa il telefono: nessun server, nessun costo.
  Wikimedia, Nominatim e la CDN sono gratuiti; a Nominatim (dal ponte
  `geo`, come le altre ricerche dei posti, o diretto, in fila: una domanda
  ogni 1,1 secondi) vanno solo le coordinate delle foto, al massimo trenta
  per libro.

- **Il tempo delle prove su GitHub.** Col fotolibro (due prove nuove, una
  con WebKit) il lavoro «prove» era arrivato a circa 102 minuti su 120
  (prima 96). Dal 1° dicembre le prove girano in parti: vedi «Le prove in
  parallelo».

**Da guardare sul telefono**: un libro dalle foto del rullino (con e senza
posizione), sfogliarlo col dito e coi tasti, una pagina cambiata (modello,
foto, frase a mano), il PDF in 20 × 20 aperto nell'app File e mandato a una
tipografia online per vedere se lo accetta così com'è, il libro di un
compagno condiviso (dopo la migrazione), e il tema scuro (le pagine restano
carta).


---

## Le foto: perché sono fatte così

La preoccupazione di partenza era seria e giusta: *«se qualcuno carica
contenuti illegali, di cosa rispondo?»*

Il principio giuridico, in UE (DSA, Reg. 2022/2065) come negli USA: **chi
ospita passivamente non risponde di quello che non sa.** Il rischio è sapere e
non fare niente, o non avere alcun modo di sapere. Quindi il lavoro è
costruire i meccanismi — che sono poi le quattro cose che l'App Store pretende
alla linea guida 1.2.

**La difesa più solida è l'architettura, e va protetta:** una foto vive dentro
un viaggio e la vedono solo le persone di quel viaggio. Niente bacheca, niente
ricerca, nessun indirizzo pubblico. Gli indirizzi di download sono firmati e
durano un'ora. Un gruppo chiuso di sei amici non è un canale di distribuzione.

Sopra ci sono: segnalazione su ogni foto (motivi in ordine di gravità, minori
per primi), registro di chi ha caricato cosa, blocco di una foto che sparisce
dalla vista restando nel registro, l'admin che può togliere la foto di
chiunque e togliere una persona dal viaggio, il contatto pubblicato in
Profilo. Il magazzino accetta solo JPEG fino a 12 MB.

### Cosa resta da fare, e non è codice

- **Condizioni d'uso scritte da un avvocato** (diritto delle nuove
  tecnologie), e soprattutto la **procedura scritta** di cosa si fa quando
  arriva una segnalazione: cosa si conserva, cosa si rimuove, a chi si
  comunica, in quanto tempo. Quella procedura, applicata, è ciò che dimostra
  diligenza.
- **Fare una società** (SRL/SRLS): oggi si risponde con il patrimonio
  personale.
- **Riconoscimento automatico** quando i volumi crescono: PhotoDNA
  (Microsoft), Child Safety Toolkit (Google) o lo strumento di Cloudflare —
  gratuiti per chi ne ha diritto, va fatta domanda. Attenzione: scansionare
  *crea conoscenza*, e la conoscenza fa scattare l'obbligo di segnalare. Va
  attivato quando la procedura di segnalazione è già pronta.
- In Italia le segnalazioni su materiale che riguarda minori si fanno alla
  **Polizia Postale** (CNCPO); se l'infrastruttura è americana, anche NCMEC.

---

## I costi del cloud

Supabase, progetto `cyolhqndurgwbivxcssf`. Oggi piano **gratuito**.

**Quando smette di essere gratis:** il piano gratuito mette in pausa i
progetti inattivi dopo circa una settimana. Con utenti veri serve il **Pro
(~25 $/mese)** a prescindere dai volumi.

**Quello che costa è il traffico in uscita, non lo spazio.** Ogni foto si
carica una volta e viene scaricata da ognuno degli altri: in un gruppo di sei,
una foto conta ×5.

Un viaggio come il Giappone (6 persone, 300 foto a qualità Alta, 1,5 MB):
450 MB di spazio e — **prima delle miniature** — 2,25 GB di traffico. Il
gratuito dà 1 GB di spazio e ~5 GB di traffico: un solo viaggio ne consumava
metà.

**Con le miniature** (fatte l'8 settembre 2026) lo stesso viaggio scarica
~10 MB in tutto invece di 2,25 GB, più le foto che qualcuno apre davvero.
Misurato nella prova: **1316 KB a foto prima, 34 KB adesso — 38 volte meno.**
Lo spazio sale invece del 2,5% (la copia piccola si paga in archivio, ma
l'archivio costa quattro volte meno del traffico).

Col Pro (100 GB spazio, ~250 GB traffico) ci stanno ~100 viaggi al mese.
Oltre, si paga a consumo: ordini di grandezza ~0,02 $/GB al mese di spazio e
~0,09 $/GB di traffico. **Verificare su supabase.com/pricing: i prezzi
cambiano.**

**Le due leve:**
- La qualità scelta al caricamento è anche una manopola dei costi: Leggera
  (145 KB) contro Alta (1,5 MB) contro Originale (5,6 MB) sono dieci e
  quaranta volte tanto.
- ~~Il difetto di progetto che si sarebbe pagato: l'app scaricava *ogni foto
  di ogni viaggio sul telefono di ognuno, per sempre*.~~ **Fatto.** Di ogni
  foto parte anche una copia da 480 px (`<id>-mini.jpg`, stessa cartella,
  stessi permessi, colonna `percorso_mini`): è quella che scende
  sincronizzando, e la foto piena scende solo quando qualcuno la apre — e da
  lì in poi resta sul telefono. Chi scarica la foto nel rullino se la prende
  intera, sempre. Le foto caricate prima di questa modifica non hanno la
  copia piccola: per quelle si continua a scaricare l'intera, e va bene così.

---

## Sul modello di business

Il modello attuale — pubblicità più Premium per toglierla — vende la rimozione
di un fastidio creato apposta. Non è una miniera. Il Premium ha senso come
cosa premiante (viaggi illimitati a chi organizza), non punitiva.

Le commissioni sulle prenotazioni (hotel, esperienze, eSIM, assicurazioni)
sono dove stanno i soldi veri nei viaggi, **ma non adesso**: da soli, senza
fondo e senza assistenza clienti, il giorno che una prenotazione va storta la
persona scrive a te, non a Booking. È roba da "quando ci sono utenti e c'è
qualcuno che risponde".

---

## Cose scoperte a caro prezzo, da non riscoprire

- **In Safari un contenitore che si misura da solo riporta la pagina in
  cima** (22 dicembre 2026). Con `container-type` su un elemento, riscrivere
  `innerHTML` lì dentro fa misurare a WebKit il contenitore vuoto: la pagina
  si accorcia, `scrollTop` torna a zero e nessuno lo rimette. Chi riscrive
  dentro `.tt-sheet` o `#homeHero` passa da `senzaSalto`. Una container query
  nuova si prova in WebKit con la pagina scesa.
- **Una prova che tocca una pagina appena aperta aspetta che sia ferma** (22
  dicembre 2026). La pagina entra salendo di 10 px, e in WebKit su GitHub, al
  primo avvio, il primo disegno è arrivato 1,7 secondi dopo: la maniglia era
  misurata 10 px più in basso, e il gesto cadeva di fianco. Sembrava un
  allungamento non preso. Si aspetta la fine di `getAnimations()`, non un
  numero di millisecondi.
- **Un PDF si guarda con Poppler, non con pdf.js** (dicembre 2026). Qui
  `npm install` di un pacchetto nuovo rifà tutte le dipendenze e chiede
  SheetJS a cdn.sheetjs.com, che l'ambiente a volte rifiuta (403): pdf.js
  non si installa. `pdftoppm` (poppler-utils) disegna il PDF alla
  risoluzione che si vuole; su GitHub lo mette `installa-i-browser.sh`.
- **Dentro un SVG le cose vanno oltre il bordo senza uscire dallo
  schermo**: il disegno le taglia. Una prova che cerca «qualcosa esce di
  lato» guarda le cose della pagina e i disegni interi, non i pezzi dentro
  il disegno (la foto di «La tua foto» arriva nell'abbondanza, oltre la
  pagina).
- **Dopo `fotoNitide` una foto di Wikimedia non ha più lo srcset**: quando
  le misure dell'originale si sanno, `fotoCambia` mette il file giusto e
  toglie srcset e sizes. Una prova che guarda lo srcset lo guarda prima
  che le misure arrivino.
- **Un Commons finto risponde come quello vero**: una pagina per file, col
  suo `title`, e `imageinfo` con `extmetadata`. L'app riconosce i file dal
  titolo: senza, la licenza non si sa e la foto non si vede.
- **Il libro aperto si porta dietro il piano di quando si è aperto**
  (`libroAperto.ctx`): passando al Premium col libro aperto le copertine
  del Premium restavano Mappa d'oro. Ora `libroDisegnaPagina` rifà il
  contesto se il piano è cambiato.
- **La grana del PDF a piastrelle si vede come una griglia**: le giunture
  delle piastrelle, in stampa e a schermo. Una sola immagine di grana per
  pagina, a 150 dpi.

- **Le rotte della pagina (Playwright) non vedono le richieste della service
  worker; quelle del contesto sì** (Chromium, Playwright 1.62). Le mappe
  passano dalla service worker, che le rifà per conto suo: `test/prova-mappa.js`
  risponde come Esri con `context.route`, e `rete-finta.js` porta anche i nomi
  di Esri al suo server locale. Senza, dal server delle prove una prova
  avrebbe parlato con Esri vero.
- **Qui la rete finta non va, su GitHub sì.** In questa macchina Chromium usa
  il proxy scritto in `HTTPS_PROXY` anche con `--no-proxy-server`, e i nomi
  delle CDN non arrivano al server locale (librerie mancanti, «0 KB di
  JavaScript»). Il proxy non si toglie: le prove che usano `rete-finta.js`
  (prova-avvio, prova-ai, prova-importa) si guardano su GitHub.
- **MapLibre arrotonda il livello dei pezzi** (`roundZoom` delle sorgenti
  raster): coi pezzi dichiarati da 362 px il livello è sempre quello sotto,
  ma a uno zoom intero (15) è lo stesso dei 256. Per la metà dei pezzi serve
  uno zoom con la virgola sotto il mezzo: 14,5 (`ZOOM_TAPPA`).
- **MapLibre con `validateStyle` acceso scarta tutto lo stile per una regola
  che non conosce**: con lo stile di Esri si spegne (`validateStyle:false`).
  E `isStyleLoaded()` è falso finché arrivano i pezzi: per sapere quando si
  possono aggiungere strati c'è `m._g.pronta`, messo da `style.load`.
- **In MapLibre la scheda (popup) non ha uno z-index, i segnaposto sì** (lo
  scelto, il pallino della posizione): un segnaposto vicino copriva la
  crocetta, e il dito apriva un'altra tappa. Ora l'ordine è quello di
  Leaflet: segnaposto (fino a 4), scheda (5), comandi e citazione (6). E la
  scheda si sposta lontano da comandi, citazione e tasti sopra la mappa
  contando 20 px intorno, perché le aree di tocco sporgono dai riquadri.
- **Il riquadro di una scheda appena nata può mentire per un fotogramma.**
  Una volta su quattro, nel fotogramma dopo l'apertura,
  `getBoundingClientRect()` dava la scheda dentro la mappa mentre la sua
  trasformazione (e lo schermo, un attimo dopo) la metteva 1.300 px più giù:
  la sistemazione non spostava niente e la scheda restava fuori vista. La
  posizione si calcola dalla trasformazione (`DOMMatrixReadOnly`) più la
  misura della scheda.
- **Ogni segnaposto di MapLibre è uno strato grafico a sé** (la sua
  trasformazione è 3D), e farne uno nuovo costa il suo disegno. Tutto il
  viaggio con 200 tappe rifaceva tutti i segnaposto a ogni zoom: 300–990 ms
  di blocco nel browser delle prove, dove il nostro JavaScript ne pesava 20.
  Ora ognuno ha la sua chiave (la tappa, o le tappe del gruppo), quello che
  non cambia resta, e sulla mappa vanno solo quelli a vista più mezzo
  schermo (le tappe stanno tutte nell'Elenco): 20–360 ms.
- **Toccato un segnaposto in Oggi, la mappa non va più sulla tappa**: la
  striscia delle tappe scorreva lì, e 180 ms dopo la mappa si ricentrava,
  disfacendo la sistemazione della scheda (tre movimenti per un tocco). La
  tappa toccata è già a vista; la scheda, se serve, sposta la mappa da sola.
- **Per WebGL nelle prove basta `--enable-unsafe-swiftshader`.** Per un
  giorno `apriBrowser` ha avuto anche `--use-angle=swiftshader` e
  `--ignore-gpu-blocklist`, credute necessarie: facevano passare da
  SwiftShader tutto il disegno della pagina. Una mappa nasceva in 1,4 s
  invece di 0,15, il giro delle schermate durava 70 s invece di 48, e su
  GitHub la batteria è passata da 66 minuti a quasi due ore, con
  accessibilita e schermi-grandi fermate ai 15 minuti e altre quattro rosse
  per i tempi (movimento, ricordo, la rete lenta di avvio). Il Chromium di
  Playwright ha WebGL anche senza opzioni: prima di aggiungerne una, la si
  misura. Le stesse due cambiavano anche il disegno di un SVG su una tela (le
  icone ridisegnate per il confronto avevano 400 pixel di bordo diversi):
  `fai-le-icone.js` disegna con `apriBrowser({ webgl: false })`.
- **La mappa di Oggi rinasceva a ogni disegno della Home** (`renderHome` la
  toglieva e la rifaceva): con Leaflet costava poco, con MapLibre ogni volta
  un WebGL nuovo, gli shader, lo stile e i pezzi da capo, e la mappa che
  lampeggiava a ogni spunta o sincronizzazione. Un giro delle schermate ne
  faceva nascere 49, 39 di Oggi. Ora resta viva (`homeMapTenibile`): il suo
  riquadro prende il posto di quello vuoto del disegno nuovo, e si rifanno
  solo segnaposto e percorso. Stesso giorno, resta dov'era; altro giorno, va
  sulla tappa in mano; lingua cambiata, rinasce (le scritte di Esri sono
  nella lingua dell'app). Nel giro, 12 mappe invece di 49.
- **MapLibre si chiede a schermata d'apertura sparita** (`dopoLApertura` in
  `chiediMappe`): 270 KB compressi, e col campo debole chiesti durante
  l'avvio contendevano la banda alla prima schermata. La prova dell'avvio
  con la rete lenta (prova-avvio, 10) conta il JavaScript dell'avvio senza
  la libreria della mappa e controlla che MapLibre arrivi dopo; e misura la
  copia senza commenti, quella che arriva ai telefoni (col file coi commenti
  il blocco delle mappe, 14 KB compressi, bastava a passare il limite).
- **Le attese fisse nelle prove non reggono il WebGL fatto dal processore.**
  Un foglio misurato dopo 450 ms era ancora a metà salita mentre sotto si
  disegnava la mappa di Oggi; un controllo fatto con la macchina carica (due
  prove insieme) cadeva per i tempi. Si aspetta lo stato (il foglio fermo,
  `m42` a zero; la mappa nata), non i millisecondi; e i tempi si misurano
  con una prova sola alla volta, come su GitHub.
- **Un numero scritto a mano in una prova invecchia**: prova-ai voleva almeno
  6 librerie in sottofondo, che erano 6 con Leaflet. Ora le conta dalla
  lista di `sw.js`.

- **Il giro delle schermate inghiottiva gli errori dei passi** (scoperto il
  17 ottobre). Un passo che si rompeva finiva in un `console.log`, e la misura
  guardava la schermata di prima credendola quella nuova. Così un `t()` messo
  dove `t` è il viaggio (in `buildTT`: lì la traduzione è `tv()`, lo dice
  anche CLAUDE.md) ha rotto la Time Table per un pomeriggio senza che il giro
  dicesse niente. Adesso `giro()` mette il passo rotto fra gli errori, e
  `prova-accessibilita` boccia il giro se ce n'è anche uno. Lo stesso giro ha
  trovato un passo rotto da sempre: «nuovo hotel» apriva il foglio senza
  l'albergo che l'app prepara prima.
- **axe guardato sulle singole schermate non vede la pagina.** Il meta
  viewport bloccava lo zoom (`user-scalable=no`), una violazione critica, ma
  sta nella testa del documento e non dentro uno strato. La prova adesso fa
  anche un giro di axe sul documento intero.
- **Un commento con dentro un `<div` falsa il conto dei div** del punto 3 di
  CLAUDE.md, che è un `grep`: nei commenti si scrive «div» senza il segno.
- **Dentro un `<details>` chiuso le cose hanno un riquadro** ma non si vedono:
  `getClientRects()` non basta per dire visibile, ci vuole anche
  `checkVisibility()`.
- **Un elemento `position:fixed` con `left:50%` ha a disposizione metà
  schermo**: il messaggio in basso andava su tre righe anche quando ne
  bastava una. Con `width:max-content` prende la larghezza del testo.
- **I link corti di Google spesso non portano le coordinate.** Il rimando
  di `maps.app.goo.gl` va a `google.com/maps/place/Nome,+Indirizzo/data=…`
  con dentro il nome e un codice di Google (`!1s0x…:0x…`), non la posizione:
  le coordinate stanno solo nella pagina, e leggerle da lì vorrebbe dire
  smontare l'HTML di Google. Per questo la ricerca per nome non è un ripiego
  raro, è la strada normale per molti link. E dall'Europa (la funzione gira a
  Stoccolma) Google manda alla pagina dei consensi: l'indirizzo vero sta nel
  parametro `continue`, e non si accetta niente a nome di nessuno.
- **Un ponte caduto si salta per un minuto, anche nelle prove.** La prima
  prova sui link col solo nome era rossa: la ricerca finta rispondeva solo
  dal ponte degli indirizzi, ma all'avvio una richiesta al ponte era andata
  a vuoto (`ponteGeoRotto`) e per un minuto l'app chiedeva diretta a
  Nominatim. L'app aveva ragione; la prova fingeva una strada sola. Una
  ricerca finta risponde da tutte e due.
- **Il `.gitignore` scarta ogni PNG** (le schermate che le prove salvano):
  le icone nuove sul disco c'erano, le prove passavano, e nel commit non
  sarebbero entrate. Hanno un'eccezione (`!icone/*.png`), e
  `prova-installazione` chiede a git se le prende. Un PNG che deve stare nel
  repo fuori da `icone/` vuole la sua eccezione.
- **Il token che pubblica le funzioni scade.** `funzioni.yml` dice «una
  volta sola», ma il token di supabase.com ha una scadenza: dopo un mese di
  pubblicazioni riuscite, al merge della miglioria 12 la CI ha risposto «401
  Invalid access token» e la funzione nuova non è partita. Le prove erano
  tutte verdi, perché non parlano col Supabase vero. Dopo un merge che tocca
  `supabase/functions/` si guarda anche com'è andata «Funzioni».
- **Una libreria servita a metà nelle prove mostra un'altra app.** Il giro
  delle schermate serviva in locale `leaflet.js` ma non `leaflet.css`: qui
  la mappa girava senza il suo foglio di stile, coi controlli fuori dai loro
  angoli, e sul server delle prove (dove la CDN risponde) col foglio vero. Lì
  la scritta «Leaflet | © OSM» stava sopra il tasto 🧭 e gli mangiava il
  bordo e il tocco: un difetto vero, sui telefoni di tutti, che qui non si
  vedeva. Di una libreria si servono tutti i pezzi, o la prova guarda una
  pagina che nessuno vede.

- **L'area invisibile da 44 px parte dall'interno del bordo** (blocco «Tutto
  quello che si tocca dev'essere grande abbastanza» nel foglio di stile,
  prove `prova-tocchi` e `prova-a-portata`). Su un tasto da 38 px col bordo
  da 1 px, `::after{inset:-3px}` aggiunge 2 px fuori, non 3: i tasti in alto,
  «+ Aggiungi», «+ Spesa», «✓ Pagato» e le pillole della scheda del viaggio
  arrivavano a 42 px. `prova-tocchi` li credeva da 44 perché sommava i numeri
  del foglio di stile; adesso conta il bordo, e `prova-a-portata` tocca
  davvero i punti intorno al centro (`elementFromPoint`), che è la misura che
  non mente. Toccando ha trovato anche il resto: il nome della città, che
  viene dopo nella pagina, si prendeva la parte di sotto dell'area di «22° ·
  Meteo ›» (adesso la temperatura ha `z-index:1`), e i messaggi in basso
  coprivano per tre secondi «＋ Aggiungi» e «↩ Annulla». Allora la cura è
  stata `pointer-events:none`; dal 18 ottobre (miglioria 11) un messaggio
  si chiude con un tocco, quindi i tocchi li prende, e per questo **si
  sposta** dove non copre un tasto principale (`messaggioAlPosto`: sopra la
  barra, sotto la testata o in cima, il primo libero).
- **Un tasto che si trascina deve sapere se il dito è giù** (`initTTFab`).
  `pointermove` col dito arriva solo a dito premuto, ma col mouse o col
  trackpad dell'iPad arriva anche passandoci sopra: «＋ Aggiungi» della Time
  Table scappava dal puntatore e il clic finiva sulla griglia. Su iPhone non
  si vedeva; l'ha visto Playwright, che tocca col mouse.
- **Un testo diviso in due pezzi dentro un contenitore flex diventa due
  colonne** (`occhiello`, `.hh-tap`). Per non spezzare «GIORNO 2 DI 4» l'ho
  chiuso in uno `<span>`: col nome corto andava bene, ma l'occhiello è
  `inline-flex`, e con «Viaggio di nozze in Giappone e Corea 2026» il nome e
  il giorno si sono messi affiancati, su tre righe strette, e la mappa della
  Home è finita 4 px sotto la barra. In locale passava (caratteri di
  ripiego); coi caratteri veri, cioè in CI e sul telefono, no. Adesso
  l'occhiello della Home scorre come testo (`display:block`). Prima di dire
  che la Home ci sta, `prova-piega` va girata anche coi caratteri veri.
- **Una nascita rimandata va annullata quando ne arriva un'altra**
  (`buildDayMap`, prova `prova-giornata`). La mappa della giornata nasce in
  un `setTimeout`; due chiamate di fila (la Time Table che si apre mentre
  Leaflet arriva e `mappaArrivata` la ridisegna) lasciavano in attesa due
  nascite sullo stesso riquadro, e la seconda si fermava con «Map container
  is already initialized». In locale non capitava mai, sul server delle
  prove sì: là i tempi sono altri. Adesso resta in attesa solo l'ultima
  (`_dayMapAttesa`). Vale per ogni cosa disegnata «un attimo dopo».
- **Le parole sotto le icone della barra in basso a 320 px non ci stanno**
  (sopra, «Nessuna funzione nascosta»): 281 px contro 311–389. Prima di
  riprovarci con sette voci, rifare il conto: servono meno voci, non parole
  più piccole (sotto i 10 px non si legge).

- **⚠️ Su iPhone `new Notification` non funziona, e nessuno se ne accorgeva**
  (blocchi `GLI AVVISI` e `IL FOGLIO DEI PERMESSI`, `notificationclick` in
  `sw.js`, prova `prova-avvisi`). In Safari `Notification` non esiste
  proprio; nell'app sulla Home iOS vuole la notifica fatta dalla service
  worker, `registration.showNotification`. Il risultato era che su iPhone
  restava solo un toast di due secondi e mezzo, e la prossimità e i
  consigli sul web non avevano proprio una notifica. Le cose da sapere:
  - **Tutti gli avvisi passano da `avvisa()`**: promemoria, ora di partire,
    da prenotare, prenotazione in scadenza, tappa vicina, consiglio, A
    raccolta. Una sola chiamata a `showNotification` in tutto il file, e una
    prova la conta. L'app nativa ha il suo canale (`nNotify`, il ponte
    Capacitor) e resta com'e': li' la notifica web non parte.
  - **Servono tutti e due i sì**: `app.consentNotif` e il permesso del
    telefono (`notifichePermesse`). Senza, o dove le notifiche non ci sono,
    l'avviso e' un banner nell'app (nella fila di `proxQueue`, uno alla
    volta), con «Apri» e «Chiudi». Con l'app davanti agli occhi il banner
    c'e' comunque: iOS non promette di mostrare la notifica di un'app che si
    sta guardando. Tappa vicina, consiglio e A raccolta, che a schermo hanno
    gia' il loro foglio o banner, mandano la notifica solo con l'app in
    secondo piano (`soloNascosta`).
  - **Il tocco porta nel punto giusto** perche' la notifica porta con se'
    `dove` (viaggio, tappa, posto, chiamata). La service worker, con l'app
    aperta, la porta davanti e le manda un messaggio (niente ricarica); da
    chiusa la apre con `#avviso=...`, che l'app mette da parte all'avvio
    (`GEPPGO_AVVISO`) prima che l'indirizzo venga riscritto in `#c=...`.
    Poi `vaiAllAvviso`: quello che nel frattempo non c'e' piu' (una tappa
    cancellata, una chiamata scaduta) porta solo dentro l'app.
  - **Gli avvisi arrivano solo con GeppGo aperta**: i controlli girano nella
    pagina (un giro al minuto, e la posizione col GPS), e iOS ferma una PWA
    poco dopo che va in secondo piano. Con l'app chiusa non arriva niente:
    servono le notifiche push, cioe' l'app nativa. Il Profilo lo dice
    («Avvisi e notifiche») e il foglio pure; il calendario esportato invece
    avvisa anche ad app chiusa. Non promettere di piu': il vecchio foglio
    diceva «anche a schermo bloccato», e sul web era falso.
  - **I permessi in un foglio solo**: il GPS la prima volta apriva il foglio
    delle notifiche e, sopra, quello della posizione, con la domanda di iOS
    partita in mezzo. Adesso `chiediPosizioneEAvvisi` mostra un foglio che
    spiega tutte e due; con «Continua» le notifiche (e la bussola, che vuole
    anche lei il tocco) si chiedono dentro il tocco, la posizione dopo che
    le notifiche hanno risposto. «Non ora» non accende niente e se ne
    riparla la volta dopo. Solo notifiche (un promemoria, i consigli):
    `chiediAvvisi`, lo stesso foglio senza la posizione.
  - **Safari su iPhone senza Home non chiede le notifiche**: non ci sono. Lo
    spiega una volta (`geppgo2_notif_safari`) e porta alla guida della Home
    (`mHome`). Dopo un «Non ora» le notifiche si accendono dal Profilo:
    prima, una volta detto no, restavano spente per sempre.
  - **La prenotazione in scadenza gira a ogni apertura**: sul web prima non
    diceva niente (solo `nNotify`, nativo); adesso parla, ma una volta al
    giorno per prenotazione su ogni telefono (`geppgo2_scadenze_dette`).
  - **Nelle prove la service worker si finge**: da `file://` una vera non si
    registra, e `getRegistration` non da' niente. `prova-avvisi` finge
    `navigator.serviceWorker` (con una registrazione che tiene le notifiche),
    `Notification` col suo permesso e la posizione, e prova il gestore del
    tocco di `sw.js` in Node con un `self` finto.
- **⚠️ Due telefoni sullo stesso viaggio: prima vinceva l'ultimo che
  scriveva, e l'altro perdeva tutto** (blocchi `I CAMPI DEL VIAGGIO, CAMPO
  PER CAMPO` e `LA VALIGIA E LE IMPOSTAZIONI NEL CLOUD`, prove
  `prova-cloud-personale` e `supabase-prova-personale.sql`). Spese, tappe e
  alberghi si univano già voce per voce; il resto del viaggio no: `syncPush`
  riscriveva il viaggio intero sopra quello del cloud, e il nome cambiato da
  uno spariva sotto le date cambiate dall'altro. Le cose da sapere:
  - **Ogni campo del viaggio ha la sua ora** (`_ct`, dentro il viaggio
    stesso, così arriva agli altri senza colonne nuove). La mette `save()`,
    confrontando il viaggio con la sua ombra (`ombraCampi`): un campo
    cambiato prende l'ora di adesso. Quello che arriva dal cloud aggiorna
    l'ombra **senza** timbrare, altrimenti ogni telefono timbrerebbe le
    modifiche degli altri come sue. Il primo giro dopo l'aggiornamento non
    timbra niente: un viaggio che il telefono vede per la prima volta non ha
    «modifiche».
  - **L'ordine delle regole in `sceltaCampo`**: uguali → resta; tutti e due
    con l'ora → vince la più recente; c'è la base (`lastPush`, l'ultima
    versione arrivata al cloud) → vince chi l'ha cambiato; uno solo con l'ora
    → vince lui; altrimenti chi deve vincere. La base è quella che fa unire
    senza perdite **i viaggi salvati prima, senza ore**.
  - **La stessa ora su due valori diversi non vuol dire «pari»**: vuol dire
    che uno dei due è cambiato senza ora nuova, cioè un telefono rimasto
    all'app di prima, che le ore non le scrive ma quelle che c'erano se le
    porta dietro. Lì decide la base. Con «a parità vince il nostro» il nome
    cambiato da quel telefono tornava indietro anche nel cloud.
  - **Un valore di partenza scritto dall'app sembra una scelta appena
    fatta**: `save()` timbra tutto quello che cambia, e un «ask» messo al
    posto del vuoto passava sopra al navigatore scelto su un altro telefono
    (`navGo` adesso rimette il valore com'era, anche vuoto). Le impostazioni
    vuote non partono, e nemmeno quelle uguali al valore di serie e senza
    ora (`IMP_DI_SERIE`): un telefono appena installato, arrivato per primo
    nel cloud, riportava a 200 il raggio degli avvisi scelto prima
    dell'aggiornamento sull'altro telefono. Prima di scrivere un valore di
    partenza in un campo che si sincronizza, chiedersi se non vada lasciato
    vuoto.
  - **`syncPush` legge prima di scrivere**: rilegge il viaggio dal cloud, se
    è cambiato dall'ultima volta lo unisce col suo, e manda l'unione. Se
    l'unione è uguale al cloud non scrive niente.
  - **L'unione rimette il risultato nello stesso oggetto** (`rimettiViaggio`),
    perché altre parti dell'app lo tengono in mano, e ci rimette quello che
    `cleanTrip` toglie e che non viene dal cloud: il legame col cloud, i
    ruoli (`decorateTrip`) e la valigia di una volta (`packing`), che senza
    andava persa al primo giro su chi non aveva più aperto la valigia.
  - **Il database riordina le chiavi dei jsonb**: confrontare due viaggi con
    `JSON.stringify` dà «diversi» anche quando sono uguali, e ogni giro
    rimanderebbe tutto. Si confronta con `jsonStabile` (`allineato`).
  - **Un compagno tolto lascia una lapide** (`_delPart`), come spese e tappe.
    Senza, il telefono che l'aveva ancora lo rimetteva al giro dopo. Anche i
    doppioni tolti da `migrateData` la lasciano, e si tiene sempre l'id più
    piccolo: due telefoni che tengono id diversi se li rimandano a vicenda.
  - **Il ripristino di un viaggio condiviso fa una copia con un id nuovo.**
    Con lo stesso id (o lo stesso `cid`), al primo giro il controllo dei
    doppioni di `pullCloud` avrebbe cancellato dal cloud il viaggio del
    gruppo con `elimina_viaggio`. La copia non passa da `canCreateTrip`: conta
    nel piano gratuito, ma non viene fermata al limite.
  - **La valigia e le impostazioni stanno in `dati_personali`**, una riga per
    persona e per cosa, che legge solo chi l'ha scritta. Ogni voce della
    valigia ha la sua ora (`t`) e le voci tolte lasciano una lapide
    (`geppgo2_packtolte_<viaggio>_<account>`); le impostazioni hanno le ore in
    `app.settingsT`. **A parità d'ora vince il cloud**: con «vince il
    telefono» due telefoni si rimandano lo stesso valore per sempre. Restano
    di ogni telefono la lingua (segue il telefono, e cambiarla ricarica la
    pagina), la posizione del tasto «+» (dipende dallo schermo), il permesso
    delle notifiche, il piano, il viaggio aperto, la vista e tutte le
    memorie (cambi, mappa, percorsi, punti di ripristino).
  - **Due valigie della stessa persona hanno id diversi**: i suggerimenti
    dell'app nascono con `uid()` su ogni telefono, e chi aveva già due
    telefoni alla prima unione si ritrovava tutto doppio. La stessa voce
    (stesso nome, senza maiuscole, come per l'importazione) resta una sola:
    l'id più piccolo, il contenuto più recente, le altre fra le tolte. E i
    suggerimenti nascono con `t:0`, perché non sono una scelta di nessuno:
    con l'ora di adesso quelli fatti dopo su B cancellavano la spunta messa
    prima su A.
  - **Senza la tabella l'app non dice niente**: Supabase risponde `PGRST205`
    (o `42P01`), l'app smette di provarci fino alla prossima apertura e
    tiene tutto sul telefono.
  - **Il tempo reale ignora gli altri telefoni dello stesso account**
    (`updated_by===myUid` si scarta per non ricevere l'eco di sé): fra due
    telefoni della stessa persona le modifiche arrivano al giro successivo,
    non all'istante.
  - **La pulizia di `supabase-schema.sql` deve elencare ogni tabella con
    regole che usano `is_trip_member`**: al secondo lancio la funzione non si
    toglie finché c'è una regola appesa, e lo schema si ferma a metà. È
    successo di nuovo con `dati_personali`.
  - **Nelle prove l'avviso «I tuoi viaggi sono solo su questo telefono» è
    già visto** (`test/browser.js`): dal 12 ottobre compare alla prima
    apertura a chi ha già viaggi, e copriva lo schermo in metà delle prove.
    Per vederlo: `newPage({ avvisi: true })`.
- **⚠️ I dati di chi non ha l'account stanno solo nel telefono, e si perdono
  in modi che la persona non vede** (blocco `I DATI AL SICURO`, prova
  `prova-dati`). Dove stanno: tutto `app` in localStorage (`geppgo2`), le
  valigie accanto (`geppgo2_pack_<viaggio>_<account o local>`), le foto e i
  pezzi di mappa in IndexedDB (`geppgo_ph`, negozi `ph` e `tessere`). Si
  perdono cambiando telefono, cancellando i dati del browser, e su iPhone
  anche da soli: **Safari, senza l'app sulla Home, dopo sette giorni senza
  visite cancella tutto quello che il sito ha scritto**. E l'app sulla Home
  ha una memoria sua: installarla non porta con sé i viaggi fatti in Safari.
  Le cose da sapere:
  - **Il vecchio «Esporta dati» era solo il JSON di `app`**: niente foto,
    niente valigie (che stanno in altre chiavi). Chi cambiava telefono senza
    account le perdeva convinto di averle salvate. Adesso è uno zip
    (`geppgo.json` per primo, poi `foto/`), fatto con fflate: le foto sono
    già JPEG e entrano senza ricomprimerle, una alla volta, e lo zip diventa
    un Blob ogni 8 MB per non tenere tutto due volte in memoria. Oltre
    300 MB stimati non si parte: lo si dice e si propone il file senza foto.
  - **Il foglio Condividi vuole un tocco fresco**: preparare lo zip ne fa
    passare troppo, quindi il tasto «Condividi o salva» compare a file
    pronto. Chrome in Linux (le prove) non ha `navigator.share`: le prove lo
    fingono, e senza si scarica.
  - **Il ripristino legge lo zip a pezzi** (`f.stream()` e `Unzip`) e scrive
    le foto mentre arrivano; i dati si sostituiscono solo alla fine, dopo un
    punto di ripristino. Uno zip rifatto da un altro programma può avere le
    foto prima del JSON e tutto dentro una cartella: si aspetta il JSON e i
    nomi si leggono da `foto/` in poi.
  - **Gli avvisi dell'avvio partono 2,5 secondi dopo l'apertura**: chi creava
    il primo viaggio prima passava per uno che i viaggi li aveva già, e il
    foglio «solo su questo telefono» non compariva. I viaggi dell'avvio si
    contano subito (`VIAGGI_ALL_AVVIO`).
  - **La valigia sta sotto il nome di chi l'ha fatta** (`local` senza
    account): creando l'account sembrava vuota. `packingRecupera` la copia
    (non la sposta) da `local`, e solo da lì: quella di un altro account
    sullo stesso telefono resta sua.
  - **Una foto si carica una volta sola** (`fotoSuCloud`): il giro dei due
    minuti, le foto appena aggiunte, «Aspetta e sincronizza» e i viaggi che
    arrivano nel cloud creando l'account possono incrociarsi sulla stessa.
    Chi arriva secondo aspetta il caricamento in corso, e prima di partire la
    foto si rilegge da IndexedDB: una copia vecchia in mano a un altro giro
    la caricava due volte.
  - **Le modifiche in attesa si contano rispetto a `lastPush`**, voce per
    voce (una spesa, una tappa, un albergo, un campo del viaggio); un viaggio
    mai arrivato al cloud conta uno. Le foto in attesa sono quelle senza
    `cloudId` di un viaggio che c'è ancora (quelle dei viaggi cancellati non
    partirebbero mai).
- **In questo ambiente `npm install` si ferma con un 403 su
  `cdn.sheetjs.com`** (il proxy non lo lascia passare, e il lockfile non ha
  SheetJS, quindi npm lo riscarica). Un pacchetto nuovo si mette a mano:
  `npm pack <nome>@<versione>` dal registro, controllo dell'impronta,
  copiato in `node_modules`, e scritto in `package.json` e nel lockfile. Le
  prove automatiche di GitHub invece SheetJS lo raggiungono.

- **⚠️ L'assistente: quattordici copie dello stesso `fetch`, e nessuna con un
  tempo massimo.** Col campo debole una richiesta restava appesa per sempre,
  col tasto morto e «Sto pensando...». Adesso tutte passano da `chiediAI`
  (blocco `L'ASSISTENTE: UNA PORTA SOLA`; il quadro completo in
  `GUIDA-AI.md` §3), e in tutto il file c'è **una** `fetch` verso il ponte,
  dentro `aiRichiesta`: `prova-ai` lo conta. Le cose da sapere:
  - **La quota finita ha un codice suo.** Il ponte nuovo risponde 429 con
    `error.type: 'quota_finita'` e `riprova_alle` (la prossima mezzanotte
    UTC, quando Workers AI ridà i Neuron del giorno), e l'app dice l'ora del
    ritorno nell'ora del telefono. Il ponte vecchio la mandava come 502 col
    messaggio del servizio dentro: `aiTipoErrore` la riconosce ancora dal
    testo e la tratta come un 429. Un 5xx si ritenta; una quota finita no,
    perché insistere allunga la coda.
  - **Il tempo massimo vale per tentativo**, e un tempo scaduto non si
    ritenta: se il modello è così lento, una seconda attesa uguale non la
    vuole nessuno.
  - **Il tasto si prende da `window.event` all'inizio della funzione chiamata
    dal tocco** (`tastoDelTocco`), prima del primo `await`: dopo, l'evento non
    c'è più. Lo si spegne subito, nello stesso giro del tocco, così il
    secondo tocco cade su un tasto spento.
  - **Chi scrive una scritta d'attesa prima di chiamare controlla
    `aiInCorso` prima di scriverla.** Se no il secondo tocco (fermato da
    `chiediAI`) cancellava la scritta della prima richiesta ancora in viaggio.
  - **Le richieste restano scritte in italiano; cambia la lingua della
    risposta**, con una riga in `system` (`aiRigaLingua`). Le parole che l'app
    rilegge — categorie, chiavi e valori del JSON, `LUOGHI:`, `[MODIFICA]` —
    devono restare identiche, e la riga lo dice.
  - **Quello che non serve non si manda**: `aiSenzaDatiPersonali` (email,
    IBAN, carte con la cifra di controllo, telefoni col prefisso
    internazionale, righe «Ospite: …») e `aiImmagineLeggera` (la foto
    ridisegnata, senza GPS). Sono filtri a regole: qualcosa sfugge, e la
    privacy lo dice.
  - **Per le prove: `context.setOffline(true)` non ferma le rotte di
    Playwright.** Una richiesta intercettata con `route.fulfill` arriva lo
    stesso: il codice vecchio, «senza rete», trovava i posti. Per dire che
    non parte niente si contano gli eventi `request`. E i trenta secondi li fa
    passare l'orologio finto (`page.clock.install()` e `fastForward`), non
    l'attesa vera.
  - **Le funzioni che non hanno bisogno di un modello non lo usano.** Gli
    orari di apertura e il controllo dei posti di una lista incollata
    passavano dalla ricerca web dell'assistente: adesso sono OpenStreetMap
    (`orariOsm`/`orariDelGiorno`, `verificaPosti` con `geoSearch`). Gratis,
    senza quota, e mandano fuori solo il nome del posto. Il campo
    `opening_hours` si legge nelle forme che si trovano quasi sempre; per le
    altre (feste, alba e tramonto, commenti) si tiene la scritta originale, e
    un giorno che nessuna regola nomina, per OpenStreetMap, è chiuso.
  - **La ricerca sul web non la decide l'app e non la scrive il modello.**
    L'app manda l'elenco di cosa si può cercare (`aiRicercaPer`: posti che
    stanno sulla mappa, destinazione, date; fuori le voci col nome di un
    compagno, un'email, un telefono, un numero lungo). In chat il modello
    chiede di cercare con una riga `CERCA: argomento | luogo | data`, e la
    domanda per Tavily la compone il ponte solo con pezzi dell'elenco e un
    argomento tradotto da una lista fissa: anche se il modello ci mette un
    nome e un telefono, a Tavily non arrivano. Due prove lo controllano, una
    sul ponte e una sull'app.
  - **La `MAPPA_APP` intera erano 28 KB a ogni messaggio.** Sul piano
    gratuito ogni token conta: adesso parte l'indice (la prima frase di ogni
    voce, 4 KB) e le voci complete solo quando la domanda è sull'uso
    dell'app, scelte con parole chiave nelle cinque lingue
    (`mappaPerDomanda`). Una voce nuova della mappa va aggiunta anche in
    `MAPPA_CHIAVI`, se no si vede solo nell'indice.
  - **Un PDF scansionato parte come immagini** (le prime tre pagine, 1100
    px, JPEG): da un'immagine nomi e numeri non si tolgono, e la privacy lo
    dice. Le immagini stanno sotto il limite del ponte (4 per richiesta, 1,1
    milioni di caratteri l'una, 1,5 MB in tutto): sul piano gratuito un
    Worker ha 10 ms di calcolo, e un corpo enorme se li mangerebbe.
  - **Se Gemma 4 su Workers AI «ragioni» prima di rispondere non si è
    potuto verificare da qui** (documenti di Cloudflare non raggiungibili).
    Il ponte si difende: toglie il ragionamento dal testo, e se la risposta
    arriva vuota perché i token sono finiti riprova una volta col doppio.
    `/prova` dice se il modello ragiona; se succede spesso, la variabile
    `OPZIONI_MODELLO` del Worker passa al modello le opzioni per spegnerlo
    (`GUIDA-AI.md` §2g), senza toccare il codice.
  - **Il Worker si prova in Node** importandolo da un indirizzo `data:`, con
    un modello finto al posto del collegamento `AI` e un `fetch` finto al
    posto di Tavily (`prova-ponte-ai`). Nel file del Worker niente export con
    nome oltre al `default`: Cloudflare può rifiutare il deploy.
  - **SheetJS non si scarica più in sottofondo**: pesa più di tutte le altre
    librerie insieme e serve solo a chi importa. Sta in `LIBRERIE_AL_MOMENTO`
    di `sw.js` (che la porta da una versione all'altra della cache, ma non la
    scarica da sola) e ha `alMomento:true` in `LIBRERIE` dell'app; arriva
    quando si apre l'importazione e da lì resta. `prova-avvio` controlla che
    le due liste combacino.
- **⚠️ I link delle email non facevano entrare nessuno, e per mesi non se n'è
  accorto nessuno.** Supabase, col flusso «implicit», riapre l'app con i
  token dopo il cancelletto (`#access_token=…&refresh_token=…&type=…`, o
  `#error_description=…`). La configurazione riscriveva ogni cancelletto che
  non fosse un invito in `#c=…` **durante il caricamento**, e il cloud
  arrivava dopo: il link apriva l'app senza far entrare, e il link scaduto
  non diceva niente. Adesso il cancelletto si mette da parte prima di ogni
  riscrittura (`GEPPGO_LINK_EMAIL`) e non si tocca; lo legge `supaBoot`, che
  entra con `setSession` e secondo `type` apre «Nuova password» (recovery),
  dice «Account confermato» (signup) o entra e basta; poi toglie i token
  dalla barra. Il client si crea con `detectSessionInUrl:false`: il
  cancelletto lo legge l'app, una volta sola, anche quando la libreria
  arriva dopo. Il flusso resta «implicit», ed è una scelta: su iPhone il link
  si apre in Safari anche se la richiesta parte dall'app sulla Home, che ha
  una memoria sua, e PKCE vorrebbe la stessa memoria. Per chi usa l'app
  dalla Home la strada è «Ho un codice o un link di recupero», che ora vale
  per tutte e tre le email: un link incollato dice il suo `type`, un codice
  a 6 cifre usa il tipo dell'ultima richiesta salvata
  (`geppgo2_richiesta_email`), se no prova recovery, email, signup. In
  supabase-js 2.x `magiclink` e `signup` sono deprecati: si verifica con
  `email`. L'indirizzo di ritorno è la costante `INDIRIZZO_PUBBLICO`
  sull'origine di Pages, e va scritto **identico** (con `%20`) fra le
  Redirect URLs di Supabase, se no Supabase lo scarta senza dirlo e manda
  alla Site URL. `prova-link-email`.
- **Importare un viaggio da Excel, CSV o celle incollate** (`IMPORTA DA UNA
  TABELLA`, `prova-importa`). Tutto si legge sul telefono: i CSV a mano
  (separatore indovinato, UTF-8 o Windows-1252, UTF-16 di Excel), i file di
  Excel/Numbers con SheetJS caricata al momento. Le date di Excel sono numeri
  (giorni dal 30/12/1899): si convertono a mano in UTC, mai passando dal fuso
  del telefono. Giorno/mese o mese/giorno si decide sulla colonna intera (13/08
  non può che essere agosto; se è tutto ambiguo vince la lettura con le date
  più vicine). Una data scritta una volta vale per le righe sotto, come si fa
  in Excel. Le righe di tipo albergo diventano Hotel (check-out: la riga di
  uscita, o «3 notti», o l'albergo dopo); i costi spese previste
  (`pushAutoExp(..., zitto)`). Tre cose scoperte strada facendo:
  - **`uid()` dava doppioni.** Era l'ora più un numero a caso fino a 10.000: cento
    attività create nello stesso millesimo avevano buone probabilità di due id
    uguali (tocchi una, si apre l'altra). Ora è sempre crescente.
  - **Nominatim riceveva raffiche.** Un viaggio nuovo chiedeva la stessa città
    tre volte nello stesso istante (mappa, meteo, scheda), e i luoghi trovati
    facevano partire insieme le loro foto. Ora `ensureDestLoc` riusa la
    ricerca in corso (e non richiede per cinque minuti una città che non
    trova), e `fetchGeo` mette in fila le richieste dirette a Nominatim, una
    ogni 1,1 secondi. Col ponte acceso non cambia niente: la fila vale quando
    il telefono chiede da solo. Prezzo: senza ponte, all'avvio il meteo
    scaduto si rifà un secondo più tardi (`prova-cielo` ora lo aspetta fino
    a sei secondi, invece di 1,4).
  - **Il «Si parte?» sta in una colonna sola.** Tre tasti affiancati a 320 px
    non ci stanno: «Importa da Excel o CSV» sta sotto agli altri due.
- **I caratteri fermavano la prima schermata.** Erano un `@import` in cima al
  CSS: la pagina aspettava Google prima di disegnare. Ora `preconnect` più un
  `<link>` con `media="print"` che diventa `all` quando arriva, e
  `display=swap`; la service worker tiene foglio e file in `geppgo-caratteri`
  (una cache senza versione nel nome, che una versione nuova non butta), e al
  primo avvio scarica l'alfabeto latino. Offline il foglio si dà dalla copia e
  si prova a rinnovarlo in sottofondo; il file non si richiede.
- **Di cosa è fatto l'HTML** (1,55 MB, 467 KB compressi, misurato il 7
  ottobre 2026): codice 639 KB, traduzioni 324, commenti JS 257, markup 94,
  CSS 87, commenti CSS 35, `MAPPA_APP` 25, la libreria QR incorporata 24,
  tabelle di dati 10, commenti HTML 7, SVG 6. Niente immagini incorporate.
- **⚠️ Il recupero della password si poteva saltare con la croce.** Provato
  su iPhone: aperto il link di recupero, la X chiudeva «Nuova password» e si
  restava dentro senza averla cambiata (chi ha in mano la mail ha l'account).
  Ora una sessione nata da un recupero (link, codice a 6 cifre o evento
  `PASSWORD_RECOVERY`) rende il foglio **obbligatorio** (`obbligaNuovaPassword`,
  classe `obbligatorio`): niente croce né maniglia, fondo pieno sopra tutto,
  anche sopra la schermata d'accesso, e solo «Salva nuova password» o
  «Annulla» (che fa uscire). Si ferma in tre punti: `closeSheet` lo rifiuta
  (ci passano il tocco fuori, il trascinamento e ogni altra chiusura), il
  gesto indietro trova uno stato in più nella cronologia (`pushState`, e
  `popstate` lo rimette), e il segno `geppgo2_recupero` nel telefono lo fa
  ricomparire dopo una ricarica: `PASSWORD_RECOVERY` arriva una volta sola.
  Il segno vale solo per l'account che l'ha messo (`uid`): senza sessione o
  con un altro account si butta. Dopo il salvataggio si esce dagli altri
  dispositivi (`signOut({scope:'others'})`) e il messaggio lo dice. «Cambia
  password» dal Profilo resta il foglio libero di prima. `prova-link-email`
  R1–R7.
- **Una prova che passa la mattina e cade il pomeriggio.** La time-table si
  apre sull'ora di adesso: `prova-tempi` trascinava col mouse la tappa delle
  10, che dopo mezzogiorno sta sopra la vista, e il dito non la prendeva.
  Rossa in CI e qui, identica, senza che il codice c'entrasse (lo stesso
  rosso sul codice di prima). Prima di trascinare si porta la tappa in vista
  (`scrollIntoViewIfNeeded`). Fermare l'orologio della pagina non si può:
  ferma anche la coda dei percorsi, che conta il tempo con `Date.now`.
- **`prova-ruoli` rossa a caso, solo sul server delle prove.** La prova
  finge di essere dentro scrivendo `myUid` a mano. Il recinto lascia passare
  le CDN, e lì la libreria del cloud arriva davvero: se arriva a metà prova,
  l'avvio legge «nessuna sessione» e rimette `myUid` a null. Qui la CDN non
  risponde, quindi in locale passava sempre. Ora la prova ferma la libreria
  (non le serve). Le altre che scrivono `myUid` a mano (`account`, `foto`,
  `inviti`, `raccolta`) finora non hanno dato segni, ma il rischio è lo
  stesso: se una diventa rossa a caso, si guarda prima qui.
  **È successo a `foto`** (18 ottobre): sul server delle prove la foto del
  compagno non scendeva più e la prova si fermava a metà; qui, 1 giro su 6,
  «Messa da qualcuno del viaggio». Fermare la libreria non basta, quando la
  prova si fa anche `sb` e `session` finti: se il «non arriva» capita col
  finto già al suo posto, «il cloud non risponde» chiama `afterAuth`, che col
  finto fa partire la sincronizzazione, e quella si porta via i compagni del
  viaggio. Il finto si mette dopo che l'avvio si è arreso (`cloudGiu`).

- **⚠️ L'avvio col campo debole lo decidevano le librerie, non l'app.** Sei
  librerie bloccanti prima del codice: 523 KB compressi da aspettare per
  intero. A 400 kbps con 400 ms di latenza l'app era usabile dopo **21,1 s**;
  con le librerie al momento dopo **10,3 s**, e il JavaScript all'avvio
  scende a **96 KB** (Leaflet e supabase-js). Quello che resta è quasi tutto
  l'HTML (460 KB compressi). Le misure le fa `misuraAvvio` in
  `test/rete-finta.js`, e `prova-avvio` le confronta con quelle di prima.
  Tre cose da non riscoprire:
  1. **`defer` non basta**: uno script `defer` ferma `DOMContentLoaded`, cioè
     proprio l'avvio dell'app. Serve il caricamento asincrono
     (`caricaLibreria`), e chi usa la libreria la aspetta: `mappaArrivata`
     rifà le mappe quando arriva Leaflet, `supaBoot` aspetta supabase-js.
  2. **Le librerie partono quando gira lo script dell'app, non prima**: un
     `preload` in testa le farebbe scaricare insieme all'HTML, rubandogli la
     banda, e l'app sarebbe usabile più tardi, non prima.
  3. **`renderAll` disegna anche le pagine nascoste.** Il primo tentativo
     scaricava bwip-js all'avvio lo stesso, per un codice a barre nella
     pagina dei biglietti che nessuno guardava. `drawTicketCode` aspetta che
     il riquadro si veda (`IntersectionObserver`). Ogni libreria «al momento»
     nuova va provata con un viaggio che ha già dentro la cosa da disegnare.
- **Versioni esatte e file veri.** «supabase-js@2» voleva dire l'ultima 2.x
  di quel giorno; `jsQR.min.js` e `supabase.min.js` nei pacchetti non ci sono,
  e funzionavano solo perché jsDelivr li minificava al volo. supabase-js è
  fissata alla **2.117.2**, l'ultima 2.x il giorno in cui è stata fissata,
  cioè quella a cui «@2» portava. `LIBRERIE` (nell'HTML) e la lista in
  `sw.js` devono restare uguali, e i file esistere nei pacchetti installati
  (sono fra le dipendenze delle prove, con la stessa versione): lo controlla
  `prova-avvio`. pdf.js è rimasto com'era (`caricaPdfLib`, già al momento e a
  versione fissa); il suo pacchetto pesa 32 MB e porta una libreria nativa,
  quindi non sta fra le dipendenze e i suoi due file sono stati controllati a
  mano. `@zxing/library` 0.23.0 dichiara Node 24: npm avvisa e installa lo
  stesso, e tanto gira nel browser.
- **La service worker: l'HTML aspetta la rete al massimo 3 secondi** (prima
  senza limite: col campo debole si aspettava tutto il download anche con la
  copia pronta). La risposta di rete si mette in cache in parallelo, mai
  aspettandola prima di rispondere, se no la pagina non arriva più a pezzi.
  Le librerie stanno in una cache a sé (`geppgo-librerie-vNN`): dopo il primo
  avvio l'app chiede di scaricarle in sottofondo, e a ogni versione nuova
  quelle ancora usate passano nella cache nuova senza riscaricarle, poi le
  vecchie si cancellano. Si chiedono con CORS: una risposta opaca in cache
  non si controlla e pesa come sette mega.
- **Il cloud che non arriva si dice.** Senza supabase-js la schermata di
  accesso non compariva e si entrava senza una parola. Chi ha già fatto
  l'accesso lo si sa anche senza libreria: la sessione sta in localStorage
  sotto `sb-<primo pezzo del nome del server>-auth-token`. Chi non ha
  l'account vede «Il cloud non risponde» con «Riprova» e «Prova senza
  account»; chi ce l'ha entra, e la sincronizzazione riparte da sola (rete
  che torna, o un tentativo ogni mezzo minuto).
- **Le prove dell'avvio non passano dalle rotte di Playwright**: le rotte non
  vedono le richieste della service worker. `rete-finta.js` mette l'app su un
  server http locale (127.0.0.1 è un posto sicuro, la service worker si
  registra) e fa puntare unpkg, jsDelivr e i caratteri a un server https
  locale con `--host-resolver-rules`, **più `--no-proxy-server`**: dietro un
  proxy il nome lo risolve il proxy e la regola non conta niente. Due
  trappole già pagate: le risposte compresse vanno tenute per impronta del
  contenuto (due versioni dell'app hanno la stessa lunghezza, e servirne una
  per l'altra faceva sembrare rotta la service worker); e ogni prova deve
  ripartire col server pulito, se no una che cade a metà lascia una CDN
  «rotta» alla successiva.

- **⚠️ I tempi veri fra le tappe sono di un servizio altrui: si chiedono con
  garbo, e prima dello store vanno sostituiti.** A piedi, in bici e in auto
  il tempo arriva dalle istanze di FOSSGIS (`routed-foot`, `routed-bike`,
  `routed-car`), scritte solo in `PERCORSI_SERVIZI`. Le loro regole sono tre,
  e ognuna ha il suo pezzo di codice: **una richiesta al secondo** (coda,
  `PERCORSI_INTERVALLO_MS` a 1100: con 1000 la prova ha misurato 999 ms fra
  due partenze), **niente mentre si trascina** (`ttStaSpostando`, alzato dai
  trascinamenti e tolto da `pointerup`/`pointercancel` in cattura, perché un
  dito può finire fuori dal blocco) e **la risposta resta nel telefono**
  (`geppgo2_percorsi`, chiave = mezzo + coordinate a cinque decimali: una
  tappa spostata cambia chiave, e il tempo vecchio smette di valere da
  solo). Chiedono solo il disegno della time-table e il menu della tappa
  (`tempoTratta(…, chiedi=true)`); totali, avvisi di partenza e assistente
  usano quello che c'è già, se no la stima col «≈»: se chiedessero anche
  loro, aprire un viaggio lungo farebbe partire decine di richieste. FOSSGIS
  chiede un uso non commerciale: con la pubblicità o il Premium non lo è più.
  Treno, metro e bus restano una stima, minuti fissi di fermata e attesa più
  la corsa (`MEZZI_PUBBLICI`, `TRAVEL_SPEED_KMH`): senza orari veri, un tempo
  «vero» sarebbe una bugia. `prova-tempi`.
- **⚠️ Nelle prove, una pagina `file://` ricaricata poteva tornare con la
  memoria vuota.** Una volta su dieci, dopo `reload()`, `localStorage` (o
  `sessionStorage`) era come appena nato: la prova riseminava i dati di
  partenza, o l'app partiva senza niente, e cadeva un controllo a caso fra
  quelli dopo la ricarica — sembrava l'app che perdeva i dati. Non era
  l'app: servita da `http` le perdite erano zero, e con
  `--allow-file-access-from-files` (ora in `apriBrowser`) anche da `file://`
  (0 su 80, contro 4 su 40). **Una prova che cade una volta ogni tanto non
  si rilancia finché passa**: si ripete il pezzo trenta volte, si guarda
  cosa c'è in memoria a ogni passo, e la causa salta fuori.
- **Il mezzo `train` è la metro, il treno è `rail`.** Viene da quando c'erano
  solo «a piedi, metro, auto». Non si rinomina: i viaggi sincronizzati hanno
  già `train` scritto dentro, e un telefono con l'app vecchia legge gli stessi
  dati.
- **Il navigatore interno non c'è più: ogni tasto apre Apple Maps o Google
  Maps col mezzo del tratto, passando da `apriFuori(url)`.** Un punto solo
  perché le prove lo possano sostituire (in una pagina di prova `location.href`
  la porta via). Google: prima l'app (`comgooglemaps://`), dopo 900 ms il sito,
  coi mezzi pubblici come `transit`. Apple non ha la bici: in bici apre a
  piedi. Chi aveva scelto il navigatore interno torna a «Chiedimelo» e al
  primo uso sceglie: la scelta si salva da sola.

- **⚠️ Un link non deve poter scegliere il server.** Un invito
  «#join2=…~base64(url|chiave)» o un indirizzo «#c=…» impostavano e
  SALVAVANO un Supabase qualsiasi: bastava un link finto in chat perché email,
  password e viaggi di chi lo apriva finissero su un server altrui, anche alle
  aperture successive. Adesso il server del link si confronta (per origine,
  non per stringa) con quello in uso — di serie, o scelto a mano da «Usa un
  cloud tuo» — e se è diverso il link si ignora con «Questo invito non è
  valido». Vale all'avvio, in «Ho un codice» e nel campo «Ti hanno mandato un
  link?» di «Configura cloud»; la chiave del link non si usa mai. Due cose da
  sapere: le finestre stanno SOTTO la schermata di accesso (9999 contro
  20000), quindi un avviso per chi apre un invito senza account va alzato
  (`#mConfirm.sopra-accesso`), se no non lo vede nessuno; e una configurazione
  salvata da un link finto prima di questa correzione non si distingue da una
  scelta a mano, quindi resta. `prova-inviti`.
- **Una funzione chiamata e mai definita non la vede nessuno finché qualcuno
  non tocca il tasto.** `copyText` mancava da settimane: «Copia il link» e
  «Copia il codice» davano errore e non copiavano niente, e nessuna prova
  toccava quei tasti. Si trovano con un parser vero (acorn sui tre blocchi di
  script, più i gestori `on…=` scritti nei template), non con le espressioni
  regolari. L'ultima, `saveFl` dentro `searchFlights`, se n'è andata col
  codice morto: adesso l'analizzatore è `test/funzioni-mancanti.js` e lo fa
  girare `prova-avvio`, così una funzione che manca fa rosso da sola.
- **Copiare negli appunti su iPhone vuole tre strade.** `navigator.clipboard`
  subito nel tocco (Safari lo rifiuta dopo un'attesa); se manca o è rifiutato,
  `execCommand('copy')` su un campo di sola lettura fuori schermo, selezionato
  con `setSelectionRange`; se non va nemmeno quello, il testo a schermo già
  selezionato. Mai dire «copiato» senza averlo copiato (`copyShare`).
- **La posizione non si chiede all'apertura.** `autoLocate` la usa solo se
  il permesso c'è già (`navigator.permissions`, che Safari ha da iOS 16);
  le funzioni che ne hanno bisogno passano da `chiediPosizione(perché)`, che
  prima del permesso di iOS apre il foglio `mPosizione` con «Continua» e
  «Non ora». **Le prove che fingono il GPS** sostituendo `getCurrentPosition`
  devono anche concedere il permesso (`newPage({permissions:['geolocation']})`):
  senza, il foglio compare e la ricerca aspetta un tocco che non arriva.
- **La presentazione esce solo al primissimo avvio**: nessun `geppgo2` e
  nessun `geppgo2_intro` nel telefono (`PRIMO_AVVIO`, guardato prima che
  l'app scriva qualcosa). Sta sopra tutto (z-index 20002): una prova che apre
  l'app senza stato se la trova davanti, e deve mettere `geppgo2_intro` o uno
  stato. Chi arriva da un link (`#join2=`, `#join=`, ritorni dell'accesso,
  `#testo=`/`#mail=`) la salta (`INTRO_SALTA`).
- **I messaggi d'errore si scrivono per chi usa l'app.** Niente «guida,
  Passo 9», «GUIDA-AI.md», «Worker», «ponte», «Supabase» o il testo grezzo
  del server a schermo: passano da `spiegaErroreAccesso`, `erroreCloud`,
  `fotoSpiega`, `raccoltaSpiega`, `motivoAI`, che restituiscono una frase
  tradotta e mettono il dettaglio in `console.log`. Fa eccezione mCloud, che
  è il pannello tecnico per chi ha un Supabase suo: non ha più un tasto, si
  apre tenendo premuta due secondi la riga della versione nel Profilo
  (`cloudPremi`), e il campo del link d'invito sta in «Ho un codice».
- **Il cambio di una spesa non si rifà modificandola.** `cambioDaTenere`:
  stessa valuta di prima → resta il cambio salvato, anche cambiando la cifra.
  Si ricalcola solo cambiando valuta o da «Ricalcola col cambio attuale».
  Vale anche per le spese create dall'app (`setExpAmt`).
- **⚠️ Un cambio che manca non vale 1.** Senza rete e senza un cambio preso
  nelle ultime sei ore, `getRate` restituiva 1 e la spesa si salvava così per
  sempre: 10.000 yen diventavano 10.000 euro, e l'anteprima scriveva già
  «≈ €10.000,00». Adesso (blocco «I CAMBI»): una tabella per la valuta di ogni
  viaggio, presa con una chiamata all'apertura, creando un viaggio, al ritorno
  della rete e quando arriva un viaggio dal cloud; le sei ore dicono quando
  aggiornarla, mai quando buttarla. Se il cambio non c'è, la spesa resta
  «cambio in attesa» (`cambioStato:'attesa'`, `amount` a 0 così nessuna somma
  la conta per sbaglio, la cifra vera in `origAmount`) e ci entra da sola
  quando arriva la tabella. Il cambio scritto a mano (`cambioManuale`) non lo
  tocca più niente. Le spese vecchie in un'altra valuta con cambio esattamente
  1 si segnano «da verificare» e si chiede all'apertura del viaggio, senza
  toccare la cifra: qualche valuta è davvero alla pari. Chi aggiunge una somma
  nuova sulle spese deve passare da `importoSpesa` per mostrarle, non da
  `e.amount`, se no una spesa in attesa si legge «€0,00». Il viaggio non ha un
  modo di cambiare valuta dopo la creazione: se un giorno ce l'avrà, le spese
  vanno ripassate da `applicaCambio`. `prova-cambi`.

- **Supermarket, farmacia, ristorante, bar: le voci nuove del «qui intorno»
  non cercano per nome, e il giro più stretto è di 500 metri.** Stesso
  metodo delle sei (mappa, ricerca veloce se arranca, scala che si allarga a
  mani vuote), con tre differenze volute. Niente rete sul nome: «bar» sta
  dentro «Barbiere», «pub» dentro «Pubblico», e queste cose sono mappate
  bene quasi ovunque. Il «bar» è quello dove si beve (amenity=bar, pub,
  biergarten): il bar italiano della colazione è amenity=cafe e apposta non
  c'è — chiesto «bar (per bere alcolici)». Per ristoranti e bar la scala
  parte da 500 m con un tetto di 400 risultati, perché in centro sono
  centinaia e la mappa taglia *prima* di ordinare per distanza. **Più stretto
  di 500 no:** il giro è centrato sul punto della griglia (privacy), che può
  stare ~150 m più in là di te — con 300 m, dall'altra parte ne restavano
  coperti 150 e la prova ha perso il bar a 280 m. Doppioni: per i negozi
  stesso nome **e** entro 80-150 m = stesso posto (entrata ed edificio);
  due Esselunga in due vie restano due (`VICINI_STESSO_NEGOZIO`).
  `prova-voci-nuove`.
- **Lo stesso posto sta sulla mappa più volte, e la regola «a due passi» non
  basta.** «Stazione, metro e bus duplicano i risultati.» Al Duomo il metro
  dava «Duomo» tre volte (24, 48, 76 m): tre ENTRATE della stessa stazione,
  oltre i 45 metri entro cui si univano. Lo stesso per le due fermate del bus
  sui due lati della strada, e per la stazione segnata come punto e come
  edificio. Per queste tre voci adesso stesso nome = stesso posto, si tiene il
  più vicino (`vicinoUnoPerNome`); i posti senza nome si uniscono solo se
  vicini fra loro. Bagni e bancomat no: due «Intesa Sanpaolo» in due vie sono
  due bancomat. `prova-una-riga`.
- **⚠️ Una sola fonte non basta, e quale aggiungere si misura.** «Perché mi
  dà il risultato di due giorni fa?» Overpass era l'unica fonte del «qui
  intorno», e i suoi server pubblici oggi rispondono in 12-40 secondi o non
  rispondono. Misurate dal vivo nella zona di chi usa l'app (passo «Le
  fonti» del workflow «Il ponte risponde?»), **Photon e Nominatim insieme
  trovano gli stessi posti in 0,2-4 secondi**, e dove manca l'uno c'è
  l'altro (Photon tiene solo i posti col nome: niente bagni anonimi;
  Nominatim ordina per importanza, non per distanza: sbaglia la stazione
  più vicina). Adesso sono la **ricerca veloce**: parte se dopo 4 secondi la
  mappa non ha trovato niente, o se la mappa finisce giù o vuota; tiene solo
  i posti del tipo giusto; passa dalle stesse funzioni dei risultati di
  Overpass. Quando la mappa risponde in fretta non parte nemmeno. E dal
  ponte **anche Nominatim ci chiude la porta (403)**, come overpass-api.de:
  le due vanno chiamate dal telefono. Infine la risposta vecchia non è più
  la fine: si mostra subito e intanto si cerca da soli quella di adesso.
  **Misurata in giro per il mondo** (lavoro «mondo» del workflow, 13 posti
  di tutti i continenti, la funzione vera dell'app): bus, bagni e bancomat
  13 su 13, stazione 11 (Islanda e Moab non hanno treni), metro 9 (Nairobi,
  Reykjavík, Matera e Moab non hanno il metro), fumatori solo dove sono
  mappati (Tokyo, Reykjavík). Sempre fra 0,8 e 3,5 secondi. E ha trovato un
  errore: **Photon per «stazione» dava anche il metro** (New York «49th
  Street»), perché di un posto sa solo «è una stazione». Per la stazione dei
  treni adesso si chiede solo a Nominatim, coi dettagli, e si scarta
  station=subway come fa la mappa; prima vicino, poi largo, perché
  Nominatim ordina per importanza e non per distanza.
- **⚠️ overpass-api.de chiude la porta a chi bussa troppo, e lo fa con un
  406 che sul telefono non si vede.** «Funziona solo per stazione e metro»:
  sono le prime due del menu. Rifatta la sequenza sulla rete vera (workflow
  «Il ponte risponde?», passo «Le sei voci in fila»): all'inizio il server
  principale rispondeva, dopo una dozzina di richieste la stessa connessione
  riceveva `406 Not Acceptable` su tutto. Il 406 arriva senza le
  intestazioni per il browser, quindi sul telefono diventa **un errore di
  rete in tre decimi di secondo**, e l'app lo trattava come lentezza —
  riprova, seconda riprova, riprova da sola — allungandosi il castigo.
  Adesso un rifiuto (406, 403, o caduta istantanea col telefono in linea)
  tiene quel server **fuori del tutto per dieci minuti**, finché ce n'è un
  altro da chiamare. Al ponte il 406 lo dà sempre: da lì il server
  principale non si usa, e la memoria comune si riempie dagli altri, in
  sottofondo. **Quando la memoria ha la risposta, tutto arriva in un
  secondo** (5 voci su 6 nella stessa prova). E prima, la ricerca in corso
  bloccava le altre: toccando una seconda voce la scheda non si apriva — «chiude
  direttamente la finestra».
- **Un ripiego in fila fa pagare al caso lento tutta l'attesa.** Il
  telefono chiedeva al ponte e aspettava; solo se il ponte falliva provava
  da solo. Dalla memoria il ponte risponde in meno di un secondo, ma quando
  deve andare fuori ci mette fino a diciotto — e quei diciotto li pagava
  chiunque cercasse qualcosa che la memoria non aveva: «le ricerche sono
  ancora molto lente». Adesso il ponte ha **un vantaggio, non
  l'esclusiva**: due secondi e mezzo tutti per sé, poi parte anche la
  strada diretta e vince il primo che porta una risposta *vera* (non il
  primo che risponde: «sto ancora cercando» non deve battere chi sta per
  trovare). `prova-ponte` misura il tempo — 3,5 s contro 15 — perché una
  prova che guarda solo se la risposta arriva era verde anche prima.
- **⚠️⚠️ UN SERVER PUÒ MENTIRE BENE, E ERA QUESTO.** «Il bancomat ce l'ho
  davanti a casa e non lo trova», «la fermata dell'autobus a cento metri e
  non la trova». Il colpevole era `overpass.osm.ch`: rispondeva **200, senza
  nessun errore, in sei decimi di secondo, con la lista vuota** — il suo
  database era vuoto. E siccome l'app chiede a più server in corsa e prende
  il primo che risponde, **vinceva sempre lui**: essere rotto lo rendeva il
  più veloce. Per qualunque ricerca, ovunque, la risposta era «qui non c'è
  niente». Non c'era niente da guardare in quella risposta: nessun errore,
  nessun `remark`. L'unica cosa che la smaschera è
  `osm3s.timestamp_osm_base`, la data dei dati, che lì era `117204`.
  La regola, adesso in due copie (l'app è un file solo e non può importare):
  **un «non c'è niente» si crede solo a chi sa dire di quando sono i suoi
  dati**; una risposta che contiene dei posti si prende comunque, così la
  regola non può far peggio di prima. `prova-bugie` prova la regola, prova
  che le due copie dicono le stesse cose, e rimette in piedi il caso vero —
  tolta la regola, l'app torna a dire «non risulta nessun bancomat» con un
  bancomat a cento metri.
  Tre cose da portarsi via: **essere rotti può rendere un server il più
  veloce, quindi il vincitore di una corsa è il più sospetto, non il più
  affidabile**; un servizio che va giù e basta è il caso fortunato, quello
  che risponde male è il caso difficile; e i finti delle prove che
  semplificano nascondono esattamente i guasti che vivono nella parte
  semplificata — `{elements: [...]}` senza il resto ha tenuto nascosto
  questo per settimane. Il modo di scoprirlo è stato **chiedere a ogni
  server, uno per uno, la stessa domanda** e guardare cosa risponde: è il
  workflow «Il ponte risponde?».
- **Un conto alla rovescia che cancella quello che sta annunciando.** Quando
  il ponte dice «sto ancora cercando», l'app aspetta nove secondi e riprova
  da sola, mostrando i secondi che scendono. Il conto, arrivato a zero,
  chiamava la funzione che spegne l'attesa — e quella spegne *anche* la
  riprova, che scattava nello stesso istante. Risultato: il messaggio
  prometteva una riprova che non arrivava mai, e nessun errore da nessuna
  parte. **Due timer che finiscono insieme vanno spenti uno per uno**: una
  funzione «ferma tutto» chiamata da dentro uno dei due ferma anche l'altro.
  L'ha trovato `prova-ponte`, che invece di guardare il messaggio aspetta e
  conta le richieste che partono davvero.
- **⚠️ Le prove parlavano col servizio VERO, e su questo computer non si
  vedeva.** Da quando c'è il ponte, l'app prima della mappa chiede a
  `cyolhqndurgwbivxcssf.supabase.co` — il servizio che risponde ai telefoni
  delle persone. Le prove intercettavano Overpass e non il ponte. Qui dentro
  la rete verso il ponte non passa: l'app ripiegava su Overpass, che era
  intercettato, e tutto sembrava a posto. **Sul server delle prove
  automatiche la rete c'è davvero**: il ponte rispondeva sul serio, con
  quello che c'è intorno a quelle coordinate *oggi*, il finto Overpass non
  veniva interrogato mai, e cinque prove diventavano rosse — una schiantandosi
  su `chiamate[0]` che non esisteva. Il rosso era il meno: una prova che parla
  col servizio vero non prova niente, e stava anche scrivendo nella memoria
  condivisa vera. Adesso in `test/browser.js` c'è **il recinto**: passa solo
  il guscio (pacchetti e caratteri delle CDN), tutto il resto o se lo
  intercetta la prova o non succede, e le rotte della prova vincono perché
  Playwright guarda prima l'ultima registrata. La regola generale:
  **quando l'app comincia a chiamare un servizio nuovo, la prova che non lo
  intercetta non fallisce — mente.** `prova-recinto` è il posto dove si
  controlla che il recinto ci sia ancora.
- **Un filtro con un valore di partenza può nascondere tutto quello che hai.**
  I biglietti partivano filtrati su «te», e chi non assegna i biglietti a
  nessuno — cioè quasi tutti — apriva la sezione e leggeva «nessun biglietto»
  con tre biglietti dentro. Un valore di partenza che *toglie* roba dalla
  vista va scelto col caso normale in testa, non col caso ordinato.
- **Una schermata che mostra i pezzi e non il totale lascia il conto a chi
  guarda.** Hotel mostrava due schede con le loro date — 14-16 e 17-18 — e
  la notte del 16, che non ce l'aveva nessuno, la doveva trovare l'utente
  sottraendo a mente. Ogni schermata che elenca cose che coprono un periodo
  (le notti, le assicurazioni, i trasporti) deve dire **quanto del periodo
  è coperto e quanto no**, prima di elencare i pezzi: è la domanda per cui
  quella schermata si apre.
- **Un dato salvato e mai mostrato non esiste.** Il costo dell'albergo e se
  fosse pagato stavano nel viaggio da sempre, nella spesa collegata, e in
  Hotel non si vedevano: per saperlo si andava in Spese a cercare la riga.
  Quando si aggiunge un campo, si guarda anche **dove lo si legge**.
- **⚠️ Un numero di versione scritto a mano mente dopo la seconda volta.**
  In Profilo c'era `GeppGo · build r91`, una stringa messa lì una volta e
  mai più toccata: dopo decine di modifiche diceva ancora r91. Il costo si
  paga quando una cosa nuova non si vede e la domanda diventa «è arrivata,
  o sto guardando quella di ieri?» — senza una riga vera si tira a
  indovinare. Ora c'è **una** costante `VERSIONE_APP` (una data) e tutti i
  posti che la mostrano leggono quella. **Va cambiata a mano a ogni cosa
  nuova che vale la pena vedere, e va cambiata insieme a `CACHE_NAME` in
  `sw.js`.** `prova-versione` controlla che i due posti dicano la stessa
  cosa e che il nome della copia sia cambiato.
- **Perché si può restare indietro di un deploy.** Tre memorie diverse, e
  vanno svuotate tutte: la copia del service worker (`caches`), la
  registrazione del service worker stesso, e la memoria del browser — che
  non si svuota, si aggira ricaricando con un indirizzo diverso
  (`?v=<adesso>`). È quello che fa «Cerca la versione più recente» in
  Profilo. Il **cancelletto in coda va conservato**: i link d'invito ci
  passano dentro, e un aggiornamento che se lo mangia manda la persona su
  un'app vuota senza farle capire perché.
- **Le date del viaggio finto vanno costruite col calendario del BROWSER.**
  `prova-cielo` le costruiva in Node all'avvio e la pagina si apriva un
  istante dopo: una corsa partita alle 23:58 e finita alle 00:05 ha visto
  il meteo «di oggi» arrivare in pagina già datato ieri, e tre righe sono
  andate rosse per niente. Ora `metti(page, st)` riscrive le date dentro
  `addInitScript`, con l'oggi del browser — **in una passata sola, con una
  tabella**: sostituendone una per volta la seconda si mangia quello che
  ha appena scritto la prima (oggi→domani, poi domani→dopodomani).
- **Una prova che dipende dall'ora, a certe ore non prova niente.** «La
  fila delle ore è scorsa su adesso» controllava `scrollLeft > 0`: a
  mezzanotte «adesso» è la prima casella, la fila giusta ha `scrollLeft`
  zero, e la riga cadeva pur essendo tutto a posto. Peggio: alle nove di
  sera sarebbe passata anche su un'app che non scorre affatto. Adesso si
  misura la promessa vera — *«adesso» sta dentro la finestra* — e l'ora
  del posto la fissa la prova stessa, col fuso, alle 17:00. Verificata
  togliendo lo scorrimento dall'app: la casella finisce a 1006px su 353 di
  finestra, e la riga diventa rossa.
- **Confrontare due letture dell'orologio è una monetina.** La targhetta
  della riga «adesso» viene scritta quando la riga si disegna; la prova
  rileggeva l'ora un attimo dopo e pretendeva che fossero identiche. A
  cavallo del minuto — su CI, alle 23:15 — sono giuste tutt'e due. Un
  minuto di tolleranza non ammorbidisce niente (un'etichetta sbagliata è
  lontana ben di più: verificato spostandola di cinque minuti, e infatti
  diventa rossa) e toglie la prova dalle mani del caso.
- **Una prova non deve misurare come un numero è scritto, ma che ci sia.**
  `/2[.,]400/` passava qui e cadeva su CI, dove lo stesso importo si scrive
  `2400,00`: le migliaia le raggruppa la lingua della macchina. Si tolgono
  le cifre dal resto (`.replace(/\D/g,'')`) e si cerca `2400`. Vale per date,
  orari e valute: **il fatto, non la punteggiatura.**
- **⚠️ Non cancellare voci di dizionario con un regex.** Le voci stanno
  parecchie per riga: un `'📷 Scansiona':'…',` tolto da una riga si porta via
  il contesto delle altre, e soprattutto può essere una voce che serviva a un
  ALTRO tasto. È successo: `'📷 Scansiona'` era usato anche nella scheda
  «aggiungi attività», e toglierlo l'avrebbe lasciato in italiano nelle
  quattro lingue. Se ne accorge solo `prova-lingue` — o nessuno. Prima di
  togliere una chiave, si cerca **dove è usata**, non dove è scritta.
- **`MAPPA_APP` invecchia in silenzio.** È il foglio che l'assistente ha
  davanti quando qualcuno gli chiede dov'è una cosa: se la schermata cambia e
  il foglio no, l'assistente risponde una cosa e l'app ne fa un'altra, e
  nessuno se ne accorge finché non è un utente a farlo notare. È successo coi
  biglietti: il filtro è passato a «tutti» e la mappa continuava a dire «di
  suo parte dai tuoi». Ora `prova-biglietti` mette le due cose una contro
  l'altra e misura se dicono lo stesso. **Dove si cambia un valore di
  partenza o un percorso, si aggiunge una prova di questo tipo:** la mappa è
  una promessa, e una promessa senza prova scade da sola.

- **L'orologio del telefono è quello di chi guarda, non quello del posto.**
  Il meteo lo chiediamo con `timezone=auto`, quindi alba e tramonto tornano
  *in ora locale del posto* — e l'app li confrontava con `new Date()
  .getHours()`, cioè con l'ora di casa. Da Milano il Giappone è avanti di
  sette ore: alle due del pomeriggio qui a Tokyo sono le nove di sera, e
  l'app disegnava il sole sopra la notte. Lo stesso su «sera piovosa» (la
  sera tua, la pioggia loro) e sulla casella «adesso» della fila oraria,
  che sono ore del posto. Lo scarto **era già nella risposta**
  (`utc_offset_seconds`) e finiva nel cestino: ora si salva come `scarto` e
  ci passa tutto da `adessoNelPosto(w)`. **Ogni volta che si mette insieme
  un'ora del telefono e un dato di un altro posto, ci si ferma e si guarda
  di che fuso è ciascuno.**
- **Quanto lontano vale la pena cercare dipende da COSA si cerca.** Le
  ricerche «qui intorno» si allargavano tutte fino a cinque chilometri e
  poi si arrendevano. Per un bagno è giusto — uno a venti chilometri non
  serve a nessuno, e «non c'è» è la risposta vera — ma per la
  **metropolitana** no: se stai in un paese fuori città il metro sta in
  città, a quindici chilometri, ed è esattamente quello che volevi sapere.
  Cercando da lì l'app diceva «non risulta niente» avendo la risposta a
  portata di un giro in più. Ora la scala è per tipo (`raggi` nella voce di
  `VICINI`): treni e metro fino a 20 km, bus fino a 10, bisogni entro 5. Ci
  si ferma al primo scalino che trova qualcosa, e c'è un tetto di tempo
  complessivo — sei giri a nove secondi l'uno farebbero un minuto di
  clessidra. **Quando si mette un limite, si guarda per chi quel limite è
  sbagliato.**
- **Cinque tasti che fanno la stessa cosa sono UNA cosa travestita da
  cinque.** La home aveva sei pillole con l'emoji davanti, su due righe:
  Bagno, Area fumatori, Bancomat, Bagagli, Condividi, A raccolta. Cinque
  di quelle sei erano la stessa mossa — *cerca qualcosa qui intorno* — e
  messe in fila diventavano un muro da leggere tutto prima di capire che
  nessuna serviva adesso. Adesso c'è **un tasto che fa la domanda**,
  «Cosa cerchi qui intorno?», e la scelta arriva dopo. Quando in una
  schermata compaiono più di tre azioni della stessa famiglia, la domanda
  non è quale togliere: è **qual è la domanda che le contiene tutte.**
- **Una fila che non si usa ogni giorno costa la piega dello schermo.**
  I nomi dei viaggi stavano in cima alla home: una riga intera, 44 px più
  i margini, per una cosa che si fa una volta ogni tanto — e a pagarla era
  la mappa, che restava tagliata dalla barra in fondo. Sono andati dietro
  le tre righine in alto a sinistra. **Quello che si usa di rado va messo
  dove si cerca quando serve, non dove si vede sempre.**
- **⚠️⚠️ Un ripiego può essere il difetto peggiore di tutti.** Quando la
  previsione non portava il fuso — e non lo portava su nessuno dei
  telefoni che avevano già l'app — l'ora del posto ripiegava
  sull'**orologio di chi guarda**. Per una destinazione dall'altra parte
  del mondo quella non è un'approssimazione: è il contrario. In Giappone
  erano le dieci del mattino, qui le tre di notte, e l'app disegnava la
  luna. Il ripiego l'avevo scritto io e l'avevo pure commentato come
  «onesto»: non lo era, ed è rimasto invisibile finché la notte valeva
  solo per «oggi». **Quando si scrive un ripiego, si guarda il caso
  peggiore, non quello comodo** — qui il caso peggiore è il mezzo mondo di
  distanza, cioè esattamente il motivo per cui l'app esiste.
  Ora il ripiego è la **longitudine**: ogni quindici gradi un'ora, che è
  l'ora solare del posto. Tokyo 139.8 → UTC+9. Funziona ovunque, senza
  rete e senza aspettare un riscaricamento. Il telefono resta solo per il
  caso in cui non si sappia nemmeno dov'è il posto — e allora il meteo non
  c'è proprio.
  Tre cose insieme, perché una sola non bastava: la previsione **si porta
  dietro le coordinate**, chi disegna il cielo **riceve il posto** dal
  viaggio, e una previsione senza fuso **conta come scaduta** così si
  rifà da sola.
- **Stimare va bene per disegnare, non per scrivere.** La longitudine può
  sbagliare di un'ora dove il fuso politico non segue il sole (Spagna,
  Cina). Basta e avanza per decidere se disegnare il sole o la luna; non
  basta per scrivere «a Tokyo sono le 10:09». `adessoNelPosto` torna due
  bandiere distinte, `delPosto` e `esatto`, e la frase guarda `esatto`.
- **La luce segue adesso, il tempo che fa segue la giornata che guardi.**
  Il cielo disegnato si faceva notturno *solo* sul giorno che lì era oggi:
  su una giornata futura, dicevo, l'ora di adesso non vuol dire niente. Il
  ragionamento filava e il risultato era sbagliato — un viaggio a Parigi
  fra tre giorni, aperto alle due di notte, mostrava un **sole pieno**.
  Chi guarda lo guarda *adesso*, e fuori dalla finestra anche le nuvole di
  giovedì sono scure. Le due metà si decidono separate: la luce dall'ora
  del posto, la pioggia dalla giornata mostrata. Vale ovunque si disegni
  un ambiente attorno a un dato futuro.
- **Una fascia oraria senza la notte.** `homeMood` aveva mattina,
  pomeriggio e sera: alle 02:30, sotto una luna, si leggeva «mattina
  limpida». Quando si divide la giornata in fasce, **la notte è una
  fascia** — e sono due pezzi, prima dell'alba e dopo le dieci di sera.
- **Una versione con la sola data non distingue due pubblicazioni dello
  stesso giorno**, e qui di giri in un giorno se ne fanno tre o quattro.
  `VERSIONE_APP` porta anche l'ora. Se ne pubblichi due nello stesso
  minuto, quella riga torna a mentire: allora cambia anche il minuto.
- **Un cielo disegnato può ripiegare, una frase no.** Senza lo scarto il
  cielo continua a usare l'orologio del telefono — è un'impressione, e
  sbagliarla costa poco. Ma la riga scritta «a Tokyo sono le 02:00» è
  un'affermazione, e senza il fuso vero **non si scrive affatto**. Dove un
  ripiego è accettabile per il disegno non lo è per il testo.
- **Una prova sull'ora non deve dipendere dall'ora.** `prova-fuso` mette
  due posti con lo *stesso* sole e due fusi diversi, scelti perché in uno
  siano le 14:00 e nell'altro le 02:00 *nel momento in cui gira*. Se l'app
  guarda il fuso, i due rispondono diverso; se guarda l'orologio della
  macchina rispondono per forza uguale, qualunque ora sia. La riga è rossa
  sul codice vecchio **sempre**, non a metà delle esecuzioni — che è la
  differenza fra una prova e una monetina.
- **Un dato che non scade è un dato che mente.** Il meteo si scaricava una
  volta e restava lì: una previsione per domani presa una settimana prima
  aveva lo stesso aspetto di una presa adesso. È peggio di un dato mancante,
  perché un buco si vede e un numero vecchio no. Qualunque cosa venga da
  fuori e cambi nel tempo deve portarsi dietro **quando è stata presa**, e
  avere una scadenza proporzionata a quanto in fretta cambia.
- **La freschezza va anche mostrata, non solo gestita.** «Vista 20 min fa»
  accanto al tasto di aggiornamento costa una riga e toglie di mezzo la
  domanda «ma sarà aggiornato?». Se un dato ha una scadenza, chi lo guarda ha
  diritto di sapere a che punto è.

- **Correggere un difetto tirando la leva opposta lo sposta, non lo toglie.**
  La pioggia sembrava una grata perché le gocce erano tutte uguali; l'ho
  rallentata, e sono diventate stelle cadenti. La leva giusta era la varietà,
  non la velocità — e finché non l'ho capito ho fatto due giri in direzioni
  opposte senza avvicinarmi. Quando una correzione peggiora le cose da
  un'altra parte, di solito si sta muovendo la leva sbagliata.
- **Contare quanti valori sono diversi non misura la varietà.** Due controlli
  della pioggia contavano le lunghezze distinte: con numeri interi in un
  intervallo stretto i doppioni sono inevitabili, e il conteggio diceva «poca
  varietà» proprio mentre ce n'era parecchia. Quello che conta è
  l'**ampiezza**: quanto c'è fra il minimo e il massimo.

- **Un paese non è un posto.** Cercando «Giappone», «Francia» o «Spagna», il
  geocodificatore risponde col **centroide del paese** — per il Giappone le
  montagne del Gunma a mille metri. Prendere il meteo da lì dà numeri veri di
  un posto in cui non va nessuno, e sembra che la fonte sia inaffidabile
  mentre è la domanda a essere sbagliata. Prima di usare delle coordinate per
  qualcosa di locale, si guarda **che cosa** è il posto che il
  geocodificatore ha trovato (`addresstype`, `place_rank`), non solo dove sta.
- **Quando non sai, dillo.** La stessa giornata senza tappe adesso non mostra
  un numero preso a caso: dice *«Giappone» è un paese intero, aggiungi una
  tappa o una città*. Un numero sbagliato costa più di un vuoto spiegato,
  perché sul numero uno ci fa la valigia.
- **Il difetto l'ha trovato una persona usandola, non la suite.** È la
  seconda volta (la prima erano le ottanta frasi in italiano). Le prove
  coprono quello che il codice fa; non coprono quello che il codice *chiede*
  a un servizio esterno. La prova nuova infatti guarda **le coordinate che
  l'app manda a Open-Meteo**, non quello che ne torna indietro.
- **Prima di spingere, la suite intera.** Quattro prove rosse in CI (`lingue`,
  `nav`, `piu`, `tasti`) perché avevo girato solo quelle che *credevo*
  toccate. Cambiare la classe di un tasto (`.chip` → `.tt-az`) rompe ogni
  prova che quel tasto lo cercava per classe, e la lista di chi lo cerca non
  sta in testa a nessuno. Cinque minuti di suite valgono un giro di CI rossa.

- **Un'animazione sbagliata quasi sempre è una metafora sbagliata.** La
  pioggia è stata rifatta tre volte, e le prime due erano varianti della
  stessa idea: gocce che cadono davanti agli occhi. Cambiando la domanda —
  *da dove la sta guardando, questa persona?* — la risposta è venuta da sola:
  da dietro un vetro, e su un vetro la pioggia sta quasi ferma. Prima di
  rimettere mano ai numeri di un'animazione, conviene chiedersi se la scena
  è quella giusta.
- **La forma di una cosa disegnata conta più della sua dimensione.** Le gocce
  come puntini pieni sembravano polvere; ingrandite, sembravano bolle di
  sapone. Come anelli — bordo chiaro, centro trasparente — si leggono per
  quello che sono a qualunque misura. E mezzo pixel di sfocatura fa la
  differenza fra «visto attraverso un vetro» e «disegnato col compasso».
- **Quattro tasti in fila non sono sempre un problema di spazio.** Sulla Time
  Table erano quattro inviti in tre stili, e la tentazione era nasconderne
  due a caso. La domanda giusta era «quali si usano CAMMINANDO e quali da
  fermi», e la risposta l'aveva solo chi l'app la usa in viaggio. Due
  restano, due vanno dietro una porta che dice cosa c'è dentro.
- **Un rettangolo bianco dietro un numero invecchia una schermata di
  vent'anni.** Nella Time Table la riga dell'ora attraversava la colonna
  delle ore, e il numero aveva un fondo pieno per «tagliarla». Bastava far
  partire la riga dopo la colonna. Era la cosa più vecchia della pagina, e
  costava una proprietà CSS.
- **Una prova che si schianta dice meno di una che elenca.** `prova-giornata`
  al primo giro moriva con un `TypeError` sul codice vecchio: dimostrava che
  qualcosa mancava, ma non cosa. Con i controlli protetti sui pezzi che
  possono non esserci, adesso stampa venti righe rosse che dicono
  esattamente cosa non c'era — compreso il vecchio colore sabbia,
  `rgb(242, 230, 204)`.
- **Una cosa curata dentro un riquadro resta un riquadro.** Il primo cielo era
  una card da 120×54 in cima alla home: disegnata bene, con l'ombra giusta, e
  brutta lo stesso — perché era un oggetto in più su una schermata già piena.
  La versione buona non aggiunge niente: **ridipinge quello che c'era già**,
  cioè lo sfondo dell'intestazione. Prima di curare un elemento nuovo, conviene
  chiedersi se la cosa può stare dentro un elemento che c'è di già.
- **Un'immagine che finisce di netto si vede che è appiccicata.** Il velo del
  meteo svanisce verso il basso con una maschera: senza, il bordo inferiore
  taglia e l'occhio legge «riquadro» invece di «cielo». Vale anche per il
  colore: la sfumatura dell'intestazione cambia solo la tinta in alto e
  continua a sciogliersi nella carta della pagina esattamente dove si
  scioglieva prima.
- **Una scena disegnata non si scala tutta insieme.** Le misure sono in pixel,
  non in `em`: una goccia di pioggia è una goccia, non diventa otto volte più
  grande perché la finestra è più grande. Con l'`em` il riquadro da 54 px e
  l'intestazione da 430 volevano due densità opposte, e nessuna delle due
  stava bene con l'altra.
- **Un fondo scuro obbliga il testo che ci sta sopra.** Con pioggia, temporale
  o notte l'intestazione prende `cl-buio` e i nomi dei viaggi passano
  all'inchiostro chiaro. Non è estetica: quella è la riga con cui si cambia
  viaggio, e inchiostro tenue su un temporale non si legge.
- **Il valore di una proprietà CSS personalizzata torna com'è scritto.**
  `getPropertyValue('--cl-g')` restituisce `linear-gradient(168deg,#3D8FD8…)`
  con i colori in esadecimale: il browser non li normalizza in `rgb()` come fa
  per le proprietà vere. Una prova che cercava `rgb(` dentro quel valore
  trovava `null`, e `null < 90` è **vero** — quindi il controllo «di notte il
  cielo è scuro» passava senza aver misurato niente. Un confronto con un
  valore che può essere `null` va scritto in modo che `null` lo faccia
  fallire, non passare.
- **`elementFromPoint` sul bordo esatto non è un metro.** Cercare il bersaglio
  di un tasto camminando pixel per pixel dal centro verso fuori dà 41 px per un
  tasto che ne misura 44: l'ultimo pixel cade sul confine e il browser
  risponde col genitore. La misura buona è quella geometrica di
  `prova-tocchi`, che legge gli scarti di `::after` e li taglia sul
  contenitore. È lo stesso inganno che aveva già fatto rossa la CI tre volte —
  se una misura di tocchi esiste già lì, non se ne scrive una seconda.
- **In Playwright vince l'ultima rotta registrata, non la più specifica.**
  Registrare prima `hourly=` e poi il generico `api.open-meteo.com` che
  annulla significa annullare anche le chiamate che volevi far passare. La
  rotta specifica va registrata **dopo** quella generica.
- **Una prova che non fa succedere la cosa, non la prova.** Le parole del
  tempo sono rimaste non tradotte in quattro lingue per mesi con la prova
  sulle lingue verde: il viaggio di prova aveva `weather: {}`, quindi
  «pioggia leggera» e «mattina limpida» non si disegnavano mai. Non era il
  metro a essere rotto — era la scena vuota. Prima di fidarsi di un «non
  resta niente in italiano», si guarda **cosa c'era a schermo** mentre lo
  diceva.
- **Il confronto fra due lingue non vede le frasi mezze tradotte.** «14°
  pioggia · sunset 18:20» in inglese non coincide con la versione italiana,
  quindi passa — anche se «pioggia» è lì in italiano in mezzo. Per questo le
  parole che finiscono **cucite dentro altre frasi** (`wxShort`, `wxDesc`)
  devono uscire già tradotte dalla funzione, invece di aspettare il
  traduttore del DOM: quello arriva solo quando la parola sta da sola dentro
  un elemento suo.
- **`querySelectorAll` non restituisce l'elemento da cui parte**, e una
  `class` aggiunta in un ramo di un `return` non finisce negli altri rami. La
  riga del giorno scelto nel meteo non si segnava perché avevo messo la
  classe nei due rami «senza previsione» e dimenticato quello normale — cioè
  l'unico che si vede quasi sempre.

- **In Postgres i permessi si sommano.** Ne basta uno vecchio dimenticato per
  riaprire quello che lo schema chiude. Nel progetto vero ce n'erano quindici,
  di due generazioni: fra questi due `DELETE` sui viaggi che rendevano inutile
  la conferma del secondo admin. Lo schema ora fa pulizia prima di ricreare, e
  tre prove verificano che dopo ci siano *esattamente* sette permessi.
- **Il `with check` di un UPDATE vede solo la riga nuova.** Quindi non può
  impedire a un campo di cambiare: appena ti scrivi `owner = io`, la
  condizione è vera e passi. Per proteggere un *campo* — proprietario, ruolo,
  richiesta di eliminazione — serve un trigger. È lo stesso inganno tre volte.
- **Ricomprimere un JPEG già compresso costa più dell'originale** (misurato:
  114%) senza aggiungere un dettaglio. Per questo "Originale" salta del tutto
  il canvas.
- **`uid()` restituisce un numero**, non una stringa. I confronti con valori
  che tornano dal database passano da `String()`.
- **`create table if not exists` non aggiunge colonne a una tabella che c'è
  già.** Ogni colonna nuova vuole il suo `alter table ... add column if not
  exists`, altrimenti sui database esistenti manca e le funzioni che la usano
  falliscono a tempo di esecuzione. È successo con `joined_at`, e l'ha trovato
  solo la prova che applica lo schema al database vero invece che a uno vuoto.
- **Un percorso costruito da `__dirname` si rompe appena il file si sposta.**
  Portando le prove dentro `test/`, nove su diciassette hanno smesso di
  funzionare per questo. Quello che serve si chiede a Node (`require.resolve`)
  o si passa da un posto solo (`test/browser.js`).
- **Una cache a griglia sbaglia sui confini.** Arrotondare le coordinate mette
  due punti vicinissimi in celle diverse se in mezzo cade un bordo, e la cache
  manca il colpo proprio nel caso più comune: la stessa persona ferma nello
  stesso posto. Meglio tenere la posizione vera e riusare quello che è stato
  preso *abbastanza vicino*.
- **Una cache che tiene la posizione tocca la privacy policy.** La pagina
  prometteva che la posizione "non viene mai conservata": tenendo per un
  giorno il punto da cui hai cercato, quella frase diventava falsa — anche se
  resta tutto dentro il telefono. Riscritta distinguendo *noi* dal
  *dispositivo*, e messa una prova che lega le due cose: finché nel codice
  c'è `VICINI_CACHE_CHIAVE`, la pagina deve dirlo. Vale in generale: **prima
  di tenere da parte un dato, si guarda cosa si era promesso.**
- **Il banco di prova va svuotato fra un caso e l'altro.** `prova-vicini`
  riusa una pagina sola e cerca sempre dallo stesso punto: appena è arrivata
  la cache, sessanta prove hanno cominciato a leggere la risposta del caso
  precedente. Non era un guasto dell'app — ma per un'ora è sembrato tale.
- **Una prova verde in locale non è una prova verde.** Sei prove avevano
  scritto dentro `file:///home/user/GeppGo/Index%202.1.html`: qui passavano,
  sul server delle prove automatiche — dove il progetto sta altrove —
  fallivano tutte. Adesso il percorso passa solo da `test/browser.js`, e il
  lanciatore boccia qualunque prova che se lo scriva a mano.
- **Una prova che dipende da cosa riesce a scaricare non è una prova.** `undo`
  falliva solo sul server: senza `skipAuth` l'app apre il pannello "accedi o
  crea account" a tutto schermo, e quel pannello si mangia i tocchi. Qui non
  si apriva perché la libreria di Supabase arriva da una CDN irraggiungibile
  da questa macchina. Il messaggio d'errore non nominava il pannello: si è
  visto solo facendo stampare al lanciatore quaranta righe invece di sei.
- **Un'intercettazione che non combacia non si lamenta.** Nelle prove
  `'**/tile.openstreetmap.org/**'` non intercettava niente: quel modello vuole
  una barra prima di `tile`, e l'indirizzo vero è `a.tile.openstreetmap.org`.
  Le richieste passavano e la prova le guardava senza vederle, dicendo «zero
  chiamate». Quando una prova dice zero, va verificato che stesse davvero
  guardando.
- **Passare da `<img>` a `fetch` cambia chi ti dà il permesso.** Un'immagine da
  un altro sito si carica sempre; con `fetch` serve che quel sito lo consenta,
  e da una pagina aperta come `file://` non parte proprio. Per questo la copia
  delle tessere è facoltativa: se non riesce, la mappa si carica lo stesso come
  immagine. Si perde la copia, non la mappa.
- **Quello che si disegna in ritardo va ricontrollato al momento in cui si
  disegna.** Le mini-mappe dei risultati nascevano 120 ms dopo, e in mezzo la
  schermata poteva essersi rifatta: Leaflet nasceva su un riquadro staccato
  dalla pagina, o su uno già preso da un'altra mappa, e l'errore
  (`_leaflet_pos`) usciva da tutt'altra parte. Solo sul server delle prove,
  che è più lento. Adesso il riquadro si ricontrolla adesso, non 120 ms fa.
- **Un contatore che misura dopo aver cambiato le cose misura il risultato,
  non il lavoro.** Il conto di quanto è tradotta l'app girava *dopo* la
  traduzione, quando le frasi italiane non ci sono più: diceva l'1% con metà
  app tradotta. Preso due volte, perché la seconda versione contava durante il
  giro — ma prendeva l'ultimo, e dal secondo in poi la pagina è già tradotta.
  Vale solo il primo giro. Quando un numero sembra sbagliato, si guarda
  *quando* viene misurato.
- **Prima di togliere una cosa che sembra inutile, si chiede a cosa serve.**
  I nove riquadri pubblicitari vuoti sono stati tolti perché «non fanno
  guadagnare niente e fanno sembrare l'app rotta». Il ragionamento guardava il
  guadagno; quei riquadri invece servivano a **far vedere la differenza fra il
  piano gratuito e il Premium**, che senza di loro sono identici a schermo.
  Nessuno l'aveva scritto da nessuna parte — adesso sì, e c'è una prova che lo
  tiene fermo. Vale in generale: quando una cosa sembra senza motivo, il
  motivo può essere solo non scritto.
- **Una risposta che arriva quando non serve più va buttata, non consegnata.**
  Le tessere della mappa prima si caricavano come immagini e basta; da quando
  passano dalla memoria e dalla rete, la risposta può arrivare molto dopo — e
  in mezzo la schermata si è ridisegnata e la mappa è stata tolta.
  Consegnarla lo stesso rompeva Leaflet dentro, con un errore (`_leaflet_pos`)
  che usciva da tutt'altra parte e **solo sulle macchine lente**, dove le
  tessere ci mettono davvero un po'. Qui non si riproduceva nemmeno
  rallentando la CPU sei volte: la differenza vera era che qui il proxy
  blocca le tessere e non arrivano affatto. Quando un guasto non si riproduce,
  la domanda giusta è *cosa fa quella macchina che qui non succede*.
- **Una CI che nessuno guarda è peggio di nessuna CI.** Dieci run su dieci
  erano rossi dal giorno in cui è stata messa, e due PR sono state fuse lo
  stesso: il verde si dava per scontato. Prima di dire che una modifica è a
  posto si guarda l'esito della CI, non solo `npm test` sulla propria
  macchina.
- **Un rimedio che non si riesce a far fallire non è un rimedio.** Il
  messaggio a comparsa sembrava coprire il tasto "annulla": misurato a 320,
  360 e 390 px, non lo copre mai. La correzione è stata tolta invece di
  tenerla "per sicurezza": una modifica su un'ipotesi non verificata è solo
  un'altra cosa che può rompersi.
- **Provare anche la strada, non solo la destinazione.** Una query SQL corretta
  può rompersi nel copia-incolla (stringhe di soli spazi che si spezzano). Se
  si chiede a qualcuno di incollare qualcosa, va provato *incollandolo*.
- **Una colonna nuova nel database è un modo nuovo di rompersi.** Fra il
  momento in cui l'app la usa e il momento in cui qualcuno rilancia lo schema
  passa del tempo, e in quel tempo ogni riga che la nomina viene respinta.
  Chi scrive: riprova senza. Chi legge: chiede `*`, non la colonna per nome.
  Vale per `percorso_mini`, varrà per la prossima.
- **Un finto cloud che risponde all'istante nasconde proprio quello che si
  vuole dimostrare.** La prova "si vede subito la miniatura, e la foto vera
  arriva dopo" passava anche senza miniature: il finto scaricamento finiva
  prima di guardare. Ci vuole la lentezza di una rete vera, messa apposta.
- **Il traffico si misura, non si stima.** Il finto magazzino tiene i byte
  veri delle foto caricate e li ridà uguali: così la prova dice "1316 KB
  prima, 34 KB adesso" invece di "adesso è più leggero".
- **Le prove sul database si possono lanciare anche qui, non solo in CI.** Per
  mesi sono state scritte alla cieca e provate solo dopo il push. Il Postgres
  c'è già installato: `pg_ctlcluster 16 main start`, poi si crea un ruolo
  `root` superuser con un database suo, e `PGHOST=/var/run/postgresql npm run
  test:db` gira tutto — compreso il passaggio che conta, lo schema che si posa
  su un database che esiste già.
- **Un valore di partenza non è un limite.** La scadenza di due ore di una
  chiamata a raccolta era un `default`: chi chiama poteva scriverne una che
  dura un anno, e la privacy policy avrebbe detto una cosa falsa. È diventata
  un `check` sulla tabella. Se una promessa è scritta nella policy, deve
  essere una regola del database — non una gentilezza dell'app.
- **Una transizione non parte da `display:none`.** È il difetto più longevo
  trovato finora: la salita dei fogli era scritta nel CSS dal primo giorno,
  sembrava giusta a leggerla, e **non è mai partita**. Passando da `none` a
  `flex` nello stesso momento in cui cambia la posizione, il browser non ha
  nessun "prima" da cui muoversi e mette tutto subito al suo posto. In tutta
  l'app i fogli comparivano già arrivati, e chiudendoli sparivano.
  Non si vedeva leggendo il codice — si vedeva **misurando dove sta il foglio
  fotogramma per fotogramma**, che è quello che fa `prova-movimento.js`.
  La regola generale: *un'animazione che nessuno ha misurato è un'animazione
  che forse non esiste.*
- **Un foglio che scende è ancora grande quanto lo schermo.** Restando nel
  layout per finire la discesa, senza `pointer-events:none` si mangia i tocchi
  per un terzo di secondo dopo essere stato chiuso — e l'app sembra bloccata
  proprio nel momento in cui uno riprende a toccarla.
- **Allargare l'area di un tasto può rubare il tocco a quello accanto**, e il
  risultato è peggio di un tasto piccolo: il dito va nel posto giusto e
  succede la cosa sbagliata. Ogni volta che si allarga un'area invisibile va
  controllato lo spazio fra i vicini — la prova lo fa toccando i quattro
  angoli di ogni area e guardando chi risponde, ed è così che sono venuti
  fuori i quattro tasti della schermata delle spese.
- **Con un foglio aperto, tutto quello che sta dietro è coperto.** Chiedere
  «chi risponde in questo punto?» restituisce il foglio, e sembra un furto di
  tocchi quando è solo un foglio davanti. Una prova che misura i tocchi deve
  guardare dentro il foglio aperto, non dietro.
- **`elementFromPoint` non è un modo affidabile di misurare i tocchi**, e
  questa lezione è costata **tre CI rosse di fila** su un tasto che non aveva
  niente che non andasse.
  La barra in basso è una pillola con gli angoli tondi, e il browser rispetta
  il raggio nel decidere «chi risponde in questo punto»: l'angolo dell'area
  allargata di una voce ci cade *fuori*, e fuori c'è la pagina. Poi la
  risposta cambia con la larghezza dello schermo, con i font (qui quelli di
  Google non si scaricano, in CI sì) e con quanto la barra è scorsa.
  Ho sbagliato diagnosi due volte prima di capirlo: prima ho dato la colpa
  allo schermo stretto, poi ai font. Erano tutte e due vere e nessuna delle
  due era la causa.
  **La correzione non è aggirare il caso: è cambiare domanda.** Quello che
  serve sapere è se due tasti vicini si prendono lo stesso pezzo di schermo —
  ed è una domanda di rettangoli, che dà la stessa risposta ovunque. Adesso
  la prova confronta le aree fra loro e dice anche di quanti pixel si
  sovrappongono.
  La regola: **quando una prova dà risposte diverse in posti diversi, il
  problema è la domanda, non l'ambiente.**
- **Un'area tagliata non è area guadagnata.** Allargare un tasto con
  `::after` dentro una striscia che scorre non serve a niente per la parte che
  sborda: `overflow` la taglia. Una prova che somma gli scostamenti scritti
  nel CSS misura le intenzioni; per misurare la realtà va intersecata con la
  striscia che contiene il tasto.
- **«Si può rilanciare quante volte si vuole» va provato rilanciandolo.**
  In cima a `supabase-schema.sql` c'era scritto da sempre, ed era
  l'istruzione data a chi doveva aggiornare il progetto vero. Non era vero:
  al secondo lancio la pulizia toglieva `is_trip_member` mentre i permessi
  delle foto ci si appoggiavano, e il file si fermava a metà — lasciando il
  database **scoperto**, che è il caso peggiore possibile.
  Nessuna prova lo prendeva, perché tutte partivano da un database dove quel
  file non era ancora passato: si provava il primo lancio e l'aggiornamento
  da una versione vecchia, mai *lo stesso file due volte*. È il difetto più
  facile da non vedere che ci sia — quello nascosto dentro un'istruzione che
  si dà per scontata.
- **Il percorso scritto a mano ritorna, e la guardia va allargata.** Dopo la
  storia dei sei `file:///home/user/...` ne erano rimasti altri due, in un
  posto che nessuno guardava: due prove scrivevano le loro immagini dentro la
  cartella di lavoro di **una sessione** (`/tmp/claude-0/...`). La guardia del
  lanciatore non li vedeva perché cercava solo le cartelle delle persone
  (`/home`, `/Users`). Ora guarda anche `/tmp` e `/var`, e per le immagini
  c'è `cartellaFoto()` in `browser.js`.
- **Un'immagine di contorno non può bocciare una prova.** Fotografare un
  *elemento* fa aspettare a Playwright che stia fermo: la mini-mappa si
  assesta un attimo dopo che arrivano le tessere, e su una macchina lenta
  «element is not stable» ha fatto diventare rossa `pos` **con tutti e 21 i
  controlli passati**. Le immagini che nessuno controlla vanno in un
  try/catch: sono per farsi guardare, non per giudicare.
- **Prima di aggiungere qualcosa a una schermata, si guarda la schermata.**
  Aggiungere un'azione allo stato vuoto delle spese e dei biglietti sembrava
  un miglioramento ovvio; erano due tasti identici uno sopra l'altro, perché
  l'azione su quelle schermate c'era già a un centimetro di distanza. Non si
  vedeva leggendo il codice, si è visto con uno screenshot. Vale per ogni
  modifica all'aspetto: **un'immagine prima e una dopo**, non la memoria.
- **Per far capire che una fila scorre, la fila va DENTRO al contenitore, non
  è il contenitore.** Prima la pillola in basso era essa stessa l'elemento che
  scorre, e questo obbliga a segnalare lo scorrimento con un'ombra interna —
  una maschera avrebbe dissolto anche il vetro e la sua cornice. Con una pista
  (`.nav-track`) che scorre dentro la pillola, la maschera può mangiarsi le
  icone ai bordi lasciando intatto il vetro: le voci **svaniscono sotto il
  bordo** invece di essere tagliate di netto, e si capisce che di là la fila
  continua senza che nessuno lo scriva. Costa un elemento in più nell'HTML e
  ripaga in tutto il resto — fra l'altro la maschera funziona uguale nei due
  temi, mentre l'ombra andava invertita al buio.
- **Al buio le ombre vanno al contrario, e va misurato.** La stessa sfumatura
  scura che in tema chiaro toglie 24 punti di luminosità, in tema scuro su una
  pillola già quasi nera ne toglie **due su 255**: non esiste. Lì serve un
  chiarore — o, meglio, un accorgimento che non dipenda dal colore, come la
  maschera. Un effetto visivo non è fatto finché non se ne è letto il pixel in
  tutti e due i temi.
- **Una lunghezza che una prova deve leggere si scrive in pixel.** La
  dissolvenza era `2.1rem`: `getComputedStyle().getPropertyValue('--sf')`
  restituisce la stringa così com'è, e `parseFloat` dà **2.1**, non 33.6. La
  prova confrontava rem con pixel e diceva di no a una cosa giusta.
- **Un riconoscitore di «sembra italiano» non e' una prova: e' un indovinello.**
  Il primo metro cercava frasi contenenti una parolina italiana (`il`, `che`,
  `non`, `giorni`). «Esci», «Saldi», «Recupero», «Condividi», «Bagagli» non ne
  hanno nessuna: per la prova non esistevano. Ha detto **zero frasi rimaste in
  italiano mentre a schermo ne restavano ottanta** — e non erano casi limite,
  erano i tasti del Profilo e quelli della home. L'ha visto Giacomo aprendo
  l'app, non la suite.
  Il metodo che regge non indovina, **confronta**: la stessa schermata si apre
  in italiano e nella lingua da provare e si raccoglie quello che si legge.
  Una stringa identica in tutt'e due o e' un nome proprio, o non e' tradotta.
  Due accortezze lo rendono esatto invece che rumoroso: fra italiano e
  spagnolo molte parole coincidono per davvero («persona», «hotel»), e la
  differenza la dice il dizionario — se quella stringa e' un **valore** della
  lingua d'arrivo allora e' la traduzione giusta che si dà il caso coincida;
  e le frasi composte, che escono da `tv()` col buco gia' riempito, nel
  dizionario non si trovano piu' e vanno cercate in `GIA_TRADOTTE`.
- **Una prova non deve rincorrere quello che puo' fare lei stessa.** La
  traduzione di cio' che nasce dopo passa da un `requestAnimationFrame`: sulla
  macchina delle prove, carica, la prova sulle lingue fotografava le schermate
  prima che l'osservatore avesse fatto il suo giro, e segnalava in italiano
  frasi tradotte benissimo. Prima e' toccato al portoghese (i tasti della
  home), poi allo spagnolo («Essenziale», «Indicazioni»): allungare le attese
  e' una corsa che si perde a turno.
  La domanda di quella prova e' **«il dizionario e' completo?»**, non
  «l'osservatore ha fatto in tempo?» — che e' un'altra domanda, e ha gia' la
  sua prova. Quindi si chiama `traduciPagina()` e POI si guarda: quello che
  resta in italiano resta perche' NON SI SA tradurre. Quando una prova balla,
  vale la pena chiedersi se sta misurando la cosa che le interessa.
- **Una mappa va fermata prima di toglierla.** Se una zoomata e' ancora in
  corso quando il riquadro sparisce, Leaflet la finisce lo stesso e va a
  cercare un pannello che non c'e' piu': *«Cannot read properties of undefined
  (reading `_leaflet_pos`)»*. Non si vede quasi mai — serve una macchina lenta
  e il momento giusto — ed e' successo una volta in CI con **tutti e 42 i
  controlli passati**, perche' la prova conta anche gli errori di pagina.
  `map.stop()` prima di `map.remove()` **non basta**: ferma lo spostamento, non
  la zoomata, che si chiude da sola con un `transitionend` che arriva dopo.
  Dentro Leaflet quel gestore comincia con «se non sto zoomando, lascia
  perdere», quindi bisogna anche abbassargli la bandierina
  (`m._animatingZoom = false`). E' roba interna della libreria, ed e' scritto
  nel codice perche' si sappia perche'. Vale per tutt'e quattro le mappe.
- **I numeri vanno tolti dal confronto fra due lingue.** «tu €1.200,00» e
  «tu €1200,00» sono la stessa frase con lo stesso «tu» non tradotto, ma come
  stringhe sono diverse — e quanti puntini ci mette l'italiano **dipende dalla
  versione di ICU del browser**: su questa macchina l'italiano scrive
  `1.200,00` e lo spagnolo `1200,00`, sulla macchina delle prove tutt'e due
  `1200,00`. Risultato: il «tu» passava qui e veniva preso in CI. Si sostituisce
  il numero **intero, separatori compresi** — togliendo solo le cifre restano i
  puntini a distinguerle e non serve a niente. E' la seconda volta che la
  stessa stranezza di ICU morde: la prima aveva reso ballerina una
  riga di prova, questa volta ha nascosto un difetto vero.
- **Una prova con un viaggio vuoto guarda senza vedere.** Con un partecipante,
  nessuna tappa e nessuna spesa, meta' delle frasi dell'app non si disegna
  proprio: la prova sulle lingue girava su un viaggio cosi' ed e' il secondo
  motivo per cui ottanta frasi in italiano sono passate. Riempiendolo il
  confronto passa da 763 a 801 frasi per lingua, e sul codice di prima ne
  trova 55 invece di 44. Quando si aggiunge una schermata, si aggiunge anche
  **il dato che la fa comparire**.
- **Un controllo che legge un fotogramma preciso e' un controllo ballerino.**
  «Il foglio arriva al suo posto» leggeva il quarto fotogramma: con la
  macchina occupata da altri browser i fotogrammi arrivano prima che lo stile
  sia ricalcolato, ed e' diventato rosso una volta da solo mentre in CI era
  verde. Le due cose che interessano — che non scivoli e che arrivi — vanno
  misurate in due momenti diversi: i campioni durante, la posizione finale
  dopo.
- **`querySelectorAll` non restituisce mai l'elemento da cui parte.** Il
  traduttore cercava `[title]` fra i *figli* del nodo che gli veniva
  consegnato, e l'osservatore gli consegna proprio i nodi appena nati: un
  tasto con il suo `title` addosso passava liscio ogni volta.
- **Un attributo riscritto a mano non passa da nessuna parte.** L'osservatore
  guarda i figli che nascono (`childList`), non gli attributi che cambiano:
  `b.title = 'Niente da annullare'` restava in italiano per sempre. Quelle
  scritture vanno fatte passare da `tv()` al momento in cui avvengono.
- **Le chiavi del dizionario non si ricopiano a occhio.** L'elenco di cosa
  restava da tradurre veniva stampato troncato a 95 caratteri: una parte delle
  chiavi del primo lotto non corrispondeva a niente e quelle frasi restavano
  in italiano senza che nulla segnalasse l'errore. Si prendono **per indice**
  dal file misurato, così sono esatte al byte.
- **Un riconoscitore di «sembra italiano» prende anche l'inglese.** `\bi\b`
  vale per «i» italiano e per «I» inglese, `\bla\b` e `\bcome\b` lo stesso.
  Prima di chiedersi se una frase sembri italiana bisogna **scartare quello
  che è già una traduzione** (i valori del dizionario, più `GIA_TRADOTTE` per
  le frasi composte): senza quel filtro l'elenco delle cose da fare si riempie
  di roba già fatta.
- **Girare per le schermate non basta: certi cartelli dipendono dalla rete.**
  L'avviso «⚠️ Viaggi solo su questo telefono» esce solo se la libreria di
  Supabase si è scaricata e non c'è una sessione. Qui la libreria non si
  scarica, quindi quel cartello non compariva mai e la prova diceva «non resta
  niente in italiano» — mentre sulla macchina delle prove automatiche, dove la
  rete c'è, era rimasto in italiano per intero, in tutte e quattro le lingue.
  Adesso la prova **forza** i due stati (non connesso, memoria piena) invece
  di sperare che si presentino. La regola generale: uno stato che dipende
  dall'ambiente va messo in scena, non aspettato.
- **`toLocaleString` non raggruppa le migliaia allo stesso modo dappertutto.**
  In italiano e in spagnolo i gruppi partono dalla **quinta** cifra
  (`minimumGroupingDigits` = 2), quindi 2400 si scrive `2400,00` e non
  `2.400,00` — ma dipende anche dalla versione di ICU del browser: la stessa
  prova dava `2.400,00` qui e `2400,00` sulla macchina delle prove. Per
  provare i separatori si usa un numero grosso (1.234.567), che raggruppa in
  ogni lingua e con ogni versione.
- **Aprire una pagina nelle prove costa 13 secondi**, e non è colpa dell'app:
  il foglio di stile di Google Fonts non è raggiungibile da qui e ci mette
  12,7 secondi a fallire, bloccando il `domcontentloaded`. Una prova che apre
  dieci pagine ci mette due minuti solo per quello. Si risolve bloccando
  `fonts.googleapis.com` in `test/browser.js` — non è stato fatto qui perché
  cambia il carattere con cui la pagina viene disegnata, e c'è una prova
  (`prova-tocchi`) che misura i pixel: va provato da solo, non in mezzo ad
  altro. Nel frattempo, **le pagine si riusano**: quello che si può chiedere a
  una pagina già aperta non merita di aprirne un'altra.
- **Una prova che pretende sempre lo stesso diventa rossa quando l'app
  migliora.** La barra in basso aveva più voci di quante ne entrassero, e
  una prova chiedeva «all'avvio l'ombra dice che a destra c'è dell'altro».
  Tolto il Profilo dalla barra, su un telefono largo ci stanno tutte: nessuna
  ombra, giustamente — e la prova è diventata rossa con l'app che si
  comportava bene. Quella prova non descriveva un fatto, descriveva una
  conseguenza di com'era fatta l'app in quel momento. Adesso misura il fatto
  («la fila straborda?») e pretende che l'ombra gli dia ragione, in tutti e
  due i versi. E siccome così su uno schermo largo non proverebbe più niente,
  c'è una riga in fondo che pretende che **almeno uno schermo** l'abbia messa
  alla prova: un controllo che può diventare vuoto va sempre accompagnato da
  uno che se ne accorge.
- **Una riga che dà per scontato un pezzo dell'interfaccia si porta giù tutto
  il resto.** `go()` faceva `document.querySelector('[data-p="..."]')
  .classList.add('active')` senza guardare se quella voce esistesse. Finché
  ogni pagina aveva la sua voce nella barra andava bene; tolto il Profilo
  dalla barra, `go('trips')` si fermava su quella riga — e la riga DOPO, che
  era quella che apriva la pagina, non veniva mai eseguita. Il Profilo
  sarebbe rimasto irraggiungibile, e l'errore non si vedeva da nessuna parte
  se non in console. Quando si toglie un pezzo dall'interfaccia, si cerca
  **chi lo dava per scontato**, non solo chi lo disegnava.
- **La barra in basso è per i posti dove si va camminando.** Ci stavano nove
  voci, poi otto, e ogni volta la risposta era «scorre». Ma una barra che
  scorre è una barra dove metà delle voci non le vede nessuno. Il criterio
  non è quanto sono importanti le sezioni: è **con che frequenza ci si va, e
  in che situazione**. Meteo e Profilo erano lì per importanza — e sono le
  due cose che si aprono da fermi, una ogni tanto. Il Meteo è diventato il
  riquadro del cielo in cima alla home, il Profilo il fondo del cassetto: da
  nove voci a sette, e su un telefono largo adesso la barra non scorre più.
- **⚠️ Centrare una fila che può strabordare la rende irraggiungibile.**
  `justify-content:center` su un contenitore che scorre taglia il contenuto
  dai DUE capi, e il capo di sinistra finisce a coordinate negative: lì non
  si scorre, quindi quella voce non la si raggiunge più. La parola che
  salva è **`safe`** — `justify-content:safe center` — che centra finché ci
  sta tutto e torna ad allineare a sinistra appena straborda. Un browser
  che non la conosce butta via la riga e resta allineato a sinistra, cioè
  comunque raggiungibile. Vale per qualunque fila che scorre, non solo per
  questa barra.
- **⚠️ Quando un pezzo trasloca, le misure che lo circondavano restano lì a
  non fare niente.** È successo tre volte di fila, sempre per la fila dei
  nomi dei viaggi che è andata dietro le tre righine. (1) Il cielo teneva
  `padding-top:4.2rem` — settanta pixel di vuoto — che erano lo spazio
  della fila. (2) I gradi avevano una riga tutta loro, trentasei pixel per
  due cifre, perché prima stavano *accanto* alla fila. (3) Il sole è
  posizionato rispetto a quella fila, e il commento nel CSS lo dice ancora.
  Tutto questo spingeva giù la home e lasciava la mappa tagliata dalla
  barra. **Quando si sposta qualcosa, si cerca chi era misurato a partire
  da lui** — non basta togliere il pezzo.
- **Far galleggiare una cosa nell'angolo funziona finché il testo accanto è
  corto.** Per recuperare la riga dei gradi li avevo messi
  `position:absolute` in alto a destra: perfetto con "Parigi 26", e con
  "Viaggio di nozze in Giappone e Corea 2026" la scritta andava a capo, si
  allargava in giù e finiva addosso al numero. Due colonne di una riga vera
  non possono toccarsi nemmeno volendo, e costano lo stesso spazio. Il
  galleggiamento va bene solo su una cosa che non può crescere.
- **Una regola giusta applicata alla cosa sbagliata da' una risposta
  sbagliata.** `prova-tocchi` dice «nessun tasto ruba il tocco a quello
  accanto», e su due tasti vicini e' la domanda giusta. La barra in basso
  pero' non e' un vicino: e' `position:fixed` e passa SOPRA la pagina,
  apposta. Alzando la home, il tasto «Rimuovi con Premium» e' finito nella
  sua fascia e la prova ha gridato al furto — ma la risposta giusta li' non
  e' «non devono sovrapporsi», e' **«lo si deve poter portare fuori
  scorrendo»**, che e' la promessa dello spazio in fondo a `.scroll` e che
  fino a oggi non controllava nessuno. Adesso la prova distingue i due piani
  e fa tutte e due le domande: e' piu' forte di prima, non piu' debole.
  Quando una prova diventa rossa, prima di cambiare il codice vale la pena
  chiedersi **se sta facendo la domanda giusta a quella cosa li'**.
- **La finestra in cui una cosa finisce sotto la barra dipende da quanto e'
  alta la pagina, quindi dai font.** Qui i caratteri di Google non si
  scaricano e la home e' circa duecento pixel piu' bassa che in CI. Prima
  l'inserzione cadeva SOTTO il bordo dello schermo (invisibile, non
  misurata); alzando la pagina e' entrata nella fascia della barra. Non e'
  un difetto nato adesso: e' una finestra larga un'ottantina di pixel in cui
  qualunque contenuto puo' cadere. Inseguirla spostando i pixel la sposta
  solo su un altro telefono — si risolve garantendo che da li' si esca
  scorrendo.
- **⚠️ Un'interlinea piu' stretta delle lettere fa uscire l'inchiostro dal
  riquadro, e nessun rettangolo lo dice.** Il nome della citta' ha
  `line-height:.88` — e' quello che lo fa sembrare un titolo di giornale —
  ma .88 e' piu' stretto di quanto sia alta una lettera con la coda: la g di
  "Parigi" esce sotto il riquadro e finisce dentro "sera velata", che
  comincia esattamente dove il riquadro finisce. La prova che confronta i
  `getBoundingClientRect` diceva «non si toccano» ed era vera: i riquadri
  non si toccavano davvero. **L'inchiostro si chiede al font**, con
  `measureText().actualBoundingBoxDescent` e la riga di base ricavata
  dall'interlinea. Si e' visto a occhio su una fotografia, che e' il modo
  peggiore di accorgersene.
- **Il font di ripiego misura meno di quello vero.** Qui Fraunces non si
  scarica e la coda del ripiego e' piu' corta: dove la prova legge zero, sul
  telefono si sovrappongono gia'. Per questo la soglia non e' «non si
  toccano» ma «c'e' dell'aria in mezzo» — otto pixel, che coprono la
  differenza fra i due font.
- **⚠️⚠️ Cercare per NOME senza guardare le etichette trova tutt'altro.** La
  rete di sicurezza sul nome prendeva qualunque cosa si CHIAMASSE in un certo
  modo, senza chiedersi cosa fosse. E «stazione» e' una delle parole piu'
  ambigue che esistano: stazione dei carabinieri, di servizio, ecologica,
  meteorologica, sciistica, di ricarica — e in inglese e' peggio, *police
  station*, *fire station*, *gas station*, *power station*, *radio station*.
  Segnalato dal vivo: cercando la stazione dei treni usciva al primo posto,
  con la stellina, la «Stazione Carabinieri» a 195 metri. **Il rimedio non e'
  un elenco di parole da evitare** — quello non finisce mai e cambia con la
  lingua — ma guardare le etichette: la mappa dice gia' `amenity=police`. Le
  etichette di OpenStreetMap sono le stesse in tutto il mondo, le parole no.
  E ci vuole il rovescio: una stazione mappata solo come edificio deve
  passare lo stesso, se no nei paesi dove le etichette scarseggiano non si
  trova piu' niente.
- **⚠️ Una chiamata nuda dentro un ciclo si porta giu' tutto il ciclo.** La
  ricerca allarga il giro a scalini; la chiamata a Overpass stava li' dentro
  senza un `try`. Al primo singhiozzo di rete l'errore saltava fuori dal
  ciclo, e l'app diceva «non riesco a raggiungere la mappa» **senza aver
  provato gli scalini piu' larghi**. Un momento di niente diventava una
  ricerca fallita.
- **Riprovare per ogni scalino moltiplica.** Correggendo il punto qui sopra
  avevo messo tre tentativi su tre server dentro OGNI scalino: con la scala
  del bus fanno **cinquantaquattro richieste** a un servizio tenuto su da
  volontari, ed e' il modo di farsi bloccare. Il singhiozzo lo assorbe la
  riprova; quando finisce anche quella il servizio e' giu' davvero, e si
  smette. L'ha trovato la prova contando le richieste, non un ragionamento.
- **Il telefono non deve arrendersi prima del server.** La domanda concedeva
  a Overpass quindici secondi e il telefono mollava a nove: buttava via una
  risposta in arrivo e diceva «non ci riesco» mentre il server stava ancora
  lavorando per noi. Adesso i due numeri escono dalla stessa costante.
- **`["chiave"]` in Overpass vuol dire «ha quella chiave, con qualunque
  valore»** — compreso `atm=no`, cioe' proprio i posti che dichiarano di NON
  avere il bancomat. Venivano offerti come bancomat. E correggere la domanda
  non basta: la rete sul nome li rimetteva dentro dalla porta di servizio,
  perche' «qui il bancomat non c'e'» e' una cosa che si sa del POSTO, non un
  modo di cercarlo, e va controllata comunque sia arrivato.
- **La stessa fermata sta sulla mappa in cinque modi, e chi mappa ne mette
  uno solo.** `highway=bus_stop`, `amenity=bus_station`,
  `public_transport=platform`, `public_transport=stop_position`,
  `highway=platform`. Chiederne tre su cinque vuol dire non trovare la
  fermata ogni volta che chi ha mappato ha usato una delle altre due — ed e'
  successo con una fermata a cento metri. Vale per il metro allo stesso
  modo: Londra, Parigi e mezza Asia mappano le stazioni come
  `railway=station`+`subway=yes`, senza `station=subway`.
- **⚠️ Un finto servizio che non sa leggere la domanda fa passare prove
  vuote.** Il finto Overpass delle prove guardava la domanda con due
  espressioni regolari e diceva «sì» se UNO qualunque dei filtri combaciava:
  non sapeva che dentro una parentesi i filtri si SOMMANO, e non conosceva
  ne' la presenza di una chiave ne' la negazione. Una prova sul filtro che
  esclude `atm=no` sarebbe passata identica sul codice rotto. Adesso sta in
  `test/overpass-finto.js` e la domanda la legge davvero — comprese le
  parentesi quadre dentro le espressioni regolari (`ban[ckq]`), che una
  regola ingenua taglia a meta'. Le 111 prove di prima passano tutte anche
  col finto fedele: non stavano passando per il motivo sbagliato.
- **Il nome della cache non si scrive nelle prove.** Sta in
  `VICINI_CACHE_CHIAVE` e **cambia apposta** quando si corregge una domanda,
  per far dimenticare ai telefoni le risposte prese con quella vecchia.
  Scritto a mano nelle prove, un rinominamento le lascia a pulire una
  casella che non esiste — e allora ogni caso legge la risposta del caso
  prima. Va chiesto all'app.
- **⚠️⚠️ UNA CACHE PUO' ESSERE L'UNICA COSA CHE FA FUNZIONARE QUALCOSA, e
  buttarla via lo scopre nel modo peggiore.** Dopo aver corretto le domande
  ho cambiato il nome della cache — giusto in teoria, perche' le risposte
  vecchie erano prese con domande sbagliate. Il risultato: «prima i bagni me
  li trovava, adesso neanche quello». La ricerca dei bagni non era cambiata
  di una virgola. Era cambiato che **rispondeva dalla memoria senza toccare
  la rete**, e la rete per quel telefono gia' non andava: la cache stava
  nascondendo il guasto, e togliendola l'ho scoperto tutto insieme. Prima di
  invalidare una cache, chiedersi **cosa smettera' di funzionare quando non
  c'e' piu'**.
- **Quando il servizio non risponde, l'ultima risposta vale mille volte un
  cartello d'errore.** Un bagno non si sposta: saperlo di ieri e' meglio che
  non saperlo. Adesso il ripiego pesca in TUTTA la memoria — qualunque
  raggio, anche le risposte scadute, anche le caselle con i nomi vecchi — e
  lo dice («questo e' quello che avevo trovato tre giorni fa»), senza
  spacciarlo per fresco. Le distanze si ricalcolano, quelle restano giuste.
- **Riprovare di piu' puo' far funzionare di meno.** Overpass limita le
  richieste per indirizzo IP. Tre tentativi su tre server = nove richieste
  per ricerca fallita, e lanciarle tutte e tre in volo insieme e' piu' di
  quante un IP ne abbia concesse: ci si fa 429 da soli, e a quel punto
  fallisce anche quello che prima andava. Meno colpi (2), piu' distanziati
  (1,5 s), al massimo due in volo, e chi risponde 429 va **in castigo** un
  minuto e mezzo invece di essere richiamato subito.
- **`throw new Error('overpass')` cancella l'unica cosa utile.** Il guasto
  vero — 429, timeout, telefono senza rete — si perdeva dietro
  un'etichetta generica, e una segnalazione diventava «non funziona» senza
  un appiglio. Adesso il motivo vero arriva fino al messaggio, scritto
  piccolo in fondo: `dettaglio: 429 da overpass-api.de`. Quando non si puo'
  riprodurre un guasto (qui Overpass non e' raggiungibile), **il messaggio
  d'errore e' lo strumento diagnostico**, e va scritto come tale.
- **⚠️⚠️ «overpass lento» vuol dire che la domanda e' troppo pesante, non
  che il servizio e' rotto.** Ogni `(around:...)` e' una ricerca sulla mappa
  a se', che Overpass esegue una per una. Scrivendo `node[...]`, `way[...]`
  e `relation[...]` per ogni filtro, la domanda del bancomat ne faceva
  **DICIOTTO** su un raggio di un chilometro e mezzo: su un server in coda
  non stanno in dieci secondi. Due parole risolvono: **`nwr`** chiede punti,
  contorni e insiemi in una volta (tre volte meno), e i valori della stessa
  chiave si chiedono insieme con una scelta fra parentesi —
  `railway~"^(station|halt)$"` invece di due filtri. Da 18 a 4.
- **⚠️ La ricerca per NOME e' l'ultima spiaggia, non un contorno.** E' di
  gran lunga la domanda piu' cara delle sei — una parola in venti lingue
  dentro cinque campi, cioe' leggersi le etichette di tutto quello che c'e'
  nel raggio. Partiva ogni volta che si trovavano **meno di tre** cose: in
  un paese, cioe' quasi sempre. Si era gia' trovato il bancomat e si faceva
  aspettare venti secondi per cercarne un terzo che non esiste — e quando il
  servizio arranca quei venti secondi diventano «overpass lento» e si perde
  anche il bancomat che si era trovato. Adesso parte solo a mani
  completamente vuote.
- **Un tetto d'attesa piu' corto del tempo che il server si prende butta via
  le risposte in arrivo.** Overpass e' spesso in coda: il tempo che ci mette
  non e' la domanda lenta, e' il suo turno che tarda. Dieci secondi erano
  pochi. Venti sono tanti da guardare ma molto meno che non avere la
  risposta — e con le domande alleggerite, nel caso normale ne bastano due.
  Col tetto va pero' un **budget su tutta la ricerca**: due tentativi da
  ventun secondi fanno quarantadue, e nessuno aspetta quarantadue secondi.
  Si riprova solo se il giro di prima e' caduto in fretta.
- **⚠️ Una prova che guarda com'e' SCRITTA la domanda diventa rossa quando la
  domanda migliora.** Alleggerendo le domande sono diventate rosse sette
  righe in tre file — `/amenity"="bank"/`, `/way\["amenity"="bank"\]/`,
  `chiamate.length >= 2` — tutte vere prima, tutte inutili: le stesse cose
  venivano trovate esattamente come prima. Descrivevano la forma, non il
  fatto. Si chiede **«la domanda chiede questo valore?»** con una funzione
  che accetta sia `="x"` sia `~"^(x|y)$"`, e dove si puo' si guarda il
  RISULTATO: se la banca e' un contorno e si trova, la domanda chiede i
  contorni — non serve leggere come l'ha scritto.
- **⚠️⚠️ I SERVIZI GRATUITI SU CUI POGGIA L'APP NON REGGONO LO STORE, e non
  e' un problema di ottimizzazione.** Nominatim (**17 punti** nell'app: hotel,
  indirizzi, geocodifica dei viaggi) permette **una richiesta al secondo** e
  sconsiglia esplicitamente l'uso da app; Overpass e' volontari senza
  garanzie; `tile.openstreetmap.org` — lo sfondo della mappa — vieta le app ad
  alto traffico; i percorsi a piedi, in bici e in auto vengono dalle istanze
  di FOSSGIS (`routing.openstreetmap.de`), che chiedono un uso ragionevole e
  non commerciale e una richiesta al secondo (OSRM di prova, «non per
  produzione», non si usa piu').
  Alleggerire le domande fa guadagnare tempo ma non cambia il problema: **non
  e' quanto pesa una chiamata, e' quante ne fanno diecimila telefoni.**
- **La risposta e' un ponte con memoria condivisa, non un fornitore diverso.**
  Una funzione su Supabase in mezzo: tiene la risposta **una volta sola per
  tutti** (in una citta' con cento utenti le chiamate verso l'esterno sono
  una, non cento), si presenta a Overpass con **una identita' e un contatto**
  — cosa che da dentro un browser non si puo' nemmeno fare, perche' il
  telefono non puo' scrivere il proprio `User-Agent` — e il giorno che si
  passa a un fornitore a pagamento si riscrive quel file senza pubblicare una
  versione nuova sugli store. Il codice sta in `supabase/functions/vicini/`,
  le istruzioni in `COME-SI-ACCENDE.md`.
- **La griglia serve a DUE cose insieme, ed e' il motivo per cui funziona.**
  Il telefono arrotonda la posizione a ~200 m prima di scrivere la domanda:
  cosi' due persone nello stesso isolato fanno la **stessa identica domanda**
  (e la memoria comune li serve entrambi con una risposta sola) **e** al
  ponte non arriva mai dove sei di preciso. Senza l'arrotondamento la memoria
  condivisa non troverebbe mai niente, perche' ogni domanda sarebbe diversa
  dalle altre. Le distanze restano giuste perche' si ricalcolano dalla
  posizione vera: si arrotonda il centro del giro, non il risultato.
- **Un ponte davanti a un servizio pubblico va difeso, o diventa un servizio
  pubblico anche lui.** Senza controllo sulla domanda, chiunque ci passa una
  richiesta che legge mezzo pianeta e a farsi bloccare siamo noi — con la
  nostra identita', quella messa apposta per essere riconoscibili. Si accetta
  **solo la forma esatta** che l'app produce, consumando la domanda pezzo per
  pezzo: un'espressione regolare che cerca le cose vietate lascia sempre fuori
  quella a cui non si e' pensato.
- **Una regola di sicurezza che non si riesce a provare e' una regola di cui
  non si sa niente.** Qui non c'e' Deno, quindi la Edge Function non si puo'
  lanciare. Il controllo vive in `domanda.mjs`, importato **dalla funzione e
  dalla prova**: una regola sola, usata da tutti e due, che non possono
  divergere.
- **Quando una promessa sulla privacy smette di essere vera, si riscrive lo
  stesso giorno.** `PRIVACY-STORE.md` diceva «sui server di GeppGo non arriva
  e non resta niente». Col ponte una posizione **passa** da un server nostro:
  arrotondata, senza identificativi, in una tabella **senza colonna "chi"** e
  buttata dopo trenta giorni — ma passa, e va scritto. La differenza fra
  «non passa» e «passa cosi'» e' esattamente quello che gli store chiedono di
  dichiarare.
- **⚠️ Nominatim era il piu' esposto, non Overpass.** Diciassette punti
  nell'app — la ricerca degli alberghi, gli indirizzi, la citta' di ogni
  viaggio, la valuta — contro UNA richiesta al secondo e l'uso da app diffuse
  esplicitamente sconsigliato. Sullo store sarebbe stato il primo a chiudersi,
  e con lui se ne andava la ricerca degli hotel. Adesso passa dallo stesso
  ponte (`supabase/functions/geo`).
- **Per gli indirizzi la memoria condivisa vale ancora di piu' che per i
  luoghi vicini.** Una ricerca vicina e' legata a un posto; un indirizzo no:
  «Colosseo, Roma» e' la stessa domanda per chiunque al mondo, oggi e fra un
  mese. La prima persona che lo cerca lo cerca per tutte le altre — e un
  albergo non si sposta, quindi le risposte si tengono trenta giorni invece
  di sette.
- **Ventun chiamate da spostare: si sposta l'INVOLUCRO, non le chiamate.**
  `fetchGeo` si usa esattamente come `fetch`, quindi i ventun punti sono
  rimasti come erano e la sostituzione e' stata meccanica. Rimaneggiarne
  ventuno a mano, ognuno coi suoi parametri, e' il modo di infilare un
  difetto proprio in quello che non si riguarda.
- **Il ponte non si fida del telefono.** L'app arrotonda la posizione prima di
  mandarla; il ponte **ricontrolla** e rifiuta quelle non arrotondate. Se un
  domani qualcuno togliesse l'arrotondamento dall'app, la posizione esatta
  non arriverebbe comunque a Nominatim. Una promessa sulla privacy che sta in
  un posto solo e' una promessa che si puo' perdere senza accorgersene.
- **⚠️⚠️ UN PONTE PIU' LENTO DELLA PAZIENZA DI CHI LO ASPETTA NON E' UN
  PONTE.** Il ponte provava cinque server da venticinque secondi l'uno IN
  FILA - fino a due minuti - mentre il telefono lo aspettava ventuno. Quando
  la mappa arrancava il ponte perdeva **sempre**, per costruzione: il telefono
  lo mollava, lo segnava rotto per un minuto e tornava a chiamare da solo.
  Cioe' non serviva proprio nel caso per cui esiste. I due numeri vivevano in
  due file diversi - uno nell'app, uno nella funzione - e non li confrontava
  nessuno: adesso stanno in `domanda.mjs`, che la prova legge insieme alla
  costante dell'app. **Quando due numeri devono stare in un certo rapporto e
  abitano in file diversi, quel rapporto va scritto in una prova**, se no e'
  solo una speranza.
  Nota che consola: anche quando il telefono molla, la funzione va avanti per
  conto suo e scrive la risposta in memoria. La persona dopo la trova pronta.
- **Due riquadri che si toccano si chiedono ai riquadri, non alle classi.**
  La collisione qui sopra l'ha trovata la prova, non l'occhio: confronta i
  `getBoundingClientRect` di scritta, gradi e sole e dice quali si
  sovrappongono. Con un nome corto tutte le versioni sembravano giuste. Una
  prova di layout che guarda i margini nel CSS non avrebbe visto niente:
  i margini erano scritti bene.
- **Una fila che sborda di quattro pixel è peggio di una che sborda di
  cento.** Con sette voci la barra ci stava quasi: quattro pixel di troppo
  su un telefono da 390, che però accendevano la sfumatura e lasciavano
  scorrere la pillola — cioè promettevano altre voci che non esistevano.
  Sei pixel di padding in meno per voce (da `.7rem` a `.64rem`, tasto da 49
  a 47 di larghezza, sempre sopra i 44 che servono a un dito) e ci sta
  tutto. Quando qualcosa sborda di pochissimo, la risposta giusta di solito
  non è farlo scorrere meglio: è **farcelo stare**.
- **⚠️⚠️ DUE COSE COPRONO TUTTO LO SCHERMO, e tutte e due si mangiano i
  tocchi solo sulla macchina delle prove.** Premere con `elementFromPoint`
  è l'unico modo di sapere cosa tocca un dito vero — e per lo stesso motivo
  è l'unico modo di finirci contro. `.click()` e `go()` le attraversano e
  non se ne accorgono. **Prima di premere qualunque cosa servono tutte e
  due queste righe**, e questa lezione è costata due giri di CI:
  1. `skipAuth: true` nello stato salvato. Senza, l'app apre «accedi o crea
     account» a tutto schermo (`#authGate`). Qui non si vede, perché la
     libreria di Supabase sta su una CDN che da questa macchina non si
     raggiunge e il pannello non si apre proprio; in CI la rete c'è.
  2. `await p.waitForFunction(() => !document.getElementById('bootSplash'))`.
     La schermata d'avvio è `inset:0` con `z-index:99999` e si toglie da sola
     sette decimi **dopo l'avvio**. Aspettare `typeof go === 'function'` non
     è aspettare lei: `go` esiste appena il file è letto, molto prima. In CI
     i caratteri di Google si scaricano davvero, l'avvio arriva più tardi, e
     il dito atterra sulla schermata nera.
  Il punto 1 era già scritto qui sotto e dentro `prova-undo.js`, e ci sono
  ricascato lo stesso: una lezione scritta in prosa si legge dopo aver
  sbagliato. Per questo adesso sono **due righe da copiare**, non un
  racconto.
- **Un messaggio d'errore che dice il tipo e non il nome fa perdere un giro.**
  La riga rossa diceva «sotto il dito c'era: DIV» — vero e inutile, perché
  prendeva `class || tagName` e quel div una classe non ce l'ha. Con l'id il
  messaggio dice «#bootSplash» e il difetto si legge dalla riga. Quando si
  scrive il testo di un fallimento si mette **quello che identifica la cosa**,
  non quello che la descrive.
- **`overflow-wrap:anywhere` spezza le parole a metà, e lo si vede solo
  tradotto.** La fila «Bagagli · Compagni · Condividi» aveva tre caselle
  uguali e quella regola, pensata per non far uscire il testo: in italiano
  andava benissimo, a 320 px in portoghese il tasto diceva «Companheir» e
  sotto «os» (e in spagnolo e francese lo stesso). `anywhere`, a differenza
  di `break-word`, rimpicciolisce la misura minima della casella, quindi la
  griglia non le dà mai più spazio: taglia. La strada giusta è
  `break-word` con colonne `minmax(min-content,1fr)`: la casella con la
  parola lunga si allarga e le altre si stringono. La prima versione della
  prova misurava solo in italiano, e passava; adesso controlla, parola per
  parola e in ogni lingua, che nessuna stia su due righe.
- **«Fra poco» sale sull'intestazione della Home** (`margin-top:-1.5rem`):
  qualunque cosa si metta fra l'intestazione e lui gli finisce sotto. La
  scheda «Prepara la valigia» ci è finita: «Fra poco» le copriva il bordo
  di sotto, e sopra di lei restava un buco di cielo. Adesso è la scheda a
  salire sull'intestazione, e «Fra poco» le sta sotto con il suo spazio
  (`.val-scheda+.hh-soon`). La prova confronta i riquadri delle due schede,
  e guarda ogni tasto come un dito: `elementFromPoint` al centro del tasto
  deve trovare il tasto.
- **⚠️ Qui la Home si misura coi caratteri di ripiego; il telefono e la CI
  hanno quelli veri, e la Home viene dieci pixel più alta.** Il Chromium
  delle prove, su questa macchina, non scarica i caratteri di Google (il
  proxy gli presenta un certificato che non accetta) e disegna con quelli di
  sistema. Con Plus Jakarta Sans e Fraunces veri le righe con l'interlinea
  «normal» crescono — la frase sotto la città, i tasti, «Fra poco», la fila
  dei giorni, «La giornata» — e la mappa scende di 9–10 px. Prima della
  fila «Bagagli · Compagni · Condividi» la mappa aveva 21 px d'aria qui e 11
  sul telefono; con la fila e le prime strette ne aveva 8 qui e **−1 sul
  telefono**: `prova-piega` passava qui, sarebbe caduta in CI, e sul
  telefono la mappa era tagliata. Per misurare come sul telefono: si
  scaricano i caratteri con curl (che il proxy lo fa passare) in una
  cartella a parte e si servono alla pagina con `page.route` su
  `fonts.googleapis.com` e `fonts.gstatic.com`. Adesso: 10 px d'aria coi
  caratteri veri, 19 con quelli di ripiego. Lo spazio l'hanno dato la mappa
  (da 180 a 160 px) e un po' d'aria fra i pezzi della Home (il fondo del
  cielo, sopra e dentro «Fra poco», sopra i giorni e sopra «La giornata»).
- **Una prova che scarta un testo intero perché contiene un nome non vede
  l'italiano cucito al nome** (`prova-traduzioni`, 16 ottobre). «Spostamento
  verso Nishiki» e «Zelda (tu)» passavano per «dati dell'utente». I nomi si
  coprono, non si scartano: il resto della frase va confrontato lo stesso.
  E i nomi del viaggio di prova non devono essere parole (niente «Museo»
  come spesa, niente «Ingresso» come biglietto), se no coprono le parole
  dell'app.
- **`t` dentro una funzione è quasi sempre il viaggio** (`const t=T()`), e
  allora `t('Cibo')` si rompe. In italiano non si vede, perché lì nessuno
  chiama la traduzione; si rompe solo nelle altre lingue, dove nessuno
  guarda. Dentro quelle funzioni si scrive `tv('Cibo')`, che fa lo stesso
  lavoro. `prova-traduzioni` legge il codice con acorn e cerca ogni `t()`
  chiamata dove `t` è una variabile della funzione.
- **I messaggi cuciti non stanno solo nei `+`.** Una ricerca di `toast('…'+`
  non vede ``toast(`⚠️ Si sovrappone a "${nome}"`)``: è un template, e il
  `+` non c'è. Il codice va letto come lo legge il browser (l'albero di
  acorn): così `prova-traduzioni` trova sia i `+` sia i template, e prende le
  chiavi di `tv()` e `tp()` già sciolte (`gi\u00e0` diventa «già»).
- **Una traduzione sbagliata si corregge nel suo lotto, non coprendola con
  un lotto nuovo.** L'«ora» francese era «là» in `DIZIONARIO_DATI` e «en
  cours» in `DIZIONARIO_CENTO`, che si unisce dopo e vince: l'app diceva
  giusto, ma `prova-a-portata` legge il lotto vecchio e ci trovava ancora
  «là». Due valori per la stessa chiave sono una trappola per chiunque legga
  il lotto sbagliato. Lo stesso vale per le chiavi morte: quando «1 spesa
  non ancora inclusa» è diventata `tp(n,'{1} spesa…','{1} spese…')`, la
  forma con `{1}` ha preso il posto di quella vecchia nel suo lotto
  (`prova-cambi` controlla che ogni chiave del lotto dei cambi sia usata).
- **I puntini compaiono per un pezzo di pixel, `scrollWidth` arrotonda.**
  «Cosa cerchi qui intorno?» a 375 px sbordava di 1,02 px e in spagnolo a
  360 di 0,28: `scrollWidth > clientWidth + 1` diceva che ci stava, e la
  frase restava lunga e tagliata. Si misura il testo vero (un `Range` sul
  testo contro il riquadro, `adattaCerca`).
- **Una misura delle sovrapposizioni deve guardare solo quello che si vede.**
  La prima versione della prova 7 trovava 122 sovrapposizioni, tutte false:
  testi dentro una tendina chiusa (`max-height:0` e `overflow:hidden`
  tengono il riquadro anche quando non si vede), un elenco che scorre sotto
  una fascia fissa. Adesso un testo conta solo nella parte dentro i
  contenitori che lo tagliano e solo se in almeno un punto in cima c'è lui
  (`elementFromPoint`). E la prova mette apposta un testo tagliato e uno
  sovrapposto e controlla di trovarli: una misura che non trova mai niente
  sembra uguale a una schermata perfetta.
- **Lo strumento di scrittura di Claude trasforma `\u00e0` in «à»** quando
  scrive codice: una sostituzione che contiene `\u2705` nel testo vecchio non
  trova più niente. Le modifiche con le sequenze `\u` si fanno da node
  (`String.fromCharCode(92)+'u…'`), non a mano.
- **Un guardiano che rimette un campo del viaggio deve rimettere anche la sua
  ora in `_ct`** (tetti di spesa, 19 ottobre). Altrimenti nel cloud resta il
  valore vecchio con l'ora nuova di chi l'aveva cambiato, e quell'ora vince
  sulla modifica vera di un admin arrivata dopo da un telefono rimasto senza
  rete. E il telefono rimandato indietro dal guardiano non lo sa: l'unione
  deve dargli torto da sola (`tettiDalCloud`), se no tiene il suo valore per
  sempre e lo rimanda a ogni invio.
- **In Leaflet sta sopra il segnaposto più in basso sullo schermo**, non
  l'ultimo aggiunto. La casetta dell'albergo, un po' più a sud, copriva il
  tondo delle tappe raccolte e il dito apriva l'albergo: Playwright si
  rifiutava di toccare il tondo, ed è così che si è visto. Quello che si
  deve poter toccare prende `zIndexOffset`.
- **I caratteri di base di jsPDF non sono Unicode** (20 ottobre). Helvetica
  dichiara WinAnsi: le lettere fuori (giapponese, cirillico, «ō», le
  emoji) escono come spazzatura senza nessun errore, e quelle di WinAnsi che
  non stanno in Latin-1 («€», «œ», le virgolette curve) jsPDF le scrive solo
  se gli si dà il loro byte (0x80 per «€»). `pdfLatino` traduce, e una riga
  che non ci sta la disegna il telefono (`pdfImmagine`).
- **Un trigger che rimette `user_id = auth.uid()` nasconde le regole**
  (calendari, 20 ottobre). Bruno che creava un link «a nome di Anna» non
  veniva respinto: il trigger cambiava la riga in una sua, la regola la
  lasciava passare, e la prova cadeva più avanti per un doppione che non
  c'entrava. Il database sceglie quello che deve essere suo (il codice,
  l'ora); la persona la controlla la regola, che respinge.
- **Una regola nuova che usa `is_trip_member` va nella lista della
  pulizia** (`supabase-schema.sql`, la tabella `calendari`): se no al
  secondo lancio dello schema «cannot drop function is_trip_member», come
  già con le foto. La prova `rilanciabile` lo trova.
- **Qui `npm install` non parte**: vuole riscaricare SheetJS da
  `cdn.sheetjs.com`, che il proxy di questa macchina rifiuta (403), e quello
  non si aggira. jsPDF è entrato solo in `package.json` (le prove su GitHub
  fanno `npm install` e lo prendono da lì; il `package-lock.json` già non
  aveva SheetJS); in locale il pacchetto si è preso con `npm pack` dal
  registro, che passa.
- **`prova-avvio`, «la prima schermata»: sta al limite, ed è il CSS in
  testa** (20 ottobre). Con la rete finta della prova (400 kbps) la prima
  schermata arriva quando è arrivato tutto il `<style>` della testa, che è
  passato da 33 KB compressi (7 ottobre, la misura di riferimento: 1220 ms)
  a 46 KB, una miglioria dopo l'altra. Oggi fa 1400–1410 ms contro i 1403
  ammessi, col codice di `main` come col nuovo, misurati alternandoli cinque
  volte; su GitHub `main` passava di poco. La 13b è caduta lì finché i suoi
  stili stavano in testa (0,3 KB compressi, circa 8 ms): adesso stanno sul
  posto, nel markup dei due fogli, come già facevano Condividi e il menu
  della tappa, e la testa pesa come prima. Quindi: gli stili di un foglio
  che si apre dopo vanno sul posto, non in testa. Se la prova diventa rossa,
  si misura il codice di prima sulla stessa macchina, alternando, e si
  confronta il peso compresso della testa (tutto quello prima di `<body>`).
  Il rimedio vero è arrivato con la Layout 1 (21 ottobre): in testa solo lo
  stile della schermata d'apertura (3,6 KB), il resto in un `<style>` nel
  `<body>`, subito dopo di lei. Un `<style>` nel `<body>` non ferma il
  disegno di quello che gli sta prima: la schermata d'apertura arriva in
  circa 490 ms, e il peso del CSS dell'app non conta più per la prova.
- **Con il fondo pulito le prove vedono di più** (Layout 1). La prova dei
  contrasti salta i campi su un fondo che non sa leggere (una sfumatura):
  tolta la sfumatura dalle schermate che non sono la Home, due menu a
  tendina col bordo chiaro, che c'erano da sempre, sono diventati rossi.
  Non era la Layout ad averli rotti: si vedevano solo adesso.
- **Una fila che scorre di lato taglia anche sopra e sotto.** Con
  `overflow-x:auto` anche `overflow-y` smette di essere `visible`: l'area
  invisibile da 44 px delle pillole (`::after`) usciva di 4 px dalla fila e
  veniva tagliata, e il dito appena sopra la pillola non la prendeva. La
  fila deve avere dentro, sopra e sotto, lo spazio che l'area sporge.
- **A 22 px una scritta conta come «grande» solo in grassetto** (WCAG: 24
  px, o 18,66 in grassetto, cioè da 700). Arrotondando i caratteri alla
  scala la temperatura nel cielo è passata da 25,6 a 22 px, e a peso 600
  il bianco sul grigio della pioggia (3,4:1) non bastava più: le serviva
  4,5. Chi sceglie il colore del testo sul cielo (`CIELO_SCRITTE`) la
  trattava ancora da grande.
- **Per Unicode «ℹ» è una lettera** (Layout 1). Le chiavi del dizionario
  col simbolo davanti valgono anche senza, e il simbolo si riconosceva come
  «quello che non è una lettera»: «ℹ️ Info» non dava mai «Info», e «Info»
  restava in italiano in tutte le lingue. Adesso conta come simbolo anche
  quello che è un'emoji (`\p{Extended_Pictographic}`).
- **Su GitHub i caratteri sono quelli veri** (Layout 1). La riga sotto le
  tappe della Time Table, portata da 10,9 a 12 px, a 320 px in spagnolo e
  portoghese («09:30–11:00 · 2 pers. · por reservar») qui ci stava e su
  GitHub no: lì Plus Jakarta Sans arriva davvero, qui il proxy la ferma e si
  misura col ripiego (DejaVu Sans). Rimedio: peso 600 e niente spazio fra le
  lettere. Lo stesso per la striscia dell'auto fra due tappe («≈ 10 min ·
  6,4 km · ~0,80 €»), 3 px fuori: lo spazio fra mezzo, tempo e «non
  necessario» da 8 a 4 px. E adesso le prove possono usare i caratteri veri anche qui
  (`CARATTERI_GOOGLE`, vedi test/README.md): prima di dire che una misura
  regge a 320 px, la si guarda così.
- **Non si tocca l'HTML mentre le prove girano.** Riscrivendo il file con
  una prova in corso, una pagina l'ha letto a metà: «Unexpected token ';'»,
  l'app non partiva, e sembrava un guasto vero in una lingua sola. Rilanciata
  a file fermo, la prova era verde. Le modifiche si fanno prima, le prove
  dopo.

---

## Come si lavora qui

- **Tutto va su `main`**, senza chiedere: ramo `claude/geppgo-ripresa-*` → PR →
  squash merge → il ramo si riparte da `origin/main`.
- L'app è **un solo file**, `Index 2.1.html` (~32.600 righe).
- I commenti sono in **italiano** e spiegano *perché*, non *cosa*.
- Le prove stanno in **`test/`** e ci restano: prima vivevano in una cartella
  temporanea che spariva a fine sessione.
- `MAPPA_APP`, dentro l'HTML, è la mappa che l'assistente dell'app usa per
  rispondere: va aggiornata quando l'interfaccia cambia.
- **L'impegno (effort) per modello** sta in `.claude/settings.json`, chiave
  `modelSettings` (serve Claude Code dalla 2.1.251; qui gira la 2.1.325):
  Sonnet medium, Opus high, Fable high. Le chiavi sono sia gli alias
  (`sonnet`, `opus`, `fable`: seguono le versioni nuove) sia i nomi completi
  (`claude-opus-5-5`…, come li scrive Claude Code). Provato il 16 novembre
  col Claude Code installato qui, in una cartella di prova, con
  `/effort status`: Opus e Fable passano da medium a high, Sonnet resta
  medium, Haiku (senza riga) tiene il suo livello. Un valore non valido, un
  modello che non esiste o un campo inventato non danno errore: vengono
  scartati. «max» nelle impostazioni non si può scrivere (`/effort max`,
  solo per la sessione). Chi vince, dal più forte (dalla documentazione):
  `CLAUDE_CODE_EFFORT_LEVEL`; un livello scelto nella sessione (`/effort`, il
  selettore di `/model`, l'app del telefono); `--effort`; poi le
  impostazioni, dove `.claude/settings.local.json` batte il file del
  progetto, che batte quello personale (`~/.claude/settings.json`, dove
  `/effort` salva i livelli: provato); infine il livello predefinito del
  modello (medium per i modelli 5.5).
- ⚠️ **Dal telefono il file non basta.** Le sessioni dell'app hanno un
  impegno proprio, salvato dal server (le tre viste il 16 novembre: max in
  questa, xhigh e high nelle altre due), e quello vince sul file. Provato
  con lo stesso Claude Code: con un livello imposto `/model opus` lo lascia
  dov'è (max anche su Opus), e `/effort auto` non rimette in mano il file ma
  dà il livello predefinito del modello (medium su Opus, dove il file dice
  high). Il file comanda nelle sessioni che partono senza impegno imposto
  (`claude` da terminale, desktop, IDE): lì `/model` cambia da solo anche
  l'impegno. Per il telefono la strada che regge è un comando di progetto
  per modello: una skill in `.claude/skills/<nome>/SKILL.md` con `model:` ed
  `effort:` nell'intestazione vale per quel turno, sopra l'impegno della
  sessione, e le sessioni nel cloud leggono le skill del repo. Non è stata
  fatta (non era stata chiesta, e una skill dal telefono da qui non si può
  provare). Per vedere cosa vale: `/effort status` dice «Current effort
  level: high» quando c'è un livello, «Effort level: auto (currently
  medium)» quando c'è solo il predefinito del modello.
