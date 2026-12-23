/* Game loop. Public API: window.DawgGame */
(() => {
'use strict';
const Q = window.DawgQuestions, A = window.DawgAudio, Art = window.DawgArt;
const $ = id => document.getElementById(id);
const ROUNDS = 7, ANSWER = 25000;
const EMOJI = { 0: '⬛', 10: '⬜', 15: '🟩', 30: '🟦', 60: '🟪', 85: '🟥', 100: '🟨' };
const NAMES = { 0: 'OUT OF BOUNDS', 10: 'TOURIST ANSWER', 15: 'OVERTHINKER', 30: 'FRESHMAN', 60: 'UPPERCLASSMAN', 85: 'TRUE HUSKY', 100: 'ONE IN A HUSKILLION' };
const LAUNCH = '2026-12-22'; // the day that counts as Huskillion #1
let S, deck = [], practice = false, dateKey = '', timer = null, lastTick = 0;

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const storeKey = () => 'dawg-ascent-v2-' + dateKey;
const total = () => S.results.reduce((n, r) => n + r.points, 0);
const fresh = () => ({ phase: 'intro', round: 0, deadline: 0, results: [] });
function save() {
  if (practice) return;
  try { localStorage.setItem(storeKey(), JSON.stringify(S)); } catch {}
}
function loadDaily() {
  practice = false; dateKey = today(); deck = Q.getDailyDeck(dateKey); S = fresh();
  try {
    const d = JSON.parse(localStorage.getItem(storeKey()));
    if (d && Array.isArray(d.results) && d.round >= 0 && d.round < ROUNDS) S = d;
    if (S.phase === 'preview') { S.phase = 'answer'; S.deadline = Date.now() + ANSWER; }
  } catch {}
}

/* ---- streak ---- */
const dayNumber = key => Math.round(Date.parse(key + 'T00:00:00Z') / 86400000);
const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
function recordStreak() { // safe to call repeatedly for the same day
  const last = read('lastPlayedDate');
  if (last === dateKey) return;
  const count = last && dayNumber(dateKey) - dayNumber(last) === 1 ? Number(read('currentStreak')) + 1 : 1;
  try { localStorage.setItem('currentStreak', count); localStorage.setItem('lastPlayedDate', dateKey); } catch {}
}
function currentStreak() { // lapses once a full day is missed
  const last = read('lastPlayedDate');
  return last && dayNumber(today()) - dayNumber(last) <= 1 ? Number(read('currentStreak')) || 0 : 0;
}

/* ---- matching ---- */
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/&/g, ' and ').replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^the /, '');
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}
function match(text, prompt) {
  const guess = norm(text).replace(/ /g, '');
  if (!guess) return null;
  let best = [], bestD = 3;
  for (const answer of prompt.answers) for (const raw of [answer.name, ...answer.aliases]) {
    const c = norm(raw).replace(/ /g, '');
    if (c === guess) return { answer, typo: false };
    const allowed = c.length >= 8 ? 2 : c.length >= 5 ? 1 : 0;
    if (!allowed || /\d/.test(c + guess) || Math.abs(c.length - guess.length) > allowed) continue;
    const d = distance(guess, c);
    if (d > allowed || d > bestD) continue;
    if (d < bestD) { best = []; bestD = d; }
    if (!best.includes(answer)) best.push(answer);
  }
  return best.length === 1 ? { answer: best[0], typo: true } : null; // ties are not guessed
}

