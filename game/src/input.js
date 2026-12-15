// input.js — pointer and keyboard handling. Translates raw events into
// game actions: button presses, plate clicks in scene coordinates, and
// shortcut keys. All rules live in differences.js / main.js; this module
// only knows geometry (where the plates and buttons are).

import { VIEW, PLATES, canvasToScene } from './config.js';
import { buttonAt } from './render.js';

/**
 * Map a pointer event to logical canvas coordinates, undoing the CSS
 * scaling and letterboxing applied when the canvas was fitted to the window.
 */
export function pointerToCanvas(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
  const drawnW = VIEW.width * scale;
  const drawnH = VIEW.height * scale;
  const offsetX = rect.left + (rect.width - drawnW) / 2;
  const offsetY = rect.top + (rect.height - drawnH) / 2;
  return {
    x: (event.clientX - offsetX) / scale,
    y: (event.clientY - offsetY) / scale,
  };
}

/**
 * Classify a canvas-space click:
 *  - { type: 'button', id }          a HUD / overlay button
 *  - { type: 'plate', plateIndex, scene: {x,y}, canvas: {x,y} }
 *  - { type: 'none' }                letterbox or empty page
 * Buttons win over plates so overlay cards stay clickable.
 */
export function classifyClick(x, y) {
  const button = buttonAt(x, y);
  if (button) return { type: 'button', id: button.id };
  for (let plateIndex = 0; plateIndex < PLATES.length; plateIndex++) {
    const scene = canvasToScene(PLATES[plateIndex], x, y);
    if (scene) return { type: 'plate', plateIndex, scene, canvas: { x, y } };
  }
  return { type: 'none' };
}

/**
 * Wire pointer + keyboard events to the game's action handlers.
 * handlers: { onButton(id), onPlateClick(plateIndex, scene, canvas), onKey(action) }
 * Keyboard actions: 'hint' | 'restart' | 'sound' | 'select' | 'next' |
 * 'level-0'..'level-5'.
 */
export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const { x, y } = pointerToCanvas(canvas, event);
    const hit = classifyClick(x, y);
    if (hit.type === 'button') handlers.onButton(hit.id);
    else if (hit.type === 'plate') handlers.onPlateClick(hit.plateIndex, hit.scene, hit.canvas);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'h') handlers.onKey('hint');
    else if (key === 'r') handlers.onKey('restart');
    else if (key === 'm') handlers.onKey('sound');
    else if (key === 'l' || key === 'escape') handlers.onKey('select');
    else if (key === 'n' || key === 'enter' || key === ' ') {
      event.preventDefault();
      handlers.onKey('next');
    } else if (/^[1-6]$/.test(key)) handlers.onKey(`level-${Number(key) - 1}`);
  });
}
