# Le prove di GeppGo

```sh
npm install       # la prima volta
npm test          # tutte
npm run test:app  # solo quelle sull'app
npm run test:db   # solo quelle sul database
```

`npm test` le lancia tutte e in fondo dice come è andata. Girano anche da sole
a ogni modifica: `.github/workflows/prove.yml`.

### Su GitHub, in parti (dicembre 2026)

Su una macchina sola la batteria era arrivata a 102 minuti su un limite di
120. Adesso le prove dell'app girano in **quattro parti insieme**, ognuna su
una macchina sua, sul file di lavoro e sulla copia che va online; quelle
sul database a parte:

```sh
node test/tutte.js --solo-app --parte 2/4 --esito esiti/lavoro-2.json   # una parte
node test/tutte.js --solo-db --senza-sintassi --esito esiti/database.json
node test/tutte.js --riassunto esiti --attese app,db                    # il conto
```

- **Le parti si fanno con le durate misurate su GitHub** (`durate.json`, in
  secondi): la prova più lunga va alla parte con meno lavoro, poi la
  seguente, e così via, perché le parti finiscano insieme. Una prova nuova,
  che lì non c'è, conta un minuto e mezzo; il riassunto la segnala con la
  sua durata vera. Quando le parti si sbilanciano (una dura molto più delle
  altre) si rifà `durate.json` con le durate che il riassunto stampa.
- La sintassi dell'app e i percorsi a mano li guarda la prima parte.
- **I lavori «prove» e «copia»** (gli stessi nomi di prima) aspettano tutte
  le loro parti e leggono gli esiti che hanno lasciato: sono verdi solo se
  ogni prova è girata una volta sola, se non ne manca nessuna (una parte
  piantata o fermata dal tempo massimo non lascia l'esito, e le sue prove
  mancano) e se tutte sono andate bene. Dicono quanto è durata ogni parte e
  quanti controlli ha fatto la batteria. Un controllo obbligatorio prima di
  unire una PR va messo su quei due nomi.
- Dipendenze delle prove, browser e le loro librerie di sistema (i
  pacchetti di apt) stanno nella cache di GitHub: le scarica una volta il
  lavoro «prepara», prima delle parti (`installa-i-browser.sh`), e le parti
  le installano senza scaricare niente. Le librerie dal mirror di Ubuntu
  sono la parte lenta: alla prima corsa in parti una macchina ci ha messo 26
  minuti, e la sua parte è stata fermata dal tempo massimo.

Prima bisognava ricordarsi quali esistevano e lanciarle una per una. Funziona
finché qualcuno se le ricorda — cioè finché non se le dimentica, che è
esattamente il momento in cui servivano.

## Cosa serve per lanciarle

- **`npm install` deve raggiungere `cdn.sheetjs.com`**: SheetJS (i file di
  Excel) si installa da lì, perché su npm è ferma a una versione con falle
  note. Senza, `prova-importa` e `prova-avvio` non trovano il pacchetto.
- **Node** e **Chromium**. Il browser si prende da `CHROMIUM_PATH` se c'è,
  altrimenti da dove l'ha messo Playwright.
- **Postgres**, solo per le prove sul database: si dice dove sta con le
  variabili di sempre (`PGHOST`, `PGPORT`, `PGUSER`). Se non risponde, quelle
  prove vengono **saltate e dichiarate tali** invece di far finta che sia
  andato tutto bene.

  Averlo è più facile di quanto sembri, e per mesi non lo si è saputo: su una
  Ubuntu con `postgresql` installato bastano `pg_ctlcluster 16 main start`, un
  ruolo superuser con lo stesso nome dell'utente e un database suo, e poi
  `PGHOST=/var/run/postgresql npm run test:db`. Scrivere una prova sui
  permessi senza poterla lanciare vuol dire scoprire in CI, dopo il push, che
  aveva un errore di sintassi.

Le prove sul database ripartono sempre da un database vuoto: una prova che
eredita lo stato di quella prima non dice niente di affidabile.

**I caratteri veri, come su GitHub.** Lì i caratteri di Google arrivano
davvero (il recinto di `browser.js` li lascia passare); su una macchina che
non li raggiunge si misura col carattere di ripiego, che ha altre larghezze,
e una scritta che qui ci sta lì esce. Per vedere quello che vede GitHub si
scaricano una volta in una cartella, e le prove li prendono da lì:

```sh
D=/una/cartella && mkdir -p "$D" && cd "$D"
curl -sA 'Mozilla/5.0 Chrome/141.0' 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap' -o google.css
for u in $(grep -o 'https://fonts.gstatic.com/[^)]*' google.css | sort -u); do curl -s "$u" -o "$(echo "$u" | sed 's#https://fonts.gstatic.com/##; s#/#_#g')"; done
CARATTERI_GOOGLE="$D" node test/prova-accessibilita.js 9
```

Senza `CARATTERI_GOOGLE` non cambia niente.

## Due trappole, imparate a caro prezzo

**Nessun percorso si scrive a mano.** Sei prove avevano dentro
`file:///home/user/GeppGo/Index%202.1.html`: passavano su quella macchina e
fallivano dovunque altro. Si usa `APP` di `browser.js`, e il lanciatore boccia
chi se lo riscrive.

E ne erano rimasti altri due, in un posto che nessuno guardava: due prove
scrivevano le immagini dentro la cartella di lavoro di **una sessione**
(`/tmp/claude-0/...`). La guardia cercava solo `/home` e `/Users` — adesso
guarda anche `/tmp` e `/var`. Per le immagini c'è **`cartellaFoto()`** in
`browser.js`, che dà una cartella temporanea vera.

Quelle immagini, va detto, **non sono controlli**: nessuna prova ci fa sopra
un'asserzione, servono a chi vuole vedere com'era la schermata. Per questo
stanno in un `try/catch` — fotografare un *elemento* fa aspettare a Playwright
che stia fermo, e su una macchina lenta «element is not stable» ha fatto
diventare rossa `pos` con tutti e 21 i controlli passati. Un'immagine di
contorno non può bocciare una prova.

**Nello stato di prova ci va `skipAuth: true`,** se la prova non riguarda
l'account. Senza, l'app apre a tutto schermo il pannello "accedi o crea
account", che si mangia i tocchi: un `page.click` va in scadenza dopo trenta
secondi con un messaggio che non nomina il pannello. Il bello è che *dipende
dalla rete* — dove la CDN di Supabase non si raggiunge il pannello non si apre
e la prova passa, dove si raggiunge no. Una prova che dipende da cosa riesce a
scaricare non è una prova.

**Il foglio «I tuoi viaggi sono solo su questo telefono» nelle prove è già
visto.** Dal 12 ottobre 2026 compare alla prima apertura a chi ha già dei
viaggi senza account — cioè in quasi tutte le prove, che partono proprio
così — e copriva lo schermo: metà della batteria è diventata rossa in un
colpo, con tocchi andati in scadenza. `newPage` di `browser.js` lo segna come
già visto (anche dopo gli `addInitScript` della prova, che di solito
riscrivono localStorage); chi lo vuole vedere apre la pagina con
`newPage({ avvisi: true })`, come fanno `prova-dati` e
`prova-cloud-personale`.

**Il browser delle prove disegna con WebGL** (novembre 2026, le mappe sono
MapLibre): il Chromium di Playwright lo fa col processore (SwiftShader), e
`apriBrowser` aggiunge solo `--enable-unsafe-swiftshader`, che glielo lascia
usare anche dove andrebbe chiesto. **Non si aggiungono
`--use-angle=swiftshader` e `--ignore-gpu-blocklist`**: ci sono state per
un giorno, e facevano passare da SwiftShader tutto il disegno della pagina.
Una mappa nasceva in 1,4 secondi invece di 0,15, e su GitHub la batteria è
passata da 66 minuti a quasi due ore, con due prove fermate al limite. Anche
così una mappa che si disegna può rallentare un foglio che sale: si aspetta
lo stato (il foglio fermo) e non un numero fisso di millisecondi, e i tempi
si misurano con una prova sola alla volta. Chi vuole i pixel di sempre (le
icone, `fai-le-icone.js`) apre il browser con `apriBrowser({ webgl: false })`.


Il cloud di GeppGo si regge su una riga sola. L'app chiede i viaggi così:

```js
sb.from('trips').select('*')
```

Senza nessun filtro: non dice "dammi i miei", dice "dammi tutto" e si fida che
sia il database a consegnare solo quelli a cui hai diritto. Da quando il
progetto Supabase è uno solo per tutti, le regole in `supabase-schema.sql` sono
l'unica parete tra i dati di una persona e quelli di tutte le altre.

Una parete così non si guarda: si prova. Queste due prove ricostruiscono un
Supabase finto dentro un Postgres qualsiasi e mettono tre persone a spingere
contro il muro — Anna che crea il viaggio, Bruno invitato, Carla estranea.

## Come si lanciano

Serve un Postgres (basta quello di sistema, versione 14 o più recente).

```sh
psql -f test/supabase-ambiente-finto.sql    # i due ruoli, auth.users, auth.uid()
psql -f supabase-schema.sql                 # lo schema vero, quello che va su Supabase
psql -f test/supabase-prova-permessi.sql    # le prove
```

L'ultima stampa l'elenco dei controlli e in fondo `45/45 passati`. Se compare
`CI SONO PROVE FALLITE`, c'è un buco: non si tocca il database vero finché non
torna verde.

## Perché esistono

Non sono decorative. Alla prima esecuzione ne fallirono sei, e sotto c'era un
buco vero: un compagno di viaggio poteva mandare un normale aggiornamento
scrivendosi `owner = sé stesso`, diventare proprietario del viaggio degli altri
e da lì cancellarlo a tutti.

Il motivo è sottile. In un UPDATE, `using` guarda la riga vecchia e `with check`
quella nuova — la vecchia, nel `with check`, non è proprio disponibile. Quindi
`with check (owner = auth.uid())` non impedisce affatto di *diventare* il
proprietario: appena te lo scrivi, la condizione è vera. A tenere fermo il
proprietario ci pensa il trigger `trips_campi_bloccati`, che è l'unico posto in
cui il prima e il dopo si vedono insieme.

Rileggendo le policy quel buco non si notava: il commento che le accompagnava
diceva, con sicurezza, l'esatto contrario di quello che facevano.

Lo stesso inganno si ripresenta ovunque un permesso debba proteggere un
*campo* invece di una riga — il ruolo di un membro, la richiesta di
eliminazione — ed è per questo che quei campi hanno tutti un trigger che li
custodisce, e una prova che ci spinge contro.

## Prova sul lato app

```sh
node test/prova-ruoli.js
```

Ventisette controlli su come l'app legge i ruoli: chi conta per il limite del
piano gratuito, chi vede il tasto per eliminare e chi quello per uscire, cosa
compare quando un admin chiede di eliminare un viaggio. Serve `playwright-core`
e il Chromium di sistema.

## Provare l'aggiornamento, non solo lo schema finito

`supabase-com-era.sql` ricostruisce il progetto vero com'era prima di questo
schema: stesse tabelle, stesse colonne, e soprattutto gli stessi permessi
stratificati che ci si era accumulato sopra — quindici, di due generazioni
diverse (`owner delete trips` accanto a `trips_delete_owner`, e così via).

```sh
psql -f test/supabase-ambiente-finto.sql
psql -f test/supabase-com-era.sql        # il progetto com'era
psql -f supabase-schema.sql              # ci si passa sopra
psql -f test/supabase-prova-permessi.sql # 48/48
```

Serve perché uno schema può essere giusto e **posarsi male**. In Postgres i
permessi si sommano: ne basta uno vecchio e dimenticato per riaprire quello
che lo schema chiude. Nel progetto vero restavano due `DELETE` sui viaggi, e
il risultato era che l'eliminazione rispondeva correttamente «in attesa del
secondo admin» — e poi un `DELETE` diretto portava via il viaggio lo stesso.

Gli ultimi tre controlli della prova esistono per questo: verificano che dopo
lo schema i permessi siano **esattamente** sette, con i nomi giusti e nessun
`DELETE` sui viaggi.

## Le foto

```sh
psql -f test/supabase-prova-foto.sql   # 33 controlli sui permessi delle foto
node test/prova-foto.js                # 77 controlli sul comportamento dell'app
```

Le foto sono la cosa più delicata che GeppGo custodisca, e la parte che le
riguarda è fatta più di limiti che di funzioni. Quello che le prove
verificano, in sostanza:

- una foto la vedono **solo** le persone di quel viaggio — un estraneo non la
  raggiunge nemmeno conoscendone l'indirizzo esatto, né la riga nel registro
  né il file;
- non si carica a nome di un altro, né dentro il viaggio di altri;
- il magazzino accetta **solo JPEG fino a 4 MB**: qualunque altra cosa viene
  respinta prima ancora che i permessi entrino in gioco;
- gli indirizzi con cui si scaricano sono firmati e **scadono in un'ora**:
  non sono link che si possano girare;
- chi è nel viaggio può **segnalare**, e la segnalazione non si cancella
  dall'app né si scrive a nome di un altro; chi viene segnalato non lo scopre;
- una foto **bloccata** sparisce dalla vista di tutti ma resta nel registro, e
  la segnalazione ricorda di quale file parlava anche dopo che la foto non c'è
  più;
- l'**admin del viaggio** può togliere la foto di chiunque, e togliere una
  persona dal viaggio.

E quanto si scarica, che qui è una misura e non un'impressione. Il finto
magazzino tiene i byte veri dei file caricati e li ridà uguali, così la prova
può dire il numero: sincronizzando un viaggio scendono **34 KB a foto invece
di 1316** — la copia piccola, non l'intera. La foto vera arriva solo quando
qualcuno la apre davvero, una volta sola, e da lì resta sul telefono; chi la
salva nel rullino se la prende comunque intera. Le prove verificano anche i
due modi in cui questo poteva rompere le cose vecchie: una foto caricata prima
che le miniature esistessero si scarica lo stesso, e un database su cui lo
schema non è stato rilanciato accetta la foto comunque, senza la miniatura.

Il cloud di `prova-foto` è finto (`sb` e `session` scritti a mano). La
libreria vera si ferma, e il finto si mette quando l'avvio ha smesso di
aspettarla (`cloudGiu`): prima, se il «non arriva» capitava col finto già al
suo posto, l'avvio faceva partire la sincronizzazione col finto e la prova
cadeva a caso, qui e sul server delle prove (vedi `DA-FARE.md`, «`prova-ruoli`
rossa a caso»).

## Come si muove l'app

```sh
node test/prova-movimento.js   # 19 controlli su animazioni, movimento ridotto e apertura della giornata
```

Questa prova nasce da una scoperta scomoda: **la salita dei fogli era scritta
nel foglio di stile dal primo giorno, sembrava giusta a leggerla, e non era
mai partita.** Una transizione non parte da `display:none` — il browser non ha
un "prima" da cui muoversi e mette tutto subito al suo posto. In tutta l'app i
fogli comparivano già arrivati, e chiudendoli sparivano.

Leggendo il codice non si vedeva. Per questo la prova non controlla che
*esista* un'animazione: **guarda dove sta il foglio fotogramma per
fotogramma** e pretende che si muova. Sul codice di prima otto controlli su
sedici diventano rossi, e il primo dice tutto: `0 px di 111`.

Controlla anche che, mentre scende, il foglio **non si mangi i tocchi** — resta
grande quanto lo schermo per un terzo di secondo — e che con «riduci il
movimento» acceso le animazioni diventino **istantanee e non sparite**:
togliendole del tutto, le cose resterebbero dove si trovavano a metà strada.

In fondo guarda **dove si apre la giornata**: la prima tappa intera sopra la
barra in basso, con un po' di griglia sopra, e la pagina in cima con la
testata del giorno a vista (fino al 13 dicembre 2026 la pagina poteva
scendere «quanto basta», se la barra tagliava la tappa: adesso resta in cima,
vedi «Il Programma si apre nel punto giusto»). Fino alla Layout 1 la griglia partiva dalle 06:00 e la pagina
scorreva fin sopra la prima tappa, facendo sparire la testata; dalla Layout
1b è la griglia a partire dall'ora piena prima della prima tappa. La mappa
del giorno c'è, come sul telefono (MapLibre lo serve il recinto dal
pacchetto): senza, la prova guardava un'altra schermata. Sul codice della Layout 1
cade il terzo controllo, per il motivo giusto: pagina scorsa di 475 px,
testata mancante. Sul primo codice della 1b cade anche lui: la giornata
scendeva di 8 px perché misurava la pagina mentre entrava salendo.

## Quanto è grande quello che si tocca

```sh
node test/prova-tocchi.js   # 5 controlli su tutti i tasti dell'app
```

Apple indica **44×44** come minimo, e non è un capriccio da linee guida:
GeppGo si usa camminando per una città che non si conosce, con una mano sola,
di fretta. Un tasto da 27 px lo si sbaglia — e sbagliarlo vuol dire aprire la
cosa accanto.

Misurato prima di questa prova: la barra in basso era alta **41 px**, le
scorciatoie della home **27**, il «+» della giornata **26**, la X della
pubblicità **14**. Niente di tutto questo si vedeva leggendo il codice.

La correzione allarga l'area invisibile che risponde al dito (`::after`) senza
toccare l'aspetto, e per questo la prova controlla **due cose insieme**:

1. che ogni tasto arrivi a 44×44;
2. che le aree allargate **non si rubino i tocchi a vicenda**. Un'area
   invisibile che copre il tasto accanto è peggio di un tasto piccolo: il dito
   va nel posto giusto e succede la cosa sbagliata. Si controlla toccando i
   quattro angoli di ogni area e guardando chi risponde.

C'è anche un controllo che sembra strano e non lo è: **che i tasti restino
piccoli a vedersi.** Se un giorno qualcuno «sistemasse» la faccenda mettendo
del padding vero, l'app cambierebbe faccia — ed è esattamente quello che non
si vuole.

**Tre CI rosse per imparare una cosa sola**, e sono il motivo per cui la
verifica delle sovrapposizioni è geometrica e non fatta chiedendo al browser
«chi risponde in questo punto?».

Quella domanda dà risposte diverse in posti diversi: la barra in basso è una
pillola con gli angoli tondi, e il browser rispetta il raggio nel decidere chi
risponde — l'angolo dell'area allargata di una voce ci cade *fuori*, e fuori
c'è la pagina. La risposta cambia anche con la larghezza dello schermo, con i
font (qui quelli di Google non si scaricano, in CI sì) e con quanto la barra è
scorsa. Verde qui per dieci giri, rossa in CI tre volte.

Adesso la prova confronta i rettangoli delle aree fra loro e dice anche di
quanti pixel si sovrappongono (`per 18×45 px`). È la domanda giusta — *due
tasti vicini si prendono lo stesso pezzo di schermo?* — e i rettangoli danno
la stessa risposta ovunque.

Resta il giro su **tre condizioni**: 390 px, 320 px (un iPhone SE, cioè un
telefono vero) e 390 con le voci della barra allargate apposta, che simula i
font che qui non arrivano.

**L'area parte dall'interno del bordo.** Fino al 15 ottobre la prova sommava
l'`inset` del `::after` al riquadro esterno del tasto; ma l'area invisibile si
misura da dentro il bordo, e su un tasto col bordo da 1 px `inset:-3px`
aggiunge 2 px fuori, non 3. I tasti col bordo (GPS, tema, Profilo, «+», le
icone delle intestazioni, la matita) erano da 42 px e la prova li vedeva da
44. Adesso il bordo si conta, e sul codice di prima la prova lo dice
(`gps-pill 42×42`). L'ha scoperto `prova-a-portata`, che tocca davvero.

## A raccolta

```sh
psql -f test/supabase-prova-raccolta.sql   # 17 controlli sui permessi
node test/prova-raccolta.js                # 39 controlli sul comportamento
```

È il tasto con cui chi organizza chiama gli altri, e **l'unico posto dell'app
in cui una posizione esce dal telefono e arriva ad altre persone**. Quattro
cose lo rendono accettabile, e sono tutte scritte nella privacy policy: queste
prove esistono per non farle diventare false.

- è la posizione di **chi chiama**, mai di chi riceve — e nessuno può firmarla
  col nome di un altro;
- è presa in quell'istante e **non si aggiorna mai**: una prova controlla che
  sulla tabella non esista nessun permesso di `update`, perché con quello una
  riga diventerebbe un puntino che segue qualcuno per due ore;
- la può scrivere **solo un admin** del viaggio;
- **scade in due ore**, e passate quelle non la vede più nessuno — nemmeno chi
  l'ha fatta. Il limite è un `check` sulla tabella, non un valore di partenza:
  una prova tenta di scrivere una chiamata che dura un anno e verifica che
  venga respinta.

Sul lato app si controlla anche che nella chiamata non finisca **niente oltre
al minimo dichiarato**: viaggio, chi chiama, il suo nome, il punto e la nota.
Se qualcuno un giorno ci aggiungesse un campo, la prova diventa rossa.

