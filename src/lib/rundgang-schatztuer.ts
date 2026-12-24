// Geheimnisvolle Tür zur Schatzkammer (Werner 24.12.2026), Station 8 „Vor dem Tabernakel“, Blick nach links.
// Über der echten Tür im Panorama liegen Beschläge, Lichtritzen und das Messingschild (als Zeichnung, perspektivisch in der
// Wandebene). Antippen: Kamera fährt heran, der Flügel öffnet sich nach innen, dahinter liegt schon die Krypta, man fliegt langsam hinein.
// Lage: Blick genau senkrecht auf die Wand (yaw WAND), Angaben in Tangens-Einheiten, y nach unten. Bei neuem Panorama nachmessen!
type Punkt = [number, number];
const WAND = -90;
const TUER = { l: -0.1392, r: 0.0816, o: 0, u: 0.408 };
const FELD = { l: -0.18, r: 0.12, o: -0.15, u: 0.46 };   // Tür samt Schild und Lichtschein
export const FELD_B = 900, FELD_H = 1830, TUER_B = 540, TUER_H = 1000;
const winkel = (x: number, y: number): Punkt => {
  const a = Math.atan(x);
  return [WAND + (a * 180) / Math.PI, (-Math.atan(y * Math.cos(a)) * 180) / Math.PI];
};
const ecken = (f: typeof TUER): Punkt[] => [winkel(f.l, f.o), winkel(f.r, f.o), winkel(f.r, f.u), winkel(f.l, f.u)];
export const TUER_ECKEN = ecken(TUER), FELD_ECKEN = ecken(FELD);
export const TUER_MITTE = winkel((TUER.l + TUER.r) / 2, (TUER.o + TUER.u) / 2);

// ---------- Zeichnungen ----------
const nieten = (n: number, f: (i: number) => Punkt, r = 6) =>
  Array.from({ length: n }, (_, i) => f(i)).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#skt-niete)"/>`).join('');
const band = (y: number) => `<g filter="url(#skt-schatten)"><path d="M540 ${y - 25}H250c-34 0-44-32-76-32 16 14 14 26 0 32-26 2-42 10-64 25 22 15 38 23 64 25 14 6 16 18 0 32 32 0 42-32 76-32H540Z" fill="url(#skt-bronze)" stroke="#1c1006" stroke-width="3"/>${nieten(5, (i) => [270 + i * 56, y], 8)}</g>`;
const strahlen = Array.from({ length: 32 }, (_, i) => {
  const a = (i * Math.PI) / 16, r = i % 2 ? 104 : 132, w = 0.05;
  return `M${270 + 62 * Math.cos(a - w)} ${500 + 62 * Math.sin(a - w)}L${270 + r * Math.cos(a)} ${500 + r * Math.sin(a)}L${270 + 62 * Math.cos(a + w)} ${500 + 62 * Math.sin(a + w)}Z`;
}).join('');
const farben = `
  <linearGradient id="skt-bronze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79a4e"/><stop offset=".45" stop-color="#7a5423"/><stop offset="1" stop-color="#3b2410"/></linearGradient>
  <linearGradient id="skt-messing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8d6527"/><stop offset=".28" stop-color="#e3c077"/><stop offset=".5" stop-color="#f7e3a8"/><stop offset=".72" stop-color="#c0954a"/><stop offset="1" stop-color="#74501d"/></linearGradient>
  <radialGradient id="skt-niete" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f0d08a"/><stop offset=".5" stop-color="#82592a"/><stop offset="1" stop-color="#20120a"/></radialGradient>
  <radialGradient id="skt-licht"><stop offset="0" stop-color="#ffe9ad"/><stop offset=".3" stop-color="#ffb84e" stop-opacity=".7"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient>
  <filter id="skt-schatten" x="-20%" y="-40%" width="140%" height="200%"><feDropShadow dx="0" dy="7" stdDeviation="6" flood-color="#000" flood-opacity=".75"/></filter>`;

