# Leonida Drive

Web app personale: mappa e navigatore 3D per iPhone in stile videogioco. Interfaccia e testi in italiano. Vincolo: tutto gratis, nessuna chiave nel repository (è pubblico).

## Struttura
- `src/index.html`: struttura e CSS dell'interfaccia
- `src/style.js`: colori (`THEMES`), stile MapLibre e texture
- `src/icons.js`: categorie dei luoghi e icone originali disegnate in codice
- `src/app.js`: ricerca, percorsi, GPS, guida, voce, pagina delle icone
- `index.html`: generato da `src/`, non modificarlo a mano

## Lavorare
- Dopo ogni modifica in `src/`: `python src/build.py`
- Prova locale: `python -m http.server 8000`, poi http://localhost:8000
- Pubblicazione: push su `main`, GitHub Pages si aggiorna in un paio di minuti

## Servizi (gratuiti, senza chiave, con limiti d'uso)
- Mappa OpenFreeMap; ricerca Photon mentre si scrive e Nominatim solo premendo Invio (al massimo una richiesta al secondo); percorsi Valhalla FOSSGIS (riserva OSRM), al massimo una richiesta al secondo; autovelox dal file `autovelox.json` (solo Italia, da OpenStreetMap), che si rigenera a mano da Actions, "Aggiorna autovelox"

## Note
- La versione dentro Claude (dati di Monaco inclusi) si attiva solo con `<meta name="demo">`: qui non serve
- Le preferenze in localStorage usano il prefisso `lido-` (vecchio nome): non cambiarlo o si perdono le icone salvate
- Idee aperte: traffico con chiave TomTom salvata solo sul telefono, tappe intermedie, limiti di velocità, corsie
