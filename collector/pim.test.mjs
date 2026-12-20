// Test sul testo reale estratto dal volantino Pim del 2–11 dicembre 2026.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { offersFromPages, parseItems, parseValidity } from './pim.mjs';

const PAGE1 =
  'WWW.SUPERMERCATIPIM.COM WWW.PIMSPESAONLINE.IT  I PRODOTTI CONTRASSEGNATI CON QUESTO SIMBOLO NON PARTECIPANO ALLO SCONTO DEL 10% DOPO LE ORE 20.00 E ALLO SCONTO OVER 65 IL MARTEDI  SCONTO  P R O M O Z I O N E   V A L I D A   D A   M E R C O L E D I   2   D I C E M B R E   A   V E N E R D I   1 1   D I C E M B R E   2 0 2 6   S A L V O   E S A U R I M E N T O   S C O R T E  OFFERTE VALIDE SOLO PER I POSSESSORI DELLA CARTA FEDELTA’  IL SOTTOCOSTO E’ RISERVATO AI SOLI POSSESSORI DELLA CARTA FEDELTA’. ' +
  'SOTTOCOSTO  PEZZI DISPONIBILI IN AZIENDA 100.000 MAX GIORNALIERO 12 PEZZI  MUTTI PASSATA DI POMODORO  2x700 g  € 1,69 1,21 €/kg  SCONTO  PEZZI DISPONIBILI IN AZIENDA 120.000 MAX GIORNALIERO 12 PEZZI  DE CECCO PASTA DI SEMOLA  FORMATI CLASSICI - 500 g  € 0,79 1,58 €/kg  SCONTO  PEZZI DISPONIBILI IN AZIENDA 80.000 MAX GIORNALIERO 6 PEZZI  FERRERO NUTELLA  950 g  € 4,99 5,25 €/kg  SCONTO  PEZZI DISPONIBILI IN AZIENDA 120.000 MAX GIORNALIERO 6 PEZZI  REGINA ROTOLONI CARTA IGIENICA  CONFEZIONE DA 4 PEZZI  € 2,49  SCONTO';
const PAGE19 =
  'SCHAR GNOCCHI SENZA GLUTINE  500 g   € 1,99 3,98 €/kg  STAGIONI D’ITALIA PASTA GRANO SENATORE CAPPELLI VARI TIPI  500 g   € 1,19 2,38 €/kg  SCONTO  MOLISANA SPECIALITA’ DI SEMOLA  500 g   € 0,99 1,98 €/kg  SCONTO  DE CECCO SUGO  ARRABBIATA / BASILICO 200 g   € 0,99 4,95 €/kg  SCONTO  RUMMO PASTA BIO INTEGRALE  500 g   € 1,19 2,38 €/kg';

test('date di validità', () => {
  assert.deepEqual(parseValidity(PAGE1), { validFrom: '2026-12-02', validTo: '2026-12-11' });
});

test('prodotti e prezzi della prima pagina', () => {
  const items = parseItems(PAGE1);
  const dc = items.find((i) => i.title.includes('DE CECCO'));
  assert.equal(dc.title, 'DE CECCO PASTA DI SEMOLA FORMATI CLASSICI - 500 g');
  assert.equal(dc.price, 0.79);
  assert.equal(dc.size, '500 g');
  assert.equal(dc.maxDaily, 12);
  const reg = items.find((i) => i.title.includes('ROTOLONI'));
  assert.equal(reg.title, 'REGINA ROTOLONI CARTA IGIENICA CONFEZIONE DA 4 PEZZI');
  assert.equal(reg.price, 2.49);
  assert.equal(reg.maxDaily, 6);
  assert.equal(items.find((i) => i.title.includes('MUTTI')).size, '2x700 g');
});

test('pagina senza separatori SCONTO', () => {
  const items = parseItems(PAGE19);
  assert.deepEqual(
    items.map((i) => [i.title, i.price]),
    [
      ['SCHAR GNOCCHI SENZA GLUTINE 500 g', 1.99],
      ['STAGIONI D’ITALIA PASTA GRANO SENATORE CAPPELLI VARI TIPI 500 g', 1.19],
      ['MOLISANA SPECIALITA’ DI SEMOLA 500 g', 0.99],
      ['DE CECCO SUGO ARRABBIATA / BASILICO 200 g', 0.99],
      ['RUMMO PASTA BIO INTEGRALE 500 g', 1.19],
    ],
  );
});

test('offerte complete con condizioni', () => {
  const offers = offersFromPages([PAGE1, PAGE19], 'https://example.test/v.pdf');
  const dc = offers.find((o) => o.title.startsWith('DE CECCO PASTA'));
  assert.equal(dc.chain, 'Pim');
  assert.equal(dc.stores, 'all');
  assert.equal(dc.validTo, '2026-12-11');
  assert.equal(dc.conditions, 'Carta fedeltà, max 12 al giorno');
  const mol = offers.find((o) => o.title.startsWith('MOLISANA'));
  assert.equal(mol.conditions, undefined);
});

// Volantino del 12–24 dicembre: scritte a lettere spaziate con pezzi di due lettere ("S A B AT O")
// finivano nel titolo del prodotto successivo.
test('scritte a lettere spaziate fuori dai titoli', () => {
  const page =
    'P R O M O Z I O N E   V A L I D A   D A   S A B A T O   1 2   D I C E M B R E   A   G I O V E D I   2 4   D I C E M B R E   2 0 2 6  V E N E R D I 2 5 E S A B AT O 2 6 D I C E M B R E I S U P E R M E R C AT I S O N O C H I U S I  MAX GIORNALIERO 12 PEZZI  ARMANDO PASTA DI SEMOLA  FORMATI CLASSICI - 500 g  € 0,75 1,50 €/kg  SCONTO  ' +
    'P R E P A R AT I D A N O I  LASAGNA AL SALMONE  l’etto  € 2,49  SCONTO  S P E C I A L E “ TA K E A W AY ”  RIVA MAIALINO D’ORO PROSCIUTTO PRAGA  l’etto  € 1,99  ' +
    'SAN BENEDETTO ACQUA 1,5 l / 2 l x 6  € 2,19';
  assert.deepEqual(
    parseItems(page).map((i) => i.title),
    [
      'ARMANDO PASTA DI SEMOLA FORMATI CLASSICI - 500 g',
      'LASAGNA AL SALMONE l’etto',
      'RIVA MAIALINO D’ORO PROSCIUTTO PRAGA l’etto',
      'SAN BENEDETTO ACQUA 1,5 l / 2 l x 6',
    ],
  );
});
