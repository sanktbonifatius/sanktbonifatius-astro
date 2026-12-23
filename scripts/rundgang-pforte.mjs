// Eingangsbild des Rundgangs (Kirchenpforte) aus den Panorama-Kacheln „vor-der-kirche“ rechnen.
// Aufruf im Projektordner: node scripts/rundgang-pforte.mjs
// Gerader Blick auf die Türen (Linien bleiben senkrecht); Ausschnitt in Tangens-Einheiten: Halbbreite, oben, unten.
import sharp from 'sharp';
import fs from 'node:fs';
const DIR = 'public/rundgang/kacheln/vor-der-kirche/4', N = 2468, T = 512, ZIEL = 'public/uploads/2027/jubilaeum/';
async function seite(f) {
  const c = [];
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
    const p = `${DIR}/${f}${y}_${x}.jpg`;
    if (fs.existsSync(p)) c.push({ input: p, left: x * T, top: y * T });
  }
  const b = await sharp({ create: { width: 2560, height: 2560, channels: 3, background: '#000' } }).composite(c).png().toBuffer();
  return sharp(b).extract({ left: 0, top: 0, width: N, height: N }).removeAlpha().raw().toBuffer();
}
const S = Object.fromEntries(await Promise.all([...'flrud'].map(async (f) => [f, await seite(f)])));
function farbe(x, y, aus, o) {           // Richtung (x rechts, y unten, 1 vorn)
  const ax = Math.abs(x), ay = Math.abs(y);
  let f, u, v;
  if (ax <= 1 && ay <= 1) [f, u, v] = ['f', x, y];
  else if (ax >= ay) [f, u, v] = x > 0 ? ['r', -1 / ax, y / ax] : ['l', 1 / ax, y / ax];
  else [f, u, v] = y > 0 ? ['d', x / ay, -1 / ay] : ['u', x / ay, 1 / ay];
  const px = Math.min(N - 1.001, Math.max(0, ((u + 1) / 2) * N - 0.5)), py = Math.min(N - 1.001, Math.max(0, ((v + 1) / 2) * N - 0.5));
  const x0 = px | 0, y0 = py | 0, fx = px - x0, fy = py - y0, b = S[f], i = (y0 * N + x0) * 3;
  for (let k = 0; k < 3; k++) aus[o + k] = (b[i + k] * (1 - fx) + b[i + 3 + k] * fx) * (1 - fy) + (b[i + N * 3 + k] * (1 - fx) + b[i + N * 3 + 3 + k] * fx) * fy;
}
for (const [name, halb, oben, unten, breite, q] of [['rundgang-pforte.webp', 1.55, 0.95, 1.4, 2000, 62], ['rundgang-pforte-handy.webp', 0.86, 0.95, 2.6, 900, 60]]) {
  const e = (2 * halb) / breite, hoehe = Math.round((oben + unten) / e), aus = Buffer.alloc(breite * hoehe * 3);
  for (let y = 0; y < hoehe; y++) for (let x = 0; x < breite; x++) farbe(-halb + x * e, -oben + y * e, aus, (y * breite + x) * 3);
  const i = await sharp(aus, { raw: { width: breite, height: hoehe, channels: 3 } }).modulate({ brightness: 1.4, saturation: 1.08 }).webp({ quality: q }).toFile(ZIEL + name);
  console.log(name, `${breite}×${hoehe}`, `${Math.round(i.size / 1024)} KB`);
}
