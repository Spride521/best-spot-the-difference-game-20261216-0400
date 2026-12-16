'use strict';
/* Off by a Tide — game logic, input, sound, overlays. */

const $ = (id) => document.getElementById(id);
const canvases = [$('printA'), $('printB')];
const ctxs = canvases.map((cv) => cv.getContext('2d'));
const params = new URLSearchParams(location.search);
const SHOT = params.has('shot');

const state = {
  scene: 0, found: new Set(), foundAt: {}, score: 0,
  mistakes: 0, hintsTotal: 0, hintsLeft: 2,
  elapsed: 0, sceneElapsed: 0, playing: false, over: false,
  muted: false, blots: [], hintWash: null,
  cross: { x: 330, y: 250, visible: false },
  bonus: 0,
};

let audioCtx = null;
function tone(freq, dur, type, gain, slideTo) {
  if (state.muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain || 0.16, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch (e) { /* sound is optional */ }
}
const sfx = {
  clack() { tone(190, 0.09, 'square', 0.10, 90); tone(880, 0.14, 'triangle', 0.14); },
  miss() { tone(120, 0.18, 'sine', 0.16, 70); },
  hint() { tone(1320, 0.22, 'sine', 0.10, 1760); },
  stamp() { tone(90, 0.28, 'sine', 0.30, 45); tone(523, 0.3, 'triangle', 0.12); setTimeout(() => tone(784, 0.4, 'triangle', 0.12), 130); },
};

function fmt(sec) {
  sec = Math.floor(sec);
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}

function refreshHud(punch) {
  const left = 7 - state.found.size;
  $('counter').textContent = left + ' LEFT';
  if (punch) {
    const el = $('counter');
    el.classList.remove('punch'); void el.offsetWidth; el.classList.add('punch');
  }
  const tickets = $('tickets');
  tickets.innerHTML = '';
  for (let i = 0; i < 7; i++) {
    const d = document.createElement('div');
    d.className = 'ticket' + (i < state.found.size ? ' filled' : '');
    tickets.appendChild(d);
  }
  $('score').textContent = state.score;
  $('timer').textContent = fmt(state.elapsed);
  $('sceneLabel').textContent = 'Scene ' + (state.scene + 1) + ' of 3 · ' + SCENES[state.scene].name;
  $('hintsLeft').textContent = '(' + state.hintsLeft + ')';
  $('hintBtn').disabled = state.hintsLeft <= 0 || !state.playing;
  $('soundBtn').textContent = state.muted ? 'Muted · M' : 'Sound · M';
}

function drawPrint(c, variant, t) {
  c.setTransform(2, 0, 0, 2, 0, 0);
  SCENES[state.scene].draw(c, variant === 'B', t);
  // hint quadrant wash
  if (state.hintWash && performance.now() < state.hintWash.until) {
    const q = state.hintWash;
    c.fillStyle = 'rgba(255,196,77,0.38)';
    c.fillRect(q.x, q.y, 330, 250);
    c.strokeStyle = '#f46c56'; c.lineWidth = 5; c.setLineDash([14, 10]);
    c.strokeRect(q.x + 4, q.y + 4, 322, 242); c.setLineDash([]);
  }
  // grease-pencil rings on found differences (both prints)
  for (const d of SCENES[state.scene].diffs) {
    if (!state.found.has(d.id)) continue;
    const age = SHOT ? 1 : Math.min(1, (performance.now() - (state.foundAt[d.id] || 0)) / 380);
    ring(c, d, age);
  }
  // miss blots
  const now = performance.now();
  state.blots = state.blots.filter((b) => now - b.at < 900);
  for (const b of state.blots) {
    const k = 1 - (now - b.at) / 900;
    c.save(); c.globalAlpha = 0.75 * k; c.fillStyle = INK;
    c.beginPath(); c.arc(b.x, b.y, 13 + (1 - k) * 8, 0, 7); c.fill();
    c.beginPath(); c.arc(b.x + 14, b.y + 8, 6, 0, 7); c.fill();
    c.beginPath(); c.arc(b.x - 12, b.y + 11, 4.5, 0, 7); c.fill();
    c.restore();
  }
  // keyboard crosshair
  if (state.cross.visible && state.playing) {
    const { x, y } = state.cross;
    c.save();
    c.strokeStyle = CREAM; c.lineWidth = 7; c.lineCap = 'round';
    crossPath(c, x, y); c.stroke();
    c.strokeStyle = CORAL; c.lineWidth = 3.5;
    crossPath(c, x, y); c.stroke();
    c.restore();
  }
}
function crossPath(c, x, y) {
  c.beginPath();
  c.moveTo(x - 26, y); c.lineTo(x - 9, y); c.moveTo(x + 9, y); c.lineTo(x + 26, y);
  c.moveTo(x, y - 26); c.lineTo(x, y - 9); c.moveTo(x, y + 9); c.lineTo(x, y + 26);
  c.moveTo(x + 11, y); c.arc(x, y, 11, 0, Math.PI * 2);
}
function ring(c, d, age) {
  const rx = d.rx + 7, ry = d.ry + 6;
  const sweep = Math.PI * 2 * age;
  for (const [color, lw] of [[CREAM, 9], [CORAL, 4.8]]) {
    c.beginPath();
    c.ellipse(d.x, d.y, rx, ry, -0.06, -Math.PI / 2, -Math.PI / 2 + sweep);
    c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round'; c.stroke();
  }
}

let lastTick = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.playing && !SHOT) {
    state.elapsed += dt; state.sceneElapsed += dt;
    $('timer').textContent = fmt(state.elapsed);
  }
  const t = SHOT ? 1.25 : now / 1000;
  drawPrint(ctxs[0], 'A', t);
  drawPrint(ctxs[1], 'B', t);
  requestAnimationFrame(frame);
}

