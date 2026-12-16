// Scene 2 — Gullwater Lighthouse Harbour at dawn.
import {
  skyGradient, circle, ellipse, rect, roundRect, poly, line, curve, text,
  glow, cloud, bird, vignette, makeRng,
} from './draw-kit.js';

function sailboat(ctx, x, y, s, hull, sail, sailAlt, number) {
  // reflection
  ellipse(ctx, x, y + 26 * s, 42 * s, 5 * s, 'rgba(255,220,170,0.20)');
  // mast and sails
  line(ctx, x, y - 4 * s, x, y - 96 * s, '#3a2a1c', 3.4 * s);
  poly(ctx, [[x + 4 * s, y - 94 * s], [x + 4 * s, y - 12 * s], [x + 46 * s, y - 12 * s]], sail);
  poly(ctx, [[x - 4 * s, y - 86 * s], [x - 4 * s, y - 12 * s], [x - 36 * s, y - 12 * s]], sailAlt);
  line(ctx, x, y - 96 * s, x + 46 * s, y - 12 * s, 'rgba(40,30,50,0.5)', 1.4 * s);
  line(ctx, x, y - 86 * s, x - 36 * s, y - 12 * s, 'rgba(40,30,50,0.5)', 1.4 * s);
  if (number) text(ctx, number, x + 18 * s, y - 42 * s, { size: 26 * s, color: '#31556e', font: 'Georgia, serif' });
  // hull
  poly(ctx, [[x - 48 * s, y - 8 * s], [x + 52 * s, y - 8 * s], [x + 38 * s, y + 14 * s], [x - 34 * s, y + 14 * s]], hull);
  rect(ctx, x - 48 * s, y - 13 * s, 100 * s, 6 * s, '#f4e6c4');
  circle(ctx, x - 20 * s, y + 3 * s, 4 * s, '#f4e6c4');
  circle(ctx, x + 2 * s, y + 3 * s, 4 * s, '#f4e6c4');
  circle(ctx, x + 24 * s, y + 3 * s, 4 * s, '#f4e6c4');
}

function cottage(ctx, x, y, w, h, wall, roof, litWindow) {
  rect(ctx, x, y, w, h, wall);
  poly(ctx, [[x - 7, y], [x + w + 7, y], [x + w / 2, y - h * 0.52]], roof);
  rect(ctx, x + w - 16, y - h * 0.5, 10, 20, '#8a7a72');
  ellipse(ctx, x + w - 11, y - h * 0.5 - 12, 8, 5.5, 'rgba(255,255,255,0.55)');
  ellipse(ctx, x + w - 4, y - h * 0.5 - 22, 10, 6.5, 'rgba(255,255,255,0.4)');
  rect(ctx, x + 10, y + 14, 15, 18, litWindow ? '#ffca6a' : '#33415e');
  line(ctx, x + 17.5, y + 14, x + 17.5, y + 32, 'rgba(30,30,50,0.5)', 1.6);
  roundRect(ctx, x + w - 28, y + h - 34, 17, 34, 7, '#4a2f1d');
  circle(ctx, x + w - 15, y + h - 17, 2, '#ffb340');
}

