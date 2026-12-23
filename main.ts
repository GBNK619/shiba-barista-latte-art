// Shiba Barista Latte Art Sprint
// Deterministic 1024x1024 PNG, painted pixel-by-pixel. No assets, no randomness.
// A very focused Shiba barista pours a cream heart into an oversized cup.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const W = 1024;
const H = 1024;
type Col = [number, number, number];
const buf = new Uint8Array(W * H * 3);

function px(x: number, y: number, c: Col, a = 1): void {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = Math.round(buf[i] * (1 - a) + c[0] * a);
  buf[i + 1] = Math.round(buf[i + 1] * (1 - a) + c[1] * a);
  buf[i + 2] = Math.round(buf[i + 2] * (1 - a) + c[2] * a);
}
function rect(x0: number, y0: number, x1: number, y1: number, c: Col, a = 1): void {
  for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) px(x, y, c, a);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: Col, a = 1): void {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) px(x, y, c, a);
    }
}
function disc(cx: number, cy: number, r: number, c: Col, a = 1): void { ellipse(cx, cy, r, r, c, a); }
function ring(cx: number, cy: number, rx: number, ry: number, w: number, c: Col, a = 1): void {
  for (let y = Math.floor(cy - ry - w); y <= cy + ry + w; y++)
    for (let x = Math.floor(cx - rx - w); x <= cx + rx + w; x++) {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (Math.abs(d - 1) * Math.min(rx, ry) <= w / 2) px(x, y, c, a);
    }
}
function line(x0: number, y0: number, x1: number, y1: number, w: number, c: Col, a = 1): void {
  const minX = Math.floor(Math.min(x0, x1) - w), maxX = Math.ceil(Math.max(x0, x1) + w);
  const minY = Math.floor(Math.min(y0, y1) - w), maxY = Math.ceil(Math.max(y0, y1) + w);
  const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1;
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    let t = ((x - x0) * dx + (y - y0) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
    if (ex * ex + ey * ey <= (w / 2) * (w / 2)) px(x, y, c, a);
  }
}
function poly(pts: [number, number][], c: Col, a = 1): void {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++)
    for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) px(x, y, c, a);
    }
}
function rrect(x0: number, y0: number, x1: number, y1: number, r: number, c: Col, a = 1): void {
  for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) {
    const qx = Math.max(x0 + r - x, x - (x1 - r), 0);
    const qy = Math.max(y0 + r - y, y - (y1 - r), 0);
    if (qx * qx + qy * qy <= r * r) px(x, y, c, a);
  }
}
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const mix = (a: Col, b: Col, t: number): Col =>
  [Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t))];

// Palette: Shiba orange + cream against teal apron and warm cafe browns.
const INK: Col = [66, 38, 24];
const ORANGE: Col = [238, 145, 58];
const ORANGE_D: Col = [196, 98, 32];
const ORANGE_L: Col = [252, 184, 102];
const CREAM: Col = [255, 240, 218];
const PINK: Col = [244, 140, 150];
const TEAL: Col = [22, 128, 138];
const TEAL_D: Col = [14, 92, 104];
const TEAL_L: Col = [72, 182, 186];
const RED: Col = [206, 62, 58];
const COFFEE: Col = [96, 54, 28];
const COFFEE_D: Col = [66, 36, 18];
const COFFEE_L: Col = [152, 96, 50];
const STEEL: Col = [196, 208, 216];
const STEEL_D: Col = [124, 140, 152];
const STEEL_L: Col = [238, 246, 250];
const WHITE: Col = [255, 255, 255];

// ---- Warm cafe wall ----
for (let y = 0; y < 716; y++) rect(0, y, W, y + 1, mix([255, 236, 205], [246, 196, 148], y / 716));
for (let x = 128; x < W; x += 128) rect(x, 0, x + 4, 716, [232, 182, 130], 0.5);
poly([[620, 0], [1024, 0], [1024, 520], [840, 716], [560, 716]], [255, 250, 222], 0.28);

