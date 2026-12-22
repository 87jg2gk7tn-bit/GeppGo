# Cosa rispondere sugli store, sulla privacy

Apple e Google, prima di pubblicare, fanno compilare una scheda su quali dati
l'app raccoglie. Non è un modulo da riempire a memoria: se quello che scrivi
non combacia con quello che l'app fa davvero, l'app viene rifiutata — e se
passa, è peggio.

Questo file è la traduzione, voce per voce, di quello che GeppGo fa davvero.
Ricavato leggendo il codice, non a ricordo.

---

## Prima di tutto: le due cose obbligatorie

- **Indirizzo della privacy policy:** `https://<il-dominio-di-geppgo>/privacy`
  (la pagina è `privacy.html`, e `_redirects` la tiene raggiungibile anche
  sotto `/privacy`). Dal 16 ottobre 2026 ci sono anche le traduzioni
  `privacy-en.html`, `privacy-es.html`, `privacy-fr.html` e
  `privacy-pt.html`: l'app apre quella della sua lingua, ognuna ha in cima i
  link alle altre e dice che in caso di dubbio vale il testo italiano. Agli
  store si può dare l'indirizzo italiano, o quello inglese per le schede in
  inglese: il contenuto è lo stesso.
- **Cancellazione dell'account dentro l'app:** c'è. Profilo → *Elimina il mio
  account*. Apple chiede di indicare dove si trova: è quello il percorso.

---

## App Store — "App Privacy"

### Dati raccolti e collegati all'identità

