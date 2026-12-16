// Twin Lanterns — game state, rendering loop, input and overlays.
// Two near-identical painted panels; click where they differ before the
// clock runs out. Four scenes of rising difficulty, streaks, hints, a lens.
import { PANEL_W, PANEL_H, CLICK_GRACE, DIFFICULTIES, SCORE, STORAGE_KEY, formatClock, streakMultiplier } from './config.js';
import { SCENES, altSet, TOTAL_DIFFERENCES } from './scenes.js';
import {
  unlockAudio, setMuted, isMuted, playFound, playMisclick, playHint,
  playTick, playSceneClear, playTimeUp, playUiClick,
} from './audio.js';
import { readShotPreset } from './shots.js';

const $ = (id) => document.getElementById(id);
const panels = [$('panel-a'), $('panel-b')];
const panelCtx = panels.map((c) => c.getContext('2d'));
const baseCanvases = [document.createElement('canvas'), document.createElement('canvas')];
for (const c of baseCanvases) { c.width = PANEL_W; c.height = PANEL_H; }

// ---------------------------------------------------------------- state
const state = {
  screen: 'title', // title | playing | paused | help | clear | timeup | victory
  sceneIndex: 0,
  difficulty: 'classic',
  found: new Set(),
  foundAt: new Map(),
  revealed: false,
  secondsLeft: 0,
  secondsTotal: 1,
  score: 0,          // campaign total
  sceneScore: 0,
  streak: 0,
  bestStreak: 0,
  misclicks: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  hint: null,        // {id, until}
  marks: [],         // misclick X marks {panel,x,y,until}
  particles: [],
  shake: [0, 0],
  lens: false,
  mouse: null,       // {panel,x,y}
  cursor: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  lastTickSecond: -1,
  shotMode: false,
  clearedScenes: new Set(),
};

const save = loadSave();
function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { unlocked: 1, bestTotal: 0, bestScene: {}, muted: false, difficulty: 'classic', ...JSON.parse(raw) };
  } catch { /* private mode: play without saving */ }
  return { unlocked: 1, bestTotal: 0, bestScene: {}, muted: false, difficulty: 'classic' };
}
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch { /* ignore */ }
}
state.difficulty = DIFFICULTIES[save.difficulty] ? save.difficulty : 'classic';
setMuted(Boolean(save.muted));

// ---------------------------------------------------------------- scenes
function scene() { return SCENES[state.sceneIndex]; }
function difficulty() { return DIFFICULTIES[state.difficulty]; }

function paintBasePanels() {
  const s = scene();
  s.draw(baseCanvases[0].getContext('2d'), new Set());
  s.draw(baseCanvases[1].getContext('2d'), altSet(s));
}

function startScene(index, { keepScore = false } = {}) {
  state.sceneIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.revealed = false;
  state.sceneScore = 0;
  if (!keepScore) state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.misclicks = 0;
  state.hintsLeft = difficulty().hints;
  state.hintsUsed = 0;
  state.hint = null;
  state.marks = [];
  state.particles = [];
  state.secondsTotal = Math.round(scene().seconds * difficulty().timeScale);
  state.secondsLeft = state.secondsTotal;
  state.lastTickSecond = -1;
  state.screen = 'playing';
  paintBasePanels();
  hideOverlay();
  toast(`${scene().name} — ${scene().differences.length} differences hiding`);
  updateHud();
}

// ---------------------------------------------------------------- HUD
let toastTimer = 0;
function toast(message, bad = false) {
  const el = $('toast');
  el.textContent = message;
  el.className = bad ? 'show bad' : 'show';
  clearTimeout(toastTimer);
  if (!state.shotMode) toastTimer = setTimeout(() => { el.className = ''; }, 2600);
}

