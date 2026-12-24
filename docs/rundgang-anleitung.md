# 360°-Rundgang St. Bonifatius – Anleitung

Stand: 24.11.2026 · Seite: `/100-jahre/rundgang/` (passwortgeschützt, noindex, nicht im Menü)

## Wo was liegt

| Was | Datei |
|-----|-------|
| Alle Inhalte (Stationen, Wege, Infopunkte, Geschichten, Führung, Schatzkammer) | `src/data/rundgang.json` |
| Der Rundgang selbst (Viewer, Grundriss, Führung, Liste) | `src/components/Rundgang.astro` |
| Die Seite | `src/pages/100-jahre/rundgang.astro` |
| Kachel-Werkzeug | `scripts/rundgang-kacheln.py` |
| Kacheln in halber Auflösung (ca. 123 MB für 19 Stationen, im Projekt) | `public/rundgang/kacheln/<station>/` |
| Vorschaubilder für die Ortsliste | `public/rundgang/vorschau/<station>.jpg` |
| Grundriss (Querformat, Grundlage aller Positionen) | `public/rundgang/grundriss.png` |
| Grundriss hochkant für die Anzeige (gedreht + beschnitten) | `public/rundgang/grundriss-hochkant.png` |
| Viewer-Programm Pannellum 2.5.6 (selbst gehostet, MIT-Lizenz) | `public/vendor/pannellum/` |
| Original-Panoramen (Insta360 X6, HDR) | `iClaude/Inputs/Rundgang-Panoramen/` |

## Texte ändern

Alles steht in `src/data/rundgang.json`. Nur die Texte zwischen den Anführungszeichen ändern, Kommas
und Klammern stehen lassen.

- **Begleittext einer Station** (erscheint im geführten Rundgang und in der Ortsliste): Feld `begleittext`.
- **Titel einer Station:** `titel`, kurze Ortsangabe darunter: `ort`.
- **Infopunkt-Text:** beim Infopunkt `"text": null` ersetzen durch `"text": "Ihr Text …"` (zwei bis
  drei Sätze, gleich sichtbar). Ausführlicheres optional als Liste `"mehr": ["Absatz 1", "Absatz 2"]`
  – steht seit 24.12.2026 direkt unter dem Text (kein Aufklappen mehr); lange Texte scrollen im Infofenster. Ein Eintrag der Liste kann
  statt eines Absatzes auch ein **weiteres Foto** sein: `{ "foto": "/uploads/…", "alt": "…", "text": "Bildunterschrift" }`
  – es steht dann genau an dieser Stelle zwischen den Absätzen (seit 17.12.2026, erstes Beispiel: Himmelspost
  bei der Trauernische).
- **Detailfoto zum Infopunkt:** Foto nach `public/uploads/jubilaeum/rundgang/` legen und
  `"foto": null` ersetzen durch `"foto": "/uploads/jubilaeum/rundgang/A-taufstein.jpg"`.
- **Reihenfolge des geführten Rundgangs:** Liste `fuehrung` (Stations-IDs in Wunschreihenfolge; seit 24.11.2026: vor der Kirche, 1–6, 15, 16, 7, 8, 18, 17, 9–14).
- **Weg der Knöpfe „Vorherige / Nächste Station“:** Liste `laufweg` – wie echtes Gehen nur von Nachbar zu Nachbar,
  Stationen dürfen mehrfach vorkommen: 1–8, zurück 7–6, dann 9, 10, 3, 11, 12, 13, 14 (Frank 2026-11-12; 13 → 14 bewusst direkt, obwohl im Bild nur der
  Taufstein zur Empore führt).
- **Blickziel beim Ankommen:** `blickZiel` an der Station (Infopunkt-IDs). Wer per Pfeil oder Stations-Knopf
  ankommt, blickt in Laufrichtung, aber höchstens 28° (`BLICK_SPIELRAUM` in `Rundgang.astro`) neben dem Objekt
  – so bleibt z. B. die Reliquie im Bild. Gesetzt für Taufstein (A), Reliquie (I), JONA-Nischen (E),
  Trauernische/Madonna (D + C, Mitte von beiden) und Marienbild (B); Chorraum-Stationen bewusst ohne, sonst
  blickte man auf dem Rückweg 8 → 7 wieder zum Altar.
- **Feste Ankunftsansicht:** `"ankunft": "startblick"` an der Station – dann kommt man (per Pfeil oder
  „Vorherige/Nächste Station“) immer mit dem `startblick` an, egal aus welcher Richtung; `blickZiel` wird dort
  übergangen. Seit 17.12.2026 an Station 12 (Frank): Startblick yaw 11,5 / pitch −7,4 zeigt Madonna,
  Mariengemälde und Trauernische zugleich.

## Seitenaufbau seit 23.12.2026: drei bildfüllende Ansichten (Werner)

Jede Ansicht füllt den Bildschirm unter der Menüleiste; die Menüleiste bleibt immer sichtbar (auch in der Krypta).
Umschalten mit `zeigeAnsicht()` in `Rundgang.astro`, die Zurück-Taste des Browsers geht mit.

1. **Start** (`/100-jahre/rundgang/`): Hintergrund ist die Kirchenpforte (seit 24.12.2026 im CSS aufgehellt, Bilddatei unverändert), oben die Überschrift, unten „So funktioniert der virtuelle
   Rundgang“ mit sechs Kacheln (Umschauen, Weitergehen, Grundriss, Mehr erfahren, Bonifatianer Galerie, Schatzkammer) und drei Knöpfen.
   Dazwischen bleibt die Pforte frei, darum überall die kurzen Kacheltexte (`astro-rg-kurz`). Kacheln und Überblick nehmen die Farben
   der Bronzetüren auf (Abschnitt „Design Pforte“ im CSS, Farben `--rg-bronze`, `--rg-stein`, `--rg-niete`). Seit 24.12.2026 sind die
   sechs Startkacheln und die Kacheln im Überblick heller, ohne Nieten, mit Goldrand und goldenen Titeln (CSS-Abschnitt „Startkacheln Pforte, heller“, dort steht auch der Rückweg). Die Schatzkammer-Kachel hat keinen Knopf, sie weist nur darauf hin, dass die Schatzkammer gefunden werden will.
   Bild neu rechnen: `node scripts/rundgang-pforte.mjs` (aus den Kacheln von Station 0, getrennt für Computer und Handy).
   „Rundgang starten“ spielt seit 24.12.2026 den Einzug ab (`src/lib/rundgang-einzug.ts`, ca. 4 Sekunden): Zufahrt auf die Türen,
   Flügel öffnen sich, dahinter liegt schon das echte Panorama. Tippen, „Überspringen“ oder Esc kürzen ab; bei „weniger Bewegung“
   am Gerät entfällt er. Die Türkanten stehen dort in Bildpixeln – nach neu gerechnetem Pfortenbild nachmessen.
   Abschalten: im Klick auf `astro-rg-start` (`Rundgang.astro`) nur `zeigeAnsicht('kirche')` stehen lassen.
   „Rundgang starten“ führt direkt an den Taufstein (`start` und erster Eintrag in `laufweg`); Station 0 „Vor der Kirche“ bleibt
   über Grundriss, Überblick und Pfeil erreichbar.
2. **Kirche** (`#<station>`, z. B. `#tabernakel`): Panorama in voller Größe, am unteren Rand die Leiste `.astro-rg-fuss` mit
   Beschreibung („Mehr lesen“ zeigt den ganzen Text und „Von hier aus zu entdecken“) und „Direkt zur Bonifatianer Galerie“,
   „Beenden“ (zurück zum Start). Weiter geht es mit „Vorherige/Nächste Station“ (`laufweg`).
   Entfallen: Führungskarte mit Zurück/Weiter (`fuehrung` in `rundgang.json` wird nicht mehr gelesen), Vollbild-Knopf und die beiden
   Knöpfe auf den Portalflügeln (stehen jetzt in Start und Leiste).
3. **Überblick** (`#ueberblick`): alle Stationen als Karten, darunter aufklappbar Bonifatianer Galerie und Schatzkammer.

**Bonifatianer Galerie frontal (Werner, 23.12.2026):** An den Stationen 15 bis 18 blickt die Kamera genau senkrecht auf die Wand, die
Tafeln sind gerade Rechtecke. Stationen und Abstand stehen in `gedenktafeln.frontal` (Zahl = Luft um die Tafeln). Ausschnitt und Zoom
richten sich von selbst nach den belegten Tafeln und dem Bildschirm; `startblick` und `direkt` (yaw/pitch/hfov) gelten dort nur noch,
wenn der Eintrag in `frontal` gelöscht wird. Technik: `frontal()` und `setzeFlaeche()` in `Rundgang.astro`.