| Categoria Apple | Cosa | A cosa serve |
|---|---|---|
| Contact Info → **Email Address** | L'email dell'account | App Functionality |
| Identifiers → **User ID** | L'id dell'utente su Supabase | App Functionality |
| User Content → **Photos or Videos** | Le foto del diario, e di ognuna una copia piccola | App Functionality |
| User Content → **Other User Content** | Viaggi, tappe, spese (coi tetti di spesa del gruppo), note, biglietti, alloggi (anche una casa o gli amici e i parenti che ospitano: l'indirizzo e le note); la valigia di ogni viaggio, il proprio tetto di spesa e alcune impostazioni (navigatore, qualità delle foto, avvisi di prossimità, tema, il proprio nome), che legge solo l'utente stesso; il link del calendario che si aggiorna (un codice per persona e per viaggio, tabella `calendari`); i fotolibri (tabella `libri`: le pagine, le frasi e quali foto ci sono, una riga per persona e per viaggio, che vede solo chi l'ha fatto finché non lo condivide coi compagni del viaggio) | App Functionality |
| User Content → **Customer Support** | Le segnalazioni sulle foto | App Functionality |

Per ognuna: **Used for App Functionality**, non per pubblicità, non per
analytics, non per personalizzazione. **Linked to the user**: sì (stanno sotto
il suo account). **Used for tracking**: **NO**.

### Location — la voce da guardare due volte

La posizione **viene usata ma non conservata da noi**: si prende quando serve
(cercare un bagno, un bancomat, chiamare il gruppo «A raccolta», avvisare che
sei vicino a una tappa), si manda ai servizi che rispondono, e finisce lì.
All'apertura dell'app non si chiede: il permesso lo chiede iOS solo quando si
tocca una di queste funzioni, dopo un foglio che dice a cosa serve. Il meteo
e la città della home vengono dalla destinazione del viaggio.

**Una cosa è cambiata e va detta.** Le ricerche «qui intorno» **e la ricerca
degli indirizzi** (alberghi, città, luoghi) non partono più
dal telefono verso OpenStreetMap: passano da una funzione nostra su Supabase,
che le gira alla mappa una volta sola per tutti e tiene da parte la risposta.
È stato necessario perché i servizi di OpenStreetMap sono tenuti su da
volontari e le loro regole chiedono che un'app diffusa non li chiami da ogni
telefono — con l'app sullo store si sarebbe rotta per tutti.

Quindi una posizione **passa** da un server nostro. Non la tua, però, e la
differenza è sostanziale per la classificazione degli store:

- la maggior parte delle domande **non contiene nessuna posizione**: cercare
  «Colosseo, Roma» o il nome di un albergo è testo, uguale per chiunque al
  mondo;
- quando la posizione c'è, il telefono la **arrotonda a una griglia di circa
  200 metri** prima di mandarla, e il ponte **rifiuta** le domande con una
  posizione non arrotondata invece di inoltrarle: arriva il quadretto, non la
  persona dentro al quadretto;
- non viaggia **nessun identificativo** — né email, né account, né id del
  dispositivo;
- nel database resta **solo la risposta della mappa** (dati pubblici di
  OpenStreetMap) con l'impronta della domanda come etichetta. **Non esiste una
  colonna «chi»**: il dato non c'è, quindi non è collegabile a una persona;
- le righe si buttano dopo **trenta giorni**.

Nella lingua degli store: la posizione **esce** dal telefono, quindi va
dichiarata (ed è dichiarata). Ma non è **linked to the user**, perché non
esiste nessun identificativo con cui collegarla, e non è **used for
tracking**, perché non lascia nessuno storico di dove sei stato — una
coordinata arrotondata senza autore, in una tabella senza colonna «chi», non
ricostruisce un percorso.

Se il ponte non risponde, l'app torna a chiedere direttamente alla mappa: il
comportamento di prima resta come rete di sicurezza.

**Un'eccezione, da dicembre 2026: i suggerimenti mentre si scrive.** Un
indirizzo, il nome di una tappa o di un posto e una città del viaggio, dalla
quarta lettera, vanno dal telefono direttamente a Photon (Komoot), che quindi
vede l'indirizzo IP. Gli arrivano il testo scritto e la zona **del viaggio**
arrotondata a circa cinque chilometri, mai la posizione di chi usa l'app né
chi è. Passare dal ponte li renderebbe inutili: fa una domanda al secondo per
tutti, e chi scrive non aspetta.

Una cosa resta **sul telefono e basta**: la cache delle ricerche vicine. Per
non chiedere due volte alla stessa mappa cosa c'è intorno, l'app tiene per un
giorno le ultime sessanta risposte con il punto da cui sono state chieste.
Non esce dal dispositivo, si cancella da sola, e sparisce cancellando i dati
dell'app. Nella lingua degli store questo **non è raccolta**: sia Apple sia
Google contano come raccolti i dati che *escono* dal telefono. Va detto lo
stesso nella privacy policy — ed è detto — perché la promessa "non viene mai
conservata", scritta senza distinguere, sarebbe falsa.

**Le mappe** (novembre 2026: MapLibre e Esri). Per disegnare la mappa il
telefono chiede a **Esri** (ArcGIS Location Platform) i pezzi della zona che
si sta guardando: quando la mappa è centrata sulla posizione (il tasto 🧭),
quella zona dice più o meno dov'è la persona, insieme all'indirizzo IP. Niente
account, niente identificativi, niente tappe: è la stessa natura della
posizione arrotondata del ponte (*Approximate Location → App Functionality,
not linked, no tracking*), già dichiarata. I pezzi guardati restano **sul
telefono** (la service worker, al massimo 1.500 e solo per il tempo che le
intestazioni di Esri permettono): come la cache delle ricerche vicine, non è
raccolta. Finché c'è il ripiego (`MAPPA_RIPIEGO_OSM`, da togliere prima del
lancio) le stesse richieste possono andare a `tile.openstreetmap.org`, solo
quando Esri non risponde.

Lo stesso vale per il **backup** (Profilo → Backup → Esporta dati): il
telefono fa un file .zip con viaggi, liste dei bagagli e le foto salvate sul
telefono che ha messo l'utente, e lo consegna al foglio Condividi del sistema
o lo scarica. Va dove
lo manda l'utente; a noi non arriva niente, quindi **non è raccolta**. Anche
la «memoria persistente» chiesta al browser alla creazione del primo viaggio
(`navigator.storage.persist()`) resta nel telefono: ne teniamo solo l'esito,
in localStorage. La privacy policy dice tutte e due le cose, e che le foto
dei compagni nel file del backup non ci vanno, nemmeno quelle che il telefono
ha già scaricato: sono loro, e un file che gira non deve portarsele dietro.

Apple prevede inoltre un'eccezione per i dati che escono dal telefono ma non
vengono memorizzati oltre il tempo della richiesta. GeppGo ricadeva
interamente in quel caso fino ad «A raccolta».

**«A raccolta» è l'unica posizione che GeppGo conserva**, e va dichiarata come
tale: quando chi organizza il viaggio chiama gli altri, il punto in cui si
trova *in quell'istante* finisce in una riga del database, visibile solo ai
compagni di quel viaggio e **solo per due ore** — la scadenza è nella regola
di lettura del database, non nel codice dell'app. È la posizione di chi
chiama, mai di chi riceve; non si aggiorna mai (non esiste una policy di
update, quindi nessuna riga può diventare un puntino che si muove); la può
scrivere solo un admin; si può ritirare subito; e se ne va cancellando
l'account.

Non è tracking nel senso degli store — non segue nessuno, non profila, non
esce dal gruppo di viaggio — ma **è memorizzazione**, quindi l'eccezione
"solo per il tempo della richiesta" qui non vale.

**Da dichiarare** come *Precise Location → App Functionality, linked to the
user, not used for tracking*. Con «A raccolta» non è più un "in più
prudenziale": è dovuto. Dichiarare in meno è il motivo per cui le app vengono
rifiutate.

### Tracking: NO

GeppGo non traccia da un'app all'altra e non usa identificatori pubblicitari.
Quindi **non serve il prompt ATT** (App Tracking Transparency). Se un giorno
entrerà pubblicità vera negli spazi che oggi sono vuoti, **questa risposta
cambia** e va rifatta la scheda.

### Cosa NON dichiarare

Nessun dato finanziario (le spese del viaggio sono contenuto scritto
dall'utente, non transazioni), nessun dato sanitario, nessuna rubrica, nessun
dato di navigazione, nessuna diagnostica.

---

## Google Play — "Sicurezza dei dati"

Stessa sostanza, nomi diversi:

- **Informazioni personali → Indirizzo email**: raccolto, condiviso no,
  obbligatorio no (l'app funziona anche senza account), cifrato in transito
  sì, cancellabile dall'utente sì.
- **Foto e video → Foto**: raccolte, cancellabili.
- **File e documenti**: il testo dei file che si fanno leggere all'assistente
  (un itinerario, il PDF della lista per la valigia, la mail di un albergo),
  da cui il telefono toglie prima email, numeri di carta, IBAN e telefoni.
  Il file in sé non esce: il testo si tira fuori sul telefono. **Un PDF
  scansionato** (pagine fotografate, senza testo) invece parte come immagini
  delle prime tre pagine, rimpicciolite: da un'immagine il telefono non può
  togliere niente, quindi lì può esserci anche un nome o un numero.
- **Foto e video → Foto**, anche: la foto di un posto che si fa riconoscere
  all'assistente, e lo screenshot di un reel. Va una copia ridisegnata, senza
  i dati nascosti del file (niente punto GPS).
- **Posizione → Posizione precisa**: raccolta ma non conservata sui server
  (vedi sopra; quello che resta nel telefono non conta come raccolta).
- **Attività nell'app → Altre azioni**: il contenuto dei viaggi. Ne fa parte
  anche la riga «Ti piacerà perché…» della scheda di un posto (campo
  `perche` del viaggio): l'assistente la scrive una volta sola per posto,
  ricevendo il nome, il tipo e la città del posto e i gusti del viaggio
  (niente persone), e resta nel viaggio come il resto. Con i consigli del
  viaggio spenti non si chiede.
- **Attività nell'app → Altri contenuti generati dall'utente**: la valigia di
  ogni viaggio, il proprio tetto di spesa e alcune impostazioni (navigatore,
  qualità delle foto, avvisi di prossimità, tema, il proprio nome), salvate
  nel cloud perché seguano l'utente su un altro telefono. Le legge solo lui:
  la regola del database (tabella `dati_personali`) non le apre nemmeno ai
  compagni di viaggio.
  Cancellabili: se ne vanno col viaggio o con l'account.
- **Attività nell'app → Altri contenuti generati dall'utente**, anche: il
  link del calendario che si aggiorna (tabella `calendari`: il codice, di chi
  è, per quale viaggio, la lingua, quando). Lo vede solo chi l'ha fatto; si
  spegne dall'app, smette di funzionare uscendo dal viaggio e se ne va col
  viaggio o con l'account. Chi ha il link vede l'itinerario: è una
  condivisione che fa l'utente, come mandare un file, non una condivisione
  dell'app con terzi.
- **Attività nell'app → Altri contenuti generati dall'utente**, anche: il
  fotolibro (tabella `libri`: le pagine, le frasi, i titoli e quali foto ci
  sono; le foto stanno dove stavano). Lo vede solo chi l'ha fatto finché non
  lo condivide coi compagni di quel viaggio; se ne va col viaggio o con
  l'account. Le foto originali prese dal rullino per il libro (o scattate
  con la fotocamera dal libro) restano sul telefono, e vanno nel cloud (alla qualità «Alta», fra le **Foto** già
  dichiarate) solo se il libro si condivide.

Alla domanda *"i dati sono condivisi con terze parti?"*: sì, con i fornitori
elencati nella privacy policy (Supabase, Cloudflare Workers AI attraverso il
ponte dell'assistente, Tavily per le ricerche sul web, i servizi di mappe e
meteo). Sono responsabili del trattamento che lavorano per conto di GeppGo,
non compratori di dati. Per Workers AI le condizioni di Cloudflare lo dicono
chiaro: niente addestramento e niente miglioramento dei servizi con quello
che gli mandiamo.

⚠️ **Tavily è il caso da guardare.** Le sue condizioni gli permettono di
conservare le ricerche e i risultati e di usarli per migliorare i suoi
modelli: non lavora solo per conto nostro, e per le schede degli store può
contare come condivisione vera. Quello che riceve però è poco e senza
persone: una riga fatta di nomi di posti, la destinazione, una data e
l'argomento, composta dal ponte con i soli posti del viaggio che stanno sulla
mappa (la prova `prova-ai` controlla che non ci finiscano nomi dei compagni,
email o telefoni). Né un identificativo, né l'IP del telefono: la chiamata la
fa il ponte. Nella scheda va dichiarato così, come «Other User Content»
condiviso e non collegato all'utente; la privacy policy lo dice già.

Alla domanda *"l'utente può chiedere la cancellazione?"*: sì, dall'app.

**Gli alloggi** (dicembre 2026). Un alloggio può essere la casa di amici o
parenti, con l'indirizzo: è un dato di altre persone, come i nomi dei
compagni, e la privacy policy lo dice. Sta nel viaggio («Other User
Content», sopra), lo vedono i compagni del viaggio e va nel calendario e nel
PDF come gli alberghi di prima (le note dell'alloggio nel PDF solo se si
scelgono le note, nel calendario mai). Per la via di un punto scelto sulla
mappa la posizione esce arrotondata come sempre: si chiedono a Overpass (dal
ponte) gli indirizzi del quadretto di circa 200 metri, e il più vicino lo
sceglie il telefono. Nessun servizio nuovo.

**La metro nel Programma** (dicembre 2026). Sotto le tappe della giornata
l'elenco del Programma dice la stazione della metro più vicina, se è a meno
di 600 metri. La chiede a Overpass, dal ponte come «cosa c'è vicino»: una
domanda per giornata, con le posizioni delle tappe arrotondate alla solita
griglia di circa 200 metri, e la risposta resta sul telefono un mese. Niente
nomi di tappe, niente persone. Nessun servizio nuovo.

---

## Due cose che restano da fare, e non sono codice

### 1. ~~Dire dove stanno i server~~ ✅ fatto il 13 settembre

Il progetto sta in **`eu-north-1` — North EU (Stockholm)**: i server sono in
Svezia, dentro lo Spazio economico europeo. La privacy policy adesso lo dice
per nome, e il paragrafo sulle clausole contrattuali standard è stato tolto:
non serve, perché per conservare i dati non si esce dall'Europa.

Nelle schede degli store, alla domanda «i dati vengono trasferiti fuori
dall'UE/SEE?», per la **conservazione** la risposta è no.

⚠️ Una cosa da chiedere all'avvocato, insieme al resto: **Supabase Inc. è una
società statunitense**, anche se i server di questo progetto sono in Svezia.
Un fornitore extra-UE che amministra un database europeo può comunque
comportare un accesso dagli Stati Uniti per l'assistenza tecnica. Non è un
problema del codice e non cambia dove stanno i dati, ma è la differenza fra
scrivere «i dati restano in Europa» e «i dati sono conservati in Europa» — e
la formula giusta la deve dare un legale, non io.

### 2. Far leggere il testo a un avvocato

La privacy policy che c'è è **accurata** — descrive quello che l'app fa
davvero, verificato sul codice — ma non è stata scritta da un legale. Prima di
pubblicare sugli store vale la spesa di una revisione, insieme alle condizioni
d'uso e alla procedura da seguire quando arriva una segnalazione (vedi
`DA-FARE.md`).

Da chiedere in particolare:
- l'età minima (qui è indicata in 14 anni, in linea con l'art. 8 GDPR come
  recepito in Italia, ma va confermato);
