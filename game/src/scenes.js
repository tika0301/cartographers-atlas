// scenes.js — the six atlas plates, drawn procedurally on canvas.
// No image assets: every harbor, cabin and night market is shapes, gradients
// and a seeded scatter of stars/leaves/waves, identical on both plates
// except for the planted differences from differences.js. Each painter
// receives `copy` (false = Plate I original, true = Plate II with the
// changes) and `t` (seconds, for gentle water/star animation that is the
// same on both plates, so motion never gives a difference away).
//
// Coordinates are scene space: 1000 wide, 750 tall, origin top-left.

/** Deterministic pseudo-random stream so both plates scatter identically. */
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, 750);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1000, 750);
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** Soft radial glow (lamps, sun, moon) centered at x,y. */
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Puffy cartoon cloud from overlapping ellipses. */
function cloud(ctx, x, y, scale, color) {
  ellipse(ctx, x, y, 62 * scale, 24 * scale, color);
  ellipse(ctx, x - 38 * scale, y + 8 * scale, 40 * scale, 18 * scale, color);
  ellipse(ctx, x + 42 * scale, y + 8 * scale, 44 * scale, 19 * scale, color);
  ellipse(ctx, x + 4 * scale, y - 16 * scale, 38 * scale, 22 * scale, color);
}

/** Four-point sparkle star. */
function sparkle(ctx, x, y, r, color) {
  poly(ctx, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
    [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], color);
}

/** Scatter of small round stars in a sky band, same on both plates. */
function starfield(ctx, seed, count, maxY, color = 'rgba(255,246,214,0.9)') {
  const rand = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * 1000;
    const y = rand() * maxY;
    circle(ctx, x, y, 1.4 + rand() * 2.2, color);
  }
}

/** Layered pine tree: trunk plus three shrinking triangles. */
function pine(ctx, x, baseY, h, color, trunk = '#4a3220') {
  rect(ctx, x - h * 0.035, baseY - h * 0.16, h * 0.07, h * 0.16, trunk);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1);
    const top = baseY - h * (0.42 + i * 0.26);
    poly(ctx, [[x - w / 2, top + h * 0.34], [x + w / 2, top + h * 0.34], [x, top]], color);
  }
}

/** Simple gull: two arcs for wings. */
function gull(ctx, x, y, scale, color = '#fff7e6') {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 16 * scale, y, 16 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 16 * scale, y, 16 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

/** Lit window with cross frame. */
function windowPane(ctx, x, y, w, h, litColor, frame = '#3a2a1c') {
  rect(ctx, x - 3, y - 3, w + 6, h + 6, frame);
  rect(ctx, x, y, w, h, litColor);
  line(ctx, x + w / 2, y, x + w / 2, y + h, frame, 3);
  line(ctx, x, y + h / 2, x + w, y + h / 2, frame, 3);
}

/** Wooden barrel with two dark hoops. */
function barrel(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 10, '#8a5a33');
  rect(ctx, x, y + h * 0.18, w, 6, '#5d3b1f');
  rect(ctx, x, y + h * 0.74, w, 6, '#5d3b1f');
  line(ctx, x + w / 2, y + 4, x + w / 2, y + h - 4, 'rgba(0,0,0,0.18)', 3);
}

/** Hanging paper lantern with ribs and a tassel. */
function lantern(ctx, x, y, r, color, glowColor) {
  if (glowColor) glow(ctx, x, y, r * 2.6, glowColor);
  ellipse(ctx, x, y, r, r * 0.86, color);
  ctx.strokeStyle = 'rgba(90,40,10,0.35)';
  ctx.lineWidth = 2;
  for (const f of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, r * Math.abs(f) || 2), r * 0.86, 0, 0, Math.PI * 2);
    if (f !== 0) ctx.stroke();
  }
  rect(ctx, x - r * 0.34, y - r * 0.98, r * 0.68, 7, '#7a3b12');
  rect(ctx, x - r * 0.34, y + r * 0.86, r * 0.68, 7, '#7a3b12');
  line(ctx, x, y + r * 0.93, x, y + r * 1.35, '#c0392b', 4);
}

