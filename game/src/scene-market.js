// Scene 1 — Lantern Row Night Market. Painted procedurally; `alt` holds the
// difference ids that panel B applies, panel A passes an empty set.
import {
  skyGradient, circle, ellipse, rect, roundRect, poly, line, curve, text,
  glow, starField, moon, lantern, sittingCat, person, vignette, makeRng,
} from './draw-kit.js';

function building(ctx, x, y, w, h, color, rng, litRatio) {
  rect(ctx, x, y, w, h, color);
  poly(ctx, [[x - 6, y], [x + w + 6, y], [x + w - 8, y - 20], [x + 8, y - 20]], '#1c1430');
  for (let wy = y + 16; wy < y + h - 18; wy += 30) {
    for (let wx = x + 12; wx < x + w - 16; wx += 26) {
      const lit = rng() < litRatio;
      rect(ctx, wx, wy, 13, 18, lit ? '#ffca6a' : '#241a40');
      if (lit) glow(ctx, wx + 6, wy + 9, 15, 'rgba(255,190,90,0.13)');
      line(ctx, wx + 6.5, wy, wx + 6.5, wy + 18, 'rgba(30,20,50,0.55)', 1.6);
    }
  }
}

function stall(ctx, x, w, awningA, awningB, sign, signColor, goods) {
  const top = 252;
  // posts and counter
  rect(ctx, x + 6, top, 7, 150, '#4a2f1d');
  rect(ctx, x + w - 13, top, 7, 150, '#4a2f1d');
  rect(ctx, x, 344, w, 58, '#5d3a22');
  rect(ctx, x, 344, w, 10, '#7a4e2c');
  for (let px = x + 14; px < x + w - 8; px += 24) line(ctx, px, 356, px, 398, 'rgba(40,22,10,0.5)', 2);
  // interior glow + shelves
  rect(ctx, x + 13, top + 26, w - 26, 66, '#2a1a2e');
  glow(ctx, x + w / 2, top + 58, w * 0.52, 'rgba(255,170,80,0.20)');
  rect(ctx, x + 18, top + 62, w - 36, 5, '#6b4426');
  goods(ctx, x, w, top);
  // striped awning with a scalloped valance
  const stripeW = 32;
  for (let i = 0, sx = x - 8; sx < x + w + 8; i++, sx += stripeW) {
    ctx.fillStyle = i % 2 ? awningA : awningB;
    ctx.beginPath();
    ctx.moveTo(sx, top + 20);
    ctx.lineTo(sx + stripeW, top + 20);
    ctx.lineTo(sx + stripeW - 7, top - 12);
    ctx.lineTo(sx + 7, top - 12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx + stripeW / 2, top + 20, stripeW / 2 - 3, 0, Math.PI);
    ctx.fill();
  }
  line(ctx, x - 8, top + 20, x + w + 8, top + 20, 'rgba(0,0,0,0.25)', 2);
  // hanging sign board
  line(ctx, x + w / 2 - 26, top - 14, x + w / 2 - 26, top - 30, '#0f0a1f', 2);
  line(ctx, x + w / 2 + 26, top - 14, x + w / 2 + 26, top - 30, '#0f0a1f', 2);
  roundRect(ctx, x + w / 2 - 44, top - 58, 88, 30, 6, '#241638');
  ctx.strokeStyle = signColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x + w / 2 - 44, top - 58, 88, 30, 6);
  ctx.stroke();
  text(ctx, sign, x + w / 2, top - 42, { size: 19, color: signColor, spacing: 3 });
}

function bowls(ctx, x, w, top) {
  for (let i = 0; i < 5; i++) {
    const bx = x + 34 + i * 30;
    ellipse(ctx, bx, top + 58, 12, 5, i % 2 ? '#e8e2d4' : '#b8433f');
    ellipse(ctx, bx, top + 56, 9, 3.4, '#f2c063');
    curve(ctx, [[bx - 3, top + 50], [bx - 6, top + 40], [bx - 2, top + 32]], 'rgba(255,255,255,0.55)', 2);
    curve(ctx, [[bx + 4, top + 50], [bx + 1, top + 41], [bx + 5, top + 33]], 'rgba(255,255,255,0.4)', 2);
  }
  for (let i = 0; i < 4; i++) { // jars on the counter
    const jx = x + 30 + i * 38;
    roundRect(ctx, jx, 318, 20, 26, 5, ['#7a4a8c', '#2e7d74', '#b8433f', '#c98a2d'][i]);
    rect(ctx, jx + 3, 312, 14, 7, '#3a2410');
  }
}