Die Kirchen-Ansicht ist immer in voller Größe vorhanden und nur unsichtbar, sonst könnte das Panorama nicht vorab laden.

**Rückweg zu Franks Aufbau:** Franks Seite (alles untereinander: Anleitung mit fünf Schritten, Bild, Karte „Hier stehen
Sie“ bzw. Führungskarte mit Zurück/Weiter, drei aufklappbare Übersichten) steht vollständig im Commit `1ffd383`
(lokale Markierung `rundgang-aufbau-frank`). Zurückholen:
`git checkout 1ffd383 -- src/components/Rundgang.astro src/pages/100-jahre/rundgang.astro` und in `rundgang.json` bei
der Schatzkammer `"ansicht"` auf `"vitrinen"` oder `"reihe"` stellen (die Krypta gab es dort noch nicht). Texte, Tafeln und Stationen in
`rundgang.json` passen zu beiden Fassungen.

## Franks Seitenaufbau (05.11.–23.12.2026, siehe Rückweg oben)

Für ein wenig technikerfahrenes Publikum steht die Bedienung **vor** dem Bild und ist immer sichtbar:
Überschrift mit einem Satz, darunter die Karte „So einfach navigieren Sie im virtuellen Kirchenraum“ mit fünf Schritten (Umschauen,
Weitergehen, Grundriss, Mehr erfahren, Bonifatianer Galerie) – jeweils mit demselben Zeichen, das im Bild
erscheint –, darunter die Knöpfe „Rundgang starten“ und „Direkt zur Bonifatianer Galerie“ und aufklappbar
„Weitere Tipps“. Beim ersten Öffnen zeigt das Bild mitten drin „Zum Umschauen ins Bild tippen und
ziehen“, bis man es einmal getan hat. Unten mittig im Bild stehen **„Vorherige Station“ / „Nächste
Station“** (am Handy „Zurück“ / „Weiter“; seit 12.11.2026 nach Nutzertest): der einfachste Weg durch die Kirche,
ohne einen Pfeil treffen zu müssen. Weg aus `laufweg` in `rundgang.json` (nur Nachbarstationen; wer per Pfeil oder
Grundriss springt, wird an der passenden Stelle des Wegs eingeordnet). Ein Schritt wirkt wie ein Pfeil im Bild: kurz in
Laufrichtung hineinzoomen, Ankunft mit Blick in Laufrichtung (nicht Startblick). Am Anfang/Ende ausgegraut, Ziel steht im Tooltip. Der frühere
Filter „Im Bild“ (Wege/Infopunkte/Geschichten ausblenden) ist dafür entfallen – so viele Elemente sind es nicht.
Der Stationsname steht oben mittig, unter 1000 px direkt über den beiden Knöpfen. Unter dem Bild steht beim freien Umschauen die Karte „Hier stehen Sie · Station N“ (Titel,
Lage, Begleittext, „Von hier aus zu entdecken“).

**Mini-Anleitungen (seit 12.11.2026):** Unter jedem der fünf Schritte steht „Zeigen, wie es geht“. Ein Tipp
zeigt an Stelle des Symbols eine kurze Szene in Schleife (Hand tippt/zieht, Bild reagiert); es läuft immer nur
eine, „Ausblenden“ oder ein Tipp auf die Szene beendet sie. Kein Video, sondern CSS-Animation über **echten
Aufnahmen des Rundgangs** in `public/rundgang/anleitung/` (10 WebP, zusammen ca. 210 KB, laden erst beim Antippen).
Aufbau und Tipp-Ziele (`ZIEL`, Prozent im Bild) in `src/components/RundgangDemo.astro`, Bewegungen (Keyframes
`rg-demo-…`) und Steuerung in `Rundgang.astro`.
So wurden die Aufnahmen gemacht (bei optischen Änderungen am Rundgang wiederholen): Seite lokal im Browser, Bühne
per CSS auf volle Fläche, Menü/Cookie-Hinweis/Stations-Knöpfe/Werkzeuge ausgeblendet, Fenster 480 × 300 px (Bedienelemente
dann so groß wie auf dem Handy); `umschauen` bei 1200 × 750 mit hfov 130 (Platz zum Schwenken nach oben/unten).
Szenen: Umschauen = Taufstein; Weitergehen = zwei Schritte, Taufstein (Startblick) → Mittelgang vor der Empore
→ vor dem Pult (`weiter-0/1/2`, Tipp-Ziele `ZIEL` + `ZIEL2`, 10 s); Grundriss = Taufstein →
Hochaltar mit eingeblendetem Grundriss (Punkte für die Aufnahme verkleinert); Mehr erfahren = Infopunkt Taufstein
+ Infofenster (bei 760 × 640 aufgenommen, ausgeschnitten); Lebenslinien = seit 24.11.2026 Station 16
(„Lebenslinien links, ganz nah“, Startblick), Hand tippt auf Olafs Tafel, danach sein Geschichtenfenster mit
dem Knopf „Video abspielen“ (beide neu aufgenommen am 15.12.2026, nachdem die Platzhalter entfernt wurden;
Fenster bei 760 × 640 aufgenommen, bis unter den Datenschutzhinweis ausgeschnitten, 480 × 353).
Danach die Tipp-Stelle neu ausmessen und in `ZIEL` eintragen. Umschauen, Weitergehen, Grundriss und
Infopunkt am 15.12.2026 ohne Bodenlinien neu aufgenommen (Startblick der Station, hfov 100; „Weitergehen“ Schritt 2 mit
pitch 5; Infopunkt mit hfov 85 / pitch −12; Grundriss-Fenster für die Aufnahme links oben, 92 px breit, Punkte 11 px).

**Grundriss (seit 12.11.2026, nach Nutzertest):** Wer wenig Technikerfahrung hat, kam mit den Pfeilen im
Bild schlecht voran, mit dem Grundriss dagegen gut. Darum steht er auf großen Bildschirmen (ab 1000 px)
**dauerhaft unten links** im Bild, leicht durchscheinend, etwa halbe Bildhöhe, in der Breite um 25 %
gestreckt (`--rg-dehnung`). Auf dem Handy bleibt er
ein Klapp-Fenster hinter dem Karten-Knopf oben rechts (unverzerrt). Der Plan steht **hochkant mit dem
Altar oben** („im Bild nach vorn“ = „im Plan nach oben“) und ist auf die Kirche zugeschnitten. Der
Ausschnitt steht in `grundriss.ausschnitt` (Prozent des Querformats); alle Positionen bleiben im
Querformat und werden beim Anzeigen umgerechnet. Neues Hochkant-Bild nötig → aus `grundriss.png` mit
genau diesem Ausschnitt zuschneiden und um 90° gegen den Uhrzeigersinn drehen. Der rote Blickkegel ist
12 m lang und läuft nach vorn ins Durchsichtige aus. Station 14 (Empore) steht im Plan per `karte` links
neben dem Taufstein, damit sie sich im kleinen Plan nicht mit 1, 2 und 13 überlappt.

**Übersichten unter dem Rundgang (seit 15.12.2026):** „Alle Orte im Überblick“ und „Bonifatianer Galerie im
Überblick“ (bis 16.12. „Alle Lebenslinien im Überblick“) sind zugeklappt (`<details class="astro-rg-uebersicht">`), damit die Seite übersichtlich bleibt. Die
Galerie-Karten entstehen automatisch aus den Geschichten, die auf einer Tafel hängen: Bild = `tafelbild`,
Zeile darunter = Person · Art, Anlesetext = `text` (bzw. `einleitung` bei der Sammeltafel, gekürzt auf ~150 Zeichen),
Knopf „Video ansehen / Anhören / Lesen“ öffnet dasselbe Fenster wie die Tafel.

## Geschichten: die „Bonifatianer Galerie“

**Name seit 17.12.2026 (Frank):** „Bonifatianer Galerie“, Untertitel „Lebenslinien in St. Bonifatius“
(`gedenktafeln.titel` / `untertitel`; der Untertitel steht klein und kursiv unter dem Namen in der „So geht’s“-Karte
und im Anlesetext der Übersicht). Knopf: „Direkt zur Bonifatianer Galerie“ (Portalknopf am Handy „Zur Galerie“),
Stationen 15–18 „Bonifatianer Galerie links/rechts (, ganz nah)“, Übersicht „Bonifatianer Galerie im Überblick“.

