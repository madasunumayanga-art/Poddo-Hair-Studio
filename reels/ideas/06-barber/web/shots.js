// ---------- "Why do barbers have a spinning striped pole?" ----------
const BLUE = { cols: PAL.blue, hat: 'none' }, RED = { cols: PAL.red, hat: 'none' }, YEL = { cols: PAL.yellow, hat: 'none' }, GRN = { cols: PAL.green, hat: 'none' }, PUR = { cols: PAL.purple, hat: 'none' };
const C = (base, extra) => Object.assign({}, base, extra);
function pole(ctx, x, y, w, h, t, spin = 1, blue = true) {
  ctx.save(); rrect(ctx, x - w / 2, y, w, h, w * .5); ctx.clip();
  ctx.fillStyle = '#fff'; ctx.fillRect(x - w, y, w * 2, h);
  const per = w * 1.6; ctx.lineWidth = w * .3;
  for (let k = -6; k < h / per + 6; k++) { const off = ((t * 80 * spin) % (per * (blue ? 3 : 2))) ; for (const [c, o] of blue ? [['#e0392f', 0], ['#2f63c9', per]] : [['#e0392f', 0]]) { ctx.beginPath(); const yy = y + k * per * (blue ? 3 : 2) * .5 + o * .5 + off * .5; ctx.moveTo(x - w, yy + w * .7); ctx.lineTo(x + w, yy - w * .7); ctx.lineWidth = w * .34; ctx.strokeStyle = c; ctx.stroke(); } }
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x - w * .35, y, w * .18, h); ctx.fillStyle = 'rgba(20,10,40,.18)'; ctx.fillRect(x + w * .15, y, w, h); ctx.restore();
  rrect(ctx, x - w / 2, y, w, h, w * .5); fillStroke(ctx, null, 7);
  rrect(ctx, x - w * .62, y - 36, w * 1.24, 54, 22); fillStroke(ctx, '#e8c04a', 7); rrect(ctx, x - w * .62, y + h - 18, w * 1.24, 54, 22); fillStroke(ctx, '#e8c04a', 7);
}
function shopBG(ctx, t, tint = 0) { ctx.fillStyle = mix('#e9d4b0', '#c9a97c', tint); ctx.fillRect(-700, -700, 2500, 1700); ctx.fillStyle = mix('#8a5a2c', '#6a4220', tint); ctx.fillRect(-700, 1000, 2500, 1300); ctx.fillStyle = INK; ctx.fillRect(-700, 998, 2500, 6); for (let i = 0; i < 12; i++) line(ctx, -700 + i * 220, 0, -700 + i * 220, 1000, 3, 'rgba(120,80,40,.25)'); }
function scissors(ctx, x, y, s, open) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const sd of [-1, 1]) { ctx.save(); ctx.rotate(sd * (.15 + open * .25)); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -.9); ctx.lineWidth = .1; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = .06; ctx.strokeStyle = '#cfd6df'; ctx.stroke(); circle(ctx, 0, .18, .16); ctx.lineWidth = .08; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); } ctx.restore(); }
function bowl(ctx, x, y, s, fillAmt = 0) { ctx.beginPath(); ctx.moveTo(x - s, y - s * .45); ctx.quadraticCurveTo(x, y + s * .9, x + s, y - s * .45); ctx.closePath(); fillStroke(ctx, '#cfd6df', s * .06); if (fillAmt > 0) { ctx.save(); ctx.clip(); ctx.fillStyle = '#c4302b'; ctx.fillRect(x - s, y - s * .45 + (1 - fillAmt) * s * .7, s * 2, s); ctx.restore(); } ellipse(ctx, x, y - s * .45, s, s * .16); fillStroke(ctx, fillAmt > 0 ? '#c4302b' : '#8a929c', s * .05); }
function bandage(ctx, x, y, w, h, stain = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rrect(ctx, -w / 2, -h / 2, w, h, h * .4); fillStroke(ctx, '#fff', 5); ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, h * .4); ctx.clip(); ctx.fillStyle = `rgba(196,48,43,${.85 * stain})`; ctx.fillRect(-w * .1, -h, w * .35, h * 2); ctx.restore(); ctx.restore(); }
function veins(ctx, x, y, len, a) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#3a6fd0'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x, y + i * 14 - 14); ctx.bezierCurveTo(x + len * .3, y + i * 14 - 34, x + len * .6, y + i * 14 + 6, x + len, y + i * 14 - 14); ctx.stroke(); } ctx.restore(); }
function pill(ctx, str, x, y, fill = '#ffe14d', size = 54, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width + 60; rrect(ctx, x - w / 2, y - size * .9, w, size * 1.8, size * .9); fillStroke(ctx, fill, 6); text(ctx, str, x, y + 2, size, INK, INK, 0); ctx.restore(); }
function streetBG(ctx, t, tint = 0) { skyFill(ctx, 0, '#7fc2ee', '#dff3fb'); [[100, 190, 600, '#c98a6a'], [330, 200, 480, '#8fb0d0'], [600, 220, 640, '#d7b46a'], [880, 230, 520, '#a07ab8']].forEach(([x, w, h, c], i) => building(ctx, x, 1060, w, h, c, .3, i + 4)); ctx.fillStyle = '#a9aab4'; ctx.fillRect(-700, 1060, 2500, 1200); ctx.fillStyle = INK; ctx.fillRect(-700, 1058, 2500, 6); }