function teapots(ctx, x, w, top) {
  for (let i = 0; i < 4; i++) {
    const tx = x + 38 + i * 36;
    ellipse(ctx, tx, top + 52, 14, 11, ['#2e7d74', '#b8433f', '#c98a2d', '#4a5fa5'][i]);
    poly(ctx, [[tx + 11, top + 48], [tx + 22, top + 42], [tx + 12, top + 56]], ['#2e7d74', '#b8433f', '#c98a2d', '#4a5fa5'][i]);
    circle(ctx, tx, top + 40, 3.4, '#2c1e33');
    curve(ctx, [[tx - 13, top + 46], [tx - 20, top + 52], [tx - 13, top + 58]], '#2c1e33', 3);
  }
  for (let i = 0; i < 6; i++) { // cups in a row
    const cx = x + 26 + i * 26;
    poly(ctx, [[cx - 8, 326], [cx + 8, 326], [cx + 5, 342], [cx - 5, 342]], i % 2 ? '#e8e2d4' : '#7fb3a8');
  }
}

function fruitPiles(ctx, x, w, top, missingMelon) {
  const piles = [
    { cx: x + 42, color: '#e2703a', hi: '#f59a5c' },
    { cx: x + 92, color: '#c93b4a', hi: '#e86a7a' },
    { cx: x + 140, color: '#8a5fb0', hi: '#b08fd0' },
  ];
  for (const p of piles) {
    for (const [dx, dy] of [[-16, 0], [0, 0], [16, 0], [-8, -13], [8, -13], [0, -25]]) {
      circle(ctx, p.cx + dx, top + 58 + dy, 10, p.color);
      circle(ctx, p.cx + dx - 3, top + 54 + dy, 3, p.hi);
    }
  }
  // melons stacked on the counter; one may be missing in the twin
  const melons = [[x + 34, 330], [x + 66, 330], [x + 98, 330], [x + 50, 310], [x + 82, 310]];
  melons.forEach(([mx, my], i) => {
    if (missingMelon && i === 3) return;
    ellipse(ctx, mx, my, 17, 13, '#3f7d4e');
    for (const t of [-0.5, -0.2, 0.15, 0.45]) {
      curve(ctx, [[mx + t * 26, my - 11], [mx + t * 32, my], [mx + t * 26, my + 11]], 'rgba(20,60,30,0.6)', 2);
    }
    ellipse(ctx, mx - 6, my - 5, 5, 3, 'rgba(255,255,255,0.25)', -0.5);
  });
}

function stringLights(ctx, y0, sag, seed, skipAt) {
  const rng = makeRng(seed);
  const colors = ['#ffb340', '#ff5d7e', '#2fd4c4', '#ffe9a8', '#b08fd0'];
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push([-10 + t * 620, y0 + Math.sin(t * Math.PI) * sag]);
  }
  curve(ctx, pts, 'rgba(12,8,26,0.85)', 2.2);
  for (let i = 1; i < 24; i += 2) {
    const [bx, by] = pts[i];
    if (i === skipAt) { line(ctx, bx, by, bx, by + 7, 'rgba(12,8,26,0.85)', 2); continue; }
    const c = colors[Math.floor(rng() * colors.length)];
    line(ctx, bx, by, bx, by + 7, 'rgba(12,8,26,0.85)', 2);
    glow(ctx, bx, by + 12, 15, 'rgba(255,200,110,0.20)');
    circle(ctx, bx, by + 12, 4.6, c);
    circle(ctx, bx - 1.4, by + 10.4, 1.5, 'rgba(255,255,255,0.8)');
  }
}