// ---------------------------------------------------------------------------
// Plate 1 — Harbor at Dusk (8 differences)
// ---------------------------------------------------------------------------
function paintHarbor(ctx, copy, t) {
  skyGradient(ctx, [[0, '#3b2d63'], [0.38, '#b44a6e'], [0.62, '#f08a4b'], [0.72, '#ffc46b']]);
  glow(ctx, 430, 470, 260, 'rgba(255,180,90,0.55)');
  circle(ctx, 430, 478, 62, '#ffd98a'); // low sun
  cloud(ctx, 820, 92, 0.9, 'rgba(90,50,90,0.75)');
  cloud(ctx, 560, 150, 0.7, 'rgba(120,60,95,0.7)');
  // Difference: a cloud drifted right in the copy.
  cloud(ctx, copy ? 292 : 150, 104, 1.05, 'rgba(70,42,84,0.85)');
  // Gulls; difference: the lead gull is missing in the copy.
  gull(ctx, 640, 150, 0.9);
  gull(ctx, 676, 176, 0.7);
  if (!copy) gull(ctx, 726, 118, 1.1);
  gull(ctx, 782, 162, 0.65);
  // Distant headland + harbor town silhouette.
  poly(ctx, [[0, 500], [180, 430], [360, 492], [560, 448], [760, 500], [1000, 462], [1000, 540], [0, 540]], '#4a2f52');
  for (const [hx, hw, hh] of [[452, 74, 62], [536, 62, 48], [608, 84, 70]]) {
    rect(ctx, hx, 500 - hh, hw, hh, '#5d3a5e');
    poly(ctx, [[hx - 6, 500 - hh], [hx + hw + 6, 500 - hh], [hx + hw / 2, 500 - hh - 30]], '#3c2645');
  }
  windowPane(ctx, 472, 466, 22, 26, '#ffd98a');
  // Difference: this window is dark in the copy.
  windowPane(ctx, 506, 440, 24, 28, copy ? '#2c2138' : '#ffe6a3');
  windowPane(ctx, 640, 462, 22, 26, '#ffd98a');
  windowPane(ctx, 560, 470, 20, 24, '#ffcf7d');
  // Sea.
  const sea = ctx.createLinearGradient(0, 520, 0, 750);
  sea.addColorStop(0, '#7a4a72');
  sea.addColorStop(0.35, '#4a3a6e');
  sea.addColorStop(1, '#232c52');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 520, 1000, 230);
  // Sun glitter path + gentle wave dashes (identical on both plates).
  const rand = seeded(41);
  for (let i = 0; i < 46; i++) {
    const y = 532 + rand() * 200;
    const spread = 30 + (y - 520) * 0.55;
    const x = 430 + (rand() - 0.5) * 2 * spread + Math.sin(t * 1.4 + i) * 4;
    line(ctx, x - 14 - rand() * 22, y, x + 14 + rand() * 22, y, 'rgba(255,205,120,0.5)', 3);
  }
  for (let i = 0; i < 30; i++) {
    const x = rand() * 1000;
    const y = 536 + rand() * 196;
    line(ctx, x, y, x + 26 + rand() * 30, y, 'rgba(190,200,255,0.28)', 3);
  }
  // Great sailboat, left of center.
  poly(ctx, [[238, 548], [446, 548], [408, 596], [272, 596]], '#6e3b2a'); // hull
  rect(ctx, 238, 538, 208, 12, '#8a5a33');
  line(ctx, 322, 540, 322, 252, '#3a2a1c', 7); // mast
  poly(ctx, [[330, 262], [330, 530], [436, 530]], '#f6ead2'); // mainsail
  poly(ctx, [[314, 286], [314, 530], [232, 530]], '#e8d5b5'); // jib
  // Difference: the sail stripe changes color in the copy.
  poly(ctx, [[330, 352], [330, 404], [392, 404], [362, 352]], copy ? '#1f8a8a' : '#c0392b');
  poly(ctx, [[322, 252], [372, 266], [322, 282]], '#f2c94c'); // pennant
  circle(ctx, 300, 570, 9, '#ffd98a');
  circle(ctx, 352, 570, 9, '#ffd98a');
  // Little boat with a flag; difference: flag missing in the copy.
  poly(ctx, [[612, 540], [772, 540], [736, 580], [644, 580]], '#2e5e6e');
  rect(ctx, 612, 532, 160, 10, '#8a5a33');
  line(ctx, 694, 532, 694, 452, '#3a2a1c', 6);
  poly(ctx, [[700, 462], [700, 528], [756, 528]], '#f0e2c8');
  if (!copy) poly(ctx, [[694, 452], [740, 464], [694, 478]], '#e4572e');
  // Buoy; difference: repainted in the copy.
  ellipse(ctx, 596, 628, 34, 10, 'rgba(0,0,0,0.25)');
  poly(ctx, [[574, 626], [618, 626], [606, 588], [586, 588]], copy ? '#f2c94c' : '#d64541');
  rect(ctx, 580, 604, 32, 9, '#f6ead2');
  circle(ctx, 596, 584, 7, '#f6ead2');
  // Lighthouse on its pier, right edge.
  poly(ctx, [[806, 750], [1000, 750], [1000, 560], [880, 540], [824, 640]], '#33284a');
  poly(ctx, [[862, 540], [916, 540], [906, 300], [872, 300]], '#f0e6d2');
  poly(ctx, [[866, 470], [913, 470], [910, 410], [869, 410]], '#c0392b');
  poly(ctx, [[870, 356], [908, 356], [906, 306], [872, 306]], '#c0392b');
  rect(ctx, 858, 282, 62, 12, '#3a2a1c');
  // Difference: lamp lit in the original, dark in the copy.
  if (!copy) {
    glow(ctx, 888, 252, 120, 'rgba(255,220,130,0.65)');
    poly(ctx, [[888, 252], [560, 176], [560, 300]], 'rgba(255,226,150,0.20)');
  }
  rect(ctx, 868, 228, 42, 54, '#3a2a1c');
  rect(ctx, 874, 234, 30, 42, copy ? '#241d33' : '#ffe9a8');
  poly(ctx, [[860, 228], [918, 228], [889, 192]], '#8e2f26');
  windowPane(ctx, 880, 492, 20, 26, '#ffd98a');
  // Foreground dock with crates and barrels.
  poly(ctx, [[0, 750], [0, 664], [420, 636], [470, 750]], '#4a3220');
  for (let i = 0; i < 6; i++) line(ctx, 8 + i * 72, 668 - i * 4, 40 + i * 72, 748, 'rgba(0,0,0,0.3)', 4);
  rect(ctx, 196, 600, 74, 62, '#7a4f2a');
  line(ctx, 196, 600, 270, 662, 'rgba(0,0,0,0.35)', 5);
  line(ctx, 270, 600, 196, 662, 'rgba(0,0,0,0.35)', 5);
  rect(ctx, 282, 618, 58, 48, '#8a5a33');
  // Difference: one barrel is missing in the copy.
  if (!copy) barrel(ctx, 118, 606, 60, 88);
  barrel(ctx, 52, 622, 54, 78);
  // Rope coil + lantern post on the dock.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(352, 692, 40, 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, 404, 640, 404, 520, '#3a2a1c', 8);
  lantern(ctx, 404, 500, 24, '#ffb84d', 'rgba(255,180,80,0.5)');
}

