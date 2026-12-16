// Six postcard pairs, painted entirely with canvas code — no image files.
// Each painter receives the set of difference keys that the RIGHT postcard
// flips; the left postcard is painted with an empty set. A difference is
// always semantic (a colour changed, a cat slipped away, a clock walked),
// never a stray pixel.

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, width = 3, cap = 'round') {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = cap; ctx.stroke();
}
function poly(ctx, points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function star(ctx, x, y, r, fill, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function cloud(ctx, x, y, s, fill) {
  ell(ctx, x, y, 34 * s, 15 * s, fill);
  ell(ctx, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ell(ctx, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill);
  ell(ctx, x + 2 * s, y - 9 * s, 22 * s, 13 * s, fill);
}
function pine(ctx, x, y, h, fill, trunk = '#5a3d2b') {
  rr(ctx, x - 4, y - 12, 8, 14, 2, trunk);
  tri(ctx, x, y - h, x - h * 0.34, y - h * 0.38, x + h * 0.34, y - h * 0.38, fill);
  tri(ctx, x, y - h * 0.78, x - h * 0.42, y - 10, x + h * 0.42, y - 10, fill);
}
function cat(ctx, x, y, s, fill) {
  ell(ctx, x, y, 16 * s, 11 * s, fill);                    // body
  circ(ctx, x + 14 * s, y - 10 * s, 9 * s, fill);          // head
  tri(ctx, x + 7 * s, y - 16 * s, x + 9 * s, y - 25 * s, x + 13 * s, y - 17 * s, fill);
  tri(ctx, x + 16 * s, y - 17 * s, x + 21 * s, y - 25 * s, x + 22 * s, y - 15 * s, fill);
  ctx.beginPath();                                          // tail curl
  ctx.arc(x - 18 * s, y - 6 * s, 9 * s, Math.PI * 0.4, Math.PI * 1.5);
  ctx.strokeStyle = fill; ctx.lineWidth = 4.5 * s; ctx.lineCap = 'round'; ctx.stroke();
  circ(ctx, x + 17 * s, y - 11 * s, 1.6 * s, '#ffd166');   // eye
}
function lantern(ctx, x, y, body, glow = true) {
  if (glow) { const g = ctx.createRadialGradient(x, y, 2, x, y, 34);
    g.addColorStop(0, 'rgba(255,214,120,.55)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    circ(ctx, x, y, 34, g); }
  ell(ctx, x, y, 13, 16, body);
  rr(ctx, x - 6, y - 20, 12, 5, 2, '#3a2a1a');
  rr(ctx, x - 6, y + 15, 12, 5, 2, '#3a2a1a');
  line(ctx, x, y + 20, x, y + 30, '#e8c87a', 2);
  circ(ctx, x, y + 33, 3, '#e8c87a');
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1.5;
  for (const dx of [-8, 0, 8]) { ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(dx) + 4, 16, 0, 0, Math.PI * 2); ctx.stroke(); }
}
const STARS = [[30,40],[80,90],[130,34],[190,66],[250,28],[320,54],[390,30],
  [440,96],[520,44],[60,150],[500,150],[350,110],[160,120],[270,96]];

// ---------------------------------------------------------------- ferry
function paintFerry(ctx, flip) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 460, [[0, '#1b2450'], [.55, '#33407e'], [1, '#5a4a8a']]);
  ctx.fillRect(0, 0, 560, 460);
  for (const [x, y] of STARS) star(ctx, x, y, 3.2, 'rgba(255,240,200,.85)');
  // moon: crescent on the left card, full on the repaint
  circ(ctx, 472, 72, 32, '#f7e3ac');
  if (!flip.has('moon')) circ(ctx, 488, 62, 28, '#232c5c');
  circ(ctx, 460, 84, 5, 'rgba(210,180,110,.5)');
  // far hills + shore houses
  poly(ctx, [[0,300],[90,238],[190,292],[300,228],[420,290],[560,244],[560,330],[0,330]], '#2c3568');
  for (const [x, y, c] of [[52,286,'#f2b544'],[118,296,'#ffd166'],[452,282,'#f2b544'],[512,294,'#ffe3a3']]) {
    rr(ctx, x, y, 26, 20, 2, '#3d3468'); tri(ctx, x - 3, y, x + 13, y - 13, x + 29, y, '#241a44');
    rr(ctx, x + 9, y + 7, 8, 9, 1, c);
  }
  // river
  ctx.fillStyle = grad(ctx, 0, 318, 0, 460, [[0, '#2e4a7a'], [1, '#1c2c52']]);
  ctx.fillRect(0, 318, 560, 142);
  ctx.strokeStyle = 'rgba(160,200,255,.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 336 + i * 14, x = (i * 67) % 480;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 22, y - 4, x + 46, y); ctx.stroke();
  }
  ell(ctx, 472, 352, 26, 5, 'rgba(247,227,172,.35)');
  ell(ctx, 466, 376, 18, 4, 'rgba(247,227,172,.25)');
  // dock + signpost (arrow flips) + cat (vanishes)
  rr(ctx, 0, 384, 168, 12, 3, '#6b4a33');
  for (const x of [18, 74, 140]) rr(ctx, x, 392, 10, 42, 2, '#54382a');
  line(ctx, 118, 384, 118, 292, '#54382a', 7);
  rr(ctx, 88, 286, 62, 26, 4, '#8a623f');
  if (flip.has('sign')) poly(ctx, [[98,299],[128,290],[128,296],[140,296],[140,302],[128,302],[128,308]], '#ffe3a3');
  else poly(ctx, [[138,299],[108,290],[108,296],[96,296],[96,302],[108,302],[108,308]], '#ffe3a3');
  if (!flip.has('cat')) cat(ctx, 58, 372, 1, '#17122b');
  lantern(ctx, 30, 336, '#ff8c66');
  line(ctx, 30, 384, 30, 356, '#54382a', 5);
  // ferry hull + cabin
  poly(ctx, [[168,352],[428,352],[402,396],[196,396]], '#7a3b3b');
  rr(ctx, 168, 344, 260, 12, 4, '#a05252');
  rr(ctx, 232, 282, 150, 64, 6, '#f2e2c4');
  poly(ctx, [[222,284],[307,252],[392,284]], '#4a3566');
  for (const x of [248, 282, 348]) rr(ctx, x, 300, 24, 28, 3, '#ffd166');
  rr(ctx, 314, 300, 24, 28, 3, flip.has('window') ? '#2c2c44' : '#ffd166'); // window goes dark
  ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 2;
  for (const x of [248, 282, 314, 348]) { ctx.strokeRect(x, 300, 24, 28);
    line(ctx, x + 12, 300, x + 12, 328, '#8a6a4a', 1.5); }
  ell(ctx, 300, 404, 130, 8, 'rgba(255,180,120,.22)');
  // mast, flag (vanishes), lantern string (one changes colour)
  line(ctx, 300, 252, 300, 118, '#54382a', 6);
  if (!flip.has('flag')) poly(ctx, [[300,118],[340,130],[300,144]], '#ff6b57');
  ctx.strokeStyle = 'rgba(255,227,163,.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(196, 268); ctx.quadraticCurveTo(300, 196, 404, 268); ctx.stroke();
  lantern(ctx, 228, 240, flip.has('lantern') ? '#2ec4b6' : '#ff5d5d');
  lantern(ctx, 300, 224, '#f2b544');
  lantern(ctx, 372, 240, '#ff8fab');
  // passenger with umbrella (stripes become solid)
  circ(ctx, 430, 306, 10, '#f2c49b');
  rr(ctx, 420, 316, 20, 30, 6, '#2ec4b6');
  ctx.beginPath(); ctx.arc(430, 292, 34, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = flip.has('umbrella') ? '#7b5ea7' : '#ff6b57'; ctx.fill();
  if (!flip.has('umbrella')) {
    ctx.save(); ctx.beginPath(); ctx.arc(430, 292, 34, Math.PI, 0); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#fff3d6';
    for (const dx of [-22, 0, 22]) ctx.fillRect(430 + dx - 5, 254, 10, 40);
    ctx.restore();
  }
  line(ctx, 430, 292, 430, 262, '#3a2a1a', 3);
  // jumping fish (vanishes) + reeds
  if (!flip.has('fish')) {
    ctx.save(); ctx.translate(496, 374); ctx.rotate(-0.5);
    ell(ctx, 0, 0, 20, 9, '#7fd1c8'); tri(ctx, -18, 0, -32, -10, -32, 10, '#4aa79e');
    circ(ctx, 11, -2, 2.6, '#173a3a'); ctx.restore();
    ctx.strokeStyle = 'rgba(190,230,255,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(496, 392, 16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  }
  ctx.strokeStyle = '#3f7a5a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const x of [520, 534, 548]) {
    ctx.beginPath(); ctx.moveTo(x, 460); ctx.quadraticCurveTo(x - 6, 420, x + 4, 392); ctx.stroke();
  }
}

// ---------------------------------------------------------------- kitchen
function paintKitchen(ctx, flip) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 460, [[0, '#fdf0d5'], [1, '#f6ddae']]);
  ctx.fillRect(0, 0, 560, 460);
  ctx.fillStyle = '#e8c48f'; ctx.fillRect(0, 372, 560, 88);
  ctx.strokeStyle = 'rgba(160,110,60,.35)'; ctx.lineWidth = 2;
  for (let x = 40; x < 560; x += 72) line(ctx, x, 372, x - 18, 460, 'rgba(160,110,60,.3)', 2);
  ell(ctx, 280, 424, 180, 26, '#d96f5a'); ell(ctx, 280, 424, 140, 18, '#e88a72');
  // window, curtains (a polka dot vanishes), bird on the sill (vanishes)
  rr(ctx, 52, 56, 170, 196, 8, '#a8d8ea');
  circ(ctx, 92, 96, 20, '#ffd166'); cloud(ctx, 168, 92, 0.62, '#ffffff');
  poly(ctx, [[52,252],[120,196],[178,236],[222,206],[222,252]], '#7fb069');
  ctx.strokeStyle = '#8a623f'; ctx.lineWidth = 7; ctx.strokeRect(52, 56, 170, 196);
  line(ctx, 137, 56, 137, 252, '#8a623f', 5); line(ctx, 52, 154, 222, 154, '#8a623f', 5);
  for (const cx of [66, 208]) {
    poly(ctx, [[cx - 16, 48],[cx + 16, 48],[cx + 10, 168],[cx - 10, 168]], '#ff8fab');
    for (let i = 0; i < 4; i++) circ(ctx, cx + (i % 2 ? 6 : -6), 76 + i * 26, 4.5, '#fff3d6');
  }
  if (!flip.has('curtain')) circ(ctx, 208, 128, 4.5, '#fff3d6');
  else circ(ctx, 208, 128, 4.5, '#ff8fab');
  if (!flip.has('bird')) {
    ell(ctx, 108, 238, 15, 11, '#4a90d9'); circ(ctx, 120, 229, 8, '#4a90d9');
    tri(ctx, 127, 229, 137, 232, 127, 235, '#f2b544');
    ell(ctx, 104, 238, 9, 6, '#3570b0'); circ(ctx, 122, 227, 2, '#17304a');
    line(ctx, 104, 249, 104, 256, '#8a623f', 2); line(ctx, 112, 249, 112, 256, '#8a623f', 2);
  }
  // wall clock (hands walk an hour)
  circ(ctx, 472, 92, 40, '#fffaf0');
  ctx.beginPath(); ctx.arc(472, 92, 40, 0, Math.PI * 2);
  ctx.strokeStyle = '#8a623f'; ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6;
    circ(ctx, 472 + Math.sin(a) * 31, 92 - Math.cos(a) * 31, 2.4, '#8a623f'); }
  const hourA = flip.has('clock') ? (10.15 / 12) * Math.PI * 2 : (7.15 / 12) * Math.PI * 2;
  line(ctx, 472, 92, 472 + Math.sin(hourA) * 20, 92 - Math.cos(hourA) * 20, '#3a2a1a', 5);
  line(ctx, 472, 92, 472 + 8, 92 - 27, '#3a2a1a', 3.5);
  circ(ctx, 472, 92, 4, '#ff6b57');
  // shelf with jars (one label's heart becomes a star)
  rr(ctx, 320, 196, 210, 10, 3, '#8a623f');
  const jars = [[342, '#ff8fab'], [392, '#f2b544'], [442, '#7fb069'], [492, '#a8d8ea']];
  for (const [x, c] of jars) {
    rr(ctx, x - 17, 148, 34, 48, 6, 'rgba(255,255,255,.75)');
    rr(ctx, x - 14, 162, 28, 31, 5, c); rr(ctx, x - 18, 140, 36, 10, 3, '#8a623f');
  }
  if (flip.has('jar')) star(ctx, 392, 177, 9, '#fff3d6');
  else { circ(ctx, 387, 173, 6, '#fff3d6'); circ(ctx, 397, 173, 6, '#fff3d6');
    tri(ctx, 381, 176, 403, 176, 392, 190, '#fff3d6'); }
  // stove, kettle, oven mitt (changes colour)
  rr(ctx, 56, 292, 128, 96, 8, '#5a6b7a'); rr(ctx, 68, 322, 104, 54, 6, '#2c3540');
  rr(ctx, 76, 330, 88, 38, 4, '#ff9e57');
  for (const x of [84, 120, 156]) circ(ctx, x, 306, 11, '#2c3540');
  ell(ctx, 120, 282, 26, 18, '#c94f4f'); rr(ctx, 112, 258, 16, 10, 3, '#8a3333');
  ctx.beginPath(); ctx.arc(120, 272, 20, Math.PI, 0);
  ctx.strokeStyle = '#8a3333'; ctx.lineWidth = 4; ctx.stroke();
  const mitt = flip.has('mitt') ? '#5a9e6f' : '#f28c38';
  ell(ctx, 212, 300, 15, 24, mitt, 0.25); ell(ctx, 226, 312, 9, 13, mitt, 0.7);
  rr(ctx, 198, 272, 26, 12, 4, '#fff3d6');
  // hanging plant (a leaf vanishes)
  line(ctx, 500, 0, 500, 196, '#8a623f', 3);
  poly(ctx, [[478,196],[522,196],[512,232],[488,232]], '#c96f4a');
  const leaves = [[478,182,-0.7],[492,168,-0.3],[508,166,0.25],[524,182,0.7],[500,156,0]];
  leaves.forEach(([x, y, r], i) => {
    if (flip.has('plant') && i === 3) return;
    ell(ctx, x, y, 9, 20, i % 2 ? '#5a9e6f' : '#7fb069', r);
  });
  // table: pancake stack (top cake vanishes), mug (colour), fruit, cat below
  rr(ctx, 196, 352, 280, 14, 4, '#8a623f');
  rr(ctx, 216, 366, 12, 58, 3, '#6b4a33'); rr(ctx, 444, 366, 12, 58, 3, '#6b4a33');
  ell(ctx, 292, 350, 62, 12, '#ffffff');
  const cakes = flip.has('pancakes') ? 3 : 4;
  for (let i = 0; i < cakes; i++)
    ell(ctx, 292 + (i % 2 ? 3 : -3), 340 - i * 13, 46 - i * 2, 11, i % 2 ? '#eec27a' : '#f6d492');
  rr(ctx, 282, 340 - cakes * 13 - 4, 20, 12, 3, '#ffe9a8');       // butter
  ell(ctx, 292, 336 - cakes * 13, 26, 7, 'rgba(180,110,40,.75)'); // syrup
  circ(ctx, 262, 322 - (cakes - 3) * 13, 7, '#d94f6a');           // berry
  const mug = flip.has('mug') ? '#2a9d8f' : '#e4572e';
  rr(ctx, 386, 318, 34, 34, 5, mug);
  ctx.beginPath(); ctx.arc(426, 335, 11, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = mug; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = 'rgba(140,140,160,.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(398, 308); ctx.quadraticCurveTo(392, 294, 400, 282); ctx.stroke();
  ell(ctx, 452, 348, 30, 10, '#4a90d9');
  circ(ctx, 438, 336, 11, '#ff8c42'); circ(ctx, 456, 334, 11, '#d94f6a'); circ(ctx, 448, 324, 10, '#ffd166');
  cat(ctx, 330, 412, 0.95, '#8a7a6a');
  // fridge magnets decoy
  rr(ctx, 486, 268, 58, 118, 7, '#bfe3dd'); line(ctx, 486, 306, 544, 306, '#8fc4ba', 3);
  star(ctx, 504, 288, 7, '#ff6b57'); circ(ctx, 526, 330, 6, '#f2b544'); circ(ctx, 502, 352, 6, '#4a90d9');
}

