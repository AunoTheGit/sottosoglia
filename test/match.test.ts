import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findMatches, parseSize, productMatchesOffer, storeMatchesOffer } from '../src/lib/match.ts';
import type { Offer, Product, Store } from '../src/lib/types.ts';

const pim = (title: string, price: number, extra: Partial<Offer> = {}): Offer => ({
  id: title, chain: 'Pim', stores: 'all', title, price, validFrom: '2026-12-02', validTo: '2026-12-11', ...extra,
});
const offers: Offer[] = [
  pim('REGINA ROTOLONI CARTA IGIENICA CONFEZIONE DA 4 PEZZI', 2.49),
  pim('DE CECCO PASTA DI SEMOLA FORMATI CLASSICI - 500 g', 0.79, { size: '500 g' }),
  pim('DE CECCO SUGO ARRABBIATA / BASILICO 200 g', 0.99, { size: '200 g' }),
  pim('MOLISANA SPECIALITA’ DI SEMOLA 500 g', 0.99, { size: '500 g' }),
  pim('RUMMO PASTA BIO INTEGRALE 500 g', 1.19, { size: '500 g' }),
  { id: 'tigre-x', chain: 'Tigre', stores: ['Via della Farnesina 42'], title: 'RUMMO PASTA DI SEMOLA 500 g', price: 0.69, validTo: '2026-12-20' },
];
const products: Product[] = [
  { id: 'p1', name: 'Rotoloni Regina', size: '4 rotoli', threshold: 3 },
  { id: 'p2', name: 'Pasta De Cecco', size: '500 g', threshold: 1 },
  { id: 'p3', name: 'Pasta Rummo', size: '500 g', threshold: 1 },
  { id: 'p4', name: 'Pasta La Molisana', size: '500 g', threshold: 1 },
];
const favs: Store[] = [
  { id: 'a', chain: 'Pim Supermercati', address: 'Via Flaminia Nuova 276' },
  { id: 'b', chain: 'Tigre', address: 'Via Donatello 23A' },
];

test('formati', () => {
  assert.deepEqual(parseSize('4 rotoli'), { n: 4, u: 'pz' });
  assert.deepEqual(parseSize('CONFEZIONE DA 4 PEZZI'), { n: 4, u: 'pz' });
  assert.deepEqual(parseSize('1 kg'), { n: 1000, u: 'g' });
  assert.deepEqual(parseSize('500 g'), { n: 500, u: 'g' });
});

test('il sugo De Cecco non è la pasta De Cecco', () => {
  assert.equal(productMatchesOffer(products[1], offers[1]), true);
  assert.equal(productMatchesOffer(products[1], offers[2]), false);
});

test('Rotoloni da 4 non abbinati alla confezione da 12', () => {
  assert.equal(productMatchesOffer(products[0], pim('REGINA ROTOLONI CARTA IGIENICA CONFEZIONE DA 12 PEZZI', 6.99)), false);
});

test('insegna e negozio', () => {
  assert.equal(storeMatchesOffer(favs[0], offers[0]), true);
  assert.equal(storeMatchesOffer(favs[1], offers[5]), false); // un altro Tigre
  assert.equal(storeMatchesOffer({ id: 'c', chain: 'Carrefour Express' }, { ...offers[0], chain: 'Carrefour Market' }), false);
});

test('abbinamenti nel periodo del volantino', () => {
  const m = findMatches(products, favs, offers, '2026-12-09');
  const below = m.filter((x) => x.belowThreshold).map((x) => `${x.product.id}@${x.offer.price}`);
  assert.deepEqual(below, ['p2@0.79', 'p4@0.99', 'p1@2.49']);
  assert.ok(m.some((x) => x.product.id === 'p3' && !x.belowThreshold)); // Rummo 1,19: sopra soglia
});

test('offerte scadute ignorate', () => {
  assert.equal(findMatches(products, favs, offers, '2026-12-12').length, 0);
});
