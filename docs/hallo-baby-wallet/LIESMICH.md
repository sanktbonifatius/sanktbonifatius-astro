# Hallo Baby! – Vorlagen für die Wallet-Gutscheine

Inhaltliche Vorlagen für die drei Gutscheine (Buch, BonFriday, Kaffee + kleines Geschenk), Gestaltung mit Frank abgestimmt am 01.12.2026. Noch **nicht signiert** und damit noch nicht installierbar. Gehört zu `docs/2026-11-Hallo-Baby-Website-Briefing.md`, Abschnitt 2a.

**Ansicht aller Pässe:** `entwurf.html` im Browser öffnen (Apple-Vorder- und Rückseiten, Google-Karten und Details).

## Apple Wallet – `apple-*.pass.json`

Passtyp `storeCard` (gerade Oberkante; Frank 01.12.2026: die gezackte Kante des Typs `coupon` wirkte unruhig. `storeCard` erlaubt wie `coupon` ein Streifenbild hinter dem Titel). Oben links das Website-Logo mit Schriftzug (`logo.png` 129×50, `@2x` 257×100, `@3x` 360×140, erzeugt aus `public/uploads/2025/09/sanktbonifatius-logo.png`), rechts in einer Zeile das Kopffeld ohne Überschrift („Gutschein Bücherei“, „Gutschein BonFriday“, „Gutschein Kirchcafé“); „Hallo Baby!“ steht als Beschriftung über dem großen Titel (Bücherei, BonFriday, Kirchcafé – jeweils der Ort bzw. die Gelegenheit zum Einlösen), damit man die Pässe auch gestapelt in der Wallet unterscheiden kann – deshalb kein `logoText`. Icons `icon*.png` (29/58/87 px). Die Öffnungszeiten der Büchereien stehen bewusst nur auf der Rückseite, weil Apple Felder auf der Vorderseite einzeilig anzeigt.

Zum Fertigstellen fehlen: Pass Type ID und Team ID (Apple-Developer-Konto), Signatur mit dem Pass-Type-ID-Zertifikat, dann als `.pkpass` verpacken (MIME `application/vnd.apple.pkpass`). **Stand 01.12.2026:** kein Apple-Developer-Konto vorhanden, 99 €/Jahr zu hoch; nur mit Gebührenbefreiung für Gemeinnützige denkbar.

**Streifenbilder** (finale Fassung 01.12.2026): `strip-buch.jpg`, `strip-bonfriday.jpg`, `strip-kaffee.jpg` (je 1125×369, Abdunklung nach unten schon eingearbeitet, damit der weiße Titel lesbar ist). Quellen: Bücherei = `public/uploads/2018/01/KOEB_StBoniaftius-1024x671.jpg` (etwas hochskaliert), BonFriday = `Inputs/Hallo Baby/Gutscheine Fotos/BonFriday-13.jpg`, Kirchcafé = `…/Kirchcafé.jpg` – keine erkennbaren Gesichter. Beim Bauen der `.pkpass` als `strip@3x.png` speichern und daraus `strip@2x.png` (750×246) und `strip.png` (375×123) erzeugen.

## Google Wallet – `google-class.json` + `google-*.object.json`

Generic-Pässe. Die Klasse legt per `cardTemplateOverride` fest, dass die Textmodule `vorne1` und `vorne2` auf der Vorderseite nebeneinander stehen; alle weiteren Textmodule und die Links erscheinen in den Details. Das Foto kommt als `heroImage` unten auf die Karte (dieselben `strip-*.jpg`, öffentlich unter `public/` ablegen). Google zeigt oben nur ein rundes Logo: `google-ring.png` (760×760, Ring mittig auf Weiß mit Rand, damit Googles runder Zuschnitt nichts abschneidet; Quelle: `SanktBonifatius_Logo_NurKreis_150dpi_RGB.jpg` aus der WP-Mediathek, 616×591) öffentlich unter `public/` ablegen und die URL im Objekt eintragen.

Zum Fertigstellen fehlen: Issuer-ID (kostenlos, Google Pay & Wallet Console), Klasse anlegen, Signatur des „Save“-JWT mit dem Servicekonto-Schlüssel (nur serverseitig, Schlüssel nie ins Repo).

## Regeln

Keine personenbezogenen Daten, kein Barcode, keine Gültigkeit, kein Kleingedrucktes. Kontakt auf allen Pässen: Zentrales Pfarrbüro (069 695 97 58 50, info@sanktbonifatius.de). Alle Angaben in eckigen Klammern sind offen. Texte auf der Baby-Seite (`src/components/BbGutschein.astro`) und auf den Pässen gemeinsam pflegen.