- se serve un registro dei trattamenti (art. 30) alla scala attuale;
- come è messa la responsabilità sui dati dei compagni di viaggio, che sono
  persone che non hanno accettato niente.

#### Il punto nuovo, e quello su cui serve davvero un parere: «A raccolta»

**Da settembre 2026 c'è un caso, e uno solo, in cui GeppGo conserva una
posizione.** Fino a ieri si poteva dire senza distinguo che la posizione
*viene usata ma non conservata*; adesso non è più vero, ed è la cosa da far
guardare per prima.

Come funziona, in breve — chi organizza un viaggio di gruppo preme un tasto
(«A raccolta») e ai compagni arriva un avviso con il punto in cui si trova,
per ritrovarsi quando ci si è persi in una città.

Quello che finisce nel database, e nient'altro:

| Campo | Cosa contiene |
|---|---|
| `trip_id` | quale viaggio |
| `chiamata_da` | l'id dell'utente che ha chiamato |
| `nome` | il suo nome dentro il viaggio (spesso di fantasia) |
| `lat`, `lng` | il punto in cui si trovava **in quell'istante** |
| `nota` | due parole facoltative («Si parte») |
| `creata_il`, `scade_il` | quando, e fino a quando vale |

Le garanzie, e sono **strutturali** — regole del database, non promesse
dell'app, il che significa che valgono anche se l'app ha un difetto:

