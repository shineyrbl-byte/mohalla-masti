import { rng, today } from './games/rng.js';
import { animate, portrait } from './draw.js';
import * as K from './games/khaya.js';
import * as L from './games/late.js';
import * as R from './games/rishta.js';
import * as W from './games/warden.js';

const app = document.getElementById('app');
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); for (const [k, v] of Object.entries(props)) if (k.includes('-')) e.setAttribute(k, v); e.append(...kids.filter((x) => x != null)); return e; };
const seed = () => Math.floor(Math.random() * 1e9);
const best = { get: (k) => { try { return Number(localStorage.getItem('masti:' + k)) || 0; } catch { return 0; } }, set: (k, v) => { try { if (v > best.get(k)) localStorage.setItem('masti:' + k, v); } catch { /* private mode */ } } };

let ctx;
const beep = (f, len = 0.08, type = 'square', to = f, at = 0) => { try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len); } catch { /* no sound */ } };
const good = () => [523, 659, 784].forEach((f, i) => beep(f, 0.1, 'square', f, i * 0.07)), bad = () => beep(220, 0.3, 'sawtooth', 80), tap = () => beep(600, 0.04);

const GAMES = {
  khaya: { name: 'Kaun Khaya?', line: 'The last gulab jamun is gone. Find the thief.', play: khaya },
  late: { name: 'Late Again', line: 'Invent excuses. Your boss remembers them all.', play: late },
  rishta: { name: 'Rishta Aunty', line: 'Yes or no? Every answer costs you something.', play: rishta },
  warden: { name: 'Hostel Warden', line: 'Past curfew. Tiptoe, and freeze when he wakes.', play: warden },
};
let stop = () => {};
function screen(id, status) {
  const right = el('span', { className: 'px' }, status ?? ''), body = el('section', { className: 'game' }, el('div', { className: 'bar' }, el('button', { className: 'quiet', onclick: () => { location.hash = ''; } }, '← Building'), right));
  app.replaceChildren(body); scrollTo(0, 0); return { body, right };
}
const phone = () => innerWidth < 560;
function scene(id, get, w = phone() ? 160 : 240, h = 84) { const c = el('canvas', { className: 'scene', 'aria-hidden': 'true' }); requestAnimationFrame(() => animate(c, id, w, h, get)); return c; }
const speech = () => { const who = el('b'), text = el('span'), box = el('div', { className: 'say', role: 'status' }, who, text); return { box, say(n, t) { who.textContent = n; text.textContent = t; } }; };
async function share(btn, text) { try { await navigator.clipboard.writeText(`${text} ${location.href}`); btn.textContent = 'Copied!'; } catch { btn.textContent = 'Copy blocked'; } }
function ending(body, { title, lines, again, result }) {
  const s = el('button', { onclick: () => share(s, result) }, 'Copy result'), a = el('button', { className: 'go', onclick: again }, 'Play again');
  body.append(el('div', { className: 'end' }, el('h2', {}, title), ...lines.map((x) => el('p', {}, x)), el('div', { className: 'row' }, a, s))); a.focus({ preventScroll: true }); body.lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function home() {
  const wins = Object.entries(GAMES).map(([id, g]) => { const c = el('canvas'); requestAnimationFrame(() => animate(c, id, 144, 90)); const b = best.get(id); return el('button', { className: 'win', onclick: () => { tap(); location.hash = id; } }, c, el('span', {}, el('b', {}, g.name), el('i', {}, g.line), b ? el('i', {}, { khaya: `Best streak: ${b}`, late: `Best week: ${b}% truthful`, rishta: `Best: ${b} questions`, warden: `Best: night ${b}` }[id]) : null)); });
  app.replaceChildren(el('div', { id: 'home' }, el('header', {}, el('h1', {}, 'Mohalla Masti'), el('p', {}, 'Four tiny games from one very nosy building. Tap a window.')), el('div', { id: 'block' }, ...wins, el('div', { id: 'road' }))));
}

function khaya(daily = true, streak = 0) {
  const c = K.newCase(daily ? today() : seed()), heard = [], cleared = new Set(); let who = null, mood = 'calm', over = false;
  const { body, right } = screen('khaya'), sp = speech(), left = () => K.BUDGET - heard.length, asks = el('div', { className: 'opts' }), notes = el('div', { className: 'notes' });
  const faces = el('div', { className: 'people' }), accuse = el('button', { className: 'go', disabled: true }, 'Pick a person first');
  const show = () => { right.textContent = `${left()} question${left() === 1 ? '' : 's'} left`; };
  const btn = Object.fromEntries(K.IDS.map((id) => [id, el('button', { 'aria-pressed': 'false', onclick: () => { if (over) return; tap(); who = id; mood = 'calm'; draw(); } }, portrait(id), K.PEOPLE[id].name)]));
  faces.append(...Object.values(btn));
  function draw() {
    for (const id of K.IDS) btn[id].setAttribute('aria-pressed', id === who);
    accuse.disabled = !who; accuse.textContent = who ? `${K.PEOPLE[who].name} ate it!` : 'Pick a person first';
    asks.replaceChildren(...(who ? Object.entries(K.ASKS).map(([k, q]) => { const s = K.slot(c, who, k); return el('button', { disabled: heard.includes(s) || !left(), onclick: () => { tap(); heard.push(s); mood = 'talk'; setTimeout(() => { if (mood === 'talk') mood = 'calm'; }, 1500); sp.say(K.PEOPLE[who].name, K.words(s)); notes.append(el('p', {}, el('b', {}, K.PEOPLE[who].name + ': '), K.words(s))); show(); draw(); } }, q); }) : []));
  }
  accuse.onclick = () => {
    over = true; const ok = who === c.thief, n = ok ? streak + 1 : 0; ok ? good() : bad(); best.set('khaya', n); mood = ok ? 'shock' : 'angry'; asks.remove(); accuse.remove(); for (const b of Object.values(btn)) b.disabled = true;
    btn[c.thief].classList.add('wrong'); if (!ok) sp.say(K.PEOPLE[who].name, 'Me? I was telling you the truth the whole time!'); else sp.say(K.PEOPLE[c.thief].name, 'It was only one! Fine, it was the last one!');
    const lies = c.say.filter((s) => s.by === c.thief && s.kind === 'where')[0];
    ending(body, { title: ok ? 'Case closed!' : 'Wrong person!', lines: [`${K.PEOPLE[c.thief].name} ate the gulab jamun, then said “${K.words(lies)}”`, ok ? `You used ${heard.length} questions. A sharp detective needs about ${c.quickest}.` : 'Look for two people whose stories cannot both be true.'], again: () => khaya(false, n), result: ok ? `Kaun Khaya? I caught the gulab jamun thief in ${heard.length} questions.` : 'Kaun Khaya? The gulab jamun thief fooled me. Can you catch them?' });
  };
  sp.say(daily ? 'Today\'s case' : 'New case', 'Someone ate the last gulab jamun in the kitchen. The thief lies about everything. Everyone else tells the truth.');
  body.append(scene('khaya', () => ({ who, mood })), sp.box, faces, asks, accuse, notes); show(); draw();
}

function late() {
  const steps = L.week(seed()); let s = L.newWeek(), i = 0, mood = 'angry', timer, busy = false;
  const { body, right } = screen('late'), sp = speech(), opts = el('div', { className: 'opts' }), clock = el('i'), doubt = el('i');
  const dm = el('div', { className: 'meter hot' }, doubt); let gone = false; stop = () => { gone = true; clearInterval(timer); };
  body.append(scene('late', () => ({ mood })), sp.box, el('div', { className: 'meter', 'aria-hidden': 'true' }, clock), opts, el('div', {}, 'Your boss\'s doubt', dm));
  const next = () => {
    if (gone) return; busy = false;
    if (s.doubt >= 100 || i >= steps.length) return finish();
    const step = steps[i], v = L.present(step, s.facts), total = L.SECONDS(step.day) * 1000, t0 = performance.now(); mood = 'talk'; setTimeout(() => { if (!busy) mood = 'angry'; }, 1400);
    right.textContent = L.DAYS[step.day]; sp.say(step.kind === 'invent' ? 'Boss (make something up)' : 'Boss (what did you say?)', v.text); clock.style.width = '100%';
    const choose = (n) => {
      if (busy) return; busy = true; clearInterval(timer); const r = L.answer(s, step, v, n); s = r.state; i++; mood = r.ok ? 'calm' : 'shock'; r.ok ? (step.kind === 'invent' ? tap() : good()) : bad();
      [...opts.children].forEach((b, k) => { b.disabled = true; if (step.kind !== 'invent') { if (k === v.right) b.classList.add('right'); else if (k === n) b.classList.add('wrong'); } else if (k === n) b.classList.add('right'); });
      if (!r.ok && step.kind !== 'invent') sp.say('Boss', `You told me: “${v.mine}”.`); else if (n == null) sp.say('Boss', `Too slow. I will write “${v.options[0]}”.`);
      doubt.style.width = Math.min(100, s.doubt) + '%'; setTimeout(next, r.ok ? 650 : 1900);
    };
    opts.replaceChildren(...v.options.map((o, n) => el('button', { onclick: () => choose(n) }, o)));
    timer = setInterval(() => { const p = 1 - (performance.now() - t0) / total; clock.style.width = Math.max(0, p * 100) + '%'; if (p <= 0) choose(null); }, 100);
  };
  const finish = () => {
    const fired = s.doubt >= 100, pc = s.asked ? Math.round((s.right / s.asked) * 100) : 0, day = L.DAYS[steps[Math.min(i, steps.length - 1)].day]; if (!fired) best.set('late', pc); opts.remove(); mood = fired ? 'angry' : 'happy';
    sp.say('Boss', fired ? 'Clear your desk. And leave the stapler.' : 'What a terrible week you had. Take Monday off!');
    ending(body, { title: fired ? `Fired on ${day}` : 'You survived the week!', lines: [`You kept ${s.right} of ${s.asked} lies straight.`, fired ? 'Pick excuses you can picture. They are easier to remember.' : 'Somewhere, a cow is proud of you.'], again: late, result: fired ? `Late Again: my excuses fell apart on ${day}.` : `Late Again: I survived a week of lying to my boss (${pc}%).` });
  };
  doubt.style.width = s.doubt + '%';
  const start = el('button', { className: 'go', onclick: () => { tap(); next(); } }, 'Walk into the office'); sp.say('How to play', 'Every excuse you pick becomes a fact. Remember it! Your boss will ask again, all week.'); opts.append(start);
}

function rishta() {
  let s = R.newMatch(seed()), mood = 'talk', who = 'aunty', busy = false; const { body, right } = screen('rishta'), sp = speech(), opts = el('div', { className: 'opts two' });
  const NAMES = { aunty: 'Rishta Aunty', mummy: 'Mummy', papa: 'Papa', cousin: 'Cousin Monty', landlord: 'Landlord' }, bars = {}, four = el('div', { className: 'four' });
  for (const [k, n] of Object.entries(R.METERS)) { const i = el('i'), m = el('div', { className: 'meter' }, i); bars[k] = { i, m }; four.append(el('div', {}, n, m)); }
  const show = () => { for (const k in bars) { const v = s.meters[k]; bars[k].i.style.width = v + '%'; bars[k].m.classList.toggle('hot', v < 22 || v > 78); bars[k].m.setAttribute('aria-label', `${R.METERS[k]} ${v} of 100`); } };
  const hint = (e) => { for (const k in bars) bars[k].m.classList.toggle('hint', !!e && Math.abs(e[k]) >= 10); };
  const next = () => {
    busy = false; hint(null); if (s.end) return finish(); const [w, q, no, yes] = R.CARDS[s.deck[s.at]]; who = w; mood = 'talk'; right.textContent = `Question ${s.at + 1} of ${R.GOAL}`; sp.say(NAMES[w], q);
    opts.replaceChildren(...[[no, false], [yes, true]].map(([o, y]) => el('button', { onpointerenter: () => hint(o[1]), onpointerleave: () => !busy && hint(null), onfocus: () => hint(o[1]), onclick: () => { if (busy) return; busy = true; const r = R.choose(s, y); s = r.state; show(); hint(o[1]); s.end && !s.end.win ? bad() : tap(); mood = 'happy'; sp.say(NAMES[w], r.reply); opts.replaceChildren(el('button', { className: 'go', onclick: next }, s.end ? 'Oh no. Or oh yes?' : 'Next')); opts.firstChild.focus({ preventScroll: true }); } }, o[0])));
  };
  const finish = () => { const win = !!s.end.win, t = R.title(s.meters); best.set('rishta', s.at); who = 'aunty'; mood = win ? 'happy' : 'shock'; win && good(); opts.remove(); right.textContent = `${s.at} answered`; sp.say('Rishta Aunty', win ? 'I have found your match! They also said "I need to focus on my career".' : 'This never happened. I will tell everyone.');
    ending(body, { title: win ? 'Biodata approved!' : 'Rishta cancelled', lines: win ? [`Your type: ${t}.`] : [R.ENDINGS[s.end.meter][s.end.high ? 1 : 0], `${R.METERS[s.end.meter]} went too ${s.end.high ? 'high' : 'low'}. Too much of a good thing also counts.`], again: rishta, result: win ? `Rishta Aunty approved my biodata: ${t}.` : `Rishta Aunty cancelled me after ${s.at} questions.` }); };
  sp.say('How to play', `Survive ${R.GOAL} questions. If any meter is empty or completely full, it is over.`); opts.append(el('button', { className: 'go', onclick: () => { tap(); next(); } }, 'Aunty is at the door')); body.append(scene('rishta', () => ({ who, mood })), sp.box, four, opts); show();
}

function warden(n = 0) {
  const { body, right } = screen('warden'), sp = speech(), hold = el('button', { id: 'hold', className: 'go' }, 'Hold to tiptoe'), noise = el('i');
  let s = W.night(n), moving = false, last = 0, gone = false, foot = 0; const say = rng(seed()), W0 = phone() ? 200 : 300;
  const status = () => { right.textContent = `Night ${n + 1} · ${'♥'.repeat(s.lives)}${'♡'.repeat(W.LIVES - s.lives)}`; };
  const on = (e) => { e?.preventDefault?.(); if (e?.pointerId) hold.setPointerCapture?.(e.pointerId); moving = true; hold.classList.add('on'); }, off = () => { moving = false; hold.classList.remove('on'); };
  hold.onpointerdown = on; hold.onpointerup = hold.onpointercancel = off; hold.oncontextmenu = (e) => e.preventDefault();
  const kd = (e) => { if (e.code === 'Space' && !s.end) { e.preventDefault(); if (!e.repeat) on(); } }, ku = (e) => { if (e.code === 'Space') off(); }; addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', off);
  stop = () => { gone = true; removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', off); };
  body.append(scene('warden', () => ({ x: 8 + (s.x / W.LENGTH) * (W0 - 36), mood: s.mood, moving: moving && !s.end }), W0, 96), sp.box, el('div', {}, 'Your noise', el('div', { className: 'meter hot' }, noise)), hold); status();
  sp.say(`Night ${n + 1}`, n ? 'He sleeps lighter tonight. Loud feet wake him faster.' : 'Reach the green door. Freeze when you see the red “!”. Hold the button or the space bar to walk.');
  const loop = (t) => {
    if (gone) return; const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; W.step(s, dt, moving && !document.hidden); noise.style.width = s.noise * 100 + '%';
    if (moving && (foot += dt) > 0.26) { foot = 0; beep(110, 0.03, 'triangle', 80); }
    if (s.event === 'stir') beep(700, 0.12, 'square', 900); if (s.event === 'awake') { beep(300, 0.15); sp.say('Warden', 'Who is there?'); } if (s.event === 'sleep') sp.say('Warden', 'Must be a cat. Zzz.'); if (s.event === 'dream') sp.say('Warden', 'No, Mummy, five more minutes. Zzz.');
    if (s.event === 'caught') { off(); bad(); status(); sp.say('You', say.pick(W.EXCUSES)); }
    if (s.end) { off(); const win = s.end === 'home'; hold.remove(); if (win) { good(); best.set('warden', n + 1); } const why = () => { stop(); warden(win ? n + 1 : 0); };
      ending(body, { title: win ? 'Safe in bed!' : 'Parents called!', lines: [win ? `Night ${n + 1} done in ${Math.round(s.time)} seconds${s.caught ? '' : ', without being seen once'}.` : `He caught you three times on night ${n + 1}.`], again: why, result: win ? `Hostel Warden: I sneaked in on night ${n + 1}.` : `Hostel Warden: caught on night ${n + 1}. Can you sneak past him?` }); if (win) body.querySelector('.end .go').textContent = `Night ${n + 2}`; return; }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame((t) => { last = t; loop(t); });
}

function route() { stop(); stop = () => {}; const g = GAMES[location.hash.slice(1)]; document.title = g ? `${g.name} · Mohalla Masti` : 'Mohalla Masti'; g ? g.play() : home(); }
addEventListener('hashchange', route); route();
