// Kurzlinks für QR-Codes: sanktbonifatius.de/go/<name> (Handbuch 1h).
// Diese Liste hier ist die einzige Quelle (die frühere Excel-Tabelle wird seit 2026-12-13 nicht
// mehr verwendet).
//
// Felder je Eintrag (Schlüssel = Kurzlink-Name):
//   ziel     Astro-Pfad, z. B. '/termine/<slug>/', oder externe https-Adresse, z. B.
//            WhatsApp-Kanal — dann ohne UTM
//   quelle   utm_source, inkl. Ort, z. B. 'schaukasten-kirche'
//   medium   utm_medium, optional, Standard 'qr'
//   kampagne utm_campaign
//   titel    nur für die Statistikseite
//   aktiv    true = Code ist wirklich gedruckt/im Umlauf; nur diese stehen oben in der Statistik,
//            alle anderen unter „Mögliche weitere QR-Scans"
//
// Gedruckte Codes lassen sich nicht mehr ändern → Einträge NIE löschen oder umbenennen, nur
// `ziel` anpassen, wenn sich die Zielseite ändert. Unbekannte Namen landen auf der Startseite.
export const QR_LINKS = {
  'boni-weintasting-pfarrbrief-2026': {
    titel: 'Boni Weintasting',
    ziel: '/terminkalender/', // TODO: auf /termine/<slug>/ umstellen, sobald der Termin in WP steht
    quelle: 'pfarrbrief',
    kampagne: 'boni-weintasting-2026-09',
  },
  'boni-weintasting-schaukasten-kirche-2026': {
    titel: 'Boni Weintasting',
    ziel: '/terminkalender/', // TODO: s. o.
    quelle: 'schaukasten-kirche',
    kampagne: 'boni-weintasting-2026-09',
  },
  'boni-wein-weinflasche-2026': {
    titel: 'Boni Wein',
    ziel: '/',
    quelle: 'weinflasche',
    kampagne: 'boni-wein-2026-10',
  },
  // Weinflaschen-Etikett, nächste Druckauflage (Auftrag Werner, 2026-10-01): direkt zum
  // WhatsApp-Kanal der Pfarrei (wie /kontakt/whatsapp-kanal/). Externes Ziel → keine UTM-Etiketten,
  // GA4 sieht diese Scans nicht; maßgeblich ist allein der eigene Zähler.
  'boniwein-whatsapp': {
    titel: 'Boni Wein – WhatsApp-Kanal',
    aktiv: true, // Werner, 2026-10-01: einziger bereits eingeführter QR-Code
    ziel: 'https://whatsapp.com/channel/0029VbB7E1CLikgAZ8cyHk1a',
    quelle: 'weinflasche',
    kampagne: 'boni-wein-2026-10',
  },
  // Brief mit QR-Code zum Flyer „Herzlich willkommen in Sankt Bonifatius" für Neuzugezogene
  // (Auftrag Werner, 2026-10-01). Ziel ist die versteckte Landingpage (Handbuch 18). Bewusst kurzer
  // Name, weil die Adresse auch abgetippt wird.
  'willkommen': {
    titel: 'Willkommensbrief Neuzugezogene',
    aktiv: true, // Werner, 2026-10-05: Brief ist im Umlauf bzw. wird gedruckt
    ziel: '/willkommen/',
    quelle: 'brief-willkommensflyer',
    kampagne: 'willkommen-neuzugezogene-2026',
  },
  // Brief mit QR-Code zum Gutscheinheft für Eltern nach der Geburt (Auftrag Werner, 2026-10-05).
  // Ziel ist die versteckte Landingpage /baby/ (Handbuch 19). Kurzer Name, weil die Adresse auch
  // abgetippt wird.
  'baby': {
    titel: 'Brief zum Gutscheinheft (Eltern nach der Geburt)',
    aktiv: true, // Werner, 2026-10-05
    ziel: '/baby/',
    quelle: 'brief-gutscheinheft',
    kampagne: 'baby-eltern-2026',
  },
  // „Großes Weihnachtssingen am NOX" (Auftrag Werner, 2026-12-11), Ziel ist die
  // Veranstaltungsseite /weihnachtssingen/. Ursprünglich fürs Plakat angelegt; seit 2026-12-12
  // wird dieser Code über die Social-Media-Kanäle beworben (Werner) — das Plakat bekommt den
  // eigenen Code 'weihnachtssingen-plakat' (unten), damit sich beide Wege getrennt zählen lassen.
  // Druckvorlage: public/uploads/2026/12/qr-weihnachtssingen.svg/.png.
  'weihnachtssingen': {
    titel: 'Social Media Großes Weihnachtssingen am NOX',
    aktiv: true, // Werner, 2026-12-12: läuft über Social Media
    ziel: '/weihnachtssingen/',
    quelle: 'social-media',
    kampagne: 'weihnachtssingen-nox-2026',
  },
  // Eigener Code nur fürs Plakat (Auftrag Werner, 2026-12-12). Druckvorlage:
  // public/uploads/2026/12/qr-weihnachtssingen-plakat.svg/.png.
  'weihnachtssingen-plakat': {
    titel: 'Plakat Großes Weihnachtssingen am NOX',
    aktiv: true, // Werner, 2026-12-12: Code kommt aufs Plakat
    ziel: '/weihnachtssingen/',
    quelle: 'plakat',
    kampagne: 'weihnachtssingen-nox-2026',
  },
  // Liedheft zur Christmette 2026 (Auftrag Werner, 2026-12-19): QR-Code direkt zum
  // WhatsApp-Kanal der Pfarrei (wie 'boniwein-whatsapp'). Externes Ziel → keine UTM-Etiketten,
  // gezählt wird nur über den eigenen Zähler. Druckvorlage:
  // public/uploads/2026/12/qr-christmette-whatsapp.svg/.png.
  'christmette-whatsapp': {
    titel: 'Liedheft Christmette – WhatsApp-Kanal',
    aktiv: true, // Werner, 2026-12-19: Code kommt ins Liedheft
    ziel: 'https://whatsapp.com/channel/0029VbB7E1CLikgAZ8cyHk1a',
    quelle: 'liedheft',
    kampagne: 'christmette-2026',
  },
  // Flyer zum Jubiläum „100 Jahre Pfarrkirche" (Auftrag Werner, 2026-12-19): QR-Code führt auf die
  // Jubiläumsseite /100-jahre/. Zählung auf /statistik; die Aufrufe der Seite selbst zählt der
  // Seitenzähler (seiten-counter.js). Druckvorlage: public/uploads/2027/jubilaeum/qr-flyer-100-jahre.svg/.png.
  '100-jahre-flyer': {
    titel: 'Flyer 100 Jahre Pfarrkirche',
    aktiv: true, // Werner, 2026-12-19: Code kommt auf den Flyer zum Jubiläum
    ziel: '/100-jahre/',
    quelle: 'flyer',
    kampagne: '100-jahre-jubilaeum-2027',
  },
};

// Vollständige Weiterleitungs-Adresse (relativ) inkl. UTM-Etiketten für GA4.
// Externe Ziele (WhatsApp o. Ä.) bleiben unverändert — UTM-Etiketten nützen dort nichts.
export function qrZiel(eintrag) {
  if (/^https?:\/\//i.test(eintrag.ziel)) return eintrag.ziel;
  const [pfad, vorhandeneParameter = ''] = eintrag.ziel.split('?');
  const params = new URLSearchParams(vorhandeneParameter);
  params.set('utm_source', eintrag.quelle);
  params.set('utm_medium', eintrag.medium || 'qr');
  params.set('utm_campaign', eintrag.kampagne);
  return `${pfad}?${params}`;
}
