// differences.js — the six atlas plates and every planted difference.
//
// Each difference lives at one scene-space point (1000x750) with a forgiving
// click radius. scenes.js draws Plate I as the original and Plate II with
// exactly these changes applied, so what the player sees and what the hit
// test accepts can never drift apart. Kinds: 'missing' (gone in the copy),
// 'extra' (only in the copy), 'color' (repainted), 'moved' (shifted),
// 'pattern' (detail changed). This module is pure logic — no DOM, no canvas —
// so it can be unit-tested headlessly with node.

export const LEVELS = [
  {
    id: 'harbor-dusk',
    title: 'Harbor at Dusk',
    subtitle: 'Plate 1 · the fishing fleet comes home',
    parSeconds: 150,
    differences: [
      { id: 'gull', x: 726, y: 118, r: 62, kind: 'missing', label: 'A gull has flown from the copy' },
      { id: 'lighthouse-lamp', x: 888, y: 252, r: 66, kind: 'color', label: 'The lighthouse lamp is dark in the copy' },
      { id: 'sail-stripe', x: 356, y: 378, r: 78, kind: 'color', label: 'The great sail changed its stripe' },
      { id: 'boat-flag', x: 706, y: 466, r: 60, kind: 'missing', label: 'The little boat lost its flag' },
      { id: 'dock-barrel', x: 148, y: 652, r: 66, kind: 'missing', label: 'A barrel rolled off the dock' },
      { id: 'harbor-window', x: 518, y: 452, r: 58, kind: 'color', label: 'One harbor window went dark' },
      { id: 'drift-cloud', x: 216, y: 104, r: 92, kind: 'moved', label: 'A cloud drifted across the copy' },
      { id: 'buoy', x: 596, y: 606, r: 58, kind: 'color', label: 'The buoy was repainted' },
    ],
  },
  {
    id: 'pine-cabin',
    title: 'Cabin in the Pines',
    subtitle: 'Plate 2 · first light over the treeline',
    parSeconds: 140,
    differences: [
      { id: 'chimney-smoke', x: 618, y: 238, r: 70, kind: 'missing', label: 'The chimney smoke vanished' },
      { id: 'cabin-window', x: 430, y: 497, r: 60, kind: 'color', label: 'The cabin curtains changed color' },
      { id: 'mushrooms', x: 238, y: 648, r: 62, kind: 'extra', label: 'Mushrooms sprouted in the copy' },
      { id: 'owl', x: 148, y: 330, r: 64, kind: 'missing', label: 'The owl left its branch' },
      { id: 'porch-lantern', x: 586, y: 524, r: 58, kind: 'color', label: 'The porch lantern burns a new color' },
      { id: 'fence-post', x: 806, y: 586, r: 62, kind: 'pattern', label: 'A fence post shrank in the copy' },
    ],
  },
  {
    id: 'night-market',
    title: 'The Night Market',
    subtitle: 'Plate 3 · lanterns, oranges and one cat',
    parSeconds: 165,
    differences: [
      { id: 'market-star', x: 842, y: 96, r: 60, kind: 'extra', label: 'A new star appeared over the market' },
      { id: 'hanging-lantern', x: 500, y: 258, r: 64, kind: 'color', label: 'The great lantern changed color' },
      { id: 'awning-stripes', x: 198, y: 364, r: 84, kind: 'pattern', label: 'The left awning was re-striped' },
      { id: 'orange-crate', x: 660, y: 612, r: 70, kind: 'missing', label: 'A crate of oranges is gone' },
      { id: 'market-cat', x: 356, y: 596, r: 62, kind: 'missing', label: 'The market cat wandered off' },
      { id: 'stall-sign', x: 788, y: 420, r: 62, kind: 'pattern', label: 'The stall sign shows a new mark' },
      { id: 'string-bulb', x: 78, y: 158, r: 58, kind: 'missing', label: 'One string bulb went out' },
    ],
  },
  {
    id: 'observatory',
    title: 'Observatory Hill',
    subtitle: 'Plate 4 · charting the quiet sky',
    parSeconds: 150,
    differences: [
      { id: 'comet', x: 268, y: 132, r: 84, kind: 'missing', label: 'The comet faded from the copy' },
      { id: 'constellation-star', x: 688, y: 168, r: 60, kind: 'extra', label: 'The constellation gained a star' },
      { id: 'dome-window', x: 512, y: 428, r: 58, kind: 'color', label: 'The observatory window lit up' },
      { id: 'telescope-angle', x: 660, y: 352, r: 84, kind: 'moved', label: 'The telescope swung to a new star' },
      { id: 'path-lamp', x: 452, y: 548, r: 58, kind: 'color', label: 'A path lamp changed its glow' },
      { id: 'signpost-arrow', x: 820, y: 610, r: 62, kind: 'pattern', label: 'The signpost now points the other way' },
    ],
  },
  {
    id: 'autumn-park',
    title: 'Autumn Park',
    subtitle: 'Plate 5 · kites, ducks and falling leaves',
    parSeconds: 165,
    differences: [
      { id: 'kite', x: 762, y: 128, r: 72, kind: 'color', label: 'The kite was repainted' },
      { id: 'pond-duck', x: 640, y: 626, r: 64, kind: 'missing', label: 'A duck paddled out of the copy' },
      { id: 'squirrel', x: 196, y: 452, r: 62, kind: 'missing', label: 'The squirrel left the oak' },
      { id: 'bench-book', x: 428, y: 574, r: 58, kind: 'extra', label: 'Someone left a book on the bench' },
      { id: 'oak-patch', x: 150, y: 238, r: 84, kind: 'color', label: 'Part of the oak turned early' },
      { id: 'picnic-apple', x: 836, y: 640, r: 60, kind: 'missing', label: 'An apple rolled off the blanket' },
      { id: 'park-lamp', x: 540, y: 466, r: 58, kind: 'color', label: 'The park lamp glows differently' },
    ],
  },
  {
    id: 'dawn-pier',
    title: 'Dawn on the Pier',
    subtitle: 'Plate 6 · the last plate in the atlas',
    parSeconds: 150,
    differences: [
      { id: 'pier-gull', x: 168, y: 430, r: 62, kind: 'missing', label: 'The gull left its post' },
      { id: 'bait-bucket', x: 452, y: 640, r: 62, kind: 'color', label: 'The bait bucket was repainted' },
      { id: 'bucket-fish', x: 618, y: 606, r: 60, kind: 'extra', label: 'A fish jumped into the copy bucket' },
      { id: 'bobber', x: 742, y: 540, r: 74, kind: 'moved', label: 'The bobber drifted downstream' },
      { id: 'crate-star', x: 300, y: 596, r: 60, kind: 'pattern', label: 'The crate lost its painted star' },
      { id: 'boat-stripe', x: 852, y: 532, r: 76, kind: 'color', label: 'The moored boat changed its stripe' },
    ],
  },
];

