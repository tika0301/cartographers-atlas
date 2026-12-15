// main.js — game state machine and animation loop for The Cartographer's
// Atlas. Opens straight into Plate 1, ready to play: no title screen, no
// loading, no network. Screenshot modes (?shot=1|2|3) stage a mid-game
// moment with some differences already marked, for the entry screenshots.

import { VIEW, SCORING, TIMING } from './config.js';
import {
  LEVELS, createPlateState, applyClick, remainingCount,
  nextHintDifference, scorePlate, starRating,
} from './differences.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import {
  unlockAudio, toggleMuted, isMuted,
  playClick, playFound, playWrong, playHint, playWin,
} from './audio.js';
import { loadProgress, saveProgress, recordPlateResult, completedCount } from './storage.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot'); // '1' | '2' | '3' | null

const progress = loadProgress();
if (progress.muted && !isMuted()) toggleMuted();

const game = {
  screen: 'play', // 'play' | 'win' | 'select'
  state: createPlateState(0),
  elapsedMs: 0,
  score: 0,
  hintsLeft: SCORING.hintsPerPlate,
  hint: null, // { differenceId, startedAt, until }
  wrongMark: null, // { plateIndex, x, y, until }
  foundAt: new Map(), // differenceId -> timestamp, for the ring pop
  message: null, // { text, tone, until }
  winStars: 0,
  muted: isMuted(),
  progress,
  completedPlates: completedCount(progress, LEVELS),
  animSeconds: 0,
};

let lastFrameAt = performance.now();
let timerRunning = false;

function announce(text) {
  statusLine.textContent = text;
}

function showMessage(text, tone = 'good') {
  game.message = { text, tone, until: performance.now() + TIMING.messageMs };
  announce(text);
}

function refreshScore() {
  game.score = scorePlate(game.state, game.elapsedMs, SCORING);
}

/** Start (or restart) a plate, clean: no marks, full hints, timer at zero. */
function startPlate(levelIndex) {
  game.state = createPlateState(levelIndex);
  game.screen = 'play';
  game.elapsedMs = 0;
  game.hintsLeft = SCORING.hintsPerPlate;
  game.hint = null;
  game.wrongMark = null;
  game.foundAt.clear();
  timerRunning = !shotMode;
  refreshScore();
  const level = LEVELS[levelIndex];
  showMessage(`${level.title} — find ${level.differences.length} differences.`);
}

function finishPlate() {
  timerRunning = false;
  refreshScore();
  game.winStars = starRating(game.state);
  const level = LEVELS[game.state.levelIndex];
  if (!shotMode) {
    recordPlateResult(progress, level.id, {
      score: game.score,
      elapsedMs: game.elapsedMs,
      stars: game.winStars,
    });
    game.completedPlates = completedCount(progress, LEVELS);
  }
  // A short beat to admire the last ring before the card appears.
  setTimeout(() => {
    if (remainingCount(game.state) === 0) game.screen = 'win';
  }, shotMode ? 0 : 900);
  playWin();
  showMessage(`Plate complete — ${level.title} charted!`);
}

function handlePlateClick(plateIndex, scene, canvasPoint) {
  unlockAudio();
  if (game.screen !== 'play') return;
  if (!timerRunning && !shotMode) timerRunning = true;
  const { outcome, difference } = applyClick(game.state, scene.x, scene.y);
  if (outcome === 'found' || outcome === 'complete') {
    game.foundAt.set(difference.id, performance.now());
    if (game.hint?.differenceId === difference.id) game.hint = null;
    playFound(game.state.foundIds.size);
    refreshScore();
    if (outcome === 'complete') finishPlate();
    else showMessage(`Found: ${difference.label}. ${remainingCount(game.state)} to go.`);
  } else if (outcome === 'already') {
    showMessage('That one is already marked — keep comparing.');
  } else {
    game.wrongMark = {
      plateIndex,
      x: canvasPoint.x,
      y: canvasPoint.y,
      until: performance.now() + TIMING.wrongMarkMs,
    };
    playWrong();
    refreshScore();
    showMessage(`No difference there — −${SCORING.wrongPenalty} points.`, 'bad');
  }
}

function useHint() {
  unlockAudio();
  if (game.screen !== 'play') return;
  if (game.hintsLeft <= 0) {
    showMessage('No hints left on this plate — trust your eyes.', 'bad');
    return;
  }
  const diff = nextHintDifference(game.state);
  if (!diff) return;
  game.hintsLeft -= 1;
  game.state.hintsUsed += 1;
  const now = performance.now();
  game.hint = { differenceId: diff.id, startedAt: now, until: now + TIMING.hintPulseMs };
  playHint();
  refreshScore();
  showMessage(`Hint: watch the pulsing ring (−${SCORING.hintCost}).`);
}