const FLUEGEL = `<svg viewBox="0 0 540 1000" aria-hidden="true"><defs>${farben}
  <radialGradient id="skt-dunkel" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#1b0d07" stop-opacity=".1"/><stop offset="1" stop-color="#050201" stop-opacity=".82"/></radialGradient></defs>
  <image href="/uploads/jubilaeum/schatzkammer/tuer.webp" width="540" height="1000" preserveAspectRatio="none"/>
  <rect width="540" height="1000" fill="url(#skt-dunkel)"/>
  <path d="M46 960V520C66 240 160 78 270 42C380 78 474 240 494 520V960Z" fill="#0b0503" fill-opacity=".45" stroke="url(#skt-bronze)" stroke-width="12"/>
  <path d="M68 938V520C90 262 172 104 270 70C368 104 450 262 472 520V938Z" fill="none" stroke="#b98a42" stroke-opacity=".6" stroke-width="3"/>
  <g filter="url(#skt-schatten)" fill="none" stroke="url(#skt-messing)" stroke-width="11" stroke-linecap="round"><path d="M270.1 262V132M222 172L318 246M318 172L222 246"/><path d="M270 137c46-10 46 52 0 46"/></g>
  ${band(325)}${band(710)}
  <circle class="astro-rg-skt-glut" cx="270" cy="500" r="205" fill="url(#skt-licht)" opacity=".55"/>
  <g filter="url(#skt-schatten)"><path d="${strahlen}" fill="url(#skt-messing)"/><circle cx="270" cy="500" r="66" fill="url(#skt-messing)" stroke="#2a1809" stroke-width="4"/><circle cx="270" cy="500" r="50" fill="#1c0f07" stroke="#8d6527" stroke-width="3"/></g>
  <g class="astro-rg-skt-glut"><circle cx="270" cy="500" r="48" fill="url(#skt-licht)" opacity=".8"/><path d="M270 468a17 17 0 0 0-9 31l-9 36h36l-9-36a17 17 0 0 0-9-31Z" fill="#fff0bd"/></g>
  ${nieten(9, (i) => [22, 60 + i * 110])}${nieten(9, (i) => [518, 60 + i * 110])}
  <image href="/uploads/jubilaeum/schatzkammer/tuer.webp" width="540" height="1000" preserveAspectRatio="none" style="clip-path:inset(506px 438px 412px 10px round 26px);filter:brightness(1.35)"/>
</svg>`;

const SCHILD = `<svg viewBox="0 0 ${FELD_B} ${FELD_H}" aria-hidden="true"><defs>
  <radialGradient id="skt-wand" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".85"/><stop offset=".5" stop-color="#ffb653" stop-opacity=".28"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient>
  <filter id="skt-weich" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter></defs>
  <g class="astro-rg-skt-glut"><ellipse cx="453" cy="1700" rx="400" ry="70" fill="#ffa83e" opacity=".55" filter="url(#skt-weich)"/>
    <rect x="122" y="450" width="663" height="1224" fill="none" stroke="#ffb95a" stroke-width="26" filter="url(#skt-weich)"/></g>
  <path d="M116 1680V444H791V1680" fill="none" stroke="#1a0d06" stroke-width="16"/><path d="M106 1680V434H801V1680" fill="none" stroke="url(#skt-bronze)" stroke-width="9"/>
  <path d="M90 190H817L860 440H47Z" fill="url(#skt-wand)" filter="url(#skt-weich)"/>
  <g filter="url(#skt-schatten)"><path d="M441 130h25v42h-25z" fill="#6b4a1e"/><rect x="250" y="160" width="407" height="26" rx="13" fill="url(#skt-messing)"/></g>
  <g filter="url(#skt-schatten)"><path d="M112 238H795a24 24 0 0 0 24 24V368a24 24 0 0 0-24 24H112a24 24 0 0 0-24-24V262a24 24 0 0 0 24-24Z" fill="url(#skt-messing)" stroke="#4a3010" stroke-width="5"/></g>
  <path d="M126 254H781a24 24 0 0 0 22 22V354a24 24 0 0 0-22 22H126a24 24 0 0 0-22-22V276a24 24 0 0 0 22-22Z" fill="none" stroke="#5d3f14" stroke-width="3"/>
  ${nieten(2, (i) => [130 + i * 647, 315], 11)}
  <text class="astro-rg-skt-name" x="453" y="341" text-anchor="middle" textLength="570">SCHATZKAMMER</text>
</svg>`;

export function baueTuer(klick: () => void, fokus: () => void) {
  const ebene = document.createElement('div');
  ebene.className = 'astro-rg-skt';
  const knopf = document.createElement('button');
  knopf.type = 'button';
  knopf.className = 'astro-rg-skt-knopf';
  knopf.setAttribute('aria-label', 'Geheimnisvolle Tür: Schatzkammer öffnen');
  knopf.innerHTML = SCHILD;
  const fluegel = document.createElement('div');
  fluegel.className = 'astro-rg-skt-fluegel';
  fluegel.innerHTML = FLUEGEL;
  knopf.addEventListener('click', klick);
  knopf.addEventListener('focus', () => { if (knopf.matches(':focus-visible')) fokus(); });
  ebene.append(knopf, fluegel);
  return { ebene, knopf, fluegel };
}

// ---------- Flug durch die Tür ----------
const HERAN = 1700, OEFFNEN = 2300, FLUG_AB = 1300, FLUG = 3400;   // Millisekunden
const sanft = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const anteil = (t: number, ab: number, dauer: number) => Math.min(1, Math.max(0, (t - ab) / dauer));

