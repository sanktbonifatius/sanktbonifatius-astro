// Einzug in die Kirche (Werner 24.12.2026): „Rundgang starten“ fährt auf die Bronzetüren zu, die Flügel öffnen sich nach
// innen, dahinter liegt schon das echte Panorama, und man geht durch die rechte Tür hinein.
// Türkanten in Pixeln der Bilddateien – nach neuem `node scripts/rundgang-pforte.mjs` hier nachmessen!
type Tuer = { links: number; mitte: number; rechts: number };
type Bild = { url: string; b: number; h: number; oben: number; unten: number; tueren: [Tuer, Tuer] };
const GROSS: Bild = {
  url: '/uploads/2027/jubilaeum/rundgang-pforte.webp', b: 2000, h: 1516, oben: 395, unten: 869,
  tueren: [{ links: 668, mitte: 819, rechts: 971 }, { links: 1056, mitte: 1202, rechts: 1352 }],
};
const HANDY: Bild = {
  url: '/uploads/2027/jubilaeum/rundgang-pforte-handy.webp', b: 900, h: 1858, oben: 322, unten: 704,
  tueren: [{ links: 178, mitte: 305, rechts: 425 }, { links: 496, mitte: 614, rechts: 737 }],
};
const FERN = 0.88;         // Kirchenraum hinter den Türen anfangs etwas kleiner, kommt beim Hineingehen näher
const HOEHE_ANTEIL = 0.66; // wie background-position der Startansicht (50% 66%)