Sono i meccanismi che il DSA (Reg. UE 2022/2065, art. 16) chiede a chi ospita
contenuti altrui e che l'App Store pretende alla linea guida 1.2: poter essere
avvisati, poter rimuovere, poter allontanare, ed essere raggiungibili.

## La cancellazione dell'account

```sh
psql -f test/supabase-prova-account.sql   # 21 controlli sul database
node test/prova-account.js                # 16 controlli sull'app
```

Apple la pretende da ogni app in cui ci si registra, e il GDPR la riconosce a
chiunque. La parte difficile non è cancellare: è **non portarsi via i viaggi
degli altri**. Le tabelle hanno `on delete cascade` sul proprietario, quindi
togliere l'utente e basta cancellerebbe i viaggi che ha creato — anche quelli
dove altre cinque persone stanno ancora viaggiando.

Le prove verificano che chi si cancella si porti via solo le proprie cose: il
viaggio dove era solo se ne va, quello con altri dentro **resta a loro** con
ruolo e proprietà passati a chi c'era, le sue foto spariscono e quelle degli
altri no, e la segnalazione che aveva fatto sopravvive senza più il suo nome.

C'è un caso che sfugge facilmente ed è coperto: **l'unico admin che non è il
proprietario**. Senza trattarlo, il guardiano che vieta all'ultimo admin di
uscire bloccherebbe tutta la cancellazione.

## La privacy

```sh
node test/prova-privacy.js
```

Una privacy policy vale quanto è vera. Queste prove non giudicano il testo:
controllano che **combaci con il codice**.

Il controllo che conta più di tutti confronta l'elenco dei servizi esterni che
l'app chiama davvero (cercando le `fetch` dentro l'HTML) con quelli dichiarati
nella pagina: **se domani si aggiunge un fornitore e ci si dimentica di
scriverlo, la prova fallisce.** È il modo per non ritrovarsi, fra sei mesi, con
un documento che descrive un'app che non esiste più.

Il resto verifica che ci siano le cose che devono esserci — titolare,
contatto, basi giuridiche, tempi, diritti, come cancellare l'account, a chi
reclamare, l'età minima — che la pagina non carichi niente da server esterni
(sarebbe curioso che proprio lei mandasse l'IP di chi la legge a qualcun
altro), che resti raggiungibile sotto `/privacy` prima della regola che
reindirizza tutto, e che dall'app ci si arrivi: alla registrazione e dal
Profilo.

## La cache delle ricerche

```sh
node test/prova-cache.js
```

Overpass sono tre server tenuti su da volontari, gratis e senza garanzie: con
l'app in mano a qualche centinaio di persone, chiedere ogni volta diventa
abuso — e il rischio non è teorico, ti bloccano e la ricerca smette di
funzionare per tutti.

Le prove contano **quante volte l'app chiama davvero Overpass**, che è
esattamente ciò che la cache deve ridurre: la stessa ricerca non si ripete,
venti metri più in là nemmeno, un chilometro più in là sì, e un bagno non
riusa la risposta dei bancomat.

Qui una prova ha bocciato il primo disegno. La cache arrotondava le coordinate
a griglia, e due ricerche a venti metri di distanza finivano in celle diverse
ogni volta che in mezzo cadeva un confine: mancava il colpo proprio nel caso
più comune, la stessa persona ferma nello stesso posto. Ora le risposte si
tengono con la loro posizione vera e si riusano se sono state prese entro 150
metri.

Le ultime due controllano il caso che conta di più: **con la memoria del
telefono piena la cache si toglie di mezzo** invece di rubare spazio ai
viaggi. Una ricerca lenta si rifà, un viaggio perso no.

## Il ricordo del viaggio

```sh
node test/prova-ricordo.js
```

I numeri (giorni, tappe, persone, chilometri, spesa), la cartolina e il
racconto da mandare. Il conto dei chilometri si guarda con attenzione: si
sommano solo *dentro* la giornata, perché fra la sera e la mattina dopo si è
dormito. Il viaggio di prova ha due giornate da un chilometro l'una: se la
notte venisse contata i chilometri sarebbero quattro invece di due, e c'è una
prova apposta che lo dice.

Due controlli valgono più di tutti gli altri, e sono la stessa regola vista da
due lati:

- **aprire il ricordo non chiama nessun server.** Se un giorno diventasse una
  pagina da caricare da qualche parte, quella prova diventerebbe rossa — ed è
  esattamente il momento in cui bisogna fermarsi, perché è la tutela sulle
  foto che regge tutto il resto;
- **il racconto non contiene il codice d'invito.** Un racconto è fatto per
  essere girato, un invito no.

E le foto: nella cartolina **non ci finiscono di suo**. Vanno accese apposta,
con scritto accanto che le foto sono di tutti quelli che erano lì. La prova
guarda i punti rossi dentro l'immagine disegnata: zero prima, tanti dopo.

## Leggere la mail di conferma

```sh
node test/prova-prenotazioni.js
```

È il motivo per cui la gente usa TripIt, e il lettore che c'era funzionava solo
in italiano. Le mail della prova sono scritte come arrivano davvero — con
l'intestazione, il «Gentile cliente», il numero dell'assistenza in mezzo e gli
orari sparsi — perché è su quelle che deve funzionare.

Quanto contava, misurato sul lettore di prima con le stesse mail: la conferma
inglese perdeva la data e prendeva come ora di partenza le **09:00**, che era
l'orario di apertura dell'assistenza clienti; quelle spagnola e francese
finivano «non riconosciute» e si chiamavano *Estimado cliente,* e *Bonjour,*.

Tre controlli meritano di essere letti:

- **andata e ritorno sono due prenotazioni.** Una mail di Trenitalia ne
  contiene due; prima se ne leggeva una e il ritorno andava scritto a mano,
  cioè non veniva scritto. Un soggiorno in albergo invece resta uno solo:
  «arrivo» e «partenza» lì sono il check-in e il check-out.
- **`03/15/2026` è marzo**, non il quindicesimo mese. Quando il primo numero
  non può essere un giorno, l'ordine americano si riconosce da solo.
- **leggere una prenotazione non manda niente a nessuno.** Il testo di una
  conferma contiene il nome, il codice e a volte il documento: farselo leggere
  da un servizio esterno sarebbe la cosa più facile e la più sbagliata, ed è il
  contrario di quello che il pannello promette. La prova conta le chiamate di
  rete e verifica anche che la promessa sia ancora scritta lì.

## Le mappe nuove (MapLibre ed Esri)

```sh
node test/prova-mappe.js        # o solo alcune parti: node test/prova-mappe.js 1 4
```

Dal 18 novembre 2026 le mappe sono MapLibre col satellite di Esri. Le prove non
parlano con Esri: la chiave vale solo dal sito pubblicato, e comunque una prova
che parla col servizio vero non prova niente. `test/esri-finto.js` risponde
come lui (lo stile fatto come quello vero, i pezzi della foto, le strade, i
caratteri, i simboli) e conta le richieste; `schermate.js` lo mette su ogni
pagina, e `rete-finta.js` porta i nomi di Esri al suo server locale per le
richieste della service worker.