// Arched window upper right, soft daylight, no lettering anywhere.
rrect(782, 42, 984, 330, 90, [178, 120, 78]);
rrect(798, 58, 968, 314, 78, [255, 248, 224]);
ellipse(914, 118, 34, 34, [255, 212, 104], 0.95);
ellipse(850, 258, 56, 27, WHITE, 0.85);
ellipse(896, 244, 42, 24, WHITE, 0.85);
rect(876, 58, 890, 314, [178, 120, 78]);
rect(798, 182, 968, 196, [178, 120, 78]);

// Shelf upper left with jars and cups (simple bold silhouettes).
rect(48, 196, 300, 214, [150, 96, 56]);
rect(48, 214, 300, 222, [112, 68, 38]);
for (const [x, c] of [[76, TEAL], [142, RED], [208, [238, 178, 84]]] as const) {
  rrect(x, 118, x + 52, 198, 10, INK);
  rrect(x + 5, 123, x + 47, 193, 8, c);
  rect(x + 10, 108, x + 42, 122, [120, 76, 44]);
  ellipse(x + 26, 160, 14, 18, CREAM, 0.85);
}
// Hanging lamps.
for (const lx of [420, 660]) {
  line(lx, 0, lx, 74, 6, INK, 0.8);
  poly([[lx - 54, 128], [lx + 54, 128], [lx + 26, 72], [lx - 26, 72]], TEAL_D);
  ellipse(lx, 132, 34, 13, [255, 216, 128]);
  ellipse(lx, 168, 86, 42, [255, 226, 150], 0.28);
}

// ---- Wooden counter ----
for (let y = 716; y < H; y++)
  rect(0, y, W, y + 1, mix([196, 132, 80], [138, 84, 46], (y - 716) / (H - 716)));
rect(0, 704, W, 722, [112, 66, 36]);
rect(0, 722, W, 728, [228, 166, 106], 0.85);
for (const y of [806, 898, 970]) rect(0, y, W, y + 5, [116, 68, 38], 0.65);
for (let i = 0; i < 26; i++) {
  const y = 742 + i * 11, x = (i * 197) % 900;
  line(x, y, x + 80 + (i % 5) * 22, y + 3, 3, [160, 102, 58], 0.4);
}
// Scattered coffee beans on the counter, lower left.
for (const [x, y, r] of [[86, 930, 20], [142, 962, 17], [64, 982, 15], [196, 928, 14]] as const) {
  ellipse(x, y, r, r * 0.72, COFFEE_D);
  line(x - r * 0.6, y, x + r * 0.6, y - 2, 4, COFFEE_L, 0.9);
}

// Soft contact shadows.
ellipse(352, 958, 270, 48, [66, 38, 19], 0.34);
ellipse(772, 918, 238, 42, [66, 38, 19], 0.36);

// ---- Curled Shiba tail, left side, cream underside spiral ----
for (let t = 0; t <= 1; t += 0.008) {
  const ang = Math.PI * (0.55 + t * 1.9);
  const rad = 92 - t * 46;
  disc(150 + Math.cos(ang) * rad, 648 + Math.sin(ang) * rad * 0.92, 44, INK);
}
for (let t = 0; t <= 1; t += 0.008) {
  const ang = Math.PI * (0.55 + t * 1.9);
  const rad = 92 - t * 46;
  disc(150 + Math.cos(ang) * rad, 648 + Math.sin(ang) * rad * 0.92, 36, t > 0.55 ? CREAM : ORANGE);
}
disc(150, 648, 30, CREAM);
ring(150, 648, 30, 30, 6, ORANGE_D, 0.7);

// ---- Body behind the counter line, mostly apron ----
const CX = 360;
ellipse(CX, 742, 238, 252, INK);
ellipse(CX, 742, 228, 242, ORANGE);
ellipse(CX - 126, 716, 78, 180, ORANGE_L, 0.5);
ellipse(CX + 132, 736, 72, 176, ORANGE_D, 0.35);
ellipse(CX, 612, 118, 96, CREAM); // cream chest above apron bib

