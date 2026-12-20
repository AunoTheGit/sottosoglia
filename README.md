# Sotto Soglia

App per iPhone e Android che ti avvisa quando i prodotti che compri spesso scendono sotto il tuo prezzo, nei tuoi supermercati preferiti.

Versione 0.1, pensata per te e qualche amico, con costi a zero.

## Come funziona

```
 Ogni mattina (GitHub, gratis)                      Sul telefono (tuo e dei tuoi amici)
 ┌──────────────────────────────┐                   ┌─────────────────────────────────────┐
 │ collector/                   │                   │ App Sotto Soglia                    │
 │  • scarica il PDF del        │   offers.json     │  • i tuoi prodotti (scansione o     │
 │    volantino Pim             │ ────────────────▶ │    a mano) con la soglia            │
 │  • legge prodotti e prezzi   │  (un file solo,   │  • i tuoi supermercati (GPS o mano) │
 │  • + offerte aggiunte a mano │   uguale per      │  • abbina offerta ↔ prodotto ↔      │
 │  • scrive offers.json        │   tutti)          │    negozio e manda la notifica      │
 └──────────────────────────────┘                   └─────────────────────────────────────┘
```

- **Prodotti e supermercati** restano sul telefono di ciascuno: ognuno sceglie i suoi.
- **Le offerte** sono in un solo file pubblico, `offers.json`, che un raccoglitore aggiorna ogni mattina.
- **La notifica** parte quando un'offerta riguarda un tuo prodotto, in un tuo supermercato, a un prezzo sotto la tua soglia. Ogni offerta viene notificata una volta sola.

Servizi esterni usati, tutti gratuiti:
- **OpenStreetMap**: i supermercati vicini a te.
- **Open Food Facts**: nome, marca e formato del prodotto a partire dal codice a barre.
- **GitHub**: pubblica `offers.json` a un indirizzo fisso, uguale per tutti.

## Cosa serve

- Un Mac con **Node.js 20 o più recente** (si scarica da nodejs.org).
- L'app **Expo Go** sul telefono (App Store o Play Store).
- Un account **GitHub** gratuito.

## 1. Provare l'app sul telefono

Apri il Terminale nella cartella del progetto:

```bash
npm install
npx expo start
```

Inquadra il QR code che compare: su iPhone con la Fotocamera, su Android con Expo Go. L'app si apre dentro Expo Go.

