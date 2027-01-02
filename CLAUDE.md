# Leonida Drive

Web app personale: mappa e navigatore 3D per iPhone in stile videogioco. Interfaccia e testi in italiano. Vincolo: tutto gratis, nessuna chiave nel repository (è pubblico).

## Struttura
- `src/index.html`: struttura e CSS dell'interfaccia
- `sw.js`, `voce-worker.js`: uso senza rete e voce neurale, file a parte
- `src/style.js`: colori (`THEMES`), stile MapLibre e texture
- `src/icons.js`: categorie dei luoghi e icone originali disegnate in codice
- `src/app.js`: ricerca, percorsi, GPS, guida, voce, pagina delle icone
- `index.html`: generato da `src/`, non modificarlo a mano

## Lavorare
- Dopo ogni modifica in `src/`: `python src/build.py`
- Prova locale: `python -m http.server 8000`, poi http://localhost:8000
- Pubblicazione: push su `main`, GitHub Pages si aggiorna in un paio di minuti

## Servizi (gratuiti, senza chiave, con limiti d'uso)
- Mappa OpenFreeMap; ricerca Photon mentre si scrive e Nominatim solo premendo Invio (al massimo una richiesta al secondo); percorsi, corsie e limiti di velocità da Valhalla FOSSGIS (riserva OSRM, senza limiti), al massimo una richiesta al secondo; traffico TomTom facoltativo, con la chiave dell'utente; autovelox dal file `autovelox.json` (solo Italia, da OpenStreetMap), che si rigenera a mano da Actions, "Aggiorna autovelox e ZTL"

