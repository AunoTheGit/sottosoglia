// Scarica il file delle offerte, trova i prodotti sotto soglia e manda le notifiche.
// Usato sia dall'app aperta sia dal controllo in background.
import * as Notifications from 'expo-notifications';
import { euro, findMatches, todayISO } from './match';
import { loadData, saveData, type AppData } from './storage';
import type { Match, OffersFeed } from './types';

export async function fetchFeed(url: string): Promise<OffersFeed> {
  const res = await fetch(url, { headers: { 'Cache-Control': 'no-cache' } });
  if (!res.ok) throw new Error(`File delle offerte non raggiungibile (HTTP ${res.status})`);
  const json = (await res.json()) as OffersFeed;
  if (!json || !Array.isArray(json.offers)) throw new Error('Il file delle offerte non è valido');
  return json;
}

const matchKey = (m: Match) => `${m.offer.id}|${m.product.id}`;

export type CheckResult = { data: AppData; newHits: Match[]; error?: string };

/** Controlla le offerte. Se `notify` è vero, manda una notifica per ogni offerta sotto soglia mai notificata prima. */
export async function checkOffers(notify = true): Promise<CheckResult> {
  const data = await loadData();
  if (!data.feedUrl) return { data, newHits: [], error: 'Imposta l’indirizzo delle offerte in Impostazioni.' };
  let feed: OffersFeed;
  try {
    feed = await fetchFeed(data.feedUrl);
  } catch (e) {
    return { data, newHits: [], error: e instanceof Error ? e.message : String(e) };
  }
  const hits = findMatches(data.products, data.favoriteStores, feed.offers, todayISO()).filter((m) => m.belowThreshold);
  const seen = new Set(data.notified);
  const newHits = hits.filter((m) => !seen.has(matchKey(m)));

  if (notify) {
    for (const m of newHits) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `🔔 ${m.product.name} a ${euro(m.offer.price)}`,
          body: `${m.store.chain}${m.store.address ? ', ' + m.store.address : ''} — sotto la tua soglia di ${euro(m.product.threshold)}${m.offer.validTo ? ` · fino al ${m.offer.validTo.split('-').reverse().slice(0, 2).join('/')}` : ''}`,
          data: { offerId: m.offer.id },
        },
        trigger: null,
      });
    }
  }

  // tieni solo le chiavi delle offerte ancora presenti nel file, così l'elenco non cresce all'infinito
  const live = new Set(feed.offers.map((o) => o.id));
  const notified = [...new Set([...data.notified, ...newHits.map(matchKey)])].filter((k) => live.has(k.split('|')[0]));
  const next: AppData = { ...data, feed, lastCheck: new Date().toISOString(), notified };
  await saveData(next);
  return { data: next, newHits };
}