1. **È la posizione di chi chiama, mai di chi riceve.** Nessuno viene
   localizzato: una persona dichiara dove si trova, gli altri decidono se
   andarci.
2. **Non si aggiorna mai.** Sulla tabella non esiste alcun permesso di
   `UPDATE`: nessuna riga può diventare un puntino che segue qualcuno. Se il
   punto cambia se ne scrive una nuova.
3. **La può scrivere solo un admin del viaggio, e solo a nome proprio.**
4. **Scade dopo due ore**, e la scadenza è un vincolo `CHECK` sulla tabella
   (`scade_il <= creata_il + 2 ore`) più la regola di lettura: passate quelle,
   il database non la mostra più a nessuno, **nemmeno a chi l'ha scritta**.
5. **Si può ritirare subito**, e sparisce cancellando l'account.
6. La vedono **solo le persone di quel viaggio**.

Le domande da porre al legale, in ordine di importanza:

- **La base giuridica.** È consenso (l'utente preme il tasto sapendo cosa fa,
  e il telefono chiede comunque il permesso di geolocalizzazione) o legittimo
  interesse? E il consenso di chi *riceve* serve, visto che riceve un dato
  altrui e non uno proprio?
- **La conservazione di due ore basta a dirsi proporzionata**, o va motivata
  per iscritto nella policy?
