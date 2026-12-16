'use strict';
/* Off by a Tide — procedural postcard scenes.
   Each scene draws print A or print B from one parameterized function;
   the variant flag toggles exactly seven details. Print space: 660x500. */

const INK = '#18334a', CORAL = '#f46c56', TEAL = '#168d87', YOLK = '#ffc44d';
const CREAM = '#fff8e2', PAPER = '#fff0ca', LAV = '#b7a6e8', PLUM = '#43305f';
const MINT = '#7fd8b2', PEACH = '#ffb08a', PINK = '#f7a8b8';

function shape(c, fill, lw) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  c.strokeStyle = INK; c.lineWidth = lw || 5; c.lineJoin = 'round'; c.lineCap = 'round';
  c.stroke();
}
function circ(c, x, y, r, fill, lw) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); shape(c, fill, lw); }
function ell(c, x, y, rx, ry, fill, lw, rot) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); shape(c, fill, lw);
}
function rr(c, x, y, w, h, r, fill, lw) {
  c.beginPath(); c.roundRect(x, y, w, h, r); shape(c, fill, lw);
}
function poly(c, pts, fill, lw) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); shape(c, fill, lw);
}
function seg(c, x1, y1, x2, y2, color, lw) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = color || INK; c.lineWidth = lw || 5; c.lineCap = 'round'; c.stroke();
}
function curve(c, x1, y1, cx, cy, x2, y2, color, lw) {
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2);
  c.strokeStyle = color || INK; c.lineWidth = lw || 5; c.lineCap = 'round'; c.stroke();
}
function label(c, text, x, y, size, color, font) {
  c.fillStyle = color || INK;
  c.font = '900 ' + size + 'px ' + (font || 'Georgia, serif');
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, x, y);
}
function star(c, x, y, r, fill, rot) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r, a = (rot || -Math.PI / 2) + i * Math.PI / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); shape(c, fill, 4);
}
function seeded(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function speckle(c, seed, n, color) {
  const rnd = seeded(seed); c.fillStyle = color;
  for (let i = 0; i < n; i++) { c.beginPath(); c.arc(rnd() * 660, rnd() * 500, 1.6, 0, 7); c.fill(); }
}
function waves(c, y, color, t, rows) {
  c.strokeStyle = color; c.lineWidth = 4; c.lineCap = 'round';
  for (let r = 0; r < (rows || 2); r++) {
    for (let x = 18 + (r % 2) * 34; x < 660; x += 68) {
      const bob = Math.sin(t * 1.6 + x * 0.05 + r) * 2;
      c.beginPath(); c.arc(x, y + r * 22 + bob, 17, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    }
  }
}
function pennant(c, x, y, w, h, fill, sway) {
  poly(c, [[x, y], [x + w, y], [x + w / 2 + sway, y + h]], fill, 4);
}
function signBoard(c, x, y, w, h, fill, text, size, textColor) {
  rr(c, x, y, w, h, 9, fill, 5);
  c.save(); c.strokeStyle = textColor || INK; c.lineWidth = 2.4; c.setLineDash([6, 5]);
  c.beginPath(); c.roundRect(x + 8, y + 8, w - 16, h - 16, 6); c.stroke(); c.restore();
  label(c, text, x + w / 2, y + h / 2 + 1, size, textColor);
}

/* ---------------- Scene 1: Crab Shack Cook-Off ---------------- */

function drawCrabShack(c, B, t) {
  const sky = c.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, '#ffe9b0'); sky.addColorStop(0.62, '#fff3d2'); sky.addColorStop(1, '#ffe0ae');
  c.fillStyle = sky; c.fillRect(0, 0, 660, 500);
  circ(c, 596, 66, 34, YOLK, 5);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + t * 0.05;
    seg(c, 596 + Math.cos(a) * 44, 66 + Math.sin(a) * 44, 596 + Math.cos(a) * 56, 66 + Math.sin(a) * 56, CORAL, 5);
  }
  c.fillStyle = TEAL; c.fillRect(0, 318, 660, 182);
  waves(c, 348, '#bfe8dd', t, 3);
  // boardwalk
  c.fillStyle = '#e8b07d'; c.fillRect(0, 446, 660, 54);
  seg(c, 0, 446, 660, 446, INK, 5);
  for (let x = 30; x < 660; x += 62) seg(c, x, 450, x - 10, 500, '#b97e4e', 4);

  // pennant line (count diff: 5 -> 4, the flag at x=205 is dropped)
  curve(c, 24, 26, 330, 78, 636, 26, INK, 3.5);
  const flagCols = [CORAL, TEAL, YOLK, PINK, TEAL];
  const flagX = [74, 178, 282, 386, 490];
  flagX.forEach((x, i) => {
    if (B && i === 1) return;
    const y = 40 + Math.sin((x / 660) * Math.PI) * 22;
    pennant(c, x, y, 46, 40, flagCols[i], Math.sin(t * 2.4 + i) * 3);
  });

  // stand back wall + posts
  rr(c, 122, 206, 416, 158, 6, CREAM, 5);
  for (let x = 150; x < 530; x += 38) seg(c, x, 212, x, 358, '#f0d9a8', 5);
  rr(c, 102, 188, 20, 262, 7, TEAL, 5);
  rr(c, 538, 188, 20, 262, 7, TEAL, 5);
  // menu board
  rr(c, 432, 222, 96, 104, 7, INK, 5);
  label(c, 'MENU', 480, 242, 19, YOLK);
  label(c, 'CLAW · 5', 480, 270, 16, CREAM, '"Trebuchet MS", sans-serif');
  label(c, 'PIE · 3', 480, 294, 16, CREAM, '"Trebuchet MS", sans-serif');
  label(c, 'TEA · 2', 480, 318, 16, CREAM, '"Trebuchet MS", sans-serif');
  // hanging sign (lettering diff)
  seg(c, 120, 206, 120, 224, INK, 4); seg(c, 206, 206, 206, 224, INK, 4);
  signBoard(c, 82, 224, 162, 58, YOLK, B ? 'HOT TEA' : 'HOT PIE', 27);
  star(c, 94, 253, 7, CORAL); star(c, 232, 253, 7, CORAL);
  // string of bulbs inside
  for (let i = 0; i < 7; i++) {
    const x = 268 + i * 34, y = 226 + Math.sin(i / 6 * Math.PI) * 12;
    circ(c, x, y, 7, i % 2 ? CORAL : YOLK, 3.5);
  }

  // awning with striped panels (pattern diff on one panel)
  c.save();
  c.beginPath();
  c.moveTo(72, 214); c.lineTo(96, 152); c.lineTo(564, 152); c.lineTo(588, 214);
  for (let x = 588; x > 72; x -= 43) c.arc(x - 21.5, 214, 21.5, 0, Math.PI, false);
  c.closePath(); c.clip();
  c.fillStyle = CREAM; c.fillRect(60, 140, 540, 100);
  for (let i = 0; i < 12; i++) {
    const x = 72 + i * 43;
    if (B && i === 7) {
      // scallop-patterned fabric panel, same footprint as the plain panel
      c.fillStyle = CREAM; c.fillRect(x, 140, 43, 100);
      for (let ry = 0; ry < 4; ry++) for (let rx = -1; rx < 3; rx++) {
        const sx = x + 11 + rx * 22 + (ry % 2) * 11, sy = 158 + ry * 17;
        c.beginPath(); c.arc(sx, sy, 10.5, 0, Math.PI);
        c.fillStyle = '#ffd9c4'; c.fill();
        c.strokeStyle = CORAL; c.lineWidth = 3.6; c.stroke();
        circ(c, sx, sy + 5, 2.2, INK, 0);
      }
    } else if (i % 2 === 0) { c.fillStyle = CORAL; c.fillRect(x, 140, 43, 100); }
  }
  c.restore();
  c.beginPath();
  c.moveTo(72, 214); c.lineTo(96, 152); c.lineTo(564, 152); c.lineTo(588, 214);
  for (let x = 588; x > 72; x -= 43) c.arc(x - 21.5, 214, 21.5, 0, Math.PI, false);
  c.closePath(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
  seg(c, 96, 152, 564, 152, INK, 6);

  // giant crab gripping the roof
  for (const s of [-1, 1]) {
    curve(c, 330 + s * 88, 122, 330 + s * 168, 128, 330 + s * 196, 178, CORAL, 17);
    curve(c, 330 + s * 88, 122, 330 + s * 168, 128, 330 + s * 196, 178, INK, 3);
    ell(c, 330 + s * 202, 190, 34, 27, CORAL, 5, s * 0.5);
    poly(c, [[330 + s * 196, 166], [330 + s * 240, 148], [330 + s * 222, 186]], CORAL, 5);
    for (let i = 0; i < 3; i++)
      curve(c, 330 + s * (70 + i * 22), 148, 330 + s * (120 + i * 30), 168, 330 + s * (128 + i * 34), 196, CORAL, 10);
  }
  ell(c, 330, 108, 108, 60, CORAL, 6);
  ell(c, 330, 128, 66, 34, '#ffd9c4', 4);
  for (const s of [-1, 1]) {
    seg(c, 330 + s * 34, 58, 330 + s * 40, 34, INK, 6);
    circ(c, 330 + s * 42, 28, 15, CREAM, 5);
    circ(c, 330 + s * 42, 30, 6.5, INK, 0);
    circ(c, 330 + s * 72, 112, 13, PINK, 0);
  }
  c.beginPath(); c.arc(330, 104, 26, Math.PI * 0.15, Math.PI * 0.85);
  c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
  for (let i = -2; i <= 2; i++) circ(c, 330 + i * 34, 66 + Math.abs(i) * 5, 5, '#d94f3d', 0);
  // bow tie (color diff)
  const bow = B ? TEAL : CORAL;
  poly(c, [[330, 156], [292, 138], [292, 174]], bow, 5);
  poly(c, [[330, 156], [368, 138], [368, 174]], bow, 5);
  circ(c, 330, 156, 10, YOLK, 4);

  // counter
  rr(c, 92, 344, 476, 26, 8, YOLK, 5);
  rr(c, 104, 370, 452, 82, 6, TEAL, 5);
  label(c, 'CRAB SHACK', 238, 398, 34, CREAM);
  label(c, '· COOK-OFF ·', 238, 430, 17, YOLK, '"Trebuchet MS", sans-serif');
  // cubbies + tip jar (position diff)
  rr(c, 428, 380, 56, 62, 5, '#0f6e69', 4);
  rr(c, 492, 380, 56, 62, 5, '#0f6e69', 4);
  const jarX = B ? 520 : 456;
  rr(c, jarX - 15, 398, 30, 38, 6, '#dff3ee', 4);
  circ(c, jarX - 6, 424, 6, YOLK, 3); circ(c, jarX + 7, 428, 6, YOLK, 3);
  label(c, 'TIPS', jarX, 390, 12, CREAM, '"Trebuchet MS", sans-serif');
  star(c, 388, 411, 15, YOLK);

  // pie under glass (addition diff: lemon slice)
  ell(c, 178, 342, 52, 10, INK, 0);
  ell(c, 178, 330, 44, 20, '#e8975a', 5);
  for (let i = -2; i <= 2; i++) seg(c, 178 + i * 16, 316, 178 + i * 16 - 8, 340, '#b96a35', 4);
  c.beginPath(); c.arc(178, 340, 56, Math.PI, 0);
  c.fillStyle = '#cfeef2aa'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4.5; c.stroke();
  circ(c, 178, 280, 8, CORAL, 4);
  if (B) {
    circ(c, 206, 306, 15, '#ffe873', 4);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      seg(c, 206, 306, 206 + Math.cos(a) * 13, 306 + Math.sin(a) * 13, '#e8b93c', 3);
    }
  }
  // squeeze bottles
  [[282, CORAL], [318, YOLK], [354, TEAL]].forEach(([x, col]) => {
    rr(c, x - 14, 302, 28, 44, 8, col, 4.5);
    poly(c, [[x - 8, 302], [x + 8, 302], [x, 282]], CREAM, 4);
    rr(c, x - 14, 318, 28, 12, 3, CREAM, 3);
  });
  // service bell (removal diff)
  if (!B) {
    ell(c, 502, 342, 30, 8, INK, 0);
    c.beginPath(); c.arc(502, 342, 26, Math.PI, 0); shape(c, '#f2c14e', 5);
    seg(c, 502, 316, 502, 306, INK, 5); circ(c, 502, 302, 7, CORAL, 4);
    curve(c, 464, 306, 456, 322, 464, 338, TEAL, 4);
    curve(c, 540, 306, 548, 322, 540, 338, TEAL, 4);
  }
  speckle(c, 12345, 130, '#18334a18');
}

