/* bg.png + live fountain animation. Public API: window.DawgArt */
/* ===== TUNING: hold D, hover over your fountain, copy the numbers here ===== */
const FOUNTAIN_X = 240;        // centre of the water jet
const FOUNTAIN_BASIN_Y = 222;  // water surface of the basin
const FOUNTAIN_TOP_Y = 60;     // plume top at 700 pts (smaller = higher)
const FOUNTAIN_WIDTH = 150;    // width of the basin water
/* ========================================================================== */
(() => {
'use strict';
const W = 480, H = 270, O = '#1c1630';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let ctx, canvas, alt = 0, goal = 0, T = 0, lastTime = null, huskyY = FOUNTAIN_BASIN_Y - 31, smokeClock = 0, debug = false, mouse = { x: W / 2, y: H / 2 };
let drops = [], spawn = 0, lastTop = 0;
const PAN = 0.6; // canvas px per foot climbed
const bg = new Image();
bg.src = 'bg.png';

const snap = v => Math.round(v * 2) / 2;
const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(snap(x), snap(y), Math.ceil(w * 2) / 2, Math.ceil(h * 2) / 2); };
const disc = (x, y, r, c) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); R(x - w, y + j, w * 2 + 1, 1, c); } };
// Left half of the husky; mirrored at draw time. k outline, g grey, w white, p pink, e eye, v purple, y gold
const HALF = [
  '..kk........', '..kgk.......', '..kgpk......', '..kgppkkkkkk', '..kggggggggw', '.kgggggggggw', '.kgggwwggggw',
  '.kggwwwwgggw', 'kggwwkewwggw', 'kgwwwkkwwwww', 'kwwwwwwwwwkk', '.kwwwwwwwwwk', '..kwwwwwwkkk', '...kkwwwwwpp',
  '..kvvkkkkkkk', '.kvvvvvvvvvv', '.kvvyyyyyyyy', 'kvvkvvvvvvvv', 'kvvkvvvvvvvv', 'kwwkvyyyyyyy', 'kwwkvvvvvvvv',
  '.kk.kkkkkkkk', '...kwwwk....', '...kwwwk....', '...kkkkk....'];
