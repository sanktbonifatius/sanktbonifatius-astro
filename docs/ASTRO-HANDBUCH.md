# Astro-Frontend Handbuch — Sankt Bonifatius

Wissensspeicher für die Übernahme von WordPress-Seiten in das Astro-Frontend.
Beim nächsten Seiten-Projekt **zuerst dieses Dokument lesen**, dann loslegen.

> **Grundprinzip Headless:** WordPress ist nur noch Inhalts-Lieferant (CMS).
> Das Aussehen macht Astro mit **eigenen** Komponenten und **eigenen** CSS-Klassen.
> WP-Theme-Styles dürfen niemals unsere Komponenten beeinflussen.

---

## 1. Architektur & warum es so gebaut ist

> **UPDATE 2026-08-03 — Echter Go-Live vollzogen.** `sanktbonifatius.de` zeigt per DNS auf
> **Netlify** und liefert live das Astro-Frontend; WordPress ist auf **`cms.sanktbonifatius.de`**
> umgezogen und läuft dort ausschließlich als Backend/REST-API. Inhaltsquelle ist seither
> `https://cms.sanktbonifatius.de` (vorher lief das WP-Backend noch unter der jetzt für Astro
> genutzten Hauptdomain, davor der inzwischen abgelöste Dev-Server). Quell-Domains zentral in
> `src/lib/wordpress.js` (`WP_API`, `WP_RENDER_ORIGIN`) und `astro.config.mjs` (`WP_LIVE`).
> Die Code-Beispiele weiter unten nennen teils noch ältere Host-Namen (Dev-Server oder www) —
> gemeint ist inzwischen immer `cms.sanktbonifatius.de`.

| Thema | Lösung |
|-------|--------|
| Inhalte kommen von | WordPress unter **`https://cms.sanktbonifatius.de`** (seit Go-Live 2026-08-03) |
| Live hat | **gültiges** SSL-Zertifikat → direkter Zugriff möglich, kein Workaround nötig |
| Server-seitig (Astro-Build) | Fetch direkt zu `cms.` (`WP_API` / `WP_RENDER_ORIGIN`) |
| Client-seitig (Browser) | Fetch über **Vite-/Netlify-Proxy** `/wp-proxy/...` → `cms.` (gleiche Origin, kein CORS) |
| Öffentliche Domain `sanktbonifatius.de` | zeigt per DNS auf **Netlify** → liefert das Astro-Frontend |
| Sekretärinnen arbeiten weiter in | WordPress-Admin unter `cms.sanktbonifatius.de`, unverändert |

### Die zwei festen Bausteine (nie löschen)
- `package.json` → dev-Script: `"dev": "NODE_TLS_REJECT_UNAUTHORIZED=0 astro dev"`
- `astro.config.mjs` → Vite-Proxy `/wp-proxy` → Dev-Server mit `secure: false`

```js
// astro.config.mjs
const WP_LIVE = 'https://cms.sanktbonifatius.de';
export default defineConfig({
  vite: { server: { proxy: {
    '/wp-proxy': {
      target: WP_LIVE, changeOrigin: true,
      rewrite: (p) => p.replace(/^\/wp-proxy/, ''), secure: false,
    }
  }}}
});
```

**Merke:** Server-seitige Code-Änderungen (in `.astro`-Frontmatter, `lib/*.js`) brauchen
**Dev-Server-Neustart**. CSS/Client-JS-Änderungen lädt Astro per HMR automatisch (nur CMD+R).

---

## 1b. Hosting & Deployment — aktueller Stand und Plan

> Dieser Abschnitt hält fest, **wo was läuft**, damit in anderen Dialogen klar ist, was als
> Nächstes passiert. **Stand 2026-08-03: echter Go-Live vollzogen.** `sanktbonifatius.de` zeigt
> per DNS auf **Netlify** und liefert live das Astro-Frontend; WordPress ist auf
> `cms.sanktbonifatius.de` umgezogen und läuft dort ausschließlich als Backend/REST-API.

### Wo gehostet wird
| Was | Wo | Status |
|-----|-----|--------|
| **WordPress (Backend/CMS)** | **`cms.sanktbonifatius.de`** (All-inkl / `kasserver.com`) | läuft — Sekretärinnen arbeiten hier unverändert weiter |
| **Astro-Frontend (LIVE)** | **`sanktbonifatius.de`** via DNS → **Netlify** | ✅ **live**, baut autom. bei jedem Push auf `main` |
| Astro-Frontend (Entwicklung) | **lokal** (`npm run dev`, Port 4321) | für die laufende Arbeit |

### Erledigt
- [x] GitHub-Repo angelegt (`DrWernerO/sanktbonifatius-astro`, seit 27.11.2026 umgezogen nach `sanktbonifatius/sanktbonifatius-astro`)
- [x] Netlify-Projekt mit Repo verbunden — baut autom. bei jedem Push auf `main`
- [x] Adapter auf `@astrojs/netlify` umgestellt (Abschnitt 13b)
- [x] `/wp-proxy`-Rewrite für den Live-Betrieb in [`public/_redirects`](../public/_redirects) ergänzt
- [x] **Alle Fotos lokal** (2026-07-18): keine Bild-URLs mehr aus WordPress — siehe **Regel unten**
      und Abschnitt 1g.
- [x] **Taufe-Formular versendet live** über `formular@mail.sanktbonifatius.de` (All-inkl), SMTP als
      Netlify-Env-Vars (Abschnitt 13b)
- [x] **Rebuild-Webhook läuft** (Abschnitt 1c) — Hook angelegt, Code in `functions.php`, end-to-end getestet
- [x] **WordPress auf `cms.sanktbonifatius.de` umgezogen** (2026-08-03)
- [x] **DNS umgestellt** — `sanktbonifatius.de` → Netlify, `cms.sanktbonifatius.de` → All-inkl (2026-08-03)
- [x] **PDF-Download-Links umgestellt** auf `cms.sanktbonifatius.de` (Nav.astro `DOWNLOADS`
      Pfarrbrief/Highlights inkl. `?v=`-Cache-Busting, Abschnitt 1d; sowie Flyer/Formulare in
      Kirchort-Seiten). **Bilder waren bereits lokal** und nicht betroffen.
- [x] **`cms.sanktbonifatius.de` per `.htaccess` als Frontend geschlossen** (Lovis, ~2026-08-16,
      **liegt auf dem All-inkl-Server, nicht in diesem Git-Repo**): normale Frontend-Aufrufe,
      `robots.txt` und `sitemap.xml` auf cms bekommen jetzt live-verifiziert einen 301 auf
      `sanktbonifatius.de`. Ausgenommen: `wp-json` (offen, wird für alle Datenabrufe gebraucht),
      `/wp-content/uploads/…`-Dateien (PDFs bleiben abrufbar) und Abrufe mit der Kennung
      `SanktBonifatiusAstroBuild/1.0` (`BUILD_UA` in `wordpress.js`, für die verbliebenen
      `getSeoHead()`-Aufrufe bei Beiträgen/Terminen). Grund: cms soll nur noch Datenlager sein,
      nicht mehr öffentlich als Website erreichbar/indexierbar (SEO-Check 2026-08-14/16, siehe
      auch die GSC-Meldungen „Nicht gefunden"/„Seite mit Weiterleitung").
- [x] **SEO-Head für alle statischen Seiten eingefroren** (2026-08-20, Abschnitt 1e):
      `getSeoHead()`-Live-Abrufe durch `src/lib/seo-static.js` ersetzt — Astro holt sich für
      normale Inhaltsseiten **keine** Daten mehr aus cms. Einzige Ausnahmen bleiben Termine,
      News/Pins, Beiträge und Tauftermine (echte, laufend wechselnde Daten).

### Noch offen (TODO)
- [ ] Finaler portfolioweiter Link-Check nach dem Go-Live (Abschnitt 12) — turnusmäßig gegenprüfen.

> **📷 REGEL: Fotos immer lokal, nie aus WordPress ziehen.** Alle aktuell verwendeten Bilder liegen
> unter [`public/uploads/…`](../public/uploads) und werden über einen **relativen** Pfad
> (`/uploads/JAHR/MONAT/datei.jpg`) referenziert — **keine** `https://…sanktbonifatius.de/wp-content/…`-
> Bild-URLs mehr. Vorteile: unabhängig vom WP-Umzug, schneller, keine Broken Images bei DNS-Umstellung.
> **Beim Bau neuer Seiten:** benötigte Fotos aus WP herunterladen nach `public/uploads/JAHR/MONAT/`
> und lokal verlinken (Ablauf in Abschnitt 1g). **Ausnahme: PDFs** (Pfarrbrief, Flyer, Formulare)
> bleiben bewusst in WordPress — die pflegen die Sekretärinnen dort, Cache-Busting via `?v=` (Abschnitt 1d).

---

## 1c. Automatischer Rebuild bei WP-Änderungen (Webhook) — ✅ LÄUFT (getestet 2026-07-18)

> **Stand 2026-07-18:** Vollständig eingerichtet und **end-to-end verifiziert** — Termin in
> WordPress geändert → Netlify-Build mit Auslöser „Deploy triggered by hook" erschien binnen
> Sekunden. Der Hook heißt in Netlify **„Netlify Aktualisierung durch WordPress"**; der Code steht
> am Ende der WordPress-`functions.php` (Schritt 2 unten). Netlify baut ohnehin schon **bei jedem
> Push** auf `main`; dieser Webhook ergänzt den Auslöser für reine **WordPress-Inhaltsänderungen**
> (neuer Termin/Beitrag ohne Code-Push). Lokal (`npm run dev`) ist er unnötig — Astro holt die
> WP-Daten bei jedem Seitenaufruf frisch.

> **Update 2026-08-02:** Termine (`event`) lösen **keinen** Rebuild mehr aus — sie laden ohnehin
> live im Browser (Abschnitt 7), ein Build dafür wäre reine Guthaben-Verschwendung. Auslöser sind
> jetzt nur noch **Beitrag + Seite**. Hintergrund: Ende Juli war das kostenlose Netlify-Guthaben
> aufgebraucht → Deploys wurden „skipped", neue Beiträge erschienen nicht mehr auf der Seite. Seither
> Netlify **Pro** (vorübergehend gebucht; Rückstufung auf kostenlos geplant, sobald sich der Andrang
> nach dem Go-Live legt). Der sparsamere Webhook soll das kostenlose Kontingent künftig reichen lassen.

> **Update 2026-10-14 — News (`pin`) lösen ebenfalls einen Rebuild aus.** Seit der Auslagerung in das
> Plugin `sb-headless` (`docs/wordpress-hooks/sb-headless/sb-headless.php`, Abschnitt 4) feuert der
> Hook bei **Beitrag, Seite und News (`pin`)** — Termine weiterhin nicht. Praxis-Test: News
> „Warum meine Kirche geiler ist als deine" (Video) veröffentlicht → Kachel war ohne manuelles
> „Trigger deploy" auf der Startseite. Der Code-Block in Schritt 2 unten zeigt noch den älteren
> Stand (nur `post`/`page`) und gilt nur für die alte `functions.php`-Variante.

### Warum überhaupt ein Webhook?
Auf Netlify ist die Seite statisch: WP-Inhalte werden **zum Build-Zeitpunkt** abgefragt und
in fertiges HTML gegossen. Ein neuer Termin/Beitrag im WP wird also **erst nach einem neuen
Build** sichtbar. Damit das automatisch passiert, braucht es einen Auslöser.

### Schritt 1 (manuell, braucht Netlify-Login) — Build-Hook anlegen ✅ erledigt (2026-07-18)
Im Netlify-Dashboard: **Project configuration → Build & deploy → Continuous deployment**, runter
zu **Build hooks → „Add build hook"**. Name `WordPress-Inhalt`, Branch `main` → **Save**. Netlify
zeigt eine geheime URL der Form `https://api.netlify.com/build_hooks/XXXXXXXX`.
**Die URL ist ein Geheimnis** (wer sie kennt, kann Builds auslösen) → **NICHT** ins Git-Repo,
nicht öffentlich posten. **Stand:** Hook ist angelegt; die echte URL steht **nur** in der
WordPress-`functions.php` (nicht hier im Repo). Neu-Anlage bei Bedarf über denselben Weg.

### Schritt 2 — Code in WordPress (`functions.php`)
Am Ende der `functions.php` (Theme-Editor, `theme=ursprung-bonifatius`; Zugang: Team-Handbuch 02)
einfügen. Feuert bei Veröffentlichen/Ändern/Löschen von **Beitrag und Seite** (Termine bewusst
ausgenommen — sie laden live im Browser) und ist gegen Autosaves/Revisionen sowie schnelle
Mehrfach-Speicherung (90-Sek.-Sperre) abgesichert:

```php
/* ===== Netlify-Rebuild bei Inhaltsänderungen ================================
 * POST an den Netlify Build-Hook, wenn Beitrag oder Seite veröffentlicht,
 * geändert, gelöscht oder in den Papierkorb verschoben wird → Netlify baut die
 * statische Astro-Seite automatisch neu. Termine (event) sind BEWUSST
 * ausgenommen: Sie laden im Browser live und brauchen keinen Rebuild.
 * Die Hook-URL aus Schritt 1 unten einsetzen. functions.php liegt NICHT im
 * öffentlichen Git-Repo → die URL ist hier tolerierbar; trotzdem nicht teilen.
 * ========================================================================== */
if ( ! function_exists( 'sb_trigger_netlify_build' ) ) {

    // >>> HIER die Build-Hook-URL aus Netlify (Schritt 1) eintragen <<<
    if ( ! defined( 'SB_NETLIFY_BUILD_HOOK' ) ) {
        define( 'SB_NETLIFY_BUILD_HOOK', 'https://api.netlify.com/build_hooks/XXXXXXXX' );
    }

    function sb_trigger_netlify_build( $post_id ) {
        if ( ! SB_NETLIFY_BUILD_HOOK || false !== strpos( SB_NETLIFY_BUILD_HOOK, 'XXXXXXXX' ) ) return;
        if ( ! in_array( get_post_type( $post_id ), array( 'post', 'page' ), true ) ) return;
        if ( wp_is_post_autosave( $post_id ) || wp_is_post_revision( $post_id ) ) return;
        if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) return;
        if ( get_transient( 'sb_netlify_build_lock' ) ) return;   // Debounce: max. 1 Build / 90 Sek.
        set_transient( 'sb_netlify_build_lock', 1, 90 );

        wp_remote_post( SB_NETLIFY_BUILD_HOOK, array(
            'blocking' => false,          // Editor nicht blockieren
            'timeout'  => 5,
            'headers'  => array( 'Content-Type' => 'application/json' ),
            'body'     => '{}',
        ) );
    }

    // Veröffentlichen / Ändern eines öffentlichen Inhalts
    add_action( 'transition_post_status', function ( $new, $old, $post ) {
        if ( 'publish' === $new || 'publish' === $old ) sb_trigger_netlify_build( $post->ID );
    }, 10, 3 );

    // Löschen / Papierkorb
    add_action( 'trashed_post', 'sb_trigger_netlify_build' );
    add_action( 'delete_post',  'sb_trigger_netlify_build' );
}
```

### Schritt 3 — testen
In WordPress einen Termin/Beitrag speichern → in Netlify unter **Deploys** sollte binnen Sekunden
ein neuer Build mit Auslöser „Build hook" erscheinen. (Wegen der 90-Sek.-Sperre löst schnelles
Mehrfach-Speichern nur **einen** Build aus.)

### Optional als Sicherheitsnetz
Zusätzlich ein **zeitgesteuerter Rebuild** (Netlify Scheduled Build, z.B. nächtlich) — fängt den
seltenen Fall ab, dass ein Hook mal nicht durchkommt. Bewusst noch nicht eingerichtet.

---

## 1d. Pfarrbrief/Highlights: stabile Download-Adressen unter der Hauptdomain

> **Stand: UMGESETZT (2026-09-02).** Pfarrbrief und Bonifatius Highlights liegen nicht mehr
> direkt auf `cms.sanktbonifatius.de`, sondern unter zwei **eigenen, für immer stabilen**
> Adressen auf der Hauptdomain: **`/downloads/pfarrbrief.pdf`** und
> **`/downloads/highlights.pdf`** (`src/pages/downloads/pfarrbrief.pdf.ts` +
> `.../highlights.pdf.ts`, `prerender = true`). Ersetzt die frühere Lösung aus diesem Abschnitt
> (feste `DOWNLOADS`-URL + `withVersion()`-Cache-Buster `?v=...` in `Nav.astro`).

**Ursprüngliches Problem, zwei Teile:**
1. Neue Ausgabe → oft neuer Jahr/Monats-Ordner in WP → **neue URL** im Download-Menü. Für
   Google ist das eine komplett neue Seite: Ranking/Klicks der Vorausgabe gehen verloren, die
   neue Ausgabe fängt bei null an (z.B. Juni-Highlights nur auf Position 23, obwohl der
   April-Pfarrbrief zuvor 55 Klicks in 10 Wochen hatte).
2. Selbst bei gleichbleibendem Dateinamen: Browser/CDN liefern nach einem Datei-Austausch
   („Datei ersetzen" in der Mediathek) oft noch die alte, gecachte Version aus.

**Lösung — eigener Endpoint statt fixer Link:**
- `getLatestDokument(suchwort)` in `src/lib/wordpress.js` holt die letzten Medien-Uploads vom
  Typ „application" aus WordPress und filtert selbst nach einem Wort im Medientitel (z.B.
  `'pfarrbrief'`, `'highlights'`) — **kein** `search=`-Parameter (auf dieser WP-Instanz
  gesperrt, liefert einen 400er, s. Kommentar bei `getMonatsprogramme`). Liefert `source_url`
  der jeweils neuesten passenden Datei, egal in welchem Ordner sie liegt.
