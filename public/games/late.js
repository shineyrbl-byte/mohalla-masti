// Late Again: every excuse becomes a fact, and the boss remembers all week.
import { rng } from './rng.js';
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
// ask: when you invent it. check: when the boss asks again. {x} is an earlier answer.
export const TOPICS = [
  { id: 'why', day: 0, ask: 'You are late. What happened?', check: 'Remind me, what made you late on Monday?', options: ['A cow sat on the road', 'A wedding blocked the lane', 'My auto became emotional', 'A monkey took my keys', 'The lift wanted a break'] },
  { id: 'colour', day: 0, ask: 'What colour was it?', check: 'On Monday, what colour did you say it was?', options: ['Brown', 'Pink', 'Mostly orange', 'Invisible', 'Office grey'] },
  { id: 'witness', day: 0, ask: 'Did anyone see this?', check: 'Who was your witness on Monday?', options: ['A coconut seller', 'My dentist', 'Two school buses', 'A man called Guddu', 'The cow herself'] },
  { id: 'phone', day: 1, ask: 'Why did you not call me yesterday?', check: 'What happened to your phone?', options: ['It fell in the sambar', 'My nephew ate the charger', 'It was on aeroplane mode, without a plane', 'A pigeon has it now', 'It only works in Goa'] },
  { id: 'today', day: 1, ask: 'And why are you late today?', check: 'What was Tuesday\'s excuse?', options: ['I was saving a kitten', 'My alarm joined a strike', 'I got into the wrong office', 'The metro forgot me', 'My shoes were fighting'] },
  { id: 'kitten', day: 1, ask: 'How long did that take?', check: 'On Tuesday, how long did it take?', options: ['Eleven minutes', 'Two hours', 'One full film', 'As long as a chai', 'I lost count'] },
  { id: 'doctor', day: 2, ask: 'You look fine. What did the doctor say?', check: 'What was your illness on Wednesday?', options: ['Monday fever, in the wrong week', 'Allergy to meetings', 'A sprained eyebrow', 'Too much paneer', 'Chair pain'] },
  { id: 'medicine', day: 2, ask: 'What medicine did you get?', check: 'What medicine did the doctor give you?', options: ['Two samosas a day', 'A long weekend', 'Blue tablets', 'Hot water and gossip', 'Cricket highlights'] },
  { id: 'drname', day: 2, ask: 'Which doctor was this?', check: 'What was the doctor\'s name?', options: ['Dr. Popat', 'Dr. Lassi', 'Dr. Gupta, no, the other one', 'Dr. Tring Tring', 'My uncle, basically'] },
  { id: 'relative', day: 3, ask: 'Whose wedding was it this time?', check: 'Whose wedding was on Thursday?', options: ['My cousin\'s', 'My cousin\'s, again', 'My landlord\'s', 'My old gym trainer\'s', 'Honestly, I did not ask'] },
  { id: 'food', day: 3, ask: 'And what did they serve?', check: 'What did you eat at that wedding?', options: ['Only ice cream', 'Eleven types of paneer', 'Disappointment', 'Chowmein with ghee', 'I was in the queue till morning'] },
  { id: 'gift', day: 3, ask: 'What gift did you take?', check: 'What gift did you give?', options: ['A wall clock', 'The same wall clock they gave me', 'An empty envelope', 'A pressure cooker', 'My blessings'] },
  { id: 'friday', day: 4, ask: 'Last day of the week. Why are you late?', check: 'And today\'s reason was?', options: ['I came early, but to the wrong day', 'I was practising being on time', 'Traffic, but spiritual', 'My watch is on London time', 'I was waiting for you outside'] },
];
export const SECONDS = (day) => 11 - day * 1.2;

// One week: each day invents new facts, then the boss checks old ones.
export function week(seed) {
  const r = rng(seed * 104729 + 7), steps = [];
  for (let day = 0; day < 5; day++) {
    const fresh = TOPICS.filter((t) => t.day === day), old = TOPICS.filter((t) => t.day < day);
    fresh.forEach((t) => steps.push({ kind: 'invent', day, id: t.id, text: t.ask, options: r.shuffle(t.options).slice(0, 3) }));
    const asks = r.shuffle([...r.shuffle(old).slice(0, 1 + day), ...r.shuffle(fresh).slice(0, day ? 1 : 2)]);
    asks.forEach((t) => steps.push(r.next() < 0.3 ? { kind: 'trap', day, id: t.id, roll: r.next() } : { kind: 'check', day, id: t.id, text: t.check, order: r.shuffle(t.options) }));
  }
  return steps;
}
// Turn a step into something to show, using what you said before.
export function present(step, facts) {
  if (step.kind === 'invent') return { text: step.text, options: step.options, right: null };
  const t = TOPICS.find((x) => x.id === step.id), mine = facts[step.id];
  if (step.kind === 'trap') {
    const wrong = t.options.filter((o) => o !== mine), lie = step.roll < 0.6, shown = lie ? wrong[Math.floor((step.roll / 0.6) * wrong.length)] : mine;
    return { text: `${t.check} "${shown}", correct?`, options: ['Yes, exactly', 'No, I never said that'], right: lie ? 1 : 0, mine };
  }
  const options = [mine, ...step.order.filter((o) => o !== mine).slice(0, 2)].sort((a, b) => step.order.indexOf(a) - step.order.indexOf(b));
  return { text: step.text, options, right: options.indexOf(mine), mine };
}
export const newWeek = () => ({ facts: {}, doubt: 10, right: 0, asked: 0 });
export function answer(state, step, view, choice) {
  const s = { ...state, facts: { ...state.facts } };
  if (step.kind === 'invent') { s.facts[step.id] = view.options[choice ?? 0]; if (choice == null) s.doubt += 12; return { state: s, ok: choice != null }; }
  s.asked++;
  const ok = choice === view.right;
  if (ok) { s.right++; s.doubt = Math.max(0, s.doubt - 4); } else s.doubt += choice == null ? 22 : 30;
  return { state: s, ok };
}