**Davor, 15.–16.12.2026:** „Lebenslinien in St. Bonifatius“ (vorher „Heiligengalerie von St. Bonifatius“ – in
Testläufen als irritierend empfunden). Knopf: „Direkt zu den Lebenslinien“, Stationen 15–18 „Lebenslinien links/rechts
(, ganz nah)“. Interne IDs (`galerie-nord` usw., `heiligengalerie`, `gedenktafeln`) und Dateinamen bleiben unverändert.

Seit 05.11.2026 (Franks Konzept) hängen die Geschichten als **goldene Tafeln fest an den beiden glatten
Chorwänden** links und rechts vom Hochaltar – links vom Hochaltar (Nordwand) und rechts neben der
Marienfigur (Südwand). Die Tafeln sind echte Rechtecke im Raum (55 × 74 cm, 2 cm stark, mit Wandschatten), die
für jede Station perspektivisch ins Bild gerechnet werden; sie wirken deshalb von überall „angeschraubt“.
Antippen öffnet die Geschichte. Der Knopf „Direkt zur Bonifatianer Galerie“ springt zu Station 6 mit Blick
auf beide Wände. Unter der Ortsliste stehen die Geschichten der Tafeln zusätzlich als Liste.

Alles steht in `gedenktafeln` (`rundgang.json`):

- `aktiv: true` schaltet die Tafelwand ein. Mit `false` kommt die frühere Zylinder-Galerie an Station 5
  zurück (Einstellungen in `heiligengalerie`, Code ist noch vorhanden).
- `titel`: Name überall auf der Seite („Bonifatianer Galerie“), dazu `untertitel` („Lebenslinien in St. Bonifatius“).
- `direkt`: Ziel des Knopfs „Direkt zur Bonifatianer Galerie“ (Station und Blick in Grad).
- **Blickwinkel (23.12.2026, für die Stationen 15–18 ersetzt durch `gedenktafeln.frontal`):** `hfov` in `startblick` einer Station und in `direkt` (Standard 100; größer = wie ein
  Schritt zurück), `hfovHochkant` gilt am Handy. Station 16 hat 116 bzw. 80 und `"ankunft": "startblick"`, damit alle
  drei Reihen der Nordwand im Bild sind.
- `format`: Tafelgröße in Metern. `waende`: die beiden Wandflächen als Strecke im Grundriss (`a`, `b` in
  Prozent wie die Stationen, Vorderseite links von a→b) mit Bodenhöhe davor.
- `tafeln`: je Tafel `wand`, `entlang` (Mitte in m ab Punkt `a`, also vom Südende her; größere Zahl =
  weiter links im Bild), `hoehe` (Mitte in m über dem Boden des Altarraums) und `geschichte` (ID).
  **Neue Geschichte aufhängen:** Geschichte unten anlegen (siehe Muster) und ihre ID beim nächsten freien
  Vorrats-Platz eintragen (`"geschichte": "…"`), mehr ist nicht nötig. Kurze, allgemeine Statements ohne Foto
  kommen als weiterer Eintrag in `beitraege` der Sammeltafel.
- `korrektur`: kleine Drehkorrektur in Grad je Station und Wand. Die Stationen sind auf etwa einen halben
  Meter genau eingemessen; aus der Ferne wird daraus ein sichtbarer Versatz. Gemessen am Übergang glatte
  Wand → Rippen im Original-Panorama, gegengeprüft an der Marienfigur. Positiv = im Bild nach rechts.
  Station 6 und 7 bewusst ohne. Hängt eine Tafel von einer Station aus daneben: Zahl dieser Station um
  0,5 bis 1 ändern und neu prüfen. **Achtung:** Wird die `position` einer Station verschoben, passt ihre
  `korrektur` nicht mehr und die Tafeln rutschen weg. So geschehen an der Empore (Standort am 15.12.2026 von der
  Nord- auf die Südseite korrigiert): Am 16.12.2026 wurde die Korrektur neu berechnet, sodass jede Tafel wieder
  genau dort im Bild liegt, wo sie mit dem alten, eingemessenen Wert lag (Nord `[6.4, -0.13]`, Süd `[4.03, 0.07]`).
- `verdecker`: Dinge, die von einer Station aus **vor** den Tafeln stehen (das Foto kennt keine Tiefe):
  Umriss in Blickwinkeln `[Drehung, Neigung]` wie bei Pannellum. Dort wird die Tafelebene ausgeschnitten,
  das echte Objekt aus dem Foto bleibt sichtbar, Klicks darauf öffnen keine Tafel. Bisher: Lesepult am
  Chorraum (Stationen 1–5, 10–13), Osterkerze (Empore), an Station 9 Pfeiler, Osterkerze und Vorhang, Marienfigur (Stationen 5, 6, 7, 18).
  Ausmessen: Ausschnitt des Panoramas mit Gradraster erzeugen, Ecken des Objekts ablesen.
- **Belegung Nordwand seit 23.12.2026 (Werner):** Die acht Tafeln sind je eine Reihe nach oben gerückt (`hoehe` 3,72
  und 2,6), darunter ist eine neue Reihe (1,48) mit Werner auf dem zweiten Platz von links (`entlang` 2,37). Den Platz
  ganz links (3,2) verdeckt von Station 15 aus teilweise die Osterkerze, die beiden rechten das Lesepult.
- **Belegung Südwand seit 18.12.2026:** Südwand links der
  Marienfigur (Frank, 18.12.): oben die verkleinerte Sammeltafel „Stimmen aus der Gemeinde“ (`groesse` [1.4, 0.86],
  Mitte `entlang` 3,3 / `hoehe` 2,54, Oberkante 2,97 m wie die obere Nordreihe – höher wird die Wand durch den
  Rippenbogen schmaler), darunter zwei Einzeltafeln nebeneinander (`entlang` 3,725 und 2,875, `hoehe` 1,44):
  Mechthild links, Luitgard rechts – bündig mit der Sammeltafel. Die Gruppe sitzt 10 cm weiter zur Kirchenmitte als
  die früheren Südtafeln, damit mehr Luft zur Figur bleibt. Rechts neben der Marienfigur: siehe Vorrats-Plätze. Ihr Umriss
  ist an 5, 6 und 7 in `verdecker` eingetragen, damit sie vor den Tafeln steht.
- **Fotos auf den Tafeln (Werner, 24.12.2026):** Oval 77 % der Tafelbreite statt 60 %, kaum noch getönt und heller
  (`.astro-rg-tafel-portraet` in `Rundgang.astro`); bei langen Namen 69 %, damit Name und Titel Platz haben.
- **Mitmach-Tafel „Ihr Beitrag“ (Werner, 24.12.2026):** rote Tafel rechts neben Werner (Nordwand, `entlang` 1,53, `hoehe` 1,48),
  Klick führt auf `/meinboni/`. Texte und Ziel stehen in `gedenktafeln.einladung`, der Platz ist die Tafel mit
  `"einladung": true`. Braucht eine neue Geschichte diesen Platz: `einladung` zu einer anderen freien Tafel umziehen.
  Die vier Beispielkacheln auf `/meinboni/` (Videos von Barbara und Olaf, Texte von Christiane und Verena) kommen direkt aus
  `rundgang.json`; Auswahl in `src/pages/meinboni.astro` (`beispiele`).
- **Vorrats-Plätze (Frank, 22.12.2026):** Eine Tafel **ohne `geschichte`** ist ein fertig eingemessener Platz, der
  **unsichtbar** bleibt, bis ein Beitrag eingetragen ist (vorher: leere Messingplatte). **20 freie Plätze (Stand 23.12.2026):** über den
  bisherigen Tafeln Reihen (`hoehe` 3,72 / 4,84 / 5,96) – Nordwand 3 + 3 (ab 4,84), Südwand 4 + 3 + 3 –, dazu drei in der unteren
  Reihe der Nordwand (`hoehe` 1,48) und einer rechts unten neben der Marienfigur (`entlang` 0,93, `hoehe` 1,44;
  darüber bei 2,54 hängen Andrea und Christopher). **Füllreihenfolge = Reihenfolge der Liste (Frank, 22.12.2026; untere Nordreihe ergänzt 23.12.2026):** zuerst die untere
  Reihe der Nordwand, dann der Platz unter Andrea und
  Christopher, danach reihenweise nach oben, jede Reihe über beide Wände gedacht und von links angefangen (erst
  Nordwand, dann Südwand). Von 5 und 6 aus steht die Figur teilweise, von 7 aus fast ganz vor den beiden Tafeln. Auf dem
  Entwicklungsserver zeigt `/100-jahre/rundgang/?plaetze` alle freien Plätze als Platten mit Nummer, 1 = nächster
  freier (auf der echten Seite wirkungslos). Alle Plätze sind von allen Stationen geprüft; für Station 9 wurden
  Pfeiler und Vorhang in `verdecker` nach oben verlängert. Nicht möglich: Nordwand `entlang` 3,2 ab `hoehe` 4,84 und
  Südwand weiter rechts als 0,93 (Rippenbogen), direkt über der Marienfigur (`entlang` 1,175 – berührt von Station 6
  aus ihren Kopf).