- `src/pages/downloads/pfarrbrief.pdf.ts` (und `.../highlights.pdf.ts`) ruft das beim Build auf,
  holt die PDF-Bytes von dort und liefert sie unter der **immer gleichen** eigenen Adresse aus.
  Da die Route prerendert wird, „friert" jeder Rebuild die dann aktuelle Datei unter dieser
  Adresse ein.
- `Nav.astro` verlinkt nur noch die festen Strings `/downloads/pfarrbrief.pdf` /
  `/downloads/highlights.pdf` — kein `?v=`-Parameter mehr in der Adresse (der hätte Google
  ohnehin als eigene URL gezählt). Cache-Frische kommt jetzt über den `Cache-Control`-Header
  der Route (`max-age=3600, must-revalidate`) statt über einen Query-Parameter.
- Alte, bereits bei Google indexierte Adressen der Form
  `sanktbonifatius.de/wp-content/uploads/<jahr>/<monat>/sankt-bonifatius-pfarrbrief.pdf`
  leiten per 301 in `public/_redirects` auf die neue Adresse weiter (Ranking-Signale bleiben
  erhalten statt zu verpuffen).
- **Workflow für die Sekretärin bleibt gleich:** neue Datei mit demselben Wort im Titel
  („Pfarrbrief" / „Highlights") in die Mediathek laden — Ordner/Dateiname sind jetzt egal,
  `getLatestDokument()` findet immer die neueste passende Datei automatisch. Wirksam nach dem
  nächsten Rebuild (Webhook bei WP-Änderung, Abschnitt 1c, oder Push).
- **Nur PDFs (Fix 2026-10-16):** `getLatestDokument()` ignoriert alles, was kein PDF ist (`mime_type` `application/pdf` bzw. `.pdf`).
  Grund: Die Pfarrbrief-**Word**-Datei (`Pfarrbrief_Word_….docx`, Quelle für „Weitere Termine“, Abschnitt Terminkalender)
  liegt im selben RML-Ordner und hat „Pfarrbrief“ im Titel — sie wurde sonst als `/downloads/pfarrbrief.pdf` ausgeliefert.
  **Regel für Uploads:** PDF = Titel `sankt-bonifatius-pfarrbrief` → Download; Word = Dateiname `Pfarrbrief_Word_…docx` → nur Terminkalender.

> **Noch offen (außerhalb dieses Repos):** Erst wenn diese Umstellung live ist und Google die
> neuen Adressen erneut gecrawlt hat, darf `cms.sanktbonifatius.de` per `X-Robots-Tag: noindex`
> aus dem Index genommen werden (`.htaccess` auf dem All-inkl-Server, s. Regel 0 in
> `docs/ASTRO-QUICKREF.md`/`CLAUDE.md` — liegt nicht in diesem Repo). Vorher **nicht** setzen,
> sonst verschwinden Pfarrbrief/Highlights-Original-URLs, bevor die neuen indexiert sind.
>
> **Stand 2026-09-03: UMGESETZT.** Ursprünglich löste ein reiner Datei-Upload/-Austausch in der
> Mediathek **keinen** Netlify-Rebuild aus — der Webhook aus Abschnitt 1c feuert nur bei
> Beitrag/Seite, eine neue Pfarrbrief-Ausgabe wäre also erst nach dem nächsten ohnehin
> anstehenden Rebuild (Push, Beitrag/Seiten-Änderung oder manuelles „Trigger deploy" in
> Netlify) unter `/downloads/pfarrbrief.pdf` erschienen. Werner hat die `functions.php` daher
> um einen auf „pfarrbrief"/„highlights" im Medientitel gefilterten
> `add_attachment`/`edit_attachment`-Hook ergänzt, der denselben Build-Hook wie in Abschnitt 1c
> anstößt (ungefiltert hätte jeder x-beliebige Foto-Upload einen Rebuild ausgelöst). Ein
> Upload/Ersetzen in RML-Ordner 198 (s.o.) löst damit jetzt automatisch einen Rebuild aus —
> Astro fragt weiterhin nicht bei jedem Download live nach, sondern bäckt die Datei beim
> nächsten (jetzt automatisch angestoßenen) Build ein.

> **Stand 2026-09-05: Eigener, GA4-unabhängiger Download-Zähler ergänzt.** GA4 Enhanced
> Measurement zählt „Datei-Downloads" bereits automatisch, aber nur bei Besuchern mit
> Cookie-Einwilligung. Für eine Zählung unabhängig davon:
> - `src/lib/download-counter.js` — `zaehleDownload(datei)` / `leseDownloadZaehler()`,
>   Speicher: **Netlify Blobs** (Store `download-counters`, Schlüssel `pfarrbrief`/`highlights`;
>   im bestehenden Netlify-Konto enthalten, kein Zusatzdienst).
> - `src/pages/api/track-download.ts` (`prerender = false`) — nimmt den Zähl-Aufruf entgegen.
> - `Nav.astro` löst beim Klick auf Pfarrbrief/Highlights per `navigator.sendBeacon()` einen
>   Aufruf dieser Route aus — läuft im Hintergrund, blockiert den eigentlichen Download nicht.
> - `src/pages/statistik.astro` (`prerender = false`) — zeigt die beiden Zählerstände
>   als einfache Tabelle. Passwortgeschützt per HTTP-Basic-Auth (`src/middleware.ts`, analog
>   Raumbuchung), Passwort in Netlify-Env `INTERNE_SEITEN_PASSWORD` (seit 03.10.2026, vorher `DOWNLOADS_STATS_PASSWORD`; Benutzername egal), `noindex` + Sitemap-Ausschluss.
> - Lokal (`npm run dev` ohne Netlify-CLI-Kontext) kann `getStore()` je nach Umgebung fehlschlagen
>   — betrifft nur die Zählung/Statistikseite, nicht den eigentlichen PDF-Download. Produktiv auf
>   Netlify funktioniert es ohne weitere Einrichtung.
>
> **Stand 2026-09-07: Zählung wochenweise.** Schlüssel jetzt `<datei>:<Montag der Kalenderwoche>`
> (z. B. `pfarrbrief:2026-09-07`) statt eines einzigen Gesamtzählers. `leseWochenZaehler()` in
> `download-counter.js` listet alle Wochen-Schlüssel per `store.list({ prefix })` und migriert
> beim ersten Aufruf einmalig die alten Gesamtzähler (Stand vor 2026-09-07) in die dann aktuelle
> Woche, damit die ersten ~2 Tage Zählung nicht verloren gehen. `statistik.astro` zeigt eine
> Zeile pro Kalenderwoche (Montag–Sonntag), neueste oben, plus Gesamtsumme in der Fußzeile.

> **Stand 2026-10-13: Zweiter Zähler „Sonstige" (Datei-Abrufe).** `/statistik` zeigt je Woche
> vier Spalten: Pfarrbrief/Highlights **via Website** (Klick-Zähler wie bisher) und
> **Sonstige** (= alle Abrufe der PDF-Datei, egal woher — Google, WhatsApp-Link, alte Adresse —
> **minus** Website-Klicks, nie negativ). Technik: Netlify Edge Function
> `netlify/edge-functions/count-download.ts` läuft vor `/downloads/pfarrbrief.pdf` und
> `/downloads/highlights.pdf` und ruft per POST `src/pages/api/track-abruf.ts` auf
> (`zaehleAbruf()` in `download-counter.js`, Blobs-Schlüssel `abruf-<datei>:<Montag>`). Die Edge
> Function liefert die PDF in jedem Fall aus; Bots/HEAD/Range-Folgeanfragen zählt sie nicht. Ob
> eine Zählung geklappt hat, steht im Antwort-Header `X-Download-Counted` (`1` = gezählt,
> `0-bot`, `0-fehler` …). Wochen vor dem 2026-10-13 haben keine Abruf-Zahl → Feld „Sonstige"
> bleibt leer; die Einführungswoche ist nur teilweise aussagekräftig. Auswertung geplant nach
> einigen Wochen Laufzeit (Entscheidung Werner), danach ggf. Klick-Zähler vs. Datei-Zähler
> vereinfachen.
>
> **Stand 2026-09-28: Highlights-Cover automatisch als Hero-Bild.** Die Landingpage
> `/downloads/bonifatius-highlights/` zeigt rechts im Hero das Deckblatt der aktuellen Ausgabe.
> Quelle: das JPG, das WordPress beim PDF-Upload **selbst** aus Seite 1 erzeugt
> (`media_details.sizes.full`, z. B. `sankt-bonifatius-highlights-pdf.jpg`).
> `getHighlightsCover()` in `wordpress.js` liefert `{url,width,height}`; die Route
> `src/pages/downloads/highlights-cover.jpg.ts` (`prerender = true`) friert das Bild beim Build
> unter **`/downloads/highlights-cover.jpg`** auf der Hauptdomain ein (keine WP-Bild-URL im
> Frontend, Abschnitt 1g). Eingebunden über den neuen optionalen `media`-Slot in
> `PageHeader.astro`. Kein Extra-Aufwand für die Sekretärin: neue Ausgabe hochladen → Rebuild
> (Hook oben) → neues Cover. Fehlt das Vorschaubild, bleibt der Hero einfach ohne Bild.

> **Stand 2026-09-17: Gleiches Prinzip für den Monatsbrief St. Aposteln.** Eigener Ordner
> „Astro-Upload/Monatsbrief Aposteln" (RML-Ordner-ID 205) — anders als bei Pfarrbrief/Highlights
> liegt dort immer nur die eine aktuelle Ausgabe, daher **kein** Titel-Filter nötig:
> `getLatestMonatsbriefAposteln()` in `wordpress.js` holt einfach die neueste Datei aus dem
> Ordner. Stabile Adresse: **`/downloads/monatsbrief-aposteln.pdf`**
> (`src/pages/downloads/monatsbrief-aposteln.pdf.ts`, `prerender = true`), ausgelieferter
> Dateiname immer „Monatsbrief St. Aposteln.pdf". Workflow für die Sekretärin: neue Ausgabe in
> genau diesen Mediathek-Ordner hochladen — Dateiname egal. Sichtbarer Link als zusätzliche
> Zeile „Monatsbrief (PDF)" in der bestehenden Monatsprogramm-Kachel auf
> `/kirchorte/st-aposteln/` (`ApSteyler.astro`, Sektion „Steyler Missionsschwestern &amp;
> Monatsprogramm") — keine eigene neue Kachel, kein Klick-Zähler (kein Bestandteil der
> Pfarrbrief/Highlights-Statistik).
>
> ✅ Der `add_attachment`/`edit_attachment`-Hook in der `functions.php` prüft zusätzlich per
> `sb_attachment_in_rml_folder($post_id, 205)`, ob die Datei in RML-Ordner 205 liegt — ein Upload
> dort löst also ebenfalls einen Rebuild aus (seit 2026-10-01 genauso für Ordner 206, Tauftermine,
> Abschnitt 13c).