const SHOTS = [];
SHOTS.push({ start: 0, end: 2.4, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1.05, z1: 1.14, d: 2.4, cy: 900 }); streetBG(ctx, t);
  pole(ctx, 540, 300, 150, 780, t); for (let i = 0; i < 3; i++) { const a = t * 1.8 + i * TAU / 3; text(ctx, '?', 540 + Math.cos(a) * 300, 660 + Math.sin(a) * 120, 110, '#ffe14d', INK, 14); }
  drawStick(ctx, C(BLUE, { x: 220, y: 1235, s: 330, face: { eyes: 'normal', mouth: 'o', look: [.9, -.3], browUp: 1 }, arms: { L: [.3, -.15], R: [2.0, .3] } }));
} });
SHOTS.push({ start: 2.4, end: 6.1, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 3.7, cy: 1000 }); shopBG(ctx, t); rrect(ctx, 130, 1020, 280, 70, 14); fillStroke(ctx, '#7a4a22', 7);
  // customer in chair, barber cutting
  rrect(ctx, 600, 1010, 260, 30, 10); fillStroke(ctx, '#c4302b', 7); line(ctx, 640, 1040, 640, 1235, 12); line(ctx, 820, 1040, 820, 1235, 12); rrect(ctx, 600, 810, 40, 220, 10); fillStroke(ctx, '#c4302b', 7);
  drawStick(ctx, C(YEL, { x: 740, y: 1010, s: 300, legs: { L: [1.3, -1.4], R: [1.3, -1.4] }, arms: { L: [.3, -.2], R: [.3, -.2] }, face: { eyes: 'happy', mouth: 'smile' } }));
  const op = Math.abs(Math.sin(t * 9)); drawStick(ctx, C(RED, { x: 400, y: 1235, s: 400, arms: { L: [.3, -.15], R: { ik: [.13, -.9 + op * .05], bend: -1 } }, prop: (c, k, h) => { if (k === 'R') scissors(c, h[0] + .02, h[1] - .05, .16, op); }, face: { eyes: 'normal', mouth: 'smile', look: [1, 0] } }));
  for (let i = 0; i < 3; i++) { const k = ((t * 1.3 + i / 3) % 1); ctx.save(); ctx.globalAlpha = 1 - k; ellipse(ctx, 640 + i * 20, 760 + k * 220, 14, 6, k * 3); ctx.fillStyle = '#6a3a1a'; ctx.fill(); ctx.restore(); }
} });
SHOTS.push({ start: 6.1, end: 8.8, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 2.7, cy: 1000 }); shopBG(ctx, t, .3);
  bowl(ctx, 700, 1130, 90, .7); rrect(ctx, 560, 1140, 300, 40, 8); fillStroke(ctx, '#7a4a22', 6);
  drawStick(ctx, C(YEL, { x: 840, y: 1235, s: 380, flip: -1, arms: { L: [1.5, -.2], R: [.3, -.1] }, face: { eyes: 'squint', mouth: 'o' } }));
  bandage(ctx, 760, 1010, 140, 50, 0, -.2);
  drawStick(ctx, C(RED, { x: 340, y: 1235, s: 400, arms: { L: [.3, -.15], R: [1.5, -.3] }, face: { eyes: 'normal', mouth: 'flat', look: [1, .3] } }));
  const k = ease(clamp(lt / .5)); ctx.save(); ctx.translate(540, 520); ctx.scale(k, k); circle(ctx, 0, 0, 110); fillStroke(ctx, '#fff', 10); rrect(ctx, -22, -70, 44, 140, 6); ctx.fillStyle = '#e0392f'; ctx.fill(); rrect(ctx, -70, -22, 140, 44, 6); ctx.fill(); ctx.restore();
} });
SHOTS.push({ start: 8.8, end: 13.1, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 4.3, cy: 1000 }); shopBG(ctx, t, .3);
  line(ctx, 700, 540, 700, 1235, 26, INK); line(ctx, 700, 540, 700, 1235, 14, '#c9a06a');
  const sq = ease(inv(1.6, 2.6, lt));
  drawStick(ctx, C(YEL, { x: 560, y: 1235, s: 400, arms: { L: [.3, -.15], R: { ik: [.28 - sq * .0, -.5 + .0] , bend: 1 } }, face: { eyes: sq > .3 ? 'squint' : 'normal', mouth: sq > .3 ? 'flat' : 'smile', look: [1, 0] } }));
  veins(ctx, 600, 870, 90, sq);
  bowl(ctx, 400, 1190, 70, 0); drawStick(ctx, C(RED, { x: 300, y: 1235, s: 380, arms: { L: [.3, -.15], R: [1.2, -.4] }, face: { eyes: 'normal', mouth: 'smile', look: [1, .3] } }));
  if (sq > .6) { sparkle(ctx, 700, 500, 40, 1); }
} });
SHOTS.push({ start: 13.1, end: 18.3, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 5.2, cy: 1000 }); skyFill(ctx, 0, '#7fc2ee', '#dff3fb'); ctx.fillStyle = '#b98a5a'; ctx.fillRect(-700, 700, 2500, 1500); ctx.fillStyle = INK; ctx.fillRect(-700, 698, 2500, 6);
  rrect(ctx, 150, 220, 300, 460, 14); fillStroke(ctx, '#a9d4ee', 8); line(ctx, 300, 220, 300, 680, 6);
  // pole on wall; bandages spiral up with the wind
  line(ctx, 330, 960, 700, 960, 20, INK); rrect(ctx, 650, 730, 54, 520, 20); fillStroke(ctx, '#b0b6c0', 7);
  const wrap = ease(inv(2.0, 4.6, lt));
  ctx.save(); rrect(ctx, 650, 730, 54, 520, 20); ctx.clip(); for (let i = 0; i < 9; i++) { const f = i / 9; if (f > wrap) continue; line(ctx, 640, 780 + i * 56 + 40, 714, 780 + i * 56, 24, '#fff'); line(ctx, 640, 780 + i * 56 + 40, 714, 780 + i * 56, 24 * .01, INK); if (i % 2 === 0) line(ctx, 655, 800 + i * 56, 700, 782 + i * 56, 12, '#c4302b'); } ctx.restore();
  rrect(ctx, 650, 730, 54, 520, 20); fillStroke(ctx, null, 7);
  // hanging bandages blowing in the wind
  for (let i = 0; i < 4; i++) { const x = 300 + i * 90, a = Math.sin(t * 3 + i) * .25 + .3; ctx.save(); ctx.translate(x, 940); ctx.rotate(a); bandage(ctx, 0, 70, 54, 160, 1, 0); ctx.restore(); }
  for (let i = 0; i < 6; i++) { const k = ((t * .6 + i / 6) % 1); ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI) * .8; line(ctx, 960 - k * 800, 560 + i * 60, 1010 - k * 800, 560 + i * 60 - 6, 7, '#fff'); ctx.restore(); }
} });
SHOTS.push({ start: 18.3, end: 20.6, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 2.3, cy: 900 }); ctx.fillStyle = '#f4efe3'; ctx.fillRect(-700, -700, 2500, 3300);
  const a = backOut(clamp(lt / .35)), b = backOut(clamp((lt - 1.1) / .35));
  ctx.save(); ctx.translate(300, 700); ctx.scale(a, a); dropShape2(ctx, 0, 0, 120, '#c4302b'); ctx.restore();
  ctx.save(); ctx.translate(780, 700); ctx.scale(b, b); ctx.rotate(-.2); bandage(ctx, 0, 0, 280, 110, 0, 0); ctx.restore();
  pole(ctx, 540, 1000, 110, 450, t);
} });
function dropShape2(ctx, x, y, s, fill) { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x + s * .9, y + s * .1, x, y + s * .85); ctx.quadraticCurveTo(x - s * .9, y + s * .1, x, y - s); fillStroke(ctx, fill, s * .08); circle(ctx, x - s * .28, y + s * .2, s * .14); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill(); }
SHOTS.push({ start: 20.6, end: 25.2, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.06, d: 4.6, cy: 1000 }); skyFill(ctx, 0, '#7fc2ee', '#dff3fb'); ctx.fillStyle = '#9b9ba6'; ctx.fillRect(-700, 1040, 2500, 1200); ctx.fillStyle = INK; ctx.fillRect(-700, 1038, 2500, 6);
  const sp = ease(inv(.8, 2.6, lt));
  // barber shop (left) and hospital (right) drift apart
  ctx.save(); ctx.translate(-sp * 80, 0); building(ctx, 250, 1040, 380, 480, '#d9a46a', .2, 2); rrect(ctx, 140, 700, 220, 60, 10); fillStroke(ctx, '#fff', 6); pole(ctx, 120, 760, 46, 230, t); ctx.restore();
  ctx.save(); ctx.translate(sp * 80, 0); building(ctx, 840, 1040, 380, 560, '#dfe8f3', .6, 5); rrect(ctx, 790, 560, 100, 100, 8); fillStroke(ctx, '#fff', 6); rrect(ctx, 830, 575, 20, 70, 4); ctx.fillStyle = '#e0392f'; ctx.fill(); rrect(ctx, 805, 600, 70, 20, 4); ctx.fill(); ctx.restore();
  const wk = Math.sin(t * 9);
  drawStick(ctx, C(RED, { x: 430 - sp * 140, y: 1235, s: 330, flip: -1, bob: Math.abs(wk) * .01, legs: sp < 1 ? { L: [wk * .5, -.2], R: [-wk * .5, -.2] } : { L: [.1, -.04], R: [.1, -.04] }, arms: { L: [.3, -.15], R: [.3, -.15] }, prop: (c, k, h) => { if (k === 'R') scissors(c, h[0], h[1] - .02, .13, .4); }, face: { eyes: 'normal', mouth: 'smile' } }));
  drawStick(ctx, C(BLUE, { x: 650 + sp * 140, y: 1235, s: 330, bob: Math.abs(wk) * .01, legs: sp < 1 ? { L: [wk * .5, -.2], R: [-wk * .5, -.2] } : { L: [.1, -.04], R: [.1, -.04] }, arms: { L: [.3, -.15], R: [.3, -.15] }, face: { eyes: 'normal', mouth: 'smile' } }));
} });
SHOTS.push({ start: 25.2, end: 28.0, tr: 'cut', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.09, d: 2.8, cy: 900 }); streetBG(ctx, t);
  pole(ctx, 540, 280, 180, 800, t);
  sparkle(ctx, 360, 420, 60 * (.5 + .5 * Math.sin(t * 5)), 1); sparkle(ctx, 740, 600, 44 * (.5 + .5 * Math.sin(t * 5 + 2)), 1);
  rrect(ctx, 170, 1130, 740, 110, 20); fillStroke(ctx, '#fff', 7); text(ctx, 'OPEN', 540, 1186, 70, '#c4302b', INK, 0);
  drawStick(ctx, C(YEL, { x: 130, y: 1235, s: 300, arms: { L: [.3, -.15], R: [2.5, .3] }, face: { eyes: 'happy', mouth: 'grin' } }));
} });