// ---------------------------------------------------------------------------
// Plate 2 — Cabin in the Pines (6 differences)
// ---------------------------------------------------------------------------
function paintCabin(ctx, copy, t) {
  skyGradient(ctx, [[0, '#2c4a7c'], [0.45, '#7fb2d9'], [0.72, '#f6d9a8'], [1, '#f9e8c0']]);
  glow(ctx, 168, 150, 170, 'rgba(255,230,170,0.6)');
  circle(ctx, 168, 150, 44, '#fff3cf');
  cloud(ctx, 700, 110, 1.0, 'rgba(255,255,255,0.85)');
  cloud(ctx, 430, 76, 0.7, 'rgba(255,255,255,0.7)');
  gull(ctx, 560, 170, 0.8, '#33506e');
  gull(ctx, 616, 196, 0.6, '#33506e');
  // Snowy mountain ridge.
  poly(ctx, [[0, 420], [190, 220], [330, 360], [520, 190], [700, 350], [860, 240], [1000, 400], [1000, 520], [0, 520]], '#6d8fb3');
  poly(ctx, [[150, 268], [190, 220], [232, 270], [206, 258], [190, 278], [172, 256]], '#ffffff');
  poly(ctx, [[474, 242], [520, 190], [568, 244], [540, 230], [520, 252], [498, 228]], '#ffffff');
  poly(ctx, [[826, 282], [860, 240], [896, 284], [872, 272], [858, 290], [844, 270]], '#ffffff');
  // Back treeline.
  const rand = seeded(7);
  for (let x = 10; x < 1000; x += 46) pine(ctx, x + rand() * 18, 528, 130 + rand() * 70, '#2e5e4e');
  // Meadow.
  const meadow = ctx.createLinearGradient(0, 500, 0, 750);
  meadow.addColorStop(0, '#7fae5a');
  meadow.addColorStop(1, '#4e7d3a');
  ctx.fillStyle = meadow;
  ctx.fillRect(0, 500, 1000, 250);
  ellipse(ctx, 500, 520, 560, 46, '#8fbc66');
  // Winding path to the cabin door.
  poly(ctx, [[486, 750], [540, 750], [522, 606], [498, 606]], '#d9c69a');
  for (let i = 0; i < 5; i++) ellipse(ctx, 512, 640 + i * 26, 20 - i * 2, 7, '#c3ab7c');
  // Cabin body, roof, chimney.
  rect(ctx, 372, 428, 268, 178, '#8a5a33');
  for (let i = 0; i < 6; i++) line(ctx, 372, 456 + i * 28, 640, 456 + i * 28, 'rgba(0,0,0,0.22)', 4);
  poly(ctx, [[344, 436], [668, 436], [506, 318]], '#6e3b2a');
  poly(ctx, [[344, 436], [668, 436], [640, 408], [372, 408]], '#7d4630');
  rect(ctx, 588, 300, 44, 92, '#9a9a92');
  rect(ctx, 582, 292, 56, 14, '#6e6e66');
  // Difference: chimney smoke missing in the copy.
  if (!copy) {
    circle(ctx, 612, 268, 18, 'rgba(255,255,255,0.85)');
    circle(ctx, 630, 232, 24, 'rgba(255,255,255,0.7)');
    circle(ctx, 656, 192, 30, 'rgba(255,255,255,0.5)');
    circle(ctx, 688, 152, 36, 'rgba(255,255,255,0.35)');
  }
  // Door, porch, lantern; difference: lantern color.
  rect(ctx, 486, 500, 56, 106, '#5d3b1f');
  circle(ctx, 530, 556, 5, '#f2c94c');
  rect(ctx, 452, 488, 128, 12, '#6e3b2a');
  line(ctx, 586, 488, 586, 498, '#3a2a1c', 4);
  lantern(ctx, 586, 524, 20, copy ? '#6ee7ff' : '#ffb84d', copy ? 'rgba(110,231,255,0.45)' : 'rgba(255,180,80,0.5)');
  // Windows; difference: curtain color on the left window.
  windowPane(ctx, 404, 468, 52, 58, copy ? '#b388ff' : '#ffd98a');
  poly(ctx, [[404, 468], [430, 468], [404, 512]], copy ? '#7e57c2' : '#e4572e');
  poly(ctx, [[456, 468], [430, 468], [456, 512]], copy ? '#7e57c2' : '#e4572e');
  windowPane(ctx, 566, 468, 44, 52, '#ffe6a3');
  circle(ctx, 506, 392, 20, '#ffd98a'); // round attic window
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(506, 392, 20, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, 486, 392, 526, 392, '#3a2a1c', 4);
  // Woodpile beside the cabin.
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4 - (row === 2 ? 1 : 0); i++) {
      circle(ctx, 676 + i * 34 + row * 8, 584 - row * 30, 16, '#a9713f');
      circle(ctx, 676 + i * 34 + row * 8, 584 - row * 30, 9, '#c98f52');
    }
  }
  // Fence running right; difference: one post is shorter in the copy.
  for (let i = 0; i < 5; i++) {
    const fx = 736 + i * 56;
    const postH = copy && i === 1 ? 44 : 84;
    rect(ctx, fx, 628 - postH, 12, postH, '#7a4f2a');
    poly(ctx, [[fx - 2, 628 - postH], [fx + 14, 628 - postH], [fx + 6, 612 - postH]], '#7a4f2a');
  }
  line(ctx, 730, 566, 972, 556, '#8a5a33', 8);
  line(ctx, 730, 600, 972, 592, '#8a5a33', 8);
  // Foreground pines framing the scene; owl difference on the left pine.
  pine(ctx, 96, 740, 470, '#24503f');
  pine(ctx, 196, 750, 330, '#2e5e4e');
  pine(ctx, 922, 750, 420, '#24503f');
  if (!copy) {
    ellipse(ctx, 148, 336, 24, 30, '#8a6a42');
    circle(ctx, 139, 324, 9, '#f6ead2');
    circle(ctx, 157, 324, 9, '#f6ead2');
    circle(ctx, 139, 325, 4, '#241a10');
    circle(ctx, 157, 325, 4, '#241a10');
    poly(ctx, [[143, 334], [153, 334], [148, 342]], '#e4572e');
    ellipse(ctx, 148, 352, 13, 16, '#c9a86a');
  }
  // Flowers, grass tufts, and the mushroom difference.
  const flowerRand = seeded(23);
  for (let i = 0; i < 42; i++) {
    const x = 30 + flowerRand() * 940;
    const y = 620 + flowerRand() * 118;
    circle(ctx, x, y, 4.5, ['#ff8fab', '#ffd94d', '#ffffff', '#c39bff'][i % 4]);
  }
  if (copy) {
    for (const [mx, my, s] of [[214, 664, 1], [248, 650, 1.25], [276, 670, 0.85]]) {
      rect(ctx, mx - 6 * s, my - 16 * s, 12 * s, 18 * s, '#f6ead2');
      ctx.fillStyle = '#d64541';
      ctx.beginPath();
      ctx.ellipse(mx, my - 16 * s, 22 * s, 14 * s, 0, Math.PI, 0);
      ctx.fill();
      circle(ctx, mx - 8 * s, my - 24 * s, 3.5 * s, '#ffffff');
      circle(ctx, mx + 7 * s, my - 20 * s, 3 * s, '#ffffff');
    }
  }
  // A deer grazing far right, same on both plates.
  ellipse(ctx, 856, 520, 34, 20, '#b07a45');
  line(ctx, 884, 510, 898, 478, '#b07a45', 11);
  ellipse(ctx, 902, 472, 13, 9, '#b07a45', -0.5);
  line(ctx, 906, 462, 916, 442, '#7a4f2a', 4);
  line(ctx, 900, 464, 894, 444, '#7a4f2a', 4);
  for (const lx of [836, 852, 868, 880]) line(ctx, lx, 534, lx, 566, '#9a6838', 6);
  circle(ctx, 846, 514, 5, '#f6ead2');
  circle(ctx, 866, 522, 4, '#f6ead2');
}

// ---------------------------------------------------------------------------
// Plate 3 — The Night Market (7 differences)
// ---------------------------------------------------------------------------
function marketStall(ctx, x, awningA, awningB, goods) {
  rect(ctx, x, 470, 230, 170, '#5d4030'); // counter block
  rect(ctx, x - 8, 456, 246, 18, '#7a4f2a');
  line(ctx, x + 12, 470, x + 12, 352, '#3a2a1c', 9);
  line(ctx, x + 218, 470, x + 218, 352, '#3a2a1c', 9);
  // Striped awning with scalloped edge.
  for (let i = 0; i < 6; i++) {
    poly(ctx, [[x - 18 + i * 44, 392], [x + 26 + i * 44, 392], [x + 14 + i * 44, 330], [x - 6 + i * 44, 330]],
      i % 2 === 0 ? awningA : awningB);
    ctx.fillStyle = i % 2 === 0 ? awningA : awningB;
    ctx.beginPath();
    ctx.arc(x + 4 + i * 44, 392, 22, 0, Math.PI);
    ctx.fill();
  }
  goods(ctx, x);
}

