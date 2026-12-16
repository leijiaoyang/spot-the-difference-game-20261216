// Twin Lanterns — shared constants: panel geometry, difficulty table, scoring.
export const PANEL_W = 600;
export const PANEL_H = 460;

// A click counts when it lands within the difference's own radius plus this
// generous grace, so small details stay fair to hunt.
export const CLICK_GRACE = 16;

export const DIFFICULTIES = {
  gentle: {
    id: 'gentle', label: 'Gentle', blurb: 'Long clock, 5 hints, soft penalties',
    timeScale: 1.6, hints: 5, misclickSeconds: 3, hintCost: 40,
  },
  classic: {
    id: 'classic', label: 'Classic', blurb: 'The intended hunt: 3 hints',
    timeScale: 1.0, hints: 3, misclickSeconds: 5, hintCost: 75,
  },
  sharp: {
    id: 'sharp', label: 'Sharp Eyes', blurb: 'Short clock, 2 hints, steep penalties',
    timeScale: 0.72, hints: 2, misclickSeconds: 8, hintCost: 120,
  },
};

export const SCORE = {
  findBase: 100,          // per difference, before the streak multiplier
  streakStep: 0.25,       // each chained find adds this to the multiplier
  streakCap: 8,           // multiplier stops growing here (x3)
  misclickPoints: 25,
  secondBonus: 4,         // per second left when a scene is cleared
  perfectBonus: 250,      // cleared with no misclicks
};

export const STORAGE_KEY = 'twin-lanterns-v1';

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function streakMultiplier(streak) {
  return 1 + Math.min(streak, SCORE.streakCap) * SCORE.streakStep;
}
