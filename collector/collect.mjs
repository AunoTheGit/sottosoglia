// Raccoglitore delle offerte: gira ogni mattina (GitHub Actions) e scrive ../offers.json,
// il file che le app tue e dei tuoi amici leggono.
//
// Fonti:
//  - Pim / Agorà / Iperfamily: PDF ufficiale del volantino (automatico)
//  - offers-manual.json: offerte aggiunte a mano (per le catene non ancora automatiche)
//
// Uso: node collect.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { collectPim } from './pim.mjs';

const OUT = new URL('../offers.json', import.meta.url);
const MANUAL = new URL('./offers-manual.json', import.meta.url);

const sources = [
  ['Pim', collectPim],
  // ['Tigre', collectTigre],                // prossimo passo
  // ['Carrefour Market', collectCarrefour], // prossimo passo
];

const today = new Date().toISOString().slice(0, 10);
const offers = [];
const report = [];

for (const [name, fn] of sources) {
  try {
    const got = await fn();
    offers.push(...got);
    report.push(`${name}: ${got.length} offerte`);
  } catch (e) {
    report.push(`${name}: ERRORE ${e.message}`);
  }
}

try {
  const manual = JSON.parse(await readFile(MANUAL, 'utf8'));
  const active = (manual.offers ?? []).filter((o) => !o.validTo || o.validTo >= today);
  offers.push(...active);
  report.push(`manuali: ${active.length} offerte attive`);
} catch {
  report.push('manuali: nessun file');
}

console.log(report.join('\n'));
// se tutte le fonti falliscono, non cancellare le offerte già pubblicate
if (offers.length === 0) {
  console.log('Nessuna offerta raccolta: lascio offers.json com’era.');
  process.exit(0);
}
await writeFile(OUT, JSON.stringify({ updatedAt: new Date().toISOString(), offers }, null, 1) + '\n');
console.log(`Scritte ${offers.length} offerte in offers.json`);
