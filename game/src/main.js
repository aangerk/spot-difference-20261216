// Second Look Postcards — input, loop and screen flow.
// Rules in world.js, painting in render.js + scenes.js, sound in audio.js.
import {
  CARD_W, CARD_H, CARD_Y, LEFT_X, RIGHT_X, SAVE_KEY, PALETTE,
} from './config.js';
import { SCENES } from './scenes.js';
import { createRun, clickCard, useHint, tick, emptySave, recordCompletion } from './world.js';
import { draw, BUTTONS, OVERLAY_BUTTONS, galleryCardRect } from './render.js';
import {
  setMuted, playFound, playMiss, playHint, playClick, playComplete, playFail, playTick,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return { ...emptySave(), ...JSON.parse(raw) };
  } catch { /* private mode: play without saving */ }
  return emptySave();
}
const save = loadSave();
setMuted(save.muted);
function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* ignore */ }
}

const state = {
  screen: 'gallery',
  run: null,
  save,
  cursor: { x: CARD_W / 2, y: CARD_H / 2, visible: false },
  particles: [],
  missMarks: [],
  hoverCard: -1,
  t: 0,
};

function startCard(index) {
  if (index < 0 || index >= SCENES.length || index >= save.unlocked) return;
  state.run = createRun(index);
  state.screen = 'play';
  state.particles = [];
  state.missMarks = [];
  state.cursor = { x: CARD_W / 2, y: CARD_H / 2, visible: false };
  playClick();
}
function toGallery() {
  state.screen = 'gallery';
  state.run = null;
  playClick();
}
function burst(cardX, cardY) {
  for (const ox of [LEFT_X, RIGHT_X]) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 1.4 + Math.random() * 2.6;
      state.particles.push({
        x: ox + cardX, y: CARD_Y + cardY,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 0.8,
        r: 3 + Math.random() * 5, at: performance.now(),
        color: [PALETTE.gold, PALETTE.coral, PALETTE.teal, '#ffffff'][i % 4],
      });
    }
  }
}
function markAt(x, y) {
  const run = state.run;
  if (!run || run.phase !== 'playing') return;
  const result = clickCard(run, x, y);
  if (result.kind === 'found') {
    burst(result.diff.x, result.diff.y);
    playFound(run.streak);
    if (run.phase === 'complete') {
      recordCompletion(save, run.sceneIndex, run.stars);
      persist();
      playComplete();
    }
  } else if (result.kind === 'miss') {
    state.missMarks.push({ x, y, at: performance.now() });
    playMiss();
    if (run.phase === 'failed') playFail();
  } else if (result.kind === 'already') {
    playClick();
  }
}
function askHint() {
  const run = state.run;
  if (!run) return;
  const result = useHint(run);
  if (result.kind === 'hint') playHint();
  else playClick();
}
function togglePause() {
  const run = state.run;
  if (!run) return;
  if (run.phase === 'playing') run.phase = 'paused';
  else if (run.phase === 'paused') run.phase = 'playing';
  playClick();
}
function toggleMute() {
  save.muted = !save.muted;
  setMuted(save.muted);
  persist();
  if (!save.muted) playClick();
}
function pressButton(id) {
  const run = state.run;
  if (id === 'hint') askHint();
  else if (id === 'pause') togglePause();
  else if (id === 'restart' && run) startCard(run.sceneIndex);
  else if (id === 'gallery') toGallery();
  else if (id === 'mute') toggleMute();
  else if (id === 'replay' && run) startCard(run.sceneIndex);
  else if (id === 'next' && run) {
    if (run.sceneIndex + 1 < SCENES.length) startCard(run.sceneIndex + 1);
    else toGallery();
  }
}

// ---- pointer -------------------------------------------------------------
function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}
function cardLocal(p) {
  for (const ox of [LEFT_X, RIGHT_X]) {
    if (p.x >= ox && p.x <= ox + CARD_W && p.y >= CARD_Y && p.y <= CARD_Y + CARD_H)
      return { x: p.x - ox, y: p.y - CARD_Y };
  }
  return null;
}
const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

canvas.addEventListener('pointermove', (event) => {
  const p = toStage(event);
  if (state.screen === 'gallery') {
    state.hoverCard = SCENES.findIndex((_, i) => inRect(p, galleryCardRect(i)));
    canvas.style.cursor = state.hoverCard >= 0 && state.hoverCard < save.unlocked
      ? 'pointer' : 'default';
    return;
  }
  const local = cardLocal(p);
  if (local) {
    state.cursor = { ...local, visible: true };
    canvas.style.cursor = 'crosshair';
  } else {
    state.cursor.visible = false;
    canvas.style.cursor = BUTTONS.some((b) => inRect(p, b)) ? 'pointer' : 'default';
  }
});
canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const p = toStage(event);
  if (state.screen === 'gallery') {
    const i = SCENES.findIndex((_, idx) => inRect(p, galleryCardRect(idx)));
    if (i >= 0) startCard(i);
    return;
  }
  const run = state.run;
  if (!run) return;
  if (run.phase === 'complete' || run.phase === 'failed') {
    const b = OVERLAY_BUTTONS.find((btn) => inRect(p, btn)
      && !(btn.id === 'next' && (run.phase !== 'complete' || run.sceneIndex >= SCENES.length - 1)));
    if (b) pressButton(b.id);
    return;
  }
  if (run.phase === 'paused') { togglePause(); return; }
  const b = BUTTONS.find((btn) => inRect(p, btn));
  if (b) { pressButton(b.id); return; }
  const local = cardLocal(p);
  if (local) {
    state.cursor = { ...local, visible: true };
    markAt(local.x, local.y);
  }
});