- `standort` (22.12.2026): genauer Kamerastandort **nur für die Tafeln** an Station 16 und 18. So nah an der Wand
  verschiebt schon ein kleiner Lagefehler die Tafeln deutlich; vorher wirkte die Wand von 16 aus voller als von 15.
  Berechnet aus gemeinsamen Putzstrukturen: beide Panoramen auf die Wandebene entzerrt, Merkmale zugeordnet
  (OpenCV SIFT), Standort, Augenhöhe und Blickrichtung von 16 an 15 und von 18 an 17 angepasst (Restfehler im Mittel
  unter 0,1°, vorher rund 3°). Pfeile, Grundriss und Infopunkte benutzen weiter `position`.
- Für jede Geschichte auf einer Tafel ein **`tafelbild`** anlegen: Hochformat 480 × 600 px als WebP,
  Gesicht mittig (ovales Medaillon). Ohne `tafelbild` wird das kleine `vorschaubild` genommen, ohne beides
  die Initialen.

**Videos liegen seit 15.12.2026 auf YouTube** (Kanal @bonifatiusffm, Sichtbarkeit „Nicht gelistet“ –
nur über den Rundgang bzw. den Link zu finden). Muster für ein Video:

```json
{
  "id": "olaf-eickmeier", "titel": "Sankt Bonifatius ist Familie", "person": "Olaf",
  "medium": "video", "youtube": "2PE1R7Uavfw",
  "vorschaubild": "/uploads/jubilaeum/geschichten/olaf-eickmeier-vorschau.jpg",
  "tafelbild": "/uploads/jubilaeum/geschichten/olaf-eickmeier-tafel.webp",
  "poster": "/uploads/jubilaeum/geschichten/olaf-eickmeier-poster.webp",
  "text": "„Kurzes Zitat aus dem Video …“",
  "abschrift": ["Erster Absatz des Wortlauts …", "Zweiter Absatz …"]
}
```

- **Hochkant-Videos (YouTube-Shorts):** `"hochformat": true` setzen. Das Fenster zeigt den Player dann im Format
  9 : 16 (höchstens 70 % der Bildschirmhöhe), `poster` entsprechend 540 × 960 WebP aus dem Hochkant-Vorschaubild
  `https://i.ytimg.com/vi/<ID>/oar2.jpg` (1080 × 1920). Die Video-ID ist der Teil nach `shorts/`.
- **Untertitel auslesen:** Im eingebauten Browser die Seite `youtube.com/watch?v=<ID>` öffnen, Untertitel einschalten
  (bei Videos ohne eigene Untertitel die automatischen: `setOption('captions','track',{languageCode:'de',kind:'asr'})`),
  dann per `seekTo` in kleinen Schritten durchgehen und `.ytp-caption-segment` lesen. Automatische Untertitel sind
  fehlerhaft (Namen, Fachwörter) – unsichere Stellen beim Glätten markieren und gegenhören lassen.
- **Keine Jahreszahlen** auf Tafeln und im Fenster (Frank, 15.12.2026): Feld `jahr` weglassen.
- `youtube` = Video-ID (der Teil nach `youtu.be/`). **Zwei-Klick-Lösung:** Im Fenster steht zuerst nur das
  lokale `poster` (16:9, 960 × 540 WebP) mit dem Knopf „Video abspielen“ und einem Datenschutzhinweis; erst
  der Klick lädt den Player von `youtube-nocookie.com` (erweiterter Datenschutzmodus). Beim Schließen wird
  der Player entfernt, das Video stoppt. Wichtig: Die Seite darf keinen `Referrer-Policy: no-referrer`
  setzen, sonst verweigert YouTube die Einbettung (Fehler 153).
- Bilder aus dem YouTube-Vorschaubild (`https://i.ytimg.com/vi/<ID>/maxresdefault.jpg`, 1280 × 720) mit
  `sharp` zuschneiden: `tafelbild` 480 × 600 (Gesicht mittig), `vorschaubild` 240 × 240, `poster` 960 × 540.
- `text` erscheint als Zitat unter dem Video, `abschrift` (Absätze) eingeklappt unter „Zum Nachlesen“ –
  für Menschen, die nicht hören können oder kein Video abspielen möchten. Wortlaut stammt aus den
  Untertiteln bei YouTube, leicht geglättet (Füllwörter raus).
- **Schriftliche Beiträge:** `"medium": "text"`, der Beitrag selbst in `text` (bei längeren Texten lieber
  als Liste von Absätzen in `abschrift`), Porträt als `tafelbild`, falls vorhanden.

**Beiträge mit Foto, Ton oder mehreren Stimmen (seit 15.12.2026):**

- `bilder`: Liste von Fotos `{ "src", "alt", "text" }` (text = Bildunterschrift), oben im Fenster; zwei oder mehr
  stehen nebeneinander. Fotos als WebP, längste Seite 1200 px.
- `text` darf eine Liste von Absätzen sein. Bei Video/Ton (mit `abschrift`) ist es ein kursives Zitat, sonst der
  Beitrag selbst in normaler Schrift.
- `stimmen`: mehrere Personen in einem Beitrag, je `{ "name", "text" }` (Beispiel: Familie Lehrnbecher-Lanzeni).
- Ton: `"medium": "audio"`, `datei` = M4A (`afconvert -f m4af -d aac -b 64000 -c 1 ein.wav aus.m4a`, 1¾ Minuten
  ≈ 0,9 MB). Solange `abschrift` fehlt, steht nichts darunter (seit 18.12.2026 keine Ankündigungen mehr, siehe Schatzkammer). Abschreiben kann Claude
  Ton nicht selbst (macOS lässt die Spracherkennung aus dem Terminal nicht zu) – mit Superwhisper abschreiben.
- Gruppenfotos passen schlecht ins ovale Medaillon (Köpfe am Rand werden abgeschnitten): dann für die Tafel ein
  Foto mit wenigen, mittig stehenden Gesichtern nehmen.

**Sammeltafel „Stimmen aus der Gemeinde“ (seit 15.12.2026):** Kurze Textbeiträge ohne Foto bekommen keine eigene
Tafel, sondern stehen gesammelt auf einer großen Messingtafel an der Südwand neben der Marienfigur. Sie füllt die
obere Hälfte der früheren vier Südtafeln (seit 18.12.2026 `"groesse": [1.4, 0.86]` in m, Mitte `entlang` 3,3 / `hoehe` 2,54; vorher [1.3, 1.7] auf der ganzen Fläche). Darauf sind
Überschrift und bis zu drei Auszüge eingraviert (seit 18.12.2026 stattdessen der allgemeine Satz aus `tafeltext`, weil die kleinere Tafel für Auszüge zu knapp ist; ohne `tafeltext` kommen wieder die Auszüge), Antippen öffnet alle Beiträge untereinander. Neuer Beitrag: in der
Geschichte `stimmen-aus-der-gemeinde` unter `beitraege` anhängen – `{ "name", "auszug", "text" }`; `auszug` =
ein kurzer Satz für die Gravur (nur die ersten drei mit `auszug` erscheinen auf der Tafel), `text` = der ganze
Beitrag (Absätze als Liste möglich). Texte behutsam korrigieren (Tippfehler, Satzzeichen), Wortlaut sonst lassen.
Technik: `groesse` funktioniert für jede Tafel; Rahmen und Schrift bleiben dabei in Metern gleich groß
(`--u` hängt an der Stufe, die Platte ist entsprechend mehr `u` breit).

Andere Medien (Ton, Foto, lokale Videodatei) nach diesem Muster:

```json
{
  "id": "taufe-1972", "titel": "Meine Taufe", "person": "Maria K.",
  "medium": "audio",
  "vorschaubild": "/uploads/jubilaeum/geschichten/maria-k.jpg",
  "datei": "/uploads/jubilaeum/geschichten/maria-k.mp3",
  "text": "Kurzer Text, erscheint sichtbar unter der Aufnahme …",
  "abschrift": "Wortlaut der Tonaufnahme (eingeklappt) …"
}
```