/* ---------------- Scene 2: Octopus Organ ---------------- */

function drawOctopusOrgan(c, B, t) {
  const sky = c.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, '#ddd2f7'); sky.addColorStop(0.7, '#f3e9f7'); sky.addColorStop(1, '#ffe9d2');
  c.fillStyle = sky; c.fillRect(0, 0, 660, 500);
  const rnd = seeded(777);
  for (let i = 0; i < 16; i++) star(c, 24 + rnd() * 612, 20 + rnd() * 130, 6 + rnd() * 5, i % 2 ? YOLK : PINK);
  // shell bandstand backdrop
  c.save();
  c.beginPath(); c.arc(318, 438, 252, Math.PI, 0); c.closePath(); c.clip();
  c.fillStyle = '#f6cdd8'; c.fillRect(40, 170, 560, 280);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    seg(c, 318, 438, 318 + Math.cos(a) * 260, 438 + Math.sin(a) * 260, i % 2 ? '#eda9c0' : '#f9dde6', 26);
  }
  for (let r = 70; r < 260; r += 48) {
    c.beginPath(); c.arc(318, 438, r, Math.PI, 0);
    c.strokeStyle = '#d98bab'; c.lineWidth = 5; c.stroke();
  }
  c.restore();
  c.beginPath(); c.arc(318, 438, 252, Math.PI, 0);
  c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
  // stage floor
  c.fillStyle = '#8a5aa8'; c.fillRect(0, 438, 660, 62);
  seg(c, 0, 438, 660, 438, INK, 5);
  for (let x = 26; x < 660; x += 58) seg(c, x, 442, x - 8, 500, '#6d448c', 4);
  ell(c, 318, 452, 190, 16, '#7a4c99', 0);

  // organ pipes fanning behind the head (count diff: 5 -> 4)
  const pipeX = [238, 278, 318, 358, 398];
  const pipeH = [128, 168, 196, 168, 128];
  pipeX.forEach((x, i) => {
    if (B && i === 3) return;
    rr(c, x - 15, 252 - pipeH[i], 30, pipeH[i], 13, '#e8a94e', 5);
    rr(c, x - 15, 252 - pipeH[i], 30, 20, 9, '#c47f2e', 4);
    circ(c, x, 252 - pipeH[i] + 34, 5, INK, 0);
  });

  // SOLO / DUET sign (lettering diff)
  seg(c, 78, 30, 78, 56, INK, 4); seg(c, 162, 30, 162, 56, INK, 4);
  signBoard(c, 44, 56, 152, 58, CORAL, B ? 'DUET' : 'SOLO', 34, CREAM);
  // buoy lamps (color diff on the left lamp)
  const lamp = (x, y, col) => {
    seg(c, x, y + 26, x, 438, INK, 7);
    circ(c, x, y, 27, col, 5);
    c.beginPath(); c.arc(x, y, 27, Math.PI * 0.15, Math.PI * 0.85); c.strokeStyle = CREAM; c.lineWidth = 9; c.stroke();
    circ(c, x, y - 32, 8, INK, 0);
    const glow = 0.10 + 0.05 * Math.sin(t * 2.2 + x);
    c.beginPath(); c.arc(x, y, 44, 0, 7); c.fillStyle = 'rgba(255,196,77,' + glow + ')'; c.fill();
  };
  lamp(66, 196, B ? MINT : '#ffb340');
  lamp(478, 168, '#ffb340');

  // ticket booth (addition diff: star on the roof)
  rr(c, 516, 300, 118, 140, 7, CREAM, 5);
  for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? LAV : CORAL; c.fillRect(516 + i * 30, 300, 30, 140); }
  rr(c, 516, 300, 118, 140, 7, null, 5);
  poly(c, [[504, 302], [575, 248], [646, 302]], TEAL, 5);
  rr(c, 540, 326, 70, 62, 8, INK, 5);
  label(c, 'TIX', 575, 416, 24, INK);
  circ(c, 562, 352, 7, YOLK, 3); circ(c, 588, 352, 7, YOLK, 3);
  if (B) star(c, 575, 238, 24, YOLK, -Math.PI / 2 + Math.sin(t * 2) * 0.08);

  // octopus body + tentacles
  const octo = '#a58fe0';
  curve(c, 258, 330, 196, 352, 168, 330, octo, 26);
  curve(c, 382, 330, 438, 330, 466, 306, octo, 26);
  curve(c, 272, 366, 226, 420, 168, 428, octo, 24);
  curve(c, 368, 366, 416, 420, 468, 424, octo, 24);
  curve(c, 300, 380, 292, 432, 252, 440, octo, 22);
  curve(c, 344, 380, 356, 432, 392, 440, octo, 22);
  for (const [x, y] of [[196, 344], [440, 322], [214, 412], [438, 410], [272, 432], [374, 432]])
    circ(c, x, y, 7, '#cbbcf2', 3);
  ell(c, 320, 282, 92, 96, octo, 6);
  ell(c, 320, 322, 56, 46, '#cbbcf2', 0);
  for (const [x, y, r] of [[262, 226, 10], [378, 220, 12], [320, 202, 9], [246, 282, 8], [396, 286, 8]])
    circ(c, x, y, r, '#8a72cc', 0);
  for (const s of [-1, 1]) {
    circ(c, 320 + s * 36, 268, 17, CREAM, 5);
    circ(c, 320 + s * 36, 271, 7.5, INK, 0);
    circ(c, 320 + s * 66, 306, 12, PINK, 0);
  }
  c.beginPath(); c.arc(320, 296, 22, Math.PI * 0.12, Math.PI * 0.88);
  c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
  // little party hat
  poly(c, [[292, 196], [348, 196], [320, 140]], CORAL, 5);
  circ(c, 320, 138, 11, YOLK, 4);
  seg(c, 302, 176, 338, 176, CREAM, 6);

  // drum (pattern diff: stripes -> diamonds)
  rr(c, 88, 362, 116, 66, 10, TEAL, 5);
  ell(c, 146, 362, 58, 22, CREAM, 5);
  c.save();
  c.beginPath(); c.ellipse(146, 362, 52, 18, 0, 0, 7); c.clip();
  if (!B) {
    for (let i = -3; i <= 3; i++) { c.fillStyle = i % 2 ? CORAL : YOLK; c.fillRect(146 + i * 16 - 8, 344, 16, 36); }
  } else {
    c.fillStyle = CORAL; c.fillRect(88, 344, 116, 36);
    for (let i = -2; i <= 2; i++) poly(c, [[146 + i * 24, 350], [158 + i * 24, 362], [146 + i * 24, 374], [134 + i * 24, 362]], YOLK, 2.5);
  }
  c.restore();
  ell(c, 146, 362, 58, 22, null, 5);
  seg(c, 104, 428, 92, 452, INK, 6); seg(c, 188, 428, 200, 452, INK, 6);
  seg(c, 150, 318, 196, 288, '#b97e4e', 7); circ(c, 200, 286, 10, CREAM, 4);

  // cymbal (removal diff)
  seg(c, 470, 452, 470, 322, INK, 6);
  seg(c, 444, 452, 470, 430, INK, 5); seg(c, 496, 452, 470, 430, INK, 5);
  if (!B) {
    ell(c, 470, 306, 52, 15, '#f2c14e', 5);
    ell(c, 470, 300, 20, 9, '#ffd97a', 4);
    curve(c, 404, 282, 396, 300, 404, 318, CORAL, 4);
    curve(c, 536, 282, 544, 300, 536, 318, CORAL, 4);
  }

  // music stand + sheet music (position diff)
  seg(c, 320, 452, 320, 408, INK, 6);
  seg(c, 292, 452, 320, 434, INK, 5); seg(c, 348, 452, 320, 434, INK, 5);
  const sheetX = B ? 322 : 246;
  c.save(); c.translate(sheetX + 36, 370); c.rotate(B ? 0.13 : -0.13);
  rr(c, -36, -30, 72, 60, 5, CREAM, 4.5);
  for (let r = 0; r < 3; r++) {
    seg(c, -26, -16 + r * 16, 26, -16 + r * 16, '#9a8fb8', 2.5);
    for (let n = 0; n < 4; n++) {
      const nx = -18 + n * 13, ny = -14 + r * 16 + ((n + r) % 2) * 4;
      ell(c, nx, ny, 4.2, 3, INK, 0, -0.4);
      seg(c, nx + 4, ny, nx + 4, ny - 11, INK, 2.2);
    }
  }
  c.restore();
  label(c, '♪', 222, 250 + Math.sin(t * 2) * 4, 34, TEAL, '"Trebuchet MS", sans-serif');
  label(c, '♫', 430, 232 + Math.cos(t * 1.7) * 4, 30, CORAL, '"Trebuchet MS", sans-serif');
  speckle(c, 24680, 110, '#43305f14');
}