La prova guarda: ogni mappa (Oggi, Programma stretto e largo, Tutto il viaggio
col globo, la scheda del viaggio, la scheda di un posto, le mappine di Scopri)
coi suoi segnaposto, il percorso d'oro e le schede; la scheda di un segnaposto
che resta dallo stesso lato mentre la mappa bassa del Programma le fa posto
(sul codice di prima saltava sotto e tornava su, ogni volta: su GitHub, una
volta su due, la crocetta finiva sopra «Fonti» in prova-pdf-calendario 1); i
toni dei due temi e il
cambio di tema; strade e nomi solo da vicino; la chiave su ogni richiesta a
Esri e nella sola costante `ESRI_CHIAVE` (in tutti i file del repo); la
citazione «Powered by Esri · © OpenStreetMap · Fonti» che non tocca i tasti
(se tocca, riguarda dopo un secondo e boccia solo se tocca ancora, coi
rettangoli dei due nel messaggio: su GitHub la prima misura di Oggi ha
toccato per un momento due volte su tredici, vedi `DA-FARE.md`), lo
zoom da 44 px, axe; Esri giù o che rifiuta la chiave (l'avviso tradotto,
«Riprova», l'app che va avanti); MapLibre che arriva solo con una mappa a
schermo; niente Leaflet nel codice. E stampa quanti pezzi costa aprire Oggi e il
Programma.

## La mappa senza rete

```sh
node test/prova-mappa.js
```

Il momento in cui GeppGo serve di più è quello in cui il telefono non ha campo.
Le zone già guardate restano nel telefono, ma solo come permettono le
condizioni di Esri: per il tempo delle intestazioni delle sue risposte, al
massimo 1.500 pezzi, mai una zona scaricata in anticipo, e tutto via se Esri
rifiuta la chiave. Li tiene la service worker (`pezzoDiMappa` in `sw.js`), e la
prova la usa per davvero: l'app da un indirizzo http, le risposte di Esri date
dal **contesto** del browser, l'unico che vede le richieste che la service
worker fa per conto suo (le rotte della pagina no). Guarda: i pezzi tenuti con
la loro scadenza, la zona rivista senza rete, un pezzo scaduto che non si usa
più, no-store, il tetto dei 1.500, la riga del Profilo e «Libera lo spazio
della mappa», la chiave rifiutata, e le mattonelle della mappa di prima buttate
una volta sola.

Due cose imparate scrivendola, e valgono per tutte le prove:

- **l'app va servita da un indirizzo vero, non da `file://`**: da un file la
  service worker non si registra;
- **le rotte della pagina non vedono le richieste della service worker**:
  quelle del contesto sì (Chromium, Playwright 1.62).

## Le lingue

```sh
node test/prova-lingue.js
```

La chiave del dizionario è **la frase italiana stessa**, non un codice. Su
un'app di dodicimila righe scritta tutta in italiano è la scelta che rende la
cosa fattibile — niente tremila nomi di chiavi da inventare, niente tremila
punti del codice da toccare — e ha una conseguenza che vale più di tutto il
resto: **quello che non è ancora tradotto resta in italiano**, invece di
mostrare `menu.spese.aggiungi` a qualcuno che sta viaggiando.

Metà dei controlli guardano proprio quello: una frase mai tradotta torna
uguale, una frase vuota non fa saltare niente, e una lingua che non sappiamo
dire (tedesco) torna all'italiano invece di lasciare l'interfaccia sfondata.

Gli altri due che contano:

- **resta tradotta dopo un ridisegno.** Le schermate si rifanno da capo con
  `innerHTML` e si portano via la traduzione fatta all'avvio: senza ripassare
  dopo `renderAll()`, l'app tornava in italiano al primo tocco.
- **il Profilo dice quanto è tradotto davvero.** Una persona che vede metà app
  in italiano deve sapere perché: la percentuale è vera, contata sulle frasi
  che stanno nelle schermate.

E il dizionario si controlla da sé: le quattro lingue devono avere le stesse
frasi, nessuna traduzione vuota, e non devono essere l'italiano ricopiato per
far salire il conto.

**Il controllo che conta davvero** è l'ultimo arrivato, e la prima versione
**diceva una bugia**. Cercava frasi contenenti una parolina italiana (`il`,
`che`, `non`, `giorni`): «Esci», «Saldi», «Recupero», «Condividi» non ne hanno
nessuna, quindi per la prova non esistevano. Ha detto *zero frasi rimaste in
italiano* mentre a schermo ne restavano ottanta — i tasti del Profilo e quelli
della home. L'ha visto una persona aprendo l'app, non la suite.

Il metodo di adesso non indovina, **confronta**: la stessa schermata si apre
in italiano e nella lingua da provare, si gira per tutte le pagine e si aprono
tutti i pannelli, e si raccoglie quello che si legge. Una stringa identica in
tutt'e due o è un nome proprio, o non è tradotta.

Due accortezze lo rendono esatto invece che rumoroso:

- fra italiano e spagnolo molte parole coincidono **per davvero**
  («persona», «hotel», «total»), e la differenza la dice il dizionario: se
  quella stringa è un **valore** della lingua d'arrivo, è la traduzione giusta
  che si dà il caso coincida;
- le frasi composte escono da `tv()` col buco già riempito, quindi nel
  dizionario non si trovano più: vanno cercate in `GIA_TRADOTTE`.

I nomi propri stanno in un elenco scritto nel file, dove si vedono e si
discutono, invece che dentro un'espressione regolare. E si scarta anche quello
che coincide per forza: una data scritta bene («dom 15» è l'abbreviazione
giusta sia in italiano sia in spagnolo — *domenica*, *domingo*), le unità
(«88 min · 6.1 km»), e i nomi che ha scritto una persona, presi dal viaggio di
prova e non da un elenco a mano, così una tappa nuova non diventa un falso
allarme.

**Il viaggio di prova è pieno apposta.** Con un viaggio vuoto — un
partecipante, nessuna tappa, nessuna spesa — metà delle frasi non si disegna
mai, e la prova non le vede nemmeno: è esattamente così che ottanta frasi in
italiano sono passate sotto il naso. Riempiendolo (due persone, tappe con
orario, una prenotazione da fare, una spesa, un biglietto) il confronto passa
da 763 a 801 frasi per lingua, e sul codice di prima ne trova 55 invece di 44.
Quando si aggiunge una schermata, **si aggiunge anche il dato che la fa
comparire**, altrimenti la prova la guarda senza vederla.

Poi le **frasi composte**. Erano l'ultimo pezzo rimasto in italiano: «1
TAPPA», «Devi 12,00», «GIAPPONE · GIORNO 1 DI 3». Cucite da pezzi funzionavano
solo in italiano, perché altrove il numero va da un'altra parte e il plurale
non si fa allo stesso modo. Ora la chiave è la frase intera coi buchi `{1}`,
`{2}` e si riempie con `tv()`. La prova controlla che si traducano intere, che
una mai tradotta resti in italiano col buco riempito lo stesso, e che il
conteggio della copertura sappia che sono già tradotte — senza quest'ultimo
pezzo risulterebbero non tradotte *proprio perché* sono tradotte bene.

Infine **date e numeri**: in inglese «Tuesday 1 September» e `¥1,234,567`,
in italiano «martedì 1 settembre» e `1.234.567 ¥` (lo yen non ha decimali, e
il simbolo va dove lo mette la lingua: dal 16 ottobre `fmtMoney` usa
`Intl.NumberFormat`, vedi «Traduzioni al 100%» qui sotto). Erano trentasette
`'it-IT'` scritti a mano. La cifra di prova è un milione e non duemila per un
motivo: in italiano e in spagnolo, per le regole comuni, i gruppi partono
dalla **quinta** cifra, e se 2400 diventi `2400` o `2.400` dipendeva dalla
versione di ICU del browser — la prova diceva cose diverse qui e in CI.
Adesso l'app separa sempre le migliaia (`useGrouping:'always'`), ma la cifra
resta quella.

E un avvertimento che vale oltre le lingue: **certi cartelli dipendono dalla
rete**. «⚠️ Viaggi solo su questo telefono» esce solo se la libreria di
Supabase si è scaricata e non c'è una sessione: dove la rete non c'è, quel
cartello non compare e la prova dice che va tutto bene, mentre in CI era
rimasto in italiano per intero. La prova adesso **mette in scena** i due stati
invece di aspettarli.

Un avvertimento sul tempo: aprire una pagina qui costa **tredici secondi**, e
non è colpa dell'app — il foglio di stile di Google Fonts non è raggiungibile
e ci mette 12,7 secondi a fallire, bloccando il `domcontentloaded`. Per questo
i controlli nuovi riusano le pagine già aperte invece di aprirne una per
domanda.

Un controllo merita una riga a parte: **una lingua si accende da sola solo
all'80% del dizionario**. Sotto quella soglia l'app resta tutta in italiano
anche se il telefono è spagnolo — un'app mezza tradotta è peggio di una tutta
in una lingua sola, chi la apre pensa che sia rotta. La prova verifica tutte e
due le facce: che una lingua svuotata non ci passi, e che riempiendo il
dizionario la lingua si accenda da sola senza toccare una riga di codice.

Questo guasto l'ha trovato la suite completa: le prove girano con la lingua di
sistema inglese, e con la scelta automatica accesa l'intera app era passata
all'inglese al 2%. Due prove che non c'entravano niente sono diventate rosse —
ed era il prodotto a essere sbagliato, non loro.

Da quando il dizionario ha passato l'80%, **le lingue si accendono da sole**:
l'app segue la lingua del telefono. Per questo in `test/browser.js` le pagine
nascono sempre in italiano — ereditare la lingua del computer su cui girano le
prove significherebbe provare l'app in inglese senza averlo deciso, ed è già
successo una volta: due prove che non c'entravano niente sono diventate rosse
perché il server delle prove parla inglese. Chi vuole un'altra lingua la
chiede, e la sua scelta vince.

## L'assistente

```sh
node test/prova-ai.js   # 88 controlli, col ponte dell'assistente finto
```

Le dodici chiamate all'assistente passano da una porta sola, `chiediAI`,
e questa prova la mette alla prova al posto del ponte vero: un ponte finto
risponde quello che decide la prova, quando lo decide, o mai. Così si vedono
a comando i casi che col ponte vero capitano a caso: il modello che non
risponde, il server che inciampa e poi si riprende, la quota finita (con
l'ora del ritorno, nell'ora di Roma), la richiesta troppo grande, il JSON
fra ``` o mezzo rotto, il doppio tocco, «Annulla», la ricerca sul web che
non c'è. E si guarda cosa parte: quante richieste, in che lingua chiedono la
risposta, che nessuna nomini un modello.

La parte che conta di più è la **13**: un viaggio pieno di quello che a una
ricerca sul web non deve arrivare (compagni con nome e cognome, «Cena da
Marco», un telefono, un'email, un numero lungo). Si guarda l'elenco che
l'app manda al ponte, e poi **la stessa richiesta si passa al ponte vero**
(`worker/ponte-ai.js`, caricato in Node) con un modello finto che nella riga
`CERCA` ci mette nome, email e telefono di chi scrive: a Tavily deve
arrivare solo «Torre di Belém Lisbona opening hours 2026-11-03».

Poi: gli orari e i posti da OpenStreetMap senza assistente (con Nominatim
finto), i PDF scansionati che partono come immagini (con un pdf.js finto:
pagine senza testo), la mappa dell'app compatta, la foto di un reel
ridisegnata e senza il blocco Exif col punto GPS.

Due cose imparate scrivendola:

- **`context.setOffline(true)` non ferma le rotte di Playwright.** Una
  richiesta intercettata con `route.fulfill` arriva lo stesso, e sul codice di
  prima l'app «senza rete» trovava i posti. Per dire che non parte niente si
  contano gli eventi `request`, non le risposte.
- **Trenta secondi non si aspettano: si saltano.** Con `page.clock.install()`
  l'orologio della pagina scorre come quello vero finché la prova non lo fa
  saltare avanti (`fastForward`): il tempo massimo e «Annulla» dopo dieci
  secondi si provano in un attimo. Con `{ time }` e `timezoneId` si decide
  anche che ora è, e dove: è così che si prova «torna disponibile domani
  alle 02:00».

Sul codice di prima la prova passa 51 controlli su 88, e quelli che
falliscono falliscono per quello che l'app fa: dove una funzione nuova
manca, la prova guarda la scritta d'attesa che c'era anche prima. La 21 (la
foto senza GPS) passa anche lì: quella protezione c'era già, e la prova la
tiene ferma.

## Il ponte dell'assistente

```sh
node test/prova-ponte-ai.js   # 39 controlli, senza browser
```

`worker/ponte-ai.js` è il Worker che sta su Cloudflare. Qui gira in Node:
si carica da un indirizzo `data:` (è un modulo con `export default`), con un
modello finto al posto del collegamento `AI` di Workers AI e un `fetch` finto
al posto di Tavily. La prova decide cosa rispondono e guarda cosa ricevono:
le origini ammesse (anche nel preflight), i limiti (413 senza toccare il
modello), la traduzione dei formati, il ragionamento tolto e il secondo
tentativo quando ha mangiato i token, la quota finita (429 con l'ora del
ritorno), le ricerche di «serve prenotare?» e della chat — fatte solo di
pezzi dell'elenco, anche se il modello ci mette dei dati personali — e
Tavily senza chiave, con la chiave sbagliata, senza crediti o giù.

Per la controprova si lancia sul ponte di prima con `PONTE_AI=<file>` (il
suo codice stava in `GUIDA-AI.md` fino all'ottobre 2026, si ritrova nella
storia del progetto): lì non ne passa nessuno, 0 su 31 — alcuni gruppi si
fermano prima di arrivare in fondo.

## I dati al sicuro

```sh
node test/prova-dati.js   # 37 controlli, in dieci gruppi
```

Chi usa GeppGo senza account ha i viaggi solo nel telefono. Qui si prova
quello che lo protegge, con un finto supabase-js (servito al posto di quello
della CDN) che tiene un database in memoria, `window.__nuvola`: tabelle,
file caricati e l'elenco di tutto quello che l'app ha chiesto.
`__nuvola.giu` fa fallire ogni scrittura (la rete che cade a metà),
`__nuvola.fotoGiu` solo i caricamenti delle foto, `__nuvola.sessione` dice
se all'apertura si è già dentro. fflate arriva dal pacchetto installato, e
la prova lo usa anche in Node per aprire lo zip che l'app consegna. Il
foglio Condividi si finge (`navigator.share`), perché Chrome in Linux non ce
l'ha: così la prova tiene il file che l'app gli dà.

I gruppi: la memoria persistente chiesta al primo viaggio; il foglio «I tuoi
viaggi sono solo su questo telefono» (dopo il primo viaggio, poi una volta a
settimana, e all'apertura: subito la prima volta, poi non prima di una
settimana); l'account creato da quel foglio, che porta
nel cloud viaggi, foto e valigia senza perdere niente; la spiegazione della
Home in Safari su iPhone e non nell'app installata (`navigator.standalone`
finto); «Avevi già dei viaggi in Safari?», sopra la schermata d'accesso; il
backup aperto byte per byte (dati, valigie, foto piene e miniature, niente
pezzi di mappa) e ripristinato su un profilo vuoto, anche rifatto da un
altro programma, troppo grande, e scaricato dove Condividi non c'è; il
vecchio JSON; «Esci» con modifiche e foto in attesa, coi numeri giusti; lo
stato del cloud nel Profilo; le cinque lingue e gli schermi da 320 a 430 px,
chiaro e scuro.

Sul codice di prima passa 1 controllo su 16 — quello che chiede di non
rompere niente dove `persist()` non esiste — e gli altri gruppi si fermano
presto: i fogli nuovi lì non ci sono.

## Due telefoni, la valigia e le impostazioni

```sh
node test/prova-cloud-personale.js           # 29 controlli, in undici gruppi
psql -f test/supabase-prova-personale.sql    # 18 controlli sui permessi
```

Qui due telefoni dello stesso account e un compagno di viaggio parlano con
lo **stesso** cloud: un cloud finto che vive in Node (`Nuvola`, in
`test/nuvola-finta.js`: lo usa anche `prova-piu-giorni`), passato a
ogni pagina con `exposeBinding`, con le regole di chi vede cosa scritte come
nel database vero e il tempo reale che avvisa le altre pagine. Ogni pagina
può restare senza rete (`window.__offline`), ed è così che nascono i
conflitti veri: due telefoni che cambiano lo stesso viaggio senza vedersi.
`Nuvola.assente` fa rispondere `PGRST205` sulla tabella nuova, come un
Supabase dove la migrazione non è ancora stata lanciata.

I gruppi: il backup con le foto di chi lo fa e non quelle dei compagni; il
ripristino con l'account (il viaggio condiviso torna come copia privata e
quello del gruppo nel cloud non si muove, quello solo tuo torna com'era);
l'avviso alla prima apertura dopo l'aggiornamento, e poi non prima di una
settimana; la valigia da un telefono all'altro, e mai al compagno, e due
valigie fatte prima su due telefoni che diventano una sola, senza doppioni;
le
impostazioni che passano e quelle del telefono che restano (e non vanno
nemmeno nel cloud), e una navigazione al volo o i valori di serie di un
telefono appena installato che non passano sopra alla scelta fatta altrove; la tabella che non c'è, senza errori a schermo e senza
riprovare a ogni tocco; il database vero; compagni aggiunti da due telefoni
senza rete, e uno tolto che non ricompare; il nome cambiato su uno e le date
sull'altro; un viaggio del formato di prima, senza le ore dei campi, e un
telefono rimasto all'app di prima che cambia il nome portandosi dietro le
ore vecchie, e la valigia di una volta rimasta dentro il viaggio che non si
perde unendo; i testi nuovi in cinque lingue e niente fuori schermo da 320 a
430 px.

Sul codice di prima passano 3 controlli su 20 (i due del database, che
provano il file della migrazione e non l'app, e quello dello schermo); i
gruppi della valigia, delle impostazioni e della tabella assente si fermano
subito, perché lì le funzioni non ci sono. I cinque controlli aggiunti
dopo (la navigazione al volo, i valori di serie, le ore vecchie, la valigia
doppia, la valigia di una volta) falliscono ognuno rimettendo il suo pezzo
di prima, e solo quello.

Il gruppo 7 crea un database di prova suo, ci mette lo schema **senza** la
parte nuova, ci lancia sopra due volte il file di
`supabase/migrazioni/` — come farà chi lo incolla nel SQL Editor — e poi
`supabase-prova-personale.sql`; controlla anche che il file della
migrazione sia lo stesso testo che sta in fondo allo schema. Senza Postgres
si salta e lo dice (con `PROVE_TUTTE` no).

`supabase-prova-personale.sql` tiene vera una promessa sola: **ognuno legge
e scrive solo le proprie righe.** Bruno, compagno di Anna, non legge, non
cambia, non cancella e non riscrive a nome di lei, nemmeno passando
dall'inserimento; tiene però la sua valigia per lo stesso viaggio. Carla non
attacca una valigia a un viaggio non suo, chi non ha l'account non legge e
non scrive niente, la chiave dice sempre lo stesso viaggio della riga, una
riga non passa i 256 KB, chi è stato tolto dal viaggio non ci riscrive la
valigia, e tutto se ne va col viaggio o con l'account.

## Gli avvisi

```sh
node test/prova-avvisi.js   # 43 controlli, in otto gruppi
```

Su iPhone `new Notification` non funziona: in Safari non esiste, e
nell'app sulla Home iOS vuole la notifica fatta dalla service worker. Qui si
prova che ogni avviso passa da `avvisa()` e da `showNotification`, con
titolo, testo e dove porta il tocco; che il tocco porta davvero li'; che
senza permesso l'avviso e' un banner nell'app; e che i permessi si chiedono
con un foglio solo.

Da `file://` una service worker vera non si registra: la prova finge
`navigator.serviceWorker` (con una registrazione che tiene le notifiche
mostrate), `Notification` col suo permesso (e la risposta che dara'), la
posizione e il suo permesso, e tiene l'elenco delle domande fatte al
telefono e dei fogli aperti, in ordine. Il gestore del tocco e' quello vero
di `sw.js`, caricato in Node con un `self` finto: con l'app aperta la porta
davanti e le manda dove andare, da chiusa la apre con `#avviso=...`.

I gruppi: nessun `new Notification(` nel codice, e una sola chiamata a
`showNotification`; i sette tipi di avviso (tra poco, da prenotare, ora di
partire, in scadenza, tappa vicina, consiglio, A raccolta); il tocco per
ognuno, dal messaggio della service worker e da app chiusa, e una chiamata
scaduta che non si riapre; il banner col permesso negato, senza notifiche e
col «no» dato nell'app; il primo GPS con un foglio solo e poi notifiche e
posizione in quest'ordine, e «Non ora» che non accende niente; Safari
senza Home, che non chiede le notifiche e porta alla guida; la scheda del
Profilo, tradotta, col tasto che riaccende le notifiche; i testi in cinque
lingue e niente fuori schermo da 320 a 430 px, chiaro e scuro.

Sul codice di prima passano 2 controlli su 22 (la tappa vicina con l'app
davanti, che non aveva notifica nemmeno prima, e nessun errore in pagina):
gli altri gruppi si fermano subito, perche' le funzioni non ci sono. I file
(`Index 2.1.html`, `sw.js`) si leggono da dove sta l'app provata, cosi'
anche la controprova con `APP_URL` li legge dalla copia.

## I bagagli a portata di mano

```sh
node test/prova-reperibilita.js   # 36 controlli, in sette gruppi
```

La lista bagagli stava solo dentro la scheda del viaggio, e per trovarla si
e' dovuto chiedere all'assistente. Adesso in Home, sotto l'intestazione del
viaggio, c'e' la fila «🧳 Bagagli · 👥 Compagni · 🔗 Condividi», e nei sette
giorni prima della partenza e il primo giorno la scheda «Prepara la
valigia» col conto delle voci pronte. La regola che ne e' uscita
(«Nessuna funzione nascosta») sta in `CLAUDE.md`.

Dalla Layout 2 la fila non sta piu' in Home: «A raccolta», «Bagagli»,
«Compagni», «Condividi» e «Viaggio» sono nel menu dei viaggi (le righine o
il nome del viaggio in alto), sotto il nome del viaggio aperto, a due tocchi
da ogni schermata. Le prove 1, 2 e 7 le cercano e le misurano li', col menu
aperto; la scheda «Prepara la valigia» resta in Home, e le prove 3 e 4 sono
quelle di prima. Quello che segue racconta la versione della miglioria 9b.

I gruppi: la fila si vede subito, sotto «Cosa cerchi qui intorno?», e i
tasti aprono i loro fogli (anche in un viaggio senza giorni; dal 15 ottobre
sono quattro, con «✈️ Viaggio» che apre la scheda del viaggio); fila e scheda
da 320 a 430 px, chiaro e scuro, con tasti di almeno 44×44, nessuna parola
spezzata a meta' e niente sopra i tasti (`elementFromPoint` al centro di
ognuno), e la scheda che non sta addosso alla fila ne' a «Fra poco»; quando
c'e' la scheda (da sette giorni prima al primo giorno, non otto giorni
prima, non dal secondo giorno, non in un viaggio concluso), col conto giusto
che segue le spunte e la lista vuota detta; la X che la chiude anche
ridisegnando e riaprendo l'app, e l'orologio portato a domani (`page.clock`)
che la fa tornare con un giorno di meno; la lista che si apre ancora dalla
scheda del viaggio, arrivandoci come una persona (barra → Time Table →
titolo → «🎒 Bagagli») e dal Profilo; `MAPPA_APP` col percorso nuovo, letto
dall'assistente in cinque lingue; le frasi nuove (dieci, e «✈️ Viaggio»)
nel dizionario e a schermo in en, es, fr e pt, intere anche a 320 px.

Sul codice di prima passano 9 controlli su 25: quelli dove la scheda non
deve esserci, la scheda del viaggio (che c'era gia' e deve restare), le tre
misure senza tasti da misurare e nessun errore in pagina. Le prime misure
guardavano solo l'italiano e passavano anche con «Companheir / os» in
portoghese: la controprova su quella versione adesso fallisce, e lo stesso
con «Fra poco» sopra la scheda.

La fila costa 52 px in altezza, e `prova-piega` (la mappa della Home intera
sopra la barra a 390×844) e' caduta: 31 px nascosti. Lo spazio e' venuto
dalla mappa (da 180 a 160 px) e da un po' d'aria fra i pezzi della Home.
Attenzione a misurare: qui i caratteri di Google non arrivano, e coi
caratteri veri (quelli del telefono e della CI) la Home e' 9–10 px piu'
alta — vedi DA-FARE, «Cose scoperte a caro prezzo».

## Tutto a portata

```sh
node test/prova-a-portata.js   # 74 controlli, in otto gruppi (circa 4 minuti)
```

La regola «Nessuna funzione nascosta» (`CLAUDE.md`) provata come la vive chi
ha il telefono in mano. Il controllo del 13 ottobre aveva trovato funzioni a
tre o quattro tocchi, o dietro un'icona sola; la miglioria 9c le ha portate a
portata (l'elenco in DA-FARE, «Nessuna funzione nascosta»).

1. **I percorsi, a tocchi veri.** Trenta funzioni, ognuna col suo percorso
   dalla Home: «Lisbona ▾» › «🔑 Ho un codice», «✈️ Viaggio» › «📖 Il
   ricordo», l'occhiello › «🪄 Autopilota»... Playwright tocca il punto dove
   sta la voce e si rifiuta se lì sopra c'è altro, come farebbe un dito; ogni
   voce deve avere una scritta (l'iniziale del Profilo conta). Quello che
   partirebbe per la sua strada (il PDF, il calendario, la posizione,
   l'assistente) è sostituito da una spia: si guarda che il tocco arrivi.
   Dalla Layout 2 la barra in basso ha la parola sotto l'icona, e la voce si
   cerca per la sua parola; le azioni del viaggio stanno nel menu dei viaggi
   (il nome in alto, poi la voce), Hotel è la seconda scheda di Prenotazioni
   e Identifica la riga in cima a Scopri. «📎 PDF» e «✓ Pagato» stanno
   dietro una scheda della loro pagina, e le voci della scheda del viaggio
   dietro «Viaggio» nel menu dei viaggi: la prova lo dice, 2 tocchi da lì,
   3 dalla Home.
2. **Le misure**: 12 schermate × 3 larghezze (320, 375, 430) × 5 lingue ×
   chiaro e scuro, 360 in tutto. Niente fuori dallo schermo, niente testo
   troncato (coi puntini o tagliato) o sovrapposto, nessuna parola spezzata
   fra due lettere (sul trattino sì: «l’e-» e sotto «mail»), testi che si
   leggono, e intorno al centro di ogni tasto nove punti (a 21 px sui lati, a
   15 in diagonale, perché gli angoli tondi di un tasto alto 44 non
   rispondono) che cadono su di lui, l'icona del mezzo compresa. Si tocca con
   `elementFromPoint` invece di sommare i numeri del foglio di stile: così
   sono saltati fuori i tasti col bordo da 42 px, il nome della città che si
   prendeva il fondo di «22° · Meteo ›», i messaggi in basso che coprivano
   «＋ Aggiungi» e «↩ Annulla», e «＋ Aggiungi» che scappava dal puntatore.
3. «Lisbona ▾» apre i viaggi con le tre voci a schermo e si richiude
   ritoccandolo; il Profilo si apre con un tocco, e senza un nome il tondo
   dice «Profilo», intero.
4. «Viaggio», nel menu dei viaggi, apre la scheda del viaggio, con le nove
   voci.
5. «📖 Il ricordo» si apre a viaggio in corso, e aprirlo non lo conclude.
6. In portoghese a 320 px «Cosa cerchi», da solo nella sua riga dalla
   Layout 2, si legge tradotto e intero (la frase lunga, o la corta se non
   ci sta); «ADESSO» e «ora» del riquadro
   «Fra poco» sono nella lingua dell'app. L'orologio della pagina sta a
   mezzogiorno (`page.clock`): la tappa delle 11:30 è in corso a qualunque
   ora girino le prove. Il giorno si prende una volta sola, alla partenza
   (anche in `schermate.js`): una prova che passa la mezzanotte apriva le
   pagine un giorno dopo le date del viaggio.
7. `MAPPA_APP` coi percorsi nuovi, quelli vecchi spariti, e l'assistente che
   riceve la voce giusta chiedendo in cinque lingue.
8. Le 22 frasi nuove nel dizionario di en, es, fr e pt, e a schermo nessuna
   rimasta in italiano.

Sul codice di prima passano 9 controlli su 58: quelli che restano veri
comunque (niente fuori dallo schermo, nessuna parola spezzata, nessun errore
in pagina...). Le misure sono state rifatte anche coi caratteri veri di
Google, che qui non arrivano e in CI sì: a 430 px la spunta «✦ Su misura»
del «Nuovo viaggio» stava su una riga sola e scendeva a 39 px.

## Traduzioni al 100%

```sh
node test/prova-traduzioni.js       # 35 controlli, in sette gruppi (circa 3 minuti)
node test/prova-traduzioni.js 2 7   # solo il giro delle schermate e le misure
```

La miglioria 10. Le sette domande, una per gruppo:

1. **La copertura si conta da sola.** `FRASI_IN_TUTTO` non è più un numero
   scritto a mano (era 981, poi 1334): è l'unione delle frasi del dizionario.
   La prova lo legge nel codice, lo confronta con l'unione contata da lei, e
   poi aggiunge una frase in una copia dell'app (in una cartella temporanea)
   e guarda il numero salire di uno.
2. **Nessuna schermata di `MAPPA_APP` mostra testi in italiano**, in inglese,
   spagnolo, francese e portoghese. Il giro apre 96 schermate e finestre
   (una per voce della mappa, riempite come le vede chi le usa) e poi, vuote,
   tutte le finestre che nessun passo ha aperto: una finestra nuova entra
   nella prova da sola. Si confronta con l'italiano, come in `prova-lingue`,
   ma **i nomi si coprono invece di scartare la frase**: prima «Spostamento
   verso Nishiki» passava per un dato dell'utente. Per questo i nomi del
   viaggio di prova sono strani (Zelda, Yuri, Ximena, Teamlab): un nome che
   è anche una parola («Museo») coprirebbe le parole dell'app. Dalla
   miglioria 11 dentro c'è anche il Premium.
3. **I testi del passo 2**: Saldi, Condividi (con e senza account, e le frasi
   col grassetto intere), «Spostamento verso», i messaggi d'invio delle
   email, l'anello di «Fra poco» (in francese «en cours», dentro il cerchio a
   320 e a 430 px). E il codice letto con acorn: ogni chiave di `tv()` e
   `tp()` nel dizionario di tutte e quattro le lingue, con gli stessi buchi;
   ogni messaggio scritto per intero tradotto; nessun messaggio cucito col
   `+` o con un template; nessuna `t()` dove `t` è il viaggio.
4. **I plurali con 0, 1, 2 e 5**, scritti per intero in cinque lingue (lo
   zero francese al singolare, «foto» e «attività» con le due forme), e a
   schermo: «La giornata» con 0, 1, 2 e 5 tappe.
5. **Le valute**: «1.234,50 €», «€1,234.50», «1 234,50 €», lo yen senza
   decimali, «A$», e gli spazi dentro l'importo che non vanno a capo. Anche
   nella lista delle spese. Le migliaia come le separa ogni lingua (dalla
   miglioria 11): «1234,50 €» in spagnolo e portoghese, «12.345,50 €» e
   «12 345,50 €» dalla quinta cifra; l'italiano a quattro cifre cambia col
   browser (i dati delle lingue del 2025), e lì vanno bene tutti e due.
6. **La privacy nella lingua dell'app**: il tasto del Profilo e i link sotto
   «Crea account» aprono `privacy-xx.html`; ogni traduzione ha la lingua
   giusta, i link alle altre, il riquadro «vale l'italiano», le stesse
   sezioni dell'originale, i punti fermi (email, 14 anni, 112, regione,
   servizi) e niente preso da fuori; `_redirects` le tiene raggiungibili.
7. **Niente testi troncati o sovrapposti** da 320 a 430 px in cinque lingue:
   il giro intero a 320 e a 430, le schermate principali anche a 360, 375,
   390 e 414. Si guarda solo lo strato che si vede (la finestra più in alto,
   o la pagina) e solo il testo visibile: dentro i contenitori che lo
   tagliano, e scoperto (`elementFromPoint`). I puntini su un nome scritto da
   chi usa l'app sono voluti e si dicono senza bocciare. E la prova mette
   apposta un testo tagliato e uno sovrapposto e controlla di trovarli.

Il giro delle cinque lingue va in parallelo (cinque pagine insieme): così
dura un minuto e mezzo invece di sei.

Sul codice di prima (11c949b) la prova boccia tutte e sette le parti: il
conteggio scritto a mano, 156 testi in italiano per lingua, 720 traduzioni
mancanti e i messaggi cuciti, `tp()` che non esiste, le valute («€1234,50»
in spagnolo, «¥1.234.567,00»), la privacy che non c'è, «Cosa cerchi qui
intorno?» tagliato a 375 px. Restano veri solo i controlli che lo erano
comunque (niente esce di lato, niente si sovrappone, la misura che si
accorge dei difetti messi apposta).

⚠️ Qui i caratteri di Google non arrivano: le misure della parte 7 vanno
rifatte coi caratteri veri prima di fidarsi (vedi DA-FARE, «Cose scoperte a
caro prezzo»). In CI arrivano, e la prova misura con quelli.

**I mesi che si scrivono uguali** (12 novembre 2026). Il gruppo 2 è caduto
su GitHub senza che l'app fosse cambiata: «Tokyo · 12 nov – 15 nov» in
spagnolo e «12 novembre – 15 novembre 2026 · Tokyo» in francese erano
«rimasti in italiano». Sono date giuste: a novembre il mese si scrive uguale
(in spagnolo anche feb, mar, ago e dic). Una riga fatta solo di una data la
prova la lasciava già passare, ma col nome di un posto accanto no: adesso i
nomi si tolgono prima di guardare se resta solo la data. La prova era nata
a settembre, con «set» e «sept», «ott» e «oct», e il giro vede solo il mese
in cui gira: per questo il gruppo 2 ha due controlli in più, che non
dipendono dal calendario. Uno prova una data col suo posto in tutti e
dodici i mesi, nelle quattro lingue; l'altro che una frase vera accanto a
un nome («Spostamento verso Tokyo») resti bocciata. Sul codice di prima il
primo boccia 12 righe (feb, mar, ago, nov e dic in spagnolo, novembre in
francese). Per riprovare un altro giorno dell'anno c'è
`test/sposta-orologio.js`:

```sh
SPOSTA_A=2027-02-10T10:00:00 node -r ./test/sposta-orologio.js test/prova-traduzioni.js 2
```

## Accessibilità

```sh
node test/prova-accessibilita.js       # 29 controlli, in nove gruppi (circa 5 minuti)
node test/prova-accessibilita.js 2 3   # solo axe e il contrasto
```

La miglioria 11. axe-core sta fra le dipendenze delle prove e non entra
nell'app. Le nove domande:

1. **Il Premium tradotto** in cinque lingue: si portano a schermo tutte le
   sue frasi (il foglio gratis e Premium, il Profilo, i messaggi del cambio
   di piano, «eliminare è del Premium») e si legge quello che si vede. E le
   migliaia: in spagnolo e portoghese «1234 €» senza separatore, «12.345 €»
   e «12 345 €» col loro.
2. **axe-core** su tutte le schermate e le finestre di `MAPPA_APP`, nei due
   temi, sullo strato che si vede; e una volta sul documento intero, perché
   il meta viewport (lo zoom bloccato) sta nella testa della pagina. In più
   quello che axe non vede: ogni tasto ha un nome fatto di parole, ogni div o
   span con `onclick` è un tasto (o ha dentro un tasto vero che fa lo
   stesso), ci sono le zone main e nav. E il giro non deve rompersi da
   nessuna parte: un passo rotto adesso si dice (vedi `schermate.js`).
3. **Il contrasto**: `--ink-faint` e il testo sui tasti oro, nei due temi; e
   ogni testo a schermo, colori composti salendo dai genitori. Sui fondi
   sfumati o con un'immagine (il cielo della Home, i tasti oro) si fotografa
   la schermata col testo reso trasparente e si legge il colore sotto ogni
   riga; chi esce bocciato si riguarda a schermata ferma, perché nel giro un
   foglio può essere ancora a metà della salita.
4. **Il dito**: nove punti intorno al centro di ogni tasto, a 320, 390 e 430
   px, devono rispondere a lui (o a un tasto vicino che fa la stessa cosa).
   Nelle mappe contano i tasti dello zoom e quello dell'avviso; i segnaposto
   no (ripetono tappe e alberghi che hanno i loro tasti negli elenchi), né i
   link della citazione. MapLibre arriva in locale col suo foglio di stile, e
   Esri risponde finto (`test/esri-finto.js`): senza il foglio i controlli
   non stanno nei loro angoli.
5. **`lang`** segue la lingua dell'app, anche cambiandola dal Profilo.
6. **Il fuoco nei fogli**, toccando come un dito: entra aprendo, torna al
   tasto di partenza chiudendo con la ✕, con Esc, toccando fuori e
   scegliendo da una tendina; tutti i fogli sono `role="dialog"` con un nome;
   Tab non esce dal foglio; Invio e spazio aprono un riquadro-tasto.
7. **I messaggi in basso**, con l'orologio della pagina: la durata, il tocco
   che chiude, `#annunci` per VoiceOver, i tasti principali scoperti (la
   Home, la giornata col + Aggiungi, un foglio alto quanto lo schermo, una
   conferma), il contrasto nei due temi.
8. **Riduci movimento** (`reducedMotion: 'reduce'` di Playwright): nessuna
   animazione o transizione più lunga di un millesimo di secondo, gli
   scorrimenti senza `smooth`, le mappe senza zoom animato.
9. **Niente testi troncati o sovrapposti** in cinque lingue, tutte le
   schermate a 320 e 430 px, le principali a 375: è la misura di
   `prova-traduzioni` (in `schermate.js`). Un tasto che galleggia sopra la
   pagina (in Time Table «↩ Annulla» e «＋ Aggiungi») copre quello che ci
   scorre sotto, come la barra in basso: non gli si sovrappone.

Mentre si misura, i messaggi in basso non arrivano (`toast` diventa muto in
quella pagina): passano, e la prova 7 guarda loro. Il nome «GeppGo»
accanto al logo resta fuori dal contrasto: è il logo, e WCAG non chiede
contrasto alle scritte di un logo.

`require('./prova-accessibilita').misura(page, {...})` misura una schermata
sola, per chi la sta sistemando.

Sul codice di prima (dab776f) la prova boccia sette gruppi su nove: il
Premium in italiano (11 frasi × 4 lingue) e le migliaia separate in spagnolo
e portoghese; 310 violazioni di axe (contrasto, `aria-label` sui div della
barra, tendine e campi senza nome); `--ink-faint` a 2,7:1, il bianco
sull'oro a 3,2:1 e 1230 testi sotto soglia; i bordi dei campi a 1,3:1;
1261 tasti piccoli; i fogli senza fuoco né nome; i messaggi di durata fissa;
le animazioni fatte da JavaScript. Restano veri solo i controlli che lo erano
già: il giro non si rompe, `lang` segue la lingua (c'era dalla miglioria 10),
niente testi tagliati.

## Installazione e link di Google Maps

```sh
node test/prova-installazione.js       # 35 controlli, in nove gruppi (circa 2 minuti)
node test/prova-installazione.js 3 6   # solo le icone e i link corti
npm run icone                          # rifà icona.svg e i PNG in icone/ dal logo
```

La miglioria 12. Google non si chiama mai: le regole della funzione
`link-mappe` (`supabase/functions/link-mappe/regole.mjs`) girano qui in Node
con un Google finto, che fa i rimandi veri (il link corto, Google Maps, la
pagina dei consensi europei), e la pagina parla con loro al posto della
funzione vera. Le nove domande:

1. **La regola del logo** in `CLAUDE.md`, scritta com'è stata chiesta, e
   niente più verde #006747.
2. **«© OpenStreetMap» su ogni mappa** (Home, viaggio, giornata, anteprima
   di un posto, mappine dei risultati), col link alla pagina dei diritti, a
   320 e 430 px: si vede tutta, e non tocca le aree da 44 px dei tasti sulla
   mappa e intorno (lo stesso dito di `prova-accessibilita`).
3. **Le icone**: quella per iPhone è un PNG 180×180 senza canale alfa;
   quelle del manifest sono PNG delle misure dichiarate; la maskable ha il
   logo tutto dentro il cerchio centrale dell'80%. E sono quelle del logo di
   adesso: la prova le ridisegna dalla testata (`fai-le-icone.js`) e le
   confronta con quelle nel repo, con un margine per i bordi sfumati. E git
   le prende: il `.gitignore` scarta i PNG delle schermate, e un'icona
   scartata sul disco c'è e sul sito no.
4. **Il manifest e i meta**: nome, start_url dentro lo scope, standalone, i
   colori della schermata d'apertura; i meta per iPhone; la barra di stato
   che segue il tema.
5. **Il tasto Condividi**: la mail di un albergo arriva al lettore delle
   prenotazioni; un posto condiviso da Google Maps (come lo manda Android:
   nome e link corto) arriva in Scopri › Cerca col posto; lo stesso col link
   nel campo «url» e col Comando di iPhone (`#testo=`); senza niente, l'app
   si apre normale.
6. **Il link corto con la pagina dei consensi**: il servizio prende
   l'indirizzo vero da «continue» (senza aprire la pagina dei consensi), e
   l'app ne ricava le coordinate giuste nei cinque punti dove si incolla un
   posto: luoghi, ricerca degli hotel, foglio dell'hotel, mail dell'hotel,
   tappe.
7. **Senza coordinate, col nome**: la ricerca di sempre trova il posto, e
   l'app dice che l'ha trovato col nome.
8. **I rifiuti, il tempo, il limite**: undici indirizzi che non sono di
   Google Maps rifiutati; un rimando che esce non viene seguito (la pagina di
   fuori non viene chiesta); Google lento: il servizio si ferma a 8 secondi;
   il limite di 30 richieste in 10 minuti. E nell'app le frasi giuste, mai
   il testo del server.
9. **Le lingue e le misure**: le frasi nuove in cinque lingue, a schermo
   nella lingua giusta, senza uscire dallo schermo da 320 a 430 px.

La ricerca finta risponde sia dal ponte degli indirizzi sia da Nominatim e
Photon diretti: quale delle due strade prende l'app dipende da com'è andata
prima (un ponte caduto si salta per un minuto), e una prova che finge una
strada sola diventa rossa per il motivo sbagliato.

Sul codice di prima (ad43299) la prova passa 13 controlli su 35: restano veri
solo quelli che lo erano già (il verde non c'era, l'SVG come icona della
scheda, git che prende le icone — allora erano SVG —, la mail condivisa,
l'avvio senza niente, il link lungo letto sul telefono, nessun errore in
pagina) e quelli sulle regole della funzione, che la controprova usa come
server. Ci mette una decina di minuti: sul codice vecchio ogni attesa arriva
fino in fondo.

## Tetti di spesa e mappa del viaggio

```sh
node test/prova-budget-mappa.js          # 66 controlli, in dieci gruppi
node test/prova-budget-mappa.js 1 6      # solo il tetto del gruppo e i due telefoni
psql -f test/supabase-prova-tetti.sql    # 17 controlli sul database (li lancia anche tutte.js)
```

La miglioria 13a. I gruppi 1, 2 e 6 girano col cloud finto di
`prova-cloud-personale` (due persone, tre telefoni), che fa anche il
guardiano dei tetti come il database vero: a chi non è admin rimette tetti e
ore della modifica com'erano, e lascia passare il resto. Le dieci domande:

1. **Il tetto del gruppo**: l'admin lo fissa dal foglio e arriva nel Budget
   del compagno; al compagno il foglio lo mostra spento, e forzando il campo
   non cambia niente; un viaggio mandato coi tetti cambiati passa col resto
   (il nome nuovo) ma col tetto di prima, e il telefono del compagno torna
   al tetto giusto (`tettiDalCloud`).
2. **Il tetto personale** va in `dati_personali` a nome di chi lo fissa, non
   sta nel viaggio, il compagno non lo vede, l'altro telefono dello stesso
   account lo riceve.
3. **I conti**: speso, resta, percentuale e quota al giorno per gruppo,
   persona e categoria, con le previste a parte e la spesa in attesa di
   cambio fuori; le stesse cifre a schermo; a viaggio finito niente quota al
   giorno; le cifre scritte a mano («1.500», «1 500», «1500,5»).
4. **Gli avvisi**: all'80% e al 100%, una volta per soglia, per gruppo,
   persona e categoria; le due soglie insieme fanno un avviso solo; un
   tetto nuovo le riarma; il tocco porta al Budget; banner senza permesso,
   notifica col permesso.
5. **La scheda in Home**: non c'è al 79%, c'è all'81% e porta al Budget,
   sparisce tornando sotto.
6. **Due telefoni e un compagno**: un tetto alzato su un telefono, quello
   del Cibo sull'altro, il nome e una spesa dal compagno, tutti senza rete;
   alla fine tutto insieme, uguale nel cloud e sui tre telefoni.
7. **La mappa**: tutte le tappe con la posizione (sciolte o nei gruppi, che
   contano anche l'albergo: vedi «Le mappe ordinate anche da lontano») e
   l'albergo; lo sfondo è quello di Esri (finto), col globo, con «Powered by
   Esri» e «© OpenStreetMap»; nel Giorno 1 i numeri 1, 2, 3 nell'ordine della giornata col
   colore del giorno e la linea; il filtro; l'albergo solo nelle notti in cui
   ci si dorme; la scheda del segnaposto, con la crocetta che si chiama
   «Chiudi» e risponde su 44 px, e «Apri la tappa» sulla tappa giusta; un
   tocco sul gruppo avvicina la mappa (il gruppo sta sopra la casetta
   dell'albergo, che prima lo copriva).
8. **200 tappe**: si apre in meno di 3 secondi, ci sono tutte, i segnaposto
   vicini si raccolgono, zoom e spostamenti senza blocchi da mezzo secondo.
   Ogni zoom si cronometra fino a pagina libera, con un messaggio vero e non
   col `setTimeout` dell'orologio finto, che da solo aspettava fino a 80 ms
   (vedi `DA-FARE.md`); i fotogrammi restano nei blocchi lunghi.
9. **Dove si trova**, a tocchi veri: dalla mappa della Home e da quella della
   giornata (1 tocco), da ✈️ Viaggio (2), dalla riga della Time Table nei
   giorni senza mappa; i tetti da ✈️ Viaggio. «Elenco» ha tutte le tappe,
   anche quella senza posizione, giorno per giorno, e apre la tappa.
10. **Lingue e schermi**: le frasi nuove nelle quattro lingue e tutte nel
    dizionario; cinque schermate in cinque lingue a 320, 390 e 430 px, nei
    due temi: niente italiano rimasto, niente fuori schermo o tagliato (la
    fila dei giorni scorre di lato apposta), axe senza violazioni gravi.

`supabase-prova-tetti.sql` tiene vere due promesse: il tetto di una persona
è suo (un compagno non lo vede e non lo cambia, la chiave deve dire lo stesso
viaggio della riga), e i tetti del gruppo li cambiano solo gli admin, ore
della modifica comprese, senza respingere il resto dell'aggiornamento di un
compagno.

Sul codice di prima (527b5c4) la prova passa 4 controlli su 29 (molti gruppi
si fermano al primo che manca): nessun avviso sotto l'80%, i due controlli
dei due telefoni — i tetti del gruppo viaggiano sui campi del viaggio, che
si univano già campo per campo, ed è voluto — e nessun errore in pagina. Il
controllo «il telefono del compagno torna al tetto giusto» fallisce anche
sul codice nuovo senza `tettiDalCloud`: il compagno resta col tetto suo.

## PDF dell'itinerario e calendario che si aggiorna

```sh
node test/prova-pdf-calendario.js          # 64 controlli, in nove gruppi (5–7 vogliono Postgres)
node test/prova-pdf-calendario.js 2 5      # solo il PDF e la funzione del calendario
psql -f test/supabase-prova-calendario.sql # 20 controlli sul database (li lancia anche tutte.js)
```

La miglioria 13b. Il PDF si apre qui in Node, senza librerie: gli oggetti,
i flussi compressi (zlib), il testo scritto coi caratteri di base (i byte di
WinAnsi tradotti in lettere), i link (`/URI`) e le immagini. Il cloud
dell'app è il cloud finto di `prova-budget-mappa`, con in più la tabella
`calendari` e le sue regole; il database e la funzione invece sono veri: un
database tutto suo (`geppgo_prova_calendario_<pid>`, che alla fine se ne va)
con lo schema di prima e la migrazione lanciata due volte, e le regole della
funzione (`supabase/functions/calendario/regole.mjs`) che leggono da lì con
`calendario_per_codice`, come fa la funzione pubblicata. Le nove domande:

1. **Dalla 13a**: una spesa che passa tre soglie insieme fa un avviso solo,
   che parte dalla più grave e dice le altre («Anche: …»), anche in inglese;
   i colori dei giorni tutti diversi fino al 21 sulla mappa del viaggio, e
   distinguibili (CIEDE2000 almeno 15, numero bianco a 4,5:1); la crocetta
   delle schede sulla mappa della Home e su quella della giornata risponde
   su 44 px e si chiama «Close» in inglese.
2. **Il PDF**: un PDF vero, con la copertina (nome, date, destinazione,
   compagni), i giorni, le tappe con l'ora, l'albergo della notte col
   check-in, gli spostamenti col mezzo e il tempo, i link a Google Maps
   toccabili; le opzioni (costi, note, biglietti) rispettate; i codici dei
   biglietti in nessun punto del file, nemmeno nei flussi compressi; le sole
   immagini sono righe di testo (un QR sarebbe un quadrato).
3. **Accenti e giapponese**: «Caffè Crème brûlée», «Œuvre d’art – 50 €» sono
   testo vero; il nome e l'indirizzo giapponesi sono nel PDF proprio come li
   disegna il telefono (lo stesso JPEG, byte per byte), e gli ideogrammi
   disegnati uno per volta sono pieni e diversi fra loro (un carattere che
   manca diventa un quadratino, uguale per tutti); il PDF pesa decine di KB.
4. **Il foglio Condividi**: «Condividi o salva» lo apre col file dentro il
   tocco (`navigator.userActivation`), il file è «Itinerario -
   Giappone.pdf», «Itinerary - …» in inglese, «Itinéraire - …» in francese;
   un nome con «/», «:» o virgolette diventa un nome di file valido; senza
   foglio Condividi si scarica col nome giusto.
5. **Il calendario**: dalla Home in due tocchi; «Crea il link» (il codice
   lo sceglie il database), «Aggiungi al calendario» è il webcal:// della
   funzione, «Copia il link» copia l'https, «Crea un link nuovo» spegne il
   vecchio, «Disattiva il link» dopo la conferma; il fuso della destinazione
   chiesto una volta e messo nel viaggio; la lingua del calendario che segue
   l'app; senza la tabella nel cloud il foglio lo dice piano e offre l'.ics.
   Poi la funzione col database: 200 e `text/calendar`, il file scritto come
   vuole iCalendar (CRLF, righe di 75 byte, eventi chiusi, UID e DTSTAMP,
   nessun UID doppio), gli eventi giusti, le 09:30 di Tokyo alle 00:30 UTC
   con «Local time» nella descrizione, posto, coordinate, link e
   promemoria, il volo senza ora e il check-in tutto il giorno, niente note e
   niente codici; senza fuso l'ora fluttuante, e il cambio dell'ora legale
   contato giusto; codice sbagliato, storto, spento, di chi è uscito: 404; il
   database giù: 503.
6. **Le modifiche**: la tappa spostata è lo stesso evento alla nuova ora,
   quella tolta sparisce, quella nuova compare una volta, il check-in
   diventato una tappa non resta anche come evento dell'albergo.
7. **Il database**: `supabase-prova-calendario.sql` sopra la migrazione
   lanciata due volte (nessuno legge, crea o cambia i codici di un altro, e
   da fuori la funzione non si chiama), e la migrazione è lo stesso testo
   che sta in fondo allo schema.
8. **Senza account** la voce resta «🗓️ Esporta nel calendario» e scarica
   subito il file .ics di sempre.
9. **Lingue e schermi**: le frasi nuove nelle quattro lingue; nove
   schermate (la scheda del viaggio, i fogli del PDF e del calendario nei
   loro stati) in cinque lingue a 320, 390 e 430 px, nei due temi: niente
   italiano rimasto, niente fuori schermo o tagliato, i tasti nuovi da 44
   px, axe senza violazioni gravi.

`supabase-prova-calendario.sql` tiene vere le promesse del database: il
codice lo sceglie il database, ognuno vede e crea solo i suoi link e solo
per un viaggio di cui fa parte, uno per persona e per viaggio, della riga si
cambia solo la lingua; `calendario_per_codice` risponde solo a un codice
giusto, acceso, di chi è ancora nel viaggio (anche se la riga fosse rimasta),
e con la chiave pubblica non si chiama.

Sul codice di prima (475e8f7) la prova passa 1 controllo su 17 (molti gruppi
si fermano al primo che manca): resta vero solo «nessun errore nelle
pagine». Gli altri cadono per il motivo giusto: tre avvisi per una spesa
sola invece di uno, otto colori (il giorno 9 uguale al giorno 1, CIEDE2000
0), la crocetta «Close popup» che non risponde su 44 px e, nella mappa della
giornata, «ore 09:30» anche in inglese; nessun PDF, nessun foglio del
calendario, nessuna funzione e nessuna migrazione; e nella scheda del
viaggio la voce del calendario che non passa da `apriCalendario`.

## Lo stile (Layout 1)

```sh
node test/prova-stile.js          # le 10 prove (8 e 9 da sole fanno metà del tempo)
node test/prova-stile.js 3 7      # solo le prove 3 e 7
APP_URL=file:///percorso/di/un-altra-copia.html node test/prova-stile.js
```

Le regole della sezione «Stile» di `CLAUDE.md`, guardate sull'app vera. Le
schermate sono quelle del giro di `schermate.js` (tutte quelle di
`MAPPA_APP`, con le finestre); con `APP_URL` la prova guarda un'altra copia
dell'app, anche nelle domande sul foglio di stile e nella misura della
prima schermata, ed è così che si fa la controprova. Le dieci domande:

1. **Le grandezze del testo**: nel foglio di stile e negli `style=""` ogni
   `font-size` è una variabile della scala; la scala è 12, 13, 15, 17, 22 e
   32 px; a schermo, schermata per schermata, solo quelle (più il nome della
   città nel cielo), e niente sotto i 12 px. I campi da scrivere (input e
   textarea) almeno a 16 px, se no iPhone ingrandisce la pagina a ogni
   tocco; le tendine no, perché il tocco lo prende il foglio di scelta
   dell'app.
2. **Colori, spazi, raggi e ombre** scritti a mano solo dove c'è un motivo
   (il cielo, il logo e la schermata d'apertura, le illustrazioni, le
   maschere, la stampa); nessun doppione fra le variabili, e quelle tolte
   (`--blue`, `--brown`, le vecchie ombre e i vecchi raggi) non tornano.
3. **I tasti**: ognuno è di un tipo della Layout 1 (principale, secondario,
   terziario, eliminazione, pillola, controllo a schede, giorno, riga di
   elenco, crocetta) o di un'eccezione dichiarata (la barra in basso e
   quella in alto, la mappa, il cielo della Home, le schede che si toccano,
   la pubblicità…); nessun comando fatto di sola icona, di sola emoji o di
   un carattere solo, tranne la crocetta, la barra in basso e la mappa;
   un'emoji in un comando solo se è contenuto (le categorie delle spese, il
   meteo); le classi dei tasti di prima non ci sono più.
4. **Il selettore dei giorni** è lo stesso in Home, Time Table e Hotel, con
   le stesse misure, e quelli di prima (`hh-day`, `day-chip`) non ci sono
   più.
5. **I fogli**: in sedici fogli l'azione principale sta in fondo e si vede
   senza scorrere, a 320×568 e a 390×844.
6. **Il cielo solo in Home** (le altre schermate hanno il fondo panna
   pulito), e nella barra in alto un tasto del tema solo (dalla Layout 1b;
   nella Layout 1 non c'era), con «Tema scuro» anche nel Profilo.
7. **La Time Table**: «Scorri con un dito» la prima volta, dentro la Time
   Table sotto i giorni, senza coprire i titoli; chiusa la Time Table non
   resta; riaprendo l'app non torna. «Annulla» non c'è finché non si sposta
   qualcosa, poi compare senza coprire altri tasti e dopo qualche secondo se
   ne va.
8. **Accessibilità e misure**: axe senza violazioni gravi, i contrasti e i
   tasti da 44 px (le misure di `prova-accessibilita`) sulle schermate
   principali nei due temi; niente testi tagliati, sovrapposti o fuori
   dallo schermo da 320 a 430 px, in cinque lingue e due temi.
9. **La testa leggera**: in testa solo lo stile della schermata d'apertura,
   il resto subito dopo di lei e prima dell'app; con la rete finta di
   `rete-finta.js` (400 kbps, 400 ms) la prima schermata arriva in meno del
   70% del tempo di prima (1400 ms, mediana di tre avvii).
10. **L'.ics**: passa dal foglio Condividi (un file `text/calendar`), anche
    dal tasto della scheda del viaggio; gli UID sono gli stessi a ogni
    esportazione (`tappa-<id>@<viaggio>.geppgo`), così reimportato non
    raddoppia; e senza le note.

Sul codice di prima (`main` ae98355) la prova passa 7 controlli su 36, e
quelli che passano sono quelli che devono passare: le misure della 8, che
vengono dalla miglioria 11 (axe, contrasti, 44 px, testi interi), il
suggerimento che non resta fuori dalla Time Table (non compariva proprio) e
nessun errore in pagina. Gli altri cadono per il motivo giusto: 607
grandezze del testo scritte a mano e 1897 testi fuori scala a schermo, 383
sotto i 12 px, la ricerca di Scopri a 15,2 px e il campo del codice a 12; colori, spazi, raggi e ombre scritti a mano e otto doppioni
fra le variabili (`--green` uguale a `--blue`…); 715 tasti di famiglie
vecchie, emoji in 268 comandi, i tondini di sola emoji nel menu della tappa;
nessun selettore dei giorni comune; i fogli senza il piede fisso; la
sfumatura del cielo in sette schermate e il tasto del tema in alto;
«Scorri con un dito» che non compare e «Annulla» sempre lì; 163,6 KB di
stile in testa e la prima schermata a 1400 ms; l'.ics senza il foglio
Condividi.

## Il carattere (Layout 1b)

```sh
node test/prova-carattere.js        # le 7 prove (la 7 da sola fa metà del tempo)
node test/prova-carattere.js 2 6    # solo le prove 2 e 6
APP_URL=file:///percorso/di/un-altra-copia.html node test/prova-carattere.js
```

Le domande, una per prova:

1. **Il tema in alto**: il tondo luna/sole sta nella barra in alto, fra il
   GPS e il Profilo, e si tocca su 44×44; toccato, passa al tema scuro e se
   lo ricorda, e diventa il sole; ritoccato torna; «Tema scuro» c'è ancora
   nel Profilo, e accendendolo lì anche il tondo cambia; c'è anche senza un
   viaggio, col nome nelle cinque lingue.
2. **Dove si apre il Programma**: viaggio passato e futuro alle 21:40, dopo
   una Home scorsa fino in fondo: in cima, con la testata e la prima tappa a
   vista; «Mostra le ore prima» rimette le 06:00; oggi alle 14:30 sulla
   prossima tappa e alle 10:30 su quella in corso, appena sotto la testata
   ferma in alto; oggi a giornata finita in cima; un altro giorno scelto (con
   l'avviso della pioggia sopra) in cima, con la data e i giorni a vista;
   col fuso di Roma «oggi» è oggi (all'1:30 il giorno nuovo, alle 10:30 la
   riga di adesso sul giorno giusto).
3. **Lo scelto d'oro**: il giorno scelto in Home e nel Programma è d'oro
   con la scritta d'inchiostro; nei controlli a schede (Spese, Budget,
   Saldi) la scheda scelta è bianca con la scritta oro; contrasti a norma;
   la barra in basso resta d'inchiostro. Nei due temi.
4. **Beige e oro**: ogni tasto secondario visibile in nove schermate è
   beige col bordo leggero, con la scritta a norma (sul cielo scuro della
   Home i tasti di vetro non contano); le schede del totale e del Budget
   sono d'oro, e ogni scritta che ci sta dentro arriva a 4,5:1 (3:1 le
   grandi) sul suo fondo vero. Nei due temi.
5. **Le icone a due toni**: ogni icona dentro un comando, in nove
   schermate e due temi, ha il suo tratto d'oro (tranne i segni puri e
   quelle d'avviso o d'eliminazione, e dove il fondo è già d'oro); anche la
   barra in basso; nessuna emoji nei comandi; e l'icona di «Naviga la
   giornata», fotografata, ha davvero pixel d'oro e d'inchiostro.
6. **Il respiro**: 24–32 px fra le sezioni di Home, Programma, Spese e
   Budget, 0–12 fra le cose dello stesso gruppo, misurati dal vero.
7. **Accessibilità e misure**: axe e contrasti sulle dieci schermate
   toccate nei due temi; niente fuori dallo schermo, tagliato o sovrapposto
   da 320 a 430 px in cinque lingue e due temi, barra in alto compresa; lo
   stile in testa sotto i 4 KB.

Sul codice di prima (`main` 37f0583, la Layout 1) le prove da 1 a 6 passano
3 controlli su 20, quelli che devono passare: la barra in basso
d'inchiostro, nessuna emoji nei comandi (lo era già dalla Layout 1) e
nessun errore in pagina. Gli altri cadono per il motivo giusto: il tondo
del tema non c'è; il Programma si apre scorso di 695 px su 1187 senza
testata, e col fuso di Roma all'1:30 apre il giorno vecchio e alle 10:30
non mette la riga di adesso; il giorno scelto e la scheda scelta sono
d'inchiostro; i secondari bianchi e le schede del totale e del Budget
bianche; nessuna icona ha il tratto d'oro (0 pixel d'oro nella foto); fra
«Fra poco» e i giorni 16 px, fra la valigia e «Fra poco» 12. La 7 sul
codice di prima non è stata rifatta: misura quello che la Layout 1 già
garantiva (è la prova 8 di `prova-stile`, verde su `main`) e lo stile in
testa, che era già 3,6 KB.


## La navigazione (Layout 2)

```sh
node test/prova-navigazione.js        # le 9 prove
node test/prova-navigazione.js 4 6    # solo le prove 4 e 6
APP_URL=file:///percorso/di/un-altra-copia.html node test/prova-navigazione.js
```

La prova 4 pretende i caratteri veri: in locale serve `CARATTERI_GOOGLE`
(vedi «I caratteri veri, come su GitHub»), se no dice che non sono caricati
e fallisce. Le domande, una per prova:

1. **I plurali**: in inglese, nel Programma, una tappa per una persona
   dice «1 person» e due «2 people»; le frasi col numero sistemate (giorni,
   righe, luoghi, persone) sono giuste con 0, 1, 2 e 5 nelle cinque lingue,
   lo zero francese al singolare; nel codice passano da `tp()`, non più da
   `tv()`; il Profilo dice «1 day».
2. **Il cielo in cima a tutte le schermate**: undici scene (sole, nuvole,
   pioggia, neve, temporale, nebbia, notte...) nei due temi; il cielo
   grande con la città solo in Home; sulle altre schermate la sfumatura
   segue tempo, ora e tema e finisce nel panna; ogni scritta che ci sta
   sopra senza un fondo suo arriva a 4,5:1 (3:1 se grande), misurata due
   volte: col conto della sfumatura e coi pixel della foto. La testata del
   Programma è trasparente al suo posto e panna quando resta ferma in alto.
   E con le scritte nascoste per un attimo (come fa la prova dei contrasti
   per fotografare il fondo) il conto delle tinte non riparte: sul codice
   di prima del 14 dicembre 2026 le cinque scritte della testata restavano
   d'inchiostro su un fondo nero (prova-stile 8, «a raccolta», su GitHub).
3. **Il menu dei viaggi**: il gruppo del viaggio aperto, col suo nome come
   titolo, fra l'elenco e «Aggiungi viaggio»; le cinque azioni (A raccolta,
   Bagagli, Compagni, Condividi, Viaggio) con icona a due toni e parola,
   beige, almeno 44×44, e ognuna apre la sua finestra col cassetto chiuso;
   in Home non ci sono più, «Cosa cerchi qui intorno?» è largo quanto la
   riga, la scheda «Prepara la valigia» c'è nei giorni giusti; senza un
   viaggio aperto il gruppo non c'è.
4. **La barra in basso**: cinque voci con la parola sotto, intere da 320 a
   430 px (sei larghezze) in cinque lingue, almeno a 12 px, coi caratteri
   veri; dove nella pillola non ci stanno la barra prende tutta la
   larghezza, e così ci stanno sempre: dalla Layout 3 il francese dice
   «Accueil» e «Agenda», e la barra che scorre in una lingua qualsiasi è un
   errore; ogni voce apre la sua schermata, la scelta ha `aria-current` e il
   tondo d'inchiostro, i tasti sono da 44×44.
5. **«Programma» ovunque**: titolo e voce della barra uguali nelle cinque
   lingue (Programma, Schedule, Programa, Agenda, Roteiro); nessun testo a
   schermo, nessuna frase del codice (`tv`, `tp`, `toast`), nessuna voce del
   dizionario e di `MAPPA_APP` che dica ancora «Time Table».
6. **Prenotazioni**: le schede Biglietti e Hotel; si apre su Biglietti se
   c'è un biglietto oggi o nelle prossime 24 ore (anche domani sera), se no
   sull'ultima scheda scelta; i vecchi percorsi (`go('hotels')`, la mail
   dell'hotel, «Prenotazione dalla mail», il nuovo biglietto) aprono la
   scheda giusta, e «Portami qui» dentro Hotel funziona.
7. **Identifica**: due tocchi con una voce scritta (Scopri › «Identifica»),
   e da lì si torna con «Scopri»; la prova misura anche la quarta scheda in
   Scopri, da 320 px in cinque lingue, e dice che non ci starebbe.
8. **I vecchi indirizzi e le notifiche**: `#hotel`, `#biglietti`,
   `#identifica`, `#timetable` e gli altri, all'avvio e cambiando
   l'indirizzo con l'app aperta, portano al posto nuovo; il tocco su una
   notifica (miglioria 9) apre la schermata nuova.
9. **Il resto**: `MAPPA_APP` dice i percorsi nuovi e non più quelli vecchi,
   e l'assistente riceve la voce giusta chiedendo in cinque lingue; axe senza
   violazioni gravi sulle schermate nuove nei due temi; niente fuori dallo
   schermo da 320 a 430 px.

Sul codice di prima (`main` fc93dba, la Layout 1b) passano 7 controlli su 45
(le prove che si fermano prima ne contano meno dei 64 di adesso), quelli che
devono: «2 people» e le abbreviazioni delle altre lingue, che erano già
giuste; il cielo grande solo in Home; la scheda «Prepara la valigia»; le
notifiche, che portano dove portavano (la tappa nel Programma, il tetto in
Spese › Budget); nessun errore in pagina. Gli altri cadono per il motivo
giusto: «1 people», «IN 1 DAYS», «1 days»; nessuna sfumatura sulle pagine; il
gruppo nel menu dei viaggi non c'è e in Home ci sono ancora i tasti; la barra
senza parole; «Time Table» nel titolo, a schermo e nel dizionario;
Prenotazioni e la riga «Identifica» non ci sono; i vecchi indirizzi restano
in Home; `MAPPA_APP` racconta i percorsi di prima. I controlli che dipendono
da una misura (le scritte sul cielo, lo stesso cielo dappertutto, il gruppo
che sparisce senza viaggio) pretendono di aver avuto qualcosa da misurare:
la prima controprova ne dava cinque per buoni sul codice di prima, solo
perché lì il cielo e il gruppo non c'erano.

## Gli schermi grandi (Layout 3)

```sh
node test/prova-schermi-grandi.js        # le 10 prove
node test/prova-schermi-grandi.js 4 7    # solo le prove 4 e 7
APP_URL=file:///percorso/di/un-altra-copia.html node test/prova-schermi-grandi.js
```

Le misure sono quelle del Passo 1: Split View (385), l'esterno del Duo
(466 × 678), l'interno in verticale (670 × 870) e in orizzontale
(950 × 585), l'iPad (1024 × 768) e il computer (1280 × 800). La prova 1
pretende i caratteri veri (`CARATTERI_GOOGLE`, come prova-navigazione). La 9
confronta le schermate con quelle della versione `b8a2eb5` (l'ultima prima
della Layout 3, presa con `git show`): serve la storia del repo, e per
questo `prove.yml` scarica tutto (`fetch-depth: 0`). Quando una modifica
futura cambierà apposta l'aspetto sul telefono, il riferimento va spostato
lì (`RIFERIMENTO` in cima alla prova). Le domande, una per prova:

1. **Il Passo 0**: in francese a 320 px la barra dice «Accueil» e «Agenda»,
   intere, e non scorre; il titolo del Programma è «Agenda»; le traduzioni
   confermate (Schedule / Programa / Agenda / Roteiro, Bookings / Reservas /
   Réservations / Reservas); nessuna frase francese chiama ancora la
   schermata «programme»; l'assistente riceve i nomi della barra in ogni
   lingua; in `CLAUDE.md` c'è la regola dei 2 e 3 tocchi.
2. **La copia che va online**: `fai-il-sito.js` la scrive in una cartella
   provvisoria; nella copia non resta un commento (JavaScript, CSS, HTML,
   le altre pagine e la service worker), nel file di lavoro sì; restano
   quelli di licenza, e dove un commento separava due pezzi resta uno
   spazio; i token degli script sono gli stessi, dizionari a parte; i
   dizionari, che lì sono tabelle, riletti sono quelli del file di lavoro,
   frase per frase, e uno fatto in un altro modo resta com'è; nel browser gli
   stessi fogli di stile e la stessa pagina, e l'app che parte e si usa
   senza errori; sei prove principali passano sulla copia (versione, barra,
   giornata, spese, annulla, prenotazioni); i KB compressi scendono di più
   del 15%; i flussi di GitHub la fanno, la provano e la pubblicano, e
   `_site/` non va nel repo.
3. **I margini sicuri**: nel foglio di stile nessuna forma abbreviata con
   il margine di sinistra o di destra, e nessun lato che prende quello
   dell'altro; poi Chromium finge la fotocamera da una parte sola (48 px,
   `Emulation.setSafeAreaInsetsOverride`) a 466, 670 e 950 px, a sinistra e
   a destra: niente ci finisce sotto (barra in alto, barra delle sezioni,
   pagina, Programma, un foglio), e l'altra parte non prende gli stessi 48
   px. Con la barra di lato, la fotocamera di sinistra la copre la barra.