In Expo Go funzionano scansione, ricerca dei negozi vicini, preferiti e notifiche ad app aperta. Il **controllo in background** (con l'app chiusa) potrebbe non funzionare in Expo Go: per quello serve l'app installata, vedi il punto 4.

## 2. Mettere il progetto su GitHub

1. Su github.com crea un repository nuovo, per esempio `sottosoglia`. Fallo **pubblico**: dentro ci sono solo il codice e le offerte dei volantini, nessun dato personale. Così le app possono leggere `offers.json` senza password.
2. Dal Terminale, nella cartella del progetto:

   ```bash
   git init
   git add -A
   git commit -m "Sotto Soglia 0.1"
   git branch -M main
   git remote add origin https://github.com/TUO-UTENTE/sottosoglia.git
   git push -u origin main
   ```

## 3. Attivare la raccolta delle offerte

Il raccoglitore gira **sul Mac**, non su GitHub: il sito del Pim blocca le richieste dai server di GitHub (risponde con una pagina anti-robot), mentre da una connessione di casa funziona.

1. Ogni mattina alle 7:00 il Mac lancia `collector/raccogli-sul-mac.sh`, che legge il volantino e carica `offers.json` su GitHub. Se a quell'ora il Mac dorme, parte al risveglio; se è spento, salta il giorno.
2. Per installare l'avvio automatico (una volta sola). macOS non lascia leggere la Scrivania agli script avviati in automatico, quindi la raccolta usa una sua copia del repository, che si aggiorna da GitHub prima di ogni giro:

   ```bash
   git clone https://github.com/AunoTheGit/sottosoglia.git ~/Library/Application\ Support/sottosoglia-raccolta
   cp collector/com.sottosoglia.raccolta.plist ~/Library/LaunchAgents/
   launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.sottosoglia.raccolta.plist
   ```

   Per farlo partire subito: `launchctl kickstart gui/$(id -u)/com.sottosoglia.raccolta`. Il registro è in `~/Library/Logs/sottosoglia-raccolta.log`.
3. L'indirizzo delle offerte da copiare è:

   ```
   https://raw.githubusercontent.com/AunoTheGit/sottosoglia/main/offers.json
   ```

4. Nell'app, in **Impostazioni**, incolla quell'indirizzo e premi **Salva e prova**. Fai lo stesso sui telefoni dei tuoi amici.

Il workflow **Raccogli offerte** su GitHub resta disponibile solo a mano (**Run workflow**), per quando il sito non bloccherà più i server.

### Aggiungere offerte a mano

Per le catene che il raccoglitore non legge ancora (Tigre, Carrefour…), puoi scrivere le offerte in `collector/offers-manual.json`. Si può fare anche direttamente dal sito di GitHub, con l'icona della matita. Le offerte scadute vengono ignorate da sole.

## 4. Installare l'app vera (per te e i tuoi amici)

- **Android**: si crea un file APK da installare direttamente, senza Play Store, con il servizio gratuito EAS di Expo:

  ```bash
  npx eas-cli login
  npx eas-cli build -p android --profile preview
  ```

  Alla fine ricevi un link all'APK: mandalo ai tuoi amici, che lo installano dopo aver consentito le "app da origini sconosciute".
- **iPhone**: Apple non permette di installare app fuori dall'App Store senza un account sviluppatore, che costa 99 $ l'anno. Senza account, chi ha l'iPhone usa Expo Go (punto 1). Con l'account si può distribuire l'app con TestFlight.

## Struttura

```
src/app/                 schermate (Expo Router)
  (tabs)/index.tsx       Offerte per te
  (tabs)/prodotti.tsx    I miei prodotti
  (tabs)/supermercati.tsx  negozi vicini (GPS + OpenStreetMap), preferiti, aggiunta a mano
  (tabs)/impostazioni.tsx  indirizzo delle offerte, notifica di prova
  scan.tsx               scansione del codice a barre
  prodotto.tsx           aggiungi o modifica un prodotto
src/lib/
  match.ts               abbinamento offerta ↔ prodotto ↔ negozio (testato)
  check.ts               scarica offers.json e manda le notifiche
  background.ts          controllo periodico ad app chiusa
  services.ts            OpenStreetMap e Open Food Facts
collector/               raccoglitore delle offerte (Node)
  pim.mjs                lettura del PDF del volantino Pim (testato sul volantino reale)
  offers-manual.json     offerte aggiunte a mano
.github/workflows/offerte.yml   esecuzione ogni mattina
```

Comandi utili:

```bash
npm test            # test dell'abbinamento e della lettura del volantino
npm run typecheck   # controllo del codice
```

## Come viene riconosciuto un prodotto

- Se scansionato, si usa il **codice a barre** quando anche l'offerta lo riporta.
- Altrimenti l'app guarda le **parole del nome** (es. "Rotoloni Regina", "De Cecco") più il **formato** (es. "4 rotoli", "500 g"). Così il *sugo* De Cecco da 200 g non viene scambiato per la *pasta* De Cecco da 500 g, e i Rotoloni da 12 non per quelli da 4.
- Per i negozi conta l'**insegna**: "Carrefour Market" e "Carrefour Express" sono diversi. Se il volantino vale in tutti i negozi dell'insegna (come al Pim), basta l'insegna; altrimenti deve coincidere anche l'indirizzo.

## Limiti della versione 0.1 e prossimi passi

- Per ora il raccoglitore legge in automatico **solo il Pim** (anche Agorà e Iperfamily, che hanno lo stesso volantino). I prossimi da aggiungere sono **Tigre** e **Carrefour Market**, ognuno con un suo file in `collector/` come `pim.mjs`.
- Su iPhone il sistema decide quando far girare il controllo in background, spesso di notte. Il controllo parte comunque **ogni volta che apri l'app**.
- Notifiche push "vere" inviate da un server, account utente e sincronizzazione tra telefoni sono il passo successivo, da fare se decidi di pubblicare l'app.
