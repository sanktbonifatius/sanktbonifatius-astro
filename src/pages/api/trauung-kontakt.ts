// API-Route: Kontaktformular der Seite „Kirchliche Trauung" (TrauungKontakt.astro, /segen-sakramente/trauung/).
// Schickt Name, E-Mail, (Telefon) und Nachricht als reine Text-Mail ans Zentrale Pfarrbüro.
//
// Gleiche Lösung wie Willkommen-Rückmeldung/Taufe (Handbuch 13b): SMTP-Zugangsdaten aus
// Umgebungsvariablen (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM) — Absender ist der
// Formular-Postfach formular@mail.sanktbonifatius.de. Empfänger TRAUUNG_TO (Standard: info@,
// Pfarrbüro; Komma-getrennt mehrere möglich). Antworten gehen per Reply-To direkt ans Brautpaar.
// Ohne SMTP-Konfiguration läuft ein DEV-Modus: die Mail wird als Textdatei unter
// ./.trauung-eingaben/ abgelegt (gitignored).
//
// Datenschutz: Formularinhalte werden NIE geloggt (console.* nur ohne Personendaten).
import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';

export const prerender = false;

// process.env statt import.meta.env (Fix vom 29.08.2026, siehe kita-bewerbung.ts).
const E = process.env;
const EMPFAENGER_STD = 'info@sanktbonifatius.de'; // Zentrales Pfarrbüro
const SEITE = '/segen-sakramente/trauung/';
const MIN_AUSFUELLZEIT_MS = 3000;
const MAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function istBot(d: Record<string, string>): boolean {
  if (d.webseite?.trim()) return true;
  const ts = Number(d.astro_ts);
  if (!ts || Date.now() - ts < MIN_AUSFUELLZEIT_MS) return true;
  return false;
}

// Antwort für fetch (JSON) oder — ohne JavaScript — Rücksprung auf die Seite (#tr-danke / #tr-fehler).
function antwort(request: Request, success: boolean, data: string, status = 200) {
  if ((request.headers.get('accept') || '').includes('application/json')) {
    return new Response(JSON.stringify({ success, data }), {
      status,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }
  return new Response(null, { status: 303, headers: { Location: SEITE + (success ? '#tr-danke' : '#tr-fehler') } });
}

const kurz = (v: string | undefined, max: number) => (v || '').trim().slice(0, max);

export const POST: APIRoute = async ({ request }) => {
  let fd: FormData;
  try {
    fd = await request.formData();
  } catch {
    return antwort(request, false, 'Die Daten konnten nicht gelesen werden.', 400);
  }
  const roh: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === 'string') roh[k] = v;

  const danke = 'Herzlichen Dank! Ihre Nachricht ist bei uns angekommen. Ein Seelsorger meldet sich bald bei Ihnen.';

  if (istBot(roh)) {
    console.warn('[trauung] Spam-Verdacht verworfen (Honeypot/Zeit-Check).');
    return antwort(request, true, danke);
  }

  const d = {
    name: kurz(roh.tr_name, 120),
    email: kurz(roh.tr_email, 160),
    telefon: kurz(roh.tr_telefon, 40),
    nachricht: kurz(roh.tr_nachricht, 4000),
  };

  if (!d.name || !d.email || !d.nachricht) {
    return antwort(request, false, 'Bitte füllen Sie Name, E-Mail und Nachricht aus.', 400);
  }
  if (!MAIL_RE.test(d.email)) {
    return antwort(request, false, 'Bitte prüfen Sie Ihre E-Mail-Adresse.', 400);
  }

  const betreff = `Anfrage Trauung: ${d.name}`;
  const text =
    'Neue Anfrage über das Kontaktformular der Seite „Kirchliche Trauung"\n' +
    '(sanktbonifatius.de/segen-sakramente/trauung/)\n\n' +
    `Name: ${d.name}\n` +
    `E-Mail: ${d.email}\n` +
    (d.telefon ? `Telefon: ${d.telefon}\n` : '') +
    `\nNachricht:\n${d.nachricht}\n` +
    '\n—\nMit „Antworten" geht Ihre Mail direkt an die anfragende Person.\n' +
    'Hinweis: Bitte nur für diese Anfrage verwenden und nach Abschluss löschen.\n';

  // DEV-Modus: keine SMTP-Konfiguration → Mail lokal als Textdatei ablegen
  if (!E.SMTP_HOST || !E.SMTP_USER || !E.SMTP_PASS) {
    try {
      const dir = path.resolve(process.cwd(), '.trauung-eingaben');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, `${Date.now()}.txt`), `Betreff: ${betreff}\n\n${text}`);
      console.warn('[trauung] DEV-Modus: keine SMTP-Daten — Anfrage lokal gespeichert.');
      return antwort(request, true, danke + ' (Testmodus: lokal gespeichert, kein Mailversand.)');
    } catch {
      console.error('[trauung] DEV-Speichern fehlgeschlagen.');
      return antwort(request, false, 'Fehler beim Verarbeiten (Testmodus).', 500);
    }
  }

  try {
    const transporter = nodemailer.createTransport({
      host: E.SMTP_HOST,
      port: Number(E.SMTP_PORT || 587),
      secure: Number(E.SMTP_PORT) === 465,
      auth: { user: E.SMTP_USER, pass: E.SMTP_PASS },
    });
    await transporter.sendMail({
      from: E.SMTP_FROM || E.SMTP_USER,
      to: E.TRAUUNG_TO || EMPFAENGER_STD,
      replyTo: d.email,
      subject: betreff,
      text,
    });
    return antwort(request, true, danke);
  } catch (err) {
    const code = (err as { code?: string })?.code || 'unbekannt';
    console.error('[trauung] Mailversand fehlgeschlagen, Code:', code);
    return antwort(request, false, 'Das hat leider nicht geklappt. Bitte schreiben Sie uns direkt an info@sanktbonifatius.de.', 502);
  }
};
