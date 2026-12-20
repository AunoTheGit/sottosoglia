// Logica di abbinamento offerta ↔ prodotto ↔ supermercato.
// Nessuna dipendenza da React Native: si può testare con `npm test`.
import type { Match, Offer, Product, Store } from './types';

const STOPWORDS = new Set([
  'di', 'da', 'del', 'della', 'e', 'con', 'per', 'il', 'la', 'le', 'lo', 'i', 'gli', 'in', 'al', 'alla',
  'carta', 'igienica', 'pasta', 'semola', 'grano', 'duro', 'confezione', 'conf', 'pezzi', 'pz', 'vari', 'tipi',
]);

/** minuscolo, senza accenti e punteggiatura */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’'`]/g, ' ')
    .replace(/[^a-z0-9,.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Parole che caratterizzano un prodotto, es. "Rotoloni Regina" → ["rotoloni","regina"] */
export function keywords(p: Pick<Product, 'name' | 'brand'>): string[] {
  const words = normalize(`${p.brand ?? ''} ${p.name}`)
    .split(' ')
    .filter((w) => w.length > 1 && !STOPWORDS.has(w) && !/^\d/.test(w));
  return [...new Set(words)];
}

/** Converte un formato in quantità confrontabile: "500 g" → {n:500,u:'g'}, "1 kg" → {n:1000,u:'g'}, "4 rotoli" → {n:4,u:'pz'} */
export function parseSize(s?: string): { n: number; u: 'g' | 'ml' | 'pz' } | null {
  if (!s) return null;
  const t = normalize(s).replace(/(\d),(\d)/g, '$1.$2');
  let m = t.match(/(\d+(?:\.\d+)?)\s*(kg|g|gr|l|lt|cl|ml)\b/);
  if (m) {
    const n = parseFloat(m[1]);
    switch (m[2]) {
      case 'kg': return { n: n * 1000, u: 'g' };
      case 'g': case 'gr': return { n, u: 'g' };
      case 'l': case 'lt': return { n: n * 1000, u: 'ml' };
      case 'cl': return { n: n * 10, u: 'ml' };
      case 'ml': return { n, u: 'ml' };
    }
  }
  m = t.match(/(\d+)\s*(rotoli|rotoloni|pezzi|pz|capsule|lavaggi|uova)\b/) || t.match(/\bda\s+(\d+)\b/) || t.match(/\bx\s?(\d+)\b/);
  if (m) return { n: parseInt(m[1], 10), u: 'pz' };
  return null;
}

/** Il formato dell'offerta è compatibile con quello del prodotto? Se uno dei due manca, sì. */
export function sameSize(a?: string, b?: string): boolean {
  const x = parseSize(a), y = parseSize(b);
  if (!x || !y || x.u !== y.u) return true;
  return Math.abs(x.n - y.n) / Math.max(x.n, y.n) < 0.05;
}

export function productMatchesOffer(p: Product, o: Offer): boolean {
  if (p.ean && o.ean) return p.ean === o.ean;
  const kw = keywords(p);
  if (kw.length === 0) return false;
  const text = ' ' + normalize(o.title) + ' ';
  if (!kw.every((w) => text.includes(' ' + w))) return false;
  return sameSize(p.size, o.size ?? o.title);
}

export function chainKey(s: string): string {
  return normalize(s).replace(/\b(supermercati|supermercato|spa|srl)\b/g, '').replace(/\s+/g, ' ').trim();
}

export function storeMatchesOffer(s: Store, o: Offer): boolean {
  const a = chainKey(s.chain), b = chainKey(o.chain);
  if (!a || !b) return false;
  // "carrefour market" ≠ "carrefour express": l'insegna deve coincidere
  if (a !== b) return false;
  if (o.stores === 'all') return true;
  const addr = normalize(s.address ?? '');
  return o.stores.some((x) => {
    const n = normalize(x);
    return n.length > 0 && addr.length > 0 && (addr.includes(n) || n.includes(addr));
  });
}

export function isActive(o: Offer, today: string): boolean {
  if (o.validFrom && o.validFrom > today) return false;
  if (o.validTo && o.validTo < today) return false;
  return true;
}

export function findMatches(products: Product[], favoriteStores: Store[], offers: Offer[], today: string): Match[] {
  const out: Match[] = [];
  for (const o of offers) {
    if (!isActive(o, today)) continue;
    const store = favoriteStores.find((s) => storeMatchesOffer(s, o));
    if (!store) continue;
    for (const p of products) {
      if (!productMatchesOffer(p, o)) continue;
      out.push({ offer: o, product: p, store, belowThreshold: p.threshold != null && o.price < p.threshold });
    }
  }
  return out.sort((x, y) => Number(y.belowThreshold) - Number(x.belowThreshold) || x.offer.price - y.offer.price);
}

export function todayISO(d = new Date()): string {
  const z = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

export function euro(n: number | null | undefined): string {
  return n == null || Number.isNaN(n) ? '—' : n.toFixed(2).replace('.', ',') + ' €';
}