> **Stand 2026-11-09: Monatsprogramm und Monatsbrief aus einem Ordner.** Das Pfarrbüro lud das
> Monatsprogramm bisher ohne Ordner hoch, Ordner 205 blieb leer: Das Programm erschien erst beim
> nächsten zufälligen Rebuild, und die Zeile „Monatsbrief (PDF)" lieferte nur „Monatsbrief derzeit
> nicht verfügbar.". Jetzt liest `getMonatsprogramme('aposteln', …, MONATSBRIEF_APOSTELN_FOLDER)`
> Ordner 205 mit (Titel braucht dort nur Monat + Jahr, z. B. „St. Aposteln Angebote im Dezember
> 2026"), ein Upload dorthin baut die Seite also selbst neu. `getMonatsbriefZeile()` zeigt die
> Monatsbrief-Zeile nur noch, wenn Ordner 205 eine Datei hat, die nicht schon als Monatsprogramm
> verlinkt ist und keinen vergangenen Monat nennt. Workflow fürs Pfarrbüro: Programm in
> „Astro-Upload/Monatsbrief Aposteln" hochladen, Monat und Jahr in den Titel.

---

## 1e. SEO — SEOPress-Head fest eingebaut (headless SEO) ✅ UMGESETZT (seit 2026-08-20 statisch)

> **Grundidee:** Die Seiten wurden im WP mit **SEOPress** für Suchmaschinen + KI optimiert
> (Titel, Meta-Description, OpenGraph, Twitter, JSON-LD). Diesen fertigen SEO-Head haben wir
> **einmalig** aus WordPress gezogen und **fest ins Repo eingefroren** — kein eigenes
> JSON-LD/Texten nötig, aber auch **kein Live-Zugriff auf cms mehr** für diese ~56 Seiten.

> **⚠️ Grundregel seit 2026-08-20:** Astro holt sich für normale Inhaltsseiten **keine** Daten
> mehr live aus WordPress/`cms.sanktbonifatius.de`. Erlaubte Ausnahmen sind ausschließlich
> **Termine, News/Pins, Beiträge und Tauftermine** (echte, sich laufend ändernde Daten). Hintergrund:
> `cms.sanktbonifatius.de` ist per `.htaccess` (auf dem All-inkl-Server, nicht in diesem Repo)
> so umgestellt, dass normale Frontend-Aufrufe per 301 auf `sanktbonifatius.de` umgeleitet werden
> — cms ist nur noch Datenlager (`wp-json`) und Medien-Host (PDFs, alte Fotos), kein öffentliches
> Frontend mehr. Server-seitige Abrufe, die trotzdem echte WP-Frontend-Seiten brauchen (aktuell nur
> `getSeoHead()` für Beiträge, s.u.), senden dafür die Kennung `SanktBonifatiusAstroBuild/1.0`
> (`BUILD_UA` in `wordpress.js`), die die `.htaccess` ausnimmt.

### Wie es funktioniert (statische Seiten — Regelfall)
- **[`src/lib/seo-static.js`](../src/lib/seo-static.js)** enthält den **eingefrorenen** SEO-Head
  (Titel, Description, OG/Twitter-Tags, JSON-LD) für jede der ~56 statischen Astro-Routen, als
  Objekt `SEO_STATIC['/pfad/']`. Erzeugt am 2026-08-20 per Einmal-Skript aus dem letzten
  `getSeoHead()`-Abruf jeder Seite (Ergebnis Byte-für-Byte identisch zum vorherigen Live-Stand).
- Jede betroffene Seite importiert `{ SEO_STATIC }` statt `{ getSeoHead }` und schreibt
  `const seo = SEO_STATIC['/pfad/'];` (synchron, kein Netz-Call mehr) statt
  `const seo = await getSeoHead('/pfad/');`.
- **Wartung:** Ändert sich der SEO-Text einer Seite inhaltlich (neuer Titel, neue Beschreibung,
  neues Vorschaubild), **muss der Eintrag in `seo-static.js` von Hand angepasst werden** — es gibt
  keinen Abgleich mit WordPress mehr. Bei größeren SEO-Überarbeitungen ggf. das alte
  Einfrier-Muster (`getSeoHead(path)` einmalig aufrufen, Ergebnis übernehmen) wiederholen.
- **`src/lib/content/reisebedingungen.js`**: Die einzige Seite, die früher **echten Inhalt**
  (nicht nur SEO) live aus WP zog (`getPageById(32113)`, Seite „Jugend/Reisebedingungen"), hat
  ihren Rechtstext ebenso eingefroren erhalten (`REISEBEDINGUNGEN_HTML`). Änderungen am Text dort
  von Hand nachpflegen.

### Wie es funktioniert (Beiträge — bleiben bewusst live)
- **`getSeoHead(path)`** in [`wordpress.js`](../src/lib/wordpress.js) bleibt unverändert bestehen
  und wird **nur noch** von [`src/pages/blog/[slug].astro`](../src/pages/blog/[slug].astro)
  (`getSeoHead(post.wpPath)`) sowie für Termin-Detailseiten (`getEventDetail()`, Abschnitt 7)
  aufgerufen — beides erlaubte Live-Ausnahmen (Beiträge/Termine ändern sich laufend, ein
  Einfrieren wäre falsch). Extrahiert `<title>`, `meta[name=description|robots]`, alle
  `og:`/`article:`- und `twitter:`-Metas und alle `application/ld+json`-Blöcke.
- **Domain-Umschreibung:** Render-Domain `cms.sanktbonifatius.de` → Produktiv-Domain
  `PUBLIC_SITE` (`https://sanktbonifatius.de`) **für canonical/og:url**.
- **og:image lokal (seit 2026-07-22):** `extractSeoTags()` biegt WP-Upload-URLs in
  `og:image`/`og:image:secure_url`/`twitter:image` auf das lokale `/uploads/…` um — **aber nur,
  wenn die Datei wirklich im Repo (`public/uploads/`) liegt** (Prüfung per `existsSync`).
  **Nur von `getSeoHead()` aufrufen**, niemals von `getEventDetail()` (Kommentar in `wordpress.js`
  erklärt, warum — Netlify-Function-Bundle-Größe).
- **[`Base.astro`](../src/layouts/Base.astro)** nimmt einen `seo`-Prop (HTML-String, egal ob aus
  `SEO_STATIC` oder live aus `getSeoHead()`). Ist er gesetzt → wird er per `set:html` in den
  `<head>` eingefügt, Standard-Tags (`title`/`description`-Props) werden übersprungen. Ohne `seo`
  greifen die Standard-Tags als Fallback.

> **Fällt WP beim Build aus**, liefert `getSeoHead()` (für Beiträge/Termine) einen leeren String
> → Base nutzt die Standard-Tags, der Build bricht nie ab. `SEO_STATIC`-Seiten sind davon gar
> nicht mehr betroffen, da kein Netz-Call mehr stattfindet.

### Sitemap & robots
- **`@astrojs/sitemap`** in [`astro.config.mjs`](../astro.config.mjs) (braucht `site:` =
  Produktiv-Domain) → erzeugt beim Build `sitemap-index.xml` + `sitemap-0.xml` mit allen
  Astro-Routen.
- **[`public/robots.txt`](../public/robots.txt)** erlaubt Crawling + verweist auf die Sitemap.

### Barrierefreiheit / Bild-SEO
- CSS-Hintergrundbilder (Hero, Kirchorte, Feature-Blöcke) haben `role="img"` + `aria-label`;
  dekorative SVG-Icons `aria-hidden="true"`. Echte `<img>` (Marquee/News/Termine) tragen `alt`.
- **Offen (optional):** CSS-Hintergrundbilder werden von der Google-**Bildersuche nicht
  indexiert**. Wenn Hero/Kirchorte-Bilder dort auftauchen sollen, müssten sie als echte
  `<img>` mit `alt` umgebaut werden (Layout-Aufwand) — bewusst noch nicht gemacht.

---

## 1f. Kurz-URLs (Weiterleitungen) + llms.txt — Astro/Netlify ✅ VORBEREITET (greift beim Go-Live)

> **Hintergrund:** Viele Seiten liegen tief verschachtelt (`/segen-sakramente/taufe/`,
> `/kontakt/newsletter/` …). Die **kommunizierten, gedruckten** Adressen sind aber kurz
> (`/taufe/`, `/newsletter/` …). In WordPress lösen das 301-Redirects in der `functions.php`
> (Team-Handbuch 06, Abschnitt 25.1). **Beim Netlify-Go-Live übernimmt das die Datei
> [`public/_redirects`](../public/_redirects)** — gleiche Wirkung (echte 301), nur ohne PHP.

### Wie es funktioniert
- **[`public/_redirects`](../public/_redirects)** — Netlify-Format `quelle  ziel  301`. Jede
  Kurz-Adresse steht **zweimal** (mit/ohne Schrägstrich), damit beide Schreibweisen greifen.
- Greift **nur auf Netlify** (Server-Ebene) — im lokalen `astro dev` sind die Weiterleitungen
  inaktiv, das ist normal.
- Alle Zielpfade müssen existierende Astro-Seiten sein (sonst 301 → 404). Vor dem Eintragen
  prüfen.

### Aktuelle Kurz-URL-Liste (Quelle der Wahrheit für gedruckte Adressen)
| Kurz-Adresse | Ziel |
|---|---|
| `/taufe/` | `/segen-sakramente/taufe/` |
| `/trauung/` | `/segen-sakramente/trauung/` |
| `/erstkommunion/` | `/segen-sakramente/erstkommunion/` |
| `/firmung/` | `/segen-sakramente/firmung/` |
| `/beichte/` | `/segen-sakramente/beichte/` |
| `/krankensalbung/` | `/segen-sakramente/krankensalbung/` |
| `/trauerfall/` | `/kontakt/trauerfall/` |
| `/katholisch-werden/` | `/kontakt/katholisch-werden/` |
| `/newsletter/` | `/kontakt/newsletter/` |
| `/engagement/` | `/kontakt/engagement/` |
| `/pfarrbuero/` | `/kontakt/pfarrbuero/` |
| `/seelsorge/` | `/kontakt/seelsorge/` |
| `/pastoralteam/` | `/ueberuns/pastoralteam/` |
| `/leitung/` | `/ueberuns/leitung/` |
| `/gemeinschaft/` | `/ueberuns/gemeinschaft/` |
| `/familiengottesdienste/` | `/bonfamily/familiengottesdienste/` |
| `/whatsapp-kanal/` | `/bonfamily/whatsapp-kanal/` |
| `/gottesdienste/` | `/gottesdienst-glaube/gottesdienstordnung/` |
| `/gottesdienstordnung/` | `/gottesdienst-glaube/gottesdienstordnung/` |
| `/pause/` | `/exerzitien2027/` |
| `/exerzitien/` | `/exerzitien2027/` (bis 30.09.2026: `/gottesdienst-glaube/`) |

- **Bewusst KEINE Kurz-URL:** `/gottesdienste-die-beruehren/` (über die Navigation gut
  erreichbar), `/kontakt/` und `/ueberuns/` (sind bereits Top-Level-Adressen).
- **Wartung:** Verschiebt sich eine Zielseite, hier den Pfad anpassen. Neue Kurz-Adresse →
  beide Schreibweisen eintragen **und** Zielseite prüfen.

### llms.txt (für KI-Suche)
- **[`public/llms.txt`](../public/llms.txt)** — strukturierte Seitenübersicht für KI-Assistenten
  (ChatGPT, Perplexity …). Wird auf Netlify automatisch unter `https://sanktbonifatius.de/llms.txt`
  ausgeliefert (wie `robots.txt`). Ersetzt die frühere WP-Variante (Rewrite-Endpoint, 06/Abschnitt 25).
- **Bewirbt die Kurz-Adressen** (konsistent mit `_redirects` + gedruckten Adressen). Wo es keine
  Kurz-URL gibt (z. B. „Gottesdienste, die berühren"), steht der echte Pfad.
- **Wartung:** Bei neuen/verschobenen Seiten `llms.txt` mitpflegen — am besten gemeinsam mit
  `_redirects` und `SEITENVERZEICHNIS.md`.

---

## 1g. Fotos immer lokal einbinden (keine WP-Bild-URLs) — ✅ REGEL seit 2026-07-18

> **Grundregel:** Alle aktuell verwendeten **Fotos** liegen im Repo unter
> [`public/uploads/…`](../public/uploads) und werden **relativ** referenziert
> (`/uploads/JAHR/MONAT/datei.jpg`). **Keine** `https://…sanktbonifatius.de/wp-content/…`-Bild-URLs
> mehr. So ist das Frontend unabhängig vom späteren WordPress-Umzug (Abschnitt 1b), lädt schneller
> und zeigt keine Broken Images bei der DNS-Umstellung. **PDFs** (Pfarrbrief, Flyer, Formulare)
> bleiben bewusst in WordPress (die Sekretärinnen pflegen sie dort) — Cache-Busting via `?v=` (1d).

### Ablauf beim Bau neuer Seiten
1. Benötigte Fotos aus WordPress herunterladen in den passenden Monatsordner, z.B.:
   ```bash
   mkdir -p public/uploads/2026/06
   curl -o public/uploads/2026/06/foto.jpg \
     https://www.sanktbonifatius.de/wp-content/uploads/2026/06/foto.jpg
   ```
2. In der Komponente **relativ** verlinken: `src="/uploads/2026/06/foto.jpg"` bzw. im CSS
   `background-image:url('/uploads/2026/06/foto.jpg')`.
3. Der Pfad `public/uploads/…` wird 1:1 als `/uploads/…` ausgeliefert (lokal wie auf Netlify).

### Prüfen, ob noch WP-Bild-URLs übrig sind
```bash
grep -rn "sanktbonifatius\.de/wp-content" src --include="*.astro" --include="*.js" --include="*.ts" | grep -vi "\.pdf"
```
→ **muss leer sein.** Treffer = Foto noch nicht lokal (herunterladen + Pfad umstellen).
Zuletzt geprüft **2026-07-18**: 0 Treffer (26 Fotos aus Sakramente-/Trauung-/BonFamily-Komponenten
lokalisiert). Übrig bleiben nur PDF-Links (bewusst, siehe oben).

---

## 1h. QR-Kurzlinks `/go/<name>` mit eigener Scan-Zählung — ✅ seit 2026-09-29

> **Zweck (Franks Projekt):** Am Jahresende ablesen können, über welchen QR-Code wie viele
> Menschen auf die Seite kamen (Schaukasten, Pfarrbrief, Weinflaschen-Etikett …). Einzige
> Quelle ist `QR_LINKS` im Repo — die frühere Excel-Tabelle wird seit 2026-12-13 nicht mehr
> verwendet (Werner).

### Wie es funktioniert
- **[`src/lib/qr-links.js`](../src/lib/qr-links.js)** — `QR_LINKS`: pro Kurzlink-Name `ziel`
  (Astro-Pfad), `quelle` (utm_source), `kampagne`, `titel`, optional `medium`
  (Standard `qr`). Felder sind oben in der Datei erklärt.
- **[`src/pages/go/[name].ts`](../src/pages/go/[name].ts)** (`prerender = false`) — zählt den
  Scan und leitet per **302** (nicht 301: Ziel soll änderbar bleiben) auf `ziel` +
  `utm_source/utm_medium/utm_campaign` weiter. Name wird kleingeschrieben verglichen.
  **Unbekannter Name → Startseite** (kein 404; gedruckte Codes bleiben jahrelang im Umlauf).
- **[`src/lib/qr-counter.js`](../src/lib/qr-counter.js)** — Zähler wie `download-counter.js`
  (Abschnitt 1d), Netlify Blobs Store **`qr-scans`**, Schlüssel `<name>:<YYYY-MM>`. Zählt nur
  Namen aus `QR_LINKS` (keine beliebigen Schlüssel von außen). Kein Personenbezug, keine Cookies.
- **Auswertung:** Tabelle „QR-Scans" (Jahre) + „QR-Scans nach Monat" (seit 2026-10-01) auf `/statistik` (Basic-Auth, Abschnitt 1d),
  oben nur Codes mit `aktiv: true` (wirklich im Umlauf), alle übrigen unter „Mögliche weitere
  QR-Scans" (seit 2026-10-01). Wird ein Code gedruckt/eingeführt → `aktiv: true` setzen.
  Jahrestabellen: eine Spalte pro Jahr + Gesamt. GA4 bekommt die UTM-Etiketten zusätzlich, sieht aber nur
  Besucher mit Cookie-Zustimmung → **maßgeblich ist die eigene Zählung.**

### Externe Ziele (z. B. WhatsApp-Kanal)
`ziel` darf auch eine externe `https://`-Adresse sein (seit 2026-10-01, erster Fall
`boniwein-whatsapp` → WhatsApp-Kanal der Pfarrei, für das Weinflaschen-Etikett). Dann hängt
`qrZiel()` **keine** UTM-Etiketten an; GA4 sieht solche Scans nicht (niemand besucht unsere
Seite) — gezählt wird nur über den eigenen Zähler.

### Warum nicht WordPress-Plugin „Redirection"?
`sanktbonifatius.de` ist Astro/Netlify, WP auf `cms.` ist nach außen gesperrt (Regel 0) — ein
WP-Plugin würde für `/go/…` nie greifen. Die Liste liegt deshalb bewusst im Repo, nicht live in WP.

### Neuen Kurzlink anlegen
1. Auftrag (Name, Ziel, Quelle, Kampagne) kommt von Werner oder Frank.
2. Eintrag in `QR_LINKS` ergänzen; **Zielseite vorher prüfen** (existiert der Pfad/Termin?).
3. Lokal testen: `curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" http://localhost:4321/go/<name>`.
4. Commit + Push → Netlify baut, Kurzlink ist live.
5. **Einträge nie löschen oder umbenennen** (gedruckte Codes!) — nur `ziel` anpassen.

> `www.sanktbonifatius.de/go/…` leitet samt Pfad/Parametern auf die Hauptdomain weiter — alte
> `www`-Codes funktionieren also auch. Für neue Codes trotzdem ohne `www` (kürzer → einfacherer Code).

---

## 1i. Gedruckte QR-Codes in der Kirche (feste Alt-Adressen) — ✅ Stand 2026-10-12

> **Grundsatz:** Die QR-Codes in der Kirche St. Bonifatius sind **fest montiert und werden NICHT
> ausgetauscht**. Sie zeigen auf Adressen aus der WordPress-Zeit, die es so nicht mehr gibt.
> Dass sie funktionieren, hängt **allein an Weiterleitungen in
> [`public/_redirects`](../public/_redirects)**. Diese Einträge **nie löschen oder umbenennen**.
> (Neue Codes bitte stattdessen über `/go/<name>` anlegen, Abschnitt 1h.)

### Welche Codes es gibt
| Ort / Schild | Adresse im QR-Code | Ziel heute | Regelblock in `_redirects` |
|---|---|---|---|
| **Digitaler Kirchenführer** (lila Schilder an den Objekten, z. B. „Bonifatius-Reliquie") | `www.sanktbonifatius.de/ueberuns/kirchorte/st-bonifatius/kirche/<objekt>/` | `/kirchorte/st-bonifatius/kirche/#<anker>` | „Digitaler Kirchenfuehrer St. Bonifatius" |
| **Willkommen-Stele** (3 Codes) | `www.bonifatius-ffm.de/qr/geschichte/` | `/kirchorte/st-bonifatius/kirche/` | „GA/GSC-Check 2026-10-12" → „QR-Codes Willkommen-Stele" |
| | `www.bonifatius-ffm.de/ueberuns` | `/ueberuns/` (existiert, keine Regel nötig) | – |
| | `www.bonifatius-ffm.de/seelsorger/` | `/ueberuns/pastoralteam/` | wie oben |
| Ältere Kirchenführer-Codes (Generation vor den lila Schildern, ggf. noch im Umlauf) | `www.sanktbonifatius.de/qr/<objekt>/` | `/kirchorte/st-bonifatius/kirche/#<anker>` | „Ältere QR-Codes Kirchenführer (/qr/...)" |

Die Anker (`#taufstein`, `#reliquie`, `#madonna`, `#mariengemaelde` …) sind die `id`-Attribute auf
der Kirchen-Seite (`KircheCards.astro` / `kirche.js`). **Anker-ID nie umbenennen**, ohne die
Regeln mitzuziehen.

### Weiterleitungskette (wichtig für die Fehlersuche)
```
www.bonifatius-ffm.de/<pfad>      301  (All-inkl, Domain-Weiterleitung, reicht den Pfad 1:1 durch)
→ www.sanktbonifatius.de/<pfad>   301  (Netlify, www → ohne www)
→ sanktbonifatius.de/<pfad>       301  (Regel in public/_redirects)
→ sanktbonifatius.de/<ziel>       200
```
- Die Domain **`bonifatius-ffm.de`** liegt bei **All-inkl** (Nameserver `ns5/ns6.kasserver.com`),
  nicht bei Netlify. Sie leitet jeden Pfad unverändert weiter. **Ein toter Stelen-Code ist deshalb
  fast nie ein DNS-Problem**, sondern eine fehlende Regel in `_redirects`. Die Domain muss aber
  registriert und die Weiterleitung bei All-inkl aktiv bleiben, sonst sind alle drei Stelen-Codes tot.
- **Reihenfolge in `_redirects` beachten:** Netlify nimmt die **erste** passende Regel. Die
  Wildcards `/ueberuns/kirchorte/*` und `/gottesdienst-glaube/segen-sakramente/*` würden sonst
  spezielle Alt-Adressen auf nicht existierende Ziele umleiten. Spezielle Regeln gehören
  **oberhalb** dieser Wildcards.
- **Schlussstrich:** Netlify behandelt `/pfad` und `/pfad/` beim Regel-Abgleich gleich (Regeln
  trotzdem in beiden Schreibweisen eintragen, wie in der ganzen Datei). Für serverseitig
  gerenderte Seiten (`prerender = false`) ergänzt die Middleware (`src/middleware.ts`) den
  Schlussstrich per 301.

### Wenn ein Code „nicht funktioniert"
1. **Foto vom Code machen und entschlüsseln**: Die gedruckte Beschriftung sagt nichts über die
   Adresse; die Stelen-Codes zeigen z. B. auf eine ganz andere Domain. Auf dem Mac geht das ohne
   Zusatzsoftware: Foto mit `sips -s format jpeg IMG_1234.HEIC --out qr.jpg` umwandeln, dann
   mit einem kurzen Swift-Skript über Apples Vision-Framework (`VNDetectBarcodesRequest`,
   Symbologie `.qr`, `payloadStringValue` ausgeben) auslesen. Alternativ mit der Handy-Kamera
   den Link anzeigen lassen, ohne ihn zu öffnen.
2. **Kette prüfen:** `curl -sIL "<adresse-aus-dem-code>" | grep -iE '^(HTTP|location)'`. Endet
   sie auf 404, fehlt die Regel.
3. **Regel eintragen** (beide Schreibweisen, oberhalb der Wildcards), Zielseite vorher auf 200
   prüfen, Commit + Push, nach dem Deploy (~90 s) die Kette erneut mit `curl` prüfen.
4. Diese Tabelle hier ergänzen.

---

## 1j. Netlify-Credits sparen: Pushes bündeln, Bilder klein halten — ✅ REGEL seit 2026-11-03

> **Hintergrund (Werner, 2026-11-03):** Pro-Tarif = 3.000 Credits/Monat; im September 3.900
> verbraucht. **Jeder Push auf `main` = ein Production-Deploy = 15 Credits** (46 Deploys = 690
> Credits). Zweitgrößter Posten ist das **Datenvolumen** (529 Credits), vor allem durch
> Originalfotos mit bis zu 21 MB. Verbrauch: Netlify → Team „Sankt Bonifatius" → Usage & billing.

### Regeln
1. **Lokal committen ist kostenlos — pushen nur gebündelt**, wenn ein Stand wirklich fertig ist.
   Mehrere Commits in einem Push = **ein** Deploy. Der `Doku:`-Commit (Regel 5) bleibt ein eigener
   Commit, geht aber im selben Push mit raus.
2. **Vor jedem Push `npm run build`** — macht der Hook (unten) automatisch.
3. **Keine leeren „Rebuild:"-Commits** als Routine. WP-Inhalte lösen ihren Rebuild selbst aus (1c).
4. **Bilder vor dem Einbinden verkleinern:** normal max. **1600 px** lange Kante, möglichst
   **< 300 KB**; Bildleisten/kleine Vorschauen **600 px**, möglichst **< 100 KB**.
5. **Große PDFs und Videos nicht ins Repo.** ⚠️ Offen: Abstimmung mit der Regel aus 1g/Hosting-Stand
   („PDFs immer lokal"), betrifft z. B. Finanzbericht-PDF (13,5 MB) und Sommerfreizeit-Video (14,2 MB).

### Werkzeug 1: Push-Sperre `.githooks/pre-push`
Läuft bei jedem `git push` auf `main` automatisch und bricht ab, wenn
- eine **neue oder geänderte Datei unter `public/` größer als 1 MB** ist (Ausnahme seit 2026-11-24, Franks
  Freigabe: Geschichten-Videos `public/uploads/jubilaeum/geschichten/*.mp4` bis 8 MB), oder
- **`npm run build` fehlschlägt** (Log: `/tmp/bonastro-prepush-build.log`, Dauer ca. 30 s).

Aktiviert über `git config core.hooksPath .githooks` — das setzt `npm install` per
`prepare`-Skript in `package.json` automatisch (also auch bei Lovis nach dem nächsten
`npm install`). Notfall-Umgehung: `git push --no-verify`.

### Werkzeug 2: `scripts/bilder-verkleinern.sh`
```bash
scripts/bilder-verkleinern.sh public/uploads/2026/11/foto.jpg            # normal: 1600 px
scripts/bilder-verkleinern.sh --leiste public/uploads/2026/11/foto.jpg   # Bildleiste: 600 px
scripts/bilder-verkleinern.sh --pruefen                                  # alle Dateien > 1 MB
```
Nur macOS-Bordmittel (`sips`). Ersetzt die Datei an Ort und Stelle; das **Original** wird vorher
nach `bilder-originale.nosync/<datum>/` gesichert (gitignored, nicht in iCloud). JPG wird mit
abnehmender Qualität (82 → 70, nicht tiefer, damit nichts matschig wird) gespeichert, bis das Ziel passt; PNG bleibt PNG (Logos/Transparenz).
Erneuter Aufruf derselben Datei arbeitet immer vom gesicherten Original aus.

---

## 2. WordPress-Anbindung (`src/lib/wordpress.js`)

Zentrale Datei für alle WP-Zugriffe. Wichtige Bausteine:

- **`WP_API`** — Basis-URL zum Dev-Server (server-seitig, absolut).
- **`getPageById(id)` / `getPage(slug)`** — holt eine Seite, ruft `stripNavFromContent()` auf.
- **`stripNavFromContent(html)`** — bereinigt den rohen WP-HTML:
  - entfernt die **bh3a-Nav** (`<div class="bh3a-hdr">`) — sonst doppelte Navigation
  - entfernt das **Suchoverlay** (`<div class="bh3a-srch-ov">`)
  - schneidet **WP-Events + WP-News** heraus (siehe Abschnitt 4)
  - patcht relative URLs `'/wp-json/'` → `'/wp-proxy/wp-json/'` und `'/wp-content/'` → `'/wp-proxy/wp-content/'`
    damit client-seitige Scripts im WP-Content über den Proxy laufen
  - entfernt das Nav-Hamburger-Script
- **`cache: 'no-store'`** beim Fetch — sonst zeigt der Dev-Server alte Inhalte.

### Wichtige WP-Daten
| Was | Wert |
|-----|------|
| Startseite (Design „home6") | Page-ID **45758** auf dem Dev-Server |
| REST-Endpunkte | `/wp-json/wp/v2/pages/{id}`, `/posts`, `/event`, `/media/{id}` |
| Page-Content-Feld | `content.rendered` (fertiges HTML inkl. eingebetteter `<style>`-Blöcke!) |

> **Achtung:** WP liefert pro Seite einen riesigen HTML-Blob inkl. aller Theme-Styles
> in `<style>`-Blöcken. Diese Styles gelten auch für unseren eingefügten Content.
> Deshalb dürfen unsere Komponenten **nie** dieselben Klassennamen wie das WP-Theme nutzen.

---

## 3. Die goldene Regel: eigene CSS-Präfixe

**Das größte Zeitfresser-Problem war:** Unsere Komponenten nutzten anfangs WP-Theme-Klassen
(`bh2-vt`, `bh2-news`, `bh2-nc`). Da der WP-Content seine eigenen Styles für genau diese
Klassen mitliefert (teils mit `!important`), gewann immer das WP-CSS — unsere Änderungen
hatten **keine Wirkung**.

### Lösung — Präfix `astro-` für ALLE eigenen Komponenten
| WP-Theme (verboten für uns) | Unser Präfix |
|-----------------------------|--------------|
| `bh2-vt`, `bh2-vt-card` … | `astro-ev`, `astro-ev-card` … |
| `bh2-news`, `bh2-nc` … | `astro-news`, `astro-nc` … |

So kollidiert nichts mehr — WP-Theme-Änderungen können unsere Seiten nie zerstören.
**Beim Bau jeder neuen Komponente: eindeutiges `astro-...`-Präfix wählen.**

---

## 4. WP-Sektionen herausschneiden & eigene einsetzen

Die WP-Startseite enthält im Content fertige Events- und News-Blöcke, die wir durch
unsere Astro-Komponenten ersetzen. Reihenfolge im WP-Content der Startseite:

```
Hero → Quicklinks → Programm → Sakramente → [Events] → [News] → Kirchorte → Marquee → Bild-Text-Blöcke → "Neugierig" → (Footer fehlt im Content)
```

Wir schneiden **nur den mittleren Block** (Events + News) heraus und behalten alles davor
und danach. Dazu in `wordpress.js`:

- **`removeRange(html, startMarker, endMarker)`** — schneidet von `startMarker` bis
  (ausschließlich) `endMarker`. Konkret: von `<section class="bh2-vt"` bis
  `<div class="bh3a-kirch">`.
- **`<style>`-Blöcke aus dem entfernten Bereich werden bewahrt** (z.B. Lightbox-CSS,
  das spätere Sektionen brauchen) — sonst zerschießt es Inhalte weiter unten
  (Lektion: Sakrament-Symbole wurden riesig, weil ihr CSS im entfernten Teil lag).
- An der Schnittstelle wird ein Platzhalter `ASTRO_SLOT` (`<!--ASTRO-EVENTS-NEWS-SLOT-->`)
  eingesetzt.

### In `index.astro`: Content am Platzhalter teilen
```astro
const html = page?.content?.rendered ?? '';
const [beforeSlot, afterSlot] = html.includes(ASTRO_SLOT)
  ? html.split(ASTRO_SLOT) : [html, ''];
---
<div class="wp-content" set:html={beforeSlot} />
<EventCalendar />
<NewsGrid />
{afterSlot && <div class="wp-content" set:html={afterSlot} />}
```
So erscheinen die Astro-Komponenten **exakt an der richtigen Stelle** statt am Seitenende.

> **Warum nicht per Div-Matching entfernen?** Der WP-HTML ist tief verschachtelt und
> die naive `<div>`-Zählung scheitert, weil `<div` auch in `<script>`-/`<style>`-Text
> vorkommt. Marker-basiertes `removeRange` ist robuster. **Niemals** eine `while`-Schleife
> ohne Abbruch-Sicherung bauen — das hängte den Server in einer Endlosschleife auf.

---

## 4b. Nav + Footer sind global (im Base-Layout) — pro Seite NICHT nochmal einbinden

**Nav und Footer sind auf jeder Seite identisch.** Sie stehen darum **einmalig** in
[`src/layouts/Base.astro`](../src/layouts/Base.astro):

```astro
<body>
  <Nav />
  <div class="page-wrap"><slot /></div>
  <Footer />
</body>
```

→ **Jede Seite, die `Base.astro` nutzt, bekommt Nav + Footer automatisch.**
In den einzelnen `src/pages/*.astro` also **nicht** mehr `Nav`/`Footer` importieren oder
einsetzen — nur den seitenspezifischen Inhalt zwischen `<Base>…</Base>` schreiben:

```astro
---
import Base from '../layouts/Base.astro';
import PageHeader from '../components/PageHeader.astro';
---
<Base title="…">
  <PageHeader … />
  <!-- nur die einzigartigen Sektionen dieser Seite -->
</Base>
```

> **Spart Bauarbeit:** Eine neue Seite braucht nur ihren eigenen Inhalt; die wiederkehrenden
> Rahmen-Elemente (Nav, Footer) sind schon da. Beide bleiben dadurch auch garantiert konsistent.

---

## 5. Die Navigation (`src/components/Nav.astro`)

Die Nav ist die wichtigste wiederverwendbare Komponente. Aufbau (Präfix `bh3a-`,
übernommen vom Original-Design, da eigenständige Komponente ohne WP-Kollision):

### Struktur (von links nach rechts)
1. **Brand/Logo** (`.bh3a-brand`) — ganz links
   - Logo-Bild **80×80px**, `border-radius: 50%` (rund). Größe ist vorgeschrieben!
   - daneben zweizeilig: „Sankt Bonifatius" (Playfair Display) + „Frankfurt am Main"
2. **Social-Icons** (`.bh3a-soc`) — Instagram, YouTube, Facebook, WhatsApp als SVG
   - `margin-left: auto` schiebt sie + die Nav nach rechts, **Brand bleibt links**
3. **Desktop-Nav** (`.bh3a-rnav`) — Dropdown-Menüs (`.bh3a-dd` mit `.bh3a-dd__menu`):
   - „Über uns", „Kontakt", „Downloads" — je mit Untermenü
   - Dropdowns öffnen per `:hover` (Desktop)
4. **Spenden-Button** (`.bh3a-btn-spd`) — ganz rechts
   - `background: #9a2d2d`, weiße Schrift, `border-radius: 50px` (Pille)

### Verhalten & Stil
- Header `position: fixed`, halbtransparent dunkel + `backdrop-filter: blur(8px)`, `z-index: 1000`
- Höhe 80px, `max-width: 1280px`, zentriert
- **Mobil (≤860px):** Social + Desktop-Nav ausgeblendet, **Hamburger** erscheint
  (per JS erzeugt). Klick öffnet Vollbild-Overlay-Menü, Dropdowns per Klick (data-open),
  ESC + Außenklick schließen.
- Das `<style is:global>`, damit die Styles greifen; Script erzeugt Hamburger + Logik.

### Wichtige Farben (Design-Tokens)
| Zweck | Farbe |
|-------|-------|
| Akzent / Spenden / Icons (Bordeaux) | `#9a2d2d` (hover `#7e2424`) |
| Gold-Hover | `#c5a55a` |
| Helle Schrift auf dunkel | `#f0e8d8` / `#d4c9b5` |
| Dunkle Überschrift | `#2c2420` |
| Gedämpfter Text | `#928269` / `#6b5c52` |
| Warmer Karten-Hintergrund | `#f7f3ef` |

---

## 6. „Aktuelles": Beiträge + News (`NewsGrid.astro` / `BlogGrid.astro`)

**„Aktuelles" mischt zwei WP-Inhaltstypen, gleichberechtigt nach Erscheinungsdatum:**
- **Beiträge** = Standard-Posts (WP-Menü „Beiträge", `/wp/v2/posts`).
- **News** = Custom-Post-Type **`pin`** (WP-Menü „News", `/wp/v2/pin`) — Typ **Bild, Video
  oder Fotogalerie**.

### Datenquelle (`getAktuelles()` in `wordpress.js`)
- Holt alle Beiträge (`posts?per_page=100&_embed`) **und** alle News, normalisiert beide auf
  `{kind, type, date, title, link, excerpt, image, galleryCount}`, mischt + sortiert **nach
  `date` absteigend**. `getAktuelles(limit)` schneidet auf `limit` zu (0 = alle).
- **Stand seit 2026-08-25:** Die ACF-Felder der News (Typ, Bild, Untertitel, Beschreibung,
  Video, Galerie) liefert WordPress per `register_rest_field` (`functions.php`) als Feld
  **`pin_data`** direkt über `/wp/v2/pin` — `getNewsPins()` liest es von dort. Der frühere
  Umweg über den Datenblock `window.__BONI_PINS` der Startseite ist **abgelöst**.
  Fehlt `pin_data` (z. B. nach einem WP-Theme-Wechsel, der die `functions.php` ersetzt),
  erscheinen News ohne Bild/Typ; Beiträge bleiben unberührt.

### Darstellung
- **`NewsGrid.astro`** (`astro-news`/`astro-nc`) — Startseiten-Teaser, `limit = 3`
  (vom 2026-10-11 bis 2026-11-01 vorübergehend 6), 3-Spalten-Grid. Optional **angepinnter Beitrag** oben links
  (Konstante `PIN_SLUG` in `NewsGrid.astro`, aktuell leer = kein Pin; 2026-10-11 bis 2026-11-01 war es die
  Kommunikationsumfrage `ihre-meinung-zaehlt`): roter
  Rahmen + Badge „Umfrage – jetzt mitmachen"; `getAktuelles(limit, pinSlug)` holt ihn an Position 1.
  **Pin setzen:** Slug des Beitrags in `PIN_SLUG` eintragen.
  Beiträge mit eigener Schwerpunkt-Kachel (s. u.) stehen in `SCHON_ALS_KACHEL` und erscheinen hier nicht;
  weitere Beiträge lassen sich über `AUSGEBLENDET` von der Startseite nehmen (im BoniBlog bleiben sie).
- **`SchwerpunktKacheln.astro`** (`astro-sk`, seit 2026-12-23) — drei feste Kacheln auf der Startseite vor
  „Aktuelles" und (seit 2026-12-24) danach den Veranstaltungen (Weihnachtsgottesdienste, 100 Jahre, Virtueller Kirchenführer). Austauschen: Eintrag in `kacheln`
  ändern und `SCHON_ALS_KACHEL` in `NewsGrid.astro` nachziehen.
- **`BlogGrid.astro`** (`astro-blog`/`astro-bc`) — BoniBlog-Seite, `getAktuelles()` (alle ~33),
  erste 9 sichtbar, „Mehr anzeigen" blendet weitere **bereits gerenderte** Karten ein
  (kein Client-Nachladen/-Mischen mehr nötig).
- **Typ-Badge** (SVG, kein Emoji) oben links auf dem Bild: Video → Play-Icon „Video";
  Galerie → Stack-Icon „N Fotos". Beiträge + Bild-News: kein Badge.
- Featured-Image Beiträge via `post._embedded['wp:featuredmedia'][0].source_url`;
  News-Bild aus dem Blob (`i`). Hintergrund `#f7f3ef`, Hover `translateY(-3px)`.
- Responsiv: 860px → 2 Spalten, 600px → 1 Spalte.

### Klickverhalten: News → Lightbox (`NewsLightbox.astro`)
- **Beiträge** verlinken auf ihre WP-Permalink-Seite (funktioniert).
- **News-Kacheln** dürfen das **nicht** — die `pin`-Permalink-Seite (`/pins/…`) ist im
  Headless-Setup **leer** (im Original wurden Galerien per Lightbox gezeigt, nie als eigene
  Seite). Daher tragen News-Kacheln `data-news-id={id}`; `NewsLightbox.astro` fängt den Klick
  ab (`preventDefault`) und öffnet eine **Lightbox**:
  - **Galerie** → alle Bilder aus `gallery` (`g`) mit Blättern (‹ ›, Pfeiltasten), Zähler „n / N".
  - **Bild** → Einzelbild + Excerpt als Untertitel.
  - **Video** → `<video>` bzw. YouTube/Vimeo-`<iframe>`. **Empfohlen: YouTube-Link** — nur dann
    kommen Kachel-Vorschaubild und Hoch-/Querformat automatisch (`youtubeThumbnail()`,
    `youtubeOrientation()` in `wordpress.js`); bei einer direkt hochgeladenen MP4 bliebe die Kachel
    ohne Bild, weil das Feld „Bild" nur bei Typ „Bild" pflegbar ist. Videos für die News im
    **Querformat** (16:9) aufbereiten; Hochkant-Material mit unscharfem Hintergrund auffüllen.
    Erster Video-Pin: „Warum meine Kirche geiler ist als deine" (Weintasting-Reel, 2026-10-14).
    Anlegen: WP **News → Neu**, Typ „Video", Link im Feld „Video", Untertitel = Kachel-Kurztext;
    Veröffentlichen löst den Rebuild aus (Abschnitt 1c).
  - Schließen per ✕, Hintergrundklick, ESC. Daten als JSON (`#astro-news-data`) aus `getNewsPins()`.
- `<NewsLightbox />` wird **einmal pro Seite** eingebunden (Startseite + BoniBlog).

### Beitrags-Detailseiten (`src/pages/blog/[slug].astro`)
- **Eine** dynamische Route erzeugt per **`getStaticPaths()`** beim Build **automatisch je
  Beitrag eine eigene Astro-Seite** (`getPosts()` holt alle Posts mit Volltext). Neue Beiträge
  erscheinen beim nächsten Build von selbst — **kein Programmieren pro Beitrag**, Pflege weiter
  im WP-Admin.
- Beitrags-Kacheln verlinken daher **intern** auf `/blog/<slug>/` (in `getAllPosts()` gesetzt),
  **nicht** mehr auf die WP-Permalink-Seite → Beiträge bleiben im Astro-Design.
- Aufbau: **Bild-Hero** (Beitragsbild als Hintergrund + Titel-Overlay + Datum-Eyebrow) →
  `content.rendered` in einem Prosa-Container (`.astro-post__content`, eigene Klassen). Ohne
  Beitragsbild fällt der Hero auf einen Farbverlauf zurück (`--plain`). WP-Titel-Entities werden
  dekodiert. SEO je Beitrag aus SEOPress via `getSeoHead(wpPath)`.
- **Bild-Fallstrick (wichtig):** `_embedded`/`wp:featuredmedia` ist **unzuverlässig** (mal befüllt,
  mal leer — deshalb fehlten anfangs alle Beitragsbilder). Bilder daher IMMER über die ID
  (`featured_media`) mit `resolveMediaUrls()` (gebündelter `/media?include=`-Call) auflösen.
  Gilt auch für Termine (`event_meta.image`).
- **Bild-Fallstrick 2 — Beitragsbild fehlt, obwohl im Editor gesetzt:** Mediendateien erben den
  Status ihres Eltern-Eintrags (`status: inherit`, Feld `post`). Wurde das Bild in einem Entwurf
  hochgeladen, der später gelöscht/ersetzt wurde (z. B. Eltern-ID existiert nicht mehr), liefert
  die öffentliche REST-API `GET /wp-json/wp/v2/media/<id>` **401 `rest_forbidden`** → `resolveMediaUrls()`
  findet keine URL, der Beitrag erscheint ohne Bild (Hero-Farbverlauf). Prüfen: Media-ID aus
  `featured_media` öffentlich abrufen (ohne Login). **Fix:** Bild dem veröffentlichten Beitrag
  zuordnen (WP-Admin: Mediathek → Bild → „Hochgeladen zu" / per REST `POST /wp/v2/media/<id>`
  mit `{"post": <Beitrags-ID>}`; danach 200). Dann Rebuild auslösen (Zuordnung allein triggert den
  Webhook nicht — Beitrag neu speichern oder Netlify „Trigger deploy"). **Vorbeugen:** Beitragsbild
  im Beitrag selbst hochladen, nicht in einem Entwurf, der später verworfen wird.
  (Fall 03.10.2026: Beitrag „Ihre Meinung zählt!", Media 53310 hing an Eltern-ID 53308.)
  **Wiederkehrender Fall „Termin ohne Vorschaubild" (Fiat Lux, 11.10.2026):** Termine werden oft per
  „Duplizieren" angelegt; das Bild hängt dann am **ersten** Termin. Wird dieser gelöscht (Papierkorb),
  verliert das Bild den öffentlichen Status → 401 → alle Kopien ohne Bild (Media 50889 hing an Termin
  50908 im Papierkorb). Gilt für Termine wie Beiträge. **Nie den Original-Termin löschen**, solange Kopien
  existieren; Fix wie oben (Bild per REST einem veröffentlichten Termin zuordnen; am 2026-10-11 für
  alle 9 betroffenen Bilder erfolgt). Vorbeugen: Bild nicht am Termin hochladen, sondern aus der
  Mediathek (Ordner „Termine") wählen — Details Team-Handbuch 05. Technische Absicherung: WP-Hook
  `sb_release_attachments` (`docs/wordpress-hooks/medien-freigeben.php`, seit 2026-10-11 in WP aktiv).
- **News** dagegen haben keine Detailseite (leere WP-Permalinks) → Lightbox (siehe oben).

---

## 7. Termin-Kacheln (`EventCalendar.astro`) — Präfix `astro-ev`

> **Diese Komponente wird auch auf anderen Seiten gebraucht** (z.B. Terminkalender).
> Sauber wiederverwendbar halten.

### Props (seit „Gottesdienst & Glaube", Seite 45667)
Die Komponente ist per Props anpassbar; **Defaults = bisheriges Startseiten-Verhalten** (Startseite
bleibt ohne Props unverändert):
| Prop | Default | Wirkung |
|------|---------|---------|
| `heading` | `Unsere nächsten Veranstaltungen` | Überschrift über den Kacheln |
| `moreHref` | `/terminkalender/` | Ziel des „Alle Termine →"-Links |
| `category` | `0` | event-category-**ID**; gesetzt → zeigt **nur** Termine dieser Kategorie |
| `categoryLabel` | `''` | Klarname der Kategorie (z.B. `Engagiert Leben`) — für den Hinweistext, wenn es keine weiteren Termine gibt (siehe Regel unten) |

`category` landet als `data-category` auf `<section class="astro-ev">`; das Client-Script liest es und
filtert zusätzlich zum Datum (`per_page` auf 100 erhöht, damit eine Kategorie-Teilmenge reicht).
Kategorie-IDs liefert `/wp-json/wp/v2/event-category`. Beispiel (Seite „Gottesdienst & Glaube"):
```astro
<EventCalendar heading="Nächste Gottesdienst-Termine" category={2587} categoryLabel="Gottesdienst & Glaube" />
```

### ⭐ Regel: Verhalten bei wenigen/keinen Terminen (gilt für ALLE Terminblöcke)
Der Block hat drei Spalten (2 Vorschau-Kacheln + „Weitere Termine"). Je nach Terminzahl
**graceful degradieren** — niemals eine hängende „Lädt …"-Kachel oder leere Lücke zeigen:
- **≥ 3 Termine:** Kachel 1 + 2 = nächste zwei Termine, Spalte 3 = Liste „Weitere Termine" (`slice(2,6)`).
- **Genau 2 Termine:** beide Kacheln gefüllt, „Weitere Termine" zeigt den Hinweistext (s.u.).
- **Nur 1 Termin:** **zweite Vorschau-Kachel entfällt** (kein Platzhalter), Grid wird 2-spaltig;
  „Weitere Termine" zeigt den Hinweistext.
- **0 Termine:** beide Kacheln entfallen, nur „Weitere Termine" mit Hinweistext.

**Hinweistext** (Überschrift bleibt immer „Weitere Termine"): bei gesetztem `categoryLabel`
„*Aktuell keine weiteren Termine im Bereich „&lt;Label&gt;".*", sonst „*Aktuell keine weiteren Termine.*".
(„Bereich" statt „Programmsparte/Kategorie" — Sprachgebrauch der Seiten.) Die Spaltenzahl passt
sich automatisch der Zahl sichtbarer Kacheln an. Umgesetzt im Client-Script von `EventCalendar.astro`.

> **Wichtig — das ist Datenpflege, kein Code-Thema:** Füllen sich die zweite Kachel/Liste nicht,
> liegt es daran, dass im WordPress zu wenige Termine dieser **Kategorie** zugeordnet sind. Sobald
> das Pfarrbüro mehr Termine der Kategorie zuweist, erscheinen sie beim nächsten Build automatisch.

- **Client-seitig** (Browser-Script) Fetch über Proxy: `/wp-proxy/wp-json/wp/v2/event?per_page=30`
- Filter: nur kommende Termine (`event_meta.start_date >= heute`, Format `YYYYMMDD`), aufsteigend sortiert
- Layout: **3-Spalten-Grid**, `align-items: stretch` (alle Spalten gleich hoch!)
  - **Spalte 1 & 2:** große Kacheln (Bild **220px**, Titel, Untertitel auf 3 Zeilen geklemmt)
  - **Spalte 3:** Liste „Weitere Termine" (Einträge 3–6, also `slice(2,6)`)

### event_meta-Felder (vom WP-Plugin)
| Feld | Inhalt | Beispiel |
|------|--------|----------|
| `start_date` | Datum `YYYYMMDD` | `20260918` |
| `times` | Uhrzeit-Text | `19:30 Uhr` |
| `location` | Ort (Freitext) | `St. Bonifatius, Großer Pfarrsaal` |
| `church` | Kirchort-Kürzel | `bonifatius`, `aposteln`, `georgen`, `judas` |
| `subtitle` | Untertitel | … |
| `image` | Media-ID (separat laden) | `50079` |

- **Kirchort-Mapping:** `church`-Kürzel → voller Name (`bonifatius` → „St. Bonifatius" …)
- **Bild laden:** separater Fetch `/wp-proxy/wp-json/wp/v2/media/{id}?_fields=source_url`,
  dann absolute Dev-URL auf `/wp-proxy` umschreiben (Browser-SSL!):
  ```js
  d.source_url.replace(/^https?:\/\/dev\.sanktbonifatius\.de(\.w021941a\.kasserver\.com)?/, '/wp-proxy')
  ```
- **Meta-Zeile:** „Mo, 18. Juni 2026 · 19:30 Uhr · St. Bonifatius"
- **Liste:** kompakt — pro Eintrag eine schmale Datumszeile (SVG-Kalender + Tag + Monat + Zeit
  **nebeneinander**) + Titel darunter. `astro-ev-list__items` nutzt
  `flex-direction:column; justify-content:space-between` → füllt die Spaltenhöhe gleichmäßig.

### Termin-Detailseiten (`src/pages/termine/[slug].astro`)
- Wie bei den Beiträgen: **eine** dynamische Route erzeugt per `getStaticPaths()` beim Build
  **je Termin eine Astro-Seite** (`getEventsFull()` — alle Termine, Bild-IDs gebündelt in EINEM
  `/media`-Call aufgelöst).
- **Aufbau:** Bild-Hero (Terminbild als Hintergrund + Titel-Overlay) → Untertitel
  (`event_meta.subtitle`) → **kompakte Meta-Zeile in EINER Zeile** (Datum · Uhrzeit · Ort;
  Kirchort nur, wenn nicht schon im Ort enthalten) → **Beschreibung**. `start_date`/`end_date`
  Format `YYYYMMDD`. Ohne Bild fällt der Hero auf einen Farbverlauf zurück.
- **Beschreibung-Fallstrick:** Termine haben **keinen REST-Fließtext** (`content` ist leer).
  Die Beschreibung steht nur in der **gerenderten** WP-Seite im Theme-Container
  `pbm-body-inner` (nach dem Meta-Block). `getEventDetail(path)` holt die Seite **einmal** und
  liefert SEO-Head **und** Beschreibung (extrahiert die `<p>`/`<h*>`/`<ul>`-Blöcke, entfernt
  Meta + fette Datums-Wiederholung). Spart einen zweiten Fetch je Termin.
- **Verlinkung:** Beide Termin-Komponenten (`EventCalendar`, `CalendarOverview`) sind
  client-seitig; sie setzen den Karten-`href` jetzt via `localPath(event.link)` =
  **Pfad der WP-URL** (`/termine/<slug>/`) → interne Astro-Detailseite statt alter WP-Seite.

### Terminkalender `/terminkalender/` — drei Ansichten (seit 2026-10-14)
Drei Terminarten, drei Quellen, **ein** Kalender (`CalendarOverview.astro`, SSR, `prerender = false`):

| Art | Quelle | Funktion |
|-----|--------|----------|
| Highlights (inkl. Fiat Lux …) | WordPress-Termine (`event`) | `getUpcomingEvents()` |
| Weitere Termine (Gruppentreffen, kurzfristig) | **Pfarrbrief-Word-Datei** in der WP-Mediathek | `getWeitereTermine()` in `wordpress.js` |
| Gottesdienste | ChurchDesk | `getGottesdienste()` in `churchdesk.js` (nur nächste 60 Tage) |

- **Buttons oben:** *Highlights* (Karten + Filter, wie bisher) · *Alle Termine* (Tabelle: Highlights + Weitere) ·
  *Alle Termine mit Gottesdiensten* (Tabelle + ChurchDesk). Alles steht serverseitig im HTML, der Button
  schaltet nur um; Startansicht per `?ansicht=highlights|alle|alle-gd` (Standard: Highlights).
- **Darstellung Tabelle:** keine Kennzeichnung „Highlight/Weiterer Termin/Gottesdienst" (Wunsch Werner,
  2026-10-14), stattdessen hervorgehobene Titel (Playfair, fett). **Filter in allen Ansichten:** Highlights
  wie bisher (Monat, Kirchort, Kategorie, Heute/Diese Woche); Tabellen nur nach **Zeiträumen** (Monat,
  Heute, Diese Woche, Nächste 30 Tage), weil Weitere Termine keine Kategorie haben.
- **Startseite:** unverändert — drei Highlight-Kacheln, „Alle Termine" führt nach `/terminkalender/`.
- **Pfarrbrief-Datei:** `getWeitereTermine()` nimmt unter den 40 jüngsten Dokument-Uploads die neueste
  `.docx`, deren Dateiname „pfarrbrief" enthält (z. B. `Pfarrbrief_Word_17.10-01.11.2026.docx`), und liest
  per `mammoth` **nur die Tabelle in „Teil II"** (Kopfzeile `DATUM | UHRZEIT | GRUPPE/TREFFPUNKT | THEMA |
  KIRCHORT/ORT`, erkannt an der Kopfzeile, nicht an der Position). Vergangene Termine fallen heraus; WP
  down / Datei fehlt → leere Liste, Seite bricht nie ab. **Workflow:** neuen Pfarrbrief (Word) in die
  Mediathek hochladen, Dateiname mit „Pfarrbrief" — sofort live, **kein Rebuild nötig** (Seite fragt bei
  jedem Aufruf frisch ab). Ordner-ID ist per REST nicht ablesbar, daher kein `rml_folder`-Filter.
- **Lokal** zeigt Ansicht 3 keine Gottesdienste, solange `CHURCHDESK_API_TOKEN` in `.env` fehlt.

> **Muster (gilt für Beiträge UND Termine):** WP liefert die Liste; eine `[slug].astro`-Route
> baut die Detailseiten automatisch. Neue Inhalte erscheinen beim nächsten Build von selbst.

---

## 8. Wiederkehrende Lektionen (Zeitfresser vermeiden)

1. **CSS wirkt nicht?** → Klassenname kollidiert mit WP-Theme. **`astro-`-Präfix** nutzen.
   Prüfen mit: `curl -s http://localhost:4321/ | grep -o "klassenname[^}]*}"` (zeigt alle CSS-Regeln).
2. **Keine Browser-Wirkung trotz Server-Änderung?** → Dev-Server **neu starten**
   (server-seitiger Code wird nicht per HMR neu geladen). JS-Module hartnäckig gecacht
   → **privates Fenster** öffnen, nicht nur CMD+R.
3. **Inhalte verschwinden?** → `removeRange`/Schnitt zu großzügig. Immer prüfen, was
   **vor UND nach** dem entfernten Block steht (Reihenfolge per Positions-Scan).
4. **Bilder dunkel/leer?** → entweder kein `image` im Event ODER absolute Dev-URL nicht
   auf `/wp-proxy` umgeschrieben (Browser blockt Dev-SSL).
5. **Symbole/Elemente plötzlich riesig?** → CSS-`<style>`-Block wurde mit weggeschnitten.
   `<style>`-Blöcke aus entferntem Bereich **bewahren**.
6. **Server hängt / lädt 30s+?** → Endlosschleife (z.B. `while(includes(...))` ohne
   Abbruch). Marker-basiert + Sicherungs-Counter arbeiten.
7. **Keine Emoji als Icons** (UI-Regel) → SVG nutzen (z.B. Kalender-Icon in der Terminliste).
8. **Sektion zu breit / „klebt" am Nachbarn?** → Full-Bleed (`100vw; left:50%; margin-left:-50vw`)
   lässt den **Inhalt** bis an den Bildschirmrand laufen, während andere Sektionen ihren Inhalt
   auf `max-width:1200px` begrenzen → wirkt zu breit. Lösung: begrenzte Breite + zentrieren
   (`width:calc(100% - 80px); max-width:…; margin:48px auto`) statt Full-Bleed; `margin` oben/unten
   gegen das Aneinanderkleben. Beispiel: `PhotoMarquee.astro` (`astro-marquee`) wurde von Full-Bleed
   auf eine zentrierte, schmalere Banderole umgestellt.

---

## 9. Fonts (Design-Vorgabe)

- **Body:** „Source Sans 3", **Überschriften:** „Playfair Display".
- **Seit 2026-06-29 LOKAL selbst gehostet** (vorher Google Fonts → kurz Bunny Fonts → jetzt lokal).
  Schriftdateien (woff2, Subsets latin + latin-ext) liegen in `public/fonts/`, eingebunden über
  `public/fonts/fonts.css` (eigene `@font-face`) per `<link>` in `Base.astro`. **Keine Verbindung zu
  externen Font-Servern** (weder Google noch Bunny) — KDG-/DSGVO-konform (KDSZ-Empfehlung: externe
  Komponenten intern einbinden). Schriften aktualisieren: woff2 von `fonts.bunny.net` neu ziehen.
- Geladen in `src/layouts/Base.astro`; dort auch `html, body { overflow-x: hidden }`
  für Full-Bleed-Elemente (`width:100vw; left:50%; margin-left:-50vw`).

---

## 9b. Migrationsplan — Startseite zu 100 % auf Astro-Komponenten

**Ziel:** Die Startseite besteht aktuell aus 3 echten Astro-Komponenten + eingefügtem
WP-HTML (Hybrid). Sie soll vollständig aus eigenen `astro-`-Komponenten bestehen, die
nur noch **Daten** (nicht fertiges HTML) aus WordPress ziehen. Danach ist die Seite
unabhängig vom WP-Theme.

> **Stand: ABGESCHLOSSEN (2026-06-14).** Alle 9 Blöcke unten sind als `astro-`-Komponenten
> gebaut; [`index.astro`](../src/pages/index.astro) enthält **kein `set:html`** mit WP-Markup
> mehr und ist vollständig vom WP-Theme entkoppelt. Feste Inhalte direkt in den Komponenten;
> nur Termine (`EventCalendar`) und Beiträge (`NewsGrid`) ziehen live aus der WP-API.
> Die Tabelle unten bleibt als Referenz, welche Komponente welchen WP-Block ersetzt hat.

### Bereits fertig (wiederverwendbar)
- `Nav.astro` · `EventCalendar.astro` (`astro-ev`) · `NewsGrid.astro` (`astro-news`)

### Umzubauende WP-Blöcke (Reihenfolge nach Aufwand/Nutzen)
| # | WP-Block (Klasse) | Neue Komponente | Datenquelle | Hinweise |
|---|-------------------|-----------------|-------------|----------|
| 1 | Hero (`bh2-editorial` + `bh2-ed-side`) | `Hero.astro` (`astro-hero`) | Page-Felder / ACF oder feste Inhalte | Full-Bleed-Bilder, Overlay-Text; Bild-IDs aus WP |
| 2 | Quicklinks (`boni-ql2`) | `QuickLinks.astro` (`astro-ql`) | feste Linkliste (selten geändert) | evtl. einfach im Code pflegen |
| 3 | Programm (`boni-prog-wrap`) | `ProgramGrid.astro` (`astro-prog`) | feste Icon-/Text-Blöcke | Icons als SVG, kein Emoji |
| 4 | Sakramente (`boni-kasualien`) | `Sacraments.astro` (`astro-sac`) | feste Karten | war fragil wegen WP-CSS → eigene Klassen lösen das |
| 5 | Kirchorte (`bh3a-kirch`) | `ChurchLocations.astro` (`astro-kirch`) | Bilder + Namen (evtl. WP-Media) | 4 Kärtchen mit Bild/Overlay |
| 6 | Foto-Marquee (`h6-marquee-wrap`) | `PhotoMarquee.astro` (`astro-marquee`) | Bildliste (WP-Media oder fest) | CSS-Animation; `prefers-reduced-motion` beachten |
| 7 | Bild-Text-Blöcke (`sb-feat`) | `FeatureBlocks.astro` (`astro-feat`) | 4 Blöcke (Bild + Text + Link) | abwechselnd links/rechts |
| 8 | „Neugierig geworden" (CTA) | `CtaBanner.astro` (`astro-cta`) | fester Text + Button | |
| 9 | Footer (fehlt im Content!) | `Footer.astro` (`astro-footer`) | aus WP-Theme-Footer nachbauen | Kontakt, Links, Impressum, Datenschutz |

### Vorgehen je Block
1. WP-Block im Content lokalisieren (Positions-Scan, siehe Abschnitt 4).
2. Inhalte + Bild-URLs aus dem WP-HTML extrahieren (einmalig kopieren ODER per API ziehen,
   wenn sich Inhalte häufig ändern).
3. Eigene Komponente mit `astro-`-Präfix bauen (HTML + scoped/global `<style>`).
4. In `wordpress.js` den `removeRange`-Bereich erweitern, bis der Block aus dem WP-Content
   verschwindet; in `index.astro` die neue Komponente an der richtigen Stelle einsetzen.
5. Server neu starten, im privaten Fenster prüfen, Reihenfolge per Positions-Scan kontrollieren.

### Entscheidung „feste Inhalte vs. WP-Daten" pro Block
- **Selten geändert** (Hero-Text, Quicklinks, Programm, Sakramente, Footer) → Inhalte
  direkt in der Komponente pflegen (schnell, robust). Sekretärinnen müssen das nicht ändern.
- **Häufig geändert** (Termine, Beiträge, evtl. Kirchort-Bilder) → per WP-API ziehen, damit
  die Sekretärinnen es weiter im WP-Admin pflegen können.

### Endzustand
`index.astro` enthält dann **kein** `set:html` mit WP-Theme-Markup mehr, sondern nur noch:
```astro
<Hero /> <QuickLinks /> <ProgramGrid /> <Sacraments />
<EventCalendar /> <NewsGrid />
<ChurchLocations /> <PhotoMarquee /> <FeatureBlocks /> <CtaBanner /> <Footer />
```
→ Die Seite ist vollständig vom WP-Theme entkoppelt.

---

## 10. Checkliste für eine neue Seite

1. Page-ID auf dem Dev-Server ermitteln.
2. `getPageById(id)` in der neuen `.astro`-Seite nutzen.
3. Prüfen, welche WP-Sektionen durch eigene Astro-Komponenten ersetzt werden sollen
   (Positions-Scan: `curl ... | python3` nach Sektions-Klassen).
4. Bei Ersatz: `removeRange` mit Start-/End-Marker + `ASTRO_SLOT`, Content splitten.
5. Eigene Komponenten **immer mit `astro-`-Präfix**.
6. Nav + Footer kommen **automatisch** aus `Base.astro` (Abschnitt 4b) — nicht erneut einbinden;
   ggf. `EventCalendar`/`NewsGrid`/`PageHeader` wiederverwenden.
7. **Hero prüfen: Hat die WP-Seite einen eigenen Hero, muss er auch in Astro erscheinen.**
   Nicht nur den Text ansehen, sondern die **CSS-Regel** des Hero-Blocks (`.{präfix}-hero`)
   im `<style>` der WP-Seite — dort steht, ob ein **Foto** dahinterliegt:
   ```bash
   curl -sk ".../wp-json/wp/v2/pages/<id>?_fields=content" \
     | python3 -c "import sys,json,re;h=json.load(sys.stdin)['content']['rendered'];print('\n'.join(re.findall(r'\.[a-z0-9-]*hero[^{]*\{[^}]*background[^}]*\}',h)))"
   ```
   - **Foto-Hero** (`background:…url(…)` oder `<img>`) → Bild lokal nach `public/uploads/<jahr>/<monat>/`
     laden (Handbuch 1b) und als Full-Bleed-Hintergrund + Verlauf-Overlay übernehmen (Muster
     `SegenHero.astro`/`PbHero.astro`). **Nicht** stillschweigend durch einen reinen Farbverlauf
     ersetzen — das verliert das vom WP gewollte Bild.
   - **Reiner Verlauf-Hero** (kein Bild) → eigener `astro-`-Verlauf ist ok (Muster `KontaktHero`/
     `NlHero`); Farbton an die WP-Vorlage anlehnen, aber freundlich/lesbar halten.
8. Server neu starten, im **privaten Fenster** testen, Reihenfolge per Positions-Scan prüfen.

---

## 11. Seite „Kontakt" (Page 46800, `/kontakt/`) — vollständig eigene Komponenten ✅

**Stand: ABGESCHLOSSEN (2026-06-15).** Die Kontakt-Seite ist — wie „Gottesdienst & Glaube"
(Abschnitt 9b) — komplett aus eigenen `astro-`-Komponenten gebaut, **ohne `set:html` mit
WP-Markup**. Inhalte sind fest gepflegt (Kontakt-Daten ändern sich selten); nur der SEO-Head
kommt live aus WordPress.

### Aufbau ([`src/pages/kontakt.astro`](../src/pages/kontakt.astro))
```astro
<Base seo={await getSeoHead('/kontakt/')}>
  <KontaktHero />     <!-- astro-kthero  : „Kontakt aufnehmen", dunkel-warmer Verlauf (Vorlage hat kein Bild) -->
  <KontaktPaths />    <!-- astro-ktpaths : Intro-Lead + „Wie können wir Ihnen helfen?" — 6 Karten, SVG-Icons, mailto -->
  <KontaktAddress />  <!-- astro-ktaddr  : „Wie Sie uns finden" — 4 Blöcke (Pfarrbüro/Maps, Öffnungszeiten, E-Mail, Telefon) -->
  <KontaktCta />      <!-- astro-ktcta   : „Schreiben Sie uns"-CTA + SEO-Fließtext (Keywords sichtbar im Rumpf) -->
</Base>
```
Nav + Footer kommen global aus `Base.astro` (Abschnitt 4b). SEO-Head (inkl. WP-JSON-LD
`ContactPage` + `CatholicChurch`) via `getSeoHead('/kontakt/')`.

### WP-Vorlage → eigene Klassen (goldene Regel, Abschnitt 3)
Die WP-Seite nutzt die Theme-Klassen `kt-hero`, `kt-paths`, `kt-card`, `kt-address`,
`kt-addr-block`, `kt-cta`, `kt-seo`. Diese sind für uns **tabu** — die eigenen Komponenten
nutzen durchgängig `astro-kt…`. (Hier wurde der WP-Content **nicht** per `getPageById` geholt,
sondern die Inhalte einmalig in die Komponenten übernommen → kein `removeRange` nötig.)

### E-Mail-Adressen
In der WP-Vorlage waren die `mailto:` HTML-entity-verschleiert (Spamschutz). In den
Komponenten stehen sie als **klare `mailto:`** (wartbar). Falls Anti-Harvesting gewünscht ist,
nachrüstbar. Zuordnung: Pfarrbüro/Sakramente/Neu → `info@`, Seelsorge → `w.otto@`,
Familien → `f.hoffmann@`, Jugend → `l.wykipil@` (`@sanktbonifatius.de`).

### Nav-Verdrahtung ([`Nav.astro`](../src/components/Nav.astro))
- Der Top-Level-Link **„Kontakt" zeigt auf `/kontakt/`** → klickt man ihn am Desktop, landet
  man auf der neuen Seite (Dropdown öffnet nur per Hover).
- **Mobil-Fallstrick:** Bei offenem Mobil-Menü fängt das Nav-Skript den Klick auf den
  Dropdown-Kopf ab (`e.preventDefault()`) und öffnet **nur das Untermenü** — die Top-Zeile
  navigiert dort also nicht. Damit die Übersichtsseite **auf allen Geräten** erreichbar ist,
  steht als **erster Untermenü-Eintrag** `Kontakt-Übersicht → /kontakt/`.
- Die übrigen Kontakt-Untermenü-Links (`/kontakt/pfarrbuero/`, `/kontakt/engagement/` …) zeigen
  weiterhin auf **WP-Unterseiten, die in Astro noch nicht gebaut sind** — bei Bedarf später
  analog übernehmen (siehe Merkpunkt Abschnitt 12).

---

## 12. ⚠️ MERKPUNKT: Interne Links portfolioweit prüfen (vor Go-Live)

> **Offen — erst nach Fertigstellung aller Seiten erledigen.** Solange noch nicht alle WP-Seiten
> nach Astro übernommen sind, **nicht** einzeln „reparieren" — am Ende **einmal das ganze
> Seiten-Portfolio durchgehen**.

**Worum es geht:** Sowohl die **Navigation** ([`Nav.astro`](../src/components/Nav.astro)) als auch
**Inhalte innerhalb der Seiten** verlinken vielfach auf Seiten, die in Astro **noch nicht gebaut**
sind (sie existierten/existieren nur im WordPress). Solche Links laufen im Astro-Frontend aktuell
ins Leere (404), bis die Zielseite übernommen ist.

**Bekannte Beispiele (nicht abschließend):**
- Nav „Über uns"-Untermenü: `/ueberuns/`, `/ueberuns/pastoralteam/`, `/ueberuns/kirchorte/`,
  `/kitas/`, `/ueberuns/leitung/`, `/ueberuns/finanzen/`, `/ueberuns/barrierefreiheit/`
- Nav „Kontakt"-Untermenü: `/kontakt/pfarrbuero/`, `/kontakt/engagement/`,
  `/kontakt/beratung-und-hilfe/`, `/kontakt/trauerfall/`, `/kontakt/katholisch-werden/`,
  `/kontakt/newsletter/`
- `/spenden/` (Spenden-Button) sowie diverse In-Content-Links der bereits übernommenen Seiten.

**Finaler Check (wenn das Portfolio steht):**
1. Alle Astro-Routen auflisten (`src/pages/**`, inkl. dynamischer `[slug]`-Routen).
2. Alle internen `href="/..."` in `Nav.astro`, `Footer.astro` und allen Seiten/Komponenten sammeln
   (z.B. `grep -rho 'href="/[^"]*"' src | sort -u`).
3. Jeden internen Link gegen die vorhandenen Routen abgleichen → Treffer = ok, Rest = noch zu bauen
   oder umzubiegen.
4. Übrige tote Links entweder auf eine gebaute Seite umbiegen, vorerst auf die passende
   WP-Seite zeigen lassen, oder den Menüpunkt vorübergehend entfernen.
5. Erst dann Go-Live (Netlify, Abschnitt 1b) — sonst zeigen Besucher-Klicks auf 404.

---

## 13. Seite „Taufe" (Page 46566, `/segen-sakramente/taufe/`) — eigene Komponenten + Formular ✅

**Stand: ABGESCHLOSSEN (2026-06-15).** Wie „Kontakt" (Abschnitt 11) vollständig aus eigenen
`astro-`-Komponenten gebaut, **ohne `set:html` mit WP-Markup**. Feste Inhalte (Termine, Texte,
Team); nur der SEO-Head kommt live aus WordPress. **Kritisch:** Das Anmeldeformular sendet an den
bestehenden WordPress-Handler — siehe Abschnitt 13b.

### Aufbau ([`src/pages/segen-sakramente/taufe.astro`](../src/pages/segen-sakramente/taufe.astro))
```astro
<Base seo={await getSeoHead('/segen-sakramente/taufe/')}>
  <TaufeHero />        <!-- astro-tahero   : H1 + 2 Buttons (#anmeldung, #termine), dunkler Verlauf -->
  <TaufeStrip />       <!-- astro-tastrip  : 3 Vorteile (Bordeaux-Band), SVG-Icons -->
  <TaufeTermine />     <!-- astro-tatermine: „Tauftermine", 3 Kirchen-Karten aus Word-Datei (13c), id="termine" -->
  <TaufeSteps />       <!-- astro-tasteps  : „So läuft die Anmeldung", 4 Schritte + 2 CTAs -->
  <TaufeUnterlagen />  <!-- astro-taunter  : „Unterlagen & Taufpaten", 2 Infokarten -->
  <TaufeFest />        <!-- astro-tafest   : „Ein Fest…", Foto-Galerie + Lightbox (34 Fotos) -->
  <TaufeErwachsene />  <!-- astro-taerw    : „Als Erwachsener…", id="erwachsene" -->
  <TaufeFaq />         <!-- astro-tafaq    : 8 FAQ-Items (natives <details>) -->
  <TaufeTeam />        <!-- astro-tateam   : Seelsorgeteam, 8 Karten -->
  <TaufeForm />        <!-- astro-taform   : Anmeldeformular, id="anmeldung" — SIEHE 13b -->
  <TaufeEndCta />      <!-- astro-taendcta : „Fragen?" Telefon + E-Mail -->
</Base>
```
Nav + Footer global aus `Base.astro` (Abschnitt 4b). Route liegt unter `pages/segen-sakramente/`
→ erzeugt exakt den WP-Pfad `/segen-sakramente/taufe/` (wichtig für `getSeoHead` + canonical).

### Bilder
- **Team (8)** + **Galerie (34, `taufe-stbonifatius-1..34.jpg`)** liegen lokal unter
  `public/uploads/2023/03` bzw. den jeweiligen Team-Pfaden (vom Dev-WP heruntergeladen, Abschnitt 1b).
- Galerie-Lightbox als eigenständige Komponente (Muster aus `GdGallery.astro`): 6 Vorschau-Kacheln,
  „Alle Fotos anzeigen" öffnet die volle Galerie (alle 34 Fotos im `data-photos`-JSON).

---

## 13b. ⚠️ Taufe-Anmeldeformular im Headless-Setup — Übermittlung & PDF (WICHTIG)

> **Das Formular ist das kritische Element der Seite.** Es erzeugt eine **ausgefüllte PDF im Look des
> offiziellen Diözesan-Formulars „Anmeldung zur Taufe" (Limburg)** und verschickt sie ans Pfarrbüro.
> Ausfüllbare Vorlage im Projekt: [`src/lib/taufe/taufe-vorlage.pdf`](../src/lib/taufe/taufe-vorlage.pdf).

### Stand: UMGESETZT in Astro (2026-06-21) — eigenes PDF + eigener Mailversand
Das Formular ist **WP-unabhängig**: kein admin-ajax/Nonce/CORS mehr. Der Ablauf:

1. **Formular** ([`TaufeForm.astro`](../src/components/TaufeForm.astro)) postet das `FormData`
   per `fetch` an die eigene Route **`/api/taufe-anmeldung`** (kein WP-Aufruf mehr).
2. **API-Route** [`src/pages/api/taufe-anmeldung.ts`](../src/pages/api/taufe-anmeldung.ts)
   (`export const prerender = false`): liest die Felder → erzeugt das ausgefüllte PDF →
   verschickt es per `nodemailer` als **PDF-Anhang** ans Pfarrbüro → gibt JSON `{success,data}` zurück.
3. **PDF-Erzeugung** [`src/lib/taufe/fill-taufe.js`](../src/lib/taufe/fill-taufe.js): füllt die
   **ausfüllbare Vorlage** [`src/lib/taufe/taufe-vorlage.pdf`](../src/lib/taufe/taufe-vorlage.pdf)
   (echte AcroForm-Felder, 38 Stück — inkl. Seite/Lfd. Nr. oben rechts) — pixelgenau wie das amtliche Limburger Formular.
4. **Server-Modus:** [`astro.config.mjs`](../astro.config.mjs) nutzt **`@astrojs/netlify`** (seit
   2026-06-28; vorher `@astrojs/node` für lokal). Nur Routen mit `prerender = false` laufen
   server-seitig (auf Netlify als Function), alle übrigen Seiten bleiben statisch.

**Vorlage neu bauen** (Kopf/Logo/Felder ändern): Quell-Rohling + Logo liegen unter
`scripts/taufe-assets/`, Generator ist [`scripts/build-taufe-vorlage.mjs`](../scripts/build-taufe-vorlage.mjs)
(`node scripts/build-taufe-vorlage.mjs`). Der Kopf links wurde geleert und durch Logo + Pfarrei-Kontakt
+ „Diözese Limburg" ersetzt; Feld-Koordinaten stammen aus dem echten Linienraster (`pdftocairo -svg`).

**Feld-Mapping (Vertrag):** Die Formular-`name`-Attribute werden in `fill-taufe.js` auf die PDF-Felder
abgebildet. Wo das amtliche Formular zusammenfasst, werden Einzelfelder gejoint (`tauf_strasse`+
`tauf_wohnort`; `vater_name`+`vater_vorname`; `eltern_strasse`+`eltern_wohnort`; `trauung`/`traudatum`/
`trauort`). **Wunschtermin + Kontakt** stehen nicht auf dem amtlichen Formular → wandern in die
**Bemerkungen**. NICHT umbenennen, sonst greift das Mapping nicht.

> **Lokaler Test ohne Postfach:** Sind keine SMTP-Daten gesetzt, läuft ein **DEV-Modus** — das PDF
> wird statt versendet unter `./.taufe-eingaben/` gespeichert (gitignored). Verifiziert 2026-06-21
> (Formular abgeschickt → PDF korrekt erzeugt).

### ✅ SMTP fürs Taufe-Formular — LÄUFT (Stand 2026-07-18)
Der echte Mailversand ist **in Betrieb**: Die Anmeldung wird als PDF-Anhang zugestellt,
Absender ist **`formular@mail.sanktbonifatius.de`** (Postfach bei **All-inkl** / kasserver.com).
- **SMTP-Zugangsdaten liegen als Env-Vars in Netlify** (NICHT im Repo): `SMTP_HOST/PORT/USER/PASS`,
  `SMTP_FROM`, `TAUFE_TO` — Muster in [`.env.example`](../.env.example).
- **Der frühere MS-365-Plan ist verworfen** — Versand läuft über das All-inkl-Postfach
  (`formular@mail.sanktbonifatius.de`), kein „Authenticated SMTP"/IT-Freischaltung nötig.
- Adapter `@astrojs/netlify` ist aktiv (Abschnitt 1b); die Vorlage `taufe-vorlage.pdf` landet
  im Serverless-Bundle (Route liest sie über `import.meta.url`) und der Versand ist verifiziert.

> Ohne gesetzte SMTP-Env-Vars (z.B. lokal) greift weiterhin der DEV-Modus: PDF landet in
> `./.taufe-eingaben/` statt versendet zu werden (siehe Kasten oben).

> Die frühere WordPress-AJAX-Anbindung (`taufe_anmeldung`, Nonce-Abruf über `/wp-proxy`) ist abgelöst.
> Der WP-Handler in `functions.php` bleibt unangetastet und versorgt weiterhin die alte WP-Seite.

---

## 13c. Tauftermine aus einer Word-Datei in der Mediathek ✅

**Stand: UMGESETZT (2026-10-01).** Die Termine in [`TaufeTermine.astro`](../src/components/TaufeTermine.astro)
kommen aus einer **Word-Datei** im Mediathek-Ordner **„Astro Upload › Tauftermine"
(RML-Ordner-ID 206)**. Abgelöst die frühere WP-Seite 50101 (H3/Absatz/Liste-Konvention, Juni 2026),
weil Uhrzeiten jetzt flexibel sind und auch sonntags in der Messe getauft wird.

### Datenquelle
- **`getTaufeTermine()`** in [`wordpress.js`](../src/lib/wordpress.js) holt die **neueste** `.docx`
  aus Ordner 206 (wie beim Monatsbrief: kein Titel-Filter, Dateiname egal), liest den Text mit
  **`mammoth`** (`extractRawText`) und zerlegt ihn mit `parseTaufText()` →
  `[{ name, termine: [{ iso, datum, uhrzeit, zusatz }] }]`.
- Fällt WP aus / Datei unlesbar → `[]`, dann greift die **FALLBACK**-Liste in der Komponente
  (gleiches Zeilenformat). Build bricht nie ab.
- Adressen stehen fest in der Komponente (`ADRESSEN`), nicht in der Word-Datei. Es werden immer
  alle drei Kirchen gezeigt (`TAUF_KIRCHEN`); ohne Termine erscheint „Neue Termine folgen in Kürze."

### Aufbau der Word-Datei (Vorlage = aktuelle Datei in Ordner 206)
- Pflege-Hinweis oben → wird ignoriert.
- Kirchenname als eigene Zeile, **exakt** einer aus `TAUF_KIRCHEN` (`St. Bonifatius`,
  `St. Wendel`, `Herz Jesu`; Groß-/Kleinschreibung und Satzzeichen egal).
- Darunter ein Termin pro Aufzählungspunkt: `SA. 17.10.2026, 11 Uhr` bzw.
  `SO. 07.02.2027, 11 Uhr in der Sonntagsmesse`.
  - Datum **TT.MM.JJJJ** (Pflicht, sonst wird die Zeile ignoriert).
  - Wochentag wird aus dem Datum **berechnet** (Tippfehler beim Wochentag schaden nicht).
  - Uhrzeit frei (`11 Uhr`, `11.30 Uhr`, `12:15 Uhr`), danach optionaler Zusatz → wird auf der
    Website als kleine rote Zeile unter dem Termin angezeigt.
- **Vergangene Termine werden beim Build automatisch ausgeblendet.**

> **Rebuild:** ✅ Der `add_attachment`/`edit_attachment`-Hook in der WP-`functions.php`
> (Abschnitt 1d, `sb_trigger_netlify_build_for_download`) löst seit 2026-10-01 auch bei Uploads in
> RML-Ordner 206 bzw. bei „tauftermin" im Medientitel einen Netlify-Build aus.

> WP-Seite 50101 wurde am 2026-10-01 gelöscht.

---

## 14. Seite „Segen und Sakramente" (Page 48265, `/segen-sakramente/`) — Übersichtsseite ✅

**Stand: ABGESCHLOSSEN (2026-06-16).** Übersichtsseite über dem bereits gebauten
`/segen-sakramente/taufe/`. Wie „Kontakt" (Abschnitt 11) und „Taufe" (Abschnitt 13) vollständig aus
eigenen `astro-`-Komponenten gebaut, **ohne `set:html` mit WP-Markup**. Feste Inhalte; nur der
SEO-Head kommt live aus WordPress (`getSeoHead('/segen-sakramente/')`).

### Aufbau ([`src/pages/segen-sakramente/index.astro`](../src/pages/segen-sakramente/index.astro))
```astro
<Base seo={await getSeoHead('/segen-sakramente/')}>
  <SegenHero />    <!-- astro-sshero  : Full-Bleed-Foto + H1 „Segen und Sakramente" + Untertitel -->
  <SegenStrip />   <!-- astro-ssstrip : dunkler Info-Streifen (7 Sakramente · die 4 Kirchorte) -->
  <SegenIntro />   <!-- astro-ssintro : Lead „In den Sakramenten…" + Benedicere-Zitat -->
  <SegenTiles … /> <!-- astro-sstiles : „Gottes Segen für Sie" — 2 Kacheln (cols=2) -->
  <SegenTiles … /> <!-- astro-sstiles : „Sakramente in unserer Pfarrei" — 6 Kacheln (cols=3) -->
  <SegenFaq />     <!-- astro-ssfaq   : „Antworten auf Ihre Fragen", 6 FAQ (natives <details>) -->
  <SegenCta />     <!-- astro-sscta   : „Fragen? Wir sind für Sie da." → /kontakt/, /gottesdienst-glaube/ -->
</Base>
```
Nav + Footer global aus `Base.astro` (Abschnitt 4b). Route als `segen-sakramente/index.astro` (das
Verzeichnis existierte schon wegen `taufe.astro`) → erzeugt den WP-Pfad `/segen-sakramente/`.

### Wiederverwendbare Kachel-Komponente `SegenTiles.astro`
Ersetzt die WP-Blöcke `ss-tiles2` **und** `ss-tiles3` mit **einer** Props-gesteuerten Komponente
(`heading`, `intro`, `cols` 2|3, `bg` creme|white, `tiles[]` mit `{img,pos?,label,title,text,href,linkText}`).
WP-Klassen `ss-…` waren tabu (goldene Regel, Abschnitt 3) → eigenes Präfix `astro-ss…`.

### Bilder
9 Bilder einmalig vom Dev-WP nach `public/uploads/<jahr>/<monat>/` geladen (lokal, WP-unabhängig,
vgl. Abschnitt 1b/13). Als CSS-Hintergrund mit optionaler `background-position` pro Kachel (`pos`).

### ⚠️ Tote Links (Abschnitt 12) — bewusst belassen
Die Sakrament-Kacheln verlinken auf `/segen-sakramente/firmung/`, `…/erstkommunion/`, `…/trauung/`,
`…/beichte/`, `…/krankensalbung/` — diese Seiten sind in Astro **noch nicht gebaut** (nur **Taufe**
existiert). Pfade zeigen schon auf den künftigen Zielort (konsistent mit `GdSacraments.astro`). Vor
Go-Live im Portfolio-Check (Abschnitt 12) abgleichen bzw. die nächsten Sakrament-Unterseiten bauen.

---

## 15. Seite „BonFamily" (Page 45898, `/bonfamily/`) — eigene Komponenten ✅

**Stand: ABGESCHLOSSEN.** Familien-/Kinder-Übersichtsseite, wie „Kontakt" (Abschnitt 11), „Taufe"
(Abschnitt 13) und „Segen und Sakramente" (Abschnitt 14) vollständig aus eigenen `astro-`-Komponenten
gebaut, **ohne `set:html` mit WP-Markup**. Feste Inhalte direkt in den Komponenten; nur **Termine**
(EventCalendar, live aus WP) und der **SEO-Head** kommen aus WordPress.

### Aufbau ([`src/pages/bonfamily.astro`](../src/pages/bonfamily.astro))
```astro
<Base seo={await getSeoHead('/bonfamily/')} title="BonFamily – Familien & Kinder · …">
  <BfHero />            <!-- astro-bfhero    : 3-zeiliger Titel („BonFamily" in Rot), Pill-Badge, Foto-Hero -->
  <BfStrip />           <!-- astro-bfstrip   : zentrierte Schnellzugriff-Leiste -->
  <BfWelcome />         <!-- astro-bfwelcome : Willkommens-Text (ein Absatz/Block) -->
  <EventCalendar … />   <!-- astro-ev        : „Nächste BonFamily-Termine", category={2586} -->
  <BfMusical />         <!-- astro-bfmusical : Musicalprojekt-Ankündigung + Plakat (id=bonfamily-musical) -->
  <BfGottesdienste />   <!-- astro-bfgd      : dunkle Band-Section, 3 Gottesdiensttypen (id=bonfamily-gottesdienste) -->
  <BfTaufe />           <!-- astro-bftaufe   : Taufe-Teaser → /segen-sakramente/taufe/ -->
  <BfLounge />          <!-- astro-bflounge  : Baby-Lounge + Familien-Lounge, 2 Karten (id=bonfamily-lounge) -->
  <BfGallery />         <!-- astro-bfgal     : 11 Fotos lokal, 3 Thumbnails + „Alle Fotos" → Lightbox -->
  <BfKontakt />         <!-- astro-bfkontakt : Ansprechpartner mit Foto (id=bonfamily-kontakt) -->
  <BfFaq />             <!-- astro-bffaq     : FAQ, natives <details> (id=bonfamily-faq) -->
  <BfCta />             <!-- astro-bfcta     : Abschluss-CTA -->
</Base>
```
Nav + Footer global aus `Base.astro` (Abschnitt 4b). Route `pages/bonfamily.astro` → WP-Pfad
`/bonfamily/` (wichtig für `getSeoHead` + canonical).

### Termine: gefilterter EventCalendar
`<EventCalendar category={2586} />` zeigt nur die BonFamily-Event-Kategorie (ID **2586**, Team-Handbuch 07).
Der Block liegt in `<div id="bonfamily-termine" class="astro-bf-anchor">`; seitenspezifisches
`<style is:global>` in `bonfamily.astro` färbt **nur hier** die Termin-Überschriften Bordeaux (`#9a2d2d`)
und setzt die Karten auf weißen Hintergrund — der EventCalendar selbst bleibt unverändert/wiederverwendbar.

### Sprung-Anker
Die Schnellzugriff-Leiste (`BfStrip`) springt zu den Section-IDs (`#bonfamily-musical`,
`-gottesdienste`, `-lounge`, `-kontakt`, `-faq`). `scroll-margin-top: 96px` gleicht die fixierte
80px-Nav aus (im globalen `<style>` der Seite).

### Bilder & Galerie
- **11 Galerie-Fotos** lokal unter `public/uploads/2023/07/bonfamily-auswahl-*.jpg` (vom WP geladen,
  Abschnitt 1b), Hero `public/uploads/2026/04/bonfamily-hero.jpg`, Musical-Plakat unter
  `public/uploads/2026/06/`.
- Galerie-Lightbox folgt dem Muster `TaufeFest.astro` / `GdGallery.astro` (3 Thumbnails →
  „Alle Fotos" öffnet die volle Galerie mit Blättern + Zähler).

> **Hinweis (goldene Regel, Abschnitt 3):** Durchgängiges Präfix `astro-bf…` (z.B. `astro-bfgd`,
> **nicht** `bf-gd-…`) — keine WP-Theme-Klassen wiederverwenden.

---

## 16. Seite „Gottesdienste, die berühren" (Page 47578, `/gottesdienst-glaube/gottesdienste-die-beruehren/`) ✅

**Stand: ABGESCHLOSSEN.** Unterseite von „Gottesdienst & Glaube". Wie Kontakt/Taufe/Segen/BonFamily
vollständig aus eigenen `astro-`-Komponenten gebaut, **ohne `set:html` mit WP-Markup**. Feste Inhalte
direkt in den Komponenten; nur der SEO-Head kommt live aus WordPress.

### Aufbau ([`src/pages/gottesdienst-glaube/gottesdienste-die-beruehren.astro`](../src/pages/gottesdienst-glaube/gottesdienste-die-beruehren.astro))
```astro
<Base seo={await getSeoHead('/gottesdienst-glaube/gottesdienste-die-beruehren/')} title="…">
  <GdbHero />     <!-- astro-gdbhero  : Full-Bleed-Foto-Hero + 2 Buttons (Gottesdienstordnung, Kontakt) -->
  <GdbIntro />    <!-- astro-gdbintro : „Wo Glaube Raum bekommt" -->
  <GdbFormate />  <!-- astro-gdbfmt   : „Unsere besonderen Formate" — 3 Karten Fiat Lux/Taizé/BonEsprit -->
  <GdbCta />      <!-- astro-gdbcta   : „Kommen Sie einfach vorbei" → Gottesdienstordnung -->
  <GdbMaps />     <!-- astro-gdbmaps  : „Wo wir feiern" — Adresse + Google-Maps-Link (kein iframe) -->
</Base>
```
Route liegt in `pages/gottesdienst-glaube/` (Verzeichnis existierte schon wegen `gottesdienstordnung.astro`)
→ erzeugt exakt den WP-Pfad (wichtig für `getSeoHead` + canonical).

### Präfix-Wahl (goldene Regel, Abschnitt 3)
Die WP-Seite nutzt `gd-hero`, `gd-intro`, `gd-fc…`, `gd-cta`, `gd-maps-wrap`. Diese sind tabu.
**Achtung doppelte Kollisionsgefahr:** Die Elternseite „Gottesdienst & Glaube" belegt bereits
`astro-gd…` (`GdHero`, `GdWelcome` …). Daher hier **eigenes Präfix `astro-gdb`** (gottesdienste-die-
berühren), damit weder WP-`gd-` noch die `astro-gd`-Klassen der Elternseite kollidieren.

### Format-Karten (`GdbFormate.astro`)
3 Karten aus einem Daten-Array (`name`, `tagline`, SVG-`icon`, `desc`, `termine[]` mit
`{date, act}`, `location`). Pro Termin Datum + optionaler Mitwirkenden-Zusatz (`act`). Farb-Akzent
je Format über `--<mod>`-Modifier (Bordeaux/Gold/Grün am oberen Kartenrand + Icon-Farbe). Symbole
als **SVG** (Kerze/Note/Gemeinschaft), kein Emoji (Abschnitt 8.7). Grid 3-spaltig, ≤860px einspaltig.

### Bild
Ein Foto-Hero (`stbonifatius-gottesdienste-die-beruehren.jpg`), einmalig vom WP nach
`public/uploads/2023/07/` geladen (Abschnitt 1b) und als Full-Bleed-Hintergrund + Verlauf-Overlay
übernommen (Muster `GdHero`/`SegenHero`). Keine weiteren Bilder auf der Seite.

> **Termine fest im Code** (nicht aus der WP-API), da es sich um wenige, planbare Sondertermine
> handelt. Ändern sie sich, in `GdbFormate.astro` im `formats`-Array pflegen.

---

## 17. Seite „Engagiert Leben" (Page 46769, `/engagiert-leben/`) + 2 Unterseiten ✅

**Stand: ABGESCHLOSSEN (2026-06-26).** Übersichtsseite „Engagiert Leben" plus die beiden
Unterseiten „Nachbarschaftliches Hilfenetz" und „Offener Kühlschrank". Wie alle bisherigen
Seiten (Kontakt/Taufe/Segen/BonFamily) vollständig aus eigenen `astro-`-Komponenten gebaut,
**ohne `set:html` mit WP-Markup**. Feste Inhalte direkt in den Komponenten; nur der SEO-Head
kommt live aus WordPress, auf der Übersicht zusätzlich die **Termine** (EventCalendar).

> **⚠️ Namens-Falle:** Es gibt zwei verschiedene Seiten — die hier (`/engagiert-leben/`, Präfix
> `astro-el`) ist **NICHT** die Seite „Engagement" (`/kontakt/engagement/`, Präfix `astro-eng`,
> Page 48449). Beim Bau eindeutig die richtige Page-ID/den richtigen Slug verwenden.

### Aufbau & Präfixe (goldene Regel, Abschnitt 3)
WP nutzt die Theme-Präfixe `el-`, `nh-`, `ok-` → tabu. Eigene Präfixe je Seite:

| Seite | Page-ID | Route | Präfix | Komponenten |
|-------|---------|-------|--------|-------------|
| Engagiert Leben (Übersicht) | 46769 | `src/pages/engagiert-leben/index.astro` | `astro-el` | `ElHero`, `ElIntro`, `ElTiles`, `ElFaq`, `ElCta` + `EventCalendar` (Kat. **2590**) |
| Nachbarschaftliches Hilfenetz | 49124 | `src/pages/engagiert-leben/nachbarschaftliches-hilfenetz.astro` | `astro-nh` | `NhHero`, `NhIntro`, `NhTestimonials`, `NhAreas`, `NhCosts`, `NhContact`, `NhFaq`, `NhCta` |

Route der Übersicht als `engagiert-leben/index.astro`, die Unterseiten als Geschwister-Dateien
im selben Verzeichnis → erzeugen exakt die WP-Pfade (wichtig für `getSeoHead` + canonical).

### Farben & Bilder
- **Hausfarben statt WP-Sonderfarben:** Die WP-Vorlagen nutzten Lila (Übersicht) bzw. Grün
  (Hilfenetz). Bewusst auf die Hausfarben umgestellt (Bordeaux `#9a2d2d`, Gold `#c5a55a`) —
  wie bei der Engagement-Seite (Türkis→Bordeaux). Konsistenz vor WP-Originalfarbe.
- **9 Bilder lokal** unter `public/uploads/<jahr>/<monat>/` (vom Live-WP geladen, Abschnitt 1b):
  3 Foto-Heroes (`…/2023/08/sankt-bonifatius-thema-engagiert-leben.jpg`,
  `…/2021/10/Nachbarschaftliches_Hilfenetz.jpg`, `…/2023/07/foodworkshop-2.jpg`),
  5 Kachelbilder der Übersicht und das Hochformat-Foto der Hilfenetz-Koordinatorin
  (`…/2023/12/Helga_Jantschek--1024x1434.jpg`).

### Offene Punkte (Abschnitt 12 — tote Links, bewusst belassen)
Die **Inklusion**-Kachel wurde entfernt (siehe `SEITENVERZEICHNIS.md`). **Kleider Café**
verlinkt seit 2026-07-02 auf die bestehende Kirchort-Seite
[`/kirchorte/st-aposteln/kleider-cafe/`](../src/pages/kirchorte/st-aposteln/kleider-cafe.astro)
(grün statt Haus-Bordeaux) — bewusst **keine** zweite Version gebaut, um Inhalte nicht doppelt
pflegen zu müssen (Musterentscheidung, vgl. Abschnitt 3 „goldene Regel" gilt nur für CSS, nicht
für Content-Duplizierung). **Sozialberatung** bleibt auf einen `mailto:`. Beim Portfolio-Check
vor Go-Live (Abschnitt 12) trotzdem gegenprüfen.

> **Update 2026-07-07 — „Offener Kühlschrank" nach demselben Muster bereinigt:** Die eigene
> Unterseite `src/pages/engagiert-leben/offener-kuehlschrank.astro` (Page-ID 49123) plus ihre
> `Ok*`-Komponenten wurden **gelöscht** — sie beschrieb dasselbe Angebot wie die Kirchort-Seite
> [`/kirchorte/st-aposteln/offener-kuehlschrank/`](../src/pages/kirchorte/st-aposteln/offener-kuehlschrank.astro)
> (Page-ID 49509, Abschnitt „Kirchort-Seiten"). Die Kachel in `ElTiles.astro` verlinkt jetzt
> direkt dorthin, analog zum Kleider Café.

---

## 18. Versteckte QR-Landingpage „Willkommen" (`/willkommen/`) + Rückmeldeformular ✅

**Zweck:** Ziel des QR-Codes im Brief, der dem Flyer „Herzlich willkommen in Sankt Bonifatius"
für Neuzugezogene beiliegt. Stellt die Pfarrei vor, leitet zu den Angeboten weiter, bittet um
Rückmeldung zum Flyer und bietet eine Kontaktaufnahme an. Zugriffe zählt GA4 über die eigene
Adresse — **nur bei Besucher:innen mit Cookie-Einwilligung** (Base.astro, Consent Mode „denied"
als Standard). **Vollständige Zählung** deshalb über den QR-Kurzlink **`/go/willkommen`**
(Abschnitt 1h, Eintrag `willkommen` in `src/lib/qr-links.js`): zählt jeden Scan cookiefrei
(Auswertung `/statistik`) und leitet mit UTM-Etiketten auf `/willkommen/` weiter.
Der QR-Code im Brief muss auf `https://sanktbonifatius.de/go/willkommen` zeigen.

### Versteckt halten
- **Nicht** in `Nav.astro`, **nicht** intern verlinken, `noindex={true}` an `Base` + zusätzlich
  `X-Robots-Tag: noindex, nofollow` für `/willkommen/*` in `public/_headers`.
- Sitemap-Ausschluss in `astro.config.mjs` (`!page.includes('/willkommen/')`).
- **Kein** `robots.txt`-Disallow (würde die Adresse öffentlich machen und Google am Lesen des
  `noindex` hindern), kein Eintrag in `_redirects`/`llms.txt`.

### Aufbau ([`src/pages/willkommen.astro`](../src/pages/willkommen.astro))
`WkHero` (Weinprobe-Foto `2026/10/willkommen-hero-weinprobe.jpg`, Rot-Verlauf; „Handschrift"-Zeile = Playfair kursiv, da
keine weiteren Schriften erlaubt, Team-Handbuch 04) → `WkIntro` → `WkTiles` (3 Kacheln, mehrere
Links je Kachel) → `EventCalendar heading="Nächste Termine"` → `WkFeedback` → `WkKontakt`.

### Rückmeldeformular
- [`WkFeedback.astro`](../src/components/WkFeedback.astro) postet an
  [`src/pages/api/willkommen-rueckmeldung.ts`](../src/pages/api/willkommen-rueckmeldung.ts)
  (`prerender = false`) — gleiche Lösung wie Kita-Bewerbung/Taufe (13b): `nodemailer` über die
  SMTP-Env-Vars, **reine Text-Mail, kein PDF**. Empfänger `WILLKOMMEN_TO` (Netlify-Env), Standard
  `w.otto@sanktbonifatius.de` (Festlegung Werner, 2026-10-05, bis auf Weiteres; vorher `info@`). Ohne SMTP: DEV-Modus, Textdatei unter `./.willkommen-eingaben/`.
- **Datenschutz:** `method="post"` auch ohne JavaScript (Eingaben nie in der URL → nicht in
  Server-Logs/GA4-`page_location`); API loggt keine Formularinhalte; Kontaktdaten werden **nur**
  bei gesetztem Häkchen „Ich freue mich über eine Kontaktaufnahme" übernommen, sonst verworfen.
- Ohne JavaScript antwortet die API mit 303 auf `/willkommen/#danke` bzw. `#fehler` (per `:target`
  eingeblendet); mit JavaScript JSON (`Accept: application/json`).
- Anti-Spam wie Kita-Bewerbung (Honeypot `webseite` + Zeit-Check `astro_ts`).
- Lokal mit curl testen: Astro verlangt bei Formular-POSTs einen `Origin`-Header
  (`-H "Origin: http://localhost:4321"`), sonst 403 „Cross-site POST form submissions are forbidden".


## 19. Versteckte QR-Landingpage „Baby" (`/baby/`) + Rückruf-Formular ✅ (Entwurf, Stand 2026-10-05)

**Zweck:** Ziel des QR-Codes im Brief, der dem **Gutscheinheft für Eltern nach der Geburt** beiliegt.
Schwesterseite von `/willkommen/` (Abschnitt 18) — gleiche Technik, eigene Adresse, damit GA4 und
Scan-Zähler beide Briefe getrennt zählen. QR-Code im Brief → `https://sanktbonifatius.de/go/baby`
(Eintrag `baby` in `src/lib/qr-links.js`, UTM `brief-gutscheinheft` / `baby-eltern-2026`).

- **Versteckt:** nicht im Nav, nicht intern verlinkt, `noindex={true}`, `X-Robots-Tag` für `/baby/*` in
  `public/_headers`, Sitemap-Ausschluss in `astro.config.mjs` (`!page.includes('/baby/')`).
- **Aufbau** ([`src/pages/baby.astro`](../src/pages/baby.astro)): `BbHero` (Baby-Lounge-Foto
  `2026/10/baby-hero-babylounge.jpg`) → `BbGutschein` (3 Schritte) → `BbBonfamily` (Werbung für das
  BonFamily-Familienprogramm: Baby-Lounge + Familien-Lounge mit Foto, darunter Kitas, Kinder-/Familiengottesdienste,
  Chöre, Jugend/Freizeiten — Texte aus `FmGrid`/`BfLounge`/`BfKitas`/`FmQuick`/`ChoCards`) → `EventCalendar` (Kategorie BonFamily 2586) →
  `BbTaufe` (dezenter Hinweis, Link auf `/segen-sakramente/taufe/`) → `BbFeedback` → `WkKontakt` (wiederverwendet).
- **Offener Platzhalter** (gelb markiert, Klasse `astro-bb-ph`): Gutscheinheft (3 Schritte in `BbGutschein.astro`) —
  steht nirgends auf der Website. Vor Go-Live ersetzen. Eltern-Kind-Gruppe St. Wendel und Kaffeemobil sind
  bewusst nicht auf der Seite (gibt es nicht mehr bzw. nicht belegt).
- **Formular:** `BbFeedback.astro` → `src/pages/api/baby-rueckmeldung.ts`, gleiche Lösung wie Willkommen
  (nodemailer/SMTP, Text-Mail, `method="post"` auch ohne JS, keine Inhalte in Logs/GA4). Empfänger
  `BABY_TO` (Netlify-Env), Standard `w.otto@sanktbonifatius.de` (bis auf Weiteres, wie Willkommen). Rückruf: Häkchen „Bitte rufen Sie mich zurück",
  Thema (Familienangebote / Taufe / Etwas anderes), Name, Telefon (Pflicht bei Häkchen); Daten nur mit
  Häkchen übernommen. DEV-Modus ohne SMTP: Textdatei in `./.baby-eingaben/` (gitignored).


---

## 20. Versteckte Formularseite „Ehevorbereitungsprotokoll" (`/evp/`) ✅ (Teil 1, Stand 2026-10-07)

**Zweck:** Brautleute tragen ihre Angaben online ein; daraus entsteht das **ausgefüllte amtliche
Ehevorbereitungsprotokoll** (Deutsche Bischofskonferenz, Stand 05/2022, 8 Seiten) als PDF-Anhang einer Mail.
Technik wie Taufe (Abschnitt 13b), Sichtbarkeit wie `/willkommen/` und `/baby/`.

- **Versteckt:** nicht im Nav, nicht intern verlinkt, `noindex={true}`, `X-Robots-Tag` für `/evp` und `/evp/*`
  in `public/_headers`, Sitemap-Ausschluss in `astro.config.mjs` (`!page.includes('/evp/')`).
- **Aufbau:** [`src/pages/evp.astro`](../src/pages/evp.astro) → `EvpHero` (Titel) + `EvpWelcome` (Begrüßungsseite: Zweck, Liste der abgefragten Angaben, die man evtl. erst besorgen muss, „Leer lassen / nachreichen", Button „Jetzt mit der Anmeldung beginnen") + `EvpForm` (Präfix `astro-evp`; erscheint erst nach Klick, ohne JavaScript alles sichtbar).
  Formular in 3 Schritten (Bräutigam → Braut → Kontakt/Absenden), bedingte Felder per `data-if="feld=Wert|Wert2"`
  (ausgeblendete Felder werden deaktiviert und nicht gesendet); ohne JavaScript sind alle Schritte sichtbar.
- **Umfang:** kompletter **Abschnitt A** (Nr. 1–9, je Bräutigam und Braut: Name + Familienname nach der Eheschließung,
  Geburt, Konfession/Taufe/Firmung, Kirchenaustritt/Wiederaufnahme (nur bei „getauft", „Nein" vorgewählt), Wohnsitz, Eltern,
  frühere Ehe, Kinder aus früherer Verbindung) plus Schritt 3 „Gemeinsame Fragen & Versenden" (geplante standesamtliche/kirchliche Trauung, Wohnsitz nach der
  Eheschließung (Adresse Bräutigam/Braut/neu), gemeinsame Kinder, Kontakt). Trauzeugen (Name + Anschrift → PDF Seite 4). Firmung wird nur bei „römisch-katholisch" gefragt. Bewusst weggelassen (Werner 2026-10-07): Verpflichtungen Nr. 8a/8b (nur „Kinder aus früherer Verbindung" fließt in 8a), Soldat (im PDF immer „nein"), Nebenwohnsitz, Taufnachweis, Nachweis des
  Ledigenstandes, „Auf welche Weise" beim Austritt — füllt das Pfarrbüro aus. Weitere Teile (Abschnitt B ff.) folgen beim Traugespräch.
  Einleitung + große Hinweisbox „Was Sie nicht wissen, lassen Sie leer" in `EvpHero.astro`.
- **Mail/PDF:** [`src/pages/api/evp-anmeldung.ts`](../src/pages/api/evp-anmeldung.ts) (`prerender = false`) →
  [`src/lib/evp/fill-evp.js`](../src/lib/evp/fill-evp.js). Das amtliche PDF ist bereits **ausfüllbar** (AcroForm);
  es liegt unverändert in `scripts/evp-assets/evp-rohling.pdf` und wird per `node scripts/build-evp-vorlage.mjs`
  als Base64-Modul `src/lib/evp/evp-vorlage.b64.js` eingebettet (host-unabhängig, wie Taufe). Ausgefüllt werden nur
  die Textfelder, die Kästchen behalten ihr Original-Aussehen (pdf-lib würde sie sonst überschreiben).
- **Feste Einträge:** „Bistum Limburg" (Feld `01_Dioezese`), Pfarrei-Anschrift (`01_Pfarrei`) und in **allen** „Ort, Datum"-Zeilen
  (Felder `*Ort_Datum*`, Seiten 2–4) der Text „Frankfurt am Main, " — das Datum wird von Hand ergänzt.
- **A3-Broschüre:** Die Mail enthält zwei PDFs: das ausgefüllte A4-Original (8 Seiten) und `…_A3-Broschuere.pdf`
  ([`src/lib/evp/a3-broschuere.js`](../src/lib/evp/a3-broschuere.js)): Seiten 1–4 des Formulars auf zwei A3-Querblättern
  (je zwei A4-Seiten 1:1), Blatt 1 = Seite 4 | Seite 1, Blatt 2 = Seite 2 | Seite 3. Doppelseitig mit Wenden an der kurzen Kante
  drucken, in der Mitte falten. Die Felder bleiben ausfüllbar (Widgets werden auf die neuen Seiten verschoben).
- **Dankeseite:** Nach dem Versenden zeigt `EvpMitbringen.astro` die Liste der zum Traugespräch mitzubringenden Dokumente (Heiratsurkunde/Familienstammbuch; Auszug aus dem Taufbuch + Firmnachweis bei Katholiken; Taufbescheinigung bei Nichtkatholiken; Wiederaufnahme). Bewusst nur dort, nicht auf der Begrüßungsseite (wirkt sonst erschlagend).
- **Mailtext (Kurzfassung):** je Person Name, Geburtsdatum, Konfession (Hinweis „ausgetreten" ohne Datum), Anschrift; dazu geplante
  Eheschließung, gewünschter Seelsorger fürs Traugespräch (Schritt 3, Feld `seelsorger`, nur in der Mail) und Kontakt.
- **Feldnamen sind Vertrag:** `mann_*` / `frau_*` in `EvpForm.astro` ↔ Mapping in `fill-evp.js` (nicht umbenennen).
  Rufname wird als „Vornamen (Rufname: X)" eingetragen (Unterstreichen ist in einem Textfeld nicht möglich).
  Eintragsschrift im PDF bis 10 pt (Pfarrei-Kopf 10,5 pt), schrumpft bei Platzmangel bis min. 6 pt. Zeichen außerhalb von WinAnsi (z. B. ł) werden auf Grundbuchstaben abgebildet; zu lange Texte verkleinern die Schrift (min. 5 pt).
- **Versand:** gleiche SMTP-Variablen wie Taufe; Empfänger `EVP_TO` (Netlify-Env), Standard `w.otto@sanktbonifatius.de`
  (bis auf Weiteres). Anti-Spam wie Taufe (Honeypot + 3-s-Zeitcheck). Pflicht: Namen beider Brautleute + E-Mail für Rückfragen.
  Inhalte werden nie geloggt. DEV-Modus ohne SMTP: PDF unter `./.evp-eingaben/` (gitignored).
- **Unterlagen-Upload (seit 2026-12-13):** Schritt 3 hat den freiwilligen Block „Unterlagen" mit aufklappbarer
  Liste der benötigten Dokumente (`EvpMitbringen kompakt`). Dateien (PDF/JPG/PNG, max. 10) sammelt das Skript in
  einer eigenen Liste (mehrmals auswählen möglich, einzeln entfernbar); Fotos ab 600 KB verkleinert der Browser vor
  dem Senden auf max. 2000 px (JPEG 82 %). Grenze zusammen **4 MB** im Browser, 4,5 MB in der API — Netlify-Funktionen
  nehmen pro Anfrage nur ca. 4,5 MB an (Body wird base64-codiert, Limit 6 MB). Die API prüft Endung **und**
  Anfangsbytes (`%PDF`, JPEG, PNG) und hängt die Dateien als `Unterlage_<n>_<name>` an dieselbe Mail; der Mailtext
  listet sie („keine – werden nachgereicht", wenn leer). Dankeseite nennt die Zahl der mitgeschickten Unterlagen;
  Fehlendes kann nachgereicht werden.