function inspect(x, y) {
  if (!state.playing) return;
  const diffs = SCENES[state.scene].diffs;
  let best = null, bestScore = Infinity;
  for (const d of diffs) {
    const nx = (x - d.x) / (d.rx + 16), ny = (y - d.y) / (d.ry + 16);
    const s = nx * nx + ny * ny;
    if (s <= 1 && s < bestScore) { best = d; bestScore = s; }
  }
  if (best && state.found.has(best.id)) return; // already found: free
  if (best) {
    state.found.add(best.id);
    state.foundAt[best.id] = performance.now();
    state.score += 100;
    sfx.clack();
    refreshHud(true);
    if (state.found.size === 7) sceneComplete();
  } else {
    state.mistakes++;
    state.score = Math.max(0, state.score - 15);
    state.blots.push({ x, y, at: performance.now() });
    sfx.miss();
    refreshHud(false);
  }
}

function useHint() {
  if (!state.playing || state.hintsLeft <= 0) return;
  const open = SCENES[state.scene].diffs.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  // prefer a drift the last hint did not already point at
  const fresh = open.filter((d) => d.id !== state.lastHintId);
  const pool = fresh.length ? fresh : open;
  const d = pool[Math.floor(Math.random() * pool.length)];
  state.lastHintId = d.id;
  state.hintsLeft--; state.hintsTotal++;
  state.score = Math.max(0, state.score - 50);
  state.hintWash = {
    x: d.x < 330 ? 0 : 330, y: d.y < 250 ? 0 : 250,
    until: performance.now() + 1800,
  };
  sfx.hint();
  refreshHud(false);
}

function startScene(idx) {
  state.scene = idx;
  state.found = new Set(); state.foundAt = {};
  state.hintsLeft = 2; state.sceneElapsed = 0;
  state.blots = []; state.hintWash = null; state.bonus = 0;
  state.playing = true; state.over = false;
  hideOverlay();
  refreshHud(false);
}

function sceneComplete() {
  state.playing = false;
  state.bonus = Math.max(0, Math.round(180 - state.sceneElapsed));
  state.score += state.bonus;
  sfx.stamp();
  refreshHud(false);
  const last = state.scene === 2;
  showOverlay(
    '<div class="stamp">PROOF APPROVED</div>' +
    '<p>' + SCENES[state.scene].name + ' — all seven drifts circled.<br>' +
    'Total <b>' + state.score + '</b> (includes +' + state.bonus + ' speed bonus)</p>' +
    '<button class="big-btn" id="nextBtn">' + (last ? 'See the final proof →' : 'Next postcard →') + '</button>'
  );
  $('nextBtn').addEventListener('click', () => (last ? finalScreen() : startScene(state.scene + 1)));
  $('nextBtn').focus();
}

function finalScreen() {
  state.over = true; state.playing = false;
  showOverlay(
    '<h2>All three proofs approved!</h2>' +
    '<div class="mini-row"><canvas id="mini0" width="660" height="500"></canvas>' +
    '<canvas id="mini1" width="660" height="500"></canvas>' +
    '<canvas id="mini2" width="660" height="500"></canvas></div>' +
    '<div class="final-stats">' +
    '<span><b>' + state.score + '</b>score</span>' +
    '<span><b>' + fmt(state.elapsed) + '</b>time</span>' +
    '<span><b>' + state.mistakes + '</b>misses</span>' +
    '<span><b>' + state.hintsTotal + '</b>hints</span></div>' +
    '<p>The tide can come in now — every print matches your pencil.</p>' +
    '<button class="big-btn" id="againBtn">Play again</button>'
  );
  for (let i = 0; i < 3; i++) {
    const mc = $('mini' + i).getContext('2d');
    mc.setTransform(1, 0, 0, 1, 0, 0);
    SCENES[i].draw(mc, false, 1.25);
    for (const d of SCENES[i].diffs) ring(mc, d, 1);
  }
  $('againBtn').addEventListener('click', newGame);
  $('againBtn').focus();
}

