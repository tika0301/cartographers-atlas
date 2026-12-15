// config.js — layout, palette and scoring constants for The Cartographer's Atlas.
// The whole game is drawn on one 1280x800 logical canvas and scaled to fit
// the window, so every coordinate in the other modules is in these units.

export const VIEW = { width: 1280, height: 800 };

// The two atlas plates. Scene artwork is authored in a 1000x750 space and
// mapped into whichever plate is being drawn, so a difference has one
// coordinate pair that works on both the left and the right picture.
export const PLATES = [
  { x: 36, y: 168, w: 592, h: 444, label: 'PLATE I · THE ORIGINAL' },
  { x: 652, y: 168, w: 592, h: 444, label: 'PLATE II · THE COPY' },
];
export const SCENE = { width: 1000, height: 750 };

export const PALETTE = {
  ink: '#10182b',        // deep atlas navy, page background
  inkSoft: '#1a2440',
  parchment: '#f3e5c3',
  parchmentDim: '#d9c69a',
  brass: '#c9a227',
  brassBright: '#f2c94c',
  marker: '#ffd94d',     // found-difference ring
  markerEdge: '#7a4d00',
  hint: '#6ee7ff',
  wrong: '#ff5a5a',
  text: '#f7ecd2',
  textDim: '#b9c2d8',
};

export const SCORING = {
  findPoints: 100,
  wrongPenalty: 25,
  hintCost: 50,
  hintsPerPlate: 3,
  // A plate finished inside par time earns up to this many bonus points,
  // shrinking linearly to zero at twice par.
  timeBonusMax: 300,
};

export const TIMING = {
  wrongMarkMs: 650,      // how long the red X lingers after a wrong click
  hintPulseMs: 2600,     // how long a hint ring pulses around its difference
  foundPopMs: 450,       // ring "pop" animation when a difference is found
  messageMs: 2400,       // status message lifetime in the footer
};

/** Format a millisecond duration as m:ss for the HUD timer. */
export function formatClock(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/** Convert a point in scene space (1000x750) to canvas space inside a plate. */
export function sceneToCanvas(plate, sx, sy) {
  return {
    x: plate.x + (sx / SCENE.width) * plate.w,
    y: plate.y + (sy / SCENE.height) * plate.h,
  };
}

/** Convert a canvas point back to scene space; null when outside the plate. */
export function canvasToScene(plate, cx, cy) {
  const sx = ((cx - plate.x) / plate.w) * SCENE.width;
  const sy = ((cy - plate.y) / plate.h) * SCENE.height;
  if (sx < 0 || sy < 0 || sx > SCENE.width || sy > SCENE.height) return null;
  return { x: sx, y: sy };
}
