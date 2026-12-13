// ---------- "What if it never rained again?" ----------
const BLUE = { cols: PAL.blue, hat: 'none' }, RED = { cols: PAL.red, hat: 'none' }, YEL = { cols: PAL.yellow, hat: 'none' }, GRN = { cols: PAL.green, hat: 'none' }, PUR = { cols: PAL.purple, hat: 'none' }, NAVY = { cols: PAL.navy, hat: 'none' };
const C = (base, extra) => Object.assign({}, base, extra);
const walkLegs = (t, sp = 9, amp = .55) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .7], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .7] });
const walkArms = (t, sp = 9, amp = .6) => ({ L: [.3 - Math.sin(t * sp) * amp, -.3], R: [.3 + Math.sin(t * sp) * amp, -.3] });
function dropShape(ctx, x, y, s, fill = '#39a8e8') {
  ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x + s * .8, y + s * .1, x, y + s * .7); ctx.quadraticCurveTo(x - s * .8, y + s * .1, x, y - s);
  fillStroke(ctx, fill, s * .12); circle(ctx, x - s * .22, y + s * .15, s * .13); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
}
function puddle(ctx, x, y, rx, ry, t, rip = 0) {
  if (rx < 2) return;
  ellipse(ctx, x, y, rx, ry); fillStroke(ctx, '#4cb4ec', 5);
  ellipse(ctx, x - rx * .25, y - ry * .25, rx * .35, ry * .2); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
  if (rip) for (let i = 0; i < 2; i++) { const k = ((t * 1.3 + i * .5) % 1); ctx.save(); ctx.globalAlpha = 1 - k; ellipse(ctx, x, y, rx * (.25 + k * .7), ry * (.25 + k * .7)); ctx.lineWidth = 3; ctx.strokeStyle = '#d8f2ff'; ctx.stroke(); ctx.restore(); }
}

