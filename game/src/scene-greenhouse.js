// Scene 3 — The Fernery: a glasshouse interior in late-afternoon light.
import {
  skyGradient, circle, ellipse, rect, roundRect, poly, line, curve, text,
  glow, bird, vignette, makeRng,
} from './draw-kit.js';

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.38, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.38, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,50,26,0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len - 3, 0);
  ctx.stroke();
  ctx.restore();
}

function pottedPlant(ctx, x, y, s, potColor, greens, flowerColor = null, seed = 1) {
  const rng = makeRng(seed);
  // leaves behind the pot rim
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (rng() - 0.5) * 1.9;
    leaf(ctx, x, y - 16 * s, (30 + rng() * 30) * s, a, greens[i % greens.length]);
  }
  if (flowerColor) {
    for (let i = 0; i < 6; i++) {
      const fx = x + (rng() - 0.5) * 52 * s;
      const fy = y - (34 + rng() * 30) * s;
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        ellipse(ctx, fx + Math.cos(pa) * 5 * s, fy + Math.sin(pa) * 5 * s, 4.6 * s, 3.4 * s, flowerColor, pa);
      }
      circle(ctx, fx, fy, 3 * s, '#ffd76a');
    }
  }
  poly(ctx, [[x - 17 * s, y - 18 * s], [x + 17 * s, y - 18 * s], [x + 12 * s, y + 12 * s], [x - 12 * s, y + 12 * s]], potColor);
  rect(ctx, x - 19 * s, y - 24 * s, 38 * s, 8 * s, potColor);
  rect(ctx, x - 19 * s, y - 24 * s, 38 * s, 3 * s, 'rgba(255,255,255,0.22)');
  ellipse(ctx, x, y + 13 * s, 15 * s, 3.4 * s, 'rgba(0,0,0,0.25)');
}

function hangingPot(ctx, x, y, s, potColor, greens, seed) {
  line(ctx, x, 0, x, y - 20 * s, 'rgba(40,60,40,0.8)', 2);
  line(ctx, x, y - 20 * s, x - 15 * s, y - 2 * s, 'rgba(40,60,40,0.8)', 1.6);
  line(ctx, x, y - 20 * s, x + 15 * s, y - 2 * s, 'rgba(40,60,40,0.8)', 1.6);
  const rng = makeRng(seed);
  for (let i = 0; i < 12; i++) {
    const a = rng() * Math.PI * 2;
    const d = (6 + rng() * 20) * s;
    leaf(ctx, x + Math.cos(a) * d * 0.5, y - 8 * s + Math.sin(a) * d * 0.32,
      (16 + rng() * 16) * s, a, greens[i % greens.length]);
  }
  // trailing vines
  for (const dx of [-14, -5, 6, 15]) {
    curve(ctx, [[x + dx * s, y + 4 * s], [x + (dx - 4) * s, y + 26 * s], [x + (dx + 2) * s, y + 44 * s]],
      greens[1], 2.2 * s);
    leaf(ctx, x + (dx + 2) * s, y + 44 * s, 11 * s, 1.9, greens[0]);
  }
  poly(ctx, [[x - 16 * s, y - 6 * s], [x + 16 * s, y - 6 * s], [x + 11 * s, y + 14 * s], [x - 11 * s, y + 14 * s]], potColor);
  rect(ctx, x - 18 * s, y - 11 * s, 36 * s, 7 * s, potColor);
}

function butterfly(ctx, x, y, wing) {
  ellipse(ctx, x - 9, y - 6, 10, 6.5, wing, -0.6);
  ellipse(ctx, x + 9, y - 6, 10, 6.5, wing, 0.6);
  ellipse(ctx, x - 7, y + 5, 7.5, 5, wing, 0.5);
  ellipse(ctx, x + 7, y + 5, 7.5, 5, wing, -0.5);
  ellipse(ctx, x, y, 2.6, 9, '#2c1e33');
  curve(ctx, [[x, y - 8], [x - 7, y - 16]], '#2c1e33', 1.6);
  curve(ctx, [[x, y - 8], [x + 7, y - 16]], '#2c1e33', 1.6);
  circle(ctx, x - 10, y - 7, 2, 'rgba(255,255,255,0.75)');
  circle(ctx, x + 10, y - 7, 2, 'rgba(255,255,255,0.75)');
}

const GREENS = ['#2e7d4f', '#3f9e5f', '#1f5c3a', '#57b06e'];

