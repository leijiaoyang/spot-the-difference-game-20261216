// Twin Lanterns — small canvas drawing primitives shared by every scene.
// Scenes are painted procedurally in a 600x460 logical space; a seeded
// generator keeps scattered details (stars, cobbles, leaves) identical
// between the two panels unless a difference deliberately changes them.

export function makeRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function skyGradient(ctx, stops, w = 600, h = 460) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

export function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function poly(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2, cap = 'round') {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function curve(ctx, points, stroke, width = 2) {
  // Smooth polyline through points using quadratic midpoints.
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length - 1; i++) {
    const mx = (points[i][0] + points[i + 1][0]) / 2;
    const my = (points[i][1] + points[i + 1][1]) / 2;
    ctx.quadraticCurveTo(points[i][0], points[i][1], mx, my);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last[0], last[1]);
  ctx.stroke();
}

export function text(ctx, str, x, y, { size = 16, color = '#fff', font = 'Georgia, serif', weight = 'bold', align = 'center', spacing = 0 } = {}) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(str, x, y);
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// A field of stars; `skipIndex` removes one star (a hidden difference).
export function starField(ctx, seed, count, maxY, skipIndex = -1) {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i++) {
    const x = rng() * 600;
    const y = rng() * maxY;
    const r = 0.7 + rng() * 1.5;
    const a = 0.35 + rng() * 0.65;
    if (i === skipIndex) continue;
    ctx.fillStyle = `rgba(255,248,220,${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (r > 1.9) {
      ctx.fillStyle = `rgba(255,248,220,${(a * 0.5).toFixed(2)})`;
      ctx.fillRect(x - r * 2.6, y - 0.6, r * 5.2, 1.2);
      ctx.fillRect(x - 0.6, y - r * 2.6, 1.2, r * 5.2);
    }
  }
}

export function moon(ctx, x, y, r, { crescent = false, craterShift = 0, sky = '#241a4a' } = {}) {
  glow(ctx, x, y, r * 3.1, 'rgba(255,236,180,0.20)');
  circle(ctx, x, y, r, '#f7e7bb');
  circle(ctx, x - r * 0.34, y - r * 0.18, r * 0.17, '#e8d29c');
  circle(ctx, x + r * 0.28 + craterShift, y + r * 0.3, r * 0.13, '#e8d29c');
  circle(ctx, x + r * 0.42, y - r * 0.38, r * 0.1, '#ecd9a8');
  if (crescent) {
    // Paint the sky back over one side — erasing would leave a transparent
    // hole that shows the page behind the canvas as a black disc.
    circle(ctx, x + r * 0.58, y - r * 0.24, r * 0.88, sky);
  }
}

// Paper lantern with ribs, cap and tassel — the game's namesake motif.
export function lantern(ctx, x, y, r, body, rib = 'rgba(90,30,10,0.35)') {
  glow(ctx, x, y, r * 2.5, 'rgba(255,180,80,0.16)');
  ellipse(ctx, x, y, r * 0.86, r, body);
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.4;
  for (const t of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * 0.86 * Math.cos(t * 1.9)) + 0.5, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ellipse(ctx, x, y - r * 0.28, r * 0.5, r * 0.42, 'rgba(255,255,230,0.35)');
  rect(ctx, x - r * 0.34, y - r - 4, r * 0.68, 6, '#3a2410');
  rect(ctx, x - r * 0.34, y + r - 2, r * 0.68, 6, '#3a2410');
  line(ctx, x, y + r + 4, x, y + r + 13, '#c93b4a', 2.4);
  circle(ctx, x, y + r + 15, 2.6, '#c93b4a');
}

// A seated cat silhouette with tail curl; used as a findable detail.
export function sittingCat(ctx, x, y, s, color = '#241a33') {
  ctx.fillStyle = color;
  ctx.beginPath(); // haunch + back
  ctx.ellipse(x, y, 13 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x + 2 * s, y - 17 * s, 8.5 * s, color);
  poly(ctx, [[x - 5 * s, y - 22 * s], [x - 4 * s, y - 30 * s], [x + 1 * s, y - 24 * s]], color);
  poly(ctx, [[x + 4 * s, y - 24 * s], [x + 9 * s, y - 30 * s], [x + 10 * s, y - 21 * s]], color);
  curve(ctx, [[x - 11 * s, y + 12 * s], [x - 22 * s, y + 13 * s], [x - 24 * s, y + 2 * s], [x - 19 * s, y - 4 * s]], color, 4.4 * s);
  circle(ctx, x - 0.5 * s, y - 18 * s, 1.25 * s, '#ffd76a');
  circle(ctx, x + 5 * s, y - 18 * s, 1.25 * s, '#ffd76a');
}

// Simple standing figure: coat, head, optional hat. Height ~h.
export function person(ctx, x, y, h, coat, { hat = null, skin = '#e8b48c', flip = false } = {}) {
  const s = h / 64;
  const dir = flip ? -1 : 1;
  poly(ctx, [[x - 10 * s, y], [x - 7 * s, y - 40 * s], [x + 7 * s, y - 40 * s], [x + 10 * s, y]], coat);
  line(ctx, x - 7 * s, y - 36 * s, x - 14 * s * dir, y - 16 * s, coat, 5.4 * s);
  line(ctx, x + 7 * s, y - 36 * s, x + 13 * s * dir, y - 18 * s, coat, 5.4 * s);
  circle(ctx, x, y - 47 * s, 7.6 * s, skin);
  ctx.fillStyle = '#2c1e33';
  ctx.beginPath();
  ctx.arc(x, y - 49 * s, 7.6 * s, Math.PI * 1.02, Math.PI * 1.98);
  ctx.fill();
  if (hat) {
    ellipse(ctx, x, y - 53 * s, 11.5 * s, 3 * s, hat);
    roundRect(ctx, x - 6.4 * s, y - 63 * s, 12.8 * s, 10.5 * s, 3 * s, hat);
  }
  ellipse(ctx, x, y + 1.5, 13 * s, 3, 'rgba(0,0,0,0.28)');
}

export function pineTree(ctx, x, y, h, color = '#173d2c', trunk = '#3a2a1c') {
  rect(ctx, x - 3, y - h * 0.16, 6, h * 0.16, trunk);
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const w = h * 0.34 * (1 - t * 0.62);
    const baseY = y - h * 0.12 - t * h * 0.66;
    poly(ctx, [[x - w, baseY], [x + w, baseY], [x, baseY - h * 0.34]], color);
  }
}

export function cloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[-34, 4, 17], [-12, -6, 23], [14, -8, 26], [38, 3, 18], [2, 6, 24]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.62 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function bird(ctx, x, y, s, color = '#2c3550') {
  curve(ctx, [[x - 11 * s, y], [x - 4 * s, y - 5 * s], [x, y - 1 * s]], color, 2.2 * s);
  curve(ctx, [[x, y - 1 * s], [x + 5 * s, y - 6 * s], [x + 12 * s, y - 1 * s]], color, 2.2 * s);
}

export function vignette(ctx, w = 600, h = 460) {
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10,6,24,0.30)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
