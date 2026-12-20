// Salvataggio locale sul telefono (SQLite key-value di Expo).
import Storage from 'expo-sqlite/kv-store';
import type { OffersFeed, Product, Store } from './types';

export const DEFAULT_FEED_URL = ''; // puoi incollare qui l'URL "raw" del tuo offers.json su GitHub (vedi README)

export type AppData = {
  products: Product[];
  favoriteStores: Store[];
  feedUrl: string;
  feed: OffersFeed | null;
  lastCheck: string | null;
  notified: string[]; // chiavi offerta+prodotto già notificate
};

const KEY = 'sottosoglia:data:v1';

export const EMPTY: AppData = {
  products: [],
  favoriteStores: [],
  feedUrl: DEFAULT_FEED_URL,
  feed: null,
  lastCheck: null,
  notified: [],
};

export async function loadData(): Promise<AppData> {
  try {
    const raw = await Storage.getItem(KEY);
    if (!raw) return { ...EMPTY };
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<AppData>) };
  } catch {
    return { ...EMPTY };
  }
}

export async function saveData(d: AppData): Promise<void> {
  await Storage.setItem(KEY, JSON.stringify(d));
}

export function newId(prefix: string): string {
  return `${prefix}:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