export function drawGreenhouse(ctx, alt) {
  const ch = (id) => alt.has(id);
  // warm glass light
  skyGradient(ctx, [[0, '#bfe3d8'], [0.4, '#e9f0d2'], [0.75, '#f7e3b0'], [1, '#e8c890']]);
  glow(ctx, 470, 70, 230, 'rgba(255,230,160,0.55)');
  circle(ctx, 470, 70, 34, '#fff3c4');

  // glasshouse frame: arched ribs and pane grid
  ctx.strokeStyle = 'rgba(46,90,74,0.55)';
  ctx.lineWidth = 3;
  for (const rx of [30, 150, 270, 390, 510]) {
    ctx.beginPath();
    ctx.moveTo(rx, 460);
    ctx.quadraticCurveTo(rx + 8, 120, 300 + (rx - 300) * 0.24, 26);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(46,90,74,0.35)';
  ctx.lineWidth = 2;
  for (const py of [96, 168, 244, 324]) {
    ctx.beginPath();
    ctx.moveTo(0, py + 26);
    ctx.quadraticCurveTo(300, py - 44, 600, py + 26);
    ctx.stroke();
  }
  // a cracked pane, only in the twin
  if (ch('crack')) {
    ctx.strokeStyle = 'rgba(70,110,120,0.85)';
    ctx.lineWidth = 1.8;
    const cx = 128, cy = 128;
    for (const a of [0.2, 1.1, 2.2, 3.4, 4.4, 5.5]) {
      line(ctx, cx, cy, cx + Math.cos(a) * 26, cy + Math.sin(a) * 20, 'rgba(70,110,120,0.85)', 1.8);
    }
    ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 19, 0.4, 2.6); ctx.stroke();
  }
  bird(ctx, 180, 84, 0.8, 'rgba(46,90,74,0.7)'); // a bird outside the glass
  bird(ctx, 224, 66, 0.6, 'rgba(46,90,74,0.55)');

  // back shelf of small pots
  rect(ctx, 24, 238, 552, 9, '#6b4a2e');
  rect(ctx, 24, 247, 552, 5, 'rgba(0,0,0,0.18)');
  const shelfPots = [70, 138, 206, 274, 342, 410, 478, 540];
  shelfPots.forEach((px, i) => {
    const flower = i === 5 ? (ch('flowers') ? '#e2703a' : '#e86a9a') : (i % 3 === 0 ? '#f2f0e4' : null);
    pottedPlant(ctx, px, 226, 0.62, ['#b85c38', '#2e7d74', '#c98a2d', '#7a4a8c'][i % 4],
      GREENS, flower, 100 + i * 17);
  });

  // painted sign over the shelf; its word changes in the twin
  roundRect(ctx, 232, 128, 136, 34, 8, '#234434');
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(232, 128, 136, 34, 8); ctx.stroke();
  text(ctx, ch('sign') ? 'HERBS' : 'FERNS', 300, 146, { size: 21, color: '#f7e3b0', spacing: 5 });
  line(ctx, 252, 128, 252, 108, 'rgba(46,90,74,0.8)', 2.4);
  line(ctx, 348, 128, 348, 108, 'rgba(46,90,74,0.8)', 2.4);

  // hanging baskets; one is gone in the twin
  hangingPot(ctx, 92, 92, 1.0, '#b85c38', GREENS, 55);
  if (!ch('basket')) hangingPot(ctx, 512, 84, 0.92, '#2e7d74', GREENS, 77);
  hangingPot(ctx, 300, 58, 0.8, '#c98a2d', GREENS, 99);

  // stone floor with mossy tiles
  rect(ctx, 0, 392, 600, 68, '#8a7a5e');
  const tiles = makeRng(2468);
  for (let i = 0; i < 70; i++) {
    ellipse(ctx, tiles() * 600, 398 + tiles() * 56, 16 + tiles() * 22, 5 + tiles() * 4,
      tiles() < 0.3 ? '#7d8a5e' : '#97876a');
  }
  for (let px = 0; px <= 600; px += 75) line(ctx, px, 392, px - 14, 460, 'rgba(60,48,30,0.4)', 2.4);
  line(ctx, 0, 424, 600, 424, 'rgba(60,48,30,0.4)', 2.4);

  // monstera, left foreground; one great leaf is missing in the twin
  const monstera = (x, y, missing) => {
    poly(ctx, [[x - 30, y], [x + 30, y], [x + 22, y + 44], [x - 22, y + 44]], '#9a4a30');
    rect(ctx, x - 33, y - 8, 66, 11, '#b85c38');
    const leaves = [
      [-52, -86, -2.5, 74], [-24, -118, -1.95, 88], [16, -124, -1.35, 92],
      [54, -92, -0.75, 78], [-64, -40, -2.9, 60], [66, -38, -0.35, 62],
    ];
    leaves.forEach(([dx, dy, a, len], i) => {
      if (missing && i === 1) return;
      curve(ctx, [[x, y - 6], [x + dx * 0.55, y + dy * 0.55], [x + dx, y + dy]], '#1f5c3a', 4);
      leaf(ctx, x + dx, y + dy, len, a, i % 2 ? '#2e7d4f' : '#256b42');
      // fenestration slits
      ctx.save();
      ctx.translate(x + dx, y + dy);
      ctx.rotate(a);
      ctx.fillStyle = 'rgba(233,240,210,0.85)';
      for (const t of [0.34, 0.55, 0.74]) {
        ctx.beginPath();
        ctx.ellipse(len * t, -len * 0.1, len * 0.09, 2.6, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(len * t, len * 0.1, len * 0.09, 2.6, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  };
  monstera(96, 392, ch('monstera'));

  // bench with tools, centre
  rect(ctx, 238, 372, 168, 12, '#7a5230');
  rect(ctx, 248, 384, 10, 44, '#5d3a22');
  rect(ctx, 386, 384, 10, 44, '#5d3a22');
  rect(ctx, 238, 404, 168, 8, '#6b4426');
  pottedPlant(ctx, 272, 356, 0.8, ch('pot') ? '#4a5fa5' : '#b85c38', GREENS, '#f2f0e4', 301);
  pottedPlant(ctx, 352, 358, 0.72, '#2e7d74', GREENS, null, 307);
  // watering can on the bench; its colour changes
  const can = ch('can') ? '#c93b4a' : '#2e7d74';
  roundRect(ctx, 300, 338, 34, 34, 7, can);
  poly(ctx, [[334, 352], [362, 330], [366, 338], [336, 364]], can);
  ellipse(ctx, 364, 334, 7, 4.6, can, -0.6);
  curve(ctx, [[302, 342], [288, 330], [302, 320]], can, 4.4);
  rect(ctx, 308, 330, 18, 9, can);
  // trowel + seed packets
  line(ctx, 398, 366, 414, 352, '#8a7a72', 4);
  poly(ctx, [[414, 352], [428, 344], [420, 360]], '#b8c4cc');
  rect(ctx, 228, 348, 16, 22, '#e86a9a');
  rect(ctx, 228, 348, 16, 6, '#f7e3b0');

  // right foreground: tall palm + frog on a stone
  poly(ctx, [[498, 396], [562, 396], [550, 442], [510, 442]], '#7a4a8c');
  rect(ctx, 494, 388, 72, 12, '#8a5fb0');
  curve(ctx, [[530, 392], [524, 330], [534, 272]], '#5d7a3a', 7);
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI * (0.08 + i * 0.12);
    curve(ctx, [[534, 272], [534 + Math.cos(a) * 52, 272 + Math.sin(a) * 52 - 16],
      [534 + Math.cos(a) * 96, 272 + Math.sin(a) * 78 + 18]], GREENS[i % 4], 4.4);
  }
  ellipse(ctx, 448, 440, 34, 13, '#8a9484');
  ellipse(ctx, 448, 434, 28, 11, '#9aa894');
  if (!ch('frog')) {
    ellipse(ctx, 448, 422, 15, 10.5, '#57b06e');
    circle(ctx, 440, 413, 5, '#57b06e');
    circle(ctx, 456, 413, 5, '#57b06e');
    circle(ctx, 440, 412, 2.4, '#173d2c');
    circle(ctx, 456, 412, 2.4, '#173d2c');
    ellipse(ctx, 448, 427, 9, 5.5, '#d8ecc0');
    curve(ctx, [[442, 421], [448, 424], [454, 421]], '#1f5c3a', 1.8);
  }
  // toadstools by the bench leg; an extra one sprouts in the twin
  const toadstool = (x, y, s) => {
    rect(ctx, x - 3.4 * s, y - 12 * s, 6.8 * s, 12 * s, '#f2ead8');
    ctx.fillStyle = '#c93b4a';
    ctx.beginPath();
    ctx.arc(x, y - 11 * s, 11 * s, Math.PI, 0);
    ctx.fill();
    circle(ctx, x - 4.6 * s, y - 16 * s, 1.9 * s, '#fff');
    circle(ctx, x + 3.4 * s, y - 19 * s, 1.5 * s, '#fff');
  };
  toadstool(214, 448, 1);
  toadstool(232, 452, 0.7);
  if (ch('toadstool')) toadstool(420, 450, 0.92);

  // butterfly over the bench flowers; gone in the twin
  if (!ch('butterfly')) butterfly(ctx, 196, 300, '#7a5fd0');
  butterfly(ctx, 470, 318, '#e2703a');

  // thermometer on the right rib; the mercury climbs in the twin
  roundRect(ctx, 560, 196, 17, 74, 8, '#f2ead8');
  rect(ctx, 566.5, ch('thermo') ? 212 : 232, 4, ch('thermo') ? 44 : 24, '#c93b4a');
  circle(ctx, 568.5, 262, 7, '#c93b4a');
  for (let i = 0; i < 5; i++) line(ctx, 560, 208 + i * 12, 565, 208 + i * 12, '#8a7a72', 1.6);

  vignette(ctx);
}
