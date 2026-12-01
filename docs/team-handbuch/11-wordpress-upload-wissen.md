# WordPress-Upload-Wissen — Termine, Beiträge, News (Sankt Bonifatius Frankfurt)

> **Zweck:** Alles, was Claude braucht, um Inhalte (Termine, Beiträge, News) ins WordPress der Pfarrei
> zu bringen, ohne bei Null anzufangen. Gepflegte Hauptfassung: Änderungen bitte hier, als eigene `Doku:`-Commits.
> **Stand:** 2026-12-01. Zusammengestellt aus dem Astro-Handbuch (`docs/`),
> der Praxis-Sitzung vom 06.–07.09.2026 (3 Termine angelegt) und einer Live-Abfrage am 01.12.2026.
>
> **Lesehilfe — jede Aussage trägt eine Verlässlichkeit:**
> - ✅ **verifiziert** = in einer Sitzung selbst ausgeführt/live geprüft
> - 📖 **dokumentiert** = steht im Handbuch/Repo, wurde früher erprobt, in dieser Sitzung nicht neu getestet
> - ⚠️ **ungeprüft** = Annahme oder Standard-WordPress-Verhalten, **vor Gebrauch testen**
>
> **Niemals in diese Datei:** Passwörter, Anwendungspasswörter, die Netlify-Build-Hook-URL.

---

## 0. Schnellstart: Redakteur will etwas auf die Website

1. **Typ klären** und Abschnitt öffnen: Termin → §4 · Beitrag (BoniBlog) → §5 · News (Kachel mit Bild/Galerie/Video) → §6.
2. **Texte freigeben lassen.** Alles, was veröffentlicht wird, ist öffentlich. Beschreibung, Untertitel und SEO-Texte vorher mit Werner abstimmen (so lief es bei den Terminen im September).
3. **Zugang prüfen** (§2): REST-Test mit Benutzer `Werner`. Für Formularfelder (Termine, vermutlich auch News) braucht Claude einen **eingeloggten Browser** — dann Werner bitten: *„Bitte logg dich im cms in meinem (eingebauten) Browser ein."*
4. **Bild zuerst in die Mediathek** (§3), nicht direkt am Eintrag hochladen.
5. **Dubletten prüfen**, dann anlegen, dann **per REST verifizieren**.
6. **Netlify-Credits beachten** (§7): Beiträge und News lösen einen Rebuild aus, Termine nicht.

---

## 1. System-Grundlagen

| Thema | Stand |
|---|---|
| Website (Frontend) | `https://sanktbonifatius.de` — **Astro auf Netlify** (Go-Live 2026-08-03) |
| WordPress (nur Backend/API) | **`https://cms.sanktbonifatius.de`** auf All-inkl; öffentlich per `.htaccess` gesperrt, nur `wp-json` + Medien erreichbar |
| REST-Basis | `https://cms.sanktbonifatius.de/wp-json/wp/v2` |
| Login-Seite | **`https://cms.sanktbonifatius.de/heimat`** (`wp-login.php` = 404, versteckt durch AIOS; zusätzlich Rechen-Captcha) |
| Admin | `https://cms.sanktbonifatius.de/wp-admin/` |
| Theme | „Sankt Bonifatius", Child-Theme von „Ursprung" (`ursprung-bonifatius`) |
| Bestand (01.12.2026) | 35 Beiträge, 14 News (`pin`) |

**Wichtigste Grundidee:** WordPress liefert nur Daten. Was Besucher sehen, baut Astro.
Termine laden **live im Browser** (sofort sichtbar). Beiträge und News stecken im **statischen HTML** und erscheinen erst nach einem **Netlify-Rebuild**.

**Falsche Adressen** (✅ verifiziert 06./07.09.): `https://sanktbonifatius.de/wp-json/…` liefert eine Astro-404-Seite, `https://www.sanktbonifatius.de/wp-json/…` leitet nur um. **Immer `cms.` verwenden.**

---

## 2. Zugang

### 2.1 REST per Anwendungspasswort ✅
- **Benutzer: `Werner`** (Administrator). **Nicht** `f.hoffmann` / Frank Hoffmann (dessen Zugang funktioniert nicht mehr).
- Das Anwendungspasswort liegt lokal in `~/.config/sb-wp/wp_pass` (Rechte 600). **Nie** wörtlich in Befehle, Dateien, Repo oder Chat schreiben, immer über die Variable:

```bash
export WP_USER="Werner"
export WP_PASS="$(cat ~/.config/sb-wp/wp_pass)"
export WP_API="https://cms.sanktbonifatius.de/wp-json/wp/v2"
curl -s -u "$WP_USER:$WP_PASS" "$WP_API/users/me?_fields=id,name,roles"
# erwartet: HTTP 200 mit "name":"Werner" und der Rolle "administrator"
```