- **È un dato particolare?** Una posizione in un certo momento può rivelare,
  per inferenza, un luogo di culto o una struttura sanitaria. Serve qualcosa
  in più dell'art. 6, o la natura occasionale e la scadenza breve bastano?
- **Serve una valutazione d'impatto (DPIA, art. 35)?** L'orientamento è di no
  — non c'è monitoraggio sistematico, è un gesto puntuale e volontario, e
  scade — ma è esattamente il tipo di conclusione che va confermata da chi ne
  risponde.
- **Minori.** Un viaggio di gruppo può includere quattordicenni: cambia
  qualcosa il fatto che a condividere la posizione sia l'organizzatore adulto
  e non loro?

Il testo già scritto sta in `privacy.html`, sezione **«A raccolta»**: sono
sette righe più un elenco puntato, ed è quello il pezzo da far correggere.
Il codice che lo implementa sta in `supabase-schema.sql` (sezione
`A RACCOLTA`) e in `Index 2.1.html` (blocco `===== A RACCOLTA =====`); le
garanzie qui sopra sono verificate da 17 prove sui permessi del database e 43
sul comportamento dell'app.

### 3. Rifare la scheda quando cambia qualcosa

Ogni volta che l'app inizia a raccogliere un dato nuovo o a parlare con un
servizio nuovo, la scheda va aggiornata **prima** della pubblicazione. Il
punto in cui succederà quasi certamente: il giorno che entra la pubblicità
vera.

---

## L'inventario da cui viene tutto questo

Ricavato cercando nel codice ogni indirizzo esterno, il 1 settembre 2026.