function paintMarket(ctx, copy, t) {
  skyGradient(ctx, [[0, '#141c3d'], [0.55, '#2a2a5e'], [0.8, '#4a2d63'], [1, '#5e3358']]);
  starfield(ctx, 99, 90, 320);
  // Crescent moon + the extra-star difference.
  glow(ctx, 120, 104, 110, 'rgba(255,240,190,0.4)');
  circle(ctx, 120, 104, 40, '#f7ead0');
  circle(ctx, 140, 92, 34, '#1c2450');
  sparkle(ctx, 300, 80, 12, '#ffe9a8');
  sparkle(ctx, 640, 64, 10, '#ffe9a8');
  if (copy) sparkle(ctx, 842, 96, 20, '#fff3b0');
  // Rooftop silhouettes behind the stalls.
  poly(ctx, [[0, 470], [0, 360], [90, 310], [190, 360], [300, 300], [420, 366], [540, 316], [660, 368], [790, 308], [900, 362], [1000, 330], [1000, 470]], '#232048');
  for (const [wx, wy] of [[70, 396], [240, 386], [470, 398], [700, 392], [880, 400], [350, 420], [590, 424]]) {
    windowPane(ctx, wx, wy, 20, 26, '#ffd98a', '#171233');
  }
  // String lights sagging across the top; one bulb missing in the copy.
  const bulbColors = ['#ffb84d', '#ff8fab', '#6ee7ff', '#ffd94d', '#b388ff'];
  for (let strand = 0; strand < 2; strand++) {
    const y0 = 150 + strand * 66;
    ctx.strokeStyle = 'rgba(10,8,30,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, y0 - 26);
    ctx.quadraticCurveTo(500, y0 + 78, 1010, y0 - 26);
    ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const f = i / 12;
      const bx = -10 + f * 1020;
      const by = (1 - f) * (1 - f) * (y0 - 26) + 2 * (1 - f) * f * (y0 + 78) + f * f * (y0 - 26);
      if (copy && strand === 0 && i === 1) continue; // difference: bulb out
      if (strand === 0 && i === 1) glow(ctx, bx, by + 14, 34, 'rgba(255,184,77,0.55)');
      line(ctx, bx, by, bx, by + 9, '#171233', 3);
      circle(ctx, bx, by + 16, 8, bulbColors[(i + strand * 2) % bulbColors.length]);
    }
  }
  // Great central lantern; difference: its color.
  line(ctx, 500, 196, 500, 214, '#171233', 4);
  lantern(ctx, 500, 258, 44, copy ? '#2ec4b6' : '#e4572e',
    copy ? 'rgba(46,196,182,0.5)' : 'rgba(255,140,80,0.55)');
  lantern(ctx, 316, 300, 26, '#f2c94c', 'rgba(255,200,80,0.45)');
  lantern(ctx, 688, 300, 26, '#ff8fab', 'rgba(255,140,170,0.45)');
  // Ground.
  rect(ctx, 0, 636, 1000, 114, '#2c2145');
  const cobble = seeded(55);
  for (let i = 0; i < 60; i++) {
    ellipse(ctx, cobble() * 1000, 648 + cobble() * 94, 22 + cobble() * 20, 7, 'rgba(255,255,255,0.05)');
  }
  glow(ctx, 500, 660, 420, 'rgba(255,170,90,0.16)');
  // Left stall — fruit; awning stripe difference.
  marketStall(ctx, 84, copy ? '#2e8b8b' : '#c0392b', '#f6ead2', (c, x) => {
    for (let i = 0; i < 7; i++) circle(c, x + 34 + i * 28, 440, 15, '#e4572e');
    for (let i = 0; i < 6; i++) circle(c, x + 48 + i * 28, 418, 14, '#f08a4b');
    for (let i = 0; i < 7; i++) circle(c, x + 34 + i * 28, 500, 14, '#c0392b');
    for (let i = 0; i < 7; i++) circle(c, x + 34 + i * 28, 552, 14, '#7fae5a');
  });
  // Middle stall — lanterns and pottery.
  marketStall(ctx, 386, '#6a4c93', '#f6ead2', (c, x) => {
    lantern(c, x + 44, 438, 20, '#ffb84d', null);
    lantern(c, x + 116, 438, 20, '#ff8fab', null);
    lantern(c, x + 188, 438, 20, '#6ee7ff', null);
    for (let i = 0; i < 4; i++) {
      ellipse(c, x + 40 + i * 52, 530, 20, 26, ['#2ec4b6', '#e4572e', '#f2c94c', '#6a4c93'][i]);
      rect(c, x + 32 + i * 52, 498, 16, 12, ['#2ec4b6', '#e4572e', '#f2c94c', '#6a4c93'][i]);
    }
  });
  // Right stall — fabrics; sign-mark difference hangs above it.
  marketStall(ctx, 688, '#1f8a8a', '#f6ead2', (c, x) => {
    const bolts = ['#e4572e', '#f2c94c', '#6a4c93', '#2ec4b6', '#ff8fab'];
    bolts.forEach((color, i) => {
      roundRect(c, x + 22 + i * 40, 414, 30, 92, 8, color);
      line(c, x + 22 + i * 40, 448, x + 52 + i * 40, 448, 'rgba(255,255,255,0.4)', 4);
    });
    for (let i = 0; i < 5; i++) circle(c, x + 36 + i * 42, 560, 16, bolts[i]);
  });
  line(ctx, 788, 352, 788, 384, '#171233', 4);
  roundRect(ctx, 752, 384, 72, 72, 10, '#f3e5c3');
  ctx.strokeStyle = '#7a3b12';
  ctx.lineWidth = 5;
  ctx.strokeRect(752, 384, 72, 72);
  if (copy) sparkle(ctx, 788, 420, 22, '#c0392b');
  else {
    circle(ctx, 788, 420, 17, '#e4572e');
    line(ctx, 788, 403, 788, 392, '#4e7d3a', 5);
    ellipse(ctx, 800, 396, 10, 5, '#7fae5a', -0.6);
  }
  // Crates in front; orange crate missing in the copy, cat on the left crate.
  rect(ctx, 596, 640, 96, 62, '#7a4f2a');
  line(ctx, 596, 640, 692, 702, 'rgba(0,0,0,0.35)', 5);
  line(ctx, 692, 640, 596, 702, 'rgba(0,0,0,0.35)', 5);
  if (!copy) {
    rect(ctx, 612, 578, 96, 62, '#8a5a33');
    for (let i = 0; i < 4; i++) circle(ctx, 632 + i * 24, 578, 14, '#f08a4b');
    for (let i = 0; i < 3; i++) circle(ctx, 644 + i * 24, 556, 13, '#e4572e');
  }
  rect(ctx, 306, 622, 104, 70, '#7a4f2a');
  line(ctx, 306, 622, 410, 692, 'rgba(0,0,0,0.35)', 5);
  line(ctx, 410, 622, 306, 692, 'rgba(0,0,0,0.35)', 5);
  if (!copy) {
    // The market cat, sitting tall with a curled tail.
    ellipse(ctx, 356, 596, 26, 30, '#3a3a4a');
    circle(ctx, 356, 556, 20, '#3a3a4a');
    poly(ctx, [[340, 544], [344, 524], [354, 540]], '#3a3a4a');
    poly(ctx, [[372, 544], [368, 524], [358, 540]], '#3a3a4a');
    circle(ctx, 349, 556, 3.4, '#ffd94d');
    circle(ctx, 363, 556, 3.4, '#ffd94d');
    ctx.strokeStyle = '#3a3a4a';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(392, 606, 22, Math.PI * 0.9, Math.PI * 1.9);
    ctx.stroke();
    ellipse(ctx, 356, 606, 15, 20, '#55556e');
  }
  barrel(ctx, 856, 628, 58, 84);
  barrel(ctx, 922, 644, 50, 70);
}

