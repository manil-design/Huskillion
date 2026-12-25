/* Game loop. Public API: window.DawgGame */
(() => {
'use strict';
const Q = window.DawgQuestions, A = window.DawgAudio, Art = window.DawgArt;
const $ = id => document.getElementById(id);
const ROUNDS = 7, ANSWER = 25000;
const EMOJI = { 0: '⬛', 10: '⬜', 15: '🟩', 30: '🟦', 60: '🟪', 85: '🟥', 100: '🟨' };
const NAMES = { 0: 'OUT OF BOUNDS', 10: 'TOURIST', 15: 'OVERTHINKER', 30: 'FRESHMAN', 60: 'UPPERCLASSMAN', 85: 'TRUE HUSKY', 100: 'ONE IN A HUSKILLION' };
const FEET = {0:0, 10:15, 15:25, 30:55, 60:110, 85:165, 100:200};
const climbed = () => S.results.reduce((sum,r) => sum + FEET[r.points],0);
const LAUNCH = '2026-12-22'; // the day that counts as Huskillion #1
let pending = null; // answer we auto-corrected and are waiting to have confirmed
let S, deck = [], practice = false, dateKey = '', timer = null, lastTick = 0;

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const storeKey = () => 'dawg-ascent-v2-' + dateKey + (dateKey==='2026-12-25'?'-uw25':'');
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
// Build a lookup only for prompts that are actually played.
const lookups=new WeakMap();
const compact=s=>norm(s).replace(/ /g,'');
function forms(raw){
  const s=norm(raw),out=new Set([compact(s)]);
  const expanded=s.replace(/^mt /,'mount ').replace(/\blib$/,'library').replace(/\bbldg$/,'building');
  out.add(compact(expanded));
  const simple=expanded.replace(/^uw /,'').replace(/ (hall|building|library|center|centre|fountain|stadium|park|museum|tower|theatre|theater)$/,'');
  if(compact(simple).length>=5)out.add(compact(simple));
  return out;
}
// Build extra search keys locally. Keep a collision ambiguous even across tiers.
function kindOf(q){
  const t=q.prompt||'';
  if(/football player|notable person|alumn(us|i|a)/i.test(t))return 'people';
  if(/\bminor\b/i.test(t))return 'minor';
  if(/\bcourse\b/i.test(t))return 'course';
  if(/engineering club/i.test(t))return 'club';
  if(/\bfood\b/i.test(t))return 'food';
  if(/\bshop\b/i.test(t))return 'shop';
  return '';
}
function cleanGuess(raw,kind){
  let s=norm(raw);
  if(kind==='minor')s=s.replace(/^(?:uw |university of washington )?(?:minor in )?/,'').replace(/ minor( at uw)?$/,'');
  if(kind==='club'||kind==='shop')s=s.replace(/^(?:uw |university of washington )/,'').replace(/ (?:student chapter|club|team|chapter)? ?(?:at uw|uw|at the university of washington|seattle|u district)$/,'').replace(/ (club|team|student chapter)$/,'');
  if(kind==='course'){
    const dept={cs:'cse',computerscience:'cse',biology:'biol',bio:'biol',physics:'phys',chemistry:'chem',mathematics:'math',economics:'econ',stats:'stat',statistics:'stat',accounting:'acctg',acct:'acctg',appliedmath:'amath'};
    s=s.replace(/^(.*?)\s*(\d{3})$/,(_,d,n)=>(dept[compact(d)]||d)+' '+n)
       .replace(/ (i|ii|iii|one|two|three)$/,(_,n)=>' '+({one:1,two:2,three:3}[n]||n.length));
  }
  if(kind==='food')s=s.replace(/^(?:a |an |some )/,'').replace(/^(?:slice of |a slice of )/,'');
  return s;
}
function lookup(prompt){
  if(lookups.has(prompt))return lookups.get(prompt);
  const exact=new Map(),keys=[],kind=kindOf(prompt),generated=new Map();
  function add(raw,answer){
    const word=compact(raw);
    if(!word)return;
    generated.set(word,generated.has(word)&&generated.get(word)!==answer?null:answer);
  }
  for(const answer of prompt.answers){
    for(const raw of [answer.name,...answer.aliases]){
      const key=compact(raw);
      if(key)exact.set(key,answer);
      for(const word of forms(raw))if(word)keys.push({word,answer,derived:word!==key});
      const s=cleanGuess(raw,kind);
      if(compact(s)!==key)add(s,answer);
      if(kind==='food'){
        if(/(ies|ches|oes)$/.test(s))add(s.replace(/ies$/,'y').replace(/(ch|o)es$/,'$1'),answer);
        else if(s.endsWith('s'))add(s.slice(0,-1),answer);
        else add(s+(/ch$/.test(s)?'es':'s'),answer);
      }
      if((kind==='minor'||kind==='club'||kind==='shop')&&s.includes(' and '))add(s.replace(/ and /g,' '),answer);
      if(kind==='course'&&/^[a-z ]+ \d{3}$/.test(s))add(s.slice(-3),answer);
    }
    if(kind==='people'){
      const name=norm(answer.name).replace(/ (jr|ii|iii|iv)$/,'');
      const parts=name.split(' '),last=parts[parts.length-1];
      add(name,answer);
      if(parts.length>2)add(parts[0]+' '+last,answer);
      if(last.length>=3)add(last,answer);
    }
  }
  if(kind==='people'){
    for(const a of prompt.answers){
      const first=compact(norm(a.name).split(' ')[0]);
      if(generated.has(first))generated.set(first,null);
    }
  }
  for(const [word,answer] of generated)if(answer&&!exact.has(word))keys.push({word,answer,derived:true});
  const index={exact,keys,generated,kind};lookups.set(prompt,index);return index;
}
// Adjacent transpositions count as one edit. Work only within the edit limit.
function distance(a,b,limit){
  if(Math.abs(a.length-b.length)>limit)return limit+1;
  let prev=Array.from({length:b.length+1},(_,j)=>j),older;
  for(let i=1;i<=a.length;i++){
    const row=Array(b.length+1).fill(limit+1);row[0]=i;
    for(let j=Math.max(1,i-limit);j<=Math.min(b.length,i+limit);j++){
      row[j]=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+Number(a[i-1]!==b[j-1]));
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])row[j]=Math.min(row[j],older[j-2]+1);
    }
    older=prev;prev=row;
  }
  return prev[b.length];
}
function match(text,prompt){
  const guess=compact(text);
  if(!guess)return null;
  const {exact,keys,generated,kind}=lookup(prompt);
  if(exact.has(guess))return {answer:exact.get(guess),typo:false};
  const clean=cleanGuess(text,kind),key=compact(clean);
  if(!key)return null;
  if(exact.has(key))return {answer:exact.get(key),typo:false};
  if(generated.has(key)){
    const answer=generated.get(key);
    return answer?{answer,typo:false}:{ambiguous:true};
  }
  
  if(kind==='people' && !clean.includes(' ') && prompt.answers.some(a=>norm(a.name).split(' ')[0]===clean))return {ambiguous:true};
  const candidates=new Map();
  for(const g of forms(clean)){
    for(const {word,answer,derived} of keys){
      const len=Math.min(word.length,g.length);
      if(g!==word&&(len<4||/\d/.test(word+g)))continue;
      const limit=len>=13?3:len>=6?2:1;
      if(Math.abs(word.length-g.length)>limit)continue;
      const edits=g===word?0:distance(g,word,limit);
      if(edits>limit)continue;
      // Shortenings are suggestions only. Never choose by rarity.
      const short=derived||g!==guess;
      const rank=edits+(short?.25:0);
      if(!candidates.has(answer)||rank<candidates.get(answer).rank)
        candidates.set(answer,{answer,rank,edits,len,short});
    }
  }
  const [first,second]=[...candidates.values()].sort((a,b)=>a.rank-b.rank);
  if(!first)return null;
  if(second&&first.edits===second.edits)return {ambiguous:true};
  const confident=!first.short&&first.len>=6&&first.edits===1&&!second;
  return {answer:first.answer,typo:true,confirm:!confident};
}

