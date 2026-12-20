// Raccoglitore per i Supermercati Pim / Agorà / Iperfamily (Roma).
// Legge il PDF ufficiale del volantino e ne estrae prodotto, prezzo e condizioni.
import { createHash } from 'node:crypto';

const BASE = 'https://www.supermercatipim.com';
const UA = 'Mozilla/5.0 (SottoSoglia; uso personale)';

const MONTHS = { gennaio: 1, febbraio: 2, marzo: 3, aprile: 4, maggio: 5, giugno: 6, luglio: 7, agosto: 8, settembre: 9, ottobre: 10, novembre: 11, dicembre: 12 };
const pad = (n) => String(n).padStart(2, '0');

/** "P R O M O Z I O N E   V A L I D A" → "PROMOZIONE   VALIDA" (testo a lettere spaziate) */
export function despace(text) {
  return text.replace(/(?<=^|\s{2})(?:\S ){1,}\S(?=\s{2}|$)/g, (m) => m.replace(/ /g, ''));
}

/** Date di validità dalla prima pagina: "VALIDA DA MERCOLEDI 2 DICEMBRE A VENERDI 11 DICEMBRE 2026" */
export function parseValidity(text) {
  const t = despace(text).replace(/\s+/g, ' ');
  const m = t.match(/VALID[AEO]\s+(?:DA|DAL)\s+(?:[A-ZÌÉ]+\s+)?(\d{1,2})\s+([A-Z]+)?\s*(?:(\d{4})\s+)?(?:A|AL)\s+(?:[A-ZÌÉ]+\s+)?(\d{1,2})\s+([A-Z]+)\s+(\d{4})/i);
  if (!m) return {};
  const [, d1, mon1, y1, d2, mon2, y2] = m;
  const m2 = MONTHS[mon2.toLowerCase()];
  const m1 = mon1 ? MONTHS[mon1.toLowerCase()] : m2;
  if (!m1 || !m2) return {};
  const year2 = Number(y2);
  const year1 = y1 ? Number(y1) : m1 > m2 ? year2 - 1 : year2;
  return { validFrom: `${year1}-${pad(m1)}-${pad(Number(d1))}`, validTo: `${year2}-${pad(m2)}-${pad(Number(d2))}` };
}

const NOISE = [
  /PEZZI DISPONIBILI IN AZIENDA\s*[\d.]+/gi,
  /MAX(?:IMO)? GIORNALIERO\s*\d+\s*PEZZI/gi,
  /\bSOTTOCOSTO\b/gi,
  /\bSCONTO\b/gi,
  /PREZZI SHOCK/gi,
  /I PRODOTTI CONTRASSEGNATI[^]*?MARTEDI/gi,
  /\s+/g,
];

// Scritte a lettere spaziate rimaste, titoli di pagina o di reparto (es. "S A B AT O 2 6 D I C E M B R E"): almeno 8 pezzi
// di 1–2 caratteri di fila. I formati veri ("1,5 l / 2 l x 6": 6 pezzi) restano sotto.
const SPACED_HEADING = /(?<=^|\s)(?:\S{1,2}\s+){7,}\S{1,2}(?=\s|$)/g;

const PRICE = /€\s*(\d{1,3},\d{2})(?:\s+\d{1,3},\d{2}\s*€\s*\/\s*(?:kg|l|lt|pz|mt|m))?/gi;
const SIZE = /(\d+\s*\+\s*\d+\s*x\s*\d+(?:,\d+)?\s*(?:g|ml|cl)|\d+\s*x\s*\d+(?:,\d+)?\s*(?:g|kg|ml|cl|l)\b|\d+(?:,\d+)?\s*(?:kg|g|ml|cl|l)\b|CONFEZIONE DA \d+ (?:PEZZI|ROTOLI|UOVA))/i;

