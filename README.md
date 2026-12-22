# Vetro Studio Lab — Scale parametriche v0.1.0

Prototipo indipendente da Vetro Studio 3D: nessun database, servizio esterno, account o chiave API. Non modificare il repository di produzione.

## Avvio rapido

**Cloudflare Pages:** estrarre lo ZIP; caricare **tutti** i file e le cartelle (README.md, package.json, public/, tests/) in un nuovo repository GitHub, ad esempio `Vetro-Studio-Lab`. Collegare esclusivamente questo repository a un progetto Cloudflare Pages separato, branch main, preset None, nessun comando di build, cartella di output `public`. Non occorrono variabili ambiente o database. Per Direct Upload caricare il contenuto della cartella public. Non aprire index.html direttamente dal filesystem: i moduli JS richiedono un'origine HTTP.

**Computer:** con Python 3 installato aprire un terminale nella cartella estratta e lanciare:
```
python3 -m http.server 8080 --directory public
```
Su Windows si può usare `py -m http.server 8080 --directory public`. Aprire http://localhost:8080. WebGL è necessario per il 3D. Three.js r128 e i suoi addon sono inclusi localmente (licenza MIT in public/vendor). Nessun accesso a servizi esterni è necessario durante l'utilizzo.

## Funzioni presenti

- Rettilinea, due rampe dritte, a L, a U, rampa inclinata.
- Strutture chiusa, aperta, sospesa, a terra (geometrie semplificate).
- Conteggio alzate, ripartizione tra rampe, alzata, pedata, larghezza, dislivello calcolato, spessore gradini e soletta, pianerottoli, vano e lato di svolta.
- Rilievo individuale alzata/pedata/larghezza; selezione del gradino sul modello o dall'elenco; proprietà editabili.
- Orbit 3D, zoom, prospetto, laterale, pianta ortografiche, vista tecnica/realistica, materiali a colore e illuminazione.
- Anteprima parametrica di parapetti di rampa, lato, altezza, spessore, giunti, larghezza max, ferramenta indicativa (borchie, profili, morsetti, montanti), corrimano.
- Elementi semplici di contesto: muri e solai con dimensioni e posizione.
- Undo/redo, salvataggio browser dell'ultimo progetto, import/export JSON.
- Esportazione DXF 2D delle sagome indicative distese in millimetri, PNG, GLB; scheda PDF tramite stampa browser.

## Limiti della versione

Questo è un primo prototipo, NON un programma pronto alla produzione. Non usa i calcoli strutturali, il CAD o il gestionale del Vetro Studio originale.
- La pendenza di riferimento dei parapetti è media per rampa; i bordi pianerottolo, gradini fuori squadra, geometrie irregolari dei vetri, fori/scassi e vincoli di montaggio non sono definitivi.
- Fissaggi rappresentativi, senza calcoli di portata. L'esportazione DXF NON è un file di lavorazione validato e non contiene fori automatici.
- Non sono ancora implementate scale a ventaglio, chiocciola, elicoidali, sezioni CAD interattive, quote sovrapposte selezionabili/trascinabili, textures fisiche avanzate, modifica indipendente delle lastre, verifiche di collisione e DWG.
- Le tipologie L/U sono schemi di raccordo iniziali, da verificare con misure rilevate, in particolare per larghezze variabili e pianerottoli non quadrati.
- Nessun controllo di conformità normativa o strutturale.
- Salvataggio locale del progetto corrente: esportare un JSON per backup, progetti multipli e trasferimento.

## Test

`npm test` (Node.js >= 18). Non richiede installazione npm. Verifica parametri regolari/irregolari, ripartizione delle rampe, giunti, export DXF e normalizzazione. Il rendering WebGL va anche verificato nel browser del dispositivo finale.

## Struttura

- public/index.html, style.css: interfaccia
- public/js/geometry.js: configurazione normalizzata, geometria e sagome
- public/js/viewer.js: rappresentazione Three.js, camera, selezione
- public/js/app.js: proprietà, interazioni, salvataggio
- public/js/export.js: esportazione
- public/vendor/: Three.js e addon, con licenza
- tests/: test del motore

Roadmap: completare accuratezza di raccordi e rilievi; vincoli delle lastre e lavorazioni; quote interattive; geometrie curve; materiali avanzati; DWG e integrazione nel software principale solo dopo test.