// Teal apron: bib, skirt, straps, pocket, waist ties.
poly([[CX - 128, 560], [CX + 128, 560], [CX + 196, 972], [CX - 196, 972]], INK);
poly([[CX - 118, 570], [CX + 118, 570], [CX + 184, 960], [CX - 184, 960]], TEAL);
poly([[CX - 118, 570], [CX - 30, 570], [CX - 70, 960], [CX - 184, 960]], TEAL_L, 0.45);
poly([[CX + 92, 570], [CX + 118, 570], [CX + 184, 960], [CX + 120, 960]], TEAL_D, 0.65);
line(CX - 104, 574, CX - 58, 486, 26, TEAL_D); // neck straps
line(CX + 104, 574, CX + 58, 486, 26, TEAL_D);
rect(CX - 190, 742, CX + 190, 766, TEAL_D, 0.9); // waist band
rrect(CX - 92, 806, CX + 92, 920, 16, TEAL_D);
rrect(CX - 82, 816, CX + 82, 910, 12, TEAL);
line(CX - 82, 846, CX + 82, 846, 6, TEAL_D, 0.8);
// Little paw-print badge on the pocket (no text).
ellipse(CX, 884, 20, 15, CREAM, 0.95);
for (const dx of [-24, 0, 24]) disc(CX + dx, 862, 8, CREAM, 0.95);

// Left paw resting on the counter, cream toes.
line(CX - 196, 700, CX - 238, 838, 74, INK);
line(CX - 196, 700, CX - 238, 838, 60, ORANGE);
ellipse(CX - 244, 866, 58, 40, INK);
ellipse(CX - 244, 862, 50, 33, CREAM);
for (const dx of [-22, 0, 22]) line(CX - 244 + dx, 842, CX - 244 + dx, 868, 5, INK, 0.65);

// Red bowtie at the neck — dressed for service.
poly([[CX - 14, 524], [CX - 86, 492], [CX - 86, 558]], INK);
poly([[CX + 14, 524], [CX + 86, 492], [CX + 86, 558]], INK);
poly([[CX - 14, 524], [CX - 76, 500], [CX - 76, 550]], RED);
poly([[CX + 14, 524], [CX + 76, 500], [CX + 76, 550]], RED);
disc(CX, 524, 19, [170, 40, 40]);

// ---- Ears: tall triangles, pink inners ----
for (const s of [-1, 1]) {
  poly([[CX + s * 168, 330], [CX + s * 198, 128], [CX + s * 58, 232]], INK);
  poly([[CX + s * 156, 318], [CX + s * 184, 150], [CX + s * 70, 236]], ORANGE);
  poly([[CX + s * 140, 294], [CX + s * 160, 190], [CX + s * 94, 244]], PINK);
  poly([[CX + s * 140, 294], [CX + s * 160, 190], [CX + s * 124, 252]], [250, 178, 182], 0.8);
}

// ---- Head: big, orange top, cream cheeks/muzzle (classic Shiba) ----
ellipse(CX, 378, 196, 176, INK);
ellipse(CX, 378, 187, 167, ORANGE);
ellipse(CX - 72, 320, 82, 84, ORANGE_L, 0.45);
ellipse(CX + 118, 392, 62, 110, ORANGE_D, 0.32);
// Cream cheek wings sweeping up the sides of the face.
ellipse(CX - 118, 452, 84, 78, CREAM);
ellipse(CX + 118, 452, 84, 78, CREAM);
ellipse(CX, 474, 112, 76, CREAM);
// Small teal barista cap perched between the ears.
ellipse(CX, 224, 104, 44, INK);
ellipse(CX, 218, 96, 38, TEAL);
ellipse(CX - 34, 204, 48, 22, TEAL_L, 0.7);
rrect(CX - 118, 232, CX + 118, 258, 13, TEAL_D);
disc(CX, 190, 17, CREAM);
// Cream brow dots (Shiba markings), angled in concentration.
ellipse(CX - 82, 322, 27, 15, CREAM);
ellipse(CX + 82, 322, 27, 15, CREAM);

