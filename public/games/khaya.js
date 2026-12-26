// Kaun Khaya? One person ate the last gulab jamun. The thief lies every time, everyone else tells the truth.
import { rng } from './rng.js';
export const PEOPLE = {
  dadi: { name: 'Dadi', glasses: true, chappal: true }, papa: { name: 'Papa', glasses: true, chappal: false }, chachu: { name: 'Chachu', glasses: false, chappal: true },
  didi: { name: 'Didi', glasses: true, chappal: false }, bunty: { name: 'Bunty', glasses: false, chappal: true },
};
export const IDS = Object.keys(PEOPLE);
export const ROOMS = { terrace: 'on the terrace', tv: 'in the TV room', balcony: 'on the balcony', bedroom: 'in the bedroom' };
const RS = Object.keys(ROOMS);
export const ASKS = { where: 'Where were you?', who: 'Who was with you?', saw: 'What did you notice?' };
export const BUDGET = 7;

// Is this statement true in a world? world: { thief, at: { id: room } }. The thief was in the kitchen.
export function holds(s, w) {
  const at = (id) => (id === w.thief ? 'kitchen' : w.at[id]);
  if (s.kind === 'where') return at(s.by) === s.room;
  if (s.kind === 'who') return IDS.filter((x) => x !== s.by && at(x) === at(s.by)).sort().join() === [...s.with].sort().join();
  if (s.kind === 'seen') return at(s.who) === s.room;
  return PEOPLE[w.thief][s.trait] === s.has;
}
// Everyone who could be the thief, given what has been said.
export function suspects(statements) {
  return IDS.filter((thief) => {
    const rest = IDS.filter((x) => x !== thief);
    for (let n = 0; n < RS.length ** rest.length; n++) {
      const at = {}; let k = n; for (const id of rest) { at[id] = RS[k % RS.length]; k = Math.floor(k / RS.length); }
      if (statements.every((s) => holds(s, { thief, at }) === (s.by !== thief))) return true;
    }
    return false;
  });
}
function tryCase(r) {
  const thief = r.pick(IDS), at = {};
  for (const id of IDS) if (id !== thief) at[id] = r.pick(RS);
  const w = { thief, at }, say = [];
  const truth = (s) => holds(s, w);
  for (const by of IDS) {
    const lie = by === thief, make = (list) => r.shuffle(list).find((s) => truth(s) !== lie);
    const others = IDS.filter((x) => x !== by);
    say.push(make(RS.map((room) => ({ by, kind: 'where', room }))));
    say.push(lie ? { by, kind: 'who', with: [r.pick(others)] } : { by, kind: 'who', with: others.filter((x) => x !== thief && at[x] === at[by]) });
    say.push(make([...others.flatMap((who) => RS.map((room) => ({ by, kind: 'seen', who, room }))), ...['glasses', 'chappal'].flatMap((trait) => Array(6).fill(0).flatMap(() => [true, false].map((has) => ({ by, kind: 'trait', trait, has }))))]));
  }
  return { thief, at, say };
}
// Fewest questions a very good detective could need (greedy, so a fair upper bound).
export function quickest(c) {
  let got = [], left = [...c.say];
  while (suspects(got).length > 1) {
    let best = null, n = 9;
    for (const s of left) { const k = suspects([...got, s]).length; if (k < n) { n = k; best = s; } }
    got.push(best); left = left.filter((s) => s !== best);
    if (!left.length) break;
  }
  return got.length;
}
export function newCase(seed) {
  const r = rng(seed * 7919 + 13);
  for (;;) { const c = tryCase(r); if (c.say.every(Boolean) && suspects(c.say).length === 1) { const q = quickest(c); if (q >= 3 && q <= 5) return { ...c, quickest: q }; } }
}
export const slot = (c, by, ask) => c.say[IDS.indexOf(by) * 3 + ['where', 'who', 'saw'].indexOf(ask)];
const list = (a) => (a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));
export function words(s) {
  const n = (id) => PEOPLE[id].name;
  if (s.kind === 'where') return { dadi: `I was ${ROOMS[s.room]}, doing my prayers.`, papa: `I was ${ROOMS[s.room]}, reading the newspaper.`, chachu: `I was ${ROOMS[s.room]}, on a very important call.`, didi: `I was ${ROOMS[s.room]}, studying. Obviously.`, bunty: `I was ${ROOMS[s.room]}! Ask anybody!` }[s.by];
  if (s.kind === 'who') return s.with.length ? `${list(s.with.map(n))} ${s.with.length > 1 ? 'were' : 'was'} with me. Nobody else.` : 'Nobody. I was all alone.';
  if (s.kind === 'seen') return `I noticed ${n(s.who)} ${ROOMS[s.room]}.`;
  return s.trait === 'glasses' ? (s.has ? 'Whoever ate it was wearing glasses.' : 'Whoever ate it was not wearing glasses.') : s.has ? 'I heard chappals in the kitchen. Slap, slap, slap.' : 'The thief had no chappals on. Bare feet!';
}