/* ---- screens ---- */
function hud() {
  $('hud-mode').textContent = practice ? 'Practice' : 'Daily challenge';
  $('hud-date').textContent = dateKey;
  $('hud-altitude').textContent = climbed();
  $('hud-score').textContent = total();
  if (!practice && S.phase === 'recap') recordStreak();
  $('hud-streak').textContent = currentStreak();
  $('hud-prompt').textContent = 'Prompt ' + (S.round + 1) + ' of 7';
  Art.setAltitude(700 * climbed() / (ROUNDS * FEET[100]));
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
  $('btn-start').focus();
  $('btn-start').textContent = S.phase === 'recap' ? 'View today’s result' : S.phase === 'intro' ? 'Start today’s climb' : 'Resume today’s climb';
}
function showRound() {
  pending = null;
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
    $('result-answer').textContent = r.points ? '“' + ((r.typo ? r.answer : r.typed) || r.answer) + '”' : 'No answer this round';
    $('result-points').textContent = '+' + r.points + ' pts   ↑ ' + FEET[r.points] + ' ft';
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
  if (urgent && secs !== lastTick) { lastTick = secs; A?.tick(secs); }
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
let airborne=false;
function finish(found) {
  stop();
  const points = found ? found.answer.points : 0;
  S.results.push({ typed: found ? (found.typed || found.answer.name) : '', promptId: deck[S.round].id, answer: found ? found.answer.name : '', points, typo: !!(found && found.typo) });
  S.phase = 'result'; save();
  if (!points) { Art.miss(); showRound(); return; }
  airborne=true;
  $('answer-input').blur();
  $('screen-round').hidden=true;
  hud();
  const feet=climbed(), gain=FEET[points],score=total();
  const count=p=>{
    $('hud-altitude').textContent=feet-gain+Math.round(p*gain);
    $('hud-score').textContent=score-points+Math.round(p*points);
  };
  count(0);
  Art.launch(points,()=>{airborne=false;showRound()},count);
  A?.fanfare(points); A?.splash(points);
}

/* ---- actions ---- */
function start() {
  if(airborne)return;
  A?.unlock();
  if (!practice && dateKey !== today()) loadDaily();
  if (S.phase === 'recap') return recap();
  if (S.phase === 'intro') { Art.reset(); beginRound(); }
  else { showRound(); if (S.phase !== 'result') run(); }
}
function submit(text) {
  if (S.phase !== 'answer') return;
  if (Date.now() >= S.deadline) return finish();
  const typed=String(text).trim();
  if(pending && pending.typed===typed)return finish({answer:pending.answer,typed,typo:true});
  pending=null;
  const found=match(typed,deck[S.round]);
  const feedback=$('round-feedback');
  if(found?.ambiguous){
    feedback.textContent='Several close matches. Try the full name.';
    $('answer-input').focus();return;
  }
  if(found?.confirm){
    pending={answer:found.answer,typed};
    const choice=el('button','Use '+found.answer.name+'?');
    choice.type='button';
    choice.style.cssText='font:inherit;font-weight:bold;font-size:15px;color:#46207d;box-shadow:none;border:0;padding:5px 8px;overflow-wrap:anywhere';
    choice.addEventListener('click',()=>{
      if(pending?.answer===found.answer)submit(typed);
    });
    feedback.replaceChildren(choice,el('small',' Tap or press Enter'));
    $('answer-input').focus();return;
  }
  if(found)return finish({answer:found.answer,typed,typo:found.typo});
  if (!norm(String(text))) return;
  A?.buzz(); Art.miss();
  $('round-feedback').textContent = 'Not on the list. Try another.';
  const row = document.querySelector('.input-row');
  row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake');
  $('answer-input').select();
}
function skip() { if (S.phase === 'answer') finish(); }
function next() {
  if (airborne || S.phase !== 'result') return;
  if (S.round < ROUNDS - 1) { S.round++; return beginRound(); }
  S.phase = 'recap'; save(); recap();
}
function startPractice() {
  A?.unlock(); stop();
  practice = true; dateKey = today(); S = fresh();
  deck = Q.getDailyDeck(dateKey, 'practice' + Date.now());
  $('modal-recap').close(); Art.reset(); beginRound();
}

/* ---- recap and share ---- */
function shareText() {
  const number = practice ? 'practice' : '#' + Math.max(1, dayNumber(dateKey) - dayNumber(LAUNCH) + 1);
  return 'Huskillion ' + number + ' • ' + total() + '/700 pts · ' + climbed() + ' ft ⛲\n' + S.results.map(r => EMOJI[r.points]).join('') + '\nPlay at huskillion.com';
}
const el = (tag, text) => { const n = document.createElement(tag); n.textContent = text; return n; };
function recap() {
  showHome();
  const t = total();
  $('recap-score').textContent = t; $('recap-feet').textContent = climbed();
  $('recap-rank').textContent = t >= 550 ? 'Rainier Royalty' : t >= 350 ? 'Spire Scaler' : t >= 150 ? 'Fountain Flyer' : 'Frosh Pond Paddler';
  $('recap-date').textContent = 'Huskillion · ' + dateKey + (practice ? ' · Practice' : '');
  $('recap-list').replaceChildren(...S.results.map((r, i) => {
    const p = Q.BANK.find(q => q.id === r.promptId), li = el('li', ''), row = el('button', ''), main = el('span', ''),
      drawer = el('div', ''), inner = el('div', ''), pill = el('span', NAMES[r.points]);
    main.append(el('small', p.prompt), el('strong', ((r.typo ? r.answer : r.typed) || r.answer || '—')));
    pill.className = 'pill p' + r.points;
    pill.append(el('b', '+' + r.points + ' pts · ' + FEET[r.points] + ' ft'));
    row.type = 'button'; row.className = 'row'; row.setAttribute('aria-expanded', 'false'); row.append(main, pill);
    const filters = el('div',''), search = el('input',''), list = el('div','');
    filters.className = 'filters'; list.className = 'choices';
    search.type = 'search'; search.placeholder = 'Search answers';
    search.setAttribute('aria-label','Search answers for '+p.prompt);
    let active = 0;
    const render = () => {
      const query=compact(search.value);
      const found=new Set(lookup(p).keys.filter(k=>k.word.includes(query)).map(k=>k.answer));
      if(query && !found.size){
        const guess=match(search.value,p);
        if(guess?.answer)found.add(guess.answer);
      }
      const matches=p.answers.filter(a=>(!active||a.points===active)&&found.has(a));
      list.replaceChildren();
      for (const tier of [...Q.TIERS].reverse()) {
        const group = matches.filter(a => a.points === tier);
        if (!group.length) continue;
        const heading = el('b', NAMES[tier] + ' · +' + tier + ' pts');
        heading.className = 't'+tier; list.append(heading);
        for (const a of group) list.append(el(a.name === r.answer ? 'strong' : 'span', a.name === r.answer ? '✓ '+a.name : a.name));
      }
      if (!matches.length) list.append('No matches in this category.');
      list.scrollTop = 0;
    };
    for (const tier of [0,...Q.TIERS]) {
      const count = p.answers.filter(a => !tier || a.points === tier).length;
      const btn = el('button', (tier ? NAMES[tier] : 'ALL') + ' ' + count);
      btn.setAttribute('aria-pressed',String(!tier));
      btn.onclick = () => {
        active = tier;
        for (const item of filters.children) item.setAttribute('aria-pressed',String(item === btn));
        render();
      };
      filters.append(btn);
    }
    search.oninput = render;
    inner.append(filters,search,list); render();
    row.setAttribute('aria-controls','drawer-'+i);
    drawer.className = 'drawer'; drawer.id = 'drawer-' + i; drawer.append(inner);
    row.addEventListener('click', () => {
      const open = li.classList.toggle('open');
      row.setAttribute('aria-expanded', String(open));
      if (open) row.scrollIntoView({block:'start'});
    });
    li.append(row, drawer); return li;
  }));
  $('share-grid').textContent = shareText();
  $('share-feedback').textContent = '';
  $('share-grid').hidden = true;
  if (!$('modal-recap').open) $('modal-recap').showModal();
  $('btn-share').focus({ preventScroll: true });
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

function keys(e) { // the whole game is playable without a mouse
  if(airborne && e.key==='Enter'){e.preventDefault();return;}
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.repeat && e.key === 'Enter') return e.preventDefault(); // a held key must not skip screens
  if ($('modal-help').open) return;
  const key = e.key.toLowerCase();
  if ($('modal-recap').open) {
    if (e.target.tagName === 'INPUT') return;
    const id = { s: 'btn-share', h: 'btn-close-recap', p: 'btn-practice' }[key];
    if (id) { e.preventDefault(); $(id).click(); }
    return;
  }
  const playing = !$('screen-round').hidden, onButton = e.target.tagName === 'BUTTON';
  if (playing && S.phase === 'answer') {
    if (e.key === 'Escape') { e.preventDefault(); if(pending){pending=null;$('round-feedback').textContent='';$('answer-input').focus();}else skip(); }
    else if (e.key.length === 1 && !onButton) $('answer-input').focus();
  } else if (e.key === 'Enter' && !onButton) {
    e.preventDefault();
    if (!playing) start(); else if (S.phase === 'result') next();
  }
}
function muteLabel() {
  $('btn-mute').textContent = A?.isMuted() ? '🔇' : '🔊';
  $('btn-mute').setAttribute('aria-label', A?.isMuted() ? 'Turn sound on' : 'Turn sound off');
  $('btn-mute').setAttribute('aria-pressed', A?.isMuted());
}
function init() {
  Art.init($('scene'));
  loadDaily(); if (A) muteLabel(); else $("btn-mute").hidden = true; showHome();
  addEventListener('keydown', keys);
  $('answer-input').setAttribute('autocorrect','off');
  $('answer-input').setAttribute('autocapitalize','none');
  $('answer-input').addEventListener('input', () => { pending = null; $('round-feedback').textContent = ''; });
  $('help-legend').replaceChildren(...[0, ...Q.TIERS].map(tier => {
    const li = el('li', ''), pill = el('span', NAMES[tier]);
    pill.className = 'pill p' + tier;
    li.append(pill, el('b', tier + ' pts · ' + FEET[tier] + ' ft')); return li;
  }));
  const on = (id, fn) => $(id).addEventListener('click', fn);
  on('btn-start', start); on('btn-skip', skip); on('btn-next', next);
  on('btn-share', share); on('btn-practice', startPractice);
  on('btn-close-recap', () => $('modal-recap').close());
  $('modal-recap').addEventListener('close', () => { if (S.phase === 'recap') goHome(); });
  on('btn-help', () => $('modal-help').showModal());
  on('btn-mute', () => { A?.unlock(); A?.setMuted(!A?.isMuted()); muteLabel(); });
  $('answer-form').addEventListener('submit', e => { e.preventDefault(); submit($('answer-input').value); });
  $('answer-input').addEventListener('keydown', e => { if (e.key.length === 1 || e.key === 'Backspace') A?.click(); });
  if (A) addEventListener('pointerdown', A?.unlock, { once: true });
}
// Reuse the actual scoring matcher in the opt-in question checker.
const toolsPanel=document.getElementById('uw-question-tools');
if(typeof location!=='undefined' && new URLSearchParams(location.search).get('checkQuestions')==='1' && toolsPanel){
  const select=el('select',''),input=el('input',''),status=el('div',''),results=el('div','');
  for(const q of Q.BANK){const opt=el('option',q.prompt);opt.value=q.id;select.append(opt);}
  select.setAttribute('aria-label','Select prompt');
  input.type='search';input.placeholder='Test a guess or search the list';input.setAttribute('aria-label',input.placeholder);
  for(const c of [input,select])c.style.cssText='display:block;width:100%;padding:10px;margin:8px 0;border:1px solid #a59bb8;border-radius:6px;color:#241342;background:white;font:16px system-ui';
  status.setAttribute('aria-live','polite');status.style.cssText='font-weight:bold;white-space:normal';
  results.style.cssText='max-height:210px;overflow:auto;margin:8px 0 16px;font:15px/1.65 system-ui;white-space:normal';
  function test(){
    const q=Q.BANK.find(q=>q.id===select.value)||Q.BANK[0],s=input.value.trim(),hit=match(s,q);
    status.textContent=!s?q.answers.length+' answers · + '+q.id:hit?.ambiguous?'Ambiguous — enter more of the name':hit?.answer?
      (hit.confirm?'Needs confirmation':hit.typo?'Autocorrected':'Accepted')+' · '+hit.answer.name+' · '+hit.answer.points+' pts':'No accepted match';
    const found=new Set(lookup(q).keys.filter(k=>k.word.includes(compact(s))).map(k=>k.answer));
    if(hit?.answer)found.add(hit.answer);
    results.replaceChildren(...[...found].map(a=>el('div',a.name+' · '+a.points+(a.aliases.length?' · '+a.aliases.join(' / '):''))));
    results.scrollTop=0;
  }
  select.onchange=()=>{input.value='';test()};input.oninput=test;
  toolsPanel.append(el('strong','Answer tester'),select,input,status,results);test();
}

window.DawgGame = { init, start, submit, skip, next, startPractice };
init();
})();