| A chi parla | Cosa gli manda |
|---|---|
| `cyolhqndurgwbivxcssf.supabase.co` | Email, viaggi, foto, segnalazioni; la valigia, il tetto di spesa personale e le impostazioni personali (tabella `dati_personali`, che legge solo chi le ha scritte); il link corto di Google Maps da aprire (funzione `link-mappe`, che non lo conserva); i link del calendario (tabella `calendari`). Dalla funzione `calendario` il calendario del telefono scarica l'itinerario di un viaggio, senza chiave, col codice del link |
| Google (`maps.app.goo.gl`, `www.google.com`, `maps.google.com`), **dalla funzione `link-mappe`, mai dal telefono** | Il link corto di Google Maps che l'utente ha incollato o condiviso, per sapere dove porta. Niente IP del telefono, niente account |
| `geppgo-ai.merati-giacomo94.workers.dev` (il ponte su Cloudflare, `worker/ponte-ai.js`, e da lì il modello Gemma su Cloudflare Workers AI) | Quello che si chiede all'assistente, con il pezzo di viaggio che serve a rispondere (tappe con la posizione arrotondata a ~110 m; niente nomi dei compagni né spese); le foto da riconoscere, ridisegnate senza GPS; il testo dei file da leggere, tolti email, carte, IBAN e telefoni; le prime tre pagine di un PDF scansionato, come immagini. Il ponte vede l'indirizzo IP e non conserva niente. Tutte le chiamate passano da `chiediAI` in `Index 2.1.html` |
| `api.tavily.com` (dal ponte, mai dal telefono) | Una riga di ricerca fatta di nomi di posti del viaggio, la destinazione, una data e l'argomento: niente persone, email o telefoni. Le condizioni di Tavily gli permettono di conservarla e di usarla per migliorare i suoi modelli |
| `nominatim.openstreetmap.org` | Indirizzi cercati, coordinate; per il fotolibro dal rullino, le coordinate delle foto che le hanno (lette sul telefono dai dati dello scatto), per il nome dei posti. Non si conservano |
| `overpass-api.de`, `overpass.kumi.systems`, `overpass.private.coffee` | Coordinate (su una griglia di ~200 m) |
| `maps.mail.ru/osm/tools/overpass` (Russia) | Coordinate (su una griglia di ~200 m). **Non è di OpenStreetMap**: è una copia della mappa tenuta su da mail.ru, aggiunta perché è l'unica che risponda con dati aggiornati al giorno. Quando il ponte risponde, la richiesta parte dal nostro server; quando il ponte è giù parte dal telefono, e allora vede anche l'IP |
| `photon.komoot.io` | **Dal telefono, quindi con l'IP**: il testo che si sta scrivendo (l'indirizzo di un alloggio o di una tappa, il nome di una tappa, un posto in Scopri, una città del viaggio), dalla quarta lettera, e la zona del viaggio arrotondata a ~5 km, mai la posizione di chi usa l'app. Per «qui intorno» solo il tipo di posto e un punto sulla griglia di ~200 m, e solo quando la mappa non risponde |
| `routing.openstreetmap.de` (FOSSGIS) | Coordinate di due tappe del viaggio alla volta, non la posizione di chi usa l'app: serve il tempo a piedi, in bici e in auto fra le tappe. La risposta resta nel telefono |
| `api.open-meteo.com` | Coordinate (anche quelle della destinazione, una volta, per il fuso orario del calendario) |
| `it.wikipedia.org`, `commons.wikimedia.org`, `www.wikidata.org` | Nomi di luoghi; per i crediti del fotolibro, il nome del file di una foto di Wikimedia (chi l'ha fatta e la licenza) |
| `api.mymemory.translated.net` | Il testo da tradurre |
| `open.er-api.com` | Niente di personale (solo le valute) |
| `basemapstyles-api.arcgis.com`, `ibasemaps-api.arcgis.com`, `basemaps-api.arcgis.com`, `cdn.arcgis.com` (Esri, ArcGIS Location Platform: le mappe) | Indirizzo IP e la zona della mappa guardata (i pezzi che il telefono chiede, che possono essere quelli intorno alla posizione), con la chiave pubblica dell'app (`ESRI_CHIAVE`). Niente account né tappe. I pezzi restano nel telefono per il tempo delle intestazioni di Esri, al massimo 1.500 (`sw.js`) |
| `tile.openstreetmap.org` (ripiego provvisorio, `MAPPA_RIPIEGO_OSM`: da togliere prima del lancio) | Indirizzo IP e la zona della mappa guardata, solo quando Esri non risponde |
| `cdn.jsdelivr.net`, `unpkg.com`, `cdn.sheetjs.com` | Indirizzo IP (scarico librerie; SheetJS legge i file di Excel da importare, fflate fa e legge il file del backup, jsPDF fa il PDF dell'itinerario, MapLibre disegna le mappe, exifr legge data e luogo delle foto del fotolibro; e i contorni dei paesi di Natural Earth per le mappe del fotolibro) |
| `fonts.googleapis.com`, `fonts.gstatic.com` | Indirizzo IP (caratteri; dopo la prima volta restano sul telefono) |

Google Maps, Google Calendar e i siti esterni si aprono **solo** quando è
l'utente a toccare un tasto: non sono richieste che l'app fa da sola.

**I link corti di Google Maps** (ottobre 2026, miglioria 12). Un link
`maps.app.goo.gl/…` incollato o condiviso va alla funzione `link-mappe` su
Supabase, che lo apre presso Google (`maps.app.goo.gl`, `www.google.com`,
`maps.google.com`; dalla pagina dei consensi, `consent.google.com`, legge
solo il parametro `continue` senza aprirla) e restituisce l'indirizzo
finale. Al telefono arriva l'indirizzo, a Google il nostro server. Non si
scrive niente: né il link, né l'indirizzo, né chi l'ha chiesto; l'IP serve
solo al limite di richieste e resta nella memoria della funzione per dieci
minuti. Per le schede degli store è un dato **trattato al momento e non
conservato** (Apple: non «raccolto»; Google Play: «elaborato in modo
temporaneo»): non cambia nessuna risposta qui sopra. I link lunghi si
leggono sul telefono e non escono.

**Il calendario che si aggiorna e il PDF dell'itinerario** (ottobre 2026,
miglioria 13b). Il link del calendario è una riga della tabella `calendari`
(un codice di 64 caratteri a caso, di chi è, il viaggio, la lingua, quando):
dichiarato sopra fra gli «Other User Content». La funzione `calendario` su
Supabase risponde senza chiave a chi ha il link, perché il calendario di
iPhone non ne manda: dà l'itinerario (tappe, orari, posti, alloggi, i
viaggi dei biglietti), mai note, spese, codici dei biglietti o nomi dei
compagni, e non scrive niente di chi chiede. A scaricarlo è il calendario
dell'utente (o i server del suo account, iCloud o Google, se il calendario è
sincronizzato): una condivisione che sceglie l'utente, e la privacy policy lo
dice. Per sapere il fuso della destinazione l'app chiede una volta a
Open-Meteo, con le coordinate della destinazione (già fra i fornitori). Il
PDF dell'itinerario si fa sul telefono (jsPDF, da jsDelivr la prima volta) e
va solo dove lo manda l'utente col foglio Condividi: niente di raccolto.
Nessuna risposta delle schede cambia.

