// Second Look Postcards — shared constants.
// Every postcard pair is drawn in a 560x460 local space; the render layer
// places two of them side by side on a 1280x720 stage.

export const STAGE_W = 1280;
export const STAGE_H = 720;

export const CARD_W = 560;
export const CARD_H = 460;
export const CARD_Y = 96;
export const LEFT_X = 36;
export const RIGHT_X = 684; // 684 + 560 = 1244, mirrored margin
export const CENTER_X = STAGE_W / 2;

export const CLICK_RADIUS = 34;   // generous: a tap near the repaint counts
export const HINTS_PER_CARD = 3;
export const HINT_COST = 75;
export const MISS_COST = 40;
export const MISS_SECONDS = 5;
export const FIND_POINTS = 150;
export const STREAK_STEP = 25;    // each chained find adds this much more
export const TIME_BONUS_PER_SEC = 4;

export const SAVE_KEY = 'second-look-postcards-v1';

export const PALETTE = {
  ink: '#241a33',
  paper: '#f7ecd4',
  paperDim: '#e8d9b8',
  plum: '#2a1c44',
  plumDeep: '#19102e',
  gold: '#f2b544',
  coral: '#ff6b57',
  teal: '#2ec4b6',
  cream: '#fff6e0',
  muted: '#b9a8d9',
};

export const FONT_DISPLAY = "Georgia, 'Times New Roman', serif";
export const FONT_UI = "'Trebuchet MS', Verdana, sans-serif";

// Quadrant phrasing for hints: warm, specific, never a giveaway coordinate.
export function quadrantPhrase(x, y) {
  const col = x < CARD_W / 3 ? 'on the left' : x > (CARD_W * 2) / 3 ? 'on the right' : 'in the middle';
  const row = y < CARD_H / 3 ? 'up high' : y > (CARD_H * 2) / 3 ? 'down low' : 'at eye level';
  return `look ${row}, ${col}`;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function starsFor({ mistakes, hintsUsed, secondsLeft, parSeconds }) {
  let stars = 1;
  if (mistakes <= 2 && hintsUsed <= 1) stars = 2;
  if (mistakes === 0 && hintsUsed === 0 && secondsLeft >= parSeconds * 0.25) stars = 3;
  return stars;
}