/** Estrae le offerte dal testo di una pagina del volantino. */
export function parseItems(pageText) {
  const items = [];
  let last = 0;
  for (const m of pageText.matchAll(PRICE)) {
    const raw = pageText.slice(last, m.index);
    last = m.index + m[0].length;
    const max = raw.match(/MAX(?:IMO)? GIORNALIERO\s*(\d+)\s*PEZZI/i)?.[1];
    let title = raw;
    for (const re of NOISE) title = title.replace(re, ' ');
    // la scritta spaziata chiude l'intestazione di pagina o di reparto: il prodotto viene dopo
    title = title.split(SPACED_HEADING).pop().replace(/\s+/g, ' ').trim();
    if (title.length > 140) title = title.slice(title.length - 140).replace(/^\S*\s/, '');
    if (title.length < 6 || !/[A-Z]{3}/.test(title)) continue;
    const price = parseFloat(m[1].replace(',', '.'));
    items.push({ title, price, size: title.match(SIZE)?.[1], maxDaily: max ? Number(max) : undefined });
  }
  return items;
}

async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res;
}

/** Trova i link ai PDF dei volantini attivi (esclusi i cataloghi premi). */
export async function findFlyerPdfs() {
  const html = await (await get(`${BASE}/promozioni`)).text();
  const pages = [...new Set([...html.matchAll(/href="([^"]*\/promozioni\/volantini\/[^"#?]+)"/g)].map((m) => new URL(m[1], BASE).href))];
  if (pages.length === 0) {
    // pagina diversa dal solito (es. blocco anti-bot): meglio un errore chiaro che "0 offerte"
    const title = html.match(/<title[^>]*>([^<]*)/i)?.[1]?.trim() ?? '';
    throw new Error(`nessun volantino nella pagina promozioni (${html.length} caratteri, titolo "${title}")`);
  }
  const pdfs = [];
  for (const page of pages) {
    if (/catalogo|premi/i.test(page)) continue;
    const h = await (await get(page)).text();
    const pdf = h.match(/https?:\/\/[^"'\s]+\/attachments\/[^"'\s]+\.pdf/i)?.[0] ?? h.match(/https?:\/\/[^"'\s]+\.pdf/i)?.[0];
    if (pdf) pdfs.push({ page, pdf });
  }
  return pdfs;
}

async function pdfPages(url) {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const data = new Uint8Array(await (await get(url)).arrayBuffer());
  const doc = await getDocument({ data, useSystemFonts: true }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const tc = await (await doc.getPage(i)).getTextContent();
    pages.push(tc.items.map((x) => x.str).join(' '));
  }
  return pages;
}

export function offersFromPages(pages, source) {
  const all = pages.join(' ');
  const validity = parseValidity(pages[0] ?? '');
  const cardOnly = /OFFERTE VALIDE SOLO PER I POSSESSORI DELLA CARTA FEDELT/i.test(all.replace(/\s+/g, ' '));
  const out = [];
  pages.forEach((text, i) => {
    const cardPage = cardOnly && /SOTTOCOSTO|PREZZI SHOCK/i.test(text);
    for (const it of parseItems(text)) {
      const conditions = [cardPage ? 'Carta fedeltà' : null, it.maxDaily ? `max ${it.maxDaily} al giorno` : null].filter(Boolean).join(', ') || undefined;
      const id = 'pim-' + createHash('sha1').update(`${it.title}|${it.price}|${validity.validTo ?? ''}`).digest('hex').slice(0, 12);
      out.push({ id, chain: 'Pim', stores: 'all', title: it.title, size: it.size, price: it.price, ...validity, conditions, source: `${source}#page=${i + 1}` });
    }
  });
  // stesso prodotto ripetuto su più pagine: tienine uno
  return [...new Map(out.map((o) => [o.id, o])).values()];
}

export async function collectPim() {
  const flyers = await findFlyerPdfs();
  const offers = [];
  for (const f of flyers) offers.push(...offersFromPages(await pdfPages(f.pdf), f.pdf));
  // Il volantino dice: "valido in tutti i supermercati Iperfamily, Pim e Agorà"
  const extra = offers.flatMap((o) => [
    { ...o, id: o.id.replace('pim-', 'agora-'), chain: 'Agorà' },
    { ...o, id: o.id.replace('pim-', 'iperfamily-'), chain: 'Iperfamily' },
  ]);
  return [...offers, ...extra];
}
