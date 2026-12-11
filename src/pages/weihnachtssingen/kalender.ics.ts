// Kalenderdatei (.ics, RFC 5545) für „Großes Weihnachtssingen am NOX" — wird beim Build als
// statische Datei /weihnachtssingen/kalender.ics erzeugt (funktioniert auch ohne JavaScript).
// Zeitzone Europe/Berlin mit VTIMEZONE-Block (gleiches Muster wie BtNaechstes.astro).
import type { APIRoute } from 'astro';
import { WS } from '../../data/weihnachtssingen.js';

export const prerender = true;

const esc = (v: string) =>
  v.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

// Zeilen über 75 Byte nach RFC 5545 falten
function fold(line: string) {
  const out: string[] = [];
  let rest = line;
  const enc = new TextEncoder();
  while (enc.encode(rest).length > 75) {
    let n = 74;
    while (enc.encode(rest.slice(0, n)).length > 74) n--;
    out.push(rest.slice(0, n));
    rest = ' ' + rest.slice(n);
  }
  out.push(rest);
  return out.join('\r\n');
}

const d = WS.datum.replace(/-/g, '');
const t = (hhmm: string) => hhmm.replace(':', '') + '00';

export const GET: APIRoute = () => {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Pfarrei Sankt Bonifatius Frankfurt//Website//DE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    'TZID:Europe/Berlin',
    'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST',
    'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
    'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET',
    'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    'UID:weihnachtssingen-nox-2026@sanktbonifatius.de',
    'DTSTAMP:20261211T120000Z',
    `DTSTART;TZID=Europe/Berlin:${d}T${t(WS.start)}`,
    `DTEND;TZID=Europe/Berlin:${d}T${t(WS.ende)}`,
    `SUMMARY:${esc(WS.titel)}`,
    `LOCATION:${esc(`${WS.ort}, ${WS.strasse}, ${WS.plz} ${WS.stadt}`)}`,
    `DESCRIPTION:${esc(`${WS.einladung}\n\n${WS.eintritt}. ${WS.liedtexte}\n\nFür euer leibliches Wohl ist gesorgt: ${WS.angebot.join(', ')}.\n\n${WS.seitenUrl}`)}`,
    `URL:${WS.seitenUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return new Response(lines.map(fold).join('\r\n') + '\r\n', {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="weihnachtssingen-nox.ics"',
    },
  });
};