function updateHud() {
  const s = scene();
  const total = s.differences.length;
  const remaining = total - state.found.size;
  $('scene-name').textContent = `${s.short} · ${difficulty().label}`;
  $('remaining').textContent = state.screen === 'title' ? '–' : String(remaining);
  $('found').textContent = `${state.found.size} / ${total}`;
  $('score').textContent = String(state.score + state.sceneScore);
  $('streak').textContent = `×${streakMultiplier(state.streak).toFixed(2).replace(/\.?0+$/, '')}`;
  $('timer').textContent = formatClock(state.secondsLeft);
  const frac = Math.max(0, Math.min(1, state.secondsLeft / state.secondsTotal));
  $('timer-bar').style.width = `${frac * 100}%`;
  document.querySelector('.timer-stat').classList.toggle('danger',
    state.screen === 'playing' && state.secondsLeft <= 20);
  $('hint-count').textContent = String(state.hintsLeft);
  $('btn-hint').disabled = state.screen !== 'playing' || state.hintsLeft <= 0;
  $('btn-lens').setAttribute('aria-pressed', String(state.lens));
  $('btn-mute').textContent = isMuted() ? 'Sound off' : 'Sound on';
  $('btn-mute').setAttribute('aria-pressed', String(isMuted()));
  $('best').textContent = `Best score ${save.bestTotal}`;
  renderChecklist();
}

// The strip under the panels: found differences named, the rest still "?".
let checklistKey = '';
function renderChecklist() {
  const s = scene();
  const key = `${s.id}|${[...state.found].sort().join(',')}|${state.revealed}`;
  if (key === checklistKey) return;
  checklistKey = key;
  $('checklist').innerHTML = s.differences.map((d, i) => {
    if (state.found.has(d.id)) return `<span class="chip found">✓ ${d.label}</span>`;
    if (state.revealed) return `<span class="chip"><span class="chip-q">◎</span> ${d.label}</span>`;
    return `<span class="chip"><span class="chip-q">?</span> difference ${i + 1}</span>`;
  }).join('');
}

// ---------------------------------------------------------------- play
function remainingDiffs() {
  return scene().differences.filter((d) => !state.found.has(d.id));
}

function markAt(panel, x, y) {
  if (state.screen !== 'playing') return 'ignored';
  unlockAudio();
  const diffs = remainingDiffs();
  let best = null;
  let bestDist = Infinity;
  for (const d of diffs) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r + CLICK_GRACE && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (!best) {
    // Clicking a ring already earned is never punished.
    const already = scene().differences.find((d) =>
      state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + CLICK_GRACE);
    if (already) { toast(`Already found — ${already.label}`); return 'already'; }
  }
  if (best) {
    state.found.add(best.id);
    state.foundAt.set(best.id, performance.now());
    const gained = Math.round(SCORE.findBase * streakMultiplier(state.streak));
    state.sceneScore += gained;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    if (state.hint && state.hint.id === best.id) state.hint = null;
    burst(best.x, best.y);
    playFound(state.streak - 1);
    const left = remainingDiffs().length;
    toast(left === 0 ? 'That was the last one!' : `Found it — ${best.label} · +${gained} · ${left} still hiding`);
    updateHud();
    if (left === 0) sceneCleared();
    return 'found';
  }
  // misclick: time and points penalty, streak reset, a red X where clicked
  state.misclicks += 1;
  state.streak = 0;
  state.sceneScore = Math.max(0, state.sceneScore - SCORE.misclickPoints);
  state.secondsLeft = Math.max(0, state.secondsLeft - difficulty().misclickSeconds);
  state.marks.push({ panel, x, y, until: performance.now() + 750 });
  state.shake[panel] = 1;
  playMisclick();
  toast(`Not there — −${difficulty().misclickSeconds}s`, true);
  updateHud();
  if (state.secondsLeft <= 0) timeUp();
  return 'miss';
}

