// ---------- "What if Earth suddenly stopped spinning?" ----------
const BLUE = { cols: PAL.blue, hat: 'none' }, RED = { cols: PAL.red, hat: 'none' }, YEL = { cols: PAL.yellow, hat: 'none' }, GRN = { cols: PAL.green, hat: 'none' };
const C = (base, extra) => Object.assign({}, base, extra);
function space(ctx, t) { const g = ctx.createLinearGradient(0, -200, 0, 1900); g.addColorStop(0, '#0f1a3d'); g.addColorStop(1, '#2a2468'); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3300); const R = rng(8); for (let i = 0; i < 50; i++) { circle(ctx, R() * 1400 - 150, R() * 1700 - 200, 1.5 + R() * 3); ctx.fillStyle = `rgba(255,255,255,${.4 + .5 * Math.sin(t * 3 + i)})`; ctx.fill(); } }
function pill(ctx, str, x, y, fill = '#ffe14d', size = 54, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width + 60; rrect(ctx, x - w / 2, y - size * .9, w, size * 1.8, size * .9); fillStroke(ctx, fill, 6); text(ctx, str, x, y + 2, size, INK, INK, 0); ctx.restore(); }
function house(ctx, x, base, s, col = '#e8a86a') { rrect(ctx, x - s * .5, base - s * .6, s, s * .6, 6); fillStroke(ctx, col, 6); ctx.beginPath(); ctx.moveTo(x - s * .62, base - s * .6); ctx.lineTo(x, base - s * 1.05); ctx.lineTo(x + s * .62, base - s * .6); ctx.closePath(); fillStroke(ctx, '#c4302b', 6); rrect(ctx, x - s * .1, base - s * .34, s * .2, s * .34, 4); fillStroke(ctx, '#7a4a22', 5); rrect(ctx, x + s * .22, base - s * .46, s * .18, s * .18, 3); fillStroke(ctx, '#bfe6ff', 4); }
function car(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -.6, -.3, 1.2, .3, .08); fillStroke(ctx, '#e0392f', .035); rrect(ctx, -.3, -.55, .6, .27, .08); fillStroke(ctx, '#bfe6ff', .035); for (const px of [-.35, .35]) { circle(ctx, px, 0, .13); fillStroke(ctx, '#333', .03); } ctx.restore(); }
function oceanWave(ctx, x, h, t) { ctx.beginPath(); ctx.moveTo(x - 1400, 1300); ctx.lineTo(x - 1400, 1300 - 40); for (let i = 0; i <= 28; i++) { const px = x - 1400 + i * 50, k = i / 28; ctx.lineTo(px, 1300 - h * Math.pow(k, 2.2) - Math.sin(t * 6 + i) * 8); } ctx.lineTo(x + 40, 1300 - h * 1.15); ctx.quadraticCurveTo(x + 120, 1300 - h * 1.2, x + 90, 1300 - h * .8); ctx.lineTo(x + 90, 1300); ctx.closePath(); fillStroke(ctx, '#2f9fe0', 8); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x - 1400, 1300 - h * 1.3, 1500, 24); ctx.restore(); }

