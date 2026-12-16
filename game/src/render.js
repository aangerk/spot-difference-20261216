// All drawing for Second Look Postcards: gallery, the twin postcards,
// ledger, overlays. Pure presentation — rules live in world.js.
import {
  STAGE_W, STAGE_H, CARD_W, CARD_H, CARD_Y, LEFT_X, RIGHT_X, CENTER_X,
  PALETTE, FONT_DISPLAY, FONT_UI, formatClock,
} from './config.js';
import { SCENES } from './scenes.js';
import { remaining, totalStars } from './world.js';

export const BUTTONS = [
  { id: 'hint', label: 'Hint', x: 884, y: 652, w: 104, h: 44 },
  { id: 'pause', label: 'Pause', x: 996, y: 652, w: 88, h: 44 },
  { id: 'restart', label: 'Restart', x: 1092, y: 652, w: 96, h: 44 },
  { id: 'gallery', label: 'Gallery', x: 36, y: 652, w: 104, h: 44 },
  { id: 'mute', label: 'Sound', x: 148, y: 652, w: 92, h: 44 },
];
export const OVERLAY_BUTTONS = [
  { id: 'next', label: 'Next postcard', x: 452, y: 508, w: 176, h: 50 },
  { id: 'replay', label: 'Replay', x: 644, y: 508, w: 120, h: 50 },
  { id: 'gallery', label: 'Gallery', x: 780, y: 508, w: 120, h: 50 },
];
export function galleryCardRect(i) {
  const col = i % 3, row = Math.floor(i / 3);
  return { x: 92 + col * 376, y: 300 + row * 196, w: 344, h: 176 };
}

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function text(ctx, str, x, y, { font, color = PALETTE.cream, align = 'left' } = {}) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align;
  ctx.textBaseline = 'middle'; ctx.fillText(str, x, y);
}
function backdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, '#241740'); g.addColorStop(0.6, PALETTE.plum); g.addColorStop(1, PALETTE.plumDeep);
  ctx.fillStyle = g; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = 'rgba(255,240,210,.16)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173 + 41) % STAGE_W;
    const y = (i * 97 + Math.sin(t / 900 + i) * 4 + STAGE_H) % STAGE_H;
    ctx.beginPath(); ctx.arc(x, y, i % 5 ? 1.4 : 2.4, 0, Math.PI * 2); ctx.fill();
  }
  // postage-stamp perforation frame
  ctx.strokeStyle = 'rgba(247,236,212,.35)'; ctx.lineWidth = 2;
  ctx.setLineDash([2, 9]); ctx.strokeRect(14, 14, STAGE_W - 28, STAGE_H - 28);
  ctx.setLineDash([]);
}
function drawSceneCard(ctx, scene, x, y, w, h, flip, crop = false) {
  ctx.save();
  rr(ctx, x, y, w, h, 10); ctx.clip();
  if (crop) { // gallery thumbnail: cover-crop, never squash the painting
    const s = w / CARD_W;
    ctx.translate(x, y - (CARD_H * s - h) / 2); ctx.scale(s, s);
  } else {
    ctx.translate(x, y); ctx.scale(w / CARD_W, h / CARD_H);
  }
  scene.paint(ctx, flip);
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10);
  ctx.strokeStyle = 'rgba(36,26,51,.55)'; ctx.lineWidth = 2; ctx.stroke();
}
function starShape(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.46 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function button(ctx, b, { active = false, label = b.label, sub = '', onPaper = false } = {}) {
  rr(ctx, b.x, b.y, b.w, b.h, 12,
    active ? PALETTE.gold : onPaper ? 'rgba(36,26,51,.08)' : 'rgba(247,236,212,.13)');
  ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 12);
  ctx.strokeStyle = active ? PALETTE.gold
    : onPaper ? 'rgba(36,26,51,.45)' : 'rgba(247,236,212,.45)';
  ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 - (sub ? 8 : 0), {
    font: `bold 17px ${FONT_UI}`, align: 'center',
    color: active || onPaper ? PALETTE.ink : PALETTE.cream,
  });
  if (sub) text(ctx, sub, b.x + b.w / 2, b.y + b.h / 2 + 13, {
    font: `12px ${FONT_UI}`, align: 'center',
    color: active ? PALETTE.ink : onPaper ? '#6b5a7a' : PALETTE.muted,
  });
}