- `medium`: `text`, `audio`, `video` oder `foto` (Foto in `datei`, Text darunter).
- `text` erscheint immer sichtbar, `abschrift` (bei Video und Ton) eingeklappt.
- Ohne `vorschaubild` erscheinen die Initialen bzw. `kuerzel`.
- `"beispiel": true` nur für Platzhalter – solche Einträge vor der Veröffentlichung löschen (am 15.12.2026
  alle Beispiele und ausgedachten Beiträge entfernt).
- **Vor dem Einstellen:** schriftliche Einwilligung (KDG) der Person, bei Kindern der Eltern – auch
  für alle anderen, die im Video oder auf dem Foto zu sehen sind.
- **Medien** nach `public/uploads/jubilaeum/geschichten/`. Fotos als WebP unter 1 MB. Videos nur noch im
  Ausnahmefall lokal (Standard: YouTube, siehe oben); dann klein rechnen
  (`swift scripts/video-verkleinern.swift <ein> <aus.mp4> 640 360 380000`): Werners Beispiel (18 s) ergab 870 KB,
  Christines Testimonial (88 s, 24.11.2026) 4,7 MB (beide Dateien am 15.12.2026 gelöscht, Videos jetzt auf YouTube). **Ausnahme im Pre-Push-Hook (Frank 24.11.):** MP4-Dateien in
  diesem Ordner dürfen bis 8 MB groß sein (bleibt auf unserer Domain, kein Fremdanbieter). Dazu je Person ein
  Tafelbild 480 × 600 (WebP, Standbild mit geschlossenem Mund aus dem Video) und ein Vorschaubild 240 × 240.

## Blick von der Empore

Von der Empore (Station 14) sieht man den ganzen Raum. Dort erscheinen deshalb zusätzlich:

- **Infopunkte**, bei denen `"empore"` in `sichtbarVon` steht. Taufstein, Mariengemälde und
  JONA-Wohnzimmer fehlen, weil sie unter der Empore bzw. hinter der Brüstung liegen. Wo die
  berechnete Lage von oben nicht genau passt, steht beim Infopunkt eine eigene Lage im Bild:
  `"ansichten": { "empore": { "yaw": 162.3, "pitch": -8.0 } }`.
- Wegpunkte gibt es von oben nur zurück zum Taufstein.

Die Kameraposition der Empore (`position`, `boden`, `blickrichtung`) wurde am 30.10.2026 aus Altar,
Ambo, Treppenfuß und „Fenster zum Himmel“ im Panorama errechnet. Im Grundriss steht der Punkt an der
Stelle `karte`, damit er nicht auf dem Taufstein liegt.

## Ein Panorama ersetzen oder eine Station ergänzen

1. In Insta360 Studio als JPG exportieren (Projektion „360°/equirektangulär“, volle Auflösung)
   und nach `iClaude/Inputs/Rundgang-Panoramen/` legen.
2. **Neue Station:** in `rundgang.json` unter `stationen` einen Eintrag ergänzen
   (`nr`, `id`, `titel`, `ort`, `datei`, `position`, `blickrichtung`, `startblick`, `verbindungen`,
   `begleittext`). `position` = Lage im Grundriss in Prozent (x von links/Westen, y von oben/Norden),
   `blickrichtung` = wohin die Bildmitte zeigt (0 Osten/Altar, 90 Süden, -90 Norden, 180 Westen).
   Die neue Station auch bei den Nachbarn unter `verbindungen` eintragen.
3. Kacheln erzeugen (im Projektordner, ca. 30 Sekunden pro Station):
   ```bash
   python3 scripts/rundgang-kacheln.py "../Inputs/Rundgang-Panoramen" taufstein
   ```
   Ohne Stations-ID werden alle Stationen neu erzeugt. Standard ist die halbe Auflösung; `--voll`
   erzeugt die volle Auflösung (erst sinnvoll mit eigenem Kachel-Speicher, s. unten).
4. Lokal prüfen (`npm run dev`, dann `http://localhost:4321/100-jahre/rundgang/`), danach committen und pushen.

Die Richtung der Wegpunkte und Infopunkte wird aus den Positionen im Grundriss berechnet. Zeigt ein
Wegpunkt daneben, lässt er sich bei der Verbindung mit `{ "ziel": "…", "yaw": 40, "pitch": -12 }`
von Hand festlegen.

**Neu seit 15.12.2026 (Frank):** Im Bild erscheinen von **jeder Station in der Kirche alle Infopunkte** (vor der
Kirche keine), stärker nach Entfernung abgestuft: bis 5 m volle Größe, dann `0,7 · (5 / Meter)^0,55`, also 10 m ≈ 0,48,
15 m ≈ 0,38, 20 m ≈ 0,33, ab ~30 m die Mindestgröße 0,26 (ca. 10 px). Ziel: man sieht „da ist etwas“, auch wenn
man es von weit weg nicht antippen will. Ein Punkt kann dabei auch auf einem Pfeiler liegen, der das Objekt verdeckt.
Der folgende Absatz (`sichtbarVon`, Reichweite, `zusaetzlicheInfopunkte`) gilt seitdem **nur noch für die Liste
„Von hier aus zu entdecken“** unter dem Bild.
Ausnahme Empore: dort nur Punkte aus `sichtbarVon` (Taufstein, JONA, Mariengemälde liegen unter der Empore).

**Lage neu vermessen (15.12.2026):** Weil jetzt alle Punkte überall erscheinen, fielen Lagefehler auf (an Station 1
bis zu 8°, Ambo von „Nischen vor der Krypta“ ~30°). Vorgehen: an jeder Station die echten Objekte im Panorama
angepeilt (Bildschirmpunkt → yaw/pitch), zusammen mit allen vorhandenen `ansichten` per Peilungs-Schnitt die
`position` der Infopunkte neu berechnet und je Station eine Restverdrehung des Panoramas bestimmt. Diese steht als
`"infoKorrektur": { "yaw": …, "pitch": 0 }` an der Station und verschiebt nur **berechnete** Infopunkte (von Hand
gemessene `ansichten` bleiben unberührt). Nahe Objekte, bei denen schon kleine Positionsfehler viel ausmachen, haben
feste `ansichten` (z. B. Taufstein an Station 1, Altar/Ambo an „Nischen vor der Krypta“ und auf der Empore).

`sichtbarVon` sagt, von wo ein Objekt im Panorama wirklich zu sehen ist (seit 04.11.2026 mit
Bildausschnitten aus allen Panoramen geprüft). **Angezeigt** wird davon nur, was in der Nähe ist
(Franks Wunsch, damit der Blick nicht überladen wirkt), eingestellt oben in `infopunktAnzeige`:
bis `vollBisMeter` (5 m, „direkt davor“) volle Größe, bis `reichweiteMeter` (15 m) deutlich kleiner
und mit der Entfernung weiter schrumpfend, weiter weg ausgeblendet. Von der Empore erscheinen alle
sichtbaren Infopunkte, ebenfalls nach Entfernung abgestuft. Die Ortsliste unter dem Bild folgt derselben Regel.
Ausnahmen je Station: `"zusaetzlicheInfopunkte": ["J", "K", "L"]` zeigt diese Infopunkte dort auch
jenseits der Reichweite in kleinster Größe (so bei Station 4 „Vor dem Altar“: Engelbilder, Osterkerze und Marienfigur; bei Station 5 „Hinter dem Altar“: Marienfigur, knapp über 15 m).
Seitennischen (Mariengemälde, Madonna, Trauernische) bleiben bewusst nur aus der Nähe sichtbar, weil
Pfeiler und Nischenwände sie sonst verdecken; Osterkerze und Marienfigur sind von Station 8 nicht zu
sehen. Wo die berechnete Lage danebenliegt, steht beim Infopunkt unter `ansichten.<station-id>` die
gemessene Lage im Bild (`yaw`, `pitch`), genau wie für die Empore.

## Schatzkammer (17.12.2026)

**Eingang (Werner, 24.12.2026): Die Schatzkammer will gefunden werden.** Es gibt keine Direktknöpfe mehr, nur den Hinweis in der Startkachel.
Eingang ist die geheimnisvolle Tür an Station 8 „Vor dem Tabernakel“, beim Blick nach links. Der Abschnitt „Schatzkammer im Überblick“
erscheint in der Ortsübersicht erst, wenn die Tür in diesem Besuch gefunden wurde (nichts wird gespeichert; nach dem Neuladen ist er wieder weg).