// ---------------------------------------------------------------- reef
function paintReef(ctx, flip) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 460, [[0, '#7fd8e8'], [.5, '#2a9db8'], [1, '#14607e']]);
  ctx.fillRect(0, 0, 560, 460);
  ctx.fillStyle = 'rgba(255,255,220,.16)';
  for (const x of [60, 190, 330, 460]) poly(ctx, [[x,0],[x + 44,0],[x + 110,460],[x + 30,460]], 'rgba(255,255,220,.13)');
  poly(ctx, [[0,402],[140,382],[300,398],[440,380],[560,396],[560,460],[0,460]], '#f2ddae');
  for (const [x, y] of [[70,428],[210,438],[380,430],[510,440]]) ell(ctx, x, y, 26, 7, 'rgba(210,180,120,.6)');
  // seaweed forest (one frond is cropped short)
  const fronds = [[36, 150], [66, 196], [96, 132], [478, 168], [512, 210], [540, 140]];
  fronds.forEach(([x, h], i) => {
    const tall = flip.has('seaweed') && i === 1 ? 92 : h;
    ctx.strokeStyle = i % 2 ? '#2e8b6e' : '#3aa87e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 430);
    ctx.bezierCurveTo(x - 16, 430 - tall * .4, x + 16, 430 - tall * .7, x - 4, 430 - tall);
    ctx.stroke();
  });
  // coral branches + anemone
  ctx.strokeStyle = '#ff8fab'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (const [x, y, dx, dy] of [[150,420,-24,-52],[150,420,4,-66],[150,420,30,-44],
      [420,424,-20,-44],[420,424,14,-58]]) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + dx * .4, y + dy * .6, x + dx, y + dy); ctx.stroke();
    circ(ctx, x + dx, y + dy, 7, '#ffb3c8');
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * Math.PI;
    line(ctx, 252 + Math.cos(a) * 20, 424 - Math.sin(a) * 16, 252 + Math.cos(a) * 30, 424 - Math.sin(a) * 30, '#b388e8', 5);
  }
  ell(ctx, 252, 428, 26, 10, '#8a5fc0');
  // turtle (a shell spot vanishes)
  ell(ctx, 196, 196, 30, 12, '#5a9e7a', -0.5); ell(ctx, 330, 210, 30, 12, '#5a9e7a', 0.5);
  ell(ctx, 272, 178, 74, 48, '#3f7a5a');
  ell(ctx, 272, 174, 60, 38, '#5a9e6f');
  ctx.strokeStyle = 'rgba(30,70,45,.55)'; ctx.lineWidth = 3;
  for (const [x, y, r] of [[244,158,17],[286,150,15],[262,188,16],[304,182,13],[228,182,12]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  }
  if (!flip.has('turtle')) circ(ctx, 286, 150, 8, '#2e5a40');
  circ(ctx, 352, 162, 19, '#7fb98a');
  circ(ctx, 358, 158, 3.4, '#173a2a'); ell(ctx, 364, 170, 6, 3.5, 'rgba(255,150,150,.7)');
  // clownfish (its white stripe vanishes) + school decoys
  const fish = (x, y, s, body, stripe) => {
    ell(ctx, x, y, 24 * s, 14 * s, body);
    tri(ctx, x - 22 * s, y, x - 38 * s, y - 13 * s, x - 38 * s, y + 13 * s, body);
    if (stripe) { ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, 24 * s, 14 * s, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 4 * s, y - 16 * s, 9 * s, 32 * s); ctx.restore(); }
    circ(ctx, x + 14 * s, y - 3 * s, 3 * s, '#173a3a');
    ell(ctx, x + 2 * s, y + 10 * s, 9 * s, 5 * s, body, 0.5);
  };
  fish(118, 138, 1, '#ff8c42', !flip.has('clownfish'));
  fish(452, 196, 0.8, '#ffd166', true);
  fish(496, 150, 0.62, '#ff8fab', false);
  fish(84, 238, 0.7, '#7fd1c8', true);
  fish(392, 96, 0.58, '#a8d8ea', false);
  // jellyfish decoy
  ctx.beginPath(); ctx.arc(158, 78, 24, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = 'rgba(255,179,200,.85)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,143,171,.8)'; ctx.lineWidth = 3.5;
  for (const dx of [-16, -6, 5, 16]) { ctx.beginPath(); ctx.moveTo(158 + dx, 78);
    ctx.quadraticCurveTo(158 + dx - 6, 102, 158 + dx + 3, 126); ctx.stroke(); }
  // bubbles (one of the trio vanishes)
  const bubbles = [[430, 118, 9], [452, 92, 7], [438, 66, 5]];
  bubbles.forEach(([x, y, r], i) => {
    if (flip.has('bubbles') && i === 0) return;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.stroke();
    circ(ctx, x - r * .35, y - r * .35, r * .28, 'rgba(255,255,255,.9)');
  });
  // treasure chest (lid closes)
  rr(ctx, 116, 386, 84, 42, 5, '#8a5a33');
  if (flip.has('chest')) { ctx.beginPath(); ctx.arc(158, 388, 42, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = '#a06a3a'; ctx.fill(); }
  else { ctx.save(); ctx.translate(116, 388); ctx.rotate(-0.85);
    ctx.beginPath(); ctx.arc(42, 0, 42, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = '#a06a3a'; ctx.fill(); ctx.restore();
    circ(ctx, 140, 384, 9, '#ffd166'); circ(ctx, 162, 380, 10, '#ffe3a3'); circ(ctx, 182, 385, 8, '#ffd166'); }
  rr(ctx, 150, 392, 16, 20, 3, '#f2b544'); circ(ctx, 158, 400, 4, '#8a5a1a');
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 4; ctx.strokeRect(116, 386, 84, 42);
  // open shell with pearl (pearl vanishes)
  ctx.beginPath(); ctx.arc(348, 420, 30, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = '#ffb3c8'; ctx.fill();
  ctx.strokeStyle = 'rgba(190,90,130,.6)'; ctx.lineWidth = 2.5;
  for (const a of [0.25, 0.5, 0.75]) { ctx.beginPath(); ctx.moveTo(348, 420);
    ctx.lineTo(348 + Math.cos(Math.PI * (1 - a)) * 29, 420 - Math.sin(Math.PI * a) * 29); ctx.stroke(); }
  ell(ctx, 348, 424, 32, 11, '#ff8fab');
  if (!flip.has('pearl')) { circ(ctx, 348, 410, 10, '#fff6fa'); circ(ctx, 344, 406, 3.5, '#ffffff'); }
  // starfish (changes colour) + crab (big claw shrinks)
  star(ctx, 452, 402, 24, flip.has('starfish') ? '#9b6dd6' : '#ff7a9e', -Math.PI / 2 + 0.3);
  for (const [dx, dy] of [[0,0],[-9,6],[9,6],[0,-11]]) circ(ctx, 452 + dx, 402 + dy, 3, 'rgba(255,255,255,.75)');
  ell(ctx, 508, 356, 24, 16, '#e4572e');
  circ(ctx, 500, 338, 5, '#ffffff'); circ(ctx, 516, 338, 5, '#ffffff');
  circ(ctx, 500, 338, 2.4, '#173a3a'); circ(ctx, 516, 338, 2.4, '#173a3a');
  circ(ctx, 476, 336, flip.has('crab') ? 8 : 15, '#e4572e');
  circ(ctx, 540, 340, 10, '#e4572e');
  ctx.strokeStyle = '#c94a24'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(508 + s * 20, 362 + i * 4);
    ctx.lineTo(508 + s * (34 + i * 4), 374 + i * 5); ctx.stroke();
  }
  ell(ctx, 306, 438, 18, 9, '#ffb3c8'); ell(ctx, 96, 442, 14, 7, '#fff3d6');
}

// ---------------------------------------------------------------- meadow
function balloon(ctx, x, y, s, colors, dots) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, 52 * s, 62 * s, 0, 0, Math.PI * 2); ctx.clip();
  const w = (104 * s) / colors.length;
  colors.forEach((c, i) => { ctx.fillStyle = c;
    ctx.fillRect(x - 52 * s + i * w, y - 64 * s, w + 1, 130 * s); });
  if (dots) for (const [dx, dy] of [[-26,-24],[0,-38],[26,-24],[-13,8],[14,8],[0,34]])
    circ(ctx, x + dx * s, y + dy * s, 7 * s, 'rgba(255,255,255,.85)');
  ell(ctx, x - 20 * s, y - 26 * s, 13 * s, 26 * s, 'rgba(255,255,255,.28)', 0.35);
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(x, y, 52 * s, 62 * s, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(90,50,30,.35)'; ctx.lineWidth = 2.5; ctx.stroke();
  line(ctx, x - 26 * s, y + 52 * s, x - 15 * s, y + 88 * s, '#6b4a33', 2.5);
  line(ctx, x + 26 * s, y + 52 * s, x + 15 * s, y + 88 * s, '#6b4a33', 2.5);
  rr(ctx, x - 18 * s, y + 86 * s, 36 * s, 26 * s, 4, '#a06a3a');
  ctx.strokeStyle = 'rgba(90,50,30,.5)'; ctx.lineWidth = 2;
  line(ctx, x - 18 * s, y + 95 * s, x + 18 * s, y + 95 * s, 'rgba(90,50,30,.5)', 2);
}
function paintMeadow(ctx, flip) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 460, [[0, '#aee3f5'], [.6, '#d8f3e3'], [1, '#bfe8b0']]);
  ctx.fillRect(0, 0, 560, 460);
  circ(ctx, 508, 56, 28, '#ffd166');
  ctx.strokeStyle = 'rgba(242,181,68,.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4;
    line(ctx, 508 + Math.cos(a) * 36, 56 + Math.sin(a) * 36,
      508 + Math.cos(a) * 46, 56 + Math.sin(a) * 46, 'rgba(242,181,68,.8)', 4); }
  cloud(ctx, 84, 58, 0.9, '#ffffff'); cloud(ctx, 300, 44, 0.7, '#ffffff');
  cloud(ctx, 452, 150, 0.6, 'rgba(255,255,255,.9)');
  ctx.strokeStyle = '#4a6b8a'; ctx.lineWidth = 2.5;
  for (const [x, y] of [[232,84],[262,70],[420,64]]) {
    ctx.beginPath(); ctx.arc(x - 8, y, 8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 8, y, 8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  // rolling hills
  ell(ctx, 90, 478, 300, 150, '#8fd07a'); ell(ctx, 480, 486, 320, 160, '#76bd63');
  ell(ctx, 280, 500, 360, 130, '#a5dd8f');
  // windmill barn (a blade vanishes)
  rr(ctx, 38, 268, 74, 66, 4, '#c94f4f');
  poly(ctx, [[30,270],[75,238],[120,270]], '#8a3333');
  rr(ctx, 62, 296, 26, 38, 3, '#fff3d6'); rr(ctx, 46, 280, 16, 16, 2, '#a8d8ea');
  line(ctx, 75, 238, 75, 196, '#6b4a33', 5);
  for (let i = 0; i < 4; i++) {
    if (flip.has('windmill') && i === 0) continue;
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    poly(ctx, [[75,196],[75 + Math.cos(a) * 42, 196 + Math.sin(a) * 42],
      [75 + Math.cos(a + 0.32) * 30, 196 + Math.sin(a + 0.32) * 30]], '#f2e2c4');
  }
  circ(ctx, 75, 196, 6, '#6b4a33');
  // big balloon (a stripe changes colour, its basket flag vanishes)
  const stripes = ['#ff6b57', '#ffd166', flip.has('stripes') ? '#9b6dd6' : '#2ec4b6', '#ff8fab', '#4a90d9'];
  balloon(ctx, 196, 142, 1, stripes, false);
  circ(ctx, 188, 238, 8, '#f2c49b'); rr(ctx, 180, 246, 16, 14, 4, '#4a90d9');
  if (!flip.has('flag')) { line(ctx, 214, 228, 214, 202, '#6b4a33', 3);
    poly(ctx, [[214,202],[238,208],[214,216]], '#ff6b57'); }
  // small balloon (its polka dots vanish) + kite (vanishes)
  balloon(ctx, 384, 96, 0.58, ['#ffd166', '#ff8fab', '#ffd166'], !flip.has('dots'));
  if (!flip.has('kite')) {
    poly(ctx, [[468,72],[492,104],[468,140],[444,104]], '#9b6dd6');
    poly(ctx, [[468,72],[492,104],[468,104]], '#b388e8');
    line(ctx, 468, 140, 452, 196, 'rgba(90,70,40,.7)', 2);
    for (const [x, y, c] of [[462,158,'#ff6b57'],[456,178,'#ffd166']])
      poly(ctx, [[x-8,y],[x+8,y],[x,y+10]], c);
  }
  // picnic: umbrella (colour), blanket, basket, lemonade
  poly(ctx, [[330,382],[452,382],[428,420],[354,420]], '#ff8fab');
  ctx.fillStyle = '#fff3d6';
  for (const [x, y] of [[366,396],[402,396],[384,410]]) rr(ctx, x - 9, y - 5, 18, 10, 2, '#fff3d6');
  rr(ctx, 404, 356, 34, 26, 4, '#a06a3a'); rr(ctx, 404, 356, 34, 8, 3, '#8a5a33');
  circ(ctx, 360, 368, 10, '#ffd166'); rr(ctx, 352, 358, 16, 20, 3, 'rgba(255,236,170,.9)');
  line(ctx, 446, 382, 446, 300, '#6b4a33', 5);
  ctx.beginPath(); ctx.arc(446, 302, 52, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = flip.has('umbrella') ? '#2a9d8f' : '#ff6b57'; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(446, 302, 52, Math.PI, 0); ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#fff3d6'; for (const dx of [-34, 0, 34]) ctx.fillRect(446 + dx - 8, 246, 16, 58);
  ctx.restore();
  // dog (its spot vanishes) + sheep (one wanders off)
  ell(ctx, 132, 392, 30, 18, '#f2e2c4');
  if (!flip.has('dog')) ell(ctx, 124, 386, 13, 10, '#8a5a33');
  circ(ctx, 164, 378, 15, '#f2e2c4'); ell(ctx, 156, 368, 7, 13, '#8a5a33', 0.4);
  circ(ctx, 169, 376, 2.6, '#3a2a1a'); ell(ctx, 178, 384, 6, 4.5, '#3a2a1a');
  for (const x of [112, 148]) rr(ctx, x, 404, 8, 20, 3, '#e8d5b0');
  ctx.beginPath(); ctx.arc(100, 380, 13, Math.PI * 0.9, Math.PI * 1.7);
  ctx.strokeStyle = '#f2e2c4'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  const sheep = (x, y) => {
    for (const [dx, dy] of [[-18,0],[0,-9],[18,0],[-9,7],[10,7]]) circ(ctx, x + dx, y + dy, 15, '#ffffff');
    ell(ctx, x + 30, y + 2, 10, 8, '#5a4a3a'); circ(ctx, x + 33, y, 2, '#ffffff');
    for (const dx of [-14, 12]) rr(ctx, x + dx, y + 14, 6, 16, 2, '#5a4a3a');
  };
  sheep(238, 402);
  if (!flip.has('sheep')) sheep(506, 392);
  // flower patch (the tall tulip changes colour) + fence + tree
  ctx.strokeStyle = '#c9a876'; ctx.lineWidth = 5;
  line(ctx, 0, 344, 120, 336, '#c9a876', 5); line(ctx, 0, 362, 120, 354, '#c9a876', 5);
  for (const x of [16, 52, 88]) rr(ctx, x, 326, 8, 44, 2, '#b8935e');
  pine(ctx, 532, 336, 96, '#3f7a5a');
  const tulip = (x, y, c) => { line(ctx, x, y + 26, x, y, '#3f7a5a', 3.5);
    poly(ctx, [[x-8,y-14],[x-3,y-2],[x,y-16],[x+3,y-2],[x+8,y-14],[x+6,y+2],[x-6,y+2]], c); };
  tulip(272, 414, flip.has('tulip') ? '#4a90d9' : '#e4572e');
  tulip(296, 424, '#ff8fab'); tulip(248, 428, '#ffd166'); tulip(320, 432, '#9b6dd6');
  for (const [x, y, c] of [[180,436,'#ff8fab'],[210,444,'#ffffff'],[470,438,'#ffd166'],[60,430,'#ff8fab']]) {
    for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5;
      circ(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 4.5, c); }
    circ(ctx, x, y, 3.5, '#f2b544');
  }
}

// ---------------------------------------------------------------- square
function paintSquare(ctx, flip) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 460, [[0, '#f7c98b'], [.55, '#f2a97e'], [1, '#d98a7a']]);
  ctx.fillRect(0, 0, 560, 460);
  circ(ctx, 66, 62, 30, '#ffe3a3'); cloud(ctx, 452, 58, 0.8, 'rgba(255,240,220,.9)');
  cloud(ctx, 150, 44, 0.6, 'rgba(255,240,220,.8)');
  // side buildings
  rr(ctx, 0, 150, 150, 230, 4, '#b5654d'); rr(ctx, 410, 140, 150, 240, 4, '#a85a6b');
  poly(ctx, [[-6,152],[75,112],[156,152]], '#7a3b3b');
  poly(ctx, [[404,142],[485,104],[566,142]], '#6b3550');
  for (const [x, y] of [[28,182],[84,182],[28,238],[436,176],[492,176],[492,232]]) {
    rr(ctx, x, y, 34, 44, 3, '#ffe9b8'); line(ctx, x + 17, y, x + 17, y + 44, '#8a5a3a', 3);
    ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 3; ctx.strokeRect(x, y, 34, 44);
  }
  // shuttered window (shutters close)
  rr(ctx, 436, 232, 34, 44, 3, '#ffe9b8');
  if (flip.has('shutter')) { rr(ctx, 436, 232, 16, 44, 2, '#3f7a6e'); rr(ctx, 454, 232, 16, 44, 2, '#35685e'); }
  else { rr(ctx, 418, 232, 15, 44, 2, '#3f7a6e'); rr(ctx, 473, 232, 15, 44, 2, '#3f7a6e');
    line(ctx, 453, 232, 453, 276, '#8a5a3a', 3); }
  // cafe awning (a stripe changes) + tables
  for (let i = 0; i < 6; i++) {
    const c = i % 2 ? '#fff3d6' : (flip.has('awning') && i === 2 ? '#2a9d8f' : '#e4572e');
    poly(ctx, [[16 + i * 22, 300],[38 + i * 22, 300],[44 + i * 22, 330],[10 + i * 22, 330]], c);
  }
  rr(ctx, 24, 330, 104, 50, 3, '#8a4a3a');
  ell(ctx, 66, 402, 30, 8, '#fff3d6'); rr(ctx, 62, 402, 7, 26, 2, '#6b4a33');
  circ(ctx, 56, 392, 6, '#e4572e'); circ(ctx, 76, 392, 6, '#2a9d8f');
  // poster (sun becomes moon)
  rr(ctx, 470, 300, 56, 76, 3, '#fff6e0');
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 3; ctx.strokeRect(470, 300, 56, 76);
  if (flip.has('poster')) { circ(ctx, 498, 330, 16, '#33407e'); circ(ctx, 506, 324, 13, '#fff6e0');
    star(ctx, 484, 316, 5, '#f2b544'); }
  else { circ(ctx, 498, 330, 16, '#f2b544');
    ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4;
      line(ctx, 498 + Math.cos(a) * 20, 330 + Math.sin(a) * 20,
        498 + Math.cos(a) * 25, 330 + Math.sin(a) * 25, '#e4572e', 3); } }
  rr(ctx, 480, 356, 36, 5, 2, '#b9a8d9'); rr(ctx, 486, 366, 24, 5, 2, '#d9cdea');
  // clock tower: flag (colour), clock (time), belfry, door
  rr(ctx, 232, 120, 96, 262, 5, '#c97b5a');
  ctx.strokeStyle = 'rgba(120,60,40,.35)'; ctx.lineWidth = 2;
  for (let y = 150; y < 380; y += 30) line(ctx, 232, y, 328, y, 'rgba(120,60,40,.3)', 2);
  poly(ctx, [[220,124],[280,58],[340,124]], '#4a4a7a');
  line(ctx, 280, 58, 280, 22, '#3a2a1a', 4);
  poly(ctx, [[280,22],[312,30],[280,40]], flip.has('flag') ? '#2a9d8f' : '#e4572e');
  circ(ctx, 280, 168, 34, '#fffaf0');
  ctx.beginPath(); ctx.arc(280, 168, 34, 0, Math.PI * 2);
  ctx.strokeStyle = '#6b4a33'; ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6;
    circ(ctx, 280 + Math.sin(a) * 26, 168 - Math.cos(a) * 26, 2.2, '#6b4a33'); }
  const hourA = ((flip.has('clock') ? 9.5 : 6.5) / 12) * Math.PI * 2;
  line(ctx, 280, 168, 280 + Math.sin(hourA) * 17, 168 - Math.cos(hourA) * 17, '#3a2a1a', 5);
  line(ctx, 280, 168, 280, 168 - 24, '#3a2a1a', 3.5);
  circ(ctx, 280, 168, 4, '#e4572e');
  rr(ctx, 258, 226, 44, 58, 20, '#3a2c4a');
  ell(ctx, 280, 262, 13, 17, '#f2b544'); circ(ctx, 280, 240, 6, '#8a5a1a');
  ctx.beginPath(); ctx.arc(280, 382, 26, Math.PI, 0); ctx.lineTo(306, 382); ctx.lineTo(254, 382);
  ctx.closePath(); ctx.fillStyle = '#5a3d2b'; ctx.fill();
  circ(ctx, 296, 356, 3.5, '#f2b544');
  // street lamp (goes out)
  line(ctx, 176, 382, 176, 196, '#3a3550', 6);
  ctx.beginPath(); ctx.arc(176, 196, 22, Math.PI, Math.PI * 1.55);
  ctx.strokeStyle = '#3a3550'; ctx.lineWidth = 5; ctx.stroke();
  if (!flip.has('lamp')) { const g = ctx.createRadialGradient(198, 190, 2, 198, 190, 40);
    g.addColorStop(0, 'rgba(255,220,140,.75)'); g.addColorStop(1, 'rgba(255,220,140,0)');
    circ(ctx, 198, 190, 40, g); }
  circ(ctx, 198, 190, 11, flip.has('lamp') ? '#8a8aa0' : '#ffe3a3');
  poly(ctx, [[184,182],[212,182],[198,168]], '#3a3550');
  // plaza + fountain (one arc of water vanishes)
  ctx.fillStyle = '#d9a06b'; ctx.fillRect(0, 380, 560, 80);
  ctx.strokeStyle = 'rgba(150,100,60,.4)'; ctx.lineWidth = 2;
  for (let x = 30; x < 560; x += 64) line(ctx, x, 380, x - 14, 460, 'rgba(150,100,60,.35)', 2);
  ell(ctx, 280, 430, 96, 22, '#7fb8c9'); ell(ctx, 280, 426, 96, 20, '#a8d8ea');
  rr(ctx, 268, 388, 24, 36, 4, '#9a8a7a'); ell(ctx, 280, 390, 34, 10, '#b8a892');
  ctx.strokeStyle = 'rgba(220,245,255,.9)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(280, 384); ctx.quadraticCurveTo(238, 348, 214, 420); ctx.stroke();
  if (!flip.has('fountain')) {
    ctx.beginPath(); ctx.moveTo(280, 384); ctx.quadraticCurveTo(322, 348, 346, 420); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(280, 384); ctx.lineTo(280, 352); ctx.stroke();
  for (const [x, y] of [[252,368],[308,368],[280,346]]) circ(ctx, x, y, 3, 'rgba(220,245,255,.95)');
  // bicycle with flower basket (flowers vanish)
  ctx.strokeStyle = '#3a3550'; ctx.lineWidth = 4;
  for (const x of [428, 492]) { ctx.beginPath(); ctx.arc(x, 414, 21, 0, Math.PI * 2); ctx.stroke(); }
  line(ctx, 428, 414, 458, 382, '#c94f6a', 5); line(ctx, 458, 382, 492, 414, '#c94f6a', 5);
  line(ctx, 428, 414, 470, 414, '#c94f6a', 5); line(ctx, 458, 382, 452, 370, '#3a3550', 4);
  line(ctx, 492, 414, 486, 376, '#c94f6a', 5); line(ctx, 476, 374, 496, 374, '#3a3550', 4);
  poly(ctx, [[492,382],[522,382],[516,404],[498,404]], '#a06a3a');
  if (!flip.has('bicycle')) for (const [x, y, c] of [[500,376,'#ff8fab'],[512,372,'#ffd166'],[506,382,'#e4572e']])
    circ(ctx, x, y, 7, c);
  // pigeons (one flies away)
  const pigeon = (x, y, s) => {
    ell(ctx, x, y, 14 * s, 10 * s, '#9aa3b8');
    circ(ctx, x + 13 * s, y - 8 * s, 7 * s, '#7a86a0');
    tri(ctx, x + 19 * s, y - 8 * s, x + 26 * s, y - 6 * s, x + 19 * s, y - 4 * s, '#f2b544');
    ell(ctx, x - 2 * s, y - 2 * s, 9 * s, 6 * s, '#7a86a0', -0.3);
    tri(ctx, x - 13 * s, y + 2 * s, x - 26 * s, y - 4 * s, x - 24 * s, y + 7 * s, '#7a86a0');
    circ(ctx, x + 15 * s, y - 10 * s, 1.8 * s, '#241a33');
  };
  pigeon(120, 430, 1); pigeon(172, 444, 0.85); pigeon(356, 446, 0.9);
  if (!flip.has('pigeon')) pigeon(84, 448, 0.8);
  for (const [x, y] of [[140,420],[196,436],[382,434]]) circ(ctx, x, y, 2.6, '#ffe3a3');
}