const SHOTS = [];
SHOTS.push({ start: 0, end: 1.8, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 1.8, cy: 820 }); space(ctx, t);
  const sp = 1 - ease(inv(1.0, 1.5, lt)); drawEarth(ctx, 540, 820, 300, 0, t * (sp * 3 + 0.0));
  if (lt > 1.0) { const k = backOut(clamp((lt - 1.0) / .3)); ctx.save(); ctx.translate(540, 1180); ctx.scale(k, k); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + TAU / 16; ctx.lineTo(Math.cos(a) * 120, Math.sin(a) * 120); } ctx.closePath(); fillStroke(ctx, '#e0392f', 10); text(ctx, 'STOP', 0, 4, 52, '#fff', INK, 0); ctx.restore(); }
  arrowArc(ctx, 540, 820, 350, t * 3 * sp, t * 3 * sp + 1.4, '#7fd3ff', 14);
} });
SHOTS.push({ start: 1.8, end: 7.1, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 5.3, cy: 900 }); space(ctx, t);
  drawEarth(ctx, 540, 1700, 1100, 0, t * 1.6);
  const k = ease(clamp(lt / .6)); drawStick(ctx, C(GRN, { x: 540, y: 620, s: 300, arms: { L: [.8, -.4], R: [.8, -.4] }, headTilt: -.05, face: { eyes: 'wide', mouth: 'grin', look: [1, 0] } }));
  for (let i = 0; i < 9; i++) { const y = 340 + i * 36 + (i % 3) * 8; ctx.save(); ctx.globalAlpha = .7 * k; const x0 = 40 + ((t * 700 + i * 130) % 560); line(ctx, x0, y, x0 + 150, y, 8, '#fff'); ctx.restore(); }
  pill(ctx, 'about 1,670 km/h', 540, 1150, '#ffe14d', 62, ease(clamp(inv(2.6, 3.0, lt))));
} });
SHOTS.push({ start: 7.1, end: 10.7, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.05, d: 3.6, cy: 1000 }); skyFill(ctx, 0); drawHills(ctx, 940, 0); drawGround(ctx, 1000, 0);
  const go = clamp((lt - 1.0) / 2.6), v = easeIn(go);
  house(ctx, 190 + v * 1500, 1010, 260); car(ctx, 720 + v * 1900, 1090, 150, v * 3.5);
  drawStick(ctx, C(RED, { x: 400 + v * 1800, y: 1235 - Math.sin(go * Math.PI) * 220, s: 360, lean: go > 0 ? -.8 * Math.min(1, go * 4) : 0, arms: go > 0 ? { L: [2.4, .3], R: [2.4, .3] } : { L: [.3, -.1], R: [.3, -.1] }, face: go > 0 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'normal', mouth: 'smile' } }));
  if (lt > .9) for (let i = 0; i < 8; i++) { const y = 360 + i * 120; line(ctx, 1100 - ((t * 1900 + i * 230) % 1300), y, 1100 - ((t * 1900 + i * 230) % 1300) + 260, y, 8, 'rgba(255,255,255,.8)'); }
  if (lt > .9 && lt < 1.5) pill(ctx, 'STOP!', 540, 420, '#e0392f', 80, 1);
} });
SHOTS.push({ start: 10.7, end: 15.1, tr: 'whip', draw(ctx, lt, t) {
  const sh = shake(t * 3, 5, 1, 2); ctx.translate(sh[0], sh[1]); camTo(ctx, lt, { z0: 1, z1: 1.07, d: 4.4, cy: 1000 }); skyFill(ctx, .3, '#7a8ea8', '#c4d0de'); drawGround(ctx, 1040, .2);
  [[160, 220], [450, 180], [740, 240]].forEach(([x, s], i) => house(ctx, x + (lt > 2.3 ? Math.min(1, (lt - 2.3) / 1.5) * 500 : 0), 1060, s, ['#e8a86a', '#a9c9a0', '#c9a0c9'][i]));
  const wx = lerp(-1500, 1300, ease(clamp((lt - .1) / 3.4))); oceanWave(ctx, wx, 520, t);
  for (let i = 0; i < 10; i++) { const y = 400 + i * 90, x0 = ((t * 1500 + i * 200) % 1400) - 200; line(ctx, x0, y, x0 + 230, y, 8, 'rgba(255,255,255,.75)'); }
  drawTree(ctx, 980, 1060, 400, 0, { t }); 
} });
SHOTS.push({ start: 15.1, end: 19.8, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.05, d: 4.7, cy: 900 }); space(ctx, t);
  drawSun(ctx, -120, 760, 230, t, 1);
  ctx.save(); circle(ctx, 640, 760, 250); ctx.clip(); drawEarth(ctx, 640, 760, 250, 0, 0); ctx.fillStyle = 'rgba(5,6,20,.82)'; ctx.fillRect(640, 500, 300, 520); ctx.restore(); circle(ctx, 640, 760, 250); fillStroke(ctx, null, 9);
  const ang = lt / 4.7 * 2.2 - 1.1; const lit = lt < 2.4;
  pill(ctx, 'months of light', 380, 1130, '#ffe14d', 46, ease(clamp(inv(2.0, 2.4, lt)))); pill(ctx, 'months of dark', 700, 1230, '#9fb4ff', 46, ease(clamp(inv(3.2, 3.6, lt))));
  const dy = (Math.sin(lt * 1.3) * .5 + .5); 
  drawStick(ctx, C(YEL, { x: 470, y: 560, s: 150, arms: { L: [.8, -.4], R: [.8, -.4] }, face: { eyes: 'squint', mouth: 'frown' } })); sweat(ctx, 506, 450, 16, 1);
} });
SHOTS.push({ start: 19.8, end: 23.4, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.06, d: 3.6, cy: 800 }); space(ctx, t);
  const r = 300, cx = 540, cy = 820, k = ease(inv(.6, 3.0, lt));
  ctx.save(); circle(ctx, cx, cy, r); ctx.clip(); const g = ctx.createRadialGradient(cx - 90, cy - 90, 30, cx, cy, r); g.addColorStop(0, '#d4a868'); g.addColorStop(1, '#a8743a'); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#58b84a'; for (const [x, y, rr] of [[-.4, -.1, .3], [.3, .1, .32], [-.1, .3, .22]]) { circle(ctx, cx + x * r, cy + y * r, rr * r); ctx.fill(); }
  const ph = k * r * .95; ctx.fillStyle = '#3aa8e8'; ctx.beginPath(); ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx + r, cy - r); ctx.lineTo(cx + r, cy - r + ph * 1.1); ctx.quadraticCurveTo(cx, cy - r + ph * 1.45, cx - r, cy - r + ph * 1.1); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - r, cy + r); ctx.lineTo(cx + r, cy + r); ctx.lineTo(cx + r, cy + r - ph * 1.1); ctx.quadraticCurveTo(cx, cy + r - ph * 1.45, cx - r, cy + r - ph * 1.1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(20,10,50,.22)'; circle(ctx, cx + r * .45, cy + r * .1, r * 1.05); ctx.arc(cx, cy, r, 0, TAU, true); ctx.fill(); ctx.restore(); circle(ctx, cx, cy, r); fillStroke(ctx, null, 9);
  arrowArc(ctx, cx, cy - r - 70, 70, -2.4, -.7, '#7fd3ff', 12); arrowArc(ctx, cx, cy + r + 70, 70, .7, 2.4, '#7fd3ff', 12);
} });
SHOTS.push({ start: 23.4, end: 28.0, tr: 'cut', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 4.6, cy: 800 }); space(ctx, t);
  drawEarth(ctx, 540, 820, 270, 0, t * 1.4);
  for (let i = 0; i < 4; i++) { const a = t * .8 + i * TAU / 4; drawCloud(ctx, 540 + Math.cos(a) * 330, 820 + Math.sin(a) * 180, 50, i + 1, .95); }
  arrowArc(ctx, 540, 820, 380, t * 1.4, t * 1.4 + 1.5, '#7fd3ff', 14); arrowArc(ctx, 540, 820, 380, t * 1.4 + Math.PI, t * 1.4 + Math.PI + 1.5, '#7fd3ff', 14);
  if (lt > 2.2) { sparkle(ctx, 300, 560, 44, 1); sparkle(ctx, 780, 1060, 36, 1); }
} });