- Tür, Beschläge, Lichtschein und Messingschild sind eine Zeichnung (SVG) genau über der echten Tür, `src/lib/rundgang-schatztuer.ts`.
  Die Lage steht dort in `TUER` und `FELD` (Blick senkrecht auf die Wand, yaw −90). Bei neuem Panorama von Station 8 nachmessen;
  das Türfoto dahinter ist `public/uploads/jubilaeum/schatzkammer/tuer.webp`.
- Klick auf Tür oder Schild: Kamera fährt heran, der Flügel öffnet sich nach innen, man fliegt langsam hinein (zusammen ca. 6,5 Sekunden).
  Zeiten: `HERAN`, `OEFFNEN`, `FLUG_AB`, `FLUG` in Millisekunden. Tippen, „Überspringen“ oder Esc kürzen ab; bei „weniger Bewegung“
  am Gerät und in den Ansichten „vitrinen“/„reihe“ entfällt der Flug.
- Rückweg zu den Direktknöpfen: `git show a40ccd8:src/components/Rundgang.astro` (Stellen `astro-rg-zur-schatzkammer`, `astro-rg-fuss-schatz`).

Die Adresse `/100-jahre/rundgang/#schatzkammer` öffnet die Schatzkammer ebenfalls sofort (z. B. für Links und QR-Codes).

**Drei Ansichten, umschaltbar (Werner, 23.12.2026):** Feld `ansicht` bei `galerien[0]` in `rundgang.json`.

- `"krypta"` (aktiv, Probe): bildfüllender dunkler Raum, `src/components/RundgangKrypta.astro`. Festtagsmonstranz in der
  Mitte, links das Reliquiar, rechts der Bonifatius-Kelch (`MITTE`, nach `id`), alle anderen auf `PLAETZE` ringsum (24 Plätze insgesamt; ab dem
  25. Stück dort einen Platz ergänzen). Klick zeigt das Stück groß mit ganzem Text; einziger Knopf ist „Zurück“ (auch Esc).
  Die Bilder sind **freigestellt** und liegen unter gleichem Namen in `schatzkammer/frei/`. Neues Foto:
  `swift scripts/freistellen.swift <zielordner> <foto>` (nur Mac, erster Start dauert gut eine Minute), dann als WebP mit
  Transparenz dort ablegen. Nachgearbeitet: Fuß von `ziborium-inri-1`, Wandreste im Strahlenkranz von `bonifatius-reliquiar-1`;
  alle Stücke sind lotrecht gedreht (nur in `frei/`, die Originalfotos sind unverändert).
  Der Raum ist eine Zeichnung (`.astro-kr-kulisse`) und soll später einem 360°-Bild der echten Krypta weichen.
- `"vitrinen"`: Beim Betreten hängen alle Stücke zugleich in gläsernen Vitrinen (Computer 8 × 3 ohne Rollen,
  Handy drei nebeneinander, rollbar). Antippen zeigt das Stück groß mit allen Fotos und dem **ganzen** Text (`text` und
  `mehr` ohne Aufklappen). „Alle Vitrinen“ oder Esc führt zurück, „Was heißt ‚Vasa sacra‘?“ öffnet die Einführung.
- `"reihe"`: **Franks Fassung vom 17.–21.12.2026** (Startseite „Vasa sacra“, ein Stück groß, Auswahlreihe unten). Ihr
  Code ist unverändert vorhanden. **Rückgängig machen:** dieses eine Wort auf `"reihe"` ändern.
- Nicht vom Schalter betroffen sind die Inhalte: Bonifatius-Kelch (`kelch-beuron-1935`, vorher „Messkelch“ ohne Text,
  zweiter Platz), Festtagsmonstranz (vorher Platz 23) und Bonifatius-Reliquiar (vorher Platz 24, ohne Text; Text jetzt
  vom Infopunkt I „Bonifatiusreliquie“) stehen seit 23.12.2026 am Anfang der Liste. Alter Stand komplett:
  `git show d6d92c7:src/data/rundgang.json`.

Beschreibung der Fassung `"reihe"`; Knopf, Türflügel und Übersicht gelten für beide:

An Station 8 „Vor dem Tabernakel“ sitzt beim Blick nach links ein goldener, leicht pulsierender Knopf
„Schatzkammer“ auf der Tür der **Südsakristei**. Antippen → zwei Türflügel schwingen auf, dahinter füllt die
Schatzkammer das ganze Panoramabild: dunkler Raum mit Spotlicht, immer ein Stück groß „in der Vitrine“, daneben
Name, Herkunft, Text und „Mehr erfahren“. Blättern mit den Pfeilen, per Wischen oder über die Fächer unten.
„Zurück in die Kirche“ (oder Esc) lässt die Flügel wieder zuschwingen. Unter dem Rundgang steht zusätzlich
„Schatzkammer im Überblick“; „In der Schatzkammer ansehen“ springt zu Station 8 und öffnet das Stück.

- Daten: `galerien[0]` in `src/data/rundgang.json` (`id: "schatzkammer"`). Knopfposition `yaw`/`pitch` (von Hand
  auf die Tür gesetzt), Kopfzeile `vorzeile` + `untertitel`.
- Ein Stück in `objekte`: `titel`, `art` (Herkunft/Jahr, goldene Zeile), `fotos` (Liste von Ansichten; ab zwei
  erscheinen unter dem Bild Punkte zum Wechseln, das erste Foto gilt für Fach und Übersicht; altes Einzelfeld `foto`
  geht weiter), `text`, optional `mehr` (Liste von Absätzen). Reihenfolge der Liste = Reihenfolge in der Vitrine.
- Fotos unter `public/uploads/jubilaeum/schatzkammer/` als WebP 880 × 1200, Name `<id>-<n>.webp`.
- **Stand 21.12.2026:** 24 Stücke nach dem **Inventarverzeichnis vasa sacra** (Stand 13.04.2018, liegt mit den
  Inventarfotos SVN_xxxx in `Inputs/Rundgang-Panoramen/Bilder Vasa sacra`). Bezeichnung = Eintrag der Liste, Zusätze
  der Liste (Goldschmied, Jahr, Primiz, Vorbesitzer) als `art`. Weggelassen: Leuchter, Tabernakel, Altarkreuz.
  Bewusst drin: das Bonifatius-Reliquiar (Frank) und Kelch + Hostienschale von Peter Deutsch (er ist
  einverstanden). Schreibweise (Werner, 23.12.2026): „Primizkelch von Pfr. <Name>“, nur bei Peter Deutsch ohne „Pfr.“ und
  nie „Eigentum von“. Franks eigene Fotos (DSC065xx) jeweils als erste Ansicht; das Ziborium mit Kreuz (DSC06517) steht
  nicht in der Liste, heißt schlicht „Ziborium“. Der Heinzmann-Kelch hat nur das Foto aus dem Inventar-PDF.
  Inventarfotos eng zugeschnitten (Vignette weg), leicht aufgehellt. Die Festtagsmonstranz ist die
  „Strahlen-Monstranz Karl Borromäus Berthold“ der Liste. **Grundregel (Frank 18.12.2026): nichts ankündigen** –
  keine Sätze wie „folgt“, „ergänzen wir“, und keine Angabe, ob die Sammlung vollständig ist.
- `einfuehrung` (`titel` + `text` als Absatzliste): allgemeine Info „Vasa sacra – die heiligen Gefäße“. Seit
  21.12.2026 (Frank) eine **eigene Startseite** beim Betreten der Schatzkammer (Strahlenkranz, Text, Knopf „Zu den
  Stücken“), als erstes Fach „Vasa sacra“ in der Reihe; Pfeile laufen im Kreis über Startseite und Stücke. Der Knopf
  „In der Schatzkammer ansehen“ in der Übersicht springt direkt zum Stück. Oben in der Übersicht steht der Text auch. Übersichtskarten
  zeigen die Fotos im Format 3 : 4. Die Fächerreihe ist seitlich wischbar und rollt das aktive Fach in die Mitte.
- Code: Markup und Logik in `src/components/Rundgang.astro` (Klassen `astro-rg-sk-…`, Funktionen
  `oeffneSchatzkammer` / `schliesseSchatzkammer`).

## Start vor der Kirche und Stationen an den Lebenslinien (24.11.2026)

Neu aufgenommen am 24.11.2026 (Franks Dateinamen in `Inputs/Rundgang-Panoramen/` beibehalten):