4. **Niente fuori, niente tagliato**: le sei misure, cinque lingue, due
   temi, nove schermate per giro (Oggi, Programma, Scopri, Spese,
   Prenotazioni, Hotel, Profilo, il menu dei viaggi, un foglio): 540
   schermate, la misura delle altre prove (`MISURA`). È la più lunga.
5. **La barra**: di lato da 900 px e in orizzontale su uno schermo grande
   (850 × 600, 950 × 585), in basso sotto (anche l'iPad in verticale e un
   telefono in orizzontale); l'icona, la parola sotto, intera, a 12 px, 44
   × 44; ogni voce apre la sua schermata, toccandola; le parole intere di
   lato in cinque lingue; le soglie uguali nel foglio di stile e in
   JavaScript.
6. **I fogli**: a 670, 950, 1024 e 1280 px nove fogli (compresi meteo,
   scheda del viaggio e mappa del viaggio) sono schede al centro, larghe al
   massimo 560 px (la mappa 640), staccate dal fondo, con l'azione
   principale visibile e libera.
7. **Il Programma largo**: a 670, 950 e 1280 px due colonne, i giorni
   sopra, la mappa alta e ferma mentre la giornata scorre, «Aggiungi» sotto
   le tappe; un tocco vero su una tappa accende lei e il suo segnaposto (e
   la scheda del segnaposto con «Apri»), il secondo apre il menu, «Apri»
   pure; un tocco vero su un segnaposto accende la sua tappa e la porta a
   vista; con la tastiera il menu si apre subito; un giorno senza posizioni
   è una colonna al centro. A 390 px il Programma è quello di prima.
