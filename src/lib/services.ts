// Servizi gratuiti esterni: OpenStreetMap (supermercati vicini) e Open Food Facts (prodotto dal codice a barre).
import type { Store } from './types';

const OVERPASS = 'https://overpass-api.de/api/interpreter';

function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6371, toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat), dLon = toRad(bLon - aLon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

type OsmEl = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };

/** Supermercati entro `radiusKm` dalla posizione, ordinati per distanza. */
export async function nearbySupermarkets(lat: number, lon: number, radiusKm: number): Promise<Store[]> {
  const r = Math.round(radiusKm * 1000);
  const q = `[out:json][timeout:25];(nwr["shop"~"^(supermarket|convenience|chemist)$"](around:${r},${lat},${lon}););out center tags;`;
  const res = await fetch(OVERPASS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'data=' + encodeURIComponent(q),
  });
  if (!res.ok) throw new Error(`OpenStreetMap non risponde (HTTP ${res.status})`);
  const json = (await res.json()) as { elements: OsmEl[] };
  return json.elements
    .map((e): Store | null => {
      const t = e.tags ?? {};
      const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon;
      const chain = t.brand || t.name;
      if (!chain || la == null || lo == null) return null;
      const address = [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' ');
      return { id: `osm:${e.type}/${e.id}`, chain, name: t.name, address: address || undefined, lat: la, lon: lo, distanceKm: distanceKm(lat, lon, la, lo) };
    })
    .filter((s): s is Store => s !== null)
    .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
}

export type ProductInfo = { name?: string; brand?: string; size?: string };

/** Cerca il prodotto su Open Food Facts (gratis, nessuna chiave). Restituisce null se non lo trova. */
export async function lookupBarcode(ean: string): Promise<ProductInfo | null> {
  const res = await fetch(
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(ean)}.json?fields=product_name,product_name_it,brands,quantity`,
    { headers: { 'User-Agent': 'SottoSoglia/0.1 (app personale)' } },
  );
  if (!res.ok) return null;
  const j = (await res.json()) as { status?: number; product?: { product_name?: string; product_name_it?: string; brands?: string; quantity?: string } };
  if (j.status !== 1 || !j.product) return null;
  const p = j.product;
  return { name: p.product_name_it || p.product_name, brand: p.brands?.split(',')[0]?.trim(), size: p.quantity };
}