| Nr. | id | Datei | Lage |
|-----|----|-------|------|
| 0 | `vor-der-kirche` | Vor der Kirche.jpg | vor dem Hauptportal, bis 23.12.2026 Start des Rundgangs, jetzt Eingangsbild der Startseite |
| 15 | `galerie-nord` | Lebenslinien links von Engelbild.jpg | unten an der Chortreppe vor dem Engelbild Nord |
| 16 | `galerie-nord-nah` | Lebenslinien links nah.jpg | oben an der Treppe, ca. 2,1 m vor der linken Tafelwand |
| 17 | `galerie-sued` | Lebenslinien rechts vor Engelbild.jpg | unten an der Chortreppe vor dem Engelbild Süd |
| 18 | `galerie-sued-nah` | Lebenslinien rechts nah.jpg | oben an der Treppe, ca. 2,1 m vor der Marienfigur |

- **Vor der Kirche** hat `"ebene": "vor der Kirche"` (wie die Empore): keine Bodenlinien, Pfeile mit
  festem `yaw`/`pitch` („Hinein in die Kirche“ auf das Portal, am Taufstein „Hinaus vor die Kirche“
  auf die Tür bei 158°). Im Grundriss steht der Punkt mit `karte` am Rand des Ausschnitts; der
  Hinweis unter dem Grundriss („0 = vor der Kirche · 14 = Empore“) entsteht automatisch aus `ebene`.
- **Knöpfe auf dem Portal** (Frank 24.11.): `portalKnoepfe` bei „Vor der Kirche“ – links „Rundgang starten“ (rot),
  rechts „Direkt zur Bonifatianer Galerie“ (gold), je vor einem Flügel des Hauptportals (`yaw` ∓17, `pitch` −12;
  `kurz` = kürzere Beschriftung fürs Handy). Sie lösen dieselben Knöpfe aus wie über dem Bild (`aktion`:
  `fuehrung` bzw. `galerie`) und sind während der Führung ausgeblendet. Eingefärbte Türflächen wurden
  ausprobiert und wieder verworfen (Frank: „zu viel des Guten“).
- **`kamerahoehe` je Station** (neu): Das Stativ stand diesmal niedriger als im Oktober. Augenhöhe =
  `boden` + `kamerahoehe` (fehlt das Feld, gilt `kamerahoeheMeter` = 1,85). Nahe Stationen: Boden
  1,5 (Podest der Tafelwände) + 1,53 m; Stationen am Engelbild: Boden 0 + 1,95 m. Ohne das Feld
  säßen die Tafeln zu hoch oder zu tief.
- **Eingemessen** über die Tafelwände selbst (deshalb keine `korrektur` nötig): Kanten der glatten
  Wand (Übergang zu Rippe bzw. Chorbogen), bei den nahen Stationen zusätzlich die Wandunterkante
  (ergibt Abstand, Drehung und Kamerahöhe), bei den Engelbild-Stationen beide Wände und die
  Marienfigur (Abweichung unter 1°). Prüfweg: Wandumriss und Tafeln ins Original-Panorama
  zeichnen und vergleichen.
- **Knopf „Direkt zur Bonifatianer Galerie“** (oben und auf dem Portal) führt seit 24.11. zu Station 16
  (`gedenktafeln.direkt`).
- **Tafelspalten Nordwand enger** (24.11.): `entlang` 0,7 / 1,53 / 2,37 / 3,2 statt 0,7 / 1,65 / 2,6 / 3,55 – aus der
  Nähe (Station 16) sah man, dass die glatte Wand nach oben durch den Bogen der Rippe schmaler wird; die
  äußere Spalte ragte sonst in den Bogen.
- **Verdecker:** an 15 Osterkerze und Lesepult, an 18 die Marienfigur (steht vor Tafel 10).
- **Infopunkte:** Osterkerze, Engelbilder und Marienfigur an den neuen Stationen mit gemessener
  Lage (`ansichten`), weil die gespeicherten Positionen aus der Nähe nicht genau genug sind.
- **Laufweg** jetzt: 0 → 1 … 6 → 15 → 16 → 7 → 8 → 7 → 18 → 17 → 11 → 5 → 9 → 10 → 3 → 12 → 13 → 14.

## Lage der Stationen (Stand 30.10.2026)

Die Lage der Stationen im Grundriss ist entscheidend: Aus ihr werden Wegpunkte, Bodenlinien und
Infopunkte berechnet. Am 30.10.2026 präzisiert: Stationen 3, 4, 5 und der Altar nach Franks Plan
(Inputs/„Rundgang-Stationen-St-Bonifatius präzisiert.pdf“), Ambo, Station 7, 8, 11 und die Empore aus
den Panoramen nachgemessen. Die Kamera stand bei allen Aufnahmen etwa **1,85 m** über dem Boden
(`kamerahoeheMeter`), das ergab der Vergleich von Empore, Ambo und Treppe. Sitzt ein Wegpunkt
daneben, ist meist die Lage der Station ungenau. Dann lieber die Station korrigieren als den
Wegpunkt von Hand verschieben.

Am 04.11.2026 Station 10 (JONA-Nischen) neu eingemessen: Lage und Blickrichtung gemeinsam aus acht
Objekten (Taufstein, Mariengemälde, Madonna, Altar, Ambo, Engelbild Süd, JONA-Wohnzimmer, Fenster zum
Himmel) bestimmt, mittlere Abweichung 1,7° (vorher bis 20°). Neu: `position` (46.4, 27.6),
`blickrichtung` −87 (vorher 44.5/26.75 und −74).

## Wege und Bodenlinien

**Seit 15.12.2026 sind die Bänder ausgeschaltet** (`"bodenlinienZeigen": false` in `rundgang.json`): In
Testläufen haben sie eher verwirrt. Es bleiben nur die weißen Wegpunkte. Der Code ist noch da; mit `true` kommen
die Bänder zurück (dann auch die Mini-Anleitungsbilder neu aufnehmen).

**Empore (15.12.2026):** Der Aufnahmeort liegt auf der **Südseite** der Empore (`position`/`karte` y = 63; vorher
spiegelverkehrt auf der Nordseite eingezeichnet). Pfeile „Hinauf zur Empore“ gibt es jetzt nicht nur am Taufstein (dort
zur Treppe), sondern auch an den Stationen 3, 4, 5, 6, 9, 10, 11 und 12. Sie sitzen oben an der Brüstung: Liegt das Ziel
mehr als 3 m höher, rechnet `hotspots()` den Pfeil ca. 1 m über dem Emporenboden statt am Fußboden.

**Mehr Verbindungen (15.12.2026):** Ergänzt in beide Richtungen: Altar 4 ↔ Reliquie 9, Taufstein 1 ↔ Trauernische 12,
Jona-Nischen 10 ↔ Trauernische 12, Treppe 6 ↔ Lebenslinien ganz nah 16/18, Tabernakel 8 ↔ Lebenslinien ganz nah 16/18.
Geprüft und bewusst **weggelassen**, weil der Pfeil im Bild auf einem anderen Pfeil oder Infopunkt läge: Hochaltar 7 ↔
Lebenslinien unten 15/17, Reliquie 9 ↔ Krypta-Nischen 11, Taufstein 1 ↔ Jona-Nischen 10; ebenso alle Stationen, die genau
hintereinander im Mittelgang liegen (z. B. 3 ↔ 5). Regel für neue Verbindungen: Pfeil mind. ca. 20° neben jedem anderen
Pfeil, im Bild prüfen.

Jede Verbindung erscheint im Panorama als weißer Wegpunkt und (wenn eingeschaltet) als schmales Band auf dem Fußboden
(seit 30.10.2026). Die Bänder werden aus Grundriss, Kamerahöhe (`kamerahoeheMeter`) und Bodenhöhe
(`boden`) berechnet. Sie liegen immer obenauf, Möbel verdecken sie also nicht. Liegt ein Hindernis im
Weg (Altar, Taufstein), führt man das Band mit Zwischenpunkten herum:

```json
{ "ziel": "hinter-dem-altar", "ueber": [{ "x": 50.0, "y": 43.0 }], "wegpunkt": "umweg" }
```

- `ueber`: Zwischenpunkte in Grundriss-Prozent, **in Laufrichtung**. In der Gegenrichtung also umgekehrte Reihenfolge.
- `"wegpunkt": "umweg"`: Der Wegpunkt sitzt am letzten Zwischenpunkt statt am Ziel. Das ist nötig, wenn
  das Ziel verdeckt ist (hinter dem Altar) oder der Wegpunkt sonst auf einem Infopunkt läge (Ambo, Taufstein).
