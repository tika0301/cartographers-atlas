// render.js — everything around the artwork: the atlas page, brass plate
// frames, HUD (counter, timer, score), found-difference rings, hint pulses,
// wrong-click marks, and the win / plate-select overlays. scenes.js paints
// the pictures themselves; this module frames them and talks to the player.

import { VIEW, PLATES, SCENE, PALETTE, formatClock, sceneToCanvas } from './config.js';
import { LEVELS, remainingCount } from './differences.js';
import { paintScene } from './scenes.js';

// Clickable regions rebuilt every frame; input.js hit-tests against these.
export const buttons = [];

function registerButton(id, x, y, w, h, label) {
  buttons.push({ id, x, y, w, h, label });
  return { x, y, w, h };
}

export function buttonAt(x, y) {
  return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ?? null;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawButton(ctx, id, x, y, w, h, label, { primary = false, disabled = false } = {}) {
  registerButton(id, x, y, w, h, label);
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fillStyle = disabled ? '#2a3350' : primary ? PALETTE.brass : '#232f52';
  ctx.fill();
  ctx.strokeStyle = disabled ? '#3a4568' : PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = disabled ? '#7d88a8' : primary ? '#241a00' : PALETTE.text;
  ctx.font = '600 19px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

/** Atlas page background: deep navy, faint contour lines, compass rose. */
function drawPage(ctx) {
  const g = ctx.createRadialGradient(640, 360, 120, 640, 400, 900);
  g.addColorStop(0, PALETTE.inkSoft);
  g.addColorStop(1, PALETTE.ink);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.strokeStyle = 'rgba(201,162,39,0.10)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(640, 800, 220 + i * 150, 90 + i * 62, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  // Compass rose, top-right corner ornament.
  ctx.save();
  ctx.translate(1218, 58);
  ctx.strokeStyle = 'rgba(201,162,39,0.55)';
  ctx.fillStyle = 'rgba(201,162,39,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const len = i % 2 === 0 ? 28 : 17;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - 0.13) * 6, Math.sin(a - 0.13) * 6);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.lineTo(Math.cos(a + 0.13) * 6, Math.sin(a + 0.13) * 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', 0, -38);
  ctx.restore();
}

function drawHeader(ctx, game) {
  const level = LEVELS[game.state.levelIndex];
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = '700 34px Georgia, "Times New Roman", serif';
  ctx.fillText("The Cartographer's Atlas", 36, 52);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('Spot the difference · six plates, each copied with a few quiet changes', 38, 80);

  // The counter: the heart of the HUD, impossible to miss.
  const left = remainingCount(game.state);
  const total = level.differences.length;
  const pillX = 470;
  const pillY = 96;
  const pillW = 340;
  const pillH = 52;
  roundRectPath(ctx, pillX, pillY, pillW, pillH, 26);
  const pg = ctx.createLinearGradient(pillX, pillY, pillX, pillY + pillH);
  pg.addColorStop(0, '#f7d774');
  pg.addColorStop(1, PALETTE.brass);
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.strokeStyle = '#7a5c00';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#2a1e00';
  ctx.textAlign = 'center';
  ctx.font = '700 27px Georgia, serif';
  const counterText = left === 0
    ? '✓ All differences found!'
    : `${left} difference${left === 1 ? '' : 's'} left`;
  ctx.fillText(counterText, pillX + pillW / 2, pillY + 36);
  // Found pips under the pill: one dot per difference, filled when found.
  const pipGap = 26;
  const pipStartX = 640 - ((total - 1) * pipGap) / 2;
  level.differences.forEach((diff, i) => {
    const found = game.state.foundIds.has(diff.id);
    ctx.beginPath();
    ctx.arc(pipStartX + i * pipGap, pillY + pillH + 7, 6, 0, Math.PI * 2);
    ctx.fillStyle = found ? PALETTE.marker : 'rgba(185,194,216,0.35)';
    ctx.fill();
    ctx.strokeStyle = found ? PALETTE.markerEdge : 'rgba(185,194,216,0.6)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    if (found) {
      ctx.strokeStyle = '#5c3d00';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(pipStartX + i * pipGap - 3.2, pillY + pillH + 7);
      ctx.lineTo(pipStartX + i * pipGap - 0.8, pillY + pillH + 9.6);
      ctx.lineTo(pipStartX + i * pipGap + 3.6, pillY + pillH + 3.8);
      ctx.stroke();
    }
  });

  // Plate title, left; timer/score/mistakes, right.
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 25px Georgia, serif';
  ctx.fillText(`${game.state.levelIndex + 1}. ${level.title}`, 36, 122);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(level.subtitle, 38, 146);

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 25px Georgia, serif';
  ctx.fillText(`⏱ ${formatClock(game.elapsedMs)}`, 1244, 122);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`Score ${game.score} · Mistakes ${game.state.mistakes}`, 1244, 146);
}