// ------------------------------------------------------------------ gallery
function drawGallery(ctx, state) {
  const { save, hoverCard, t } = state;
  backdrop(ctx, t);
  text(ctx, 'SECOND LOOK', CENTER_X, 74, {
    font: `bold 64px ${FONT_DISPLAY}`, align: 'center', color: PALETTE.paper });
  text(ctx, 'P O S T C A R D S', CENTER_X, 126, {
    font: `bold 25px ${FONT_UI}`, align: 'center', color: PALETTE.gold });
  text(ctx, 'Six pairs of postcards. In each pair, the right one was quietly repainted —',
    CENTER_X, 166, { font: `italic 20px ${FONT_DISPLAY}`, align: 'center', color: PALETTE.paperDim });
  text(ctx, 'a lantern changed colour, a cat slipped away. Click every difference, on either card.',
    CENTER_X, 194, { font: `italic 20px ${FONT_DISPLAY}`, align: 'center', color: PALETTE.paperDim });
  const chips = [
    'Mouse or arrows + Enter', 'Hint −75 · miss −40 & −5s',
    `★ ${totalStars(save)} / ${SCENES.length * 3} stars collected`,
  ];
  let cx = CENTER_X - 430;
  for (const chip of chips) {
    ctx.font = `bold 15px ${FONT_UI}`;
    const w = ctx.measureText(chip).width + 34;
    rr(ctx, cx, 222, w, 34, 17, 'rgba(247,236,212,.12)');
    text(ctx, chip, cx + w / 2, 240, { font: `bold 15px ${FONT_UI}`, align: 'center' });
    cx += w + 18;
  }
  // legend: what the three marks mean, readable at contact-sheet size
  const legend = [
    [PALETTE.coral, 'orange ring = found'],
    ['#ff4757', 'red ✗ = miss'],
    [PALETTE.gold, 'gold dashes = hint'],
  ];
  let lx2 = CENTER_X - 330;
  for (const [color, label] of legend) {
    ctx.beginPath(); ctx.arc(lx2 + 9, 276, 8, 0, Math.PI * 2);
    ctx.strokeStyle = color; ctx.lineWidth = 3.5;
    if (color === PALETTE.gold) ctx.setLineDash([4, 3]);
    ctx.stroke(); ctx.setLineDash([]);
    text(ctx, label, lx2 + 26, 277, { font: `bold 15px ${FONT_UI}`, color: PALETTE.paperDim });
    ctx.font = `bold 15px ${FONT_UI}`;
    lx2 += ctx.measureText(label).width + 86;
  }
  SCENES.forEach((scene, i) => {
    const r = galleryCardRect(i);
    const locked = i >= save.unlocked;
    const lift = hoverCard === i && !locked ? -5 : 0;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    rr(ctx, r.x, r.y + lift, r.w, r.h, 14, PALETTE.paper);
    ctx.restore();
    drawSceneCard(ctx, scene, r.x + 10, r.y + 10 + lift, r.w - 20, 104, new Set(), true);
    text(ctx, `${i + 1}. ${scene.title}`, r.x + 16, r.y + 136 + lift, {
      font: `bold 20px ${FONT_DISPLAY}`, color: PALETTE.ink });
    text(ctx, `${scene.diffs.length} differences · ${formatClock(scene.seconds)}`,
      r.x + 16, r.y + 160 + lift, { font: `14px ${FONT_UI}`, color: '#6b5a7a' });
    const stars = save.stars[i] ?? 0;
    for (let s = 0; s < 3; s++)
      starShape(ctx, r.x + r.w - 76 + s * 26, r.y + 146 + lift, 11,
        s < stars ? PALETTE.gold : 'rgba(107,90,122,.3)');
    if (locked) {
      rr(ctx, r.x, r.y + lift, r.w, r.h, 14, 'rgba(25,16,46,.62)');
      text(ctx, 'Finish the previous postcard', r.x + r.w / 2, r.y + r.h / 2 + lift, {
        font: `bold 17px ${FONT_UI}`, align: 'center' });
    }
  });
  text(ctx, 'Original art, sounds and names — every postcard is painted in code.  Keys 1–6 open a card · M sound',
    CENTER_X, 700, { font: `14px ${FONT_UI}`, align: 'center', color: PALETTE.muted });
}