export async function schatzFlug(o: {
  viewer: any;
  bild: HTMLElement;               // Panorama
  kirche: HTMLElement;             // Ansicht mit dem Panorama
  krypta: HTMLDialogElement;
  ecken: () => Punkt[] | null;     // Türecken im Panorama-Bild (Pixel)
  matrix: (q: Punkt[], b: number, h: number) => string | null;
  oeffnen: () => void;             // Krypta zeigen
}) {
  const { viewer, bild, krypta } = o;
  const decke = document.createElement('div');
  decke.className = 'astro-rg-skt-decke';
  decke.innerHTML = `<div class="astro-rg-skt-oeffnung" hidden><div class="astro-rg-skt-blatt">${FLUEGEL}</div></div><button type="button" class="astro-rg-einzug-weiter">Überspringen</button>`;
  const oeffnung = decke.firstElementChild as HTMLElement, blatt = oeffnung.firstElementChild as HTMLElement;
  let ende = false, zurueck = false;
  let abbrechen!: () => void;
  const abbruch = new Promise<void>((r) => (abbrechen = r));
  const taste = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); abbrechen(); } };
  const verlaufZurueck = () => { zurueck = true; abbrechen(); };
  decke.addEventListener('click', abbrechen);
  window.addEventListener('keydown', taste, true);
  window.addEventListener('popstate', verlaufZurueck);
  window.addEventListener('resize', abbrechen);
  document.body.append(decke);
  o.kirche.classList.add('astro-rg-einzug-laeuft');

  const innen = [...krypta.querySelectorAll<HTMLElement>('.astro-kr-kulisse, .astro-kr-raum')];
  const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
  let offen = false;
  const zeigen = () => { offen = true; krypta.classList.add('astro-kr-flug'); o.oeffnen(); };

  const film = async () => {
    // 1. Heranfahren: Tür füllt etwa zwei Drittel der Höhe
    const b = bild.clientWidth, h = bild.clientHeight;
    const jeEinheit = Math.min((h * 0.64) / (TUER.u - TUER.o), (b * 0.62) / (TUER.r - TUER.l));
    const weite = Math.max(30, (2 * Math.atan(b / 2 / jeEinheit) * 180) / Math.PI);
    viewer.lookAt(TUER_MITTE[1], TUER_MITTE[0], weite, HERAN);
    await warte(HERAN + 150);
    const q0 = o.ecken();
    if (ende || !q0) return;
    // 2. Flügel nach innen, dahinter die Krypta; 3. hinein. Alles aus einer Uhr, damit Wand, Flügel und Krypta zusammenbleiben
    const p = bild.getBoundingClientRect();
    const q = q0.map(([x, y]) => [x + p.left, y + p.top] as Punkt);
    const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
    zeigen();
    const k = krypta.getBoundingClientRect(), zx = k.left + k.width / 2, zy = k.top + k.height / 2;
    const breite = Math.min(q[1][0] - q[0][0], q[2][0] - q[3][0]), hoehe = Math.min(q[3][1] - q[0][1], q[2][1] - q[1][1]);
    const gross = Math.max(k.width / breite, k.height / hoehe) * 1.2;
    oeffnung.hidden = false;
    bild.style.transformOrigin = `${cx - p.left}px ${cy - p.top}px`;
    const start = performance.now();
    await new Promise<void>((fertig) => {
      const schritt = (jetzt: number) => {
        if (ende) return fertig();
        const t = jetzt - start;
        const auf = sanft(anteil(t, 0, OEFFNEN)), f = anteil(t, FLUG_AB, FLUG), g = f * f * (3 - 2 * f);
        const s = Math.exp(Math.log(gross) * g), mx = cx + (zx - cx) * g, my = cy + (zy - cy) * g;
        const e = q.map(([x, y]) => [mx + (x - cx) * s, my + (y - cy) * s] as Punkt);
        bild.style.transform = `translate(${mx - cx}px, ${my - cy}px) scale(${s})`;
        krypta.style.clipPath = `polygon(${e.map(([x, y]) => `${x - k.left}px ${y - k.top}px`).join(',')})`;
        const ks = 0.62 + 0.38 * g;
        innen.forEach((x) => (x.style.transform = `translate(${mx - zx}px, ${my - zy}px) scale(${ks})`));
        oeffnung.style.transform = o.matrix(e, TUER_B, TUER_H) || '';
        oeffnung.style.setProperty('--tiefe', String(1 - g));
        blatt.style.transform = `rotateY(${-88 * auf}deg)`;
        blatt.style.filter = `brightness(${1 - 0.5 * auf})`;
        if (f >= 1) return fertig();
        requestAnimationFrame(schritt);
      };
      schritt(start);
    });
  };
  await Promise.race([film(), abbruch]);
  ende = true;
  window.removeEventListener('keydown', taste, true);
  window.removeEventListener('popstate', verlaufZurueck);
  window.removeEventListener('resize', abbrechen);
  if (!offen && !zurueck) zeigen();
  innen.forEach((x) => (x.style.transform = ''));
  krypta.style.clipPath = '';
  krypta.classList.add('astro-kr-flug-ende');
  bild.style.transform = bild.style.transformOrigin = '';
  decke.remove();
  o.kirche.classList.remove('astro-rg-einzug-laeuft');
  // beim Zurückkommen steht man wieder mit etwas Abstand vor der Tür
  viewer.lookAt(TUER_MITTE[1] + 6, TUER_MITTE[0], 85, false);
}
