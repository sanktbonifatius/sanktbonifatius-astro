// Gemeinsame Termindaten für „Großes Weihnachtssingen am NOX" (Kooperation NOX Wasserhäuschen +
// Pfarrei). Genutzt von der Seite (src/pages/weihnachtssingen/index.astro), der Kalenderdatei
// (src/pages/weihnachtssingen/kalender.ics.ts) und dem JSON-LD in src/lib/seo-static.js
// (dort von Hand nachziehen, falls sich Zeit oder Ort ändern).
// Nur Angaben aus dem Flyer bzw. Werners Auftrag vom 2026-12-11 — nichts ergänzen, was dort nicht steht
// (keine Anmeldung, keine Ansprechperson). PLZ und „Eintritt frei“ von Werner am 2026-12-11 nachgereicht.
export const WS = {
  titel: 'Großes Weihnachtssingen am NOX',
  // Ortszeit Europe/Berlin (Dezember = MEZ, UTC+1)
  datum: '2026-12-22',
  start: '18:00',
  ende: '19:00',
  startIso: '2026-12-22T18:00:00+01:00',
  endeIso: '2026-12-22T19:00:00+01:00',
  ort: 'NOX Wasserhäuschen',
  strasse: 'Holbeinstraße 63',
  plz: '60596',
  stadt: 'Frankfurt am Main',
  stadtteil: 'Frankfurt-Sachsenhausen',
  einladung:
    'Das NOX Wasserhäuschen und die Pfarrei Sankt Bonifatius laden euch zum gemeinsamen Singen und netten Beisammensein ein. Wir freuen uns auf einen besinnlichen, wundervollen Abend mit euch.',
  eintritt: 'Eintritt frei',
  liedtexte: 'Liedtexte erhaltet ihr vor Ort in Papier- oder digitaler Form.',
  angebot: ['Glühwein vom Winzer', 'Heißer Apfelwein', 'Leckere Suppe'],
  // Nur Link, keine eingebettete Karte (keine Datenübertragung an Google beim Seitenaufruf)
  routeUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('NOX Wasserhäuschen, Holbeinstraße 63, 60596 Frankfurt am Main'),
  seitenUrl: 'https://sanktbonifatius.de/weihnachtssingen/',
};