// Focused eyes looking down-right at the pour.
for (const s of [-1, 1]) {
  const ex = CX + s * 82, ey = 382;
  ellipse(ex, ey, 37, 43, INK);
  ellipse(ex, ey, 31, 37, WHITE);
  ellipse(ex + 11, ey + 13, 21, 26, [58, 34, 20]); // iris toward the cup
  ellipse(ex + 12, ey + 14, 11, 15, [24, 16, 12]);
  disc(ex + 5, ey + 4, 7, WHITE);
  disc(ex + 18, ey + 24, 3.5, WHITE, 0.9);
  // Determined upper lids, inner ends dipped.
  line(ex - 34, ey - 34 - s * 4, ex + 34, ey - 40 + s * 10, 10, INK);
}
// Blush of effort.
ellipse(CX - 132, 448, 40, 24, [250, 166, 126], 0.55);
ellipse(CX + 132, 448, 40, 24, [250, 166, 126], 0.55);

// Black nose, tiny concentrated mouth, tongue tip of effort.
ellipse(CX + 6, 462, 30, 21, INK);
ellipse(CX - 4, 454, 11, 7, [120, 96, 88], 0.9);
line(CX + 6, 482, CX + 6, 496, 6, INK);
line(CX - 24, 504, CX + 2, 498, 6, INK);
line(CX + 8, 498, CX + 34, 504, 6, INK);
ellipse(CX + 34, 516, 15, 19, PINK); // tongue poking out sideways
line(CX + 34, 504, CX + 34, 526, 4, [214, 104, 116], 0.9);
for (const s of [-1, 1]) for (const [dx, dy] of [[54, 470], [70, 484], [52, 490]] as const)
  disc(CX + s * dx, dy, 3.2, INK, 0.5);

// ---- Right arm reaching out, paw gripping the pitcher handle ----
line(CX + 168, 668, 612, 584, 80, INK);
line(CX + 168, 668, 612, 584, 66, ORANGE);
line(CX + 250, 636, 560, 592, 20, ORANGE_L, 0.45);

// ---- Oversized ceramic cup, lower right, on a saucer ----
const CUPX = 772;
ellipse(CUPX, 916, 226, 44, INK);
ellipse(CUPX, 910, 216, 39, [240, 226, 206]);
ellipse(CUPX, 906, 168, 29, [214, 192, 166]);
// Handle on the right.
ring(CUPX + 196, 800, 52, 66, 30, INK);
ring(CUPX + 196, 800, 52, 66, 19, [248, 238, 222]);
// Cup body: tapered, cream ceramic with a teal band.
poly([[CUPX - 188, 724], [CUPX + 188, 724], [CUPX + 146, 902], [CUPX - 146, 902]], INK);
poly([[CUPX - 178, 732], [CUPX + 178, 732], [CUPX + 138, 892], [CUPX - 138, 892]], [252, 244, 230]);
poly([[CUPX - 178, 732], [CUPX - 96, 732], [CUPX - 84, 892], [CUPX - 138, 892]], WHITE, 0.75);
poly([[CUPX + 118, 732], [CUPX + 178, 732], [CUPX + 138, 892], [CUPX + 92, 892]], [226, 206, 182], 0.8);
poly([[CUPX - 166, 796], [CUPX + 166, 796], [CUPX + 156, 848], [CUPX - 156, 848]], TEAL);
poly([[CUPX - 166, 796], [CUPX - 92, 796], [CUPX - 88, 848], [CUPX - 156, 848]], TEAL_L, 0.55);
// Paw badge on the teal band echoes the apron.
ellipse(CUPX, 832, 19, 13, CREAM, 0.95);
for (const dx of [-22, 0, 22]) disc(CUPX + dx, 814, 7.5, CREAM, 0.95);

// Coffee surface with cream heart latte art.
ellipse(CUPX, 726, 190, 56, INK);
ellipse(CUPX, 724, 181, 50, [252, 244, 230]);
ellipse(CUPX, 724, 166, 43, COFFEE);
ellipse(CUPX - 40, 714, 104, 26, COFFEE_L, 0.55);
ring(CUPX, 724, 146, 36, 5, COFFEE_L, 0.7);
// The heart: two lobes + tapered point, squashed by perspective.
ellipse(CUPX - 34, 716, 36, 21, CREAM);
ellipse(CUPX + 34, 716, 36, 21, CREAM);
poly([[CUPX - 66, 720], [CUPX + 66, 720], [CUPX, 758]], CREAM);
ellipse(CUPX - 20, 710, 18, 9, WHITE, 0.85);
// Rosetta leaves flanking the heart.
for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
  ellipse(CUPX + s * (92 + i * 20), 730 - i * 3, 17 - i * 3, 7, CREAM, 0.85);