// ---------------------------------------------------------------------------
// Plate 4 — Observatory Hill (6 differences)
// ---------------------------------------------------------------------------
function paintObservatory(ctx, copy, t) {
  skyGradient(ctx, [[0, '#0d1430'], [0.6, '#1d2a57'], [0.85, '#33477d'], [1, '#46598c']]);
  starfield(ctx, 31, 150, 470);
  const twinkle = seeded(77);
  for (let i = 0; i < 14; i++) {
    sparkle(ctx, twinkle() * 1000, twinkle() * 380, 6 + twinkle() * 7, 'rgba(255,243,207,0.85)');
  }
  // Full moon, top right.
  glow(ctx, 884, 110, 130, 'rgba(230,238,255,0.4)');
  circle(ctx, 884, 110, 46, '#eef2ff');
  circle(ctx, 868, 96, 9, '#d5dcf2');
  circle(ctx, 898, 128, 7, '#d5dcf2');
  circle(ctx, 902, 92, 5, '#d5dcf2');
  // Difference: comet in the original only.
  if (!copy) {
    const tail = ctx.createLinearGradient(150, 196, 300, 108);
    tail.addColorStop(0, 'rgba(140,220,255,0)');
    tail.addColorStop(1, 'rgba(190,240,255,0.85)');
    ctx.fillStyle = tail;
    poly(ctx, [[150, 212], [292, 96], [306, 122], [176, 224]], tail);
    glow(ctx, 292, 110, 60, 'rgba(170,230,255,0.7)');
    circle(ctx, 292, 110, 13, '#eaf9ff');
  }
  // A little constellation; difference: one extra star joins it in the copy.
  const stars = [[612, 108], [656, 146], [700, 128], [742, 176], [716, 222]];
  ctx.strokeStyle = 'rgba(255,233,168,0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  stars.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  for (const [x, y] of stars) sparkle(ctx, x, y, 11, '#ffe9a8');
  if (copy) {
    line(ctx, 656, 146, 688, 168, 'rgba(255,233,168,0.45)', 2.5);
    sparkle(ctx, 688, 168, 14, '#fff3b0');
  }
  // Milky-way band.
  ctx.save();
  ctx.translate(430, 180);
  ctx.rotate(-0.42);
  const band = ctx.createLinearGradient(0, -70, 0, 70);
  band.addColorStop(0, 'rgba(200,215,255,0)');
  band.addColorStop(0.5, 'rgba(200,215,255,0.16)');
  band.addColorStop(1, 'rgba(200,215,255,0)');
  ctx.fillStyle = band;
  ctx.fillRect(-560, -70, 1120, 140);
  ctx.restore();
  // Rolling hill.
  poly(ctx, [[0, 750], [0, 560], [240, 492], [520, 452], [800, 500], [1000, 552], [1000, 750]], '#1e3a34');
  poly(ctx, [[0, 750], [0, 640], [320, 576], [680, 590], [1000, 648], [1000, 750]], '#16291f');
  // Observatory: stone drum, dome, slit, telescope.
  rect(ctx, 404, 452, 216, 150, '#8d8fa8');
  for (let i = 0; i < 4; i++) line(ctx, 404, 486 + i * 32, 620, 486 + i * 32, 'rgba(0,0,0,0.2)', 4);
  rect(ctx, 404, 452, 216, 14, '#6d6f88');
  ctx.fillStyle = '#c8ccdf';
  ctx.beginPath();
  ctx.arc(512, 452, 118, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,80,120,0.5)';
  ctx.lineWidth = 4;
  for (const f of [-0.66, -0.33, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(512, 452, Math.abs(f) * 118, 118, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  // Dome slit + telescope; difference: telescope angle.
  const aim = copy ? -0.52 : -0.92; // radians above horizontal
  poly(ctx, [[492, 452], [532, 452], [524, 342], [500, 342]], '#232c52');
  ctx.save();
  ctx.translate(566, 430);
  ctx.rotate(aim);
  roundRect(ctx, -16, -17, 190, 34, 14, '#b87333');
  roundRect(ctx, 150, -21, 34, 42, 8, '#8a5a33');
  circle(ctx, 184, 0, 15, '#bfe9ff');
  roundRect(ctx, -44, -10, 30, 20, 6, '#6e3b2a');
  ctx.restore();
  poly(ctx, [[540, 452], [592, 452], [566, 408]], '#4a4a5e'); // mount
  // Door + windows; difference: one window lit only in the copy.
  roundRect(ctx, 486, 516, 52, 86, 20, '#4a3220');
  circle(ctx, 526, 562, 5, '#f2c94c');
  windowPane(ctx, 498, 414, 28, 32, copy ? '#ffe6a3' : '#2c3350', '#4a4a5e');
  if (copy) glow(ctx, 512, 430, 56, 'rgba(255,220,130,0.5)');
  windowPane(ctx, 434, 496, 26, 32, '#ffd98a', '#4a4a5e');
  windowPane(ctx, 566, 496, 26, 32, '#ffd98a', '#4a4a5e');
  // Winding path with lamps; difference: nearest lamp color.
  poly(ctx, [[470, 750], [540, 750], [522, 606], [498, 606]], '#3d4a5e');
  const lamps = [[452, 640, 1], [420, 574, 0.8], [404, 522, 0.62]];
  lamps.forEach(([lx, ly, s], i) => {
    line(ctx, lx, ly, lx, ly - 74 * s, '#10182b', 7 * s);
    const isDiff = i === 0;
    const color = isDiff && copy ? '#6ee7ff' : '#ffb84d';
    lantern(ctx, lx, ly - 92 * s, 19 * s, color,
      isDiff && copy ? 'rgba(110,231,255,0.5)' : 'rgba(255,180,80,0.5)');
  });
  // Pines + fireflies.
  pine(ctx, 120, 700, 330, '#12261e');
  pine(ctx, 222, 716, 240, '#183528');
  pine(ctx, 896, 716, 300, '#12261e');
  pine(ctx, 800, 700, 200, '#183528');
  const flies = seeded(13);
  for (let i = 0; i < 26; i++) {
    const x = 60 + flies() * 880;
    const y = 520 + flies() * 200;
    const pulse = 0.45 + 0.4 * Math.sin(t * 2 + i * 1.7);
    circle(ctx, x, y, 3.2, `rgba(255,240,150,${pulse.toFixed(2)})`);
  }
  // Signpost; difference: arrow direction.
  line(ctx, 820, 686, 820, 566, '#5d3b1f', 11);
  const dir = copy ? -1 : 1;
  poly(ctx, [[820 - 58 * dir, 584], [820 + 40 * dir, 584], [820 + 66 * dir, 602], [820 + 40 * dir, 620], [820 - 58 * dir, 620]], '#8a5a33');
  sparkle(ctx, 820, 602, 11, '#f3e5c3');
  rect(ctx, 776, 632, 88, 26, '#7a4f2a');
  circle(ctx, 820, 645, 7, '#f3e5c3');
}

// ---------------------------------------------------------------------------
// Plate 5 — Autumn Park (7 differences)
// ---------------------------------------------------------------------------
function autumnTree(ctx, x, baseY, h, colors, seed) {
  line(ctx, x, baseY, x - h * 0.16, baseY - h * 0.52, '#5d3b1f', h * 0.055);
  line(ctx, x, baseY, x + h * 0.18, baseY - h * 0.56, '#5d3b1f', h * 0.05);
  line(ctx, x, baseY, x + h * 0.02, baseY - h * 0.62, '#5d3b1f', h * 0.06);
  const rand = seeded(seed);
  for (let i = 0; i < 26; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = rand() * h * 0.3;
    const cx = x + Math.cos(angle) * dist;
    const cy = baseY - h * 0.72 + Math.sin(angle) * dist * 0.72;
    circle(ctx, cx, cy, h * (0.1 + rand() * 0.09), colors[i % colors.length]);
  }
}

function paintPark(ctx, copy, t) {
  skyGradient(ctx, [[0, '#8ec9e8'], [0.5, '#cdeaf5'], [0.78, '#fdeecb'], [1, '#fdeecb']]);
  glow(ctx, 886, 104, 150, 'rgba(255,240,180,0.7)');
  circle(ctx, 886, 104, 42, '#fff3b0');
  cloud(ctx, 240, 92, 1.0, 'rgba(255,255,255,0.95)');
  cloud(ctx, 560, 140, 0.75, 'rgba(255,255,255,0.85)');
  // Kite; difference: its color.
  const kiteColor = copy ? '#2ec4b6' : '#e4572e';
  poly(ctx, [[762, 74], [806, 128], [762, 196], [718, 128]], kiteColor);
  poly(ctx, [[762, 74], [806, 128], [762, 128]], 'rgba(255,255,255,0.35)');
  line(ctx, 718, 128, 806, 128, 'rgba(0,0,0,0.25)', 3);
  line(ctx, 762, 74, 762, 196, 'rgba(0,0,0,0.25)', 3);
  ctx.strokeStyle = 'rgba(60,50,40,0.7)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(762, 196);
  ctx.quadraticCurveTo(724, 268, 664, 330);
  ctx.quadraticCurveTo(620, 376, 596, 440);
  ctx.stroke();
  for (const [bx, by, c] of [[742, 238, '#f2c94c'], [700, 292, '#ff8fab'], [640, 352, '#6ee7ff']]) {
    poly(ctx, [[bx - 12, by], [bx, by - 8], [bx, by + 8]], c);
    poly(ctx, [[bx + 12, by], [bx, by - 8], [bx, by + 8]], c);
  }
  // Distant treeline + lawn.
  const rand = seeded(61);
  for (let x = 0; x < 1000; x += 58) {
    circle(ctx, x + rand() * 24, 428 + rand() * 22, 44 + rand() * 26,
      ['#e08a3c', '#c96f2e', '#d9a441', '#b85c38'][Math.floor(rand() * 4)]);
  }
  const lawn = ctx.createLinearGradient(0, 440, 0, 750);
  lawn.addColorStop(0, '#8fbc66');
  lawn.addColorStop(1, '#5e8f46');
  ctx.fillStyle = lawn;
  ctx.fillRect(0, 452, 1000, 298);
  // Curving path.
  poly(ctx, [[330, 750], [470, 750], [520, 560], [560, 470], [500, 462], [452, 556]], '#e6d3a8');
  // Pond bottom right with ducks; one duck missing in the copy.
  ellipse(ctx, 742, 648, 226, 76, '#7fc4d9');
  ellipse(ctx, 742, 640, 206, 64, '#9fd8e8');
  for (let i = 0; i < 12; i++) {
    const rx = 580 + rand() * 320;
    const ry = 606 + rand() * 78;
    line(ctx, rx, ry, rx + 30 + rand() * 26, ry, 'rgba(255,255,255,0.55)', 3);
  }
  const duck = (x, y, s) => {
    ellipse(ctx, x, y, 30 * s, 17 * s, '#f6ead2');
    circle(ctx, x + 26 * s, y - 16 * s, 12 * s, '#2e7d5b');
    poly(ctx, [[x + 36 * s, y - 18 * s], [x + 52 * s, y - 13 * s], [x + 36 * s, y - 9 * s]], '#f2a03d');
    poly(ctx, [[x - 28 * s, y - 6 * s], [x - 44 * s, y - 18 * s], [x - 20 * s, y + 4 * s]], '#e8d5b5');
    ellipse(ctx, x - 2 * s, y - 4 * s, 16 * s, 9 * s, '#d9c69a', -0.3);
  };
  duck(806, 612, 1);
  if (!copy) duck(640, 640, 0.9);
  duck(726, 676, 0.72);
  // Great oak left; difference: a patch of foliage turned green in the copy,
  // and the squirrel on its branch is missing in the copy.
  autumnTree(ctx, 168, 640, 470, ['#e08a3c', '#d96f2e', '#f0a848', '#c95c2e'], 5);
  if (copy) {
    circle(ctx, 112, 226, 52, '#6fae4e');
    circle(ctx, 164, 196, 44, '#7fbc5a');
    circle(ctx, 196, 252, 40, '#639c44');
  }
  if (!copy) {
    ellipse(ctx, 196, 458, 17, 23, '#a9713f');
    circle(ctx, 196, 428, 14, '#a9713f');
    poly(ctx, [[186, 418], [190, 402], [196, 416]], '#a9713f');
    poly(ctx, [[206, 418], [202, 402], [196, 416]], '#a9713f');
    ctx.strokeStyle = '#c98f52';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(226, 448, 24, Math.PI * 0.6, Math.PI * 1.75);
    ctx.stroke();
    circle(ctx, 191, 428, 3, '#241a10');
    circle(ctx, 201, 428, 3, '#241a10');
    ellipse(ctx, 196, 462, 10, 14, '#e8d5b5');
  }
  autumnTree(ctx, 946, 620, 380, ['#d9a441', '#e08a3c', '#c96f2e'], 9);
  autumnTree(ctx, 612, 540, 250, ['#e8a13c', '#d96f2e', '#f0b858'], 17);
  // Bench with slats; difference: a book appears on it in the copy.
  for (let i = 0; i < 3; i++) rect(ctx, 348, 520 + i * 20, 176, 13, '#8a5a33');
  rect(ctx, 348, 584, 176, 14, '#7a4f2a');
  rect(ctx, 360, 598, 12, 40, '#3a3a4a');
  rect(ctx, 500, 598, 12, 40, '#3a3a4a');
  line(ctx, 356, 584, 356, 520, '#3a3a4a', 8);
  line(ctx, 516, 584, 516, 520, '#3a3a4a', 8);
  if (copy) {
    roundRect(ctx, 404, 552, 50, 34, 4, '#6a4c93');
    rect(ctx, 410, 558, 38, 22, '#f6ead2');
    line(ctx, 429, 558, 429, 580, '#c9b48a', 3);
  }
  // Park lamp; difference: glow color.
  line(ctx, 540, 600, 540, 448, '#2e4a3a', 9);
  poly(ctx, [[514, 448], [566, 448], [540, 414]], '#2e4a3a');
  lantern(ctx, 540, 466, 21, copy ? '#ff8fab' : '#ffe6a3',
    copy ? 'rgba(255,140,170,0.5)' : 'rgba(255,220,130,0.45)');
  // Picnic blanket bottom right; difference: an apple missing in the copy.
  poly(ctx, [[772, 700], [946, 684], [972, 742], [796, 750]], '#d64541');
  poly(ctx, [[806, 697], [840, 694], [852, 748], [820, 750]], 'rgba(255,255,255,0.5)');
  poly(ctx, [[880, 690], [914, 688], [928, 744], [896, 746]], 'rgba(255,255,255,0.5)');
  roundRect(ctx, 862, 648, 66, 44, 8, '#a9713f');
  ctx.strokeStyle = '#7a4f2a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(895, 650, 26, Math.PI, 0);
  ctx.stroke();
  circle(ctx, 812, 690, 13, '#c0392b');
  line(ctx, 812, 678, 816, 668, '#4e7d3a', 4);
  if (!copy) {
    circle(ctx, 838, 654, 13, '#e4572e');
    line(ctx, 838, 642, 842, 632, '#4e7d3a', 4);
  }
  circle(ctx, 928, 706, 12, '#f2c94c');
  // Fallen leaves everywhere + a few drifting down (same on both plates).
  const leaves = seeded(43);
  const leafColors = ['#e08a3c', '#d96f2e', '#f2c94c', '#c95c2e'];
  for (let i = 0; i < 70; i++) {
    ellipse(ctx, leaves() * 1000, 560 + leaves() * 182, 8 + leaves() * 7, 4.5,
      leafColors[i % 4], leaves() * Math.PI);
  }
  for (let i = 0; i < 10; i++) {
    const lx = (leaves() * 1000 + t * (14 + i * 3)) % 1020 - 10;
    const ly = 180 + ((leaves() * 420 + t * 26) % 460);
    ellipse(ctx, lx, ly, 9, 5, leafColors[i % 4], t + i);
  }
}

// ---------------------------------------------------------------------------
// Plate 6 — Dawn on the Pier (6 differences)
// ---------------------------------------------------------------------------
function paintPier(ctx, copy, t) {
  skyGradient(ctx, [[0, '#5e7fb8'], [0.42, '#e8a37c'], [0.66, '#ffc98a'], [0.76, '#ffe3ae']]);
  glow(ctx, 500, 520, 300, 'rgba(255,205,130,0.65)');
  circle(ctx, 500, 528, 66, '#fff0c0'); // rising sun on the horizon
  cloud(ctx, 196, 130, 1.0, 'rgba(255,220,200,0.9)');
  cloud(ctx, 790, 96, 0.85, 'rgba(255,225,205,0.9)');
  cloud(ctx, 560, 210, 0.65, 'rgba(255,215,190,0.8)');
  gull(ctx, 330, 190, 0.9, '#5e4a52');
  gull(ctx, 700, 240, 0.75, '#5e4a52');
  gull(ctx, 752, 206, 0.6, '#5e4a52');
  // Far headland + tiny lighthouse.
  poly(ctx, [[0, 540], [0, 470], [180, 448], [330, 520], [330, 540]], '#6e5570');
  poly(ctx, [[118, 470], [146, 470], [141, 392], [123, 392]], '#f0e6d2');
  rect(ctx, 120, 424, 24, 18, '#c0392b');
  rect(ctx, 118, 376, 28, 18, '#3a2a1c');
  rect(ctx, 124, 380, 16, 12, '#ffe9a8');
  // Sea.
  const sea = ctx.createLinearGradient(0, 530, 0, 750);
  sea.addColorStop(0, '#d98a6e');
  sea.addColorStop(0.3, '#7d7fae');
  sea.addColorStop(1, '#3d4a7d');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 530, 1000, 220);
  const rand = seeded(29);
  for (let i = 0; i < 44; i++) {
    const y = 542 + rand() * 196;
    const spread = 36 + (y - 530) * 0.6;
    const x = 500 + (rand() - 0.5) * 2 * spread + Math.sin(t * 1.3 + i * 1.3) * 4;
    line(ctx, x - 16 - rand() * 24, y, x + 16 + rand() * 24, y, 'rgba(255,226,160,0.55)', 3);
  }
  // Moored boat right; difference: hull stripe color.
  poly(ctx, [[726, 520], [976, 520], [930, 574], [764, 574]], '#f0e6d2');
  poly(ctx, [[726, 520], [976, 520], [964, 544], [738, 544]], copy ? '#e4572e' : '#1f8a8a');
  rect(ctx, 800, 470, 96, 52, '#f6ead2');
  windowPane(ctx, 816, 482, 24, 24, '#7fc4d9', '#5d3b1f');
  windowPane(ctx, 852, 482, 24, 24, '#7fc4d9', '#5d3b1f');
  line(ctx, 770, 520, 770, 392, '#5d3b1f', 7);
  poly(ctx, [[776, 404], [776, 512], [852, 512]], 'rgba(246,234,210,0.92)');
  poly(ctx, [[770, 392], [818, 404], [770, 418]], '#f2c94c');
  ellipse(ctx, 850, 588, 130, 12, 'rgba(0,0,0,0.18)');
  // Small rowboat left.
  poly(ctx, [[84, 556], [286, 556], [246, 596], [120, 596]], '#8a5a33');
  rect(ctx, 84, 548, 202, 10, '#6e4630');
  line(ctx, 150, 548, 150, 470, '#5d3b1f', 6);
  lantern(ctx, 150, 452, 19, '#ffb84d', 'rgba(255,180,80,0.5)');
  ellipse(ctx, 186, 608, 104, 10, 'rgba(0,0,0,0.18)');
  // The pier itself: planks in perspective from bottom center.
  poly(ctx, [[196, 750], [804, 750], [640, 566], [360, 566]], '#7a5636');
  for (let i = 0; i <= 8; i++) {
    const f = i / 8;
    line(ctx, 196 + f * 608, 750, 360 + f * 280, 566, 'rgba(0,0,0,0.28)', 4);
  }
  for (let i = 0; i < 5; i++) {
    const f = i / 4;
    const y = 566 + f * f * 184;
    const half = 140 + f * 164;
    line(ctx, 500 - half, y, 500 + half, y, 'rgba(0,0,0,0.3)', 4);
  }
  // Posts with rope rails.
  for (const [px, py, s] of [[352, 600, 0.7], [300, 664, 0.9], [648, 600, 0.7], [700, 664, 0.9]]) {
    rect(ctx, px - 9 * s, py - 92 * s, 18 * s, 96 * s, '#5d3b1f');
    circle(ctx, px, py - 96 * s, 11 * s, '#6e4630');
  }
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(352, 536);
  ctx.quadraticCurveTo(326, 580, 300, 588);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(648, 536);
  ctx.quadraticCurveTo(674, 580, 700, 588);
  ctx.stroke();
  // Gull on the left post; difference: missing in the copy.
  if (!copy) {
    ellipse(ctx, 168, 448, 30, 20, '#ffffff');
    circle(ctx, 192, 428, 15, '#ffffff');
    poly(ctx, [[204, 424], [232, 432], [204, 438]], '#f2a03d');
    circle(ctx, 196, 426, 3.4, '#241a10');
    ellipse(ctx, 158, 444, 20, 12, '#d5dcf2', -0.35);
    poly(ctx, [[140, 442], [112, 430], [138, 458]], '#c3cde8');
    line(ctx, 162, 466, 162, 482, '#f2a03d', 5);
    line(ctx, 178, 466, 178, 482, '#f2a03d', 5);
  }
  rect(ctx, 152, 482, 34, 120, '#5d3b1f');
  circle(ctx, 169, 482, 20, '#6e4630');
  // Crates; difference: painted star missing in the copy.
  rect(ctx, 238, 556, 104, 88, '#8a5a33');
  line(ctx, 238, 556, 342, 644, 'rgba(0,0,0,0.35)', 5);
  line(ctx, 342, 556, 238, 644, 'rgba(0,0,0,0.35)', 5);
  if (!copy) sparkle(ctx, 290, 600, 24, '#f3e5c3');
  rect(ctx, 262, 496, 76, 62, '#7a4f2a');
  // Bait bucket; difference: its color. Second bucket gains a fish in copy.
  poly(ctx, [[414, 606], [492, 606], [482, 682], [424, 682]], copy ? '#2ec4b6' : '#d64541');
  ellipse(ctx, 453, 606, 39, 10, copy ? '#25a99b' : '#b83a36');
  ctx.strokeStyle = 'rgba(40,30,20,0.7)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(453, 606, 38, Math.PI, 0);
  ctx.stroke();
  poly(ctx, [[580, 618], [656, 618], [646, 690], [590, 690]], '#5e7fb8');
  ellipse(ctx, 618, 618, 38, 10, '#4a6a9e');
  if (copy) {
    // A fish tail flapping out of the copy bucket.
    poly(ctx, [[618, 618], [592, 578], [618, 592], [646, 576]], '#9fd8e8');
    ellipse(ctx, 618, 612, 17, 12, '#7fc4d9');
    circle(ctx, 610, 606, 3, '#241a10');
  }
  // Fishing rod leaning on the right rail; bobber difference in the water.
  line(ctx, 688, 668, 806, 452, '#4a3220', 6);
  circle(ctx, 700, 646, 11, '#8d8fa8');
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.5;
  const bobberX = copy ? 792 : 700;
  ctx.beginPath();
  ctx.moveTo(806, 452);
  ctx.quadraticCurveTo(830, 520, bobberX, 548);
  ctx.stroke();
  circle(ctx, bobberX, 552, 11, '#d64541');
  circle(ctx, bobberX, 546, 8, '#ffffff');
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(bobberX, 564, 30, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Coiled rope + lantern on the planks.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(560, 716, 46, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(560, 712, 30, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  lantern(ctx, 372, 700, 24, '#ffb84d', 'rgba(255,180,80,0.45)');
}

/** Plate ids in atlas order, for tooling that enumerates the artwork. */
export const PLATE_IDS = [
  'harbor-dusk', 'pine-cabin', 'night-market',
  'observatory', 'autumn-park', 'dawn-pier',
];

const PAINTERS = {
  'harbor-dusk': paintHarbor,
  'pine-cabin': paintCabin,
  'night-market': paintMarket,
  observatory: paintObservatory,
  'autumn-park': paintPark,
  'dawn-pier': paintPier,
};

/**
 * Paint one plate's scene. The caller sets up the transform so that scene
 * space (1000x750) maps into the plate rectangle and clips to it.
 */
export function paintScene(ctx, levelId, copy, tSeconds) {
  const painter = PAINTERS[levelId];
  if (!painter) throw new Error(`unknown plate: ${levelId}`);
  painter(ctx, copy, tSeconds);
}
