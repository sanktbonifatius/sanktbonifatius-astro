// Passwortschutz für nicht-öffentliche Seiten (Raumbuchung, Download-Statistik,
// Pause für die Seele seit 16.12.2026, 100 Jahre + Rundgang seit 17.12.2026 öffentlich) + Schlussstrich-Weiterleitung für Function-Seiten (unten).
// Läuft als Netlify-Function (HTTP-Basic-Auth), NICHT nur clientseitig — dadurch bekommt
// Google/jeder Crawler ohne Zugangsdaten grundsätzlich nur ein 401, nie den Seiteninhalt.
// Betroffene Route muss `export const prerender = false` setzen (sonst liefert Netlify die
// Seite als fertige statische Datei aus, an der Middleware/Function vorbei).
//
// Passwort kommt jeweils aus einer eigenen Umgebungsvariable (.env lokal / Netlify
// Environment Variables produktiv) — steht NIE im Quellcode (Sicherheitsregel CLAUDE.md).
// Benutzername ist pro Seite fest hinterlegt — kein Geheimnis, nur zur Orientierung im
// Browser-Login-Fenster, daher fest im Code statt in einer Umgebungsvariable.
import { defineMiddleware } from 'astro:middleware';

const GESCHUETZTE_PFADE: Record<string, { envVar: string; zusatzEnvVar?: string; benutzername?: string; realm: string }> = {
  '/kontakt/raumbuchung': {
    envVar: 'RAUMBUCHUNG_PASSWORD',
    // Zusätzlich gilt das gemeinsame interne Passwort (wie Statistik).
    zusatzEnvVar: 'INTERNE_SEITEN_PASSWORD',
    benutzername: 'anfrage',
    realm: 'Raumbuchung Sankt Bonifatius',
  },
  '/statistik': {
    // Gemeinsames internes Passwort (INTERNE_SEITEN_PASSWORD), Benutzername egal.
    envVar: 'INTERNE_SEITEN_PASSWORD',
    realm: 'Download-Statistik Sankt Bonifatius',
  },
};

function findeSchutz(pathname: string) {
  const ohneSlash = pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  return GESCHUETZTE_PFADE[ohneSlash];
}

// Schlussstrich für serverseitig gerenderte Seiten (`prerender = false`, z. B. /kitas,
// /terminkalender): Bei statischen Seiten leitet Netlify /pfad selbst per 301 auf /pfad/ um,
// bei Function-Seiten nicht -- dort lieferte /kitas bisher 200 und Google sah zwei Adressen
// für dieselbe Seite (GSC "Umleitungsfehler", 12.10.2026). In _redirects nicht lösbar, weil
// Netlify /pfad und /pfad/ beim Abgleich gleich behandelt (Regel würde sich selbst treffen).
// Ausgenommen: API-Routen, QR-Kurzlinks /go/..., interne /_...-Pfade und Dateien mit Endung.
function brauchtSchlussstrich(pathname: string) {
  return (
    !pathname.endsWith('/') &&
    !pathname.startsWith('/api/') &&
    !pathname.startsWith('/go/') &&
    !pathname.startsWith('/_') &&
    !/\.[a-z0-9]+$/i.test(pathname)
  );
}

export const onRequest = defineMiddleware(async (context, next) => {
  const method = context.request.method;
  if (!context.isPrerendered && (method === 'GET' || method === 'HEAD') && brauchtSchlussstrich(context.url.pathname)) {
    return context.redirect(context.url.pathname + '/' + context.url.search, 301);
  }

  const schutz = findeSchutz(context.url.pathname);
  // Lokale Entwicklung (`npm run dev`): kein Passwort, damit Vorschau und Tests ohne Login laufen.
  // Gilt nur im Dev-Server; im Netlify-Build ist import.meta.env.DEV immer false.
  if (!schutz || import.meta.env.DEV) {
    return next();
  }

  // process.env statt import.meta.env: Astro 6 friert import.meta.env beim Build ein — für
  // echte Laufzeit-Secrets (Netlify-Umgebungsvariable) braucht es process.env (s. Handbuch/Fix
  // vom 29.08.2026, betraf auch die SMTP-Zugangsdaten in taufe-anmeldung.ts/kita-bewerbung.ts).
  // Lokal in `astro dev` befüllt Vite .env-Werte dagegen NUR in import.meta.env, NICHT in
  // process.env — deshalb hier als reiner Lokal-Fallback zusätzlich geprüft (in Produktion
  // liefert process.env ohnehin schon den echten Wert, der Fallback greift dort also nie).
  const sollPasswort = process.env[schutz.envVar] || import.meta.env[schutz.envVar];
  const zusatzPasswort = schutz.zusatzEnvVar ? process.env[schutz.zusatzEnvVar] || import.meta.env[schutz.zusatzEnvVar] : undefined;
  const gueltige = [sollPasswort, zusatzPasswort].filter((p): p is string => !!p).map((p) => p.normalize('NFC'));
  const authHeader = context.request.headers.get('authorization');

  if (gueltige.length > 0 && authHeader?.startsWith('Basic ')) {
    // Basic-Auth kommt Base64-kodiert; moderne Browser schicken die Zugangsdaten als UTF-8
    // (wir fordern charset="UTF-8" an). atob() liefert aber nur Einzelbytes — ohne das
    // Zurückdekodieren würden Passwörter mit Umlaut (z. B. „ü") nie passen. Fällt die
    // UTF-8-Dekodierung durch (alter Browser mit Latin-1), bleibt der atob()-Wert stehen.
    const roh = atob(authHeader.slice(6));
    let eingabe = roh;
    try {
      eingabe = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(roh, (c) => c.charCodeAt(0)));
    } catch {}
    const trennstelle = eingabe.indexOf(':');
    const eingabeBenutzername = eingabe.slice(0, trennstelle);
    const eingabePasswort = eingabe.slice(trennstelle + 1);
    if ((!schutz.benutzername || eingabeBenutzername.toLowerCase() === schutz.benutzername) && gueltige.includes(eingabePasswort.normalize('NFC'))) {
      const response = await next();
      response.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return response;
    }
  }

  // Echtes HTML-Dokument statt reinem Text: Browser zeigen bei 401 ohnehin ihren eigenen
  // Basic-Auth-Dialog (dieser Text ist für normale Besucher praktisch unsichtbar) — aber
  // Screenreader/Crawler, die die Antwort direkt lesen, bekommen so wenigstens eine gültige
  // Seite mit Titel und lang-Attribut statt nackten Fließtext ohne Struktur.
  return new Response(
    '<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8"><title>Passwort erforderlich | Sankt Bonifatius Frankfurt</title></head><body><p>Passwort erforderlich.</p></body></html>',
    {
      status: 401,
      headers: {
        'WWW-Authenticate': `Basic realm="${schutz.realm}", charset="UTF-8"`,
        'X-Robots-Tag': 'noindex, nofollow',
        'Content-Type': 'text/html; charset=utf-8',
      },
    }
  );
});
