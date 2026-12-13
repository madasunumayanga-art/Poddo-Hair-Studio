// ---------- "What if you stopped sleeping for a week?" ----------
const BLUE = { cols: PAL.blue, hat: 'none' }, RED = { cols: PAL.red, hat: 'none' }, YEL = { cols: PAL.yellow, hat: 'none' }, GRN = { cols: PAL.green, hat: 'none' };
const C = (base, extra) => Object.assign({}, base, extra);
function room(ctx, dark = 0, t = 0, win = true) {
  ctx.fillStyle = mix('#dbe3f2', '#2a3150', dark); ctx.fillRect(-700, -700, 2500, 1900);
  ctx.fillStyle = mix('#b9a98c', '#3a3a52', dark); ctx.fillRect(-700, 1000, 2500, 1300); ctx.fillStyle = INK; ctx.fillRect(-700, 998, 2500, 6);
  ctx.fillStyle = mix('#c4cfe6', '#232a47', dark); ctx.fillRect(-700, 940, 2500, 60);
  if (win) { rrect(ctx, 700, 260, 250, 360, 14); fillStroke(ctx, mix('#bfe6ff', '#0e1530', dark), 10); line(ctx, 825, 260, 825, 620, 8); line(ctx, 700, 440, 950, 440, 8); if (dark > .3) { circle(ctx, 880, 340, 36); ctx.fillStyle = '#f6f1d8'; ctx.fill(); } }
}
function bed(ctx, x, y, w = 420) {
  rrect(ctx, x, y - 120, w, 40, 10); fillStroke(ctx, '#8a5a2c', 7); rrect(ctx, x + 10, y - 190, w - 20, 100, 22); fillStroke(ctx, '#fff', 7);
  rrect(ctx, x + 20, y - 215, 110, 60, 28); fillStroke(ctx, '#f6f1e8', 6); rrect(ctx, x + 150, y - 190, w - 160, 105, 22); fillStroke(ctx, '#5b8dd9', 7);
  line(ctx, x + 14, y - 80, x + 14, y, 14); line(ctx, x + w - 14, y - 80, x + w - 14, y, 14);
}
function clockFace(ctx, x, y, r, hr, min) {
  circle(ctx, x, y, r); fillStroke(ctx, '#fff', r * .09); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(ctx, x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9, r * .05); }
  const ha = hr / 12 * TAU - Math.PI / 2, ma = min / 60 * TAU - Math.PI / 2; line(ctx, x, y, x + Math.cos(ha) * r * .5, y + Math.sin(ha) * r * .5, r * .09); line(ctx, x, y, x + Math.cos(ma) * r * .75, y + Math.sin(ma) * r * .75, r * .06);
}
function zzz(ctx, x, y, t, s = 50, n = 3) { for (let i = 0; i < n; i++) { const k = ((t * .5 + i / n) % 1); ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI); text(ctx, 'Z', x + k * 70 + i * 6, y - k * 160, s * (.6 + k * .6), '#fff', '#3a4a8a', s * .16); ctx.restore(); } }
function dayTag(ctx, label, x, y, a = 1) { ctx.save(); ctx.globalAlpha = a; rrect(ctx, x - 110, y - 40, 220, 80, 40); fillStroke(ctx, '#ffe14d', 6); text(ctx, label, x, y + 2, 44, INK, INK, 0); ctx.restore(); }
function fog(ctx, x, y, t, a) { for (let i = 0; i < 5; i++) puff(ctx, x + Math.sin(t * .8 + i * 2) * 110 + (i - 2) * 50, y + Math.cos(t * .6 + i) * 40 - i * 10, 90, t, '#e9edf5', i + 4, a * .75); }

