// Orgel St. Aposteln — Disposition für die Seite „Orgelpatenschaft"
// (/kirchorte/st-aposteln/orgelpatenschaft/). Quelle: Excel „Orgel St. Aposteln.xlsx"
// (Registerübersicht, Dez. 2026). Koppeln und Tremulant haben keine Pfeifen und fehlen hier.
//
// ⚠️ ENTWURF: Folgende Werte sind ANNAHMEN bzw. PLATZHALTER und müssen geklärt werden:
//   - Tonumfang Pedal (angenommen C–f', 30 Töne; Excel nennt nur den Manualumfang C–g''')
//   - Chorzahl der Mixturen (Mixtur 4-5f. hier vereinfacht mit 4 Chören)
//   - Fußtonlage der Mixturchöre (nur grobe Schätzung für die Größenstufe)
//   - Preisstufen/Richtwerte (PREISSTUFEN) und Spendenziel (SPENDENZIEL)

export const TOENE = [
  'C', 'Cis', 'D', 'Dis', 'E', 'F', 'Fis', 'G', 'Gis', 'A', 'B', 'H',
  'c', 'cis', 'd', 'dis', 'e', 'f', 'fis', 'g', 'gis', 'a', 'b', 'h',
  "c'", "cis'", "d'", "dis'", "e'", "f'", "fis'", "g'", "gis'", "a'", "b'", "h'",
  "c''", "cis''", "d''", "dis''", "e''", "f''", "fis''", "g''", "gis''", "a''", "b''", "h''",
  "c'''", "cis'''", "d'''", "dis'''", "e'''", "f'''", "fis'''", "g'''",
];

// fuss = Fußtonlage als Zahl (16, 8, 4, 2 2/3 = 2.667 …); choere = Pfeifen je Ton
export const TEILWERKE = [
  {
    id: 'HW', name: 'Hauptwerk', zusatz: '1. Manual', toene: 56,
    text: 'Das Hauptwerk ist die kräftige, festliche Stimme der Orgel.',
    register: [
      { name: "Pommer 16'", fuss: 16 },
      { name: "Principal 8'", fuss: 8 },
      { name: "Rohrflöte 8'", fuss: 8 },
      { name: "Octave 4'", fuss: 4 },
      { name: "Gedackt 4'", fuss: 4 },
      { name: "Waldflöte 2'", fuss: 2 },
      { name: "Quinte 1 1/3'", fuss: 1.333 },
      { name: 'Mixtur 4–5fach', fuss: 2, choere: 4 },
      { name: "Trompete 8'", fuss: 8 },
    ],
  },
  {
    id: 'SW', name: 'Schwellwerk', zusatz: '2. Manual', toene: 56,
    text: 'Das Schwellwerk steht in einem Kasten und kann leise und laut werden.',
    register: [
      { name: "Holzgedackt 8'", fuss: 8 },
      { name: "Principal 4'", fuss: 4 },
      { name: "Gemshorn 4'", fuss: 4 },
      { name: "Nasard 2 2/3'", fuss: 2.667 },
      { name: "Principal 2'", fuss: 2 },
      { name: "Terz 1 3/5'", fuss: 1.6 },
      { name: 'Cymbel 4fach', fuss: 1, choere: 4 },
      { name: "Schalmey 8'", fuss: 8 },
    ],
  },
  {
    id: 'P', name: 'Pedal', zusatz: 'mit den Füßen gespielt', toene: 30,
    text: 'Im Pedal stehen die tiefsten und größten Pfeifen der Orgel.',
    register: [
      { name: "Subbass 16'", fuss: 16 },
      { name: "Octave 8'", fuss: 8 },
      { name: "Pommer 8'", fuss: 8 },
      { name: "Nachthorn 4'", fuss: 4 },
      { name: 'Mixtur 5fach', fuss: 2.667, choere: 5 },
      { name: "Posaune 16'", fuss: 16 },
      { name: "Kopftrompete 4'", fuss: 4 },
    ],
  },
];

// PLATZHALTER — Richtwerte je Pfeifengröße (Länge in Fuß, ~30 cm). Spender:innen können
// den Betrag frei wählen; der Richtwert ist nur ein Vorschlag.
export const PREISSTUFEN = [
  { id: 'xl', name: 'Riesenpfeife', abFuss: 10, betrag: 500, info: 'über 3 Meter' },
  { id: 'l', name: 'Große Pfeife', abFuss: 5, betrag: 250, info: '1,5 bis 3 Meter' },
  { id: 'm', name: 'Mittlere Pfeife', abFuss: 1.5, betrag: 100, info: '45 cm bis 1,5 Meter' },
  { id: 's', name: 'Kleine Pfeife', abFuss: 0.4, betrag: 50, info: '12 bis 45 cm' },
  { id: 'xs', name: 'Winzige Pfeife', abFuss: 0, betrag: 25, info: 'kleiner als 12 cm' },
];

export const SPENDENZIEL = 120000; // PLATZHALTER
export const MINDESTBETRAG = 10; // PLATZHALTER
export const RESERVIERUNG_TAGE = 14; // PLATZHALTER
export const CHURCHDESK_ORGEL = 'https://donate.churchdesk.com/de/1/h_P0X6elQW';
