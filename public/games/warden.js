// Hostel Warden: hold to tiptoe, freeze before he opens his eyes.
import { rng } from './rng.js';
export const LENGTH = 100, LIVES = 3;
export const night = (n, seed = Math.floor(Math.random() * 1e9)) => ({
  n, r: rng(seed + n), x: 0, lives: LIVES, noise: 0, mood: 'sleep', left: 2.4, slack: 0, time: 0, end: null, caught: 0,
  speed: 11.5, sleep: [Math.max(0.9, 2.6 - n * 0.22), Math.max(1.8, 4.6 - n * 0.32)], warn: Math.max(0.42, 0.85 - n * 0.06), look: [0.9, 1.5 + n * 0.1], fake: Math.min(0.28, 0.06 * n),
});
// mood: sleep -> stir -> awake (or back to sleep, if it was only a dream)
export function step(s, dt, moving) {
  if (s.end) return s;
  const between = ([a, b]) => a + s.r.next() * (b - a);
  s.time += dt; s.left -= dt; s.event = null;
  if (moving) { s.x += s.speed * dt; s.noise = Math.min(1, s.noise + dt * 0.34); } else s.noise = Math.max(0, s.noise - dt * 0.8);
  // Loud feet wake him sooner.
  if (s.mood === 'sleep') { s.left -= dt * s.noise * 1.3; if (s.left <= 0) { s.mood = 'stir'; s.left = s.warn; s.event = 'stir'; } }
  else if (s.mood === 'stir') { if (s.left <= 0) { if (s.r.next() < s.fake) { s.mood = 'sleep'; s.left = between(s.sleep); s.event = 'dream'; } else { s.mood = 'awake'; s.left = between(s.look); s.slack = 0.16; s.event = 'awake'; } } }
  else {
    s.slack -= dt;
    if (moving && s.slack <= 0) { s.lives--; s.caught++; s.event = 'caught'; s.mood = 'sleep'; s.left = between(s.sleep) + 1; s.noise = 0; s.x = Math.max(0, s.x - 34); if (!s.lives) s.end = 'lost'; }
    else if (s.left <= 0) { s.mood = 'sleep'; s.left = between(s.sleep); s.event = 'sleep'; }
  }
  if (!s.end && s.x >= LENGTH) { s.x = LENGTH; s.end = 'home'; }
  return s;
}
export const EXCUSES = ['Sir, I was sleepwalking to the library.', 'Sir, my watch is on hostel time in London.', 'Sir, I am not me. I am my roommate.', 'Sir, I was guarding the gate from outside.', 'Sir, the auto took the scenic route. Through Agra.', 'Sir, I went out to buy you a gift. It is a surprise.', 'Sir, technically it is early morning.', 'Sir, this is a dream. Please go back to sleep.'];