/* ---------------- Scene 3: Moonwheel Pier ---------------- */

function drawMoonwheel(c, B, t) {
  const sky = c.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, '#2e2150'); sky.addColorStop(0.55, '#5c3a6e'); sky.addColorStop(1, '#9c5a72');
  c.fillStyle = sky; c.fillRect(0, 0, 660, 500);
  const rnd = seeded(4242);
  for (let i = 0; i < 60; i++) {
    const x = rnd() * 660, y = rnd() * 300, tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
    c.fillStyle = 'rgba(255,248,226,' + (0.35 + 0.6 * tw) + ')';
    c.beginPath(); c.arc(x, y, 1.8 + rnd() * 1.6, 0, 7); c.fill();
  }
  // crescent moon top-right corner glow
  circ(c, 618, 44, 26, YOLK, 0);
  circ(c, 606, 36, 23, '#33265a', 0);
  // sea
  c.fillStyle = '#14424f'; c.fillRect(0, 404, 660, 96);
  waves(c, 428, '#3f8f96', t, 3);
  for (let i = 0; i < 9; i++) seg(c, 30 + i * 72, 470 + (i % 3) * 8, 74 + i * 72, 470 + (i % 3) * 8, '#ffc44d66', 4);

  // gull (removal diff)
  if (!B) {
    const gy = 84 + Math.sin(t * 1.8) * 3;
    poly(c, [[84, gy + 2], [38, gy - 30], [52, gy - 6], [76, gy + 12]], '#dfe9f2', 4.5);
    ell(c, 104, gy, 32, 17, CREAM, 5, -0.1);
    ell(c, 100, gy - 4, 20, 10, '#dfe9f2', 3.5, -0.35);
    circ(c, 134, gy - 12, 13, CREAM, 5);
    poly(c, [[146, gy - 15], [168, gy - 9], [146, gy - 4]], YOLK, 4);
    circ(c, 137, gy - 14, 3.2, INK, 0);
    poly(c, [[76, gy + 8], [48, gy + 20], [80, gy + 16]], CREAM, 4);
  }

  // TIDE IN / OUT sign (lettering diff)
  seg(c, 486, 26, 486, 48, INK, 4); seg(c, 586, 26, 586, 48, INK, 4);
  signBoard(c, 448, 48, 176, 56, TEAL, B ? 'TIDE OUT' : 'TIDE IN', 30, CREAM);

  // ferris wheel
  const cx = 282, cy = 238, R = 158;
  seg(c, cx, cy, cx - 104, 448, INK, 11);
  seg(c, cx, cy, cx + 104, 448, INK, 11);
  seg(c, cx - 62, 356, cx + 62, 356, INK, 7);
  const gondolaCols = [CORAL, YOLK, TEAL, PINK, LAV, MINT, PEACH, '#8ec9e8'];
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 4 + 0.39;
    seg(c, cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R, '#e8d9f2', 4.5);
  }
  circ(c, cx, cy, R, null, 7);
  c.beginPath(); c.arc(cx, cy, R, 0, 7); c.strokeStyle = '#e8d9f2'; c.lineWidth = 3; c.stroke();
  circ(c, cx, cy, R - 26, null, 4);
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12;
    const glow = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.3);
    circ(c, cx + Math.cos(a) * (R - 13), cy + Math.sin(a) * (R - 13), 5.5,
      'rgba(255,196,77,' + glow + ')', 2.5);
  }
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 4 + 0.39;
    const gx = cx + Math.cos(a) * R, gy = cy + Math.sin(a) * R;
    seg(c, gx, gy, gx, gy + 14, INK, 5);
    // gondola index 1 (upper right) is the color diff: peach -> mint
    const col = i === 1 ? (B ? MINT : PEACH) : gondolaCols[i];
    rr(c, gx - 27, gy + 14, 54, 42, 14, col, 5);
    rr(c, gx - 27, gy + 14, 54, 15, 7, CREAM, 4);
    circ(c, gx - 11, gy + 40, 6, INK, 0); circ(c, gx + 11, gy + 40, 6, INK, 0);
  }
  // hub (pattern diff: crescent -> sunburst)
  circ(c, cx, cy, 34, PLUM, 6);
  if (!B) {
    circ(c, cx + 3, cy, 21, YOLK, 0);
    circ(c, cx + 13, cy - 6, 18, PLUM, 0);
    star(c, cx + 16, cy + 12, 7, CREAM);
  } else {
    circ(c, cx, cy, 30, YOLK, 0);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      poly(c, [[cx + Math.cos(a - 0.24) * 10, cy + Math.sin(a - 0.24) * 10],
               [cx + Math.cos(a) * 31, cy + Math.sin(a) * 31],
               [cx + Math.cos(a + 0.24) * 10, cy + Math.sin(a + 0.24) * 10]], CORAL, 3);
    }
    circ(c, cx, cy, 12, TEAL, 4);
  }

  // stepped pier
  const steps = [[0, 448, 660, 52], [36, 424, 420, 26], [452, 430, 208, 20]];
  c.fillStyle = '#6e4a63';
  steps.forEach(([x, y, w, h]) => { c.fillRect(x, y, w, h); });
  seg(c, 0, 448, 660, 448, INK, 5); seg(c, 36, 424, 456, 424, INK, 5);
  for (let x = 24; x < 660; x += 54) seg(c, x, 452, x - 6, 500, '#52364a', 4);
  for (const x of [70, 210, 350, 520, 620]) { rr(c, x, 448, 14, 52, 4, '#52364a', 4); }

  // bulb arch over pier entrance, foreground (count diff: 7 -> 5 bulbs)
  seg(c, 29, 448, 29, 500, INK, 8); seg(c, 223, 448, 223, 500, INK, 8);
  c.beginPath(); c.arc(126, 488, 104, Math.PI * 1.1, Math.PI * 1.9);
  c.strokeStyle = INK; c.lineWidth = 8; c.stroke();
  c.beginPath(); c.arc(126, 488, 104, Math.PI * 1.1, Math.PI * 1.9);
  c.strokeStyle = TEAL; c.lineWidth = 3.5; c.stroke();
  const bulbCount = B ? 5 : 7;
  for (let i = 0; i < bulbCount; i++) {
    const a = Math.PI * (1.12 + 0.76 * (i / (bulbCount - 1)));
    const bx = 126 + Math.cos(a) * 104, by = 488 + Math.sin(a) * 104;
    const glow = 0.20 + 0.08 * Math.sin(t * 3.4 + i * 1.9);
    c.beginPath(); c.arc(bx, by, 19, 0, 7);
    c.fillStyle = 'rgba(255,196,77,' + glow + ')'; c.fill();
    circ(c, bx, by, 10.5, '#ffd97a', 4);
  }

  // tide clock (position diff: hand shifts a quarter turn)
  seg(c, 552, 448, 552, 236, INK, 9);
  circ(c, 552, 196, 44, CREAM, 6);
  circ(c, 552, 196, 44, null, 6);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    seg(c, 552 + Math.cos(a) * 34, 196 + Math.sin(a) * 34, 552 + Math.cos(a) * 40, 196 + Math.sin(a) * 40, INK, 3.5);
  }
  label(c, 'TIDE', 552, 219, 13, TEAL, '"Trebuchet MS", sans-serif');
  const handA = B ? 0 : -Math.PI / 2;
  seg(c, 552, 196, 552 + Math.cos(handA) * 30, 196 + Math.sin(handA) * 30, CORAL, 9.5);
  seg(c, 552, 196, 552 - 20, 196 + 16, INK, 5);
  circ(c, 552, 196, 6, INK, 0);
  poly(c, [[522, 254], [582, 254], [552, 230]], TEAL, 5);

  // ticket kiosk (addition diff: flag on top)
  rr(c, 478, 340, 150, 110, 7, '#7a4c99', 5);
  for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#8a5aa8' : '#6d448c'; c.fillRect(478 + i * 30, 340, 30, 110); }
  rr(c, 478, 340, 150, 110, 7, null, 5);
  poly(c, [[464, 342], [553, 296], [642, 342]], CORAL, 5);
  rr(c, 512, 362, 82, 52, 8, '#ffe9b0', 5);
  label(c, 'RIDES', 553, 432, 22, CREAM);
  circ(c, 534, 388, 7, INK, 0); circ(c, 572, 388, 7, INK, 0);
  if (B) {
    seg(c, 553, 296, 553, 248, INK, 5);
    const flap = Math.sin(t * 3) * 4;
    poly(c, [[553, 250], [610, 262 + flap], [553, 278]], YOLK, 4.5);
    star(c, 574, 264 + flap / 2, 8, CORAL);
  }
  speckle(c, 13579, 90, '#fff8e222');
}

