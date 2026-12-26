// All the pixel art, drawn in code.
const INK = '#1c2233';
export const LOOKS = {
  dadi: { skin: '#c98d5e', hair: '#e6e1e4', top: '#8a5ea8', bun: 1, glasses: 1, saree: '#f0c04e' }, papa: { skin: '#a86f43', hair: '#3a2b2a', top: '#e8e2d2', stache: 1, glasses: 1, bald: 1 },
  chachu: { skin: '#b97b4a', hair: '#1d1a26', top: '#d9573f', stache: 2 }, didi: { skin: '#c08552', hair: '#2a1a22', top: '#2f8fa3', long: 1, glasses: 1 }, bunty: { skin: '#c98d5e', hair: '#231c28', top: '#f0a13a', small: 1, tuft: 1 },
  boss: { skin: '#a86f43', hair: '#4b4550', top: '#37405e', tie: '#d9573f', bald: 1, stache: 1 }, aunty: { skin: '#b97b4a', hair: '#2a1a22', top: '#c23b6b', bun: 1, bindi: 1, saree: '#f0c04e', glasses: 1 },
  mummy: { skin: '#c08552', hair: '#1d1a26', top: '#3b9b6d', long: 1, bindi: 1 }, cousin: { skin: '#a86f43', hair: '#1d1a26', top: '#7a5fd0', tuft: 1, shades: 1 }, landlord: { skin: '#b97b4a', hair: '#7b7480', top: '#e8e2d2', stache: 2, bald: 1 },
  warden: { skin: '#a86f43', hair: '#6b6470', top: '#8a7a4a', stache: 2, cap: '#5e5230' },
};
export const pen = (g) => (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
// A bust, 32 wide by 36 tall. mood: calm, talk, shock, happy, angry, sleep
export function bust(g, x, y, id, mood = 'calm', t = 0) {
  const L = LOOKS[id], P = pen(g), R = (a, b, w, h, c) => P(x + a, y + b, w, h, c), k = L.small ? 3 : 0;
  R(3, 27 + k, 26, 9 - k, INK); R(4, 28 + k, 24, 8 - k, L.top); if (L.saree) for (let i = 0; i < 5; i++) R(6 + i * 4, 28 + i * 2, 6, 2, L.saree); if (L.tie) { R(13, 27, 6, 3, '#fff'); R(15, 28, 2, 8, L.tie); }
  if (L.long) R(4, 9 + k, 24, 21, L.hair); if (L.bun) { R(11, 0, 10, 6, INK); R(12, 1, 8, 5, L.hair); }
  R(12, 24 + k, 8, 5, L.skin); R(6, 6 + k, 20, 20, INK); R(7, 7 + k, 18, 18, mood === 'angry' ? '#cf6a4c' : L.skin); R(4, 14 + k, 3, 5, L.skin); R(25, 14 + k, 3, 5, L.skin);
  R(6, 5 + k, 20, L.bald ? 3 : 5, L.hair); R(6, 8 + k, 2, 6, L.hair); R(24, 8 + k, 2, 6, L.hair); if (L.tuft) { R(13, 2 + k, 3, 4, L.hair); R(17, 1 + k, 3, 5, L.hair); } if (L.cap) { R(4, 2, 24, 6, INK); R(5, 3, 22, 4, L.cap); R(4, 7, 24, 2, INK); R(14, 3, 4, 3, '#ffd166'); }
  if (L.bindi) R(15, 11 + k, 2, 2, '#d9303f');
  for (const e of [10, 18]) {
    if (mood === 'sleep' || mood === 'happy') { R(e, 16 + k, 5, 1, INK); if (mood === 'happy') { R(e, 17 + k, 1, 1, INK); R(e + 4, 17 + k, 1, 1, INK); } }
    else { const big = mood === 'shock' ? 1 : 0; R(e, 14 + k - big, 5, 4 + big * 2, '#fff'); R(e + 2, 15 + k, 2, 2, INK); if (mood === 'angry') { R(e === 10 ? 9 : 20, 11 + k, 4, 2, L.hair); R(e === 10 ? 12 : 17, 12 + k, 3, 2, L.hair); } else R(e, 11 + k - big * 2, 5, 1, L.hair); }
    if (L.shades) R(e - 1, 13 + k, 7, 5, INK); if (L.glasses && mood !== 'shock') { R(e - 1, 12 + k, 7, 1, INK); R(e - 1, 18 + k, 7, 1, INK); R(e - 1, 12 + k, 1, 7, INK); R(e + 5, 12 + k, 1, 7, INK); }
  }
  R(15, 17 + k, 2, 3, '#0003');
  const open = mood === 'shock' || (mood === 'talk' && Math.floor(t / 110) % 2); R(12, 22 + k, 8, open ? 3 : 1, '#5b1f28'); if (L.stache) R(L.stache > 1 ? 9 : 11, 20 + k, L.stache > 1 ? 14 : 10, 2, L.hair);
}
export function portrait(id, mood) { const c = document.createElement('canvas'); c.width = 34; c.height = 38; const g = c.getContext('2d'); pen(g)(0, 0, 34, 38, '#7fb5a2'); bust(g, 1, 2, id, mood); return c; }

const tile = (P, w, h, a, b, s) => { for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) P(x, y, s, s, (x + y) / s % 2 ? a : b); };
export const SCENES = {
  khaya(g, w, h, t, o = {}) {
    const P = pen(g); P(0, 0, w, h, '#e3c69a'); for (let x = 0; x < w; x += 12) P(x, 0, 1, h, '#d3b283'); P(0, h - 22, w, 22, '#8a5a3c'); P(0, h - 22, w, 3, '#a9744e');
    const n = Math.round(w / 2); P(n - 26, 12, 52, 34, INK); P(n - 24, 14, 48, 30, '#16243d'); P(n + 8, 18, 8, 8, '#ffe9a8'); P(n - 1, 14, 2, 30, INK);
    P(n - 30, h - 34, 60, 5, '#c98a55'); P(n - 26, h - 29, 4, 16, '#8a5a3c'); P(n + 22, h - 29, 4, 16, '#8a5a3c'); P(n - 14, h - 38, 28, 4, '#fff'); P(n - 10, h - 40, 20, 2, '#d9e6ec'); P(n - 3, h - 39, 6, 1, '#b5691f');
    if (Math.floor(t / 500) % 2) { P(n - 6, h - 46, 3, 3, '#d9573f'); P(n - 5, h - 50, 5, 2, '#d9573f'); }
    if (o.who) bust(g, 14, h - 48, o.who, o.mood, t); else { bust(g, 12, h - 48, 'chachu', 'calm', t); bust(g, w - 46, h - 48, 'dadi', Math.floor(t / 900) % 2 ? 'shock' : 'angry', t); }
  },
  late(g, w, h, t, o = {}) {
    const P = pen(g); P(0, 0, w, h, '#b9c6c9'); for (let x = 6; x < w; x += 26) { P(x, 8, 20, 26, '#8fb6d0'); P(x + 9, 8, 1, 26, '#fff'); } P(0, h - 16, w, 16, '#6d5a52'); const n = Math.round(w / 2);
    P(w - 34, 10, 22, 22, INK); P(w - 32, 12, 18, 18, '#fff'); const a = t / 1500; for (let i = 0; i < 7; i++) P(w - 23 + Math.sin(a) * i, 21 - Math.cos(a) * i, 1, 1, '#d9303f'); P(w - 24, 15, 2, 6, INK);
    bust(g, n - 16, h - 50 + 4, 'boss', o.mood ?? 'angry', t); P(n - 44, h - 14, 88, 14, '#8a4f33'); P(n - 44, h - 14, 88, 3, '#b06c48'); P(n + 20, h - 22, 14, 8, '#fff'); for (let i = 0; i < 3; i++) P(n - 38, h - 17 - i * 3, 18, 2, i % 2 ? '#e8e2d2' : '#f0c04e');
  },
  rishta(g, w, h, t, o = {}) {
    const P = pen(g); P(0, 0, w, h, '#d98f7a'); for (let y = 0; y < h; y += 14) for (let x = (y / 14 % 2) * 8; x < w; x += 16) P(x, y, 3, 3, '#e6a893'); for (let i = 0; i * 9 < w; i++) P(i * 9, 3 + (i % 2) * 2, 5, 5, i % 2 ? '#f0a13a' : '#ffd166');
    P(0, h - 12, w, 12, '#7a3e48'); const n = Math.round(w / 2); P(n - 36, h - 34, 72, 26, '#3f7f6c'); P(n - 40, h - 26, 10, 18, '#356b5b'); P(n + 30, h - 26, 10, 18, '#356b5b');
    bust(g, n - 16, h - 46, o.who ?? 'aunty', o.mood ?? (Math.floor(t / 1200) % 2 ? 'talk' : 'happy'), t); P(n + 26, h - 12, 26, 3, '#b06c48'); P(n + 34, h - 18, 8, 6, '#fff'); if (Math.floor(t / 300) % 2) P(n + 37, h - 23, 1, 3, '#fff9');
  },
  warden(g, w, h, t, o = {}) {
    const P = pen(g), x0 = o.x ?? 28 + Math.sin(t / 1500) * 8, m = o.mood ?? 'sleep', awake = m === 'awake';
    P(0, 0, w, h, '#1b2947'); P(0, h - 20, w, 20, '#3a4763'); tile((a, b, c, d, e) => b > h - 21 && P(a, b, c, d, e), w, h, '#3a4763', '#44527a', 10);
    for (let i = 0; i < 6; i++) { const dx = 24 + i * (w / 5.5); if (dx > w - 60) break; P(dx, h - 56, 20, 36, '#5b3a30'); P(dx + 2, h - 54, 16, 34, '#744a3a'); P(dx + 14, h - 38, 2, 2, '#ffd166'); P(dx + 5, h - 50, 10, 7, '#1b2947'); }
    P(w - 18, h - 60, 18, 40, '#2f7f5f'); P(w - 16, h - 58, 14, 38, '#3b9b6d'); P(w - 14, h - 40, 2, 3, '#ffd166');
    const wx = w - 62; if (awake) { g.fillStyle = '#ffe48a55'; g.beginPath(); g.moveTo(wx + 4, h - 34); g.lineTo(0, h - 52); g.lineTo(0, h); g.closePath(); g.fill(); }
    P(wx - 2, h - 16, 38, 4, '#6b4a34'); P(wx, h - 12, 3, 12, '#6b4a34'); P(wx + 31, h - 12, 3, 12, '#6b4a34'); bust(g, wx, h - 51, 'warden', awake ? 'angry' : m === 'stir' ? 'shock' : 'sleep', t); if (m === 'stir') { P(wx + 14, h - 68, 4, 9, '#ff7a5c'); P(wx + 14, h - 57, 4, 3, '#ff7a5c'); }
    if (m === 'stir') bust(g, wx, h - 51, 'warden', 'sleep', t);
    if (m === 'sleep') for (let i = 0; i < 3; i++) { const p = (t / 40 + i * 14) % 42; P(wx + 26 + p / 4, h - 48 - p / 2, 5, 1, '#d8e4ff'); P(wx + 28 + p / 4, h - 47 - p / 2, 2, 1, '#d8e4ff'); P(wx + 26 + p / 4, h - 46 - p / 2, 5, 1, '#d8e4ff'); }
    // the student, shoes in hand
    const b = o.moving ?? true ? Math.floor(t / 130) % 2 : 0, y = h - 36 - b; P(x0, y, 10, 10, INK); P(x0 + 1, y + 1, 8, 8, '#c08552'); P(x0, y - 1, 10, 4, '#1d1a26'); P(x0 + 7, y + 4, 1, 2, INK); P(x0 - 1, y + 10, 12, 12, INK); P(x0, y + 11, 10, 10, '#e8743b'); P(x0 + 1 + b * 2, y + 22, 3, 7 + b, '#33476e'); P(x0 + 6 - b * 2, y + 22, 3, 7 + b, '#33476e'); P(x0 + 10, y + 14, 5, 3, '#fff'); P(x0 - 6, y + 9, 5, 9, '#7a5fd0');
  },
};
// Draw a scene again and again while it is on the page.
export function animate(canvas, id, w, h, get = () => ({})) {
  canvas.width = w; canvas.height = h; const g = canvas.getContext('2d'); let last = 0;
  const loop = (t) => { if (!canvas.isConnected) return; if (t - last > 60) { last = t; SCENES[id](g, w, h, t, get()); } requestAnimationFrame(loop); };
  SCENES[id](g, w, h, 0, get()); requestAnimationFrame(loop);
}