// ---- keyboard ------------------------------------------------------------
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { toggleMute(); return; }
  if (state.screen === 'gallery') {
    const n = Number.parseInt(key, 10);
    if (n >= 1 && n <= SCENES.length) startCard(n - 1);
    if (key === 'enter') startCard(Math.min(save.unlocked, SCENES.length) - 1);
    return;
  }
  const run = state.run;
  if (!run) return;
  if (key === 'escape') { toGallery(); return; }
  if (key === 'p') { togglePause(); return; }
  if (key === 'r') { startCard(run.sceneIndex); return; }
  const n = Number.parseInt(key, 10);
  if (n >= 1 && n <= SCENES.length && n - 1 < save.unlocked) { startCard(n - 1); return; }
  if (run.phase === 'complete' || run.phase === 'failed') {
    if (key === 'enter') pressButton(run.phase === 'complete' ? 'next' : 'replay');
    return;
  }
  if (run.phase !== 'playing') return;
  if (key === 'h') { askHint(); return; }
  const step = event.shiftKey ? 4 : 16;
  const move = {
    arrowleft: [-step, 0], arrowright: [step, 0],
    arrowup: [0, -step], arrowdown: [0, step],
    a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step],
  }[key];
  if (move) {
    event.preventDefault();
    state.cursor.x = Math.min(CARD_W, Math.max(0, state.cursor.x + move[0]));
    state.cursor.y = Math.min(CARD_H, Math.max(0, state.cursor.y + move[1]));
    state.cursor.visible = true;
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    state.cursor.visible = true;
    markAt(state.cursor.x, state.cursor.y);
  }
});

// ---- screenshot staging (?shot=cover|title|play|end) ---------------------
// Real renders of the real game, posed mid-play for the dossier.
function stageShot(name) {
  save.unlocked = SCENES.length;
  if (name === 'title') {
    save.stars = { 0: 3, 1: 2, 2: 3, 3: 1 };
    state.screen = 'gallery';
    return;
  }
  const pose = (index, foundKeys, patch) => {
    state.run = createRun(index);
    state.screen = 'play';
    for (const k of foundKeys) state.run.found.add(k);
    Object.assign(state.run, patch);
  };
  if (name === 'cover') {
    pose(5, ['aurora', 'bauble', 'scarf', 'snowman'], {
      score: 675, streak: 4, bestStreak: 4, hintsLeft: 2, hintsUsed: 1,
      hintKey: 'bulb', secondsLeft: 164,
      message: 'Found — the snowman lost his nose. +225',
      lastFind: { key: 'snowman', gained: 225 },
    });
    state.cursor = { x: 326, y: 268, visible: true };
    // a fading red ✗ so the miss penalty is visible in the still
    state.missMarks = [{ x: 120, y: 150, at: performance.now() - 260 }];
  } else if (name === 'play') {
    pose(0, ['moon', 'lantern', 'cat'], {
      score: 525, streak: 3, bestStreak: 3, secondsLeft: 108,
      message: 'Found — the dock cat slipped away. +200',
      lastFind: { key: 'cat', gained: 200 },
    });
    state.cursor = { x: 430, y: 276, visible: true };
  } else if (name === 'end') {
    const scene = SCENES[3];
    pose(3, scene.diffs.map((d) => d.key), {
      score: 2546, streak: 9, bestStreak: 9, secondsLeft: 74,
      timeBonus: 296, stars: 3, phase: 'complete',
      message: `Every repaint found on ${scene.title}.`,
    });
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);

// ---- loop ----------------------------------------------------------------
let last = performance.now();
let lastWholeSecond = -1;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  state.t = now;
  const run = state.run;
  if (run && state.screen === 'play' && !shot) {
    const before = run.phase;
    tick(run, dt);
    if (before === 'playing' && run.phase === 'failed') playFail();
    const whole = Math.ceil(run.secondsLeft);
    if (run.phase === 'playing' && whole <= 10 && whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      playTick();
    }
  }
  state.particles = state.particles.filter((p) => now - p.at < 750);
  for (const p of state.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.05; }
  if (!shot) state.missMarks = state.missMarks.filter((m) => now - m.at < 700);
  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
canvas.focus();
