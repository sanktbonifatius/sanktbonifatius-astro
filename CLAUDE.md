# Sankt Bonifatius — Astro-Frontend (Headless WordPress)

> **VOR jeder Arbeit zuerst [`docs/ASTRO-QUICKREF.md`](docs/ASTRO-QUICKREF.md) lesen** —
> kompakte Sessionreferenz mit allen wichtigen Regeln, Seitenstand und Fallstricken.
> Für Details zu einzelnen Seiten/Komponenten den passenden Abschnitt in
> [`docs/ASTRO-HANDBUCH.md`](docs/ASTRO-HANDBUCH.md) gezielt nachlesen.
>
> **Für Kirchort-Seiten und deren Unterseiten** gilt zusätzlich die verbindliche
> **[`docs/kirchort-routine.md`](docs/kirchort-routine.md)** — 4-Phasen-Routine:
> WP-CSS extrahieren → Checkliste beim Bauen → CSS-Verifikation → Doku.
> Diese Routine MUSS vor dem ersten Code einer neuen Kirchortseite gelesen werden.
>
> **Ergänzend** liegt das **Team-Handbuch** unter [`docs/team-handbuch/`](docs/team-handbuch/):
> WordPress-Seiten-IDs ([`07-seiten-inventar.md`](docs/team-handbuch/07-seiten-inventar.md)),
> Design-System/Farben/Fonts ([`04-design-system.md`](docs/team-handbuch/04-design-system.md)),
> Event-Kategorien ([`05-veranstaltungskalender.md`](docs/team-handbuch/05-veranstaltungskalender.md))
> und der WordPress-Zugang ([`02-zugang-wordpress.md`](docs/team-handbuch/02-zugang-wordpress.md)).
> Beim Bau einer neuen Seite dort die **Page-ID** und passende **Event-Kategorie** nachschlagen.
>
> **Will jemand Termine, Beiträge oder News ins WordPress hochladen?** Zuerst
> [`11-wordpress-upload-wissen.md`](docs/team-handbuch/11-wordpress-upload-wissen.md) lesen —
> Zugang (REST-Benutzer `Werner`, Domain `cms.`), Ablauf je Inhaltstyp, Rebuild-Regeln, Fallstricke.

## Die wichtigsten Regeln in Kürze