/* ---- screens ---- */
function hud() {
  $('hud-mode').textContent = practice ? 'Practice' : 'Daily challenge';
  $('hud-date').textContent = dateKey;
  $('hud-altitude').textContent = $('hud-score').textContent = total();
  if (!practice && S.phase === 'recap') recordStreak();
  $('hud-streak').textContent = currentStreak();
  $('hud-prompt').textContent = 'Prompt ' + (S.round + 1) + ' of 7';
  Art.setAltitude(total());
  [...$('hud-rounds').children].forEach((li, i) => {
    li.className = i < S.results.length ? 'done' : i === S.round && S.phase !== 'intro' ? 'current' : '';
  });
}
function highlight(points) {
  document.querySelectorAll('.tiers li').forEach(li => li.classList.toggle('active', Number(li.textContent) === points));
}
function showHome() {
  stop(); highlight(); hud();
  document.body.classList.remove('playing');
  $('screen-start').hidden = false; $('screen-round').hidden = true;
  $('btn-start').textContent = S.phase === 'recap' ? 'View today’s result' : S.phase === 'intro' ? 'Start today’s climb' : 'Resume today’s climb';
}
function showRound() {
  const p = deck[S.round], answering = S.phase === 'answer', done = S.phase === 'result';
  document.body.classList.add('playing');
  $('screen-start').hidden = true; $('screen-round').hidden = false;
  $('round-category').textContent = 'Prompt ' + (S.round + 1) + ' of 7' + (practice ? ' · Practice' : '');
  $('round-prompt').textContent = p.prompt;
  $('round-hint').textContent = p.hint;
  $('answer-form').hidden = $('btn-skip').hidden = done;
  $('answer-input').disabled = $('btn-submit').disabled = $('btn-skip').disabled = !answering;
  $('answer-input').value = '';
  $('round-result').hidden = !done;
  $('round-feedback').textContent = '';
  hud(); highlight(done ? S.results[S.round].points : undefined);
  if (done) {
    const r = S.results[S.round];
    $('result-answer').textContent = r.points ? r.answer + (r.typo ? ' (typo forgiven)' : '') : 'No answer this round';
    $('result-points').textContent = '+' + r.points;
    $('result-tier').textContent = NAMES[r.points];
    $('result-tier').className = 'pill p' + r.points;
    $('btn-next').textContent = S.round === ROUNDS - 1 ? 'See recap' : 'Next prompt';
    $('btn-next').focus();
  } else if (answering) $('answer-input').focus();
}
function paintBar() { // every display frame; game logic stays on the interval
  if (!timer) return;
  const p = Math.max(0, S.deadline - Date.now()) / ANSWER;
  $('timer-fill').style.transform = 'scaleX(' + p + ')';
  $('round-timer').style.setProperty('--p', p);
  requestAnimationFrame(paintBar);
}
function stop() { clearInterval(timer); timer = null; $('vignette').classList.remove('on'); }
function run() { stop(); lastTick = 0; timer = setInterval(update, 100); update(); paintBar(); }
function update() {
  const left = Math.max(0, S.deadline - Date.now()), secs = Math.ceil(left / 1000);
  const urgent = secs > 0 && secs <= 4;
  $('round-timer').textContent = secs;
  $('round-timer').classList.toggle('danger', urgent);
  $('vignette').classList.toggle('on', urgent);
  if (urgent && secs !== lastTick) { lastTick = secs; A.tick(secs); }
  if (S.phase === 'answer' && !left) finish();
}
function beginRound() { S.phase = 'answer'; S.deadline = Date.now() + ANSWER; save(); showRound(); popCard(); run(); }
function popCard() {
  const card = document.querySelector('.prompt-card');
  card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
}
function floatPoints(points) {
  const n = document.createElement('div'), at = Art.getHuskyPosition();
  n.className = 'points-pop'; n.textContent = '+' + points;
  n.style.left = at.x + 'px'; n.style.top = at.y + 'px';
  n.addEventListener('animationend', () => n.remove());
  document.body.append(n);
}
function finish(found) {
  stop();
  const points = found ? found.answer.points : 0;
  S.results.push({ promptId: deck[S.round].id, answer: found ? found.answer.name : '', points, typo: !!(found && found.typo) });
  S.phase = 'result'; save(); showRound();
  if (points) { A.fanfare(points); A.splash(points); Art.splash(points); floatPoints(points); }
}

/* ---- actions ---- */
function start() {
  A.unlock();
  if (!practice && dateKey !== today()) loadDaily();
  if (S.phase === 'recap') return recap();
  if (S.phase === 'intro') { Art.reset(); beginRound(); }
  else { showRound(); if (S.phase !== 'result') run(); }
}
function submit(text) {
  if (S.phase !== 'answer') return;
  if (Date.now() >= S.deadline) return finish();
  const found = match(String(text), deck[S.round]);
  if (found) return finish(found);
  if (!norm(String(text))) return;
  A.buzz();
  $('round-feedback').textContent = 'Not on the list. Try another.';
  const row = document.querySelector('.input-row');
  row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake');
  $('answer-input').select();
}
function skip() { if (S.phase === 'answer') finish(); }
function next() {
  if (S.phase !== 'result') return;
  if (S.round < ROUNDS - 1) { S.round++; return beginRound(); }
  S.phase = 'recap'; save(); recap();
}
function startPractice() {
  A.unlock(); stop();
  practice = true; dateKey = today(); S = fresh();
  deck = Q.getDailyDeck(dateKey, 'practice' + Date.now());
  $('modal-recap').close(); Art.reset(); beginRound();
}