**Il fotolibro** (novembre 2026). Il libro di un viaggio è una riga della
tabella `libri` per persona e per viaggio (le pagine, le frasi, i titoli,
quali foto: non le foto), dichiarata sopra fra gli «Other User Content». Lo
legge solo chi l'ha fatto; i compagni dello stesso viaggio solo se l'autore
lo condivide; l'admin del viaggio può toglierlo dai condivisi. Il PDF da
stampare si fa sul telefono (uno scrittore di PDF dentro l'app, coi caratteri
nel sito: niente librerie) e va solo dove lo manda l'utente: niente di
raccolto. Per il libro dalle foto del rullino il telefono legge data e
posizione dello scatto (exifr, da jsDelivr la prima volta); la posizione va a
Nominatim per il nome del posto, al momento, e non si conserva: per le schede
è la stessa «Posizione precisa raccolta ma non conservata» di sopra. Le foto
originali restano sul telefono; vanno nel cloud solo se il libro si
condivide, alla qualità «Alta», e sono le foto già dichiarate. Nessuna
risposta delle schede cambia.

> **Una nota su Google Fonts.** I caratteri arrivano dai server di Google, che
> quindi vedono l'indirizzo IP di chiunque apra l'app. È dichiarato nella
> privacy policy. Se un giorno si vuole togliere anche quello, basta
> impacchettare i due caratteri insieme all'app: è mezz'ora di lavoro e
> toglie un fornitore dalla lista.
