// Twin Lanterns — staged screenshot presets (?shot=1..4).
// Each preset puts the real game into a mid-hunt state: several differences
// already ringed, several still hiding, the counter and clock on show.
export const SHOT_PRESETS = {
  // Cover: Night Market mid-hunt, 4 ringed, 6 still hiding, streak running.
  1: {
    scene: 0, difficulty: 'classic', found: ['lantern', 'sign', 'cat', 'hat'],
    secondsLeft: 118, score: 640, streak: 4, hintsLeft: 3, toast: 'Found it — the roof cat slipped away',
  },
  // The Fernery with a hint ring pulsing around a still-hidden difference.
  2: {
    scene: 2, difficulty: 'classic', found: ['sign', 'basket', 'can', 'frog', 'flowers'],
    secondsLeft: 96, score: 1180, streak: 2, hintsLeft: 2, hintOn: 'butterfly',
    toast: 'Hint — look inside the ring',
  },
  // Title / scene-select with all four scene cards.
  3: { title: true, scene: 0, difficulty: 'classic', found: [], secondsLeft: 170, score: 0, streak: 0, hintsLeft: 3 },
  // Mount Sable, the hard scene, clock running low.
  4: {
    scene: 3, difficulty: 'sharp', found: ['aurora', 'satellite', 'owl', 'campfire', 'cabin-window', 'telescope'],
    secondsLeft: 47, score: 2140, streak: 5, hintsLeft: 1, toast: 'Found it — the telescope swung higher',
  },
};

export function readShotPreset(search) {
  const params = new URLSearchParams(search);
  const n = Number(params.get('shot'));
  return SHOT_PRESETS[n] ? { n, preset: SHOT_PRESETS[n] } : null;
}