const SCENES = [
  {
    name: 'Crab Shack Cook-Off', draw: drawCrabShack,
    diffs: [
      { id: 'bow', x: 330, y: 156, rx: 42, ry: 24, label: 'bow tie color' },
      { id: 'bell', x: 502, y: 320, rx: 44, ry: 28, label: 'service bell' },
      { id: 'lemon', x: 202, y: 308, rx: 34, ry: 30, label: 'lemon slice' },
      { id: 'pennants', x: 201, y: 82, rx: 32, ry: 28, label: 'missing pennant' },
      { id: 'awning', x: 394, y: 184, rx: 26, ry: 40, label: 'awning pattern' },
      { id: 'jar', x: 488, y: 412, rx: 54, ry: 32, label: 'tip jar cubby' },
      { id: 'sign', x: 163, y: 253, rx: 80, ry: 34, label: 'sign lettering' },
    ],
  },
  {
    name: 'Octopus Organ', draw: drawOctopusOrgan,
    diffs: [
      { id: 'lamp', x: 66, y: 196, rx: 36, ry: 36, label: 'buoy lamp color' },
      { id: 'cymbal', x: 470, y: 304, rx: 50, ry: 22, label: 'cymbal' },
      { id: 'star', x: 575, y: 240, rx: 30, ry: 30, label: 'booth star' },
      { id: 'pipes', x: 358, y: 150, rx: 22, ry: 72, label: 'organ pipes' },
      { id: 'drum', x: 146, y: 362, rx: 58, ry: 26, label: 'drumhead pattern' },
      { id: 'sheet', x: 320, y: 370, rx: 78, ry: 36, label: 'sheet music side' },
      { id: 'solo', x: 120, y: 85, rx: 78, ry: 34, label: 'sign lettering' },
    ],
  },
  {
    name: 'Moonwheel Pier', draw: drawMoonwheel,
    diffs: [
      { id: 'gondola', x: 428, y: 212, rx: 32, ry: 28, label: 'gondola color' },
      { id: 'gull', x: 104, y: 82, rx: 60, ry: 32, label: 'gull' },
      { id: 'flag', x: 580, y: 264, rx: 34, ry: 24, label: 'kiosk flag' },
      { id: 'bulbs', x: 126, y: 408, rx: 78, ry: 30, label: 'arch bulbs' },
      { id: 'hub', x: 282, y: 238, rx: 38, ry: 38, label: 'hub emblem' },
      { id: 'clock', x: 552, y: 196, rx: 46, ry: 46, label: 'tide clock hand' },
      { id: 'tide', x: 536, y: 76, rx: 88, ry: 34, label: 'sign lettering' },
    ],
  },
];