function newGame() {
  state.score = 0; state.mistakes = 0; state.hintsTotal = 0; state.elapsed = 0;
  startScene(0);
}

function showOverlay(html) {
  const ov = $('overlay');
  ov.innerHTML = '<div class="card">' + html + '</div>';
  ov.classList.remove('hidden');
}
function hideOverlay() { $('overlay').classList.add('hidden'); }

function startScreen() {
  state.playing = false;
  showOverlay(
    '<h1>OFF BY<br>A <span class="tide">TIDE</span></h1>' +
    '<p>The sign painter printed each boardwalk postcard twice — and <b>seven details drifted</b> between prints, every time.</p>' +
    '<p>Click either postcard where the prints disagree. ' +
    'Finds score <b>+100</b>, misses blot <b>−15</b>, and each scene hides <b>2 hints</b> (−50) that wash a quadrant gold. ' +
    'Finish fast for a speed bonus.</p>' +
    '<button class="big-btn" id="playBtn">Start proofing →</button>'
  );
  $('playBtn').addEventListener('click', newGame);
  $('playBtn').focus();
}

/* input */
canvases.forEach((cv) => {
  cv.addEventListener('pointerdown', (e) => {
    const r = cv.getBoundingClientRect();
    inspect((e.clientX - r.left) / r.width * 660, (e.clientY - r.top) / r.height * 500);
  });
});
$('hintBtn').addEventListener('click', useHint);
$('soundBtn').addEventListener('click', () => { state.muted = !state.muted; refreshHud(false); });
$('restartBtn').addEventListener('click', () => { if (!state.over) startScene(state.scene); });

document.addEventListener('keydown', (e) => {
  const k = e.key;
  if (!$('overlay').classList.contains('hidden')) {
    if (k === 'Escape' || k === 'Enter' || k === ' ') {
      const btn = $('overlay').querySelector('.big-btn');
      if (btn && document.activeElement !== btn) { e.preventDefault(); btn.click(); }
    }
    return;
  }
  const step = e.shiftKey ? 42 : 14;
  if (k.startsWith('Arrow')) {
    e.preventDefault();
    state.cross.visible = true;
    if (k === 'ArrowLeft') state.cross.x -= step;
    if (k === 'ArrowRight') state.cross.x += step;
    if (k === 'ArrowUp') state.cross.y -= step;
    if (k === 'ArrowDown') state.cross.y += step;
    state.cross.x = Math.max(8, Math.min(652, state.cross.x));
    state.cross.y = Math.max(8, Math.min(492, state.cross.y));
  } else if (k === 'Enter' || k === ' ') {
    e.preventDefault();
    if (state.cross.visible) inspect(state.cross.x, state.cross.y);
  } else if (k === 'h' || k === 'H') useHint();
  else if (k === 'm' || k === 'M') { state.muted = !state.muted; refreshHud(false); }
  else if (k === 'r' || k === 'R') { if (!state.over) startScene(state.scene); }
});

/* fit 1440x900 stage into smaller windows */
function fit() {
  const s = Math.min(1, innerWidth / 1440, innerHeight / 900);
  const tx = Math.max(0, (innerWidth - 1440 * s) / 2);
  $('stage').style.transform = 'translate(' + tx + 'px, 0) scale(' + s + ')';
}
addEventListener('resize', fit);
fit();

/* shot mode: ?shot=1&scene=0&found=2[&complete=1] — deterministic screenshots */
if (SHOT) {
  state.scene = Math.max(0, Math.min(2, parseInt(params.get('scene') || '0', 10)));
  const n = Math.max(0, Math.min(7, parseInt(params.get('found') || '0', 10)));
  SCENES[state.scene].diffs.slice(0, n).forEach((d) => state.found.add(d.id));
  state.score = n * 100 + state.scene * 640;
  state.elapsed = 74 + state.scene * 96 + n * 13;
  state.sceneElapsed = 40 + n * 9;
  state.hintsLeft = 2;
  state.playing = n < 7;
  refreshHud(false);
  if (params.has('complete') || n === 7) {
    state.playing = false;
    state.bonus = Math.max(0, Math.round(180 - state.sceneElapsed));
    state.score += state.bonus;
    refreshHud(false);
    showOverlay(
      '<div class="stamp">PROOF APPROVED</div>' +
      '<p>' + SCENES[state.scene].name + ' — all seven drifts circled.<br>' +
      'Total <b>' + state.score + '</b> (includes +' + state.bonus + ' speed bonus)</p>' +
      '<button class="big-btn">Next postcard →</button>'
    );
  }
} else {
  refreshHud(false);
  startScreen();
}
requestAnimationFrame(frame);

window.__game = { state, inspect, useHint, startScene, newGame, SCENES };