- Neues Anwendungspasswort: im Backend (`/heimat`) einloggen → Profil → Anwendungspasswörter → altes löschen, neues benennen (z. B. „Claude").

### 2.2 Die große Lehre vom 06.–07.09.2026 (Stunden verloren)
Symptom: `401 rest_not_logged_in`, egal welches Passwort. **Echte Ursache: falscher Benutzername** (`f.hoffmann@…` statt `Werner`). Es lag **nicht** an der URL, **nicht** an der `.htaccess` und **nicht** an Claudes Netzwerk (Werners eigener Mac lieferte denselben 401).

**Diagnose-Reihenfolge bei 401:**
1. Benutzername prüfen (`Werner`).
2. Domain prüfen (`cms.`).
3. Anwendungspasswort neu erzeugen.
4. Erst dann Server/Plugins (AIOS) verdächtigen.

⚠️ **Öffentliche GET-Abfragen beweisen nichts.** Veröffentlichte Termine/Beiträge sind ohne Login lesbar. Ein „funktioniert" bei `GET /event` sagt nichts über die Anmeldung. **Immer `users/me` testen.**

### 2.3 Browser-Login (für Formularfelder) ✅
Claude darf **keine Passwörter oder Captchas eintippen**. Ablauf:
1. Claude öffnet im eingebauten Browser `https://cms.sanktbonifatius.de/heimat`.
2. **Werner** gibt Benutzername/Passwort ein, löst die Rechen-Captcha, klickt „Anmelden".
3. Werner meldet „eingeloggt" → Claude arbeitet im selben Fenster weiter.

Alternativ: Werners echtes Chrome mit der *Claude-in-Chrome*-Erweiterung (muss verbunden sein; am 06.09. war sie es nicht). Die eingebaute Browser-Session ist **nicht dauerhaft** — am 01.12. lieferte `post-new.php?post_type=pin` ohne Login HTTP 403.

### 2.4 Trick: REST aus dem eingebauten Browser ✅
Ist Werner eingeloggt, funktioniert REST auch **ohne** Anwendungspasswort, über die Sitzung. In der Browser-Konsole/`javascript_tool` (Nonce steht auf Admin-Seiten bereit):

```javascript
await fetch('/wp-json/wp/v2/media/52549', {
  method: 'POST', credentials: 'same-origin',
  headers: {'Content-Type':'application/json', 'X-WP-Nonce': wpApiSettings.nonce},
  body: JSON.stringify({alt_text: 'Beschreibung des Bildes'})
});   // → 200
```
⚠️ In JS-Strings **keine unmaskierten `"`** innerhalb von `"…"` — am 07.09. brach ein Aufruf mit „Unexpected identifier" ab. Einfache Anführungszeichen außen verwenden.

### 2.5 Weitere REST-Eigenheiten
- `?search=` ist unzuverlässig: **0 Treffer → Fehler 400 `rest_post_invalid_page_number`** statt leerer Liste ✅. Stattdessen `?slug=`, `?include=` oder nach ID sortiert listen (`orderby=id&order=desc`).
- `context=edit` braucht gültige Anmeldung; bei Beiträgen und News ✅ mit Werner-Konto abrufbar.
- Die REST-Benutzerliste (`/wp/v2/users`) ist für Nicht-Angemeldete gesperrt (gewollt).

---

## 3. Medien (Fotos) — für alle drei Typen

### 3.1 Regeln
- **Bild zuerst in die Mediathek, dann im Eintrag auswählen.** Nie direkt am Termin/Beitrag hochladen. 📖
  *Grund:* Mediendateien erben den Status ihres Eltern-Eintrags. Wird der Eltern-Eintrag gelöscht (z. B. das Original einer duplizierten Terminserie), liefert das Bild **401** und fehlt überall.
- **Nie den Original-Termin löschen**, solange Kopien existieren. 📖
- Alt-Text setzen (Barrierefreiheit, SEO). Bei Stock-Fotos (Pixabay/Unsplash/Pexels) Beschriftung `Foto: <Plattform>` (rechtlich nicht Pflicht, Werners Wunsch). 📖
- Im Astro-Repo selbst gilt: Fotos lokal und verkleinert (max. 1600 px, möglichst < 300 KB). Das betrifft WP-Medien für Termine/Beiträge/News **nicht**, die dürfen auf `cms.` bleiben.

### 3.2 Upload
- **Weg A (✅ am 06./07.09. so gemacht):** Werner lädt die Datei in der Mediathek selbst hoch (Medien → Neu hinzufügen). Claude ergänzt danach Alt-Text und Ordner per REST (§2.4).
- **Weg B (📖 früher erprobt, mit Konto `Werner` noch nicht wieder durchgespielt):** Upload per REST:
```bash
curl -u "$WP_USER:$WP_PASS" -X POST "$WP_API/media" \
  -H "Content-Disposition: attachment; filename=slug.jpg" \
  -H "Content-Type: image/jpeg" --data-binary @foto.jpg      # → liefert die Attachment-ID
curl -u "$WP_USER:$WP_PASS" -X POST "$WP_API/media/<ID>" \
  -H "Content-Type: application/json" -d '{"title":"…","alt_text":"…","caption":"Foto: Pixabay"}'
```
- Der Upload über den „Bild hinzufügen"-Dialog durch Claude selbst ist gesperrt (Claude in Chrome kann keine lokalen Dateien wählen). 📖

### 3.3 Mediathek-Ordner (Real Media Library) ✅
Neue Uploads landen in „Unorganisiert" (ID `-1`). Termin-Fotos gehören in **„Termine" = 98**.

```bash
# Verschieben (Parameter heißt "to", nicht "folder")
curl -u "$WP_USER:$WP_PASS" -X PUT "https://cms.sanktbonifatius.de/wp-json/realmedialibrary/v1/attachments/bulk/move" \
  -H "Content-Type: application/json" -d '{"ids":[52549],"to":98}'
# Kontrolle: Zähler je Ordner → …/realmedialibrary/v1/folders/content/counts
# Name ↔ ID:                    → …/realmedialibrary/v1/tree
```

| Ordner | ID | Zweck |
|---|---|---|
| Termine | **98** | Fotos für Termine |
| Pfarrbrief/Highlights | 198 | löst Rebuild aus (Titel „pfarrbrief"/„highlights") |
| Astro-Upload/Stellenanzeigen | 204 | Stellenbörse-PDFs |
| Monatsbrief Aposteln | 205 | löst Rebuild aus |
| Tauftermine | 206 | löst Rebuild aus |

Für Beiträge und News ist **kein eigener Ordner dokumentiert** — bei Bedarf Werner fragen oder `…/tree` abrufen.

### 3.4 Fallstrick „Bild fehlt, obwohl gesetzt" 📖
Symptom: Beitrag/Termin erscheint ohne Bild (Farbverlauf). Prüfen: `GET /wp/v2/media/<ID>` **ohne Login** — 401 bedeutet: Bild hängt an einem gelöschten/nicht veröffentlichten Eltern-Eintrag.
Fix: Bild einem veröffentlichten Eintrag zuordnen:
```bash
curl -u "$WP_USER:$WP_PASS" -X POST "$WP_API/media/<ID>" -H "Content-Type: application/json" -d '{"post": <ID-des-veröffentlichten-Beitrags>}'
```
Danach **Rebuild auslösen** (Beitrag neu speichern oder Netlify „Trigger deploy"; die Zuordnung allein löst nichts aus). Ein WP-Hook (`sb_release_attachments` / `sb_hl_medien_freigeben`) gibt Bilder beim Löschen des Eltern-Eintrags automatisch frei (seit 2026-10-11 aktiv), die Mediathek-Regel bleibt trotzdem Standard.

### 3.5 Bildaufbereitung aus Print-PDFs (Postkarte → Beitragsbild) ✅
Aus der Sitzung zur Postkarte „Gott zwischen Äpfeln und Austern":
- Die Postkarten-PDF war **reine Vektorgrafik** (keine eingebetteten Rasterbilder: `pdfimages -list` zeigt nichts). Schrift und Hintergrund lassen sich nicht über „Bild extrahieren" trennen.
- Text per Content-Stream-Chirurgie entfernen **scheitert**: Der Titel war ein mehrfach übereinandergelegtes Konstrukt aus Text-Clip (`Tr 7`) und Farbflächen; Teile zu löschen ließ Farbblöcke übrig.
- **Funktionierender Weg = Bildkomposition:**
  1. Seite hochauflösend rendern (`pypdfium2`, `scale=6`) → „Original".
  2. Content-Stream **vor dem ersten `BT`** abschneiden (`pikepdf`) und rendern → sauberer Hintergrund **ohne jeden Text**.
  3. Den Titelbereich aus dem Original ausschneiden (Koordinaten aus `pdfplumber`-Wortboxen) und auf den sauberen Hintergrund kleben. Untere Grenze mit ~1,5 pt Sicherheitsabstand zum nächsten Text wählen (antialiasing blutet sonst).
  4. Beschnittrand abschneiden (hier 8,504 pt × 6 = 51 px je Seite), als JPG (Qualität 92) speichern.
- Tools in einem **venv** installieren (`python3 -m venv …`; das Homebrew-Python blockiert `pip install` wegen PEP 668): `pikepdf pypdfium2 pillow pdfplumber`.
- Ergebnis wurde als `gott-zwischen-aepfeln-und-austern-beitragsbild.jpg` im Code-Ordner abgelegt und von Werner hochgeladen (Media-ID 52549).
- Downloads-Ordner ist für Claude gesperrt (macOS-Rechte) → Dateien immer im Code-Ordner ablegen.

---

## 4. Termine (`post_type=event`)

**Kernfakt:** Die Terminfelder (`event_meta`/ACF) sind per REST **nur lesbar**. Ein `POST` darauf wird mit 200 quittiert, aber **nicht gespeichert**. Die Felder müssen **über das Admin-Formular** gespeichert werden → eingeloggter Browser nötig (§2.3). Das geplante Schreibfeld `event_input` (`docs/wordpress-hooks/termine-rest-schreiben.php`, auch im Plugin `sb-headless`) ist **laut Live-Schema am 01.12.2026 nicht aktiv** (OPTIONS auf `/wp/v2/event` zeigt es nicht) ✅.

Per REST schreibbar bleiben: Kategorien (`event-category`), Medien (Titel/Alt/Caption/Ordner). Termine lösen **keinen** Netlify-Rebuild aus und erscheinen **sofort** auf der Seite.

### 4.1 Felder (ACF-Metabox „Termine", klassischer Editor, `post-new.php?post_type=event`)

| Feld | ACF-Key | Typ / Format |
|---|---|---|
| Titel | (WordPress-Titel) | Text |
| Untertitel | `field_61763ed2a0c67` | Text |
| Beschreibung | `field_61763eaaa0c66` | WYSIWYG (TinyMCE) |
| Bild | `field_61763e69a0c65` | Attachment-ID |
| Start Datum | `field_5a3b7cb95aed5` | **`JJJJMMTT`**, z. B. `20261022` |
| End Datum | `field_5a3b7d3e5aed6` | `JJJJMMTT`, nur mehrtägig |
| Zeiten | `field_5a3b7d655aed8` | Text, z. B. `19:00 Uhr` |
| Ort | `field_5a3b7d755aed9` | Text |
| Kirchort | `field_5a7c64aa7896f` | **Einzelauswahl** `bonifatius` / `aposteln` / `wendel` / `herz_jesu` |
| SEO-Titel | Eingabefeld `_seopress_titles_title` | (SEOPress, nur über `name`, keine ID) |
| SEO-Description | Eingabefeld `_seopress_titles_desc` | 150–160 Zeichen |

⚠️ **Kirchort lässt nur einen Wert zu.** „Alle Kirchorte" ist nicht möglich (am 06.09. geklärt; es wurde `bonifatius` gesetzt).

### 4.2 Kategorien (Term-IDs der Taxonomie `event-category`)

| Kategorie | ID |
|---|---|
| Allgemein | 2584 |
| BonFamily | 2586 |
| Gottesdienst + Glaube | 2587 |
| Kultur & Begegnung | 2588 |
| Jugend | 2589 |
| Engagiert Leben | 2590 |

Mehrfachwahl ist möglich (bei „Gott zwischen Äpfeln und Austern": 2584 + 2587). Per REST setzbar: `POST /wp/v2/event/<ID>` mit `{"event-category":[2584,2587]}`.

### 4.3 Textregeln (mehrfach von Werner korrigiert — genau so) 📖
- **Ein eigener Eintrag pro Datum.** Serien (Fiat Lux, Taizé, Familiengottesdienste, …) = je Datum ein Event; der Kalender kennt pro Eintrag nur ein `start_date`.
- **Direkt veröffentlichen** (Standard). **Kein Datum bekannt → Entwurf** (`#save-post`) und auf die Fehlliste.
- **Beschreibung wörtlich** aus der Quelle, nicht kürzen/umformulieren — **Ausnahme:** Werner bittet ausdrücklich um einen neu formulierten Text (so geschehen bei „Gott zwischen Äpfeln und Austern", wo Vorder- und Rückseite der Postkarte zu einem einladenden Text für junge Erwachsene/Alleinstehende zusammengeführt wurden).
- **Unter die Beschreibung** Termin/Zeit/Ort **fett** (`<p><strong>…<br>…<br>…</strong></p>`), bei Reihen **nur den aktuellen Termin**. Ausnahme „100 Jahre": beide Datumszeilen.
- **Untertitel** aus der Quelle, sonst einladend selbst formulieren (mit Werner abstimmen).
- **SEO-Titel + Description** immer füllen.
- Redaktionsnotizen der Quelle („fehlt noch!!!", „(MKö)") **nicht übernehmen** → Fehlliste.

### 4.4 Ablauf Schritt für Schritt (✅ so am 07.09.2026 gemacht)
1. **Dubletten prüfen** (öffentlich lesbar):
   ```bash
   curl -s "$WP_API/event?per_page=100&event-category=2587&_fields=id,title,event_meta,status" \
     | python3 -c "import sys,json;[print((e.get('event_meta') or {}).get('start_date'),e['id'],e['title']['rendered']) for e in json.load(sys.stdin)]"
   ```
   Existiert der Termin, **nicht neu anlegen**, sondern im Formular ergänzen — und dabei das **Bild-Feld setzen** (bei Altbeständen ist es oft leer, obwohl `event_meta.image` gefüllt ist; sonst geht das Bild beim Speichern verloren).
2. **Bild** vorbereiten (§3), Attachment-ID notieren, in Ordner 98 legen, Alt-Text setzen.
3. **Browser-Login** durch Werner (§2.3), dann `https://cms.sanktbonifatius.de/wp-admin/post-new.php?post_type=event` öffnen.
4. **Titel** eintippen; **Kategorien** per Klick:
   ```javascript
   document.querySelector('input[name*="tax_input"][value="2584"]').click();
   ```
5. **ACF-Felder** per JavaScript setzen:
   ```javascript
   acf.getField('field_61763ed2a0c67').val('Untertitel …');
   acf.getField('field_5a3b7cb95aed5').val('20261022');
   acf.getField('field_5a3b7d655aed8').val('19:00 Uhr');
   acf.getField('field_5a3b7d755aed9').val('Ort, Straße, PLZ Frankfurt am Main');
   acf.getField('field_5a7c64aa7896f').val('bonifatius');
   acf.getField('field_61763e69a0c65').val(52549);      // Bild
   ```
6. **Beschreibung (WYSIWYG):** die Textarea-ID ist **dynamisch** (`acf-editor-43` o. ä.) — per Key suchen und **beides** setzen:
   ```javascript
   const ta = document.querySelector('[data-key="field_61763eaaa0c66"] textarea');
   ta.value = html;
   tinymce.get(ta.id).setContent(html); tinymce.get(ta.id).save();
   ```
7. **SEO-Felder** (haben nur `name`, keine ID; Events auslösen, damit der Zähler mitzieht):
   ```javascript
   function setVal(name, v){ const el=document.querySelector(`[name="${name}"]`);
     Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,v);
     el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); }
   setVal('_seopress_titles_title','…'); setVal('_seopress_titles_desc','…');
   ```
8. **Sichtkontrolle per Screenshot** (Titel, Kategorien, Untertitel, Beschreibung, Bildvorschau, Datum, Zeiten, Ort), dann veröffentlichen:
   ```javascript
   document.getElementById('publish').click();   // ~2 s warten; Tab-Titel wechselt zu „Termin bearbeiten …"
   ```
   (Bei bestehenden Einträgen heißt der Button „Aktualisieren", die ID ist dieselbe.)
9. **Verifizieren** (öffentlich, ohne Login):
   ```bash
   curl -s "$WP_API/event?per_page=3&orderby=id&order=desc&_fields=id,title,event_meta,status,event-category"
   ```
   Prüfen: `status: publish`, `start_date`, `times`, `location`, `church`, `subtitle`, `image`, `event-category`.
10. **Mehrere Termine:** je Datum ein Durchgang. Bei zwei Terminen im selben Batch nach `#publish` 3 s warten, sonst bricht das Speichern ab. 📖

### 4.5 Beobachtungen aus der Praxis ✅
- Gleicher Titel mehrfach → WordPress hängt `-2`, `-3` an den Slug (unkritisch).
- Werners **manuell** angelegter Termin 1 hatte zunächst `church` leer und `times` als „19:00" statt „19:00 Uhr" und eine kürzere `location`. Beim Kontrollieren immer **alle** Termine einer Serie vergleichen und angleichen. Die SEO-Texte hatte Werner aus dem Dialog übernommen.
- Die Termin-Fotos-Regel mit Ordner 98 gilt auch, wenn Werner selbst hochlädt: danach verschieben lassen.
- `?search=` nicht für Dubletten nutzen (§2.5).
- **Abschlussliste („Fehlliste")** bei größeren Mengen als Word-Datei: Tabellen „Foto fehlt", „Infos/Anmeldung/Datum folgt", „Foto externe Quelle".

### 4.6 Beispiel-Serie (Referenz)
„Gott zwischen Äpfeln und Austern" — drei Einträge, je Datum einer, Kategorien 2584 + 2587, Kirchort `bonifatius`, Zeiten `19:00 Uhr`, gemeinsames Bild (ID 52549), gemeinsame SEO-Texte:

| Datum | Ort | Event-ID |
|---|---|---|
| 10.09.2026 | Daheim in der Affentorschänke | 52548 (von Werner manuell, später angeglichen) |
| 22.10.2026 | Daheim in der Affentorschänke, Neuer Wall 9 | 52554 |
| 26.11.2026 | Französisches Bistro L’Huitre, Schweizer Str. 69 | 52556 |

---

## 5. Beiträge (Standard-Posts → BoniBlog)

WP-Menü **„Beiträge"**, REST `/wp/v2/posts`. Auf der Website: Kachel in „Aktuelles" (Startseite, max. 3) und im BoniBlog; **jeder Beitrag bekommt automatisch eine eigene Seite `/blog/<slug>/`** (Route `src/pages/blog/[slug].astro`, erzeugt per `getStaticPaths()` beim Build). Kein Programmieren pro Beitrag.

### 5.1 Felder
| Feld | Bedeutung | Status |
|---|---|---|
| Titel | Überschrift, Kachel + Hero | 📖 (HTML-Entities werden dekodiert) |
| Inhalt (Gutenberg) | Fließtext der Detailseite (`content.rendered`) | 📖 |
| **Beitragsbild** (`featured_media`) | Hero der Detailseite + Kachelbild. **Ohne Bild: Farbverlauf-Hero**, Kachel ohne Bild | 📖 |
| Auszug (`excerpt`) | Kacheltext. **Leer → WordPress nimmt automatisch den Textanfang** (~55 Wörter, endet mit „[…]") | ✅ beobachtet 27.11.2026 |
| Untertitel (`subtitle`) | Post-Meta, per REST **nur lesbar** (`register_rest_field`) | 📖 |
| SEO-Titel / -Description | `_seopress_titles_title` / `_seopress_titles_desc`, in REST unter `meta` sichtbar | ✅ lesbar; ⚠️ Schreiben per REST ungetestet |
| Kategorie | siehe unten | ✅ |
| Datum (`date`) | bestimmt die Reihenfolge in „Aktuelles" (neueste zuerst, gemischt mit News) | 📖 |

**Echte Kategorien** (alle bisherigen 35 Beiträge liegen in „Allgemein"): Allgemein `1`, Gottesdienst `10`, Glaube & Leben `11`, Kinder & Familie `12`, Jugend `13`, Menschen im Stadtteil `15`, Musik & Kultur `16`. Ob Astro die Kategorie überhaupt auswertet, ist nicht dokumentiert → Standard bleibt „Allgemein".

Die Kategorienliste enthält daneben weitere ungenutzte Einträge (0 Beiträge): ignorieren und nicht ohne Rücksprache löschen.

### 5.2 Anlegen
- **Weg A (empfohlen, Werner-Alltag):** im WP-Admin über den Editor; Beitragsbild **im Beitrag selbst** setzen (aus der Mediathek wählen oder dort hochladen, nicht in einem Entwurf, der später verworfen wird).
- **Weg B (⚠️ ungeprüft):** `POST /wp/v2/posts` mit `title`, `content`, `status`, `featured_media`, `categories` — Standard-WordPress, mit dem Konto `Werner` (Administrator) zu erwarten, in dieser Dokumentation **nicht ausgeführt**. Vor dem ersten Einsatz mit `status: draft` testen und im Admin prüfen. Beitrags-SEO-Felder per `meta` zu schreiben ist ebenfalls ungetestet.

### 5.3 Nach dem Veröffentlichen
- **Löst automatisch einen Netlify-Rebuild aus** (WP-Hook, max. 1 Build / 90 s, also mehrere Speichervorgänge kurz hintereinander = 1 Build). Sichtbar auf der Seite erst nach dem Build (Größenordnung: wenige Minuten). Kontrolle: Netlify → Deploys → „Deploy triggered by hook".
- Danach prüfen: Kachel auf der Startseite/BoniBlog, Detailseite `/blog/<slug>/`, Beitragsbild vorhanden.
- **Beitrag „anpinnen"** (oben links auf der Startseite, roter Rahmen): ist **Code, nicht WordPress** — Slug in die Konstante `PIN_SLUG` in `NewsGrid.astro` eintragen (Commit + Push nötig, Pushes bündeln, §7).
- Fallstrick Beitragsbild: siehe §3.4. Außerdem ist `_embedded`/`wp:featuredmedia` unzuverlässig; Astro löst Bilder deshalb über `featured_media` auf.

---

## 6. News (Custom-Post-Type `pin`, WP-Menü „News")

News sind die Bild-, Video- und Galerie-Kacheln in „Aktuelles". **Sie haben keine eigene Seite.** Die WP-Seite `/pins/…` ist im Headless-Setup absichtlich leer und **darf nie verlinkt werden**; Klick auf eine Kachel öffnet eine **Lightbox**.

### 6.1 Felder (ACF, Feldnamen laut `pin_data`)
Der Beitragstyp unterstützt nur **Titel** (+ Revisionen). Alles andere sind ACF-Felder; Astro liest sie als `pin_data` (nur lesbar):

| Feld (ACF-Name) | Bedeutung |
|---|---|
| `typ` | `image` (Standard), `gallery` oder `video` |
| `subtitle` | **Kachel-Kurztext**; fehlt er, nimmt Astro die ersten 260 Zeichen der Beschreibung |
| `description` | Langtext (wird tag-frei geliefert) |
| `image` | Einzelbild — **nur bei Typ „Bild"** sichtbar/pflegbar |
| `gallery` | Fotos bei Typ „Galerie" (je Foto `u` = URL, `a` = Alt-Text) |
| `video` | Link bei Typ „Video" |

**Kachelbild:** eigenes Bild › YouTube-Vorschaubild (Video) › erstes Galeriefoto (Galerie).

- **Video:** **YouTube-Link empfehlen.** Nur dann entstehen Vorschaubild und Hoch-/Querformat automatisch. Eine direkt hochgeladene MP4 bleibt ohne Kachelbild. Videos im **Querformat (16:9)** aufbereiten, Hochkant mit unscharfem Hintergrund auffüllen. 📖
- **Galerie:** Fotos nach `large`/`medium_large` ausgeliefert. Beim Stand 01.12.2026 hatte die neueste Galerie („Schöner Familiensonntag in Boni", 27.11.2026) **leere Alt-Texte** (`a: ""`) → Alt-Texte in der Mediathek pflegen. ✅
- Beispiel Untertitel einer Galerie: „Erstkommunion, Segen, leckere Waffeln, gute Gespräche, Kirchcafé, viel Freude und Lachen – alles kam zusammen am 15.11.2026".

### 6.2 Anlegen
- **Formular-Weg (📖 Vorgehen laut Handbuch: „WP **News → Neu**, Typ wählen, Felder füllen, Veröffentlichen"):** eingeloggter Browser nötig (§2.3).
- ⚠️ **ACF-Keys der News-Felder sind nicht erfasst** (Formular war am 01.12. ohne Login nicht erreichbar). Beim ersten Anlegen im Formular auslesen: `acf.getFields().map(f => [f.get('name'), f.get('key'), f.get('type')])`.
- ⚠️ `pin_data` ist per REST nur lesbar (reiner `get_callback`), und der REST-Wert `acf` ist bei News leer (`[]`). Es ist **sehr wahrscheinlich**, dass News wie Termine nur über das Formular gespeichert werden können — nicht getestet.
- Veröffentlichen löst einen **Rebuild** aus (seit 2026-10-14, Praxistest mit dem Video-News „Warum meine Kirche geiler ist als deine"). Danach Kachel auf der Startseite prüfen.
- Erste Prüfung nach dem Anlegen: `GET /wp/v2/pin?per_page=1&_fields=id,title,status,pin_data` (öffentlich).

---

## 7. Rebuild- und Credit-Matrix (Netlify)

| Aktion in WordPress | Rebuild? | Sichtbar auf der Website |
|---|---|---|
| Termin anlegen/ändern | **nein** | sofort (lädt live im Browser) |
| Beitrag veröffentlichen/ändern/löschen | **ja** (max. 1 / 90 s) | nach dem Build |
| Seite ändern | ja | nach dem Build |
| News (`pin`) veröffentlichen | **ja** (seit 2026-10-14) | nach dem Build |
| Mediathek-Upload „pfarrbrief"/„highlights", Ordner 205 (Monatsbrief), 206 (Tauftermine) | ja | nach dem Build |
| Bild einem Eltern-Eintrag zuordnen (§3.4) | **nein** | erst nach manuellem Rebuild |
| Alt-Text/Ordner ändern | nein | — |

- **Credits:** Netlify-Pro = 3.000 Credits/Monat; **ein Production-Deploy = 15 Credits** (im September waren 3.900 verbraucht). Das Handbuch nennt Git-Pushes; dass Webhook-Builds gleich zählen, ist **Annahme** ⚠️ → Beiträge/News **nicht in vielen Einzelspeicherungen** veröffentlichen, erst fertig schreiben.
- Die Hook-Logik steckt im WP-Plugin `sb-headless` bzw. der `functions.php` des Themes. Die **Build-Hook-URL ist geheim** (nirgends ins Repo, nicht in den Chat).
- ⚠️ **Eingriffe in `functions.php` / Plugins sind riskant.** Am 12.10.2026 legte ein Fatal Error („Cannot redeclare …") WP-Admin und API ~15 Minuten lahm: Plugins laden **vor** dem Theme; gleiche Funktionsnamen stürzen ab. Alle Plugin-Funktionen tragen deshalb den Präfix `sb_hl_`. Notfall-Rückweg: Ordner `wp-content/plugins/sb-headless` per FTP umbenennen oder den Eintrag in `active_plugins` per phpMyAdmin entfernen (vorher sichern).

---

## 8. Checklisten

### Termin
- [ ] Quelle gelesen, Texte (Beschreibung, Untertitel, SEO) mit Werner abgestimmt
- [ ] Dubletten geprüft (§4.4 Schritt 1)
- [ ] Bild: Mediathek, Ordner 98, Alt-Text, Attachment-ID
- [ ] Werner eingeloggt (`/heimat`)
- [ ] Titel, Kategorien, Untertitel, Beschreibung (Termin fett darunter), Datum `JJJJMMTT`, Zeiten, Ort, Kirchort, Bild, SEO
- [ ] Ein Eintrag **pro Datum**
- [ ] Veröffentlicht (oder Entwurf bei fehlendem Datum) und **per REST verifiziert**
- [ ] Mehrere Termine einer Serie untereinander verglichen

### Beitrag
- [ ] Text und Beitragsbild (im Beitrag selbst / Mediathek), Kategorie „Allgemein"
- [ ] SEO-Titel/-Description
- [ ] Veröffentlicht → Rebuild abwarten → Kachel + `/blog/<slug>/` + Bild prüfen
- [ ] Bei fehlendem Bild: §3.4

### News
- [ ] Typ wählen (Bild/Galerie/Video), Untertitel als Kachel-Kurztext
- [ ] Video als YouTube-Link (16:9); Galerie mit Alt-Texten
- [ ] Veröffentlicht → Rebuild abwarten → Kachel + Lightbox prüfen

---

## 9. Verhaltensregeln für Claude

1. **Keine Passwörter/Captchas tippen**, auch nicht „nur kurz". Login macht Werner.
2. **Anwendungspasswort nie ausgeben**, immer `$WP_PASS` benutzen; nicht ins Repo, nicht in Dateien wie diese.
3. **Nur nach Freigabe veröffentlichen** — Texte und Bilder vorher zeigen (Bild per Datei/Screenshot, Text im Chat).
4. **Behauptungen prüfen statt glauben**: Auch Kolleg*innen-Befunde (z. B. „Anwendungspasswort geht einwandfrei") nachtesten und das Ergebnis ehrlich zurückmelden — am 07.09. brachte genau das den Benutzernamen-Fehler ans Licht.
5. **Nichts löschen**, was nicht ausdrücklich beauftragt ist (Originaltermine, Kategorien, Medien).
6. Im Astro-Repo gilt: **nie committen/pushen ohne Rückfrage** (Netlify-Credits), Handbuch-Änderungen als **eigene `Doku:`-Commits**, vor Push `git fetch` (Werner und Lovis pushen parallel auf `main`).
7. **Menü (`Nav.astro`) nie eigenmächtig ändern** — neue Seiten ≠ neuer Menüpunkt.
8. Netzprobleme (Chrome/curl erreichen die Domain nicht, Safari schon) = Router-/IPv6-Problem → Mac per Handy-Hotspot in ein anderes Netz. 📖
9. Nach größeren Änderungen am Ablauf die Doku nachziehen: `docs/team-handbuch/02-zugang-wordpress.md` (Zugang) und `05-veranstaltungskalender.md` (Termine).

---

## 10. Offene Punkte / noch nicht geprüft

| Punkt | Stand |
|---|---|
| Beiträge per REST anlegen (`POST /wp/v2/posts`) | ⚠️ nie ausgeführt |
| Beitrags-SEO-Felder per REST schreiben | ⚠️ ungetestet |
| ACF-Keys der News-Felder | ⚠️ nicht erfasst (beim ersten Formular-Zugriff auslesen) |
| News per REST (`pin_data`/ACF) schreiben | ⚠️ vermutlich nicht möglich (nur lesbar) |
| Medien-Upload per REST mit Konto `Werner` | 📖 früher mit anderem Konto erprobt, nicht neu durchgespielt |
| `event_input` (REST-Schreibfeld für Termine) | nicht live; Plugin `sb-headless` ist laut README ein **Entwurf/ungetestet** |
| Mediathek-Ordner für Beitrags-/News-Bilder | nicht dokumentiert |
| Zählen Webhook-Builds wie Push-Deploys (15 Credits)? | Annahme |

---

## 11. Quellen im Repo (ab Repo-Wurzel)

| Datei | Inhalt |
|---|---|
| `docs/team-handbuch/02-zugang-wordpress.md` | Zugang, Benutzer `Werner`, `/heimat` |
| `docs/team-handbuch/05-veranstaltungskalender.md` | Termine: kompletter Redaktions-Workflow, Kategorien, ACF-Keys |
| `docs/ASTRO-HANDBUCH.md` §1c | Rebuild-Webhook (inkl. News seit 2026-10-14) |
| `docs/ASTRO-HANDBUCH.md` §1j | Netlify-Credits sparen |
| `docs/ASTRO-HANDBUCH.md` §6 | „Aktuelles": Beiträge + News, Lightbox, Bild-Fallstricke |
| `docs/ASTRO-HANDBUCH.md` §7 | Termin-Kacheln (`EventCalendar`) |
| `docs/wordpress-hooks/sb-headless/` | WP-Plugin (Datenmodell, `pin_data`, Rebuild, Medien-Freigabe) + README |
| `docs/wordpress-hooks/termine-rest-schreiben.php` | geplantes REST-Schreibfeld `event_input` |
| `docs/wordpress-hooks/FUNCTIONS-PHP-INVENTAR.md` | was in der `functions.php` steckt und woran Astro hängt |
| `src/lib/wordpress.js` | `getEvents`, `getNewsPins`, `getAllPosts`, `getPosts`, `getAktuelles` |