// ------------------------------------------------------------------ play
function foundRing(ctx, x, y, t, fresh) {
  const pulse = fresh ? 1 + Math.sin(t / 90) * 0.08 : 1;
  ctx.beginPath(); ctx.arc(x, y, 30 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.coral; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 36 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 24, y - 24, 12, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.teal; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 18, y - 24); ctx.lineTo(x + 22.5, y - 19.5);
  ctx.lineTo(x + 30, y - 29); ctx.stroke();
}
function drawPlay(ctx, state) {
  const { run, cursor, particles, missMarks, t, save } = state;
  const scene = SCENES[run.sceneIndex];
  backdrop(ctx, t);
  // header
  text(ctx, 'SECOND LOOK', 36, 40, { font: `bold 24px ${FONT_DISPLAY}`, color: PALETTE.paper });
  text(ctx, `${run.sceneIndex + 1} / ${SCENES.length} · ${scene.title} — ${scene.place}`,
    CENTER_X, 40, { font: `italic 21px ${FONT_DISPLAY}`, align: 'center', color: PALETTE.paperDim });
  const hud = [
    ['TIME', formatClock(run.secondsLeft), run.secondsLeft <= 20 && run.phase === 'playing'],
    ['SCORE', String(run.score), false],
    ['STREAK', run.streak > 1 ? `×${run.streak}` : '—', false],
  ];
  hud.forEach(([label, value, warn], i) => {
    const x = 946 + i * 102;
    rr(ctx, x, 18, 94, 50, 12, warn ? 'rgba(255,107,87,.3)' : 'rgba(247,236,212,.12)');
    text(ctx, label, x + 47, 32, { font: `bold 11px ${FONT_UI}`, align: 'center', color: PALETTE.muted });
    text(ctx, value, x + 47, 54, {
      font: `bold 22px ${FONT_UI}`, align: 'center', color: warn ? '#ffb3a3' : PALETTE.cream });
  });
  // the twin postcards on paper mounts
  for (const [x, flip, tag] of [
    [LEFT_X, new Set(), 'POSTCARD A · original'],
    [RIGHT_X, new Set(scene.diffs.map((d) => d.key)), 'POSTCARD B · repainted'],
  ]) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
    rr(ctx, x - 10, CARD_Y - 10, CARD_W + 20, CARD_H + 20, 16, PALETTE.paper);
    ctx.restore();
    drawSceneCard(ctx, scene, x, CARD_Y, CARD_W, CARD_H, flip);
    rr(ctx, x + 14, CARD_Y + CARD_H - 36, 208, 26, 13, 'rgba(25,16,46,.72)');
    text(ctx, tag, x + 118, CARD_Y + CARD_H - 22, {
      font: `bold 13px ${FONT_UI}`, align: 'center', color: PALETTE.paper });
  }
  // mirrored cursor rings + found rings + hint, on BOTH cards
  for (const ox of [LEFT_X, RIGHT_X]) {
    ctx.save();
    rr(ctx, ox, CARD_Y, CARD_W, CARD_H, 10); ctx.clip();
    ctx.translate(ox, CARD_Y);
    if (run.hintKey && run.phase === 'playing') {
      const d = scene.diffs.find((v) => v.key === run.hintKey);
      if (d) {
        ctx.beginPath(); ctx.arc(d.x, d.y, 40 + Math.sin(t / 160) * 7, 0, Math.PI * 2);
        ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t / 40; ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    for (const d of scene.diffs)
      if (run.found.has(d.key)) foundRing(ctx, d.x, d.y, t, run.lastFind?.key === d.key);
    for (const m of missMarks) {
      const age = (t - m.at) / 650;
      if (age >= 1) continue;
      ctx.globalAlpha = 1 - age;
      ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      const r = 13 + age * 8;
      ctx.beginPath();
      ctx.moveTo(m.x - r, m.y - r); ctx.lineTo(m.x + r, m.y + r);
      ctx.moveTo(m.x + r, m.y - r); ctx.lineTo(m.x - r, m.y + r); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (cursor.visible && run.phase === 'playing') {
      ctx.beginPath(); ctx.arc(cursor.x, cursor.y, 24, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(cursor.x, cursor.y, 24, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(36,26,51,.65)'; ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 7]); ctx.stroke(); ctx.setLineDash([]);
      circDot(ctx, cursor.x, cursor.y);
    }
    ctx.restore();
  }
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - (t - p.at) / 750);
    starShape(ctx, p.x, p.y, p.r, p.color);
  }
  ctx.globalAlpha = 1;
  // the big remaining counter, straddling the gap
  const left = remaining(run);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  ctx.beginPath(); ctx.arc(CENTER_X, CARD_Y + CARD_H / 2, 47, 0, Math.PI * 2);
  ctx.fillStyle = left === 0 ? PALETTE.teal : PALETTE.gold; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(CENTER_X, CARD_Y + CARD_H / 2, 47, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.paper; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, String(left), CENTER_X, CARD_Y + CARD_H / 2 - 10, {
    font: `bold 52px ${FONT_UI}`, align: 'center', color: PALETTE.ink });
  text(ctx, left === 1 ? 'LEFT' : 'REMAIN', CENTER_X, CARD_Y + CARD_H / 2 + 26, {
    font: `bold 13px ${FONT_UI}`, align: 'center', color: PALETTE.ink });
  rr(ctx, CENTER_X - 62, CARD_Y + CARD_H / 2 + 54, 124, 26, 13, 'rgba(25,16,46,.82)');
  text(ctx, `${run.found.size} of ${scene.diffs.length} found`, CENTER_X, CARD_Y + CARD_H / 2 + 68, {
    font: `bold 14px ${FONT_UI}`, align: 'center', color: PALETTE.paper });
  // message + found ledger
  rr(ctx, 236, 574, 808, 34, 17, 'rgba(25,16,46,.66)');
  text(ctx, run.message, CENTER_X, 592, {
    font: `italic 18px ${FONT_DISPLAY}`, align: 'center', color: PALETTE.paper });
  // Ledger: name every find that fits; the rest collapse into one chip so
  // a nearly-finished ten-difference card never overflows the stage.
  const chips = scene.diffs
    .filter((d) => run.found.has(d.key))
    .map((d) => ({ label: `✓ ${d.label}`, found: true }));
  if (left > 0) chips.push({ label: `${left} still hiding`, found: false });
  ctx.font = `bold 13px ${FONT_UI}`;
  let lx = 36;
  let shown = 0;
  for (const chip of chips) {
    const w = ctx.measureText(chip.label).width + 24;
    if (lx + w > 1110 && shown > 0) break;
    rr(ctx, lx, 620, w, 26, 13, chip.found ? 'rgba(46,196,182,.28)' : 'rgba(247,236,212,.1)');
    text(ctx, chip.label, lx + w / 2, 634, {
      font: `bold 13px ${FONT_UI}`, align: 'center',
      color: chip.found ? '#a8ecdf' : PALETTE.muted });
    lx += w + 8;
    shown += 1;
  }
  if (shown < chips.length) {
    const label = `+${chips.length - shown} more in the ledger`;
    const w = ctx.measureText(label).width + 24;
    rr(ctx, lx, 620, w, 26, 13, 'rgba(247,236,212,.1)');
    text(ctx, label, lx + w / 2, 634, {
      font: `bold 13px ${FONT_UI}`, align: 'center', color: PALETTE.muted });
  }
  for (const b of BUTTONS) {
    if (b.id === 'hint') button(ctx, b, { label: `Hint ×${run.hintsLeft}`, sub: '−75 pts · H' });
    else if (b.id === 'mute') button(ctx, b, { label: save.muted ? 'Muted' : 'Sound', sub: 'M' });
    else if (b.id === 'pause') button(ctx, b, { label: run.phase === 'paused' ? 'Resume' : 'Pause', sub: 'P' });
    else button(ctx, b, { sub: b.id === 'restart' ? 'R' : 'Esc' });
  }
  text(ctx, 'Click either postcard · arrows move the ring · Enter marks',
    CENTER_X, 674, { font: `14px ${FONT_UI}`, align: 'center', color: PALETTE.muted });
}
function circDot(ctx, x, y) {
  ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff'; ctx.fill();
}

// ------------------------------------------------------------------ overlays
function panel(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(16,10,32,.68)'; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  rr(ctx, 340, 128, 600, 448, 22, PALETTE.paper);
  ctx.restore();
  text(ctx, title, CENTER_X, 190, {
    font: `bold 44px ${FONT_DISPLAY}`, align: 'center', color: PALETTE.ink });
  text(ctx, subtitle, CENTER_X, 232, {
    font: `italic 19px ${FONT_DISPLAY}`, align: 'center', color: '#6b5a7a' });
}
function drawEnd(ctx, state) {
  const { run, t } = state;
  const scene = SCENES[run.sceneIndex];
  const won = run.phase === 'complete';
  if (won) { // confetti stars drifting over the dimmed cards
    for (let i = 0; i < 42; i++) {
      const x = (i * 149 + 30) % STAGE_W;
      const y = ((i * 67 + t / 14) % (STAGE_H + 40)) - 20;
      starShape(ctx, x, y, 5 + (i % 4) * 2,
        [PALETTE.gold, PALETTE.coral, PALETTE.teal, PALETTE.paper][i % 4]);
    }
  }
  panel(ctx, won ? 'Every repaint found!' : 'The light ran out',
    won ? scene.title : `${remaining(run)} differences still hide in ${scene.title}.`);
  if (won) for (let s = 0; s < 3; s++)
    starShape(ctx, CENTER_X - 74 + s * 74, 300, 34,
      s < run.stars ? PALETTE.gold : 'rgba(107,90,122,.28)');
  else text(ctx, `${run.found.size} of ${scene.diffs.length} found`, CENTER_X, 300, {
    font: `bold 34px ${FONT_UI}`, align: 'center', color: PALETTE.ink });
  const rows = [
    ['Differences', `${run.found.size} / ${scene.diffs.length}`],
    ['Best streak', `×${Math.max(1, run.bestStreak)}`],
    ['Mistakes', String(run.mistakes)],
    ['Hints used', String(run.hintsUsed)],
    ...(won ? [['Time bonus', `+${run.timeBonus}`]] : []),
    ['Score', String(run.score)],
  ];
  rows.forEach(([k, v], i) => {
    const y = 348 + i * 27;
    text(ctx, k, CENTER_X - 170, y, { font: `17px ${FONT_UI}`, color: '#6b5a7a' });
    text(ctx, v, CENTER_X + 170, y, {
      font: `bold 19px ${FONT_UI}`, align: 'right', color: PALETTE.ink });
  });
  const last = run.sceneIndex >= SCENES.length - 1;
  for (const b of OVERLAY_BUTTONS) {
    if (b.id === 'next' && (!won || last)) continue;
    button(ctx, b, { active: b.id === 'next' || (!won && b.id === 'replay'),
      onPaper: true, label: b.id === 'next' && last ? 'Gallery' : b.label });
  }
  if (won && last) text(ctx, 'That was the last postcard — the album is complete!',
    CENTER_X, 486, { font: `italic 17px ${FONT_DISPLAY}`, align: 'center', color: '#6b5a7a' });
}
function drawPause(ctx, state) {
  panel(ctx, 'Paused', 'The postcards will wait. They are very patient.');
  const lines = [
    'Click either postcard where it differs from its twin.',
    'The ring mirrors on both cards so your eyes can compare.',
    'Arrows move the ring (Shift = fine), Enter marks.',
    'H hint (−75) · miss −40 and −5s · streaks pay extra.',
    'P resume · R restart · M sound · Esc gallery · 1–6 cards',
  ];
  lines.forEach((s, i) => text(ctx, s, CENTER_X, 300 + i * 38, {
    font: `19px ${FONT_UI}`, align: 'center', color: PALETTE.ink }));
  button(ctx, { x: CENTER_X - 90, y: 508, w: 180, h: 50 },
    { active: true, onPaper: true, label: 'Resume' });
}

export function draw(ctx, state) {
  if (state.screen === 'gallery') { drawGallery(ctx, state); return; }
  drawPlay(ctx, state);
  if (state.run.phase === 'complete' || state.run.phase === 'failed') drawEnd(ctx, state);
  else if (state.run.phase === 'paused') drawPause(ctx, state);
}