/** One framed plate: brass frame, scene artwork, label tab, markers. */
function drawPlate(ctx, game, plateIndex, now) {
  const plate = PLATES[plateIndex];
  const level = LEVELS[game.state.levelIndex];
  // Frame + drop shadow.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  roundRectPath(ctx, plate.x - 10, plate.y - 10, plate.w + 20, plate.h + 20, 14);
  ctx.fillStyle = '#8a6a1f';
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, plate.x - 10, plate.y - 10, plate.w + 20, plate.h + 20, 14);
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  roundRectPath(ctx, plate.x - 4, plate.y - 4, plate.w + 8, plate.h + 8, 10);
  ctx.strokeStyle = 'rgba(36,26,0,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Scene artwork, clipped to the plate.
  ctx.save();
  roundRectPath(ctx, plate.x, plate.y, plate.w, plate.h, 6);
  ctx.clip();
  ctx.translate(plate.x, plate.y);
  ctx.scale(plate.w / SCENE.width, plate.h / SCENE.height);
  paintScene(ctx, level.id, plateIndex === 1, game.animSeconds);
  ctx.restore();

  // Label tab.
  ctx.font = '700 14px Georgia, serif';
  const labelW = ctx.measureText(plate.label).width + 30;
  roundRectPath(ctx, plate.x + 14, plate.y + 12, labelW, 28, 14);
  ctx.fillStyle = 'rgba(16,24,43,0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,39,0.8)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = PALETTE.parchment;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plate.label, plate.x + 14 + labelW / 2, plate.y + 27);
  ctx.textBaseline = 'alphabetic';

  // Found-difference rings on both plates, with a pop when freshly found.
  for (const diff of level.differences) {
    if (!game.state.foundIds.has(diff.id)) continue;
    const c = sceneToCanvas(plate, diff.x, diff.y);
    const ringR = Math.max(26, diff.r * (plate.w / SCENE.width) * 0.82);
    const popAge = now - (game.foundAt.get(diff.id) ?? -Infinity);
    const pop = popAge < 450 ? 1 + 0.45 * (1 - popAge / 450) : 1;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(c.x, c.y, ringR * pop, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.marker;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(c.x, c.y, ringR * pop + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(122,77,0,0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    // Check badge at the ring's top-right.
    const bx = c.x + ringR * pop * 0.72;
    const by = c.y - ringR * pop * 0.72;
    ctx.beginPath();
    ctx.arc(bx, by, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#3f9e4d';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 6, by);
    ctx.lineTo(bx - 1.6, by + 4.6);
    ctx.lineTo(bx + 6.4, by - 4.6);
    ctx.stroke();
  }

  // Hint pulse: expanding dashed rings around one unfound difference.
  if (game.hint && now < game.hint.until) {
    const diff = level.differences.find((d) => d.id === game.hint.differenceId);
    if (diff && !game.state.foundIds.has(diff.id)) {
      const c = sceneToCanvas(plate, diff.x, diff.y);
      const baseR = Math.max(30, diff.r * (plate.w / SCENE.width) * 0.9);
      const phase = ((now - game.hint.startedAt) % 900) / 900;
      for (const offset of [0, 0.5]) {
        const f = (phase + offset) % 1;
        ctx.beginPath();
        ctx.arc(c.x, c.y, baseR * (0.55 + f * 0.75), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(110,231,255,${(0.95 * (1 - f)).toFixed(2)})`;
        ctx.lineWidth = 4;
        ctx.setLineDash([12, 9]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.beginPath();
      ctx.arc(c.x, c.y, baseR * 0.55, 0, Math.PI * 2);
      ctx.strokeStyle = PALETTE.hint;
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
  }

  // Wrong-click X, fading out.
  if (game.wrongMark && game.wrongMark.plateIndex === plateIndex && now < game.wrongMark.until) {
    const f = 1 - (game.wrongMark.until - now) / 650;
    const { x, y } = game.wrongMark;
    const s = 17;
    ctx.save();
    ctx.globalAlpha = 1 - f * 0.75;
    ctx.strokeStyle = PALETTE.wrong;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.moveTo(x - s, y - s);
    ctx.lineTo(x + s, y + s);
    ctx.moveTo(x + s, y - s);
    ctx.lineTo(x - s, y + s);
    ctx.stroke();
    ctx.restore();
  }
}

function drawFooter(ctx, game, now) {
  const hintsLeft = game.hintsLeft;
  drawButton(ctx, 'hint', 36, 648, 196, 52,
    hintsLeft > 0 ? `💡 Hint (${hintsLeft} left)` : '💡 No hints left',
    { disabled: hintsLeft <= 0 || game.screen !== 'play' });
  drawButton(ctx, 'restart', 248, 648, 168, 52, '↺ Restart');
  drawButton(ctx, 'select', 432, 648, 196, 52, '🗺 All plates');
  drawButton(ctx, 'sound', 644, 648, 168, 52, game.muted ? '🔇 Sound off' : '🔊 Sound on');

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click either picture where they differ', 1244, 672);
  ctx.fillText('Keys: H hint · R restart · 1–6 plate · M sound', 1244, 696);

  // Status message line (what just happened), fading with age.
  if (game.message && now < game.message.until) {
    const f = Math.min(1, (game.message.until - now) / 500);
    ctx.save();
    ctx.globalAlpha = f;
    ctx.textAlign = 'center';
    ctx.font = 'italic 600 21px Georgia, serif';
    ctx.fillStyle = game.message.tone === 'bad' ? '#ff9a9a' : PALETTE.parchment;
    ctx.fillText(game.message.text, 640, 748);
    ctx.restore();
  } else {
    ctx.textAlign = 'center';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillStyle = 'rgba(185,194,216,0.75)';
    ctx.fillText('Every plate hides its changes in plain sight — compare slowly, corner to corner.', 640, 748);
  }
  const done = game.completedPlates;
  ctx.textAlign = 'left';
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText(`Atlas progress: ${done} of ${LEVELS.length} plates completed`, 36, 748);
}

function drawStars(ctx, cx, cy, rating, size = 30) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2.1);
    ctx.save();
    ctx.translate(x, cy);
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const r = p % 2 === 0 ? size : size * 0.45;
      const a = -Math.PI / 2 + (p * Math.PI) / 5;
      if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = i < rating ? PALETTE.brassBright : 'rgba(120,110,90,0.4)';
    ctx.fill();
    ctx.strokeStyle = i < rating ? '#7a5c00' : 'rgba(120,110,90,0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}

/** Win overlay: parchment card over the finished plate. */
function drawWin(ctx, game) {
  ctx.fillStyle = 'rgba(10,14,28,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Gold sparkles drifting around the card — charted-plate confetti.
  const sparkleColors = ['#f2c94c', '#ffd94d', '#6ee7ff', '#ff8fab'];
  for (let i = 0; i < 42; i++) {
    const seed = i * 137.5;
    const x = (seed * 7.3) % VIEW.width;
    const y = ((seed * 3.1 + game.animSeconds * (18 + (i % 5) * 7)) % (VIEW.height + 40)) - 20;
    const r = 4 + (i % 4) * 2.2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(game.animSeconds * 0.9 + i);
    ctx.fillStyle = sparkleColors[i % sparkleColors.length];
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.3, -r * 0.3);
    ctx.lineTo(r, 0);
    ctx.lineTo(r * 0.3, r * 0.3);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.3, r * 0.3);
    ctx.lineTo(-r, 0);
    ctx.lineTo(-r * 0.3, -r * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  const cardX = 340;
  const cardY = 150;
  const cardW = 600;
  const cardH = 500;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  roundRectPath(ctx, cardX, cardY, cardW, cardH, 20);
  const g = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  g.addColorStop(0, '#f8ecd0');
  g.addColorStop(1, PALETTE.parchment);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, cardX + 12, cardY + 12, cardW - 24, cardH - 24, 14);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const level = LEVELS[game.state.levelIndex];
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a5c00';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('✦ PLATE COMPLETE ✦', 640, cardY + 58);
  ctx.fillStyle = '#2a2118';
  ctx.font = '700 42px Georgia, serif';
  ctx.fillText(level.title, 640, cardY + 112);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillStyle = '#6b5a3e';
  ctx.fillText(`All ${level.differences.length} differences found — the copy is exposed.`, 640, cardY + 144);
  drawStars(ctx, 640, cardY + 208, game.winStars, 32);

  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#3a2f1e';
  const rows = [
    ['Time', formatClock(game.elapsedMs)],
    ['Mistakes', String(game.state.mistakes)],
    ['Hints used', String(game.state.hintsUsed)],
    ['Score', String(game.score)],
  ];
  rows.forEach(([label, value], i) => {
    const y = cardY + 282 + i * 36;
    ctx.textAlign = 'left';
    ctx.fillText(label, cardX + 150, y);
    ctx.textAlign = 'right';
    ctx.font = '700 20px Georgia, serif';
    ctx.fillText(value, cardX + cardW - 150, y);
    ctx.font = '20px Georgia, serif';
    ctx.strokeStyle = 'rgba(122,92,0,0.3)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cardX + 150, y + 10);
    ctx.lineTo(cardX + cardW - 150, y + 10);
    ctx.stroke();
  });

  const isLast = game.state.levelIndex >= LEVELS.length - 1;
  drawButton(ctx, 'next', 440, cardY + cardH - 86, 190, 54,
    isLast ? '🗺 Atlas index' : 'Next plate →', { primary: true });
  drawButton(ctx, 'replay', 650, cardY + cardH - 86, 190, 54, '↺ Replay');
}

/** Plate-select overlay: six cards with completion stars and best scores. */
function drawSelect(ctx, game) {
  ctx.fillStyle = 'rgba(10,14,28,0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText('The Atlas Index', 640, 108);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('Choose a plate — every copy hides 5 to 8 quiet changes.', 640, 140);

  const cardW = 384;
  const cardH = 196;
  const gap = 28;
  const startX = (VIEW.width - (cardW * 3 + gap * 2)) / 2;
  const startY = 176;
  const skyTints = [
    ['#b44a6e', '#ffc46b'], ['#7fb2d9', '#f9e8c0'], ['#2a2a5e', '#5e3358'],
    ['#1d2a57', '#46598c'], ['#8ec9e8', '#fdeecb'], ['#e8a37c', '#ffe3ae'],
  ];
  LEVELS.forEach((level, i) => {
    const x = startX + (i % 3) * (cardW + gap);
    const y = startY + Math.floor(i / 3) * (cardH + gap);
    registerButton(`level-${i}`, x, y, cardW, cardH, level.title);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    roundRectPath(ctx, x, y, cardW, cardH, 16);
    const g = ctx.createLinearGradient(x, y, x, y + cardH);
    g.addColorStop(0, skyTints[i][0]);
    g.addColorStop(1, skyTints[i][1]);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    roundRectPath(ctx, x, y, cardW, cardH, 16);
    ctx.strokeStyle = i === game.state.levelIndex ? PALETTE.brassBright : 'rgba(201,162,39,0.55)';
    ctx.lineWidth = i === game.state.levelIndex ? 4 : 2;
    ctx.stroke();
    // Miniature of the actual plate artwork inside the card.
    ctx.save();
    roundRectPath(ctx, x + 16, y + 16, 168, 126, 8);
    ctx.clip();
    ctx.translate(x + 16, y + 16);
    ctx.scale(168 / SCENE.width, 126 / SCENE.height);
    paintScene(ctx, level.id, false, game.animSeconds);
    ctx.restore();
    roundRectPath(ctx, x + 16, y + 16, 168, 126, 8);
    ctx.strokeStyle = 'rgba(16,24,43,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(16,24,43,0.88)';
    roundRectPath(ctx, x + 196, y + 16, cardW - 212, 126, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(`PLATE ${i + 1}`, x + 212, y + 44);
    ctx.font = '700 21px Georgia, serif';
    ctx.fillText(level.title, x + 212, y + 74);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText(`${level.differences.length} differences`, x + 212, y + 102);
    const record = game.progress.plates[level.id];
    ctx.fillText(record?.completed ? `Best score ${record.bestScore}` : 'Not yet charted', x + 212, y + 126);

    if (record?.completed) {
      drawStars(ctx, x + cardW / 2, y + cardH - 28, record.bestStars ?? 1, 15);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#2e7d5b';
      ctx.font = '700 17px Georgia, serif';
      ctx.fillText('✓ charted', x + cardW - 18, y + cardH - 20);
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(42,33,24,0.75)';
      ctx.font = 'italic 16px Georgia, serif';
      ctx.fillText('click to open this plate', x + cardW / 2, y + cardH - 20);
    }
  });
  drawButton(ctx, 'close-select', 550, 648, 180, 52, '← Back');
}

/**
 * Draw the whole frame. `game` carries state from main.js; `now` is a
 * performance.now() timestamp used for pulses and fades.
 */
export function drawGame(ctx, game, now) {
  buttons.length = 0;
  drawPage(ctx);
  drawHeader(ctx, game);
  drawPlate(ctx, game, 0, now);
  drawPlate(ctx, game, 1, now);
  drawFooter(ctx, game, now);
  if (game.screen === 'win') drawWin(ctx, game);
  if (game.screen === 'select') drawSelect(ctx, game);
}