8. **Split View e l'esterno del Duo**: barra in basso, margini da 16,
   Programma a una colonna, fogli dal basso, ogni voce apre la sua
   schermata; e sotto i 700 px di altezza il cielo della Home è più basso,
   con «Fra poco» sopra la barra.
9. **Un iPhone normale**: a 390 × 844, nei due temi, otto schermate (Oggi,
   Programma, Scopri, Spese, Prenotazioni, il menu dei viaggi, un foglio, il
   menu della tappa) uguali a quelle di prima della Layout 3: si contano i
   pixel diversi, e più del 2 per mille è una differenza vera.
10. **axe e la testa leggera**: nessuna violazione grave, contrasti a norma
    e tasti da 44 sulle schermate larghe nei due temi; il CSS in testa sotto
    1,5 KB senza commenti, e senza le regole degli schermi grandi.

Sul codice di prima (`main` b8a2eb5, la Layout 2) passano 6 controlli su
18 (le prove che si fermano prima ne contano meno), quelli che devono: le
traduzioni di «Prenotazioni», che erano già quelle; la regola in
`CLAUDE.md` e il CSS in testa e senza forme abbreviate, che la prova legge
dal file di lavoro; le schermate del telefono, uguali a se stesse; nessun
errore in pagina. Gli altri cadono per il motivo giusto: «Aujourd'hui» e
«Programme» nella barra e nel titolo, venti frasi che dicono ancora
«programme»; niente margini sicuri di lato, niente barra laterale, niente
due colonne (le prove si fermano dove chiedono quello che non c'è); i
fogli larghi 893 px a 950; i contrasti delle ore nei giorni affiancati di
prima, a 1280. Su una copia dell'app di adesso con un solo ritocco
visibile sul telefono (le lettere della città in Home un po' più larghe),
la prova 9 boccia l'Oggi nei due temi e lascia passare le altre schermate.

### La copia che va online, e le prove su di lei

```sh
npm run sito                  # scrive _site/ (test/fai-il-sito.js)
APP_URL="file://$PWD/_site/Index%202.1.html" npm run test:app
```

È quello che fanno le parti «copia» di `prove.yml`, accanto alle altre, a
ogni modifica. Le prove leggono il file a cui punta `APP_URL`, e dalla stessa
cartella `sw.js`; quelle che guardano un commento (l'avviso accanto
all'interruttore della pubblicità) lo cercano nel file di lavoro, perché
nella copia non c'è. La batteria intera sulla copia, il 26 ottobre: tutte
verdi tranne le due che vogliono Postgres, saltate perché qui non
c'era (su GitHub il lavoro della copia ha il suo Postgres).

## Le anteprime di stile

### Le copertine del fotolibro (dicembre 2026)

```sh
node test/fai-le-copertine.js     # rifà la pagina
node test/prova-copertine.js      # e la prova
```

`anteprime/copertine.html` non è l'app: le copertine del fotolibro in sei
stili (il Manifesto in tre varianti e senza sagoma) e una doppia pagina,
coi dati di esempio del Giappone. Non esce in rete (caratteri del PDF del
libro e foto accanto alla pagina), quindi sta in `npm test`. A 320, 390 e
430 px: si apre senza errori, coi caratteri e tutte le foto; ogni
copertina è quadrata, intera e a tutta larghezza (viewBox 200 × 200, in
millimetri), la doppia pagina 400 × 200, la pagina non scorre di lato. A
390 anche la stampa: nessuna linea sotto il mezzo punto (0,18 mm), nessuna
scritta sotto gli 8 punti, una copertina per pagina di 20 × 20 cm; tutti
gli stili col nome sopra, la firma comune (il nome in Fraunces, la frase in
corsivo, il percorso d'oro tratteggiato), i crediti in fondo, niente Esri;
e che la pagina sia quella del generatore (si rifà da lì, non a mano).

### Le pagine dentro il libro (dicembre 2026)

```sh
node test/fai-gli-interni.js      # rifà la pagina
node test/prova-copertine.js      # la prova (il gruppo 7)
```

`anteprime/interni-libro.html`: per ognuno dei cinque stili delle copertine
(Mappa d'oro, Biglietto, Passaporto, Manifesto, La tua foto) la copertina e
due doppie pagine, il giorno 14 da Kyoto a Nara e una pagina di foto. Il
generatore prende copertine e pezzi da `fai-le-copertine.js` (che li
esporta: la sua pagina resta uguale byte per byte). Il gruppo 7 di
`prova-copertine`, a 320, 390 e 430 px: si apre senza errori, cinque stili
ognuno con la copertina quadrata (200 × 200) e due doppie pagine (400 ×
200), tutte le foto, la pagina non scorre di lato; a 390 nessuna linea
sotto il mezzo punto (contando i gruppi ingranditi o rimpiccioliti) e
nessuna scritta sotto i 7 punti (2,4 mm: la trama del Passaporto e i numeri
dei tagliandi), i crediti e niente Esri; e la pagina è quella del
generatore. Axe sulla pagina, a 390 e 1024 px: nessuna violazione.

### Le tre anteprime di novembre

```sh
node test/anteprime-dal-vivo.js              # controlli e pezzi di mappa
node test/anteprime-dal-vivo.js controlli    # solo i controlli
node test/anteprime-dal-vivo.js pezzi        # solo i pezzi di mappa
node test/anteprime-dal-vivo.js controlli luogo.html    # una pagina sola
ANTEPRIME_URL=https://87jg2gk7tn-bit.github.io/GeppGo/anteprime/ node test/anteprime-dal-vivo.js
```

**Non è una prova**: `npm test` non la lancia (non si chiama `prova-…`),
come `fonti-dal-vivo.js`. Le tre pagine di `anteprime/` (novembre 2026:
cosa sono sta in `DA-FARE.md`, «Anteprime di stile») hanno la mappa fatta
con le immagini di Esri e i caratteri di Google: senza rete non c'è niente
da guardare, e dalle prove in rete non si esce. Qui si esce apposta, perché
le pagine hanno solo dati di esempio e non parlano con nessun servizio di
GeppGo. Servono `unpkg.com`, `server.arcgisonline.com`,
`fonts.googleapis.com` e `fonts.gstatic.com`; dietro un proxy il browser
passa da `HTTPS_PROXY`. MapLibre disegna con WebGL: il browser parte con
le opzioni che glielo fanno fare col processore.

**I controlli**, per ogni pagina a 320, 360, 390 e 430 px: niente scorre di
lato; i tasti sono da 44 (tranne i collegamenti dentro una riga di testo,
nei crediti); la mappa c'è, ha chiesto dei pezzi e porta i diritti di Esri;
le foto sono arrivate tutte, anche quelle in fondo; nessun errore in
pagina. A 390 px anche:

- **i contrasti, sui pixel**. Le scritte stanno sopra foto, cielo e mappa,
  e il foglio di stile non sa che colore c'è dietro. Due foto dello
  schermo, con le lettere e senza: i punti che cambiano sono le lettere. Il
  colore della scritta è quello dichiarato, il fondo è il pixel vero, e
  conta il punto peggiore (tolto il 5% più basso, i bordi sfumati). Soglie
  delle WCAG: 4,5, e 3 per il testo grande. L'elenco delle scritte è
  `SCRITTE`, in cima: una scritta nuova va aggiunta lì;
- i collegamenti alle altre due anteprime, in fondo;
- nessuna scritta sotto i 12 px;
- **i tasti finti**: le voci che nell'anteprima non portano da nessuna
  parte lo dicono con un messaggio e la pagina resta dov'è (un
  collegamento vuoto la riportava in cima); «Oggi» riporta in cima;
  «Aggiungi al programma» fa vedere il posto aggiunto e un altro tocco lo
  toglie.

**I pezzi di mappa**: quante richieste a Esri costa aprire ogni pagina su
cinque schermi (ogni misura parte da un browser nuovo, con la memoria
vuota: è la prima apertura), quanto pesano, e quante ne aggiungono i gesti.
In fondo fa il conto con la soglia gratuita (`SOGLIA`, da ricontrollare
quando si sceglie il fornitore). Va rilanciata ogni volta che cambiano
l'inquadratura, l'inclinazione o `tileSize`: i numeri del 12 novembre
stanno in `DA-FARE.md`.

Controprova (12 novembre), su una copia delle pagine guastata apposta: una
riga larga 520 px, un tasto da 36, i diritti nascosti, una foto tolta, un
collegamento alle altre anteprime cancellato, una scritta a 11 px, due
scritte schiarite (1,57 e 3,47), i collegamenti vuoti lasciati liberi di
saltare in cima. Ogni controllo ha bocciato il suo guasto.

## Le correzioni dal telefono (novembre 2026)

```sh
node test/prova-iphone.js           # con WebKit, il motore di Safari
node test/prova-dal-telefono.js     # o solo alcune parti: node test/prova-dal-telefono.js 2 6
```

Oggi e la scheda della tappa viste su un iPhone vero. `prova-iphone` gira
con **WebKit** (`npx playwright install webkit`; su GitHub lo installa
`prove.yml`, e lì una prova saltata conta come sbagliata): la fila delle
schede di Oggi in Chromium scorreva e su iPhone no, e solo WebKit lo vede.
WebKit di Playwright tocca ma non trascina, quindi qui si prova dove va il
dito: in ogni punto della fila lo riceve la fila (margini compresi), niente
sopra di lei la rende intoccabile, c'è da scorrere, il tasto della
posizione e la citazione ricevono il loro tocco, un tocco vero su una
scheda la apre (iPhone 14 nei due temi, iPhone SE, iPad); e la mappa coi
tocchi fatti da `document.createTouch`: un dito non la muove, due sì. I
trascinamenti veri della fila li fa `prova-oggi` 4, in Chromium.

`prova-dal-telefono`, sei parti:

1. dietro la riga «in viaggio» nessun fondo pieno e nessun alone, e il
   cielo dietro pieno al 90% (sette tempi, due temi, 320, 390 e 430 px);
2. l'adesivo del giorno sulla riga dell'umore, intero e lontano dal meteo,
   con l'umore e l'adesivo più lunghi di ogni lingua; con un umore corto la
   riga dell'anteprima (32 px);
3. gli adesivi delle schede interi e sopra le schede (`elementFromPoint`
   lungo l'adesivo, dopo averlo reso toccabile), i numeri delle schede a
   vista, mai più di tre;
4. i nomi a capo solo fra le parole (ogni parola su una riga sola), tre
   righe al massimo, mai sotto i 12 px, senza l'indirizzo, col nome salvato
   intero; l'indirizzo breve nel foglietto e completo al tocco;
5. le foto che sono mappe, stemmi, schemi, loghi o SVG si scartano; il
   check-out mostra il colore e il letto, o la foto dell'albergo;
6. le foto nitide: un Wikimedia finto che sa quanto sono grandi gli
   originali, fa le miniature solo nei suoi gradini e solo più piccole
   (un'altra larghezza, o più grandi: errore, come quello vero) e le foto
   grandi quanto dice il nome. Dal 1° dicembre con la regola delle foto
   nitide: nessuna foto disegnata più larga dei suoi pixel divisi per la
   densità dello schermo (con `object-fit:cover` si conta la larghezza a
   cui è disegnata, non quella del riquadro), il gradino che serve alla
   copertina anche oltre i 1600 px, la stampa con lo scotch alla misura
   nitida per un originale troppo piccolo (al posto della copertina più
   bassa), il colore del tipo per uno minuscolo.

Controprova (29 novembre), sul codice di prima: `prova-iphone` 14/18 (la
fila intoccabile), `prova-mappe` 2 4/7 (la foto virata), e
`prova-dal-telefono` boccia la fascia, l'adesivo a capo, l'adesivo coperto
e la copertina con la miniatura da 320 px ingrandita due volte e mezzo.

## Le foto nitide su iPhone (dicembre 2026)

```sh
node test/prova-nitide.js           # con WebKit; o solo alcune parti: node test/prova-nitide.js 2 3
```

La copertina dei Giardini del Lussemburgo era sfocata sull'iPhone (la
diagnosi coi numeri sta in `DA-FARE.md`). La regola: una foto è nitida se
la larghezza a cui è disegnata, in punti, per il `devicePixelRatio` non
supera i pixel del file. `prova-nitide` gira in **WebKit** come un iPhone
(390 × 844, densità 3, tocco), con l'app in http dal server di
`rete-finta.js` e un **Wikimedia finto** (`wikimedia-finto.js`) che fa come
quello vero: le miniature solo nei suoi gradini (un'altra larghezza
risponde 400), mai più grandi dell'originale, da `upload` e da `thumb`
(coi parametri «utm_»), `Special:FilePath`, e l'API con misure, indirizzi,
foto intorno a un punto e autori. I pixel si leggono dal file arrivato,
decodificato di nuovo nella pagina:

1. Oggi: le schede-foto (la fila si scorre: le schede fuori dallo schermo
   arrivano quando ci si avvicina) e i tondi sulla mappa;
2. le copertine: la tappa dei Giardini salvata come miniatura di
   `thumb.wikimedia.org` chiede il gradino da 3840 ed è nitida; così una
   salvata col vecchio indirizzo da 400 px, una di Wikidata e una verticale
   (a cui basta 1280, anche quando la misura dell'originale si sa già
   prima che la copertina si disegni: `sizes` segue la proporzione);
   nessuna misura fuori dai gradini;
3. un originale troppo piccolo: la stampa con lo scotch alla sua misura
   nitida sopra il colore del tipo; uno minuscolo: il colore e l'icona;
4. le foto appiccicate della scheda e le miniature degli elenchi;
5. il fotolibro da sfogliare: le proprie foto, quella di un compagno (sul
   telefono solo la miniatura: si scarica intera, e resta), quella di
   Wikimedia;
6. nessun errore in pagina.

Il Wikimedia finto va posato **prima** che l'app parta (`apriPagina`
accetta `prima`, una funzione con la pagina): se arriva dopo, l'app ha già
chiesto, ha preso il silenzio per «senza rete» e per un minuto non richiede.
`prova-fotolibro-pdf` 8 fa la parte del PDF (la foto piena dei compagni,
mai la miniatura, il gradino di Wikimedia per i 300 dpi, l'avviso sui
pixel veri) e `prova-dal-telefono` 6 la regola in Chromium a 320, 390 e 430
px.

Controprova (1° dicembre), sul codice di prima (8683e0c): `prova-nitide`
4/16 (la copertina dei Giardini a 330 px disegnata larga 782 punti, 1280 al
posto di 3840, niente stampa, la miniatura da 480 nel libro),
`prova-dal-telefono` 6 2/5, `prova-fotolibro-pdf` 8 1/5 (il PDF fatto con
la miniatura del compagno, la foto di Wikimedia a 158 dpi, nessun avviso
sui pixel veri).

## Il fotolibro (novembre 2026)

```sh
node test/prova-fotolibro.js         # nove gruppi; o solo alcuni: node test/prova-fotolibro.js 3 6
node test/prova-fotolibro-pdf.js     # il PDF, sette gruppi (il 7 vuole WebKit)
psql -f test/supabase-prova-libri.sql   # 19 controlli sul database (li lancia anche tutte.js)
```

Il libro del viaggio (`CLAUDE.md`, «Il fotolibro»). Gli attrezzi comuni
stanno in `fotolibro-aiuti.js`: **nessuna prova parla col mondo vero**.
exifr e le sagome dei paesi (`world-atlas`) arrivano dai pacchetti
installati, come MapLibre dal recinto; Nominatim risponde il posto finto più
vicino (Fontana di Trevi, Colosseo, Duomo di Firenze) e si segna chi ha
chiesto cosa e in che lingua; l'elenco degli autori di Wikimedia risponde
«Zeta Fotografa, CC BY-SA 4.0». Le foto sono JPEG veri fatti col canvas, col
numero sopra, nel magazzino delle foto del viaggio (`semina`), e quelle
«del rullino» hanno il blocco EXIF di una fotocamera (`conExif`: la data
dello scatto e, se si vuole, la posizione).

`prova-fotolibro`, nove gruppi:

1. **l'impaginazione**: copertina con la foto più grande e orizzontale,
   percorso, una pagina per giorno con solo le sue foto, i numeri; i
   crediti solo se servono; una foto nuova fa nascere la sua pagina finché
   il libro è quello automatico;
2. **il limite gratuito**: un viaggio di 30 giorni sta in 20 pagine (la
   copertina non conta), la firma col logo solo sull'ultima; alla 21ª pagina
   il messaggio e «Scopri Premium»; col Premium pagine senza limite e
   niente firma; tornati al Gratis la sezione dice quante pagine togliere,
   il PDF non si fa, e le pagine del Premium si disegnano coi modelli di
   base;
3. **le modifiche**: modello, foto, didascalia, frase a mano, foglietto,
   titolo, copertina, sposta, togli, aggiungi, rifai da capo; e le sagome
   dei paesi che arrivano mentre si scrive non tolgono la casella (sul
   codice di prima 0 su 2: spariva, col fuoco e con le lettere);
4. **sfogliare**: le pagine girano col dito, coi tasti e con le frecce, due
   affiancate da 640 px, niente movimento con «Riduci movimento»; e chi
   aspetta le foto del libro (`libroMeglioInCorso`, `prova-nitide` 5) le
   aspetta tutte, anche quella la cui miniatura sta ancora arrivando (sul
   codice di prima l'insieme restava vuoto, e una volta su GitHub si è
   misurata la miniatura);
5. **i compagni e Wikimedia**: le loro foto coi nomi nei crediti, fuori
   persona per persona o foto per foto (rimettendo dentro una foto di chi
   era fuori tutto, torna solo quella); Wikimedia solo se si vuole, con
   l'autore;
6. **il rullino**: i giorni dalle date, il viaggio che nasce concluso, le
   tappe col nome dove le foto hanno la posizione (le foto vicine sono un
   posto solo), i luoghi scritti a mano dove non ce l'hanno, le originali
   intere sul telefono; le originali aggiunte a un viaggio vanno nel loro
   giorno; se lo spazio del telefono finisce ci si ferma e lo si dice;
7. **condividere**: col cloud finto, il libro parte con le chiavi del cloud,
   le originali alla qualità Alta, i libri dei compagni si sfogliano,
   l'admin ne toglie uno; senza la tabella il libro resta sul telefono e lo
   si dice;
8. **gli ingressi**: menu dei viaggi, scheda del viaggio, Oggi a viaggio
   finito, il riepilogo di un viaggio concluso, la Home senza viaggi e
   «Nuovo viaggio»;
9. **lingue e schermi**: cinque lingue a 320, 430 e 1024 px, niente fuori
   schermo, tasti da 44, axe e contrasto, anche nel tema scuro; e le parole
   scritte nella pagina (frase e foglietto) restano come sono con l'app in
   un'altra lingua: il traduttore dell'app passa anche dentro le caselle,
   e «Il percorso» scritto da chi usa l'app diventava «The route».

`prova-fotolibro-pdf` legge il file con un lettore piccolo (`leggiPdf`:
oggetti, flussi compressi, caratteri con la loro ToUnicode, pagine con le
scatole, testo, immagini disegnate, la tabella xref):

1. **le misure**: nei tre formati ogni pagina è il formato con 3 mm di
   abbondanza per lato (MediaBox e BleedBox) e il taglio a 3 mm (TrimBox);
   lo sfondo e la foto della copertina arrivano al bordo dell'abbondanza;
   ogni oggetto sta dove dice la tabella xref;
2. **i caratteri e il testo**: i cinque caratteri dentro il file, interi; il
   testo si legge (titolo, date spaziate, adesivo a mano, tappe, numeri,
   crediti); una riga in giapponese entra come immagine coi trasparenti a
   600 dpi, e nessuna lettera finisce nel glifo vuoto; i colori delle
   scritte hanno 4,5:1 sulla carta su cui stanno (3:1 quelle da 18 punti in
   su), e nessuna sta sopra una foto (tutti i modelli, le pagine che
   continuano un giorno, tre formati: a schermo le pagine sono disegni, e
   `prova-accessibilita` non le misura). Dagli interni nello stile della
   copertina (dicembre 2026) guarda anche le righe delle copertine e degli
   interni, i gruppi con la matrice e la carta di ogni stile: 576 scritte
   (prima 72, solo le vecchie `testo`); sul corsivo d'oro dell'anteprima
   (#9C7426) le note piccole delle tappe restano a 3,7:1 e la prova le
   boccia;
3. **le foto**: JPEG mai sopra i 300 dpi; la foto da 4000 × 3000 entra a
   300 dpi in copertina e nella pagina del giorno; quella da 600 × 450 non si
   ingrandisce, ed è quella che il foglio della stampa dice, con la pagina;
4. **le pagine bianche**: «Come sono», «Numero pari», «Multiplo di 4», le
   bianche prima dell'ultima, che resta quella con la firma;
5. **la firma** nella lingua dell'app («Créé avec GeppGo»), col logo, solo
   sull'ultima pagina, `/Lang fr`; col Premium niente; la pagina a tutta foto
   arriva all'abbondanza e non ha il numero;
6. **60 pagine e 200 foto** col Premium: si fa (8 secondi qui), nessun
   lavoro lungo sopra i 400 ms (prima si controlla che la misura funzioni:
   un lavoro lungo fatto apposta si deve vedere), la barra sale fino a 100,
   «Pagina 13 di 64 · foto 44 di 201», e «Scarica il PDF» consegna «Fotolibro
   - Lunga Italia.pdf», sano;
7. **con WebKit**, il motore di Safari: il libro coi suoi cinque caratteri e
   le foto, le pagine che girano, il PDF sano, il rullino con la data e la
   posizione dello scatto. Da `file://` WebKit non legge i file accanto
   alla pagina (i caratteri), quindi l'app si apre in http dal server di
   `rete-finta.js`, come sul sito, e senza service worker, che chiederebbe
   exifr alla CDN vera. Senza WebKit installato (`npx playwright install
   webkit`) il gruppo si salta, e su GitHub conta come sbagliato;
8. le foto alla risoluzione più alta che c'è (dicembre 2026): la foto di un
   compagno che sul telefono è solo una miniatura va nel PDF intera, dal
   cloud (un cloud finto quanto basta a `fotoPiena`); se non arriva il PDF
   si ferma e lo dice; quella di Wikimedia al gradino per i 300 dpi; e
   l'avviso dei 300 dpi sui pixel veri, prima e dopo il PDF.

`supabase-prova-libri.sql`: ognuno legge e scrive solo il suo libro, una
riga per persona e per viaggio; un compagno non vede un libro non
condiviso, non lo cambia, non ne fa uno a nome di un altro e non lo
cancella; un estraneo e la chiave pubblica niente; più di 256 KB no; l'admin
del viaggio toglie un libro condiviso, non uno privato; chi esce dal
viaggio non vede più i libri e il suo non è più condiviso
(`togli_dal_viaggio`), e non lo può riscrivere; i libri se ne vanno col
viaggio e con l'account.

Controprova (30 novembre): sul codice di prima le due prove si fermano al
primo passo (0/9 e 0/6: il libro non c'è). Le correzioni fatte durante il
lavoro hanno la loro: il numero della pagina sopra una foto a tutta pagina
e l'etichetta del giorno che continua sopra la foto (`prova-fotolibro-pdf`
2 e 5 le vedono), lo spazio del telefono finito chiamato «foto che non si
leggono» (`prova-fotolibro` 6), una foto di un compagno rimessa dentro che
si portava dietro tutte le altre sue (`prova-fotolibro` 5), le parole
scritte nella pagina tradotte dall'app (`prova-fotolibro` 9), e tre regole
del database indebolite una per volta (17/19 ciascuna).

### Le copertine nell'app, le scritte e le licenze delle foto (dicembre 2026)

```sh
node test/prova-copertine-libro.js       # otto gruppi; o solo alcuni: node test/prova-copertine-libro.js 3 5
node test/fai-le-sagome.js               # rifà dati/sagome-manifesto-N.json e anteprime/sagome.html
```

`prova-copertine-libro` usa il viaggio delle anteprime (`viaggio-copertine.js`:
Giappone, sei compagni, sei città, le foto di `anteprime/foto/`), e per il
PDF Poppler (`pdftoppm`, pacchetto poppler-utils: lo mette
`installa-i-browser.sh`; qui pdf.js non si installa, perché `npm install`
di un pacchetto nuovo riscarica anche SheetJS da cdn.sheetjs.com). Gli
otto gruppi:

1. Biglietto, Passaporto e Manifesto fatti dall'app accanto alle anteprime:
   le stesse scritte, lettera per lettera, e l'immagine a quadretti di 2 mm
   (3 punti per mm, la media del quadretto: il disegno delle lettere, che
   su GitHub è un po' diverso, e la grana non contano), al massimo l'1,5%
   di quadretti diversi (qui 0%). La Mappa d'oro: le stesse scritte, e
   titolo, frase, date, persone e rosa dei venti come nell'anteprima (al
   3%), il resto vicino (al 15%: le foto sulle città, che nell'anteprima
   stavano a mano, le sistema l'app). Se una copertina non va, la prova dice
   anche dove (in mm);
2. il PDF di ogni stile in ogni formato (20 × 20, A4, 28 × 21), disegnato
   da Poppler, accanto alla copertina a schermo (al 2%, qui al massimo
   0,3%); le scatole (3 mm di abbondanza, il taglio), i caratteri dentro,
   nessun tratto sotto il mezzo punto;
3. «La tua foto»: la foto dal libro, «Ingrandisci» e il dito, «In alto», la
   sfumatura (su una foto bianca l'oro chiaro a 4,5:1), l'avviso dei 300
   dpi (foto piccola, foto ingrandita troppo; quella che basta no);
4. Gratis e Premium: le etichette, il Biglietto scelto in prova disegnato
   come Mappa d'oro, il Premium che si apre toccando, i tre stili col
   Premium;
5. le sagome: la regola della scelta (la città nel nome, anche in un'altra
   lingua; un terzo delle notti; il paese; più paesi; il nome che cita
   altri posti; nessuna), il file che arriva solo col Manifesto, «Cambia la
   sagoma», «Nessuna sagoma», i colori;
6. le scritte: ognuna, in ogni pagina e in ogni stile, si cambia e torna
   com'era (216 in 8 pagine); l'umore e il biglietto con le tappe; dal
   foglio, con «Ripristina»; il viaggio non cambia; in inglese le parole di
   chi fa il libro restano;
7. le licenze: NC, ND, senza licenza e non libere mai mostrate e mai
   scaricate, CC BY-SA, CC0 e pubblico dominio sì; una foto che non viene
   da Wikimedia non si usa, e se era salvata se ne va all'avvio; i crediti con licenza,
   pagina e «modificata» in Oggi, nella scheda del posto e nel libro
   (`wikimedia-finto.js` risponde con la licenza di ogni file);
8. il foglio della copertina in cinque lingue, a 320, 430 e 1024 px: niente
   di lato, tasti da 44, axe e contrasti, niente rimasto in italiano, i nomi
   delle sagome nella lingua dell'app.

Controprova (5 dicembre): sul codice di prima la prova si ferma a ogni
gruppo (le funzioni non ci sono); la copertina che faceva l'app, accanto
alla Mappa d'oro dell'anteprima, aveva l'89,7% di quadretti diversi (ora
l'8,3%); e una foto NC in Oggi si vedeva e si scaricava (ora no). Le
correzioni fatte durante il lavoro hanno la loro: «Ripristina» che compariva
solo riaprendo il foglio (6), il libro aperto col Gratis che restava Gratis
dopo il passaggio al Premium (5, «Cambia la sagoma» non c'era).
`prova-posto` 4 ha un Commons finto che risponde come quello vero (una
pagina per file, col titolo, e la licenza): quello di prima rispondeva
senza titolo, e con le licenze la copertina restava senza foto.

### Le pagine dentro il libro nell'app, e le foto messe direttamente (dicembre 2026)

```sh
node test/prova-interni-libro.js         # sette gruppi; o solo alcuni: node test/prova-interni-libro.js 1 5
```

`prova-interni-libro` usa il viaggio dell'anteprima delle pagine dentro il
libro (`viaggio-interni.js`: il Giappone delle copertine col giorno 14 com'è
nell'anteprima, da Kyoto a Nara col treno delle 9:12 e cinque tappe, e le
foto delle doppie pagine con l'ora dello scatto). `libroInterni` fa il
libro con la copertina nello stile chiesto e le pagine dell'anteprima ai
loro numeri (26 e 27, 30 e 31). I sette gruppi:

1. le quattro pagine di ogni stile (l'apertura del giorno 14, la sua
   pagina, le due pagine di foto) accanto alle metà delle doppie pagine
   dell'anteprima, a quadretti di 2 mm come per le copertine: al massimo il
   4% di quadretti diversi (qui fra 0 e 2%), tranne l'apertura della Mappa
   d'oro (12%: la cartina mette le tappe dove sono), l'apertura del
   Manifesto (7%: il percorso del giorno lo traccia l'app) e la seconda
   pagina di foto del Manifesto (14%); e ogni pagina somiglia alla sua
   anteprima più che a quella di ogni altro stile (di almeno 5 punti: qui
   la più vicina degli altri è al 14%);
2. i tre formati e il PDF: nessuna scritta oltre 2 mm fuori dalla pagina
   (le cifre grandi del Manifesto scendono nella discesa del carattere, che
   le cifre non usano), nessun tratto sotto il mezzo punto, il PDF di
   Poppler accanto allo schermo pagina per pagina (al 3%: qui, con Poppler
   24.02, al massimo lo 0,25%; su GitHub, con la 26.01, l'apertura del
   Manifesto col suo percorso tratteggiato arriva al 2,03%), le scatole;
3. Gratis e Premium: col Gratis Biglietto, Passaporto e Manifesto
   disegnano le pagine dentro uguali alla Mappa d'oro (lo stesso SVG, tolti
   i numeri dei filtri), col Premium le loro; La tua foto resta sua; una
   pagina di quattro foto col Gratis come una di due;
4. l'impaginazione col Premium e col Gratis (ogni giorno con la sua
   apertura davanti, i giorni tutti e in ordine, quelli senza foto insieme
   al massimo tre, le 20 pagine), il libro appena nato che non si rifà alla
   prossima apertura, quello automatico di prima che si rifà con le
   aperture, quello cambiato a mano che resta (con la testa del giorno) e
   «Aggiungi l'apertura del giorno», la foto dell'apertura che passa di
   fronte cambiando stile e torna, e tutte le pagine in tutti gli stili
   senza «undefined» o «NaN» (anche un giorno senza tappe);
5. le foto messe direttamente, toccando come un dito (Playwright prende il
   file al posto del telefono, `filechooser`): «Dal rullino» nella pagina
   (la pagina da una foto passa a «Due foto», la foto resta intera sul
   telefono e senza data va nel giorno della pagina), «Scatta una foto»
   (`capture="environment"`; a pagina piena la foto resta nel viaggio, nel
   giorno dello scatto letto da exifr, e il messaggio lo dice), «Scegli una
   foto» (la nuova prende il posto di quella toccata), un file che non è
   un'immagine, «Le foto» (la foto va nella pagina del suo giorno), il
   Premium fino a «Sei foto» e «A tutta pagina» che resta sua, e un libro
   ancora automatico che la prende da solo;
6. i fogli dell'apertura, della pagina e della scelta delle foto in cinque
   lingue, a 320, 430 e 1024 px: niente di lato o tagliato, tasti da 44,
   axe e contrasti, niente rimasto in italiano; e le pagine dei cinque
   stili in quattro lingue senza le parole che l'app scrive in italiano
   (le note delle tappe restano di chi le ha scritte);
7. i colori dalla foto di copertina di «La tua foto» (14 dicembre): tre
   foto dai colori noti (il mare con la barca rossa, il bosco con le foglie
   arancio, una grigia); le tinte del cielo e degli adesivi entro 15°, o
   quelle dell'anteprima se la foto non ne ha; l'occhiello d'oro scuro
   misurato sui pixel della pagina disegnata, a sinistra delle lettere
   all'altezza della loro cima, a 4,5:1 sul cielo dell'apertura e sulla
   striscia delle foto; il cielo in cima è il colore calcolato; inchiostro
   sugli adesivi a 4,5:1; saturazioni da stampa; il PDF fatto subito ha già
   i colori; un libro automatico li prende all'apertura, li salva e resta
   automatico; scegliendo un'altra foto dal libro cambiano. Il viaggio
   dell'anteprima porta nella copertina i colori scelti a mano
   dell'anteprima, perché 1 e 2 la confrontino con lei. Controprova: sul
   codice di prima la prova si ferma (i colori non si calcolano).

Controprova (7 dicembre), col codice di prima (`APP_URL` sul file di
`main`): 15 controlli su 17 falliscono. Le pagine di prima accanto
all'anteprima avevano dal 45 al 100% di quadretti diversi (la Mappa d'oro
il 49%, ora l'8%), nessuna apertura, il libro appena nato che si rifaceva
alla prima occasione, e le foto messe direttamente non c'erano. Passano
solo i due controlli del Gratis che danno lo stesso disegno prima e dopo
(le copertine del Premium col Gratis erano già la Mappa d'oro).

### Il recupero della password e gli errori delle email (dicembre 2026)

```sh
node test/prova-recupero.js        # sei gruppi; o solo alcuni: node test/prova-recupero.js 1 4
```

supabase-js è quello vero, la stessa versione dell'app (dal pacchetto
installato): legge le risposte e fa gli errori, con codice e stato, come sul
telefono. Finto è il servizio (GoTrue), che risponde come quello vero, con
l'intestazione della versione dell'API; il canale in tempo reale non si
collega. I gruppi:

1. ogni errore dell'invio ha la sua frase, nelle cinque lingue: servizio
   email che non arriva all'indirizzo (`email_address_not_authorized`),
   invio fallito, limite (un'ora), richiesta ripetuta (i secondi), troppe
   richieste, email non valida, servizio giù, rete;
2. in console resta il perché intero;
3. un'email senza account non si distingue da un invio riuscito (anche con
   `user_not_found`);
4. il codice a 6 cifre: invio col ritorno all'indirizzo pubblico, verifica,
   «Nuova password» obbligatorio, password salvata e uscita dagli altri
   dispositivi, poi fuori e dentro con la password nuova;
5. il link della mail: dentro, il foglio obbligatorio, la password salvata;
6. il link d'accesso e la conferma della registrazione: gli stessi errori,
   e l'email senza account come un invio riuscito.

Controprova (6 dicembre): sul codice di prima 0 su 6 («Questa email non
sembra valida» per il servizio email, «aspetta un minuto» per il limite di
un'ora, un errore per l'email senza account nel link d'accesso).

### Dentro finché non si esce (dicembre 2026)

```sh
node test/prova-sessione.js        # sette gruppi, in WebKit; o solo alcuni: node test/prova-sessione.js 1 3
```

WebKit fa l'iPhone (390 × 844, densità 3, il tocco); supabase-js è quello
vero, finto il server delle sessioni, che al rinnovo risponde come gli si
chiede: bene, senza rete, dopo 20 secondi, 500, 520, 429, la pagina di una
rete d'albergo (403 in HTML) o il no chiaro (400 `refresh_token_not_found`).
I gruppi girano insieme (circa due minuti: supabase-js riprova il rinnovo per
mezzo minuto prima di arrendersi, e ogni gruppo lo aspetta, perché è lì che
il codice di prima mostrava l'accesso):

1. riaperta col biglietto scaduto e il rinnovo che non riesce nei sei modi:
   dentro, con l'account e i viaggi, la sessione nel telefono; tornata la
   rete, il rinnovo riprova da solo e il cloud riparte;
2. col no chiaro la schermata di accesso, col perché e l'email scritta;
3. ricaricata a metà del libro: dentro, il libro alla stessa pagina, con la
   scritta appena cambiata;
4. chiusa da iPhone senza preavviso (la memoria del telefono presa un attimo
   dopo l'ultima lettera, e un telefono nuovo che riparte da lì): lo stesso;
5. in sottofondo per più di un'ora, al ritorno 429, rete d'albergo, 500 o
   rete giù: dentro, col libro aperto;
6. «Esci» mentre il rinnovo aspetta: fuori subito, senza il messaggio della
   sessione scaduta;
7. nessun errore in pagina.

Controprova (6 dicembre): sul codice di prima 4 su 12 — l'accesso in tutti
e sei i modi di 1 (col 429 e la rete d'albergo la sessione tolta proprio dal
telefono), in 3, 4 e 5, il libro chiuso e la scritta persa, «Esci» che
aspettava mezzo minuto.

### Il fotolibro con 200 foto, e la memoria (dicembre 2026)

```sh
node test/prova-libro-memoria.js   # circa quattro minuti; LIBRO_FOTO=50 per una prova corta
```

200 foto da 12 milioni di pixel (2,5 MB, tutte diverse) col percorso vero
«Crea un fotolibro dalle tue foto», le pagine per tutte, la griglia scorsa,
il libro sfogliato, il PDF. La memoria dei processi della pagina e del
disegno, dal sistema, quattro volte al secondo, in Chromium, con la pulizia
della memoria (garbage collector) una volta al secondo: si misura quello che
l'app tiene vivo, non quanto il motore aspetta a buttare (il perché nel file).
WebKit su Linux no: tiene la memoria anche quando non serve, e la misura
cresce comunque. E con l'avviso della memoria che scarseggia («critical»,
una volta al secondo insieme alla pulizia): è quello che iOS manda prima di
chiudere una pagina, e il motore butta le immagini decodificate che tiene
da parte (in Chromium fino a 128 MB). Dagli interni nello stile della
copertina (dicembre 2026), con le foto a schermo più grandi, quella scorta
portava lo sfogliare a 555 MB e il PDF a 640; con l'avviso 347 e 420 (il
codice di prima 292 e 370), e il codice di prima delle correzioni della
memoria (7fcdd14) arriva comunque a 1,3 GB. Il limite: 600 MB. Poi, dentro l'app: una foto piena letta
per volta sfogliando, mai oltre 2160 px a schermo, le tele lasciate piene
mai oltre 64 MB.

Controprova (6 dicembre): sul codice di prima importare le foto arrivava a
2 GB, sfogliare a 2,1 e il PDF a 2,2 (ora 410-535 MB).

## Gli alloggi (dicembre 2026)

```sh
node test/prova-alloggi.js        # tredici gruppi; o solo alcuni: node test/prova-alloggi.js 2 6
```

Il viaggio è a Milano, otto giorni e sette notti. Finti la ricerca degli
indirizzi («via roma N» è una casa, «hotel sakura» un albergo, per Photon e
per Nominatim; all'indietro Via Dante col numero che viene dal punto), la funzione dei link corti
(ridà un link lungo con le coordinate) e jsPDF dal pacchetto installato;
MapLibre lo serve il recinto, ed Esri risponde finto. I gruppi:

1. dal Programma, «+ Aggiungi › Alloggio», uno per ognuno dei sette tipi,
   col nome e senza, con la via cercata, col link corto e col punto sulla
   mappa: il nome mostrato («Casa · Via Roma 12»), la posizione, il
   check-in e il check-out nel Programma;
2. le notti: di seguito, la notte occupata con «Lascia» (niente, o le
   notti libere anche in due pezzi) e «Sostituisci» (l'altro si accorcia o
   si divide), il costo che diventa la spesa «Alloggio»;
3. «Rientro all'alloggio»: alla casa di quella notte; senza alloggio la
   proposta, e il rientro dopo il salvataggio;
4. gli hotel di prima: niente riscritto, di tipo Hotel, cambiati senza
   perdere niente (il codice, l'ora spostata a mano, il rientro); i vecchi
   indirizzi aprono Alloggi;
5. ovunque valeva l'hotel: Oggi, le mappe, i tempi e la partenza della
   giornata, la scheda del posto, il fotolibro, il PDF, il calendario (anche
   in inglese), e le parole dei tipi del calendario uguali a quelle dell'app;
6. due telefoni: ogni campo con la sua ora, lo stesso alloggio cambiato dai
   due, un alloggio che arriva senza perdere la spesa dell'altro, le tappe
   che non si doppiano (anche quella spostata di giorno da uno solo);
7. cinque lingue a 320, 390, 430 e 1024 px, axe sul foglio e sulla scheda;
8. un alloggio per notte anche da fuori: la mail di conferma su una notte
   occupata apre il foglio con la domanda, la lista dell'assistente lascia
   le notti a chi le aveva;
9. dalla Home: «+ Aggiungi» chiede «Cosa aggiungi?» («Nuova attività» o
   «Alloggio», sulla notte del giorno guardato), la scheda «Aggiungi la
   prima tappa» va dritta all'attività, cinque lingue a 320 e 390 px;
10. il tipo dalla mail: tredici casi in cinque lingue (il nome,
   l'assistente, le parole della mail; la tariffa B&B di un albergo e la
   catena «B&B Hotels» restano Hotel), l'anteprima con la tendina «Tipo»,
   Scopri › Importa › Prenotazione col tipo già scelto;
11. l'indirizzo a mano: dove la via non si trova compare «Indirizzo a
   mano», quello che si scrive va nel nome, nella via e nel check-in, la
   posizione resta il punto; riaperto c'è ancora, e con un punto nuovo
   resta (tolto, vale la via trovata); in inglese a 320 px, axe;
12. il tipo da un foglio di Excel (le celle incollate): dalla colonna
   «Tipo» o, se dice solo «Alloggio», dal nome; «Check-in» col solo
   indirizzo fa «Casa · Via Roma 12», nell'anteprima, nel check-in e nella
   spesa;
13. nessun errore in pagina.

Controprova (10 dicembre): sul codice di prima 2 su 11 (passano solo
«niente riscritto», che lì non c'era niente da riscrivere, e «nessun
errore»): il foglio non c'è, e Oggi mostra una casa senza nome come
«L'albergo: ». Il 14 dicembre, il gruppo 12 sul codice di prima: 2 su 5
(la casa non era nemmeno un alloggio, gli altri tutti Hotel).

## La ricerca degli indirizzi (dicembre 2026)

```sh
node test/prova-indirizzi.js      # dodici gruppi; o solo alcuni: node test/prova-indirizzi.js 3 5
node test/indirizzi-dal-vivo.js   # l'app coi servizi veri: esce in rete, non fa parte di npm test
```

`test/osm-finto.js` risponde al posto di Photon, di Nominatim e del ponte
come rispondono loro (i campi, gli errori: un `lang=it` a Photon è un 400),
con un pezzo di Bormio, Corsico, Milano, Tokyo e Parigi, e tiene il conto di
chi ha chiesto cosa (`osm.chieste`). «Via Capitano Grandi» non c'è apposta:
non c'è nemmeno su OpenStreetMap. I gruppi:

1. mentre si scrive: niente con tre lettere, una domanda sola per chi scrive
   di fila, 400 ms dopo l'ultimo tasto, solo a Photon, col testo e la zona
   del viaggio arrotondata; una lettera cancellata e riscritta non richiede;
2. nome a metà, due errori di battitura, l'albergo storpiato, la stessa via
   in due paesi (prima quella del viaggio); quello che non c'entra non si
   propone;
3. il civico che manca: la via, la frase, il numero scritto che resta, il
   punto che si sposta;
4. la via che non c'è, scritta come sul telefono e col nome ufficiale: la
   mappa sul paese, il testo già in «Indirizzo a mano», il salvataggio e la
   riapertura;
5. il testo mai perso: senza rete, col salvataggio subito dopo, cambiando il
   punto due volte, con un indirizzo che non esiste da nessuna parte;
6. la tappa: il nome e l'indirizzo, il salvataggio con un indirizzo non
   ancora cercato, quello che non si trova che resta nella tappa;
7. Scopri; 8. le città del viaggio; 9. cinque lingue da 320 a 1024 px; 10.
   axe nei due temi; 11. WebKit come un iPhone; 12. nessun errore in pagina.

Controprova (22 dicembre): sul codice di prima, gruppi 1-8, 5 su 27. Partiva
una domanda a Nominatim a ogni pausa, e la via che non c'è dava «Non lo
trovo».

**Dal vivo**: Photon di solito non si raggiunge dall'ambiente di lavoro. Si
lancia da Actions › «Le fonti del qui intorno» › «indirizzi»: apre l'app
vera e le fa cercare sette indirizzi, mentre si scrive e nella ricerca
finale, una domanda ogni 1,3 secondi.

## Le mappe ordinate anche da lontano (dicembre 2026)

```sh
node test/prova-gruppi.js         # otto gruppi; o solo alcuni: node test/prova-gruppi.js 5 6
```

Il viaggio è quello che si guastava sul telefono: Giappone, quindici
giorni, sei persone, oggi il secondo giorno, undici tappe a Tokyo col
rientro all'alloggio; il giorno dopo quattro tappe nello stesso museo.
Ogni controllo misura nella pagina i segni a vista (il tondo di una tappa
come tondo, il resto come riquadro) e quello che sta sopra la mappa (le
scritte della testata per quanto sono lunghe davvero, il meteo, «Tutto il
viaggio», il tasto della posizione, i comandi, la citazione):

1. Oggi come si apre: nessun segno sopra un altro, niente sotto la
   testata, i tasti o le schede-foto;
2. Oggi allontanando passo passo fino al globo: mai niente sopra o sotto;
   al globo un segno solo, «11 tappe» col letto, e il nome per VoiceOver
   («11 tappe · 1 alloggio · Tocca per avvicinarti»);
3. il tocco sul gruppo avvicina la mappa e i segni si separano; la
   giornata spinta sotto la testata non ci resta sotto;
4. tema scuro e francese («11 étapes», sul blu notte);
5. il Programma (la mappa bassa, 130 px): come si apre, il tocco su un
   gruppo che avvicina anche lì, allontanando, un gruppo solo da lontano;
6. Tutto il viaggio: i gruppi contano tutte le tappe e l'alloggio, il tocco
   avvicina, le quattro tappe nello stesso museo aprono il loro elenco e una
   riga apre la tappa;
7. quello che sta sopra cambia dopo l'inquadratura: lo stile di Esri
   arriva due secondi e mezzo dopo, la citazione si allunga («Powered by
   Esri · © OpenStreetMap · Fonti») e la mappa si rifà, nessuna tappa
   sotto; mossa la mappa, l'avviso che compare non la riporta indietro.
   Sul codice di prima la tappa in basso a destra resta sotto la
   citazione lunga;
8. nessun errore in pagina.

Il tocco si fa col dito vero (il mouse al centro del segno a vista), dopo
aver portato la mappa a schermo: il Programma di un giorno in corso si apre
sulla tappa in corso, sotto la mappa.

Controprova (13 dicembre): sul codice di prima 2 su 19 (passano solo la
riga «6 in viaggio» e «nessun errore»): i segni e i cartellini dei mezzi
stanno uno sopra l'altro, le tappe finiscono sotto la testata, la citazione
e il tasto della posizione, e i gruppi col numero non ci sono.

## Il Programma resta fermo (dicembre 2026)

```sh
node test/prova-resta-fermo.js        # quindici gruppi (WebKit e Chromium)
node test/prova-resta-fermo.js 1 4    # solo l'1 e il 4
```

Lo stesso viaggio di `prova-dove-si-apre`, più leggero: quindici giorni,
concluso, otto tappe al giorno, sei persone. La pagina sta a metà, e una spia
legge lo scorrimento a ogni fotogramma per due secondi dopo ogni gesto, con
quante schede stanno scorrendo e il messaggio in basso. In WebKit come un
iPhone (dove il guasto c'era) e in Chromium:

1. griglia: «Uniqlo Ginza» allungata sopra «Itoya Hontren»; la pagina ferma,
   un messaggio solo, le schede che scorrono, «Annulla»;
2. griglia: spostata sopra un'altra; e la prima tappa due ore dopo, col resto
   della giornata che non si muove;
3. tre giorni affiancati; 4. elenco: spostata, e «Annulla»;
5. dal foglio: allungata, tolta, in un altro giorno (che si apre su di lei);
6. quello che arriva da solo, in griglia e in elenco: la modifica di un
   compagno, i tempi dei percorsi, un ridisegno, le foto del giorno;
7. la modifica di un compagno col dito sulla tappa: non si perde niente;
8. «Riduci movimento»; 9. entrando e cambiando giorno, in cima; 10. Oggi;
11. «Elimina questo giorno»; 12. il messaggio in cinque lingue, da 320 a
   1280 px, nei due temi, con axe; 13. una tappa lasciata un po' di lato non
   cambia giorno; 14. i numeri sulla mappa; 15. nessun errore in pagina.

Controprova (22 dicembre): sul codice di prima, gruppi 1-5, 9 e 10, 15 su
44. In WebKit lo scorrimento va a zero nel fotogramma in cui il dito si alza
(314 → 0, 302 → 0, 408 → 0, e in Oggi 200 → 0); in Chromium no, e lì
falliscono i messaggi, le schede e la giornata che non segue i dati.

## Il Programma si apre nel punto giusto (dicembre 2026)

```sh
node test/prova-dove-si-apre.js       # 14 controlli (WebKit e Chromium)
node test/prova-dove-si-apre.js 1 4   # solo la 1 e la 4
```

Terzo giro sul Programma che si apriva a metà pagina. Un viaggio come il
Giappone 26: quindici giorni, dieci tappe al giorno, tre senza orario nei
primi giorni, tre alloggi coi check-in e i check-out, sei persone, le foto
del giorno nel magazzino. In WebKit come un iPhone (390 × 844, densità 3,
tocco; l'app in http dal server finto, senza service worker) e in
Chromium. Dal tocco su «Programma», con la Home lasciata in fondo, una spia
guarda lo scorrimento a ogni fotogramma per 3,5 secondi (e dove sta la
tappa di adesso, tolta l'entrata della pagina) e dice chi l'ha spostato,
con la pila di chi ha chiamato scrollTop, scrollTo, scrollIntoView o focus:

1. viaggio concluso: in cima, con la data e i giorni a vista, e ci resta;
2. un altro giorno dal selettore, con la pagina scorsa, e il giorno dopo
   col dito (`ttNav`): in cima;
3. viaggio futuro: in cima;
4. viaggio in corso, oggi alle 10:30 sulla tappa in corso e alle 15:10
   sulla prossima, appena sotto la testata ferma, e la tappa non si muove
   nemmeno quando arrivano le foto del giorno; e nemmeno quando sopra di
   lei arriva qualcosa mentre la pagina sta ancora entrando (un blocco alto
   come la striscia delle foto, 120 ms dopo); un altro giorno in cima; alle
   22:30 (giornata finita) in cima;
5. un viaggio concluso a mano, anche se oggi ne è un giorno: in cima;
6. chi scorre subito dopo l'apertura tiene il suo punto (in WebKit come un
   iPhone la rotellina non c'è: un dito che si posa, poi lo scorrimento);
   una tappa portata a schermo apposta, senza dito, resta lì (la prima
   protezione la riportava in cima: su GitHub prova-carattere 5 e 6 e
   prova-installazione 2); e dopo aver salvato una tappa la pagina resta
   dov'era;
7. nessun errore in pagina.

Controprova (13 dicembre, in Chromium): sul codice di prima 3 su 13. Il viaggio
concluso si apriva scorso di 107 px, un altro giorno di 213, il viaggio
concluso a mano su un giorno di oggi andava alla tappa delle 10:30 (804 px),
e dopo aver salvato una tappa la pagina tornava su (da 1145 a 169 px): la
regola «scendi quanto basta a vedere la prima tappa» e niente che tenesse
fermo il punto dopo l'apertura.

Controprova (14 dicembre, in Chromium): sul codice di prima il blocco che
arriva mentre la pagina entra sposta la tappa di 62 px (da 139 a 201). Il
browser, quando arrivano le foto del giorno, sposta lo scorrimento da solo
per tenere ferma la tappa (l'ancoraggio dello scorrimento); la protezione
dell'app lo prendeva per uno spostamento voluto e lasciava, e quello che
arrivava dopo restava senza correzione. Su GitHub, in WebKit, una volta su
due la tappa si spostava di 10 px (lo scorrimento 804, 866, 856, senza che
nessun codice lo toccasse). Adesso, finché l'app tiene il punto, il browser
non ancora (`overflow-anchor: none` sullo scorrimento, tolto alla fine).

## L'elenco: orari a 5 minuti, durata e più giorni (23 dicembre 2026)

```sh
node test/prova-in-mano.js           # tredici gruppi (WebKit come un iPhone, e Chromium)
node test/prova-piu-giorni.js        # nove gruppi (i primi quattro anche in WebKit)
node test/prova-mezzo-proposto.js    # otto gruppi
DITO=finto node test/prova-in-mano.js 1 2   # Chromium col dito fatto a mano di Safari
```

I viaggi sono quelli di `test/viaggio-programma.js`. Il dito è quello di
`test/dito.js`: in Chromium sono tocchi veri (`Input.dispatchTouchEvent`, e
la pagina scorre davvero); Playwright in WebKit sa solo toccare, quindi lì
gli eventi del tocco e del puntatore si fanno a mano, nell'ordine di Safari.
La stessa `dito.js` ha la spia: a ogni fotogramma, per due secondi da quando
il dito si alza, legge lo scorrimento e dove sta la scheda.

`prova-in-mano`: 1. un tocco breve apre la scheda; 2. tenerla premuta la prende
in mano (bordo d'oro, maniglia, quattro tasti), e un tocco fuori la posa;
3. trascinandola, senza staccare il dito o riprendendola, 12 px sono 5 minuti
esatti, con l'orario grande sopra il dito e mai coperto; al rilascio la pagina
sta ferma a ogni fotogramma, le schede arrivano in 200 ms e il messaggio è uno
solo; 4. la maniglia: 5 minuti per volta, mai meno di 5, «fino alle 16:10 ·
1 h 25′», e due dita; 5. lo scorrimento resta libero se il dito si muove
prima, e non succede mai con una tappa in mano; 6. vicino ai bordi la pagina
scorre da sola; 7. l'inizio e la fine della giornata, la mezzanotte, e quello
che non si può, detto; 8. le tappe che si accavallano; 9. le attività dentro
una tappa; 10. i tasti, VoiceOver e la tastiera; 11. col mouse sullo schermo
largo; 12. cinque lingue, da 320 a 430 px e sullo schermo largo, due temi,
axe; 13. nessun errore.

`prova-piu-giorni`: 1. «1 | 2 | 3» si ricorda, e sotto i 360 px sono al
massimo due; 2. le stesse ore a sinistra, la linea fra i giorni, giorno e
data fermi in alto; 3. le schede compatte, alte in proporzione alla durata,
col nome intero; 4. una tappa da un giorno all'altro, «Annulla», e il
check-in che non ci va; 5. due telefoni con lo stesso viaggio, sul cloud
finto (anche un compagno che cambia la tappa mentre il dito la tiene); 6. un'ora libera aggiunge in quel giorno, il titolo lo sceglie; 7. il
gruppo che si divide, la mezzanotte, un giorno vuoto, le tappe senza orario;
8. lingue, larghezze, temi, axe; 9. nessun errore.

`prova-mezzo-proposto`: 1. la regola in quindici posti veri e su duemila
coppie a caso: mai a piedi oltre 30 minuti; 2. il giovedì del Giappone visto
sul telefono («A piedi · 21 h 50′» da Asakusa a Hakone), in elenco, griglia,
Oggi, scheda del posto e navigatore; 3. un mezzo scelto a mano resta; 4. i
tempi veri del servizio cambiano la proposta; 5. i puntini dopo una parola
intera, e niente tagliato dallo stile; 6. l'orario vero accanto al pallino;
7. lingue, larghezze, temi, axe; 8. nessun errore.

Controprova (23 dicembre): sul codice di prima passano 14 su 42, 6 su 31 e 9
su 20.

## La griglia: giorni divisi e nomi interi (dicembre 2026)

```sh
node test/prova-griglia.js        # undici gruppi, in WebKit come un iPhone e in Chromium
node test/prova-griglia.js 3 4    # solo i nomi e i minuti
```

I viaggi sono quelli di `test/viaggio-programma.js` (il Giappone concluso
con le giornate che si accavallano). La prova non guarda le classi: prende
le parole una per una coi loro rettangoli, e dice quali sono tagliate a metà,
spezzate, coperte o sparite senza i puntini. I due motori non le dicono allo
stesso modo: una parola oltre i puntini in WebKit non ha un rettangolo, in
Chromium sì, come se i puntini non ci fossero (il 22 dicembre la prova
credeva intero in WebKit un nome che non lo era). Che una riga finisca coi
puntini lo si chiede quindi alla sua misura.

1. con 2 e 3 giorni la linea fra un giorno e l'altro, guardata nei pixel
   (3:1 contro la carta), per tutta l'altezza, titoli compresi, in cima, a
   metà e in fondo, nei due temi;
2. il giorno e la data sopra ogni colonna, fermi sotto la testata mentre si
   scorre, e un tocco che apre quel giorno;
3. i nomi della richiesta interi a 440 e 390 px, con 1, 2 e 3 giorni; un
   nome lungo che va a capo su tutta l'altezza; in un riquadro basso una
   riga sola coi puntini;
4. i minuti in ogni striscia; toccandola il foglio col mezzo e «Non
   necessario», e «Mostra il tragitto» che la rimette;
5. la pioggia: niente avviso in un viaggio concluso né in un giorno passato;
   oggi sì, e il giorno asciutto proposto deve ancora venire;
6. allungando e accorciando una tappa le scritte la seguono;
7. una tappa alle 00:30: la griglia comincia da 00, accanto a quella che
   continua da ieri;
8. le attività dentro una tappa: nomi interi, affiancate se insieme, niente
   coperto dalla targhetta della strada;
9. cinque lingue, da 320 a 440 px, a 820 e a 1280, nei due temi;
10. axe nei due temi; 11. nessun errore in pagina.

Controprova (22 dicembre, in Chromium): sul codice di prima passano 5 su 28.
Fra un giorno e l'altro c'è al massimo un'ombra (1,1–2,8:1), la data se ne va
con la pagina, «Uniqlo Ginza e il negozio…» si spezza dentro le parole e
allungandola il nome resta di due righe, il ramen delle 00:30 sta sopra la
griglia, e un viaggio concluso propone «Sposta a venerdì». Con l'app nuova
29 su 29.

## Le tappe affiancate e la giornata intera (dicembre 2026)

```sh
node test/prova-affiancate.js        # undici gruppi (i primi cinque e l'ottavo anche in WebKit)
node test/prova-affiancate.js 1 7    # solo l'1 e il 7
```

Il viaggio è `viaggioAffiancate` in `test/viaggio-programma.js`: il Giappone
concluso di quindici giorni, con le giornate che si accavallano. La domenica
è quella dell'iPhone: Fujiyoshida 07:00–21:00 in quattro, Disneysea
09:30–21:00 in due, poi tutti a cena alle 23.

1. due tappe insieme: due colonne sotto le stesse ore, ognuna con orario,
   nome intero e chi partecipa; sopra e sotto un tragitto per gruppo; dopo,
   una colonna sola;
2. una tappa lunga con quattro brevi: la lunga in una colonna, le brevi in
   ordine nell'altra coi loro tragitti;
3. tre insieme, e 4. quattro: la fila scorre di lato, si vede che continua,
   e scorrendo non si cambia giorno;
5. la giornata intera, da 00 a 24: le ore libere in una riga sola, le altre
   una per una e in ordine, e accanto a un pallino l'orario vero; chi passa la mezzanotte, e il giorno dopo
   «continua da ieri»;
6. un tocco su un'ora libera: «Aggiungi al giorno» con l'ora già scritta,
   che si cambia e vale per ogni voce; «+ Aggiungi» resta senza;
7. ogni gruppo il suo mezzo e il suo «Non necessario», nell'elenco, nella
   griglia, nella scheda del posto e nel totale;
8. spostare tenendo premuto: resta nella colonna della sua gente, si affianca
   a chi si accavalla e torna larga quando non succede più, con la pagina
   ferma a ogni fotogramma e «Annulla»;
9. cinque lingue da 320 a 440 px, 820 e 1280, nei due temi: nomi interi,
   niente fuori, niente coperto; la tappa toccata si accende sulla mappa;
10. axe nei due temi; 11. nessun errore in pagina.

Controprova (22 dicembre): sul codice di prima passano 7 su 27 (senza
WebKit): le tappe stanno una sotto l'altra, il tragitto è uno solo, le ore
sono solo quelle delle tappe, e non c'è niente da toccare per aggiungere a
un'ora libera. Con l'app nuova 53 su 53.

## Il Programma a linea del tempo (dicembre 2026)

```sh
node test/prova-elenco.js         # dieci gruppi; o solo alcuni: node test/prova-elenco.js 4 5
```

Il viaggio è il Giappone di `test/viaggio-programma.js`: quindici giorni,
sei persone, tre alloggi, nove tappe al giorno con pasti, monumenti,
parchi, un volo e i treni. La prova apre il Programma come lo apre il dito
e guarda quello che è stato chiesto:

1. la testata sul cielo («PROGRAMMA · GIORNO 2 DI 15», la città in
   Fraunces, l'umore in corsivo oro, i gradi e la data a destra); sotto i
   giorni, «Elenco | Griglia» a sinistra e «+ Aggiungi» a destra, l'unico
   tasto d'oro; la riga dei tasti beige (Ordina il giro, Autopilota, Mappa)
   e il riepilogo («9 tappe · 2 h 23′ di spostamenti · 6 in viaggio»);
2. la linea del tempo: tre colonne, le ore da 00 a 24 con le cifre
   allineate, la linea d'oro e un pallino per tappa col bordo del tipo, e
   accanto l'orario vero della tappa («13:45»); la
   scheda (bordo sinistro del tipo, il quadretto chiaro con l'icona,
   l'orario, il nome in Fraunces
   grassetto, la riga in corsivo, l'adesivo), le attività dentro rientrate,
   i tragitti sulla linea tratteggiata («Metro · 25′ · 7,2 km»), gli alloggi coi
   loro nomi («Partenza dall'alloggio», «Check-in», «Rientro
   all'alloggio», «Check-out»);
3. i colori dei tipi (alloggio blu notte, pasto terracotta, monumento oro,
   natura verde salvia) e i contrasti a norma nei due temi;
4. le etichette: la metro solo entro 600 m (un finto Overpass con tre
   stazioni, e la domanda deve essere una che il ponte ammette), «Mappa», i
   biglietti, gli avvisi («Da prenotare», «Fra e Marti altrove»), alte 28 e
   toccabili su 44;
5. una tappa spostata tenendola premuta: la scheda si solleva con l'ombra,
   l'ora nuova sopra il dito, «… spostata alle … · Annulla», e «Annulla»
   rimette tutto (il gesto per intero: `prova-in-mano`);
6. «Elenco | Griglia»: la griglia coi riquadri da trascinare, le persone in
   parallelo, «1 | 2 | 3» giorni affiancati, «Annulla»; la scelta resta
   riaprendo l'app;
7. «+ Aggiungi»: il foglio «Aggiungi al giorno» con le sette voci, e
   Pasto, Spostamento e Attività dentro una tappa che riempiono la scheda;
8. il tema scuro: blu notte, schede ardesia, l'oro più chiaro;
9. cinque lingue da 320 a 430 px, niente fuori schermo, e la versione larga
   (l'elenco a sinistra, la mappa a destra);
10. axe: nessuna violazione grave, nei due temi.

Sul codice di prima non parte: `#ttVistaElenco` non c'è. Le prove che
guardano la griglia (undo, giornata, stile, carattere, schermi grandi e
altre) adesso la scelgono (`ttVista:'griglia'`), perché il Programma si
apre a elenco.

## Il test book e il viaggio di prova (dicembre 2026)

`docs/TEST-BOOK.txt` sono le prove da fare a mano, sul telefono (le regole
in CLAUDE.md, «Il test book»), e `docs/viaggio-di-prova.xlsx` il viaggio che
usano. Il file Excel lo scrive `test/fai-il-viaggio-di-prova.js`
(`node test/fai-il-viaggio-di-prova.js`), mai a mano. I nomi si controllano
anche da soli: `node test/nomi-test-book.js docs/TEST-BOOK.txt` dice riga per
riga quelli che nell'app non ci sono.

`test/prova-test-book.js`:
1. com'è fatto il test book: la versione (e come la mostra il Profilo), non
   più nuova di `VERSIONE_APP`; gli indirizzi diretti; i limiti noti; le 23
   aree nell'ordine; ogni prova col codice, la priorità, «Prima:», i passi
   numerati, «Atteso:» e l'esito; i numeri di ogni area senza buchi; le
   righe da 46 caratteri al massimo; i codici citati che esistono; il giro
   rapido (al massimo 15 prove, tutte A) e le funzioni senza prove
   automatiche;
2. ogni nome fra «» c'è nell'app, e ogni «» è chiusa;
3. il file Excel è quello del generatore, byte per byte, e i numeri di
   IMP-01 (righe, giorni, attività, alloggi, spese, luoghi) sono quelli
   delle sue righe;
4. il viaggio di prova si importa incollando le celle (come le copia Excel
   in italiano): «Righe lette: 25», «Importa 25 righe», il riepilogo di
   IMP-01, i 22 luoghi cercati uno alla volta (Nominatim finto), le ore
   delle attività, gli alloggi di IMP-02 coi loro tipi, notti, ore e tappe,
   le spese previste in euro e in dollari; poi il viaggio si apre;
5. lo stesso dal file .xlsx, come lo sceglie chi prova. Serve SheetJS
   (`npm install` lo prende da cdn.sheetjs.com): senza, qui si salta, e coi
   server delle prove (`PROVE_TUTTE`) conta come fallita.

Controprova: sul codice di prima del lavoro sugli alloggi la 4 fallisce
(«Attività 23 invece di 21, Alloggi 1 invece di 2»: le righe della casa
diventavano attività), e un nome cambiato nel test book fa fallire la 2.