0. ⚠️ **Astro holt sich KEINE Seiteninhalte mehr live aus `cms.sanktbonifatius.de`** — einzige
   erlaubte Ausnahmen: **Termine, News/Pins, Beiträge, Tauftermine, Stelleninserate** (echte,
   laufend wechselnde Daten). Stelleninserate (`/kitas/stellenboerse/`) seit 2026-09-02 als PDF
   aus dem Mediathek-Ordner „Astro-Upload/Stellenanzeigen" (RML-Ordner-ID 204) live via
   `getJobPdfs()`/`getJobPdfBySlug()` in `src/lib/wordpress.js` — abgelöst das CPT-Plugin
   „Jobs for WP" (dessen Formular war für die Kita-Koordinatorinnen nicht mehr praktikabel;
   kurz zuvor am 2026-08-31 wegen eingefrorenem `datePosted` ohnehin schon leergeschaltet).
   Titel-Feld der Mediendatei = Stellentitel, Beschriftung/Caption-Feld = Einsatzort (für
   JobPosting-Schema). `datePosted`/`validThrough` kommen automatisch aus dem WP-Upload-Datum
   (+90 Tage) — zum Verlängern die Datei einfach neu hochladen. (Dateneingabe bleibt in
   WordPress; das Bewerbungsformular selbst läuft eigenständig über `/api/kita-bewerbung`, siehe
   Schlüsseldateien unten). Alles andere (SEO-Head
   aller statischen Seiten, der Rechtstext „Reisebedingungen")
   liegt seit 2026-08-20 fest im Repo (`src/lib/seo-static.js`, `src/lib/content/`). Grund: cms
   ist per `.htaccess` auf dem All-inkl-Server (nicht in diesem Repo) als öffentliches Frontend
   geschlossen — nur noch Datenlager (`wp-json`) + Medien-Host. Neue statische Seite bauen →
   **keine** neue `getSeoHead()`/`getPageById()`-Live-Abhängigkeit einführen, sondern SEO-Text
   einmalig besorgen und in `seo-static.js` eintragen (Handbuch 1e).
1. **Echter Go-Live vollzogen (2026-08-03):** `sanktbonifatius.de` zeigt per DNS auf **Netlify**
   und liefert live das Astro-Frontend. **Inhalte kommen von WordPress unter
   `https://cms.sanktbonifatius.de`** (Backend auf die `cms.`-Subdomain umgezogen, dort per
   `.htaccess` als Frontend gesperrt — siehe Regel 0). Server-seitig fetcht Astro direkt zu
   `cms.` (nur `wp-json` + die erlaubten Ausnahmen), client-seitig weiterhin über
   Vite-/Netlify-Proxy `/wp-proxy/...` (gleiche Origin, kein SSL/CORS-Problem). Quell-Domains
   zentral in `src/lib/wordpress.js` (`WP_API`, `WP_RENDER_ORIGIN`) und `astro.config.mjs`
   (`WP_LIVE`).
2. **Eigene Komponenten IMMER mit Präfix `astro-`** — nie WP-Theme-Klassen (`bh2-…`)
   wiederverwenden, sonst überschreibt das WP-CSS unsere Styles.
3. **Server-seitige Änderungen (`lib/*.js`, `.astro`-Frontmatter) → Dev-Server neu starten.**
   CSS/Client-JS lädt per HMR. Bei zähem JS-Cache: privates Browser-Fenster.
4. **WP-Sektionen ersetzen** via `removeRange` + `ASTRO_SLOT` in `src/lib/wordpress.js`;
   `<style>`-Blöcke aus dem Schnitt bewahren.
5. **Seitenübersicht immer aktuell halten:** Bei jeder neu gebauten, verschobenen oder
   strukturell geänderten Seite sofort `docs/SEITENVERZEICHNIS.md` mitpflegen (Astro-Pfad,
   Status ✅/offen, Bemerkung **und** den Zähler oben) — als eigenen `Doku:`-Commit.
6. ⚠️ **Navigationsmenü (`src/components/Nav.astro`) NUR auf ausdrückliche Anweisung von Werner
   ändern.** Top-Level-Punkte, Reihenfolge und Dropdown-Einträge dürfen NICHT eigenmächtig
   erweitert oder umsortiert werden — auch nicht "passend" beim Bau neuer Seiten. Neue Seiten
   werden gebaut, aber **nicht automatisch ins Menü aufgenommen**. Vor jeder Menü-Änderung
   Werners ausdrückliche Freigabe einholen.
7. ✅ **Vor jedem Commit einer neuen oder geänderten Seite
   [`docs/SEITEN-CHECKLISTE.md`](docs/SEITEN-CHECKLISTE.md) abarbeiten** (Design-Review, Bilder/WebP,
   Sprünge, SEO in `seo-static.js`, `llms.txt`, Seitenverzeichnis) und die Funde dem Redakteur mit
   Empfehlung nennen — umgesetzt wird nur, was er freigibt.

7. **Netlify-Credits sparen (Werner, 2026-11-03):** Commits lokal sammeln, **nur gebündelt und
   nach Freigabe durch Werner ODER Frank pushen** (gleichwertig, eine Zustimmung reicht; Werner, 2026-12-24) (jeder Push auf `main` = 1 Deploy = 15 Credits), Fotos vorher mit
   `scripts/bilder-verkleinern.sh` verkleinern. Pre-Push-Hook `.githooks/pre-push` prüft Build +
   Dateien > 1 MB (Handbuch 1j).

## Hosting-Stand (Details in Handbuch 1b–1d, 1g)
- **WordPress** läuft auf **All-inkl** (kasserver.com), erreichbar unter **`cms.sanktbonifatius.de`**
  → bleibt dort als reines Backend/REST-API.
- **Astro-Frontend ist LIVE** unter der echten Domain **`sanktbonifatius.de`** (DNS → Netlify,
  Go-Live 2026-08-03), baut autom. bei jedem Push auf `main`; lokal via `npm run dev`.
- **Fotos und Dokumente (auch PDFs) immer lokal** (`public/uploads/…`, relativer Pfad) — **keine**
  WP-Medien-URLs mehr (Handbuch 1g, Regel seit 2026-08-25 auch für PDFs). Ausnahme nur echte,
  laufend wechselnde Daten: Termine, Beiträge, News/Pins (s. Regel 0) — deren Anhänge/Bilder
  dürfen weiter auf `cms.sanktbonifatius.de` liegen.
- **Rebuild-Webhook** (WP-Änderung → Netlify-Build): ✅ läuft (Handbuch 1c), end-to-end getestet.
- **Taufe-Formular**: versendet live über `formular@mail.sanktbonifatius.de` (All-inkl), SMTP als
  Netlify-Env-Vars (Handbuch 13b).
- **Pfarrbrief/Highlights auf der Hauptdomain**: ✅ umgesetzt (2026-09-02) — stabile Adressen
  `/downloads/pfarrbrief.pdf` + `/downloads/highlights.pdf` (`src/pages/downloads/*.pdf.ts`,
  holen die jeweils neueste WP-Datei bei jedem Rebuild), kein `?v=`-Cache-Buster mehr, alte
  indizierte `wp-content/uploads/…`-Adressen leiten per 301 dorthin (Handbuch 1d). `noindex`
  auf `cms.sanktbonifatius.de` erst NACH erneutem Google-Crawl der neuen Adressen setzen.

## Start
```bash
npm run dev   # läuft mit NODE_TLS_REJECT_UNAUTHORIZED=0 auf Port 4321
```

## Schlüsseldateien
- `src/lib/wordpress.js` — WP-Anbindung (nur noch Termine/News/Beiträge/Tauftermine/Stelleninserate
  + `getSeoHead` für Beiträge, siehe Regel 0), Content-Bereinigung
- `src/lib/seo-static.js` — eingefrorener SEO-Head je statischer Route (Handbuch 1e), ersetzt
  `getSeoHead()` für alle Seiten außer Beiträgen/Terminen
- `src/lib/content/reisebedingungen.js` — eingefrorener Rechtstext „Jugend/Reisebedingungen"
- `src/components/Nav.astro` — Hauptnavigation (Logo 80px, Social, Dropdowns, Spenden)
- `src/components/EventCalendar.astro` — Termin-Kacheln (`astro-ev`), client-seitig
- `src/components/NewsGrid.astro` — Beitrags-Kacheln (`astro-news`), server-seitig
- `src/pages/index.astro` — Startseite, vollständig aus eigenen Komponenten (kein WP-`set:html` mehr)
- `src/pages/kontakt.astro` — Kontakt-Seite (Page-ID 46800), 100 % eigene `Kontakt*`-Komponenten (Handbuch 11)
- `src/pages/segen-sakramente/index.astro` — Übersicht „Segen und Sakramente" (Page-ID 48265), 100 % eigene `Segen*`-Komponenten (Handbuch 14)
- `src/pages/segen-sakramente/taufe.astro` — Taufe-Seite (Page-ID 46566), 100 % eigene `Taufe*`-Komponenten; Anmeldeformular postet an eigene Route `/api/taufe-anmeldung` (Handbuch 13/13b)
- `src/pages/api/taufe-anmeldung.ts` — API-Route: füllt das amtliche Taufe-PDF + verschickt es als Mail-Anhang (`prerender = false`)
- `src/lib/taufe/` — `fill-taufe.js` (Formulardaten → PDF) + `taufe-vorlage.pdf` (ausfüllbare Vorlage); Generator: `scripts/build-taufe-vorlage.mjs`
- `src/pages/kitas/stellenboerse.astro` + `.../stellenboerse/[slug].astro` — Kita-Stellenbörse, Anzeigen als PDF live aus WP-Mediathek (`getJobPdfs()`/`getJobPdfBySlug()`, s. Regel 0); Detailseite bettet das PDF per `<iframe>` ein; Bewerbungsformular (`KitaBewerbungForm.astro`) postet an eigene Route `/api/kita-bewerbung`
- `src/pages/api/kita-bewerbung.ts` + `src/lib/bewerbung/build-bewerbung-pdf.js` — erzeugt eine PDF-Zusammenfassung der Bewerbung (kein amtliches Formular wie bei Taufe) + verschickt sie inkl. hochgeladener Dateien (Lebenslauf usw., max. 4 MB/Datei, **zusammen max. 4 MB** — Netlify-Funktionen nehmen nur ca. 4,5 MB Dateien pro Anfrage an; Fotos verkleinert das Formular im Browser, seit 2026-12-13) als Mail-Anhang an `bewerbungen-kita@sanktbonifatius.de` (überschreibbar via `BEWERBUNG_TO`)
- `astro.config.mjs` — Vite-Proxy `/wp-proxy`; Server-Modus via `@astrojs/netlify` (für `/api/*`)
- `src/pages/downloads/pfarrbrief.pdf.ts` + `.../highlights.pdf.ts` — stabile Download-Adressen
  auf der Hauptdomain, holen bei jedem Build die aktuelle Datei aus WP via `getLatestDokument()`
  in `src/lib/wordpress.js` (Handbuch 1d)
- `src/pages/go/[name].ts` + `src/lib/qr-links.js` + `src/lib/qr-counter.js` — QR-Kurzlinks
  `/go/<name>`: zählt jeden Scan (Netlify Blobs, cookiefrei) und leitet per 302 mit UTM-Etiketten
  weiter; Liste der Kurzlinks in `QR_LINKS` (einzige Quelle); Auswertung
  auf `/statistik` (Handbuch 1h)
- `src/pages/100-jahre/rundgang.astro` + `src/components/Rundgang.astro` — 360°-Kirchenrundgang (Pannellum 2.5.6,
  selbst gehostet unter `public/vendor/pannellum/`), 14 Panoramen als Kacheln in `public/rundgang/kacheln/`
  (halbe Auflösung, erzeugt mit `scripts/rundgang-kacheln.py`); ALLE Inhalte (Stationen, Pfeile, Infopunkte,
  Geschichten, Führung) in `src/data/rundgang.json`; Anleitung `docs/rundgang-anleitung.md`; seit 17.12.2026 öffentlich (wie `/100-jahre/`), nicht im Menü
- `src/pages/downloads/monatsbrief-aposteln.pdf.ts` — analoge stabile Adresse für den Monatsbrief
  St. Aposteln, holt die aktuelle Ausgabe aus RML-Ordner 205 via `getLatestMonatsbriefAposteln()`
  in `src/lib/wordpress.js` (Handbuch 1d); verlinkt als Zeile „Monatsbrief (PDF)" in der
  Monatsprogramm-Kachel (`src/components/ApSteyler.astro`), nur wenn Ordner 205 eine eigene,
  aktuelle Datei hat (`getMonatsbriefZeile()`); Ordner 205 zählt auch fürs Monatsprogramm, ein
  Upload dorthin löst per WP-Hook einen Rebuild aus (Handbuch 1d, Stand 2026-11-09)