export function drawMarket(ctx, alt) {
  const ch = (id) => alt.has(id);
  skyGradient(ctx, [[0, '#191238'], [0.45, '#2c1a52'], [0.75, '#57254f'], [1, '#7a3350']]);
  starField(ctx, 7101, 90, 210);
  moon(ctx, 518, 64, 27, { crescent: ch('moon') });

  // back buildings
  const rng = makeRng(4242);
  building(ctx, 96, 128, 92, 150, '#2a1d47', rng, 0.55);
  building(ctx, 330, 108, 104, 170, '#251a42', rng, 0.5);
  building(ctx, 452, 140, 84, 138, '#2a1d47', rng, 0.6);
  // the one window that goes dark in the twin
  rect(ctx, 486, 172, 13, 18, ch('window') ? '#241a40' : '#ffca6a');
  if (!ch('window')) glow(ctx, 492, 181, 16, 'rgba(255,190,90,0.16)');
  line(ctx, 492.5, 172, 492.5, 190, 'rgba(30,20,50,0.55)', 1.6);

  // clock tower, left
  rect(ctx, 26, 96, 58, 196, '#33204f');
  poly(ctx, [[18, 98], [92, 98], [55, 52]], '#1c1430');
  circle(ctx, 55, 44, 5, '#ffb340');
  line(ctx, 55, 52, 55, 44, '#1c1430', 3);
  for (let wy = 196; wy < 272; wy += 34) rect(ctx, 46, wy, 18, 22, '#ffca6a');
  circle(ctx, 55, 132, 24, '#f4e6c4');
  ctx.strokeStyle = '#8a5a1d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(55, 132, 24, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 55 + Math.cos(a) * 19, 132 + Math.sin(a) * 19, 55 + Math.cos(a) * 22, 132 + Math.sin(a) * 22, '#5d3a22', 2);
  }
  const hourA = ch('clock') ? -Math.PI * 0.72 : -Math.PI * 0.18;
  const minA = ch('clock') ? Math.PI * 0.42 : -Math.PI * 0.5;
  line(ctx, 55, 132, 55 + Math.cos(hourA) * 12, 132 + Math.sin(hourA) * 12, '#2c1e33', 4);
  line(ctx, 55, 132, 55 + Math.cos(minA) * 18, 132 + Math.sin(minA) * 18, '#2c1e33', 3);
  circle(ctx, 55, 132, 3, '#b8433f');

  // cat on the middle roof, rim-lit so it reads against the dark tiles
  if (!ch('cat')) sittingCat(ctx, 392, 98, 0.95, '#6a4a86');

  // two swags of festoon lights; one bulb is out in the twin
  stringLights(ctx, 74, 42, 991, ch('bulb') ? 11 : -1);
  stringLights(ctx, 128, 34, 517, -1);

  // big hanging lanterns flanking the stalls
  line(ctx, 150, 108, 150, 138, '#0f0a1f', 2.4);
  lantern(ctx, 150, 168, 27, ch('lantern') ? '#1fa89a' : '#e2483d');
  line(ctx, 556, 118, 556, 146, '#0f0a1f', 2.4);
  lantern(ctx, 556, 172, 23, '#ffb340');
  line(ctx, 262, 96, 262, 118, '#0f0a1f', 2.2);
  lantern(ctx, 262, 140, 19, '#b08fd0');

  // ground: cobbles catching the light
  rect(ctx, 0, 398, 600, 62, '#241536');
  const cob = makeRng(31337);
  for (let i = 0; i < 130; i++) {
    const cx = cob() * 600, cy = 404 + cob() * 52;
    ellipse(ctx, cx, cy, 9 + cob() * 12, 3.4 + cob() * 2.4, cob() < 0.16 ? '#4a3060' : '#32204a');
  }
  glow(ctx, 110, 420, 130, 'rgba(255,160,70,0.10)');
  glow(ctx, 300, 424, 140, 'rgba(255,120,90,0.09)');
  glow(ctx, 492, 420, 130, 'rgba(120,220,200,0.08)');

  // the three stalls
  stall(ctx, 22, 176, '#e2483d', '#f4e6c4', 'SOBA', '#ffb340', bowls);
  stall(ctx, 212, 176, ch('awning') ? '#6a4fb0' : '#e2703a', '#f4e6c4', 'TEA', '#2fd4c4', teapots);
  stall(ctx, 402, 176, '#2e7d74', '#f4e6c4', ch('sign') ? 'PEAR' : 'PLUM', '#ff8fab',
    (c, x, w, top) => fruitPiles(c, x, w, top, ch('melon')));

  // crates and a barrel in front
  for (const [cx, cy] of [[28, 414], [66, 414], [47, 386]]) {
    rect(ctx, cx, cy, 36, 28, '#6b4426');
    ctx.strokeStyle = 'rgba(40,22,10,0.65)'; ctx.lineWidth = 2;
    ctx.strokeRect(cx + 2, cy + 2, 32, 24);
    line(ctx, cx + 2, cy + 2, cx + 34, cy + 26, 'rgba(40,22,10,0.45)', 2);
  }
  ellipse(ctx, 566, 402, 17, 6, '#7a4e2c');
  rect(ctx, 549, 402, 34, 38, '#5d3a22');
  ellipse(ctx, 566, 440, 17, 6, '#4a2f1d');
  line(ctx, 549, 414, 583, 414, '#2c1e33', 3);
  line(ctx, 549, 428, 583, 428, '#2c1e33', 3);

  // shoppers; the middle one's hat changes colour in the twin
  person(ctx, 168, 446, 72, '#31556e', { hat: '#e8e2d4' });
  person(ctx, 300, 450, 78, '#7a3350', { hat: ch('hat') ? '#1fa89a' : '#ffb340', flip: true });
  person(ctx, 428, 446, 70, '#3f6b4f', {});
  person(ctx, 512, 448, 66, '#4a3a7a', { hat: '#b8433f', flip: true });

  vignette(ctx);
}
