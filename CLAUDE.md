# Sotto Soglia — note per Claude Code

App personale (Ale + qualche amico) per iPhone e Android, in Expo (SDK 58) + Expo Router + TypeScript.
Avvisa quando un prodotto preferito scende sotto una soglia di prezzo in un supermercato preferito.
Leggi prima README.md (architettura, passi di avvio) e AGENTS.md (regole Expo).

- Lingua dell'interfaccia e dei commenti: italiano.
- App: `src/app` (schermate), `src/lib` (logica). L'abbinamento offerta ↔ prodotto ↔ negozio è in `src/lib/match.ts`.
- Raccoglitore offerte: `collector/` (Node, gira ogni mattina **sul Mac** via launchd con `collector/raccogli-sul-mac.sh` e carica `offers.json` su GitHub; da GitHub Actions il sito Pim risponde con una pagina anti-bot).
  Oggi legge solo il PDF del volantino Pim (`collector/pim.mjs`). Prossimi: Tigre (Via Donatello 23A) e Carrefour Market (Via Cesare Fracassini 62), Roma.
- Prodotti seguiti da Ale: Rotoloni Regina 4 rotoli sotto 3,00 €; pasta De Cecco / Rummo / La Molisana 500 g sotto 1,00 €.
- Prima di chiudere un lavoro: `npm test` e `npm run typecheck`.