const PAL = { k: O, g: '#737b95', w: '#f8f5ec', p: '#ee93a6', e: '#49a3da', v: '#4b2e83', y: '#f7c600' };
function husky(x, y) { // x = centre, y = feet
  const wag = Math.round(Math.sin(T * 7) * 2);
  disc(x + 13 + wag, y - 9, 6, O); disc(x + 13 + wag, y - 9, 5, PAL.g); disc(x + 15 + wag, y - 12, 2, PAL.w);
  HALF.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return;
    R(x - 12 + i, y - 25 + j, 1, 1, PAL[ch]); R(x + 11 - i, y - 25 + j, 1, 1, PAL[ch]);
  }));
}
const WATER = ['#f4fffe', '#c9f0f2', '#8fd3e6'];
function emit(x, y, vx, vy, floor) { if (drops.length < 600) drops.push({ x, y, vx, vy, floor, c: WATER[drops.length % 3] }); }
function ripples() {
  const half = FOUNTAIN_WIDTH / 2, depth = FOUNTAIN_WIDTH * .08;
  for (let i = 0; i < 44; i++) {
    const v = (i * 7 % 11) / 5 - 1, reach = half * Math.sqrt(1 - v * v * .8);
    const u = (i * 37 % 101) / 50 - 1, len = 3 + i % 4;
    if (Math.sin(T * 2.5 + i * 1.7) > -.3) R(FOUNTAIN_X + u * (reach - len) + Math.sin(T * 1.6 + i) * 3 - len / 2, FOUNTAIN_BASIN_Y + v * depth, len, 1, WATER[i % 3]);
  }
}
function plume(top) {
  const h = Math.max(1, FOUNTAIN_BASIN_Y - top);
  for (let y = 0; y < h; y++) { // soft tapered column with ragged edges
    const f = y / h, sway = Math.sin(y * .11 - T * 7) * 1.2;
    const half = 2.5 + f * f * f * 6 + Math.sin(y * .7 - T * 13) * .8;
    ctx.globalAlpha = .55; R(FOUNTAIN_X - half + sway, top + y, half * 2, 1, '#8fd3e6');
    ctx.globalAlpha = .85; R(FOUNTAIN_X - half * .5 + sway, top + y, half, 1, '#c9f0f2');
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < h / 3; i++) {
    const f = 1 - ((i * 17 + T * (90 + i % 4 * 15)) % h) / h;
    R(FOUNTAIN_X + Math.sin(i * 12.9) * (2 + f * f * 4), top + f * (h - 4), 1, 2 + i % 3, '#f4fffe');
  }
}
function foam() { // spreading rings and flecks where the water lands
  for (let k = 0; k < 3; k++) {
    const p = (T * .8 + k / 3) % 1, rx = 6 + p * 30;
    ctx.globalAlpha = .8 * (1 - p);
    for (let q = 0; q < 6.28; q += .12) R(FOUNTAIN_X + Math.cos(q) * rx, FOUNTAIN_BASIN_Y + Math.sin(q) * rx * .2, 1, 1, '#f4fffe');
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 26; i++) {
    const s = Math.sin(i * 7.3 + T * 9), x = Math.sin(i * 3.7) * 12;
    R(FOUNTAIN_X + x, FOUNTAIN_BASIN_Y + Math.sin(i * 5.1) * 2 - Math.max(0, s) * (6 - Math.abs(x) * .35), 1 + i % 2, 1, WATER[i % 3]);
  }
}
function updateDrops(dt, top) {
  spawn += dt * 90;
  for (; spawn >= 1; spawn--) {
    const d = Math.random() < .5 ? -1 : 1;
    emit(FOUNTAIN_X + d * 3, top + 2, d * (8 + Math.random() * 30), -20 - Math.random() * 45, Math.min(FOUNTAIN_BASIN_Y, top + 60) + Math.random() * 6 - 3);
  }
  const next = [];
  for (const p of drops) {
    p.vy += 130 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.vy > 0 && p.y >= p.floor) {
      if (!p.splashed) next.push({ x: p.x, y: p.floor, vx: p.vx * .3, vy: -18, floor: p.floor, c: p.c, splashed: true });
      continue;
    }
    R(p.x, p.y, p.splashed ? 1 : 2, p.splashed ? 1 : 2, p.c);
    next.push(p);
  }
  drops = next;
}
function crosshair() {
  const x = Math.round(mouse.x), y = Math.round(mouse.y), label = '(' + x + ', ' + y + ')';
  R(x, y - 8, 1, 17, '#ff2d78'); R(x - 8, y, 17, 1, '#ff2d78');
  ctx.font = '10px monospace'; ctx.textBaseline = 'top';
  const w = ctx.measureText(label).width + 6, lx = Math.min(x + 6, W - w), ly = y > H - 20 ? y - 18 : y + 6;
  R(lx, ly, w, 13, O); ctx.fillStyle = '#fff'; ctx.fillText(label, lx + 3, ly + 2);
}
// [x offset, y of cloud top, speed in px/s, width]
const CLOUDS = [[30, 20, 3, 62], [170, 57, 5, 42], [290, 34, 2, 76], [420, 63, 4, 50]];
// [highlight, body, shadow, base]
const DAY = ['#FFFFFF', '#EEF5FF', '#C2D9F5', '#94B6E3'], DUSK = ['#FFE6B0', '#E8CDE8', '#B9A0D8', '#8674BC'];
function paintCloud(w, seed, tones) {
  const c = document.createElement('canvas'), h = Math.round(w * .48), base = h - 3;
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  // [x, y, r] as fractions of width; small per-cloud jitter keeps shapes distinct
  const puffs = [[.13, .36, .1], [.25, .29, .14], [.4, .21, .18], [.57, .19, .17], [.72, .28, .15], [.86, .37, .1], [.34, .35, .13], [.53, .34, .15], [.68, .37, .12]]
    .map(([u, v, r], i) => [u * w, (v + Math.sin(seed * 7 + i * 3) * .025) * w, r * w * (1 + Math.sin(seed * 5 + i) * .08)]);
  for (let y = 0; y < base; y++) for (let x = 0; x < w; x++) {
    let t = -1;
    for (const [px, py, r] of puffs) { // later puffs overlap earlier ones
      const dx = (x - px) / r, dy = (y - py) / r;
      if (dx * dx + dy * dy > 1) continue;
      const light = dx * .5 + dy, edge = (x + y) % 2 * .14;
      t = light < -.55 ? 0 : light + edge < .35 ? 1 : 2;
    }
    if (t < 0) continue;
    g.fillStyle = tones[y >= base - 3 || (y === base - 4 && x % 2) ? 3 : t];
    g.fillRect(x, y, 1, 1);
  }
  return c;
}
const sprites = CLOUDS.map(([, , , w], i) => [paintCloud(w + 14, i, DAY), paintCloud(w + 14, i, DUSK)]);
function clouds() {
  const dusk = clamp((alt - 220) / 120), fade = 1 - clamp((alt - 470) / 80);
  CLOUDS.forEach(([start, y, speed, w], i) => {
    const x = snap((start + T * speed) % (W + w + 14)) - w - 14;
    const cy = snap((y + 40 + alt * (.3 + i * .05)) % (H + 60)) - 40; // wraps as you climb
    ctx.globalAlpha = fade; ctx.drawImage(sprites[i][0], x, cy);
    ctx.globalAlpha = fade * dusk; ctx.drawImage(sprites[i][1], x, cy);
  });
  ctx.globalAlpha = 1;
}
let hasRocketFlown = false, rocket = null, smoke = [];
function flyby(dt) {
  if (!hasRocketFlown && alt > 420 && !still) { hasRocketFlown = true; rocket = 0; }
  smoke = smoke.filter(p => (p.age += dt) < 2.4);
  for (const p of smoke) {
    ctx.globalAlpha = .9 * (1 - p.age / 2.4);
    disc(Math.round(p.x), Math.round(p.y + p.age * 4), Math.round(3 + p.age * 4), '#e8ecf5');
  }
  ctx.globalAlpha = 1;
  if (rocket === null) return;
  rocket += dt / 5;
  if (rocket > 1) { rocket = null; return; }
  const x = -40 + rocket * 560, y = 140 - rocket * 165;
  const len = Math.hypot(560, 165), cos = 560 / len, sin = -165 / len;
  const flick = 11 + Math.sin(T * 38) * 2 + Math.sin(T * 61);
  // u runs tail to nose, v across the body; each screen pixel is tested so edges stay crisp
  for (let j = -30; j <= 30; j++) for (let i = -34; i <= 34; i++) {
    const u = i * cos + j * sin, v = -i * sin + j * cos, d = Math.abs(v);
    let c = null;
    if (u >= -16 && u <= 10 && d <= 4) c = d > 3 ? '#8d93a8' : u > -2 && u < 2 ? '#B7A57A' : v > 1 ? '#d5d9e6' : '#ffffff';
    else if (u > 10 && u <= 21 && d <= 4 * (21 - u) / 11 + .5) c = v > 1 ? '#32205a' : '#4B2E83';
    else if (u >= -18 && u < -7 && d > 4 && d <= 4 + (-7 - u) * .7) c = '#4B2E83';
    else if (u < -16 && u > -18 && d <= 3) c = '#3a3850';
    else if (u <= -18 && u > -18 - flick && d <= 3 * (1 - (-18 - u) / flick) + .5) c = d < 1.5 && u > -24 ? '#fff27a' : '#ff8a1f';
    if (c) R(x + i, y + j, 1, 1, c);
  }
  for (smokeClock += dt; smokeClock >= 1 / 45; smokeClock -= 1 / 45) smoke.push({ x: x - cos * 30, y: y - sin * 30, age: 0 });
}
// Mallard facing right: g head, e eye, y bill, w collar, b chest, s body, k tail
const DUCK = ['.......ggg..', '.......gegyy', '.......ggg..', 'k......www..', 'kssssssbbb..', '.sssddssbb..', '..ssssssb...'];
const DUCK_PAL = { g: '#1f7a4d', e: '#14101f', y: '#f7b32b', w: '#ffffff', b: '#7a4636', s: '#b9b0a6', d: '#7d7480', k: '#2a2436' };
// [y, speed, phase]
const DUCKS = [[227, 9, 0], [232, 7, 90], [237, 11, 170]];
function ducks() {
  const min = 175, span = 305 - 175 - 12;
  for (const [y, speed, phase] of DUCKS) {
    const p = (phase + T * speed) % (span * 2), right = p < span;
    const x = Math.round(min + (right ? p : span * 2 - p));
    const top = y - 6 + Math.round((Math.sin(T * 3 + phase) + 1) / 2);
    DUCK.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch !== '.') R(x + (right ? i : 11 - i), top + j, 1, 1, DUCK_PAL[ch]);
    }));
    for (let i = 1; i <= 3; i++) { // wake trails behind the direction of travel
      const wx = right ? x - i * 4 : x + 10 + i * 4;
      if (wx >= min && wx <= 303) { R(wx, y + 1 - i, 2, 1, '#f4fffe'); R(wx, y + 1 + i, 2, 1, '#f4fffe'); }
    }
  }
}
const clamp = v => Math.max(0, Math.min(1, v));
const SKY = [[0, [99, 168, 230], 0], [250, [30, 79, 190], .5], [450, [75, 46, 131], .78], [650, [16, 11, 52], .97]];
function sky(cam) {
  if (cam > 0 && bg.complete && bg.naturalWidth) ctx.drawImage(bg, 0, 0, bg.naturalWidth, 2, 0, 0, W, Math.ceil(cam));
  let i = 1; while (i < SKY.length - 1 && alt > SKY[i][0]) i++;
  const [a0, c0, o0] = SKY[i - 1], [a1, c1, o1] = SKY[i], k = clamp((alt - a0) / (a1 - a0));
  ctx.globalAlpha = o0 + (o1 - o0) * k;
  R(0, 0, W, H, 'rgb(' + c0.map((v, n) => Math.round(v + (c1[n] - v) * k)).join() + ')');
  ctx.globalAlpha = 1;
}
function mulberry32(seed) {
  return () => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(1861);
const STARS = Array.from({ length: 130 }, () => {
  const roll = rnd();
  return { x: rnd() * W, y: rnd() * H, size: roll < .68 ? 1 : roll < .92 ? 2 : 3,
    color: ['#ffffff', '#cfe8ff', '#ffdf8a', '#c9aef5'][rnd() * 4 | 0], phase: rnd() * 6.28, speed: 1 + rnd() * 3, depth: .3 + rnd() };
});
// fades a layer in at altitude a and out at altitude b
const band = (a, b) => clamp((alt - a + 30) / 30) * clamp((b + 30 - alt) / 30);
function space() {
  const fade = clamp((alt - 360) / 80);
  if (!fade) return;
  for (const s of STARS) {
    const x = s.x, y = (((s.y + (alt - 500) * .12 * s.depth) % H) + H) % H;
    ctx.globalAlpha = fade * (.6 + .4 * Math.sin(T * s.speed + s.phase));
    if (s.size < 3) R(x, y, s.size, s.size, s.color);
    else { R(x - 1, y, 3, 1, s.color); R(x, y - 1, 1, 3, s.color); }
  }
  const sat = clamp((alt - 540) / 40);
  if (sat) { // CubeSat circling a wide orbit
    ctx.globalAlpha = sat;
    const q = T * .25, x = 240 + Math.cos(q) * 190, y = 95 + Math.sin(q) * 45;
    R(x - 13, y - 2, 8, 5, '#3f6fc4'); R(x + 6, y - 2, 8, 5, '#3f6fc4'); R(x - 5, y, 11, 1, '#d5d9e6');
    R(x - 4, y - 4, 9, 9, O); R(x - 3, y - 3, 7, 7, '#B7A57A'); R(x - 3, y - 1, 7, 2, '#4B2E83');
    R(x, y - 8, 1, 4, '#d5d9e6'); if (Math.sin(T * 6) > 0) R(x, y - 9, 1, 1, '#ff4d4d');
  }
  const top = clamp((alt - 610) / 30), dy = (1 - top) * -30;
  if (top) {
    const pts = [[34, 72], [52, 104], [70, 84], [88, 106], [108, 70]];
    ctx.globalAlpha = top * .5;
    pts.slice(1).forEach(([x, y], i) => {
      const [px, py] = pts[i];
      for (let k = 0; k <= 1; k += .12) R(px + (x - px) * k, py + (y - py) * k + dy, 1, 1, '#c9aef5');
    });
    ctx.globalAlpha = top;
    for (const [x, y] of pts) { R(x - 3, y + dy, 7, 1, '#FFD95A'); R(x, y - 3 + dy, 1, 7, '#FFD95A'); R(x - 1, y - 1 + dy, 3, 3, '#fff3b0'); }
    disc(400, 100 + dy, 18, '#4B2E83'); R(386, 92 + dy, 28, 4, '#F7C600'); R(383, 104 + dy, 34, 3, '#B7A57A');
    for (let q = 0; q < 6.28; q += .04) {
      const x = Math.cos(q) * 34, y = Math.sin(q) * 8;
      if (y > 0 || Math.abs(x) > 18) R(400 + x, 100 + y - x * .15 + dy, 2, 2, '#FFD95A');
    }
  }
  ctx.globalAlpha = 1;
}
function crew(cam) { // eight-oared shell out on the lake
  ctx.globalAlpha = band(80, 180);
  if (!ctx.globalAlpha) return;
  const x = 168 + (T * 6) % 130, y = 168 + cam, stroke = Math.round(Math.sin(T * 4) * 2);
  R(x, y, 30, 2, '#4B2E83'); R(x + 2, y + 2, 26, 1, '#B7A57A');
  for (let i = 0; i < 8; i++) {
    R(x + 4 + i * 3, y - 3, 2, 3, i % 2 ? '#F7C600' : '#4B2E83'); R(x + 4 + i * 3, y - 4, 2, 1, '#e8b894');
    R(x + 4 + i * 3 + stroke, y + 3, 1, 3, '#f4fffe');
  }
  R(x - 10, y + 2, 8, 1, '#c9f0f2');
  ctx.globalAlpha = 1;
}
const FONT = { G: '111100101101111', O: '111101101101111', D: '110101101101110', A: '010101111101101', W: '101101101111101', S: '111100111001111' };
function blimp() {
  ctx.globalAlpha = band(260, 380);
  if (!ctx.globalAlpha) return;
  const x = (300 + T * 7) % (W + 130) - 65, y = 158 + (alt - 320) * .2 + Math.sin(T * 1.4) * 2;
  const oval = (rx, ry, c) => { for (let j = -ry; j <= ry; j++) { const w = rx * Math.sqrt(1 - j * j / (ry * ry)); R(x - w, y + j, w * 2 + 1, 1, c); } };
  for (let j = 0; j < 12; j++) { R(x - 52 + j / 2, y - 15 + j, 12, 1, '#F7C600'); R(x - 52 + j / 2, y + 15 - j, 12, 1, '#F7C600'); }
  oval(47, 17, O); oval(46, 16, '#4B2E83'); R(x - 38, y - 9, 76, 2, '#F7C600'); R(x - 38, y + 8, 76, 2, '#F7C600');
  [...'GO DAWGS'].forEach((ch, n) => FONT[ch] && [...FONT[ch]].forEach((bit, k) => {
    if (bit === '1') R(x - 31 + n * 8 + (k % 3) * 2, y - 5 + (k / 3 | 0) * 2, 2, 2, '#ffffff');
  }));
  R(x - 10, y + 17, 20, 6, O); R(x - 8, y + 18, 16, 3, '#B7A57A');
  ctx.globalAlpha = 1;
}
function rainbow() {
  const f = band(0, 120);
  if (!f) return;
  ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'].forEach((c, i) => {
    for (let q = 3.3; q < 6.12; q += .035) {
      ctx.globalAlpha = f * (.22 + .18 * Math.sin(T * 2 + q * 5 + i));
      R(FOUNTAIN_X + Math.cos(q) * (52 - i * 2), FOUNTAIN_BASIN_Y + Math.sin(q) * (34 - i * 2), 2, 2, c);
    }
  });
  ctx.globalAlpha = 1;
}
let shock = null; // seconds since an 85+ point answer
function shockwave(dt, cam) {
  if (shock === null) return;
  shock += dt;
  if (shock > 1.1) { shock = null; return; }
  const p = shock / 1.1;
  for (const cy of [huskyY - 14, FOUNTAIN_BASIN_Y + cam]) for (let k = 0; k < 3; k++) {
    const r = (p * 1.6 - k * .18) * 95;
    if (r <= 0) continue;
    ctx.globalAlpha = 1 - p;
    for (let q = 0; q < 6.28; q += 2 / (r + 8)) R(FOUNTAIN_X + Math.cos(q) * r, cy + Math.sin(q) * r * .32, 2, 1, k ? '#8fd3e6' : '#ffffff');
  }
  ctx.globalAlpha = .8 * (1 - p);
  for (let i = 0; i < 18; i++) {
    const side = i % 2 ? 1 : -1;
    R(FOUNTAIN_X + side * (24 + i * 37 % 66), (i * 53 + shock * 520) % H, 1, 12 + i % 4 * 5, '#ffffff');
  }
  ctx.globalAlpha = 1;
}
function frame(t) {
  const dt = lastTime === null ? 0 : Math.min(.05, Math.max(0, (t - lastTime) / 1000)); lastTime = t;
  alt = still ? goal : alt + (goal - alt) * (1 - Math.exp(-2.8 * dt));
  T = still ? 0 : t / 1000;
  const low = FOUNTAIN_BASIN_Y - 34; // husky stays at this screen height
  const cam = alt * PAN, top = low - cam; // top is in scene coordinates
  lastTop = top;
  if (bg.complete && bg.naturalWidth) ctx.drawImage(bg, 0, snap(cam), W, H);
  else { R(0, 0, W, H, '#63a8e6'); ctx.fillStyle = O; ctx.font = '10px monospace'; ctx.fillText('bg.png not loaded', 8, 16); }
  sky(cam);
  space();
  crew(cam);
  clouds();
  blimp();
  flyby(dt);
  ctx.save(); ctx.translate(0, snap(cam)); // fountain pans with the background
  ripples(); ducks(); plume(top);
  if (!still) updateDrops(dt, top);
  foam();
  rainbow();
  ctx.restore();
  shockwave(dt, cam);
  huskyY = low + 3 + (still ? 0 : Math.sin(T * 2.4) * 2);
  husky(FOUNTAIN_X, snap(huskyY));
  if (debug) crosshair();
  requestAnimationFrame(frame);
}
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'd' && !e.target.matches('input, textarea')) debug = true; });
addEventListener('keyup', e => { if (e.key.toLowerCase() === 'd') debug = false; });
addEventListener('blur', () => { debug = false; });
addEventListener('pointermove', e => { // undo the CSS object-fit: cover scaling
  if (!canvas) return;
  const r = canvas.getBoundingClientRect(), k = Math.max(r.width / W, r.height / H);
  mouse = { x: (e.clientX - r.left - (r.width - W * k) / 2) / k, y: (e.clientY - r.top - (r.height - H * k) / 2) / k };
});
window.DawgArt = {
  WIDTH: W, HEIGHT: H,
  init(el) {
    if (canvas) return;
    canvas = el; canvas.width = W * 2; canvas.height = H * 2;
    ctx = canvas.getContext('2d'); ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.imageSmoothingEnabled = false;
    requestAnimationFrame(frame);
  },
  setAltitude(score) { goal = Math.max(0, Math.min(700, score)); },
  splash(points) {
    if (still) return;
    const top = lastTop;
    if (points >= 85) shock = 0;
    for (let i = 0; i < 40 + points * 2; i++) emit(FOUNTAIN_X, top, (Math.random() - .5) * (60 + points), -30 - Math.random() * (50 + points), Math.min(FOUNTAIN_BASIN_Y, top + 60));
  },
  getHuskyPosition() { // viewport pixels, just above the ears
    const r = canvas.getBoundingClientRect(), k = Math.max(r.width / W, r.height / H);
    return { x: r.left + (r.width - W * k) / 2 + FOUNTAIN_X * k, y: r.top + (r.height - H * k) / 2 + (huskyY - 50) * k };
  },
  reset() { alt = goal = 0; drops = []; smoke = []; rocket = null; hasRocketFlown = false; shock = null; }
};
addEventListener('load', () => { if (!window.DawgGame) window.DawgArt.init(document.getElementById('scene')); });
})();