// ---------------------------------------------------------------- aurora
function paintAurora(ctx, flip) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 460, [[0, '#101a3e'], [.55, '#1d3260'], [1, '#2c4a7a']]);
  ctx.fillRect(0, 0, 560, 460);
  for (const [x, y] of STARS) star(ctx, x, y, 3, 'rgba(255,255,255,.85)');
  if (!flip.has('star')) star(ctx, 492, 84, 11, '#ffe9a8');
  // aurora ribbons (the tall ribbon turns violet)
  const ribbon = (base, amp, color, width) => {
    ctx.beginPath();
    for (let x = -10; x <= 570; x += 14) {
      const y = base + Math.sin(x / 95) * amp + Math.sin(x / 37) * 7;
      x === -10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    for (let x = 570; x >= -10; x -= 14) {
      const y = base + width + Math.sin(x / 95 + 0.4) * amp;
      ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  };
  ribbon(46, 20, flip.has('aurora') ? 'rgba(155,109,214,.5)' : 'rgba(64,224,170,.45)', 46);
  ribbon(96, 16, 'rgba(64,190,224,.32)', 34);
  ribbon(138, 12, 'rgba(255,143,171,.22)', 24);
  circ(ctx, 70, 74, 24, '#f7e3ac'); circ(ctx, 80, 66, 20, '#16224c');
  // snowy mountains + ground
  poly(ctx, [[0,320],[110,208],[210,320]], '#3a5480');
  poly(ctx, [[84,240],[110,208],[138,240],[122,232],[110,244],[98,232]], '#eaf4ff');
  poly(ctx, [[330,320],[452,196],[560,320]], '#33497a');
  poly(ctx, [[424,232],[452,196],[482,232],[464,224],[452,238],[440,224]], '#eaf4ff');
  ctx.fillStyle = grad(ctx, 0, 308, 0, 460, [[0, '#dcecfa'], [1, '#bcd6f2']]);
  ctx.fillRect(0, 308, 560, 152);
  // cabin (a window goes dark)
  rr(ctx, 44, 282, 112, 72, 5, '#7a4a33');
  ctx.strokeStyle = 'rgba(60,35,20,.5)'; ctx.lineWidth = 2;
  for (let y = 298; y < 354; y += 14) line(ctx, 44, y, 156, y, 'rgba(60,35,20,.45)', 2);
  poly(ctx, [[32,286],[100,238],[168,286]], '#5a3d2b');
  poly(ctx, [[32,286],[100,238],[168,286],[156,286],[100,250],[44,286]], '#ffffff');
  rr(ctx, 128, 246, 18, 30, 3, '#8a5a4a');
  for (const [x, y, r] of [[140,232,8],[148,216,11],[160,198,14]])
    circ(ctx, x, y, r, 'rgba(255,255,255,.55)');
  rr(ctx, 60, 302, 26, 26, 3, '#ffd166');
  rr(ctx, 112, 302, 26, 26, 3, flip.has('cabin') ? '#2c2c44' : '#ffd166');
  ctx.strokeStyle = '#5a3d2b'; ctx.lineWidth = 2.5;
  ctx.strokeRect(60, 302, 26, 26); ctx.strokeRect(112, 302, 26, 26);
  rr(ctx, 88, 318, 24, 36, 3, '#4a2f22'); circ(ctx, 106, 338, 3, '#f2b544');
  // decorated pine (the gold bauble vanishes) + plain pines
  pine(ctx, 196, 356, 150, '#2e5a4a'); pine(ctx, 520, 350, 128, '#2e5a4a');
  pine(ctx, 470, 338, 96, '#35685a'); pine(ctx, 24, 344, 104, '#35685a');
  const baubles = [[182,286,'#ff6b57'],[210,300,'#2ec4b6'],[196,322,'#ff8fab'],[178,330,'#4a90d9']];
  for (const [x, y, c] of baubles) circ(ctx, x, y, 6, c);
  if (!flip.has('bauble')) circ(ctx, 196, 258, 7, '#ffd166');
  star(ctx, 196, 202, 9, '#ffe9a8');
  // lantern string between pines (a bulb changes colour)
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(196, 238); ctx.quadraticCurveTo(330, 282, 470, 262); ctx.stroke();
  const bulbs = [[238,254,'#ff6b57'],[282,264,'#ffd166'],[326,268,'#2ec4b6'],[370,266,'#ff8fab'],[414,262,'#ffd166']];
  bulbs.forEach(([x, y, c], i) => {
    circ(ctx, x, y, 12, 'rgba(255,220,140,.28)');
    circ(ctx, x, y, 6, flip.has('bulb') && i === 2 ? '#9b6dd6' : c);
  });
  // ice rink (a crack vanishes)
  ell(ctx, 292, 408, 218, 46, '#a8d8f0');
  ell(ctx, 292, 404, 218, 44, '#c4e6fa');
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(292, 404, 150, 28, 0, 0, Math.PI * 2); ctx.stroke();
  if (!flip.has('crack')) {
    ctx.strokeStyle = 'rgba(90,140,190,.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(196, 424); ctx.lineTo(224, 414); ctx.lineTo(240, 426);
    ctx.lineTo(268, 418); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(224, 414); ctx.lineTo(230, 402); ctx.stroke();
  }
  // skater (scarf changes colour)
  const skater = (x, y, coat, scarf) => {
    circ(ctx, x, y - 44, 10, '#f2c49b');
    ctx.beginPath(); ctx.arc(x, y - 48, 10.5, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = coat; ctx.fill();
    rr(ctx, x - 11, y - 50, 22, 6, 3, '#ffffff');
    poly(ctx, [[x-12,y-32],[x+12,y-32],[x+17,y+2],[x-17,y+2]], coat);
    line(ctx, x - 10, y - 26, x - 30, y - 12, coat, 7);
    line(ctx, x + 10, y - 26, x + 28, y - 34, coat, 7);
    rr(ctx, x - 12, y - 36, 24, 8, 4, scarf);
    poly(ctx, [[x+8,y-30],[x+30,y-22],[x+26,y-12],[x+8,y-20]], scarf);
    line(ctx, x - 6, y + 2, x - 14, y + 26, '#3a3550', 6);
    line(ctx, x + 6, y + 2, x + 22, y + 20, '#3a3550', 6);
    line(ctx, x - 22, y + 29, x - 4, y + 29, '#8a9ab0', 3);
    line(ctx, x + 14, y + 23, x + 32, y + 23, '#8a9ab0', 3);
  };
  skater(292, 392, '#e4572e', flip.has('scarf') ? '#2a9d8f' : '#ffd166');
  skater(168, 404, '#4a90d9', '#ff8fab');
  // snowman (carrot nose vanishes)
  circ(ctx, 470, 396, 30, '#ffffff'); circ(ctx, 470, 352, 21, '#ffffff'); circ(ctx, 470, 320, 15, '#ffffff');
  circ(ctx, 465, 316, 2.4, '#241a33'); circ(ctx, 476, 316, 2.4, '#241a33');
  if (!flip.has('snowman')) tri(ctx, 470, 321, 492, 325, 470, 328, '#f28c38');
  rr(ctx, 454, 332, 32, 9, 4, '#e4572e');
  poly(ctx, [[478,338],[492,360],[480,364],[470,342]], '#e4572e');
  for (const y of [348, 362]) circ(ctx, 470, y, 3.4, '#241a33');
  line(ctx, 448, 356, 424, 338, '#6b4a33', 4); line(ctx, 492, 356, 514, 340, '#6b4a33', 4);
  rr(ctx, 456, 296, 28, 8, 3, '#3a3550'); rr(ctx, 460, 272, 20, 26, 3, '#3a3550');
  // penguins (the chick vanishes)
  const penguin = (x, y, s) => {
    ell(ctx, x, y, 17 * s, 23 * s, '#2c3550');
    ell(ctx, x, y + 6 * s, 11 * s, 16 * s, '#ffffff');
    circ(ctx, x - 5 * s, y - 13 * s, 2.2 * s, '#ffffff');
    circ(ctx, x + 5 * s, y - 13 * s, 2.2 * s, '#ffffff');
    tri(ctx, x - 4 * s, y - 8 * s, x + 4 * s, y - 8 * s, x, y - 3 * s, '#f28c38');
    ell(ctx, x - 18 * s, y + 2 * s, 6 * s, 13 * s, '#2c3550', 0.4);
    ell(ctx, x + 18 * s, y + 2 * s, 6 * s, 13 * s, '#2c3550', -0.4);
    ell(ctx, x - 8 * s, y + 24 * s, 7 * s, 3.5 * s, '#f28c38');
    ell(ctx, x + 8 * s, y + 24 * s, 7 * s, 3.5 * s, '#f28c38');
  };
  penguin(398, 404, 1);
  if (!flip.has('penguin')) penguin(434, 420, 0.58);
  // sled (changes colour)
  const sled = flip.has('sled') ? '#2a9d8f' : '#c94f4f';
  rr(ctx, 66, 416, 74, 10, 4, sled);
  for (const x of [76, 96, 116]) rr(ctx, x, 400, 8, 18, 3, sled);
  ctx.strokeStyle = '#8a9ab0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(60, 438); ctx.lineTo(146, 438);
  ctx.quadraticCurveTo(158, 438, 156, 426); ctx.stroke();
  line(ctx, 140, 424, 168, 408, '#8a6a4a', 3);
  circ(ctx, 103, 388, 11, '#f2c49b'); rr(ctx, 92, 398, 22, 16, 5, '#9b6dd6');
  // falling snow
  for (let i = 0; i < 26; i++) {
    const x = (i * 83) % 560, y = (i * 47) % 440;
    circ(ctx, x, y, 2.2, 'rgba(255,255,255,.75)');
  }
}

// ---------------------------------------------------------------- catalogue
export const SCENES = [
  { id: 'ferry', title: 'The Lantern Ferry', place: 'Riverbend, after dark',
    seconds: 150, paint: paintFerry, accent: '#ff8c66',
    blurb: 'The last ferry home, repainted by somebody with a teal lantern.',
    diffs: [
      { key: 'moon', x: 472, y: 72, label: 'the moon filled in', hint: 'changed its phase' },
      { key: 'flag', x: 318, y: 130, label: 'the mast flag vanished', hint: 'stopped flying' },
      { key: 'lantern', x: 228, y: 240, label: 'a lantern turned teal', hint: 'changed its glow' },
      { key: 'sign', x: 118, y: 299, label: 'the dock sign points back', hint: 'changed its mind' },
      { key: 'window', x: 326, y: 314, label: 'a cabin window went dark', hint: 'lost its light' },
      { key: 'umbrella', x: 430, y: 276, label: 'the umbrella lost its stripes', hint: 'changed its pattern' },
      { key: 'cat', x: 58, y: 366, label: 'the dock cat slipped away', hint: 'padded off' },
      { key: 'fish', x: 496, y: 374, label: 'the jumping fish stayed under', hint: 'stopped leaping' },
    ] },
  { id: 'kitchen', title: 'Pancake Morning', place: 'Aunt Rosa\u2019s kitchen',
    seconds: 170, paint: paintKitchen, accent: '#f2b544',
    blurb: 'Breakfast is ready — but somebody ate a pancake off the stack.',
    diffs: [
      { key: 'bird', x: 112, y: 234, label: 'the sill bird flew off', hint: 'took wing' },
      { key: 'curtain', x: 208, y: 128, label: 'a curtain dot vanished', hint: 'lost a polka dot' },
      { key: 'clock', x: 472, y: 92, label: 'the clock walked three hours', hint: 'changed the time' },
      { key: 'jar', x: 392, y: 177, label: 'the jar label swapped heart for star', hint: 'changed its label' },
      { key: 'mitt', x: 214, y: 300, label: 'the oven mitt turned green', hint: 'changed colour' },
      { key: 'plant', x: 524, y: 182, label: 'the plant lost a leaf', hint: 'shed something' },
      { key: 'pancakes', x: 292, y: 306, label: 'the top pancake was eaten', hint: 'got shorter' },
      { key: 'mug', x: 403, y: 335, label: 'the mug turned teal', hint: 'changed colour' },
    ] },
  { id: 'reef', title: 'The Coral Post', place: 'Turtle Bay, low tide',
    seconds: 180, paint: paintReef, accent: '#2ec4b6',
    blurb: 'The reef keeps its secrets: a pearl, a claw, one shy bubble.',
    diffs: [
      { key: 'clownfish', x: 118, y: 138, label: 'the clownfish lost its stripe', hint: 'lost its stripe' },
      { key: 'turtle', x: 286, y: 150, label: 'a turtle shell spot faded', hint: 'lost a spot' },
      { key: 'bubbles', x: 430, y: 118, label: 'a bubble popped', hint: 'popped quietly' },
      { key: 'seaweed', x: 66, y: 240, label: 'the seaweed was trimmed', hint: 'got shorter' },
      { key: 'chest', x: 158, y: 372, label: 'the treasure chest shut', hint: 'closed its lid' },
      { key: 'pearl', x: 348, y: 410, label: 'the pearl was taken', hint: 'lost its treasure' },
      { key: 'starfish', x: 452, y: 402, label: 'the starfish turned violet', hint: 'changed colour' },
      { key: 'crab', x: 476, y: 336, label: 'the crab\u2019s big claw shrank', hint: 'shrunk a claw' },
    ] },
  { id: 'meadow', title: 'Balloon Meadow Fair', place: 'Kite Hill, first Sunday',
    seconds: 200, paint: paintMeadow, accent: '#ff8fab',
    blurb: 'Nine small mischiefs drift over the fairground meadow.',
    diffs: [
      { key: 'stripes', x: 196, y: 142, label: 'a balloon stripe turned violet', hint: 'changed a stripe' },
      { key: 'dots', x: 384, y: 96, label: 'the small balloon lost its dots', hint: 'lost its dots' },
      { key: 'kite', x: 468, y: 104, label: 'the kite escaped', hint: 'flew away' },
      { key: 'windmill', x: 100, y: 172, label: 'the windmill lost a blade', hint: 'lost a blade' },
      { key: 'flag', x: 226, y: 208, label: 'the basket flag vanished', hint: 'stopped flying' },
      { key: 'umbrella', x: 446, y: 278, label: 'the picnic umbrella turned teal', hint: 'changed colour' },
      { key: 'dog', x: 124, y: 386, label: 'the dog\u2019s spot washed off', hint: 'lost its spot' },
      { key: 'tulip', x: 272, y: 408, label: 'the tall tulip turned blue', hint: 'changed colour' },
      { key: 'sheep', x: 506, y: 392, label: 'a sheep wandered off', hint: 'wandered away' },
    ] },
  { id: 'square', title: 'Pigeon Square', place: 'Old Town, golden hour',
    seconds: 210, paint: paintSquare, accent: '#f2a97e',
    blurb: 'The clocktower keeps time; the pigeons keep secrets.',
    diffs: [
      { key: 'flag', x: 296, y: 30, label: 'the tower flag turned teal', hint: 'changed colour' },
      { key: 'clock', x: 280, y: 168, label: 'the tower clock jumped ahead', hint: 'changed the time' },
      { key: 'lamp', x: 198, y: 190, label: 'the street lamp went out', hint: 'lost its light' },
      { key: 'shutter', x: 453, y: 254, label: 'the shutters closed', hint: 'shut itself' },
      { key: 'awning', x: 71, y: 314, label: 'an awning stripe turned teal', hint: 'changed a stripe' },
      { key: 'poster', x: 498, y: 322, label: 'the poster sun became a moon', hint: 'changed its picture' },
      { key: 'fountain', x: 330, y: 382, label: 'a fountain arc dried up', hint: 'stopped splashing' },
      { key: 'bicycle', x: 508, y: 390, label: 'the basket flowers vanished', hint: 'lost its flowers' },
      { key: 'pigeon', x: 84, y: 442, label: 'a pigeon flew off', hint: 'took wing' },
    ] },
  { id: 'aurora', title: 'Aurora Ice Rink', place: 'Northlight Lake, midwinter',
    seconds: 240, paint: paintAurora, accent: '#64e0aa',
    blurb: 'Ten repaints hide under the northern lights. Skate carefully.',
    diffs: [
      { key: 'aurora', x: 180, y: 70, label: 'the aurora turned violet', hint: 'changed its colour' },
      { key: 'star', x: 492, y: 84, label: 'the brightest star blinked out', hint: 'stopped shining' },
      { key: 'bauble', x: 196, y: 258, label: 'the gold bauble vanished', hint: 'lost its shine' },
      { key: 'bulb', x: 326, y: 268, label: 'a string bulb turned violet', hint: 'changed colour' },
      { key: 'cabin', x: 125, y: 315, label: 'a cabin window went dark', hint: 'lost its light' },
      { key: 'snowman', x: 478, y: 324, label: 'the snowman lost his nose', hint: 'lost something orange' },
      { key: 'scarf', x: 306, y: 366, label: 'the skater\u2019s scarf turned teal', hint: 'changed colour' },
      { key: 'crack', x: 232, y: 418, label: 'the ice crack healed over', hint: 'smoothed itself' },
      { key: 'penguin', x: 434, y: 420, label: 'the penguin chick waddled off', hint: 'waddled away' },
      { key: 'sled', x: 103, y: 412, label: 'the sled turned teal', hint: 'changed colour' },
    ] },
];
