// Modello dati dell'app

/** Un prodotto che l'utente compra spesso, con la sua soglia di prezzo. */
export type Product = {
  id: string;
  name: string; // es. "Rotoloni Regina"
  brand?: string; // es. "Regina"
  size?: string; // es. "4 rotoli", "500 g"
  ean?: string; // codice a barre, se scansionato
  threshold: number | null; // avvisami se il prezzo è SOTTO questa cifra
};

/** Un supermercato (da OpenStreetMap o aggiunto a mano). */
export type Store = {
  id: string; // es. "osm:node/123" o "manual:..."
  chain: string; // insegna, es. "Pim", "Carrefour Market"
  name?: string;
  address?: string;
  lat?: number;
  lon?: number;
  distanceKm?: number;
};

/** Un'offerta letta da un volantino (arriva dal file offers.json). */
export type Offer = {
  id: string; // stabile: serve per non notificare due volte la stessa offerta
  chain: string; // insegna, es. "Pim"
  stores: 'all' | string[]; // 'all' = tutti i negozi dell'insegna, altrimenti indirizzi
  title: string; // testo del volantino, es. "DE CECCO PASTA DI SEMOLA FORMATI CLASSICI - 500 g"
  ean?: string;
  size?: string;
  price: number;
  validFrom?: string; // AAAA-MM-GG
  validTo?: string; // AAAA-MM-GG
  conditions?: string; // es. "Carta fedeltà, max 12 al giorno"
  source?: string; // link al volantino
};

export type OffersFeed = {
  updatedAt: string;
  offers: Offer[];
};

/** Un'offerta che riguarda un prodotto e un supermercato preferito dell'utente. */
export type Match = {
  offer: Offer;
  product: Product;
  store: Store;
  belowThreshold: boolean;
};