function toggleSound() {
  unlockAudio();
  game.muted = toggleMuted();
  progress.muted = game.muted;
  saveProgress(progress);
  if (!game.muted) playClick();
  showMessage(game.muted ? 'Sound off.' : 'Sound on.');
}

function handleButton(id) {
  unlockAudio();
  if (id.startsWith('level-')) {
    playClick();
    startPlate(Number(id.slice('level-'.length)));
    return;
  }
  switch (id) {
    case 'hint': useHint(); break;
    case 'restart': playClick(); startPlate(game.state.levelIndex); break;
    case 'select': playClick(); game.screen = 'select'; break;
    case 'close-select': playClick(); game.screen = remainingCount(game.state) === 0 ? 'win' : 'play'; break;
    case 'sound': toggleSound(); break;
    case 'next': {
      playClick();
      const next = game.state.levelIndex + 1;
      if (next < LEVELS.length) startPlate(next);
      else game.screen = 'select';
      break;
    }
    case 'replay': playClick(); startPlate(game.state.levelIndex); break;
    default: break;
  }
}

function handleKey(action) {
  if (action.startsWith('level-')) {
    unlockAudio();
    playClick();
    startPlate(Number(action.slice('level-'.length)));
  } else if (action === 'hint') useHint();
  else if (action === 'restart') { unlockAudio(); playClick(); startPlate(game.state.levelIndex); }
  else if (action === 'sound') toggleSound();
  else if (action === 'select') {
    unlockAudio();
    playClick();
    game.screen = game.screen === 'select'
      ? (remainingCount(game.state) === 0 ? 'win' : 'play')
      : 'select';
  } else if (action === 'next' && game.screen === 'win') handleButton('next');
}

/** Fit the canvas backing store to the window, keeping 1280x800 logical. */
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

// Pause the clock while the tab is hidden — no punishing a coffee break.
// lastFrameAt is reset on return so the hidden stretch never lands as dt.
document.addEventListener('visibilitychange', () => {
  lastFrameAt = performance.now();
});

function frame(now) {
  const dt = Math.min(100, now - lastFrameAt);
  lastFrameAt = now;
  game.animSeconds = shotMode ? 2.4 : now / 1000;
  if (timerRunning && game.screen === 'play') {
    game.elapsedMs += dt;
    if (game.state.foundIds.size > 0) refreshScore();
  }
  const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b1020';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(
    scale, 0, 0, scale,
    (canvas.width - VIEW.width * scale) / 2,
    (canvas.height - VIEW.height * scale) / 2,
  );
  drawGame(ctx, game, now);
  requestAnimationFrame(frame);
}

/**
 * Screenshot staging: ?shot=1 cover (Plate 1, 3 found, 5 left),
 * ?shot=2 night market with a hint pulsing, ?shot=3 the win card.
 * Real play always starts clean; only these URLs pre-mark differences.
 */
function stageShot() {
  if (shotMode === '1') {
    startPlate(0);
    for (const id of ['sail-stripe', 'dock-barrel', 'buoy']) game.state.foundIds.add(id);
    game.elapsedMs = 74_000;
    game.state.mistakes = 1;
    refreshScore();
    showMessage('Found: The buoy was repainted. 5 to go.');
  } else if (shotMode === '2') {
    startPlate(2);
    for (const id of ['market-cat', 'hanging-lantern']) game.state.foundIds.add(id);
    game.elapsedMs = 96_000;
    game.state.mistakes = 2;
    game.hintsLeft = SCORING.hintsPerPlate - 1;
    game.state.hintsUsed = 1;
    const now = performance.now();
    game.hint = { differenceId: 'awning-stripes', startedAt: now - 300, until: now + 60_000 };
    refreshScore();
    showMessage('Hint: watch the pulsing ring (−50).');
  } else if (shotMode === '3') {
    startPlate(3);
    for (const diff of LEVELS[3].differences) game.state.foundIds.add(diff.id);
    game.elapsedMs = 118_000;
    game.state.mistakes = 1;
    game.state.hintsUsed = 1;
    game.hintsLeft = SCORING.hintsPerPlate - 1;
    refreshScore();
    game.winStars = starRating(game.state);
    game.screen = 'win';
  }
}

attachInput(canvas, {
  onButton: handleButton,
  onPlateClick: handlePlateClick,
  onKey: handleKey,
});

if (shotMode) stageShot();
else startPlate(0);
requestAnimationFrame(frame);