const SHOTS = [];
// 1 — hook: the last rain leaves
SHOTS.push({ start: 0, end: 2.4, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 2.4, cy: 1000 });
  skyFill(ctx, 0);
  drawSun(ctx, 870, 300, 62, t, clamp(inv(.9, 1.7, lt)) * .9);
  drawCloud(ctx, 170 + t * 6, 280, 100, 2); drawCloud(ctx, 880 + t * 5, 520, 80, 4, .9);
  drawHills(ctx, 960, 0); drawGround(ctx, 1010, 0);
  const cx = 500 + easeIn(clamp((lt - 1.0) / 1.4)) * 900, sz = 210 * (1 - clamp((lt - 1.3) / 1.1) * .25);
  const rainA = 1 - clamp((lt - .55) / .45);
  rainFall(ctx, t, cx - sz * .9, cx + sz * .9, 470, 1230, rainA, 80, 4);
  stormCloud(ctx, cx, 400, sz, 3);
  puddle(ctx, 780, 1200, 120 * (1 - clamp((lt - 1.1) / 1.1) * .6), 24, t, rainA > .3 ? 1 : 0);
  const open = 1 - ease(inv(1.5, 1.95, lt)), down = ease(inv(1.45, 2.0, lt));
  const arm = [lerp(2.9, .35, down), lerp(.2, -.15, down)];
  drawStick(ctx, C(BLUE, { x: 440, y: 1230, s: 440, bob: Math.sin(t * 3) * .004, headTilt: lt > 1.2 ? -.07 : 0,
    arms: { L: [.35, -.15], R: arm }, prop: (c, k, h) => { if (k === 'R') umbrella(c, h[0], h[1], open, '#e0392f'); },
    face: lt < 1.25 ? { eyes: 'normal', mouth: 'smile', look: [0, -.4] } : { eyes: 'wide', mouth: 'o', look: [.6, -1], browUp: 1 } }));
  if (lt > 1.9) sweat(ctx, 575, 850, 30, clamp((lt - 1.9) / .2));
} });
// 2 — rain as background noise
SHOTS.push({ start: 2.4, end: 4.5, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 2.1, cy: 1000 });
  skyFill(ctx, 0, '#7b8fa8', '#c4d0dc');
  stormCloud(ctx, 220, 260, 180, 5, 1, '#8c9bb0'); stormCloud(ctx, 820, 200, 210, 8, 1, '#8c9bb0'); stormCloud(ctx, 560, 380, 150, 2, .9, '#97a5b8');
  [[120, 150, 520, '#9aa8bd'], [330, 130, 420, '#a7b4c6'], [560, 170, 600, '#91a0b6'], [800, 140, 460, '#a5b2c4'], [990, 150, 540, '#98a7bc']].forEach(([x, w, h, c], i) => building(ctx, x, 1040, w, h, c, .35, i + 3));
  ctx.fillStyle = '#6f7d8c'; ctx.fillRect(-700, 1040, 2500, 1000); ctx.fillStyle = '#8a98a8'; ctx.fillRect(-700, 1040, 2500, 40); ctx.fillStyle = INK; ctx.fillRect(-700, 1038, 2500, 5);
  puddle(ctx, 250, 1230, 170, 32, t, 1); puddle(ctx, 800, 1170, 130, 24, t + .4, 1);
  const yawn = lt > .6 && lt < 1.7;
  drawStick(ctx, C(RED, { x: 560, y: 1230, s: 440, bob: Math.sin(t * 2) * .004, headTilt: Math.sin(t * 1.5) * .04, arms: { L: [.35, -.15], R: [2.9, .2] },
    prop: (c, k, h) => { if (k === 'R') umbrella(c, h[0], h[1], 1, '#f2b52a'); },
    face: { eyes: yawn ? 'squint' : 'half', mouth: yawn ? 'o' : 'flat', look: [0, 0] } }));
  rainFall(ctx, t, -100, 1180, 0, 1250, 1, 170, 12, '#d4ecff'); rainFall(ctx, t + .3, -100, 1180, 0, 1300, .7, 90, 33, '#b8d8f0');
  ctx.save(); ctx.globalAlpha = .12; ctx.fillStyle = '#22304a'; ctx.fillRect(-700, -700, 2500, 3300); ctx.restore();
} });
// 3 — the planet's water cycle
SHOTS.push({ start: 4.5, end: 6.4, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.1, d: 1.9, cy: 800 });
  const g = ctx.createLinearGradient(0, -200, 0, 1900); g.addColorStop(0, '#0f1a3d'); g.addColorStop(1, '#2a2468'); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3300);
  const R = rng(5); for (let i = 0; i < 50; i++) { const x = R() * 1500 - 200, y = R() * 1600 - 200, tw = .5 + .5 * Math.sin(t * 3 + i); circle(ctx, x, y, 2 + R() * 3 * tw); ctx.fillStyle = `rgba(255,255,255,${.5 + .4 * tw})`; ctx.fill(); }
  const pop = backOut(clamp(lt / .35));
  ctx.save(); ctx.translate(540, 820); ctx.scale(pop, pop); ctx.translate(-540, -820);
  drawEarth(ctx, 540, 820, 300, 0, t);
  for (let i = 0; i < 3; i++) { const a0 = t * .9 + i * TAU / 3; arrowArc(ctx, 540, 820, 372, a0, a0 + 1.35, '#7fd3ff', 14); }
  for (let i = 0; i < 4; i++) { const a = t * .9 * 1.2 + i * TAU / 4 + .4; const cx = 540 + Math.cos(a) * 372, cy = 820 + Math.sin(a) * 372; if (i % 2) dropShape(ctx, cx, cy, 24); else drawCloud(ctx, cx, cy, 36, i + 1); }
  ctx.restore();
} });
// 4 — puddles vanish, streams shrink, lakes sink
SHOTS.push({ start: 6.4, end: 9.7, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.09, d: 3.3, cy: 1050 });
  const dry = lerp(.05, .75, ease(clamp(lt / 3.2)));
  skyFill(ctx, dry * .6);
  sunDry(ctx, 880, 300, 80, t, dry);
  drawCloud(ctx, 220 + t * 5, 330, 90, 3, 1 - dry);
  drawHills(ctx, 930, dry); drawGround(ctx, 970, dry, { x0: -100, x1: 1200, y1: 1700 });
  // lake
  const lv = 1 - ease(inv(2.4, 3.3, lt)) * .88;
  ellipse(ctx, 560, 1055, 440, 72); fillStroke(ctx, '#b88a4e', 6); ctx.save(); ellipse(ctx, 560, 1055, 440, 72); ctx.clip(); drawCracks(ctx, 100, 1000, 1020, 1110, clamp(1 - lv + .1), 31); ctx.restore();
  ellipse(ctx, 560, 1055 + (1 - lv) * 6, 420 * lv, 64 * lv); fillStroke(ctx, '#3aa8e8', 6); ellipse(ctx, 480, 1040, 120 * lv, 14 * lv); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
  // stream
  const th = 44 * (1 - ease(inv(1.6, 2.6, lt)) * .93);
  ctx.beginPath(); for (let x = -100; x <= 1200; x += 30) ctx.lineTo(x, 1135 + Math.sin(x * .012) * 10 - th / 2); for (let x = 1200; x >= -100; x -= 30) ctx.lineTo(x, 1135 + Math.sin(x * .012) * 10 + th / 2); ctx.closePath(); fillStroke(ctx, '#3aa8e8', th > 6 ? 6 : 3);
  // puddle
  puddle(ctx, 300, 1215, 150 * (1 - ease(inv(.3, 1.3, lt))), 30 * (1 - ease(inv(.3, 1.3, lt))), t, 0);
  const sw = lt > 1.4;
  drawStick(ctx, C(YEL, { x: 840, y: 1235, s: 320, headTilt: Math.sin(t * 2) * .03, arms: { L: [.5, -.4], R: [.3, -.15] }, face: { eyes: sw ? 'squint' : 'normal', mouth: sw ? 'frown' : 'flat' } }));
  if (sw) sweat(ctx, 905, 960 + Math.sin(t * 4) * 3, 24, 1);
} });
// 5 — food grows on rainfall (green farm)
SHOTS.push({ start: 9.7, end: 12.4, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 2.7, cy: 1050 });
  skyFill(ctx, 0); drawSun(ctx, 190, 250, 55, t, .7); drawHills(ctx, 900, 0, { ph: 1 }); drawGround(ctx, 940, 0);
  const cx = 500 + lt * 40; stormCloud(ctx, cx, 330, 190, 6, 1, '#8a9bb2');
  rainFall(ctx, t, cx - 190, cx + 190, 380, 1230, 1, 60, 17);
  [[1010, .8], [1085, .95], [1170, 1.1]].forEach(([y, k], r) => { for (let i = 0; i < 8; i++) crop(ctx, 90 + i * (110 + r * 8) - (r % 2) * 40, y, 110 * k, 0, t, i + r * 8); });
  // basket of food
  rrect(ctx, 760, 1170, 140, 70, 14); fillStroke(ctx, '#b07a3a', 6); [['#e0392f', 790], ['#f08a2a', 830], ['#e0392f', 868]].forEach(([c, x], i) => { circle(ctx, x, 1170 - (i % 2) * 6, 26); fillStroke(ctx, c, 5); });
  drawStick(ctx, C(YEL, { x: 600, y: 1235, s: 340, bob: Math.sin(t * 3) * .005, arms: { L: [2.2, .5], R: [.6, -.3] }, face: { eyes: 'happy', mouth: 'grin' } }));
} });
// 6 — farms turn to dust
SHOTS.push({ start: 12.4, end: 15.4, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1.0, z1: 1.12, d: 3.0, cy: 1100 });
  const dry = ease(clamp((lt - .1) / 2.4));
  skyFill(ctx, dry); sunDry(ctx, 830, 260, 110, t, 1);
  drawHills(ctx, 900, dry, { ph: 1 }); drawGround(ctx, 940, dry, { x0: -100, x1: 1200, y1: 1700, seed: 9 });
  [[1010, .8], [1085, .95], [1170, 1.1]].forEach(([y, k], r) => { for (let i = 0; i < 8; i++) crop(ctx, 90 + i * (110 + r * 8) - (r % 2) * 40, y, 110 * k, dry, t, i + r * 8); });
  // tumbleweed
  const tw = -100 + clamp((lt - 1.2) / 1.8) * 1300; if (lt > 1.2) { ctx.save(); ctx.translate(tw, 1120 + Math.abs(Math.sin(lt * 7)) * -30); ctx.rotate(lt * 8); circle(ctx, 0, 0, 44); ctx.lineWidth = 5; ctx.strokeStyle = '#7a5a2a'; ctx.stroke(); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(0, 0, 12 + i * 7, i, i + 3.5); ctx.stroke(); } ctx.restore(); }
  for (let i = 0; i < 7; i++) puff(ctx, ((i * 190 + lt * 260) % 1300) - 100, 1190 + (i % 3) * 25, 60 + (i % 3) * 14, t, '#e8cf9a', i + 2, clamp((lt - 1.3) / .8) * .6);
  const slump = ease(inv(.8, 2.4, lt));
  drawStick(ctx, C(YEL, { x: 330, y: 1235, s: 340, headTilt: -.18 * slump, arms: { L: [.3 + slump * .2, -.2], R: [.3, -.2] }, face: { eyes: lt > 2.4 ? 'spiral' : 'squint', mouth: 'frown', browAng: .3 }, t }));
  if (lt > .6) sweat(ctx, 392, 930, 24, 1);
} });
// 7 — forests dry out, wildfires
SHOTS.push({ start: 15.4, end: 18.4, tr: 'whip', draw(ctx, lt, t) {
  const f = ease(inv(1.2, 2.4, lt)), dry = ease(clamp(lt / 1.4));
  const sh = shake(t * 3, 6 * f, 1, 4); ctx.translate(sh[0], sh[1]); camTo(ctx, lt, { z0: 1, z1: 1.1, d: 3, cy: 1000 });
  skyFill(ctx, 1, mix('#e6944a', '#7a2a22', f), mix('#fde2ae', '#f08a3a', f)); sunDry(ctx, 880, 260, 70, t, 1);
  drawHills(ctx, 900, 1); drawGround(ctx, 1000, dry, { seed: 15 });
  const trees = [[110, 1.15, 440], [330, 1.0, 520], [560, 1.2, 560], [790, 1.05, 500], [990, 1.12, 470]];
  trees.forEach(([x, k, s], i) => { const ti = 1.3 + i * .28, b = inv(ti, ti + .7, lt); drawTree(ctx, x, 1150 + (i % 2) * 30, s, dry, { t, burnt: b > .8 }); });
  trees.forEach(([x, k, s], i) => { const ti = 1.3 + i * .28, b = inv(ti, ti + .7, lt); if (b > 0) { const by = 1150 + (i % 2) * 30 - s * .8; for (let j = 0; j < 3; j++) flame(ctx, x + (j - 1) * s * .22, by + (j % 2) * s * .12, s * .5 * b * (1 - j * .12), t, i * 3 + j); puff(ctx, x + Math.sin(t * 2 + i) * 20, by - 140 - (t * 90 + i * 40) % 160, 80 + b * 40, t, '#4a4046', i + 20, .55 * b); } });
  ctx.save(); ctx.globalAlpha = f * .22; ctx.fillStyle = '#3a0a0a'; ctx.fillRect(-700, -700, 2500, 3300); ctx.restore();
} });
// 8 — rivers last a while on groundwater and glaciers
SHOTS.push({ start: 18.4, end: 22.3, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.1, d: 3.9, cy: 1000 });
  const dry = lerp(.55, .85, clamp(lt / 3.9)); skyFill(ctx, dry * .5); sunDry(ctx, 160, 260, 70, t, 1);
  const snow = 1 - ease(inv(2.2, 3.7, lt)) * .65;
  mountain(ctx, 330, 960, 660, 640, snow, dry * .5); mountain(ctx, 760, 960, 560, 520, snow, dry * .5);
  drawGround(ctx, 960, dry, { seed: 22, y1: 1700 });
  // melt drops
  if (lt > 2.2) for (let i = 0; i < 5; i++) { const k = ((t * .8 + i * .21) % 1); dropShape(ctx, 280 + i * 55, 520 + 120 * snow + k * 390, 14, '#9fdcff'); }
  const rk = lerp(1, .6, ease(inv(0, 3.9, lt)));
  const xc = y => 540 + Math.sin((y - 960) * .011) * 70, hw = y => (30 + (y - 960) * .38) * rk / 2;
  ctx.beginPath(); for (let y = 960; y <= 1700; y += 20) ctx.lineTo(xc(y) - hw(y), y); for (let y = 1700; y >= 960; y -= 20) ctx.lineTo(xc(y) + hw(y), y); ctx.closePath(); fillStroke(ctx, '#38a8e8', 7);
  ctx.save(); ctx.beginPath(); for (let y = 960; y <= 1700; y += 20) ctx.lineTo(xc(y) - hw(y), y); for (let y = 1700; y >= 960; y -= 20) ctx.lineTo(xc(y) + hw(y), y); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = 980 + ((i * 83 + t * 140) % 700); ctx.beginPath(); ctx.moveTo(xc(y) - hw(y) * .5, y); ctx.lineTo(xc(y) - hw(y) * .1, y + 8); ctx.stroke(); } ctx.restore();
} });
// 9 — savings, not income
SHOTS.push({ start: 22.3, end: 25.8, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 3.5, cy: 1000 });
  skyFill(ctx, .6); drawHills(ctx, 920, .8); drawGround(ctx, 1000, .9, { seed: 27 });
  drawCloud(ctx, 300, 330, 110, 4, .9); // empty "income" cloud
  const lvl = lerp(.88, .04, ease(inv(.5, 3.2, lt)));
  line(ctx, 300, 400, 300, 560, 18, INK); line(ctx, 300, 400, 300, 560, 10, '#aab3bf');
  line(ctx, 300, 560, 380, 560, 18, INK); line(ctx, 300, 560, 380, 560, 10, '#aab3bf'); line(ctx, 380, 560, 380, 700, 18, INK); line(ctx, 380, 560, 380, 700, 10, '#aab3bf');
  const dk = ((lt * .9) % 1); if (lt < 1.2) dropShape(ctx, 300, 420 + dk * 140, 12);
  waterTank(ctx, 380, 1180, 360, 480, lvl, t);
  if (lvl > .08) { const k = (lt * 2.2) % 1; line(ctx, 600, 1148, 600, 1148 + 60, 9, '#39a8e8'); }
  const sad = lvl < .2;
  drawStick(ctx, C(GRN, { x: 820, y: 1235, s: 370, flip: -1, arms: { L: [.3, -.15], R: [1.7, -.15] }, headTilt: sad ? .15 : 0,
    prop: (c, k, h) => { if (k === 'R') glassWater(c, h[0] - .0, h[1] + .09, .12, sad ? 0 : .9); },
    face: sad ? { eyes: 'x', mouth: 'frown', browAng: .3 } : { eyes: 'normal', mouth: 'flat', look: [-.8, .3] } }));
} });
// 10 — cities drink from the ocean
SHOTS.push({ start: 25.8, end: 29.6, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 3.8, cy: 1000 });
  skyFill(ctx, .35); sunDry(ctx, 880, 250, 70, t, .8);
  drawSea(ctx, 930, t);
  ctx.fillStyle = '#c9c0b4'; ctx.fillRect(-700, 1060, 2500, 1000); ctx.fillStyle = INK; ctx.fillRect(-700, 1057, 2500, 6);
  [[90, 170, 560, '#7aa0c8'], [260, 150, 430, '#d78a6a'], [420, 170, 640, '#8fb36a'], [90, 0, 0, 0]].slice(0, 3).forEach(([x, w, h, c], i) => building(ctx, x, 1058, w, h, c, .5, i + 7));
  // intake pipe from sea to plant
  const on = lt > 1.1;
  line(ctx, 930, 960, 930, 1180, 30, INK); line(ctx, 930, 960, 930, 1180, 18, '#aab3bf'); line(ctx, 930, 1180, 780, 1180, 30, INK); line(ctx, 930, 1180, 780, 1180, 18, '#aab3bf');
  if (on) for (let i = 0; i < 5; i++) { const k = ((t * 1.2 + i * .2) % 1); const p = k < .45 ? [930, lerp(960, 1180, k / .45)] : [lerp(930, 780, (k - .45) / .55), 1180]; circle(ctx, p[0], p[1], 6); ctx.fillStyle = '#3aa8e8'; ctx.fill(); }
  // plant
  rrect(ctx, 530, 1000, 260, 240, 12); fillStroke(ctx, '#7c8aa0', 7); rrect(ctx, 560, 930, 60, 90, 6); fillStroke(ctx, '#7c8aa0', 7);
  rrect(ctx, 560, 1040, 200, 70, 8); fillStroke(ctx, '#dfe6ee', 5); for (let i = 0; i < 5; i++) { rrect(ctx, 575 + i * 38, 1052, 24, 46, 4); ctx.fillStyle = '#9fc4e8'; ctx.fill(); }
  ctx.save(); ctx.translate(650, 1170); ctx.rotate(t * (on ? 2.5 : 0)); for (let i = 0; i < 8; i++) { ctx.rotate(TAU / 8); ctx.fillStyle = INK; ctx.fillRect(-7, -38, 14, 20); } circle(ctx, 0, 0, 30); fillStroke(ctx, '#e8c04a', 6); ctx.restore();
  if (on) puff(ctx, 590, 900 - (t * 60 % 80), 40 + (t * 60 % 80) * .4, t, '#f3efe6', 3, .7);
  // output pipe + tap
  line(ctx, 530, 1200, 400, 1200, 30, INK); line(ctx, 530, 1200, 400, 1200, 18, '#aab3bf'); rrect(ctx, 360, 1170, 60, 60, 10); fillStroke(ctx, '#9aa3ae', 6);
  if (on) line(ctx, 385, 1232, 385, 1262, 8, '#39a8e8');
  drawStick(ctx, C(RED, { x: 180, y: 1260, s: 330, arms: { L: [.3, -.15], R: [1.95, -.3] }, face: { eyes: 'normal', mouth: lt > 2.2 ? 'o' : 'flat', look: [.7, .2] }, prop: (c, k, h) => { if (k === 'R') glassWater(c, h[0], h[1] + .09, .1, .9); } }));
  // money flies to the plant
  if (lt > 1.9) for (let i = 0; i < 5; i++) { const k = ((lt * .9 + i * .2) % 1); const x = lerp(230, 640, k), y = lerp(1100, 960, k) - Math.sin(k * Math.PI) * 120; coin(ctx, x, y, 28, t * 7 + i); }
} });
// 11 — billions move toward the coast
SHOTS.push({ start: 29.6, end: 33.6, tr: 'whip', draw(ctx, lt, t) {
  const pan = lt * 110; camTo(ctx, lt, { z0: 1, z1: 1.04, d: 4, cy: 1000 });
  skyFill(ctx, .25);
  ctx.save(); ctx.translate(-pan, 0);
  drawHills(ctx, 900, .5);
  // dry land (left) and lush land (right)
  ctx.save(); ctx.beginPath(); ctx.rect(-700, 0, 1550, 2200); ctx.clip(); drawGround(ctx, 980, 1, { x0: -300, x1: 850, y1: 1700, seed: 31 }); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(850, 0, 2000, 2200); ctx.clip(); drawGround(ctx, 980, 0); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(1090, 0, 2000, 2200); ctx.clip(); drawSea(ctx, 960, t); ctx.restore();
  ctx.fillStyle = '#f0dca0'; ctx.beginPath(); ctx.moveTo(1010, 1060); ctx.lineTo(1160, 1060); ctx.lineTo(1190, 2100); ctx.lineTo(940, 2100); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  drawTree(ctx, 250, 1090, 420, 1); drawTree(ctx, 620, 1070, 380, 1);
  palm(ctx, 920, 1100, 380, t); palm(ctx, 1010, 1085, 330, t + 1);
  // crowd
  const R = rng(77), ppl = [];
  for (let i = 0; i < 20; i++) { const d = R(); ppl.push({ x0: -260 + i * 78 + R() * 30, d, s: 210 + d * 130, y: 1130 + d * 130, c: [RED, BLUE, YEL, GRN, PUR, NAVY][i % 6], ph: R() * 6 }); }
  ppl.sort((a, b) => a.y - b.y).forEach(p => { const x = p.x0 + lt * 135; drawStick(ctx, C(p.c, { x, y: p.y, s: p.s, bob: Math.abs(Math.sin(t * 9 + p.ph)) * .012, legs: walkLegs(t + p.ph, 9, .5), arms: walkArms(t + p.ph, 9, .5), face: { eyes: 'normal', mouth: p.ph > 3 ? 'flat' : 'smile', look: [1, 0] } })); });
  ctx.restore();
} });
// 12 — the oceans keep evaporating, nowhere to fall
SHOTS.push({ start: 33.6, end: 37.9, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 4.3, cy: 1000 });
  skyFill(ctx, .55); sunDry(ctx, 160, 250, 80, t, 1);
  drawSea(ctx, 1010, t);
  drawShip(ctx, 800, 1190, .5, t, { flag: '#2a63c8', hull: '#9a5428', ph: 2, flip: -1 });
  for (let i = 0; i < 6; i++) vapor(ctx, 110 + i * 170, 1130 + (i % 2) * 60, 480, t + i, i * 2, clamp(lt / .8) * .85);
  const cs = 150 + ease(clamp(lt / 3)) * 110; drawCloud(ctx, 540, 360, cs, 4);
  // drops form, then vanish mid-air
  if (lt > 1.6) for (let i = 0; i < 9; i++) { const ph = ((t * .75 + i * .137) % 1), x = 240 + (i % 5) * 150 + (i > 4 ? 70 : 0), y0 = 480; const y = y0 + ph * 330; if (ph < .9) dropShape(ctx, x, y, 16 * (1 - ph * .5)); else puff(ctx, x, y, 22, t, '#ffffff', i + 1, (1 - (ph - .9) * 10) * .7); }
} });
// 13 — rain is how life gets its water delivered
SHOTS.push({ start: 37.9, end: 42.0, tr: 'cut', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.09, d: 4.1, cy: 1050 });
  const bloom = ease(inv(3.0, 4.0, lt));
  skyFill(ctx, 1 - bloom * .9); if (lt < 3) sunDry(ctx, 880, 260, 80, t, 1); else drawSun(ctx, 880, 260, 70, t, bloom);
  drawHills(ctx, 900, 1 - bloom); drawGround(ctx, 960, 1, { seed: 41, y1: 1700 });
  ctx.save(); circle(ctx, 700, 1120, bloom * 900); ctx.clip(); drawHills(ctx, 900, 0); drawGround(ctx, 960, 0); ctx.restore();
  const ca = ease(inv(1.0, 1.7, lt)); if (ca > 0) stormCloud(ctx, 700, 400 - (1 - ca) * 160, 190, 6, ca, '#8a9bb2');
  const dp = inv(2.1, 2.95, lt); if (dp > 0 && dp < 1) dropShape(ctx, 700, lerp(520, 1090, dp * dp), 24);
  // sprout
  const g = ease(inv(2.95, 3.9, lt)), wilt = 1 - g;
  const sh = 70 + g * 230; ctx.save(); ctx.translate(700, 1140); ctx.rotate(wilt * .55);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10 + wilt * 20, -sh * .5, 0, -sh); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = gmix('#4fb43e', '#9a8a3a', wilt); ctx.stroke();
  [[-1, .45], [1, .65]].forEach(([sd, k]) => { ctx.save(); ctx.translate(0, -sh * k); ctx.rotate(sd * (.9 + wilt * .7)); ellipse(ctx, sd * 36, 0, 44, 18); fillStroke(ctx, gmix('#5fd04a', '#a89a44', wilt), 5); ctx.restore(); });
  if (g > .5) { ctx.translate(0, -sh); const fl = clamp((g - .5) * 2); for (let i = 0; i < 7; i++) { ctx.save(); ctx.rotate(i * TAU / 7); ellipse(ctx, 0, -34 * fl, 16 * fl, 30 * fl); fillStroke(ctx, '#ff7aa8', 4); ctx.restore(); } circle(ctx, 0, 0, 20 * fl); fillStroke(ctx, '#ffd23a', 4); }
  ctx.restore();
  if (lt > 2.9 && lt < 3.5) { const k = inv(2.9, 3.5, lt); burst(ctx, 700, 1110, 90 * k, 9, '#8fd8ff', 5); sparkle(ctx, 740, 1050, 50 * (1 - k), 1 - k); }
  const happy = lt > 3.0;
  drawStick(ctx, C(BLUE, { x: 270, y: 1235, s: 400, headTilt: happy ? 0 : .16, bob: happy ? Math.abs(Math.sin(t * 8)) * .02 : 0,
    arms: happy ? { L: [2.6, .3], R: [2.6, .3] } : { L: [.25, -.1], R: [.25, -.1] }, face: happy ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'frown', look: [.6, .8] } }));
} });