- Zur Empore gibt es keine Bänder, weil sie auf einer anderen Ebene liegt.

Farben im Bild: **Wege weiß, Infopunkte rot, Geschichten gold.**
Wegpunkte werden mit der Entfernung im Raum kleiner (bis ca. 6 m volle Größe, ab ca.
25 m die Mindestgröße); für Infopunkte gilt die eigene Regel aus `infopunktAnzeige` (siehe oben). Geschichten in der Galerie zeigen nur Bild bzw. Initialen. Der Titel erscheint beim Drüberfahren mit
der Maus, auf Handy und Tablet beim ersten Antippen. Erst der zweite Tipp öffnet die Geschichte.

## Testcheckliste

**Computer (Chrome, Safari, Firefox, Edge)**
- [ ] Seite lädt, Taufstein erscheint nach wenigen Sekunden scharf
- [ ] Ziehen mit der Maus dreht, Mausrad und +/− zoomen
- [ ] Wegpunkte führen zur richtigen Station, der Wechsel wirkt wie ein paar Schritte
- [ ] Bodenlinien liegen auf dem Boden und enden am Wegpunkt; beim Drüberfahren leuchtet die Linie auf
- [ ] „Vorherige / Nächste Station“ unten im Bild folgen dem Laufweg (1 Taufstein … 14, siehe Abschnitt Lebenslinien-Stationen), am Anfang „Vorherige“ ausgegraut, am Ende (Empore) wird „Nächste Station“ zu „Von vorne starten“ (zurück vor die Kirche, seit 17.12.2026); Führung beginnt vor der Kirche
- [ ] Bonifatianer Galerie: Tafeln sitzen von allen Stationen auf den glatten Chorwänden, Pult/Kerze/Vorhang stehen davor, Antippen öffnet die Geschichte; „Direkt zur Bonifatianer Galerie“ springt zu Station 6
- [ ] Hinweis „ins Bild tippen und ziehen“ erscheint beim Öffnen und verschwindet beim ersten Ziehen
- [ ] Die Leiste am unteren Rand wechselt mit jeder Station; „Mehr lesen“ klappt den ganzen Text auf
- [ ] Empore: Infopunkte sitzen an ihren Objekten und öffnen sich
- [ ] Grundriss steht unten links (Handy: öffnet sich per Knopf), Klick auf eine Station springt dorthin, Blickkegel dreht mit
- [ ] Tafeln: beim Drüberfahren erscheint der Titel, Tab springt von Tafel zu Tafel und dreht den Blick dorthin
- [ ] „Rundgang starten“: Weiter/Zurück, von „Vor der Kirche“ bis Station 14, „Rundgang beenden“
- [ ] Infopunkt und Geschichte öffnen und mit × oder Esc schließen
- [ ] Drei Ansichten: Start passt auf einen Bildschirm, Kirche füllt den Platz unter dem Menü, Überblick springt zur Station; Beenden und Browser-Zurück
- [ ] Schatzkammer, Krypta: 24 Vitrinen mit Bild, Antippen zeigt Stück und Text, Schild „Vasa sacra“, Zurück/Esc in zwei Schritten; auch am Handy
- [ ] Schatzkammer, Vitrinenwand: alle Stücke sichtbar, Antippen zeigt Fotos und ganzen Text, „Alle Vitrinen“/Esc zurück
- [ ] Schatzkammer: Tür an Station 8 (Blick nach links) antippen, Flug hinein, „Überspringen“, Esc, „Zurück“ und Browser-Zurück; Überblick zeigt die Schätze erst danach
- [ ] Schatzkammer, Ansichten „vitrinen“/„reihe“: Türflügel öffnen sich, Blättern mit Pfeilen/Fächern/Wischen, „Zurück in die Kirche“ und Esc schließen die Flügel wieder; „In der Schatzkammer ansehen“ aus der Übersicht springt hin
- [ ] Geschichte: erst Vorschaubild mit „Video abspielen“, nach Klick spielt das YouTube-Video; Schließen stoppt es; „Zum Nachlesen“ klappt auf
- [ ] Vorrats-Plätze ohne Geschichte sind unsichtbar (nur lokal mit `?plaetze` zu sehen)
- [ ] Nur Tastatur: Tab erreicht Wegpunkte und Punkte, Enter öffnet, Pfeiltasten drehen
- [ ] Liste „Alle Orte im Überblick“: „Hier umschauen“ springt zur Station

**Handy (iPhone und Android, hoch und quer)**
- [ ] Wischen dreht, zwei Finger zoomen, die Seite selbst verrutscht nicht seitlich
- [ ] Wegpunkte, Punkte und Knöpfe lassen sich gut antippen
- [ ] Bewegungssteuerung (Symbol im Viewer, erst auf der echten Website mit https sichtbar):
      iPhone fragt einmal um Erlaubnis, danach folgt das Bild dem Handy
- [ ] Geführter Rundgang: Begleittext und Weiter-Knopf gut erreichbar
- [ ] Ladezeit im Mobilfunknetz akzeptabel (erste Station unter ca. 5 Sekunden)

**Tablet**
- [ ] Wie Handy, zusätzlich Grundriss gut lesbar

## Kacheln: heutige Lösung und spätere Umstellung

Seit 28.10.2026 liegen die Kacheln in **halber Auflösung** direkt im Website-Projekt
(`public/rundgang/kacheln/`), damit der Rundgang ohne eigenen Speicher online gehen kann.
Scharfes Zoomen etwa bis zur doppelten Vergrößerung.

Sobald es ein eigenes Netlify-Projekt für die Kacheln gibt (anlegen kann das nur, wer Zugang zum
Netlify-Konto hat):
1. Kacheln mit `--voll` erzeugen und dort hochladen; das Projekt muss den Header
   `Access-Control-Allow-Origin: *` für die Bilder senden (sonst zeigt der Viewer nichts).
2. In `rundgang.json` `kachelBasis` auf die neue Adresse setzen (z. B. `https://rundgang-medien….netlify.app`).
3. Ordner `public/rundgang/kacheln/` aus dem Website-Projekt entfernen.

## Noch offen

- Detailfotos und Texte für D Trauernische, E JONA-Wohnzimmer, F Fenster zum Himmel, H Ambo
  (A–C, G, I–M seit 04.11.2026 aus dem Kirchenführer übernommen und gekürzt); Begleittexte gegenlesen.
- Lebenslinien (Stand 15.12.2026): Nordwand 7 von 8 Tafeln belegt (Videos Barbara, Martina, Olaf, Christine;
  Hannelore mit Ton, Marianne mit Foto, Familie Lehrnbecher-Lanzeni), Südwand = Sammeltafel mit Christiane und
  Daniel. Offen: Abschrift und Titel für Hannelores Tonaufnahme; Titel und Zitate von Frank abnehmen lassen.
- Entscheidung, ob die alte Zylinder-Galerie (`heiligengalerie`, Code in `Rundgang.astro`) ganz entfernt wird.
- Rechte: Kunstwerke (Künstler/Bistum).

**Lebenslinien-Tafeln erst ab Station 5 auswählbar (15.12.2026, Frank):** Sichtbar sind die Tafeln von überall, anklicken
(und Namensfeld beim Drüberfahren) aber nur von Stationen, die im Grundriss mindestens auf der Höhe von „Hinter dem
Altar“ liegen (x ≥ dessen x − 0,5): Hinter dem Altar, Vor der Treppe, Hochaltar, Tabernakel, die vier
Lebenslinien-Plätze; nicht von der Empore. Steuerung in `Rundgang.astro` über `tafelWaehlbar()`. Das Namensfeld
(`.astro-rg-tafel-label`) hängt seitdem direkt im Viewer über den Infopunkten statt in der Tafel-Ebene.

**Infopunkt N „Orgel“ (15.12.2026):** Text nach dem Kirchenführer (`src/data/kirche.js`, Karte „Orgel“), in Rundgang-Ton
umgeschrieben; Foto `/uploads/2020/05/orgel-1-1-1024x683.jpg`. Lage per Peilung von Station 3 und JONA-Nischen:
x 29,7 / y 48,87, Höhe 10 m (Mitte des Pfeifenprospekts). Neues Feld `verdecktVon`: dort wird der Punkt gar nicht
gezeigt – bei der Orgel Taufstein und Mittelgang vor der Empore (direkt darunter) sowie die beiden Seitennischen
unter der Empore. Auf der Empore selbst mit fester `ansicht`.