const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function tuerEinzug(o: {
  seite: HTMLElement;        // Startansicht
  kirche: HTMLElement;       // Ansicht mit dem Panorama
  panorama: HTMLElement;     // Panorama darin
  geladen: () => boolean;    // Panorama fertig?
  wechseln: () => void;      // Startansicht → Kirche
}) {
  const bild = window.matchMedia('(max-width: 760px)').matches ? HANDY : GROSS;
  const laden = new Image();
  laden.src = bild.url;
  const bereit = await Promise.race([laden.decode().then(() => true, () => false), warte(1500).then(() => false)]);
  if (!bereit) { o.wechseln(); return; }

  const animationen: Animation[] = [];
  const lauf = (el: Element, bilder: Keyframe[], dauer: number, kurve = 'ease-in-out', delay = 0) => {
    const a = el.animate(bilder, { duration: dauer, easing: kurve, delay, fill: 'both' });
    animationen.push(a);
    return a.finished.catch(() => {});
  };

  // Überschrift und Kacheln ausblenden, dann liegt dieselbe Pforte deckungsgleich obenauf
  await Promise.all([...o.seite.children].map((k) => lauf(k, [{ opacity: 1 }, { opacity: 0 }], 350)));

  const r = o.seite.getBoundingClientRect();
  const W = window.innerWidth, H = window.innerHeight;
  const s0 = Math.max(r.width / bild.b, r.height / bild.h);
  const [t1, t2] = bild.tueren;
  const th = bild.unten - bild.oben, ty = (bild.oben + bild.unten) / 2;
  // Die Türen sitzen genau vor dem Panorama, damit man durch sie nie die Textleiste darunter sieht
  const p = o.panorama.getBoundingClientRect();
  const my = p.top + p.height / 2;
  const kamera = (s: number, x: number, y: number) => ({ transform: `translate(${W / 2 - x * s}px, ${my - y * s}px) scale(${s})` });
  const k0 = { transform: `translate(${r.left + (r.width - bild.b * s0) / 2}px, ${r.top + (r.height - bild.h * s0) * HOEHE_ANTEIL}px) scale(${s0})` };
  const s1 = Math.min((W * (FERN - 0.02)) / (t2.rechts - t1.links), (p.height * (FERN - 0.02)) / th);
  const k1 = kamera(s1, (t1.links + t2.rechts) / 2, ty);
  const s2 = Math.max(s1 * 1.5, W / (t2.rechts - t2.links), (2 * Math.max(my, H - my)) / th) * 1.15;
  const k2 = kamera(s2, (t2.links + t2.rechts) / 2, ty);

  const decke = document.createElement('div');
  decke.className = 'astro-rg-einzug';
  const loch = (t: Tuer) => `M${t.links} ${bild.oben}H${t.rechts}V${bild.unten}H${t.links}Z`;
  const fluegel = bild.tueren.flatMap((t) => [[t.links, t.mitte, 'links'], [t.mitte, t.rechts, 'rechts']] as [number, number, string][]);
  decke.innerHTML = `
    <div class="astro-rg-einzug-szene" style="width:${bild.b}px;height:${bild.h}px">
      <div class="astro-rg-einzug-tueren" style="perspective-origin:${(t1.links + t2.rechts) / 2}px ${ty}px">
        ${fluegel.map(([a, b, seite]) => `<div class="astro-rg-einzug-bild astro-rg-einzug-fluegel" data-seite="${seite}" style="left:${a}px;top:${bild.oben}px;width:${b - a}px;height:${th}px;background-position:0 0,-${a}px -${bild.oben}px;transform-origin:${seite === 'links' ? 0 : 100}% 50%"></div>`).join('')}
      </div>
      <div class="astro-rg-einzug-bild astro-rg-einzug-wand" style="clip-path:path(evenodd,'M0 0H${bild.b}V${bild.h}H0Z${loch(t1)}${loch(t2)}')"></div>
    </div>
    <div class="astro-rg-einzug-dunkel" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px"></div>
    <button type="button" class="astro-rg-einzug-weiter">Überspringen</button>`;
  decke.querySelectorAll<HTMLElement>('.astro-rg-einzug-bild').forEach((e) => {
    e.style.backgroundImage = `linear-gradient(rgba(255, 246, 232, 0.55), rgba(255, 246, 232, 0.55)), url(${bild.url})`;
    e.style.backgroundSize = `auto, ${bild.b}px ${bild.h}px`;
  });
  const szene = decke.querySelector('.astro-rg-einzug-szene')!;
  Object.assign((szene as HTMLElement).style, k0);

  let ende = false;
  let abbrechen!: () => void;
  const abbruch = new Promise<void>((r) => (abbrechen = r));
  const taste = (e: KeyboardEvent) => { if (e.key === 'Escape') abbrechen(); };
  decke.addEventListener('click', abbrechen);
  window.addEventListener('keydown', taste);
  window.addEventListener('popstate', abbrechen);
  window.addEventListener('resize', abbrechen);

  o.kirche.parentElement!.append(decke);
  o.kirche.classList.add('astro-rg-einzug-laeuft');
  o.wechseln();

  const film = async () => {
    lauf(decke.querySelector('.astro-rg-einzug-dunkel')!, [{ opacity: 1 }, { opacity: 0 }], 1200);
    lauf(o.panorama, [{ transform: `scale(${FERN})` }, { transform: `scale(${FERN})` }], 1);
    lauf(szene, [k0, k1], 1300);
    await warte(950);
    // Türen erst öffnen, wenn dahinter etwas zu sehen ist (langsames Netz: höchstens 5 Sekunden warten)
    for (let i = 0; i < 50 && !o.geladen() && !ende; i++) await warte(100);
    if (ende) return;
    decke.querySelectorAll<HTMLElement>('.astro-rg-einzug-fluegel').forEach((f) => {
      const grad = f.dataset.seite === 'links' ? 86 : -86;
      lauf(f, [{ transform: 'rotateY(0deg)', filter: 'brightness(1)' }, { transform: `rotateY(${grad}deg)`, filter: 'brightness(0.55)' }], 1600, 'cubic-bezier(0.4, 0, 0.3, 1)');
    });
    await warte(950);
    if (ende) return;
    lauf(o.panorama, [{ transform: `scale(${FERN})` }, { transform: 'none' }], 1400);
    lauf(decke, [{ opacity: 1 }, { opacity: 0 }], 450, 'ease-in', 1350);
    await lauf(szene, [k1, k2], 1800, 'cubic-bezier(0.6, 0, 0.7, 0.8)');
  };
  await Promise.race([film(), abbruch]);
  ende = true;
  window.removeEventListener('keydown', taste);
  window.removeEventListener('popstate', abbrechen);
  window.removeEventListener('resize', abbrechen);
  animationen.forEach((a) => a.cancel());
  decke.remove();
  // Knöpfe, Pfeile und Grundriss sanft einblenden
  o.kirche.classList.add('astro-rg-einzug-ausklang');
  o.kirche.classList.remove('astro-rg-einzug-laeuft');
  setTimeout(() => o.kirche.classList.remove('astro-rg-einzug-ausklang'), 600);
}