/** Fresh mutable state for one attempt at a plate. */
export function createPlateState(levelIndex) {
  const level = LEVELS[levelIndex];
  return {
    levelIndex,
    foundIds: new Set(),
    mistakes: 0,
    hintsUsed: 0,
    startedAt: null, // set by the game loop on first frame / first click
    finishedAt: null,
  };
}

/** How many differences are still hiding on this plate. */
export function remainingCount(state) {
  return LEVELS[state.levelIndex].differences.length - state.foundIds.size;
}

/**
 * The unfound difference whose click circle contains scene point (x, y),
 * nearest first; null when the click missed everything (or only re-clicked
 * a difference that is already marked).
 */
export function hitTestDifference(state, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of LEVELS[state.levelIndex].differences) {
    if (state.foundIds.has(diff.id)) continue;
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist <= diff.r && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

/** True when (x, y) lands on a difference that is already marked. */
export function isAlreadyFound(state, x, y) {
  return LEVELS[state.levelIndex].differences.some(
    (diff) => state.foundIds.has(diff.id) && Math.hypot(x - diff.x, y - diff.y) <= diff.r,
  );
}

/**
 * Apply one click in scene space. Returns { outcome, difference } where
 * outcome is 'found' | 'wrong' | 'already' | 'complete'. Mutates state:
 * a find marks the difference, a miss counts a mistake. Clicking an
 * already-marked ring is free — no penalty for admiring your work.
 */
export function applyClick(state, x, y) {
  const diff = hitTestDifference(state, x, y);
  if (diff) {
    state.foundIds.add(diff.id);
    return { outcome: remainingCount(state) === 0 ? 'complete' : 'found', difference: diff };
  }
  if (isAlreadyFound(state, x, y)) return { outcome: 'already', difference: null };
  state.mistakes += 1;
  return { outcome: 'wrong', difference: null };
}

/** Pick the next unfound difference for a hint (the one hiding longest). */
export function nextHintDifference(state) {
  return LEVELS[state.levelIndex].differences.find((diff) => !state.foundIds.has(diff.id)) ?? null;
}

/**
 * Score for a plate attempt: points per find, minus mistake and hint
 * penalties, plus a time bonus that fades between par and twice par.
 * Never negative.
 */
export function scorePlate(state, elapsedMs, scoring) {
  const level = LEVELS[state.levelIndex];
  const finds = state.foundIds.size * scoring.findPoints;
  const penalties = state.mistakes * scoring.wrongPenalty + state.hintsUsed * scoring.hintCost;
  const parMs = level.parSeconds * 1000;
  const timeRatio = Math.min(1, Math.max(0, (2 * parMs - elapsedMs) / parMs));
  const bonus = remainingCount(state) === 0 ? Math.round(scoring.timeBonusMax * timeRatio) : 0;
  return Math.max(0, finds - penalties + bonus);
}

/** Total differences planted across the whole atlas (40). */
export const TOTAL_DIFFERENCES = LEVELS.reduce(
  (sum, level) => sum + level.differences.length,
  0,
);

/** 1–3 star rating for a finished plate, from mistakes and hints used. */
export function starRating(state) {
  const faults = state.mistakes + state.hintsUsed * 2;
  if (faults <= 1) return 3;
  if (faults <= 5) return 2;
  return 1;
}