// ---- Steel milk pitcher, tilted, spout over the cup ----
poly([[612, 520], [724, 548], [700, 668], [588, 640]], INK); // body silhouette
poly([[622, 530], [714, 556], [692, 656], [600, 630]], STEEL);
poly([[622, 530], [664, 541], [646, 644], [600, 630]], STEEL_L, 0.85);
poly([[690, 550], [714, 556], [692, 656], [668, 650]], STEEL_D, 0.75);
// Spout lip pointing down-right toward the cup centre.
poly([[700, 540], [762, 566], [716, 592], [688, 566]], INK);
poly([[704, 548], [748, 567], [714, 584], [694, 564]], STEEL_L);
// Milk surface visible at the tilted mouth.
ellipse(668, 543, 48, 15, WHITE);
ellipse(668, 543, 40, 11, [246, 240, 228]);
// Handle on the left, paw wrapped over it.
ring(596, 580, 34, 48, 24, INK);
ring(596, 580, 34, 48, 14, STEEL_D);
ellipse(612, 584, 46, 40, INK);
ellipse(612, 580, 39, 33, CREAM);
for (const dx of [-20, 0, 20]) line(612 + dx, 556, 612 + dx, 584, 5, INK, 0.6);

// ---- The pour: one thin, steady white stream, spout to heart ----
line(748, 570, CUPX - 4, 706, 11, [214, 196, 178], 0.55); // soft edge
line(748, 570, CUPX - 4, 706, 6, WHITE);
disc(CUPX - 4, 708, 9, WHITE, 0.95);
ring(CUPX - 4, 712, 26, 9, CREAM, 0.8); // ripple where milk lands

// Steam curls rising either side of the stream — fresh and hot.
function steam(cx: number, baseY: number, h: number, phase: number): void {
  for (let t = 0; t <= 1; t += 0.016) {
    const x = cx + Math.sin(t * 6.4 + phase) * 20 * (0.35 + t);
    disc(x, baseY - t * h, 8 - t * 3, WHITE, 0.5 * (1 - t * 0.55));
  }
}
steam(CUPX + 52, 690, 118, 0.6);
steam(CUPX + 118, 688, 168, 2.4);
// Bowtie redrawn over the apron bib so it actually shows under the chin.
poly([[CX - 14, 556], [CX - 88, 524], [CX - 88, 590]], INK);
poly([[CX + 14, 556], [CX + 88, 524], [CX + 88, 590]], INK);
poly([[CX - 14, 556], [CX - 78, 532], [CX - 78, 582]], RED);
poly([[CX + 14, 556], [CX + 78, 532], [CX + 78, 582]], RED);
disc(CX, 556, 19, [170, 40, 40]);
// One sweat drop of pure concentration by the right ear.
poly([[CX + 196, 300], [CX + 214, 338], [CX + 178, 338]], [140, 206, 232]);
disc(CX + 196, 338, 17, [140, 206, 232]);
disc(CX + 189, 332, 5, WHITE, 0.9);
// Sparkles where the craft is happening.
for (const [x, y, r] of [[842, 612, 16], [700, 452, 13], [902, 690, 11]] as const) {
  poly([[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
    [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]],
    [255, 206, 92], 0.95);
}
// Extra gloss down the pitcher so the steel reads instantly.
line(640, 556, 626, 626, 9, WHITE, 0.75);

// ---- PNG encoder (CRC32 table + zlib deflate, filter 0, 8-bit RGB) ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = crcTable[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}
const raw = new Uint8Array(H * (1 + W * 3));
for (let y = 0; y < H; y++) raw.set(buf.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
const ihdr = new Uint8Array(13);
const idv = new DataView(ihdr.buffer);
idv.setUint32(0, W); idv.setUint32(4, H);
ihdr[8] = 8; ihdr[9] = 2; // 8-bit truecolour RGB, no interlace
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
  chunk('IEND', new Uint8Array(0)),
]);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'entry.png');
fs.writeFileSync(outPath, png);
console.log(`wrote ${outPath} (${png.length} bytes, ${W}x${H})`);
