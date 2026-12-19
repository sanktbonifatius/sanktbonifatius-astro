// Eigener, GA4-unabhängiger Aufruf-Zähler für einzelne Seiten (Stand 19.12.2026): derzeit die
// Jubiläumsseite /100-jahre/ und der Virtuelle Kirchenführer /100-jahre/rundgang/. Nach dem Muster
// von qr-counter.js, Speicher: Netlify Blobs, Store `seiten-aufrufe`.
// Beide Seiten sind statisch (kein Middleware-Zugriff möglich) — deshalb meldet ein winziges
// Skript (SeitenZaehler.astro) jeden Seitenaufruf per sendBeacon an /api/seitenaufruf.
// Zählt jeden Aufruf unabhängig von der Cookie-Einwilligung; kein Personenbezug: kein Cookie,
// keine Speicherung auf dem Gerät, keine IP, keine Kennung — gespeichert wird nur eine Zahl pro
// Seite und Monat (Schlüssel z. B. "100-jahre:2026-12").
import { getStore } from '@netlify/blobs';

// Neue Seite zählen: hier eintragen, SeitenZaehler mit `name` einbinden. Reihenfolge = Reihenfolge
// auf /statistik.
export const ZAEHLSEITEN = {
  '100-jahre': { titel: 'Jubiläumsseite „100 Jahre“', pfad: '/100-jahre/' },
  kirchenfuehrer: { titel: 'Virtueller Kirchenführer', pfad: '/100-jahre/rundgang/' },
};

// consistency 'strong': sonst würde Lesen+1+Schreiben bei gleichzeitigen Aufrufen Zählungen verlieren.
function store() {
  return getStore({ name: 'seiten-aufrufe', consistency: 'strong' });
}

async function leseZahl(s, schluessel) {
  return parseInt((await s.get(schluessel, { type: 'text' })) || '0', 10) || 0;
}

export async function zaehleSeitenaufruf(name) {
  if (!ZAEHLSEITEN[name]) return;
  const s = store();
  const schluessel = `${name}:${new Date().toISOString().slice(0, 7)}`;
  await s.set(schluessel, String((await leseZahl(s, schluessel)) + 1));
}

// Eine Zeile pro Seite aus ZAEHLSEITEN (auch ohne Aufrufe), mit Summe je Jahr und je Monat:
// [{ name, titel, pfad, jahre: { 2026: 13 }, monate: { '2026-12': 13 }, gesamt: 13 }, ...]
export async function leseSeitenZaehler() {
  const s = store();
  const { blobs } = await s.list();
  const zeilen = new Map(
    Object.entries(ZAEHLSEITEN).map(([name, e]) => [name, { name, ...e, jahre: {}, monate: {}, gesamt: 0 }])
  );
  for (const blob of blobs) {
    const trenn = blob.key.lastIndexOf(':');
    const zeile = zeilen.get(blob.key.slice(0, trenn));
    if (!zeile) continue;
    const monat = blob.key.slice(trenn + 1);
    const jahr = monat.slice(0, 4);
    const wert = await leseZahl(s, blob.key);
    zeile.jahre[jahr] = (zeile.jahre[jahr] || 0) + wert;
    zeile.monate[monat] = (zeile.monate[monat] || 0) + wert;
    zeile.gesamt += wert;
  }
  return [...zeilen.values()];
}
