// Pure game rules for Second Look Postcards. No DOM, no canvas: the same
// module the browser plays is imported by the Node simulation that proves
// every card can be finished.
import {
  CLICK_RADIUS, HINTS_PER_CARD, HINT_COST, MISS_COST, MISS_SECONDS,
  FIND_POINTS, STREAK_STEP, TIME_BONUS_PER_SEC, starsFor, quadrantPhrase,
} from './config.js';
import { SCENES } from './scenes.js';

export function createRun(sceneIndex) {
  const scene = SCENES[sceneIndex];
  return {
    sceneIndex,
    found: new Set(),          // difference keys already ringed
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsLeft: HINTS_PER_CARD,
    hintsUsed: 0,
    hintKey: null,             // difference currently pulsing, if any
    secondsLeft: scene.seconds,
    phase: 'playing',          // playing | paused | complete | failed
    message: `${scene.diffs.length} quiet repaints hide in the right postcard.`,
    lastFind: null,            // {key, at} for the ledger flash
    timeBonus: 0,
    stars: 0,
  };
}

export function remaining(run) {
  return SCENES[run.sceneIndex].diffs.length - run.found.size;
}

// A click lands in card-local coordinates, whichever postcard was clicked.
export function clickCard(run, x, y) {
  if (run.phase !== 'playing') return { kind: 'ignored' };
  const scene = SCENES[run.sceneIndex];
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of scene.diffs) {
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist < nearestDist) { nearest = diff; nearestDist = dist; }
  }
  if (nearest && nearestDist <= CLICK_RADIUS) {
    if (run.found.has(nearest.key)) {
      run.message = `Already ringed: ${nearest.label}.`;
      return { kind: 'already', diff: nearest };
    }
    run.found.add(nearest.key);
    run.streak += 1;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    const gained = FIND_POINTS + (run.streak - 1) * STREAK_STEP;
    run.score += gained;
    if (run.hintKey === nearest.key) run.hintKey = null;
    run.lastFind = { key: nearest.key, gained };
    run.message = `Found — ${nearest.label}. +${gained}`;
    if (remaining(run) === 0) finishCard(run);
    return { kind: 'found', diff: nearest, gained };
  }
  run.mistakes += 1;
  run.streak = 0;
  run.score = Math.max(0, run.score - MISS_COST);
  run.secondsLeft = Math.max(0, run.secondsLeft - MISS_SECONDS);
  run.message = `That spot is honest. −${MISS_COST} points, −${MISS_SECONDS}s.`;
  if (run.secondsLeft <= 0 && remaining(run) > 0) run.phase = 'failed';
  return { kind: 'miss' };
}

export function useHint(run) {
  if (run.phase !== 'playing') return { kind: 'ignored' };
  if (run.hintsLeft <= 0) {
    run.message = 'No hints left on this postcard.';
    return { kind: 'empty' };
  }
  const scene = SCENES[run.sceneIndex];
  // Hint the unfound difference nearest the card centre: helpful, not trivial.
  const open = scene.diffs.filter((d) => !run.found.has(d.key));
  if (!open.length) return { kind: 'ignored' };
  open.sort((a, b) =>
    Math.hypot(a.x - 280, a.y - 230) - Math.hypot(b.x - 280, b.y - 230));
  const diff = open[0];
  run.hintsLeft -= 1;
  run.hintsUsed += 1;
  run.score = Math.max(0, run.score - HINT_COST);
  run.hintKey = diff.key;
  run.message = `Hint (−${HINT_COST}): ${quadrantPhrase(diff.x, diff.y)} — something ${diff.hint}.`;
  return { kind: 'hint', diff };
}

export function tick(run, dtSeconds) {
  if (run.phase !== 'playing') return;
  run.secondsLeft -= dtSeconds;
  if (run.secondsLeft <= 0) {
    run.secondsLeft = 0;
    if (remaining(run) > 0) {
      run.phase = 'failed';
      run.message = 'The light ran out with differences still hiding.';
    }
  }
}

function finishCard(run) {
  const scene = SCENES[run.sceneIndex];
  run.timeBonus = Math.round(run.secondsLeft) * TIME_BONUS_PER_SEC;
  run.score += run.timeBonus;
  run.stars = starsFor({
    mistakes: run.mistakes,
    hintsUsed: run.hintsUsed,
    secondsLeft: run.secondsLeft,
    parSeconds: scene.seconds,
  });
  run.phase = 'complete';
  run.message = `Every repaint found on ${scene.title}.`;
}

// ---- campaign save (stars + unlocks), kept in localStorage by main.js ----
export function emptySave() {
  return { stars: {}, unlocked: 1, muted: false };
}

export function recordCompletion(save, sceneIndex, stars) {
  const prev = save.stars[sceneIndex] ?? 0;
  save.stars[sceneIndex] = Math.max(prev, stars);
  save.unlocked = Math.max(save.unlocked, Math.min(SCENES.length, sceneIndex + 2));
  return save;
}

export function totalStars(save) {
  return Object.values(save.stars).reduce((a, b) => a + b, 0);
}
