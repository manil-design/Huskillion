/* Living scenery. window.DawgLife.back() draws behind Dubs, front() in front.
   env = { t: seconds, alt: 0-700, cam: fountain scroll, y: Dubs' feet } */
(() => {
'use strict';
const W = 480, H = 270, INK = '#1c1630';
let g, t, alt, cam;
const clamp = v => Math.max(0, Math.min(1, v));
const band = (a, b) => clamp((alt - a + 30) / 30) * clamp((b + 30 - alt) / 30); // soft fade in and out
const snap = v => Math.round(v * 2) / 2;
const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(snap(x), snap(y), w, h); };
const alpha = a => { g.globalAlpha = clamp(a); };
// progress 0..1 while something is crossing, otherwise null
const pass = (every, lasts, offset = 0) => { const p = (t + offset) % every; return p < lasts ? p / lasts : null; };

function bird(x, y, s, body, dir, phase, head = body) {
  const lift = Math.sin(t * (9 - s * 2) + phase); // wing-beat cycle
  R(x - 3 * s, y, 6 * s, 2 * s, body);
  R(x + (dir > 0 ? 3 : -5) * s, y - s, 2 * s, 2 * s, head);
  R(x + (dir > 0 ? 5 : -6) * s, y, s, s, '#f7b32b');
  for (let i = 1; i <= 5; i++) { R(x - i * s * .7 - s, y - lift * i * s * .8, s * 1.5, s, body); R(x + i * s * .3, y - lift * i * s * .6 - s * .5, s, s, body); }
}
function flock(every, lasts, offset, y, count, s, color, dir, vee) {
  const p = pass(every, lasts, offset);
  if (p === null) return;
  for (let i = 0; i < count; i++) {
    const rank = vee ? Math.ceil(i / 2) : i, side = i % 2 ? 1 : -1;
    const x = (dir > 0 ? -60 + p * 600 : 540 - p * 600) - dir * rank * 12 * s;
    bird(x, y + (vee ? side * rank * 7 * s : Math.sin(i * 4) * 14) + Math.sin(t * 2 + i) * 2, s, color, dir, i * .7);
  }
}
function flag(x, y) {
  R(x, y, 1.5, 34, '#2b2440'); R(x - .5, y - 2, 2.5, 2, '#F7C600');
  for (let i = 0; i < 18; i++) { const w = Math.sin(t * 5 - i * .5) * i * .12; R(x + 2 + i, y + w, 1, 10, '#4B2E83'); R(x + 2 + i, y + 4 + w, 1, 2, '#F7C600'); }
}
function sail(x, y, c) { R(x - 5, y, 11, 2, INK); for (let i = 0; i < 9; i++) R(x, y - 9 + i, 1 + i * .6, 1, c); R(x - 14, y + 1, 8, .5, '#dff5ff'); }
// wind: redraw thin slices of the painted trees, nudged sideways
const trees = new Image(); trees.src = 'bg-buildings.png';
function sway() {
  if (!trees.complete || !trees.naturalWidth || alt > 150) return;
  const k = trees.naturalWidth / W, dy = snap(cam * .55);
  [[0, 93, 20, 45], [26, 111, 18, 22], [119, 130, 20, 45], [146, 142, 20, 42], [318, 141, 20, 45], [350, 131, 18, 46], [460, 94, 20, 45]].forEach(([x, y, w, h], n) => {
    for (let row = 0; row < h; row += 3) {
      const dx = snap(Math.sin(t * 1.7 + n + row * .07) * 1.2 * (1 - row / h));
      if (dx) g.drawImage(trees, x * k, (y + row) * k, w * k, 3 * k, x + dx, y + row + dy, w, 3);
    }
  });
}
function cloud(x, y, r, a) {
  alpha(a);
  for (const [color, drop, k] of [['#9db8e4', 3, 1], ['#dce9fb', 1, .93], ['#ffffff', -2, .72]])
    for (const [u, v, m] of [[0, 0, 1], [1.1, -.55, 1.3], [2.3, -.3, 1.05], [3.2, .15, .7], [-.95, .2, .65]]) {
      const rad = r * m * k;
      for (let j = -rad; j <= rad * .6; j += 1) { const w = Math.sqrt(rad * rad - j * j); R(x + u * r - w, y + v * r + drop + j, w * 2, 1, color); }
    }
}
function back(ctx, env) {
  g = ctx; ({ t, alt, cam } = env);
  sway();
  if (alt < 170) { // campus: flags, boats, butterflies
    alpha(1 - (alt - 130) / 40);
    flag(100, 150 + cam * .55); flag(366, 150 + cam * .55);
    sail(175 + (t * 3) % 130, 172 + cam * .2, '#ffffff'); sail(300 - (t * 2) % 120, 178 + cam * .2, '#ffdf8a');
    for (let i = 0; i < 4; i++) {
      const x = 60 + i * 115 + Math.sin(t * .7 + i * 2) * 26, y = 196 + Math.sin(t * 1.9 + i) * 9 + cam, w = 1 + Math.abs(Math.sin(t * 11 + i)) * 2;
      R(x - w, y, w, 2, i % 2 ? '#ffb02e' : '#e9a0ff'); R(x + 1, y, w, 2, i % 2 ? '#ffb02e' : '#e9a0ff'); R(x, y, 1, 3, INK);
    }
  }
  alpha(band(0, 210)); flock(17, 11, 3, 58, 4, 1, '#f4f6fa', 1); flock(23, 12, 14, 82, 3, 1, '#241c33', -1); // gulls, crows
  alpha(band(100, 300)); flock(31, 9, 20, 150, 1, 2, '#4a3226', 1); // bald eagle
  const e = pass(31, 9, 20); if (e !== null && band(100, 300)) R(-60 + e * 600 + 6, 148 + Math.sin(t * 2) * 2, 4, 4, '#ffffff');
  alpha(band(200, 320)); flock(13, 9, 2, 92, 7, 1, '#5b4a42', 1, true); // geese
  let p = pass(21, 14, 6);
  if (p !== null && band(200, 320)) { // seaplane
    const x = 520 - p * 560, y = 64 + Math.sin(t) * 2; alpha(band(200, 320));
    R(x, y, 24, 6, '#f4f6fa'); R(x + 6, y - 4, 14, 2, '#F7C600'); R(x + 22, y - 5, 4, 7, '#4B2E83'); R(x + 3, y + 9, 18, 2, '#8d93a8'); R(x - 2, y - 1 + (t * 40 % 2), 1, 8, INK);
  }
  p = pass(19, 16, 9);
  if (p !== null && band(260, 540)) { // airliner and contrail
    const x = -40 + p * 580, y = 40 - p * 14; alpha(band(260, 540));
    for (let i = 0; i < 60; i++) R(x - 8 - i * 3, y + 2 + i * .07, 3, 1.5, i < 30 ? '#ffffff' : '#cfdcf5');
    R(x - 8, y, 20, 4, '#f4f6fa'); R(x - 3, y + 3, 7, 2, '#8d93a8'); R(x - 8, y - 4, 4, 5, '#4B2E83');
  }
  const big = band(300, 400);
  if (big) [[20, 70, 17, 5], [190, 214, 22, 8], [350, 120, 14, 11]].forEach(([x, y, r, v]) => cloud((x + t * v) % 640 - 80, y + (alt - 350) * .5, r, big * .92));
  p = pass(27, 27, 4);
  if (p !== null && band(400, 520)) { // weather balloon
    const x = 80 + Math.sin(t * .4) * 14, y = 230 - p * 260; alpha(band(400, 520));
    for (let j = -11; j <= 11; j++) { const w = Math.sqrt(121 - j * j) * .85; R(x - w, y + j, w * 2, 1, j < -4 ? '#ffffff' : '#dfe3ee'); }
    R(x, y + 11, .5, 20, INK); R(x - 3, y + 31, 7, 5, '#F7C600');
  }
  const sea = band(400, 560); // ocean of clouds below Dubs
  if (sea) [['#b9a6d8', 214, 4], ['#e6d3e8', 230, 7], ['#fff1de', 248, 11]].forEach(([color, base, v], n) => {
    alpha(sea);
    for (let x = -30; x < W + 30; x += 22) {
      const cx = x + (t * v) % 22, r = 17 + Math.sin((x - Math.floor(t * v / 22) * 22) * .37 + n) * 6, cy = base + (1 - sea) * 60 + Math.sin(t * .8 + x) * 1.5;
      for (let j = -r; j <= 0; j += 1) { const w = Math.sqrt(r * r - j * j); R(cx - w, cy + j, w * 2, 1, color); }
      R(cx - 11, cy, 23, H - cy, color);
    }
  });
  p = pass(7, 1.1);
  if (p !== null && alt > 570) for (let k = 0; k < 18; k++) { alpha(1 - k / 18); R(360 - p * 180 + k * 4, 20 + p * 70 - k * 1.6, 3, 1, '#fff6c8'); }
  g.globalAlpha = 1;
}
function front(ctx, env) {
  g = ctx; ({ t, alt, cam } = env);
  const y = env.y, wind = 1 + alt / 180; // Dubs' scarf streams harder the higher he goes
  R(233, y - 13, 15, 3, '#F7C600');
  for (let i = 0; i < 16; i++) R(232 - i, y - 13 + Math.sin(t * 4 * wind - i * .6) * i * .1 * wind + i * (.5 - alt / 1600), 1.5, 3.5, i % 6 < 3 ? '#4B2E83' : '#F7C600');
  for (let i = 0; i < 16; i++) { // leaves and pollen, then ice crystals up high
    const x = (i * 97 + t * (14 + i % 5 * 4)) % 500 - 10, py = (i * 53 + t * (9 + i % 4 * 3) + Math.sin(t * 2 + i) * 8) % H;
    if (alt < 200) { alpha(1 - alt / 200); R(x, py, i % 3 ? 3 : 1, i % 3 ? 2 : 1, i % 3 === 1 ? '#8cbc62' : i % 3 ? '#e0a03c' : '#fff3b0'); }
    else if (alt > 480 && alt < 640) { alpha(band(500, 610) * (.5 + .5 * Math.sin(t * 5 + i))); R(x - 1, py, 3, .5, '#e8f6ff'); R(x, py - 1, .5, 3, '#e8f6ff'); }
  }
  const mist = band(310, 420), m = pass(6, 4);
  if (mist && m !== null) for (let i = 0; i < 3; i++) { alpha(mist * .28 * Math.sin(m * Math.PI)); R(520 - m * 620 + i * 22, y - 36 + i * 11, 90, 6, '#ffffff'); }
  const near = band(330, 380);
  if (near) cloud(560 - (t * 34) % 700, 236, 15, near * .75);
  if (alt >= 695) { // summit celebration: fireworks and confetti
    for (let n = 0; n < 3; n++) {
      const p = ((t + n * .7) % 2.1) / 2.1, cx = [110, 372, 240][n], cy = [86, 74, 52][n];
      alpha(1 - p);
      for (let i = 0; i < 28; i++) { const q = i / 28 * 6.283, d = (i % 2 ? 42 : 30) * (1 - (1 - p) ** 3); R(cx + Math.cos(q) * d, cy + Math.sin(q) * d + p * p * 18, 2, 2, i % 2 ? '#F7C600' : '#c9aef5'); }
    }
    alpha(1);
    for (let i = 0; i < 50; i++) R((i * 61 + Math.sin(t * 3 + i) * 10) % W, (i * 37 + t * (45 + i % 7 * 8)) % H, 2, 3, ['#F7C600', '#4B2E83', '#ffffff'][i % 3]);
  }
  g.globalAlpha = 1;
}
window.DawgLife = { back, front };
})();