export function drawHarbour(ctx, alt) {
  const ch = (id) => alt.has(id);
  skyGradient(ctx, [[0, '#2c3e6e'], [0.34, '#7a5a8c'], [0.58, '#e2706a'], [0.72, '#f7b267'], [1, '#f7b267']]);
  // rising sun, slightly larger in the twin
  const sunR = ch('sun') ? 40 : 31;
  glow(ctx, 300, 300, 190, 'rgba(255,190,100,0.35)');
  circle(ctx, 300, 300, sunR, '#ffd98a');
  circle(ctx, 300, 300, sunR * 0.78, '#ffe9b0');

  cloud(ctx, 110, 74, 1.05, 'rgba(250,214,196,0.85)');
  cloud(ctx, 452, 58, 0.9, 'rgba(250,214,196,0.8)');
  cloud(ctx, 300, 118, 0.72, 'rgba(240,190,190,0.65)');
  if (!ch('cloud')) cloud(ctx, 540, 128, 0.6, 'rgba(250,220,205,0.75)');

  // gulls; one is missing in the twin
  bird(ctx, 150, 128, 1.1);
  bird(ctx, 196, 104, 0.85);
  if (!ch('gull')) bird(ctx, 408, 96, 1.0);
  bird(ctx, 452, 140, 0.75);
  bird(ctx, 96, 168, 0.7);

  // distant headland
  poly(ctx, [[0, 300], [0, 262], [90, 238], [190, 258], [250, 300]], '#4a3a63');
  poly(ctx, [[600, 300], [600, 252], [520, 232], [438, 262], [392, 300]], '#43355c');

  // sea
  const sea = ctx.createLinearGradient(0, 298, 0, 460);
  sea.addColorStop(0, '#e88a5f');
  sea.addColorStop(0.25, '#7a5a8c');
  sea.addColorStop(1, '#2c3e6e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 298, 600, 162);
  // sun path sparkle
  const spark = makeRng(60221);
  for (let i = 0; i < 90; i++) {
    const t = spark();
    const y = 306 + t * 146;
    const spread = 26 + t * 120;
    const x = 300 + (spark() - 0.5) * 2 * spread;
    const w = 8 + spark() * 26 * (0.4 + t);
    ctx.fillStyle = `rgba(255,214,140,${(0.5 - t * 0.32).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // wave strokes
  const waves = makeRng(8181);
  ctx.strokeStyle = 'rgba(220,235,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const x = waves() * 600, y = 312 + waves() * 138, w = 14 + waves() * 30;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.quadraticCurveTo(x, y - 4, x + w / 2, y);
    ctx.stroke();
  }

  // lighthouse on its rock, right
  poly(ctx, [[452, 356], [486, 306], [548, 300], [584, 356], [560, 380], [474, 380]], '#3d3358');
  poly(ctx, [[486, 306], [548, 300], [560, 330], [478, 334]], '#4d4069');
  const towerX = 500, towerW = 42;
  for (let i = 0; i < 5; i++) {
    const ty = 300 - i * 34;
    const inset = i * 2.2;
    const stripe = i % 2 === 0 ? '#f4ead8' : (ch('stripe') && i === 1 ? '#2e7d74' : '#c93b4a');
    poly(ctx, [
      [towerX + inset, ty], [towerX + towerW - inset, ty],
      [towerX + towerW - inset - 2.2, ty - 34], [towerX + inset + 2.2, ty - 34],
    ], stripe);
  }
  rect(ctx, towerX + 15, 238, 12, 16, '#ffca6a'); // tower window
  line(ctx, towerX + 21, 238, towerX + 21, 254, 'rgba(30,30,50,0.5)', 1.6);
  roundRect(ctx, towerX + 13, 282, 16, 20, 7, '#33204f'); // door
  // lamp room + beam
  rect(ctx, towerX + 4, 122, 34, 8, '#2c2440');
  rect(ctx, towerX + 9, 98, 24, 24, '#ffe9a8');
  glow(ctx, towerX + 21, 110, 44, 'rgba(255,225,150,0.5)');
  for (let i = 0; i <= 3; i++) line(ctx, towerX + 9 + i * 8, 98, towerX + 9 + i * 8, 122, '#2c2440', 2.4);
  poly(ctx, [[towerX + 2, 98], [towerX + 40, 98], [towerX + 21, 74]], '#2c2440');
  if (!ch('flag')) {
    line(ctx, towerX + 21, 74, towerX + 21, 56, '#2c2440', 2.4);
    poly(ctx, [[towerX + 21, 56], [towerX + 42, 61], [towerX + 21, 67]], '#ffb340');
  }
  const beam = ctx.createLinearGradient(towerX + 9, 110, 120, 210);
  beam.addColorStop(0, 'rgba(255,236,170,0.34)');
  beam.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = beam;
  poly(ctx, [[towerX + 9, 102], [towerX + 9, 120], [118, 236], [118, 176]], 'rgba(255,236,170,0.16)');

  // cottages on the left shore
  poly(ctx, [[0, 356], [0, 318], [150, 306], [196, 356], [170, 382], [0, 382]], '#3d3358');
  cottage(ctx, 18, 272, 58, 44, '#e8dcc4', '#8c4a3f', true);
  cottage(ctx, 88, 282, 52, 40, '#d9c8e8', '#4a5fa5', !ch('cottage-window'));
  cottage(ctx, 146, 292, 44, 34, '#f0d9b8', '#2e7d74', true);

  // boats
  sailboat(ctx, 196, 356, 0.92, '#8c4a3f', '#f7f0dc', '#e88a5f', ch('number') ? '1' : '7');
  sailboat(ctx, 372, 392, 0.68, '#31556e', '#f7f0dc', ch('sail') ? '#ffb340' : '#7fb3a8', null);
  sailboat(ctx, 92, 404, 0.55, '#2e7d74', '#f2e3c8', '#c93b4a', null);

  // buoy, bobbing mid-frame; its band changes colour
  ellipse(ctx, 296, 424, 26, 5, 'rgba(255,220,170,0.25)');
  poly(ctx, [[282, 422], [310, 422], [304, 396], [288, 396]], ch('buoy') ? '#2e7d74' : '#c93b4a');
  rect(ctx, 286, 406, 20, 7, '#f4ead8');
  circle(ctx, 296, 392, 5, '#ffb340');
  glow(ctx, 296, 392, 16, 'rgba(255,200,110,0.35)');

  // foreground dock with posts, rope, barrels and crates
  rect(ctx, 0, 428, 600, 32, '#3a2a3f');
  for (let px = 8; px < 600; px += 46) line(ctx, px, 428, px, 460, 'rgba(0,0,0,0.35)', 2.4);
  rect(ctx, 0, 428, 600, 5, '#54406a');
  for (const px of [60, 236, 430, 556]) {
    rect(ctx, px, 398, 11, 40, '#4a2f1d');
    ellipse(ctx, px + 5.5, 398, 7, 3.4, '#6b4426');
  }
  curve(ctx, [[65, 404], [150, 422], [241, 404]], '#c9b18a', 3);
  curve(ctx, [[435, 404], [496, 420], [561, 404]], '#c9b18a', 3);
  // barrels; one is missing in the twin
  const barrel = (bx) => {
    ellipse(ctx, bx, 404, 15, 5, '#7a4e2c');
    rect(ctx, bx - 15, 404, 30, 30, '#5d3a22');
    ellipse(ctx, bx, 434, 15, 5, '#4a2f1d');
    line(ctx, bx - 15, 413, bx + 15, 413, '#2c1e33', 3);
    line(ctx, bx - 15, 425, bx + 15, 425, '#2c1e33', 3);
  };
  barrel(120);
  if (!ch('barrel')) barrel(154);
  barrel(486);
  rect(ctx, 318, 402, 34, 30, '#6b4426');
  ctx.strokeStyle = 'rgba(40,22,10,0.65)'; ctx.lineWidth = 2;
  ctx.strokeRect(320, 404, 30, 26);
  // coiled rope + lantern on the dock
  for (let r = 13; r > 3; r -= 3.4) {
    ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(392, 438, r, r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
  }
  glow(ctx, 66, 384, 26, 'rgba(255,200,110,0.35)');
  roundRect(ctx, 58, 372, 16, 22, 3, '#2c2440');
  rect(ctx, 61, 376, 10, 13, '#ffd98a');

  vignette(ctx);
}