function useHint() {
  if (state.screen !== 'playing' || state.hintsLeft <= 0) return false;
  const left = remainingDiffs();
  if (!left.length) return false;
  unlockAudio();
  const pick = left[Math.floor(Math.random() * left.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.sceneScore = Math.max(0, state.sceneScore - difficulty().hintCost);
  state.hint = { id: pick.id, until: performance.now() + 3200 };
  playHint();
  toast('Hint — look inside the pulsing ring');
  updateHud();
  return true;
}

function burst(x, y) {
  const colors = ['#ffb340', '#2fd4c4', '#ff8fab', '#ffe9a8', '#7ee787'];
  for (let panel = 0; panel < 2; panel++) {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 40 + Math.random() * 95;
      state.particles.push({
        panel, x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 34,
        born: performance.now(), life: 620 + Math.random() * 380,
        color: colors[i % colors.length], r: 2 + Math.random() * 3,
      });
    }
  }
}

function sceneCleared() {
  const timeBonus = Math.floor(state.secondsLeft) * SCORE.secondBonus;
  const perfect = state.misclicks === 0 && state.hintsUsed === 0;
  state.sceneScore += timeBonus + (perfect ? SCORE.perfectBonus : 0);
  state.score += state.sceneScore;
  const finishedSceneScore = state.sceneScore;
  state.sceneScore = 0;
  state.clearedScenes.add(state.sceneIndex);
  save.unlocked = Math.max(save.unlocked, Math.min(SCENES.length, state.sceneIndex + 2));
  const prevBest = save.bestScene[scene().id] || 0;
  save.bestScene[scene().id] = Math.max(prevBest, finishedSceneScore);
  save.bestTotal = Math.max(save.bestTotal, state.score);
  persist();
  playSceneClear();
  const isLast = state.sceneIndex === SCENES.length - 1;
  state.screen = isLast && state.clearedScenes.size === SCENES.length ? 'victory' : 'clear';
  const stars = 1 + (state.misclicks <= 2 ? 1 : 0) + (perfect || state.secondsLeft > state.secondsTotal * 0.3 ? 1 : 0);
  showOverlay(`
    <h2>${state.screen === 'victory' ? 'Every lantern lit' : 'Scene cleared'}</h2>
    <div class="stars">${'★'.repeat(stars)}<span class="dim">${'★'.repeat(3 - stars)}</span></div>
    <p class="lede">${scene().name} — all ${scene().differences.length} differences found
      with ${formatClock(state.secondsLeft)} to spare${perfect ? ', flawlessly' : ''}.</p>
    <div class="result-grid">
      <div class="stat"><span class="stat-label">Scene score</span><span class="stat-value">${finishedSceneScore}</span></div>
      <div class="stat"><span class="stat-label">Time bonus</span><span class="stat-value">+${timeBonus}</span></div>
      <div class="stat"><span class="stat-label">Best streak</span><span class="stat-value">${state.bestStreak}</span></div>
      <div class="stat"><span class="stat-label">Total score</span><span class="stat-value">${state.score}</span></div>
    </div>
    <div class="big-actions">
      ${isLast ? '' : `<button class="btn-primary" data-act="next">Next scene →</button>`}
      <button data-act="replay">Replay scene</button>
      <button data-act="menu">All scenes</button>
    </div>`);
  updateHud();
}

function timeUp() {
  if (state.screen !== 'playing') return;
  state.screen = 'timeup';
  state.revealed = true;
  playTimeUp();
  const left = remainingDiffs().length;
  showOverlay(`
    <h2>Out of time</h2>
    <p class="lede">${left} difference${left === 1 ? '' : 's'} stayed hidden in ${scene().name}.
      The teal rings show where they were — study them, then hunt again.</p>
    <div class="result-grid">
      <div class="stat"><span class="stat-label">Found</span><span class="stat-value">${state.found.size} / ${scene().differences.length}</span></div>
      <div class="stat"><span class="stat-label">Scene score</span><span class="stat-value">${state.sceneScore}</span></div>
      <div class="stat"><span class="stat-label">Misclicks</span><span class="stat-value">${state.misclicks}</span></div>
    </div>
    <div class="big-actions">
      <button class="btn-primary" data-act="replay">Hunt again</button>
      <button data-act="menu">All scenes</button>
    </div>`);
  updateHud();
}

// ---------------------------------------------------------------- overlays
function showOverlay(html) {
  $('overlay-card').innerHTML = html;
  $('overlay').classList.remove('hidden');
  for (const btn of $('overlay-card').querySelectorAll('[data-act]')) {
    btn.addEventListener('click', () => overlayAction(btn.dataset.act, btn));
  }
}
function hideOverlay() { $('overlay').classList.add('hidden'); }

function overlayAction(act, btn) {
  unlockAudio();
  playUiClick();
  if (act === 'scene') startScene(Number(btn.dataset.scene));
  else if (act === 'next') startScene(state.sceneIndex + 1, { keepScore: true });
  else if (act === 'replay') startScene(state.sceneIndex);
  else if (act === 'menu') showTitle();
  else if (act === 'resume') { state.screen = 'playing'; hideOverlay(); updateHud(); }
  else if (act === 'difficulty') {
    state.difficulty = btn.dataset.difficulty;
    save.difficulty = state.difficulty;
    persist();
    showTitle();
  }
}

function showTitle() {
  state.screen = 'title';
  paintBasePanels();
  const cards = SCENES.map((s, i) => {
    const locked = i >= save.unlocked && !state.shotMode;
    const best = save.bestScene[s.id];
    return `<button class="scene-card ${locked ? 'locked' : ''}" data-act="scene" data-scene="${i}" ${locked ? 'disabled' : ''}>
      <canvas width="300" height="230" data-thumb="${i}"></canvas>
      <div class="sc-body">
        <div class="sc-name">${i + 1}. ${s.short}</div>
        <div class="sc-meta">${s.differences.length} differences · ${formatClock(s.seconds * difficulty().timeScale)}<br>${locked ? 'Clear the scene before to unlock.' : s.tagline}</div>
        ${best ? `<div class="sc-best">Best ${best}</div>` : ''}
      </div>
    </button>`;
  }).join('');
  const diffs = Object.values(DIFFICULTIES).map((d) =>
    `<button class="diff-btn" data-act="difficulty" data-difficulty="${d.id}"
       aria-pressed="${state.difficulty === d.id}" title="${d.blurb}">${d.label}</button>`).join('');
  showOverlay(`
    <h2><span class="glow-a">Twin</span> <span class="glow-b">Lanterns</span></h2>
    <p class="lede">Two pictures, painted twice — but never quite the same. Find every
      difference before the clock runs out. ${TOTAL_DIFFERENCES} changes hide across four scenes.</p>
    <div class="scene-grid">${cards}</div>
    <div class="difficulty-row"><span class="diff-label">Difficulty</span>${diffs}</div>
    <p class="lede" style="font-size:13px;margin-bottom:0">Click either picture where they differ.
      Misclicks cost time. Streaks multiply your score.</p>`);
  for (const thumb of $('overlay-card').querySelectorAll('[data-thumb]')) {
    const ctx = thumb.getContext('2d');
    ctx.save();
    ctx.scale(0.5, 0.5);
    SCENES[Number(thumb.dataset.thumb)].draw(ctx, new Set());
    ctx.restore();
  }
  updateHud();
}

function showHelp() {
  const was = state.screen;
  state.screen = 'help';
  showOverlay(`
    <h2>How to hunt</h2>
    <ul class="help-list">
      <li><b>Click</b> either picture where the two differ. A ring marks each find on both panels; the counter shows how many still hide.</li>
      <li><b>Streaks</b> multiply your score — chained finds are worth more. A misclick resets the streak and costs seconds.</li>
      <li><b>Hint</b> (<kbd>H</kbd>) pulses a ring around one hidden difference, for a few points.</li>
      <li><b>Lens</b> (<kbd>Z</kbd>) magnifies wherever your mouse rests — handy for the last stubborn details.</li>
      <li><b>Keyboard:</b> <kbd>←↑↓→</kbd> move the crosshair, <kbd>Tab</kbd> switches panel, <kbd>Enter</kbd> marks, <kbd>P</kbd> pauses, <kbd>M</kbd> mutes, <kbd>1</kbd>–<kbd>4</kbd> pick a scene.</li>
      <li>Clear a scene to unlock the next. Finish all four for the full ${TOTAL_DIFFERENCES}.</li>
    </ul>
    <div class="big-actions"><button class="btn-primary" data-act="${was === 'playing' || was === 'paused' ? 'resume' : 'menu'}">Back</button></div>`);
}

function showPause() {
  if (state.screen !== 'playing') return;
  state.screen = 'paused';
  showOverlay(`
    <h2>Paused</h2>
    <p class="lede">${scene().name} — ${remainingDiffs().length} still hiding, ${formatClock(state.secondsLeft)} left.</p>
    <div class="big-actions">
      <button class="btn-primary" data-act="resume">Keep hunting</button>
      <button data-act="replay">Restart scene</button>
      <button data-act="menu">All scenes</button>
    </div>`);
  updateHud();
}

// ---------------------------------------------------------------- render
function drawMarker(ctx, d, now, revealed = false) {
  const age = now - (state.foundAt.get(d.id) || 0);
  const pop = age < 450 ? 1 + Math.sin((age / 450) * Math.PI) * 0.45 : 1;
  const r = Math.max(18, d.r * 0.9) * pop;
  ctx.save();
  ctx.lineWidth = 6.5;
  ctx.strokeStyle = 'rgba(16,10,32,0.75)';
  ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3.6;
  ctx.strokeStyle = revealed ? '#2fd4c4' : '#ffb340';
  if (revealed) ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  if (!revealed) {
    ctx.fillStyle = '#ffb340';
    ctx.beginPath(); ctx.arc(d.x, d.y - r, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(16,10,32,0.8)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPanel(panel, now) {
  const ctx = panelCtx[panel];
  ctx.save();
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  if (state.shake[panel] > 0.01) {
    const s = state.shake[panel] * 5;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  ctx.drawImage(baseCanvases[panel], 0, 0);

  for (const d of scene().differences) {
    if (state.found.has(d.id)) drawMarker(ctx, d, now);
    else if (state.revealed) drawMarker(ctx, d, now, true);
  }

  if (state.hint && now < state.hint.until) {
    const d = scene().differences.find((x) => x.id === state.hint.id);
    if (d && !state.found.has(d.id)) {
      const t = (now % 900) / 900;
      for (const phase of [0, 0.5]) {
        const p = (t + phase) % 1;
        ctx.strokeStyle = `rgba(47,212,196,${(0.85 * (1 - p)).toFixed(2)})`;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 20 + p * 44, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(47,212,196,0.9)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 6]);
      ctx.beginPath(); ctx.arc(d.x, d.y, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  for (const m of state.marks) {
    if (m.panel !== panel || now > m.until) continue;
    const a = Math.max(0, (m.until - now) / 750);
    ctx.strokeStyle = `rgba(255,70,95,${a.toFixed(2)})`;
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 11, m.y - 11); ctx.lineTo(m.x + 11, m.y + 11);
    ctx.moveTo(m.x + 11, m.y - 11); ctx.lineTo(m.x - 11, m.y + 11);
    ctx.stroke();
  }

  state.particles = state.particles.filter((p) => now - p.born < p.life);
  for (const p of state.particles) {
    if (p.panel !== panel) continue;
    const t = (now - p.born) / 1000;
    const a = 1 - (now - p.born) / p.life;
    ctx.globalAlpha = Math.max(0, a);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * t, p.y + p.vy * t + 130 * t * t, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (state.lens && state.mouse && state.mouse.panel === panel && state.screen === 'playing') {
    const { x, y } = state.mouse;
    const R = 82, zoom = 2.15;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#0e0a1e';
    ctx.fillRect(x - R, y - R, R * 2, R * 2);
    ctx.drawImage(baseCanvases[panel],
      x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
      x - R, y - R, R * 2, R * 2);
    for (const d of scene().differences) {
      if (!state.found.has(d.id)) continue;
      const mx = x + (d.x - x) * zoom, my = y + (d.y - y) * zoom;
      ctx.strokeStyle = '#ffb340';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(mx, my, Math.max(17, d.r * 0.82) * zoom, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = '#f7e3b0';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(16,10,32,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, y, R + 2.6, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(247,227,176,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y);
    ctx.moveTo(x, y - 9); ctx.lineTo(x, y + 9);
    ctx.stroke();
  }

  if (state.cursor.visible && state.cursor.panel === panel && state.screen === 'playing') {
    const { x, y } = state.cursor;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(16,10,32,0.85)';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(x - 24, y); ctx.lineTo(x - 8, y);
    ctx.moveTo(x + 8, y); ctx.lineTo(x + 24, y);
    ctx.moveTo(x, y - 24); ctx.lineTo(x, y - 8);
    ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 24);
    ctx.stroke();
    ctx.strokeStyle = '#ffb340';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 24, y); ctx.lineTo(x - 8, y);
    ctx.moveTo(x + 8, y); ctx.lineTo(x + 24, y);
    ctx.moveTo(x, y - 24); ctx.lineTo(x, y - 8);
    ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 24);
    ctx.stroke();
  }
  ctx.restore();
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.screen === 'playing' && !state.shotMode) {
    state.secondsLeft = Math.max(0, state.secondsLeft - dt);
    const whole = Math.ceil(state.secondsLeft);
    if (whole <= 10 && whole !== state.lastTickSecond && whole > 0) {
      state.lastTickSecond = whole;
      playTick();
    }
    updateHud();
    if (state.secondsLeft <= 0) timeUp();
  }
  state.shake = state.shake.map((s) => s * Math.pow(0.0018, dt));
  drawPanel(0, now);
  drawPanel(1, now);
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- input
function panelPoint(event, panel) {
  const rect = panels[panel].getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}
panels.forEach((canvas, panel) => {
  canvas.addEventListener('pointerdown', (event) => {
    const p = panelPoint(event, panel);
    state.cursor = { panel, x: p.x, y: p.y, visible: false };
    markAt(panel, p.x, p.y);
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = panelPoint(event, panel);
    state.mouse = { panel, x: p.x, y: p.y };
  });
  canvas.addEventListener('pointerleave', () => { state.mouse = null; });
});

$('btn-hint').addEventListener('click', useHint);
$('btn-lens').addEventListener('click', () => {
  state.lens = !state.lens;
  toast(state.lens ? 'Lens on — hover a picture to magnify' : 'Lens off');
  updateHud();
});
$('btn-pause').addEventListener('click', () => {
  if (state.screen === 'playing') showPause();
  else if (state.screen === 'paused') overlayAction('resume');
});
$('btn-help').addEventListener('click', showHelp);
$('btn-mute').addEventListener('click', toggleMute);
$('btn-menu').addEventListener('click', showTitle);

function toggleMute() {
  setMuted(!isMuted());
  save.muted = isMuted();
  persist();
  updateHud();
}

window.addEventListener('keydown', (event) => {
  const key = event.key;
  unlockAudio();
  if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
    event.preventDefault();
    const step = event.shiftKey ? 4 : 15;
    state.cursor.visible = true;
    if (key === 'ArrowLeft') state.cursor.x = Math.max(8, state.cursor.x - step);
    if (key === 'ArrowRight') state.cursor.x = Math.min(PANEL_W - 8, state.cursor.x + step);
    if (key === 'ArrowUp') state.cursor.y = Math.max(8, state.cursor.y - step);
    if (key === 'ArrowDown') state.cursor.y = Math.min(PANEL_H - 8, state.cursor.y + step);
  } else if (key === 'Tab' && state.screen === 'playing') {
    event.preventDefault();
    state.cursor.panel = 1 - state.cursor.panel;
    state.cursor.visible = true;
  } else if ((key === 'Enter' || key === ' ') && state.screen === 'playing') {
    event.preventDefault();
    markAt(state.cursor.panel, state.cursor.x, state.cursor.y);
  } else if (key === 'h' || key === 'H') useHint();
  else if (key === 'z' || key === 'Z') { state.lens = !state.lens; updateHud(); }
  else if (key === 'm' || key === 'M') toggleMute();
  else if (key === 'p' || key === 'P') {
    if (state.screen === 'playing') showPause();
    else if (state.screen === 'paused') overlayAction('resume');
  } else if (key === '?') showHelp();
  else if (key === 'Escape') {
    if (state.screen === 'playing' || state.screen === 'paused') showPause();
    else showTitle();
  } else if (['1', '2', '3', '4'].includes(key) && state.screen === 'title') {
    const index = Number(key) - 1;
    if (index < save.unlocked) startScene(index);
  }
});

// ---------------------------------------------------------------- boot
function applyShot(preset) {
  state.shotMode = true;
  state.difficulty = preset.difficulty;
  save.unlocked = SCENES.length;
  startScene(preset.scene);
  state.found = new Set(preset.found);
  const now = performance.now();
  preset.found.forEach((id, i) => state.foundAt.set(id, now - 900 - i * 120));
  state.secondsLeft = preset.secondsLeft;
  state.score = preset.score;
  state.sceneScore = 0;
  state.streak = preset.streak;
  state.hintsLeft = preset.hintsLeft;
  if (preset.hintOn) state.hint = { id: preset.hintOn, until: now + 60000 };
  if (preset.toast) toast(preset.toast);
  if (preset.title) showTitle();
  updateHud();
}

paintBasePanels();
const shot = readShotPreset(window.location.search);
if (shot) applyShot(shot.preset);
else showTitle();
updateHud();
requestAnimationFrame(frame);

// A small handle for automated playtests; harmless in normal play.
window.__twinLanterns = {
  state: () => ({
    screen: state.screen,
    scene: scene().id,
    found: [...state.found],
    remaining: remainingDiffs().length,
    score: state.score + state.sceneScore,
    secondsLeft: state.secondsLeft,
    hintsLeft: state.hintsLeft,
    misclicks: state.misclicks,
  }),
  differences: () => scene().differences.map((d) => ({ ...d })),
  startScene,
  markAt,
  useHint,
  showTitle,
  setSeconds: (s) => { state.secondsLeft = s; },
};