const SHOTS = [];
SHOTS.push({ start: 0, end: 1.9, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 1.9, cy: 1000 });
  room(ctx, .45, t); bed(ctx, 100, 1130, 420);
  const x = 520 + 70, pop = backOut(clamp((lt - .2) / .3)); ctx.save(); ctx.translate(250, 880); ctx.scale(pop, pop); circle(ctx, 0, 0, 80); fillStroke(ctx, '#e0392f', 12); line(ctx, -56, -56, 56, 56, 18, '#e0392f'); text(ctx, 'Z', 0, 4, 80, '#fff', INK, 10); ctx.restore();
  drawStick(ctx, C(RED, { x: 700, y: 1235, s: 430, arms: { L: [.9, -2.2], R: [.9, -2.2] }, face: { eyes: 'wide', mouth: 'smirk', browAng: -.1 } }));
} });
SHOTS.push({ start: 1.9, end: 4.9, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 3, cy: 1000 });
  room(ctx, 0, t); clockFace(ctx, 220, 420, 110, 7, 0); dayTag(ctx, 'DAY 1', 220, 250);
  rrect(ctx, 640, 1100, 300, 40, 8); fillStroke(ctx, '#8a5a2c', 6); // table
  // ball flies in late; he reacts after it hits
  const bk = inv(2.0, 2.45, lt); const bx = lerp(1250, 540, easeIn(bk)), by = 800 + Math.sin(bk * Math.PI) * -90;
  const hit = lt > 2.45;
  if (bk < 1 || lt < 2.5) { circle(ctx, bx, by, 46); fillStroke(ctx, '#ff8f2a', 7); }
  const sway = Math.sin(t * 1.4) * .05;
  drawStick(ctx, C(BLUE, { x: 430, y: 1235, s: 430, headTilt: hit ? .3 : sway, arms: { L: [.3, -.15], R: [.3, -.15] }, face: { eyes: hit ? 'x' : 'half', mouth: hit ? 'o' : 'flat', look: [1, 0] } }));
  fog(ctx, 430, 800 - 50, t, ease(clamp(lt / 1.2)));
  if (hit && lt < 3.0) burst(ctx, 470, 780, 100 * (1 - (lt - 2.45) / .55), 9, '#ffe14d', 3);
} });
SHOTS.push({ start: 4.9, end: 9.6, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 4.7, cy: 1000 });
  room(ctx, .1, t); clockFace(ctx, 220, 420, 110, 2 + lt * 1.5, lt * 20 % 60); dayTag(ctx, lt > 2 ? 'DAY 3' : 'DAY 2', 220, 250);
  const nap = (Math.sin(lt * 2.4) > .55); const nod = nap ? .32 : 0;
  drawStick(ctx, C(YEL, { x: 600, y: 1235, s: 430, headTilt: nod + Math.sin(t * 8) * (nap ? .03 : 0), arms: { L: [.3, -.15], R: [.3, -.15] }, face: { eyes: nap ? 'squint' : 'half', mouth: nap ? 'o' : 'flat', look: [0, .5] } }));
  if (nap) zzz(ctx, 760, 790, t, 52); else { sweat(ctx, 690, 840, 20, 1); }
  // blink bar
  for (let i = 0; i < 6; i++) { const on = Math.sin((i + 1) * 2.4 * 0 + lt * 2.4) > .55; rrect(ctx, 200 + i * 130, 1370, 100, 24, 12); }
} });
SHOTS.push({ start: 9.6, end: 13.9, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 4.3, cy: 1000 });
  room(ctx, .35, t, false); const hall = lt > 2.6;
  // hallucinations: floating eyes on the wall
  if (hall) for (let i = 0; i < 5; i++) { const k = clamp((lt - 2.6 - i * .15) / .3), x = 150 + i * 200, y = 420 + (i % 2) * 160 + Math.sin(t * 2 + i) * 14; ctx.save(); ctx.globalAlpha = k * .9; ellipse(ctx, x, y, 70, 46); fillStroke(ctx, '#fff', 6); circle(ctx, x + Math.sin(t * 3 + i) * 18, y, 20); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
  // thought bubble that goes blank
  if (lt > 1.1 && lt < 2.6) { ctx.save(); circle(ctx, 780, 480, 130); fillStroke(ctx, '#fff', 6); circle(ctx, 640, 640, 22); fillStroke(ctx, '#fff', 5); circle(ctx, 600, 700, 12); fillStroke(ctx, '#fff', 4); text(ctx, '...', 780, 480, 110, '#9aa3b8', INK, 0); ctx.restore(); }
  drawStick(ctx, C(GRN, { x: 440, y: 1235, s: 430, headTilt: -.1 + Math.sin(t * 1.5) * .04, arms: { L: [.3, -.15], R: [.3, -.15] }, face: lt < 2.6 ? { eyes: 'half', mouth: 'frown', browAng: .3 } : { eyes: 'wide', mouth: 'o', look: [.8, -.3], browUp: 1 } }));
  if (hall) sweat(ctx, 560, 840, 22, 1);
} });
SHOTS.push({ start: 13.9, end: 17.3, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.09, d: 3.4, cy: 1000 });
  room(ctx, .6, t); dayTag(ctx, 'DAY 5', 220, 250);
  ctx.save(); ctx.globalAlpha = .55; ctx.beginPath(); ctx.moveTo(540, 100); ctx.lineTo(180, 1230); ctx.lineTo(900, 1230); ctx.closePath(); ctx.fillStyle = 'rgba(255,240,170,.35)'; ctx.fill(); ctx.restore();
  const lk = Math.sin(t * 2.2);
  drawStick(ctx, C(RED, { x: 540, y: 1235, s: 430, headTilt: lk * .06, arms: { L: [1.2, -.6], R: [.3, -.15] }, face: { eyes: 'half', mouth: 'smirk', look: [lk, 0], browAng: -.35, browOne: 1 } }));
  for (let i = 0; i < 3; i++) { const a = t * 1.3 + i * TAU / 3; ctx.save(); ctx.globalAlpha = clamp(lt / .6); text(ctx, '?', 540 + Math.cos(a) * 260, 820 + Math.sin(a) * 80, 90, '#ffe14d', INK, 12); ctx.restore(); }
  // suspicious silhouette in the window
  if (lt > 1.3) { const a = clamp((lt - 1.3) / .4); ctx.save(); ctx.globalAlpha = a; rrect(ctx, 760, 270, 200, 300, 12); fillStroke(ctx, '#0e1530', 8); circle(ctx, 860, 390, 40); ctx.fillStyle = '#05070f'; ctx.fill(); rrect(ctx, 820, 430, 80, 130, 20); ctx.fill(); ctx.restore(); }
} });
SHOTS.push({ start: 17.3, end: 20.5, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.06, d: 3.2, cy: 1000 });
  room(ctx, .5, t); bed(ctx, 560, 1130, 420); dayTag(ctx, lt > 1.7 ? 'DAY 6' : 'DAY 5', 220, 250);
  const fall = ease(inv(1.3, 2.0, lt));
  drawStick(ctx, C(BLUE, { x: lerp(380, 560, fall), y: lerp(1235, 1140, fall), s: 430, lean: fall * 1.45, alpha: 1 - clamp((lt - 2.0) / .01) * 0, headTilt: .1, arms: { L: [.3, -.15], R: [.3, -.15] }, face: fall > .5 ? { eyes: 'x', mouth: 'o' } : { eyes: 'half', mouth: 'flat', look: [0, .5] } }));
  if (fall > .9) { zzz(ctx, 740, 930, t, 56); burst(ctx, 480, 1200, 80 * (1 - clamp((lt - 2.0) / .5)), 9, '#e8d8a8', 4); }
} });
SHOTS.push({ start: 20.5, end: 26.2, tr: 'cut', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 5.7, cy: 900 });
  const g = ctx.createLinearGradient(0, -200, 0, 1900); g.addColorStop(0, '#16204a'); g.addColorStop(1, '#2a2f6e'); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3300);
  const R = rng(3); for (let i = 0; i < 40; i++) { circle(ctx, R() * 1300 - 100, R() * 1000, 2 + R() * 3); ctx.fillStyle = `rgba(255,255,255,${.4 + .5 * Math.sin(t * 3 + i)})`; ctx.fill(); }
  const p = lt > 1.7 ? 1 : 0;
  // brain
  const bx = 540, by = 640, br = 230; const wob = 1 + Math.sin(t * 2) * .01;
  ctx.save(); ctx.translate(bx, by); ctx.scale(wob, wob);
  [[-90, 0, 130], [90, 0, 130], [0, -60, 120], [-60, 70, 110], [60, 70, 110]].forEach(([x, y, r]) => { circle(ctx, x, y, r); fillStroke(ctx, '#ff9fba', 8); });
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-120 + i * 48, -20 + (i % 2) * 70, 30, 0, Math.PI); ctx.lineWidth = 6; ctx.strokeStyle = '#e0709a'; ctx.stroke(); }
  ctx.restore();
  if (p) { for (let i = 0; i < 12; i++) { const a = t * 2 + i * TAU / 12, rr = 270 + Math.sin(t * 3 + i) * 20; sparkle(ctx, bx + Math.cos(a) * rr, by + Math.sin(a) * rr * .8, 26 + (i % 3) * 8, .9); } arrowArc(ctx, bx, by, 330, t * 1.5, t * 1.5 + 1.8, '#7fd3ff', 14); arrowArc(ctx, bx, by, 330, t * 1.5 + Math.PI, t * 1.5 + Math.PI + 1.8, '#7fd3ff', 14); }
  // sleeper in bed
  bed(ctx, 330, 1250, 420); drawStick(ctx, C(RED, { x: 600, y: 1150, s: 240, lean: 1.5707, alpha: 0, arms: { L: [.3, -.15], R: [.3, -.15] } }));
  rrect(ctx, 520, 1060, 220, 70, 30); fillStroke(ctx, '#ffd9b8', 6); circle(ctx, 560, 1095, 40); fillStroke(ctx, '#f6f2ea', 6); line(ctx, 545, 1090, 560, 1096, 6); line(ctx, 565, 1090, 580, 1096, 6);
  zzz(ctx, 600, 1030, t, 52);
} });
