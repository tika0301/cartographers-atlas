// storage.js — atlas progress in localStorage: which plates are finished,
// best score and best time per plate, and the sound preference. Every access
// is guarded so the game still plays where storage is unavailable
// (private windows, some file:// setups).

const KEY = 'cartographers-atlas-progress-v1';

const EMPTY = { plates: {}, muted: false };

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(EMPTY);
    const parsed = JSON.parse(raw);
    return { plates: parsed.plates ?? {}, muted: Boolean(parsed.muted) };
  } catch {
    return structuredClone(EMPTY);
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Progress simply will not persist; gameplay is unaffected.
  }
}

/**
 * Record a finished plate, keeping the best score and fastest time.
 * Returns the updated progress object (already saved).
 */
export function recordPlateResult(progress, levelId, { score, elapsedMs, stars }) {
  const previous = progress.plates[levelId] ?? {};
  progress.plates[levelId] = {
    completed: true,
    bestScore: Math.max(previous.bestScore ?? 0, score),
    bestMs: previous.bestMs === undefined ? elapsedMs : Math.min(previous.bestMs, elapsedMs),
    bestStars: Math.max(previous.bestStars ?? 0, stars),
  };
  saveProgress(progress);
  return progress;
}

/** How many of the atlas plates have been completed at least once. */
export function completedCount(progress, levels) {
  return levels.filter((level) => progress.plates[level.id]?.completed).length;
}