## Note
- La versione dentro Claude (dati di Monaco inclusi) si attiva solo con `<meta name="demo">`: qui non serve
- Le preferenze in localStorage usano il prefisso `lido-` (vecchio nome): non cambiarlo o si perdono le icone salvate
- La chiave TomTom sta solo in localStorage (`lido-tomtom`): mai nel repository
- Il set di icone personale dell'utente non va mai nel repository: si carica dal telefono con "Importa set"
- Voci neurali Piper (Paola, Serena, Riccardo): `voce-worker.js` le calcola sul telefono; modelli da Hugging Face, motore da jsDelivr, salvati nella cache `leonida-voce`. Riserva: la voce di sistema. `prova-voce.html` misura la velocità
- Pack di colori: Leonida (`neon` nel codice, con versioni `...guida` usate solo durante la guida) e Miami (`classica`: giorno, tramonto, notte). Con Leonida, o con un set di icone importato, le icone sono tessere (`BOLD` e `drawTile` in `src/icons.js`)
- `sw.js`: app e mappa senza rete. Se cambia la versione di MapLibre va aggiornata anche lì; per svuotare le copie, alza il numero in `APP`
- `dati/`: script Python per `autovelox.json` (con senso di marcia, dove noto) e per i carburanti MIMIT. I prezzi si aggiornano ogni mattina da Actions e vanno solo nel ramo `dati`, che ha sempre un solo commit
- Batteria: la mappa si ridisegna solo se la vista cambia (`shoot` in guida, `glide` e `followLoop` fuori, massimo 30 al secondo e almeno mezzo pixel); da fermi zero ridisegni. `nav.eco`: guida a 30 fotogrammi e densità 1,5. Bussola spenta sopra i 10 km/h (`sensor`)
- Prestazioni: densità della mappa limitata a 2x, percorso disegnato a pezzi in guida (`paintRoute`), niente sfocature CSS sopra la mappa
- Impostazioni: elenco `settings()` con una pagina per voce; la vista predefinita sta in `cam` (`lido-cam`: pulsante freccia e guida)
- `hide` (`lido-hide`): categorie nascoste sulla mappa; i filtri in alto le mostrano comunque
- Freccia a tre quarti dello schermo quando la mappa la segue: `arrowPad`, calcolato in `lift()`
- Voce scelta: `startVoice` la riprende all'apertura; la scelta (`nav.voce`) non va mai azzerata se un avvio non riesce
- Crediti: la "i" in basso a sinistra non va tolta, OpenMapTiles e OpenStreetMap chiedono il credito in un angolo della mappa; elenco completo in `creditPanel()`
- ZTL: `ztl.json` (`[nome, orari, contorno]`, da `dati/ztl.py`); `getRoutes` rifà il percorso con `exclude_polygons` di Valhalla, tranne se si parte o si arriva dentro
- Dettagli dei posti: `osmInfo` chiede a Nominatim (lookup) solo aprendo un posto; l'id OSM viene dalla mappa (id = osm*10 + 1 nodo, 2 via, 3 relazione)
- Segnalazioni: `loadInc` legge TomTom Incident Details v5 lungo il percorso (riquadri fino a 2.500 km², in guida ogni 5 minuti); si attiva da sola con la chiave, `nav.inc` la spegne
- Stop e semafori: `segnali/x_y.json` (riquadri di mezzo grado, da `dati/segnali.py`, Actions "Aggiorna stop e semafori"); `loadSig` tiene solo quelli nel senso di marcia
- Avvisi vocali: `speak(testo, subito, tipo)`; i tipi sono in `SAY`, le scelte in `nav.say` (il limite usa `nav.over`)
- Sensi unici: `oneWays` divide le vie agli incroci e mette le frecce a metà, `owTick` le aggiorna attorno al centro della mappa; frecce disegnate in `styleimagemissing`
- Tempi: `leftSec`/`timeOf`. Con TomTom vale `r.prof` dal tempo reale (`progress`); senza, i tempi di Valhalla si correggono con la tabella `REAL`. `lido-pace` impara il passo dell'utente per mezzo
- Svolte: `headline()` dà titolo grande e dettaglio (numero di uscita da `sign`); corsie da Valhalla, altrimenti `laneSide` usa il numero di corsie
- Musica: con `nav.duck` l'audio è `transient` solo mentre parla, poi l'AudioContext si sospende (`idle`)
- Traffico sulla mappa: il protocollo `code://` toglie il verde dalle immagini TomTom
- Vista agli incroci (`nav.man`, solo auto): `manView` in `startDrive` dà inclinazione, zoom e orientamento per tipo di manovra; nelle rotonde (`turn`) la vista è dall'alto fino all'uscita (`s.out`) e la mappa gira con l'auto, davanti sempre in alto
- Musica alla partenza (`nav.mus`, solo auto): Spotify Web API con PKCE, senza secret; Client ID, accesso e playlist solo in localStorage (`lido-sp-id`, `lido-sp-tok`, `lido-sp-list`). `spPlay` avvia, `music` in `startDrive` riprova al ritorno da Spotify; senza collegamento c'è il pulsante "Apri"
- Fuori dalla guida: `glide` muove la freccia a ogni fotogramma stimando la posizione dall'ultima lettura GPS filtrata (`live`: velocità, direzione, curva, frenata); `followLoop` fa scorrere la mappa insieme
- Guida, mappa libera (`view` in `startDrive`): un gesto la stacca, `center` (pulsante freccia, o da sola dopo 20 s in marcia) la riaggancia; `all` mostra tutto il percorso e `findAlts` le alternative, `swap` cambia strada
- Pannelli abbassabili: `grip(tipo, inquadra)` come primo figlio di `sheet`; da abbassati restano `.pick` e `.keep`. `tags` mette i prezzi sulla mappa, `detour` calcola quanto allunga una tappa, `ghost` tiene disegnato il percorso mentre la si sceglie
- Vista a piedi: `cam.walk`, usata da `guideCam()`
- Auto parcheggiata: `park` (`lido-park`); il ritorno a piedi usa `walkWas` per non cambiare il mezzo salvato
- Link: `readLink` legge Google Maps, Mappe, Waze, OSM e coordinate; si aprono da "Apri un link copiato", incollando nella ricerca o con `?link=`. I link corti non si possono risolvere dal browser
- Orizzontale basso (`car()`, `leftPad`): formato da auto, pannelli a sinistra. CarPlay vero richiede un'app nativa con autorizzazione Apple per la navigazione: non fattibile come web app
