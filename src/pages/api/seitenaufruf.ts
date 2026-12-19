// Zähl-Endpunkt für Seitenaufrufe (seiten-counter.js, Stand 19.12.2026). Wird von
// SeitenZaehler.astro per sendBeacon aufgerufen. Antwortet immer 204 — Zählen darf nie Fehler
// im Browser auslösen. Bekannte Bots/Vorschau-Dienste werden nicht mitgezählt.
import type { APIRoute } from 'astro';
import { ZAEHLSEITEN, zaehleSeitenaufruf } from '../../lib/seiten-counter.js';

export const prerender = false;

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|uptime|curl|wget|python|axios|node-fetch/i;

export const POST: APIRoute = async ({ request }) => {
  const antwort = new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  try {
    const name = ((await request.text()) || '').trim().toLowerCase().slice(0, 40);
    if (!ZAEHLSEITEN[name as keyof typeof ZAEHLSEITEN]) return antwort;
    if (BOT.test(request.headers.get('user-agent') || '')) return antwort;
    await zaehleSeitenaufruf(name);
  } catch (err) {
    console.error('[seitenaufruf] Zählung fehlgeschlagen:', err);
  }
  return antwort;
};
