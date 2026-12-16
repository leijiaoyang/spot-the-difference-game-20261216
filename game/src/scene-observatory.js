// Scene 4 — Mount Sable Observatory, the hardest hunt: aurora, snow, stars.
import {
  skyGradient, circle, ellipse, rect, roundRect, poly, line, curve, text,
  glow, starField, moon, pineTree, vignette, makeRng,
} from './draw-kit.js';

function auroraBand(ctx, baseY, amp, color, phase) {
  const top = [];
  const bottom = [];
  for (let x = -20; x <= 620; x += 20) {
    const y = baseY + Math.sin(x / 130 + phase) * amp + Math.sin(x / 47 + phase * 2) * 7;
    top.push([x, y]);
    bottom.push([x, y + 52 + Math.sin(x / 90 + phase) * 14]);
  }
  const g = ctx.createLinearGradient(0, baseY - amp, 0, baseY + 90);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(top[0][0], top[0][1]);
  for (const [x, y] of top) ctx.lineTo(x, y);
  for (let i = bottom.length - 1; i >= 0; i--) ctx.lineTo(bottom[i][0], bottom[i][1]);
  ctx.closePath();
  ctx.fill();
  // curtain rays
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  for (let i = 2; i < top.length - 2; i += 2) {
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.moveTo(top[i][0], top[i][1]);
    ctx.lineTo(bottom[i][0] - 8, bottom[i][1]);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function snowPeak(ctx, x, baseY, w, h, rock, snowLine) {
  poly(ctx, [[x - w / 2, baseY], [x, baseY - h], [x + w / 2, baseY]], rock);
  // shaded face
  poly(ctx, [[x, baseY - h], [x + w / 2, baseY], [x + w * 0.08, baseY]], 'rgba(10,14,40,0.35)');
  // snow cap with a jagged lower edge; snowLine sets how far it reaches
  const capW = w * snowLine;
  const capY = baseY - h + h * snowLine * 0.92;
  poly(ctx, [
    [x - capW / 2, capY], [x, baseY - h], [x + capW / 2, capY],
    [x + capW * 0.26, capY + 11], [x + capW * 0.05, capY + 3],
    [x - capW * 0.18, capY + 12], [x - capW * 0.36, capY + 4],
  ], '#eef2fb');
}

function cabin(ctx, x, y, litRight) {
  rect(ctx, x, y, 118, 66, '#4a3226');
  for (let py = y + 10; py < y + 62; py += 12) line(ctx, x, py, x + 118, py, 'rgba(20,10,6,0.45)', 2);
  poly(ctx, [[x - 12, y + 2], [x + 130, y + 2], [x + 96, y - 34], [x + 22, y - 34]], '#2c2440');
  poly(ctx, [[x - 12, y + 2], [x + 130, y + 2], [x + 118, y - 8], [x, y - 8]], '#eef2fb');
  rect(ctx, x + 84, y - 40, 14, 24, '#6b4a3a');
  ellipse(ctx, x + 92, y - 50, 9, 6, 'rgba(240,244,255,0.6)');
  ellipse(ctx, x + 100, y - 62, 12, 7.5, 'rgba(240,244,255,0.42)');
  ellipse(ctx, x + 110, y - 76, 15, 9, 'rgba(240,244,255,0.28)');
  // windows
  for (const [wx, lit] of [[x + 14, true], [x + 78, litRight]]) {
    rect(ctx, wx, y + 16, 26, 26, lit ? '#ffca6a' : '#1d2440');
    if (lit) glow(ctx, wx + 13, y + 29, 26, 'rgba(255,190,90,0.22)');
    line(ctx, wx + 13, y + 16, wx + 13, y + 42, '#2c1e33', 2.4);
    line(ctx, wx, y + 29, wx + 26, y + 29, '#2c1e33', 2.4);
    rect(ctx, wx - 3, y + 42, 32, 5, '#eef2fb');
  }
  roundRect(ctx, x + 48, y + 22, 22, 44, 8, '#33204f');
  circle(ctx, x + 64, y + 44, 2.4, '#ffb340');
  // wood pile + sled
  for (let i = 0; i < 6; i++) {
    const lx = x + 128 + (i % 3) * 15, ly = y + 56 - Math.floor(i / 3) * 13;
    circle(ctx, lx, ly, 7, '#8a6238');
    circle(ctx, lx, ly, 3.6, '#c9a24d');
  }
}

export function drawObservatory(ctx, alt) {
  const ch = (id) => alt.has(id);
  skyGradient(ctx, [[0, '#070d2b'], [0.5, '#12204d'], [0.8, '#1d3468'], [1, '#27457e']]);
  starField(ctx, 20261216, 170, 300, ch('star') ? 56 : -1);
  moon(ctx, 84, 70, 25, { craterShift: ch('crater') ? 13 : 0 });

  // aurora; the upper band turns violet in the twin
  auroraBand(ctx, 66, 20, ch('aurora') ? 'rgba(190,120,255,0.30)' : 'rgba(80,255,190,0.28)', 0.6);
  auroraBand(ctx, 118, 16, 'rgba(80,220,255,0.20)', 2.4);

  // a named constellation, upper right; its lines stay, stars are the field's
  const cons = [[398, 74], [438, 52], [478, 82], [512, 58], [546, 96]];
  ctx.strokeStyle = 'rgba(190,220,255,0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  cons.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  cons.forEach(([x, y], i) => {
    if (ch('constellation') && i === 2) return;
    glow(ctx, x, y, 13, 'rgba(200,230,255,0.35)');
    circle(ctx, x, y, 3.1, '#ffffff');
  });

  // satellite with blinking light; gone in the twin
  if (!ch('satellite')) {
    ctx.save();
    ctx.translate(196, 118);
    ctx.rotate(-0.5);
    rect(ctx, -30, -6, 22, 12, '#3a5a8c');
    rect(ctx, 8, -6, 22, 12, '#3a5a8c');
    for (let i = 0; i < 4; i++) {
      line(ctx, -30 + i * 6, -6, -30 + i * 6, 6, 'rgba(200,225,255,0.6)', 1.4);
      line(ctx, 8 + i * 6, -6, 8 + i * 6, 6, 'rgba(200,225,255,0.6)', 1.4);
    }
    roundRect(ctx, -8, -8, 16, 16, 3, '#c8d4e4');
    circle(ctx, 0, 0, 3.4, '#ff5d7e');
    ctx.restore();
    glow(ctx, 196, 118, 18, 'rgba(255,120,150,0.3)');
  }

  // mountain range; the middle peak carries less snow in the twin
  snowPeak(ctx, 78, 330, 250, 168, '#2c3a66', 0.42);
  snowPeak(ctx, 300, 338, 300, 196, '#33457a', ch('snowcap') ? 0.3 : 0.46);
  snowPeak(ctx, 512, 330, 260, 156, '#2c3a66', 0.4);

  // snowy foreground slope
  poly(ctx, [[0, 460], [0, 356], [150, 332], [330, 348], [470, 330], [600, 352], [600, 460]], '#dfe8f8');
  poly(ctx, [[0, 460], [0, 402], [200, 380], [420, 398], [600, 384], [600, 460]], '#cddcf2');
  const drifts = makeRng(1357);
  for (let i = 0; i < 40; i++) {
    ellipse(ctx, drifts() * 600, 360 + drifts() * 94, 18 + drifts() * 34, 4 + drifts() * 5,
      drifts() < 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(160,185,225,0.35)');
  }
  // footprints wandering to the cabin
  for (let i = 0; i < 7; i++) {
    ellipse(ctx, 128 + i * 17, 446 - i * 4.4, 5, 2.6, 'rgba(140,170,220,0.65)', 0.4);
    ellipse(ctx, 136 + i * 17, 452 - i * 4.4, 5, 2.6, 'rgba(140,170,220,0.65)', 0.4);
  }

  // pine forest edges; one tree is felled in the twin
  const pines = [
    [26, 396, 96], [58, 404, 74], [566, 398, 102], [534, 408, 78],
    [150, 372, 58], [452, 366, 62], [486, 380, 84],
  ];
  pines.forEach(([x, y, h], i) => {
    if (ch('pine') && i === 5) {
      rect(ctx, x - 4, y - 9, 8, 9, '#3a2a1c');
      ellipse(ctx, x, y - 9, 5, 2.6, '#c9a24d');
      return;
    }
    pineTree(ctx, x, y, h, i % 2 ? '#14382a' : '#1a4531');
    poly(ctx, [[x - h * 0.13, y - h * 0.72], [x + h * 0.13, y - h * 0.72], [x, y - h * 0.92]], 'rgba(238,242,251,0.85)');
  });

  // observatory dome on its drum, centre-left; slit + telescope angle differ
  const domeX = 238, drumY = 356;
  rect(ctx, domeX - 56, drumY - 62, 112, 62, '#8a93ad');
  for (let px = domeX - 44; px < domeX + 50; px += 22) line(ctx, px, drumY - 62, px, drumY, 'rgba(40,48,80,0.35)', 2);
  rect(ctx, domeX - 62, drumY - 70, 124, 10, '#6b7594');
  roundRect(ctx, domeX - 11, drumY - 40, 22, 40, 9, '#2c3550');
  circle(ctx, domeX + 6, drumY - 20, 2.2, '#ffb340');
  rect(ctx, domeX + 26, drumY - 50, 18, 18, '#ffca6a');
  line(ctx, domeX + 35, drumY - 50, domeX + 35, drumY - 32, '#2c3550', 2);
  // dome shell
  ctx.fillStyle = '#aeb8d0';
  ctx.beginPath();
  ctx.arc(domeX, drumY - 70, 58, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,48,80,0.4)';
  ctx.lineWidth = 2;
  for (const t of [-0.66, -0.33, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(domeX, drumY - 70, Math.abs(58 * Math.cos(t * 1.35)), 58, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  // slit opening (wider in the twin) and the telescope poking out
  const slitW = ch('slit') ? 30 : 17;
  ctx.fillStyle = '#101a38';
  ctx.beginPath();
  ctx.moveTo(domeX - slitW / 2, drumY - 70);
  ctx.quadraticCurveTo(domeX - slitW / 2, drumY - 128, domeX, drumY - 130);
  ctx.quadraticCurveTo(domeX + slitW / 2, drumY - 128, domeX + slitW / 2, drumY - 70);
  ctx.closePath();
  ctx.fill();
  const scopeA = ch('telescope') ? -1.12 : -0.82;
  ctx.save();
  ctx.translate(domeX, drumY - 92);
  ctx.rotate(scopeA);
  roundRect(ctx, -9, -62, 18, 66, 6, '#e8ecf6');
  rect(ctx, -11, -66, 22, 10, '#31556e');
  ellipse(ctx, 0, -66, 11, 4, '#9fd8ff');
  rect(ctx, -9, -30, 18, 7, '#c93b4a');
  ctx.restore();
  glow(ctx, domeX + Math.sin(-scopeA) * 66, drumY - 92 - Math.cos(scopeA) * 66, 20, 'rgba(160,220,255,0.3)');

  // astronomer's cabin, right; its right window goes dark in the twin
  cabin(ctx, 404, 352, !ch('cabin-window'));

  // campfire with logs and a kettle; flames shrink in the twin
  const fireX = 118, fireY = 430;
  glow(ctx, fireX, fireY - 14, ch('campfire') ? 40 : 62, 'rgba(255,160,70,0.4)');
  for (const a of [-0.5, 0.1, 0.6]) {
    ctx.save();
    ctx.translate(fireX, fireY);
    ctx.rotate(a);
    roundRect(ctx, -24, -4, 48, 8, 4, '#5d3a22');
    ctx.restore();
  }
  const flame = ch('campfire') ? 0.62 : 1;
  poly(ctx, [[fireX - 15, fireY - 4], [fireX, fireY - 44 * flame], [fireX + 15, fireY - 4]], '#e2703a');
  poly(ctx, [[fireX - 9, fireY - 4], [fireX + 2, fireY - 32 * flame], [fireX + 10, fireY - 4]], '#ffb340');
  poly(ctx, [[fireX - 4.5, fireY - 4], [fireX, fireY - 19 * flame], [fireX + 5, fireY - 4]], '#ffe9a8');
  for (let i = 0; i < 7; i++) circle(ctx, fireX - 26 + i * 9, fireY + 8, 5.5, '#7a8699');
  // tripod kettle
  line(ctx, fireX - 26, fireY + 2, fireX, fireY - 58, '#3a2a1c', 3);
  line(ctx, fireX + 26, fireY + 2, fireX, fireY - 58, '#3a2a1c', 3);
  line(ctx, fireX, fireY - 58, fireX, fireY - 46, '#3a2a1c', 2);
  ellipse(ctx, fireX, fireY - 40, 11, 8.5, '#2c3550');

  // owl on the signpost; gone in the twin. The sign arrow flips too.
  rect(ctx, 322, 392, 8, 52, '#4a3226');
  const dir = ch('signpost') ? -1 : 1;
  poly(ctx, [
    [326, 398], [326 + 52 * dir, 398], [326 + 64 * dir, 406], [326 + 52 * dir, 414], [326, 414],
  ], '#6b4426');
  text(ctx, 'SUMMIT', 326 + 27 * dir, 407, { size: 11.5, color: '#f7e3b0', spacing: 1 });
  poly(ctx, [[326, 418], [326 - 44, 418], [326 - 54, 425], [326 - 44, 432], [326, 432]], '#5d3a22');
  text(ctx, 'CABIN', 326 - 24, 426, { size: 11, color: '#e8dcc4', spacing: 1 });
  if (!ch('owl')) {
    ellipse(ctx, 326, 380, 11, 14, '#7a5a3a');
    ellipse(ctx, 326, 384, 7.5, 9.5, '#e8dcc4');
    poly(ctx, [[317, 370], [319, 362], [324, 368]], '#7a5a3a');
    poly(ctx, [[335, 370], [333, 362], [328, 368]], '#7a5a3a');
    circle(ctx, 321.5, 376, 4.4, '#fff');
    circle(ctx, 330.5, 376, 4.4, '#fff');
    circle(ctx, 321.5, 376, 2.2, '#1d2440');
    circle(ctx, 330.5, 376, 2.2, '#1d2440');
    poly(ctx, [[323, 381], [329, 381], [326, 385]], '#e2703a');
  }

  vignette(ctx);
}