/* ---- recap and share ---- */
function shareText() {
  const number = practice ? 'practice' : '#' + Math.max(1, dayNumber(dateKey) - dayNumber(LAUNCH) + 1);
  return 'Huskillion ' + number + ' • ' + total() + '/700 ft ⛲\n' + S.results.map(r => EMOJI[r.points]).join('') + '\nPlay at huskillion.com';
}
const el = (tag, text) => { const n = document.createElement(tag); n.textContent = text; return n; };
function recap() {
  showHome();
  const t = total();
  $('recap-score').textContent = $('recap-feet').textContent = t;
  $('recap-rank').textContent = t >= 550 ? 'Rainier Royalty' : t >= 350 ? 'Spire Scaler' : t >= 150 ? 'Fountain Flyer' : 'Frosh Pond Paddler';
  $('recap-date').textContent = 'Huskillion · ' + dateKey + (practice ? ' · Practice' : '');
  const mine = Math.min(23, Math.floor(t / 700 * 24));
  $('recap-chart').replaceChildren(...Array.from({ length: 24 }, (_, i) => {
    const bar = el('i', '');
    bar.style.height = Math.round(4 + 96 * Math.exp(-(((i - 9) / 4.5) ** 2))) + '%';
    if (i === mine) { bar.className = 'you'; bar.append(el('span', 'YOU')); }
    return bar;
  }));
  $('recap-list').replaceChildren(...S.results.map((r, i) => {
    const p = Q.BANK.find(q => q.id === r.promptId), li = el('li', ''), row = el('button', ''), main = el('span', ''),
      drawer = el('div', ''), inner = el('div', ''), pill = el('span', NAMES[r.points]);
    main.append(el('small', p.prompt), el('strong', (r.answer || '—') + ' ⌄'));
    pill.className = 'pill p' + r.points;
    pill.append(el('b', r.points ? '+' + r.points : '0'));
    row.type = 'button'; row.className = 'row'; row.setAttribute('aria-expanded', 'false'); row.append(main, pill);
    for (const tier of [...Q.TIERS].reverse()) {
      const names = p.answers.filter(a => a.points === tier).map(a => a.name);
      if (!names.length) continue;
      const line = el('p', ''), label = el('b', NAMES[tier] + ' · ' + tier), list = el('span', '');
      label.className = 't' + tier;
      names.forEach((name, n) => {
        if (n) list.append(', ');
        list.append(name === r.answer ? el('strong', name) : name);
      });
      line.append(label, list); inner.append(line);
    }
    drawer.className = 'drawer'; drawer.id = 'drawer-' + i; drawer.append(inner);
    row.addEventListener('click', () => row.setAttribute('aria-expanded', String(li.classList.toggle('open'))));
    li.append(row, drawer); return li;
  }));
  $('share-grid').textContent = shareText();
  $('share-feedback').textContent = '';
  $('share-grid').hidden = true;
  if (!$('modal-recap').open) $('modal-recap').showModal();
}
async function share() {
  let ok = false;
  try { await navigator.clipboard.writeText(shareText()); ok = true; }
  catch {
    $('share-grid').hidden = false;
    const range = document.createRange(); range.selectNodeContents($('share-grid'));
    const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
    try { ok = document.execCommand('copy'); } catch {}
  }
  $('share-feedback').textContent = ok ? 'Copied!' : 'Select the grid above and copy it.';
}
function goHome() { if (practice) { loadDaily(); Art.reset(); } showHome(); }

function muteLabel() {
  $('btn-mute').textContent = A.isMuted() ? '🔇' : '🔊';
  $('btn-mute').setAttribute('aria-label', A.isMuted() ? 'Turn sound on' : 'Turn sound off');
  $('btn-mute').setAttribute('aria-pressed', A.isMuted());
}
function init() {
  Art.init($('scene'));
  loadDaily(); muteLabel(); showHome();
  $('help-legend').replaceChildren(...[0, ...Q.TIERS].map(tier => {
    const li = el('li', ''), pill = el('span', NAMES[tier]);
    pill.className = 'pill p' + tier;
    li.append(pill, el('b', tier + ' pts')); return li;
  }));
  const on = (id, fn) => $(id).addEventListener('click', fn);
  on('btn-start', start); on('btn-skip', skip); on('btn-next', next);
  on('btn-share', share); on('btn-practice', startPractice);
  on('btn-close-recap', () => $('modal-recap').close());
  $('modal-recap').addEventListener('close', () => { if (S.phase === 'recap') goHome(); });
  on('btn-help', () => $('modal-help').showModal());
  on('btn-mute', () => { A.unlock(); A.setMuted(!A.isMuted()); muteLabel(); });
  $('answer-form').addEventListener('submit', e => { e.preventDefault(); submit($('answer-input').value); });
  $('answer-input').addEventListener('keydown', e => { if (e.key.length === 1 || e.key === 'Backspace') A.click(); });
  addEventListener('pointerdown', A.unlock, { once: true });
}
window.DawgGame = { init, start, submit, skip, next, startPractice };
init();
})();
