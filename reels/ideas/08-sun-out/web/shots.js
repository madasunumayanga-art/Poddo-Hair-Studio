// ---------- "What if the Sun suddenly went out?" ----------
const BLUE = { cols: PAL.blue, hat: 'none' }, RED = { cols: PAL.red, hat: 'none' }, YEL = { cols: PAL.yellow, hat: 'none' }, GRN = { cols: PAL.green, hat: 'none' };
const C = (base, extra) => Object.assign({}, base, extra);
function space(ctx, t, a = 1) { const g = ctx.createLinearGradient(0, -200, 0, 1900); g.addColorStop(0, '#0b1230'); g.addColorStop(1, '#1d1a52'); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3300); const R = rng(8); for (let i = 0; i < 50; i++) { circle(ctx, R() * 1400 - 150, R() * 1700 - 200, 1.5 + R() * 3); ctx.fillStyle = `rgba(255,255,255,${(.4 + .5 * Math.sin(t * 3 + i)) * a})`; ctx.fill(); } }
function pill(ctx, str, x, y, fill = '#ffe14d', size = 54, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width + 60; rrect(ctx, x - w / 2, y - size * .9, w, size * 1.8, size * .9); fillStroke(ctx, fill, 6); text(ctx, str, x, y + 2, size, INK, INK, 0); ctx.restore(); }
function nightHill(ctx, dark) { ctx.beginPath(); ctx.moveTo(-700, 1300); for (let x = -700; x <= 1800; x += 40) ctx.lineTo(x, 1130 - Math.sin(x * .004 + 1) * 40 - Math.sin(x * .012) * 14); ctx.lineTo(1800, 2200); ctx.lineTo(-700, 2200); ctx.closePath(); fillStroke(ctx, mix('#5fbf48', '#06080f', dark), 6, mix('#101828', '#04050a', dark)); }
function thermometer(ctx, x, y, h, level, col) { rrect(ctx, x - 40, y - h, 80, h, 40); fillStroke(ctx, '#fff', 8); const lh = (h - 40) * clamp(level); rrect(ctx, x - 22, y - 30 - lh, 44, lh + 20, 20); ctx.fillStyle = col; ctx.fill(); circle(ctx, x, y - 4, 56); fillStroke(ctx, col, 8); for (let i = 0; i < 7; i++) line(ctx, x + 40, y - 90 - i * ((h - 130) / 6), x + 70, y - 90 - i * ((h - 130) / 6), 6); }

const SHOTS = [];
SHOTS.push({ start: 0, end: 1.8, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 1.8, cy: 900 }); const gone = ease(inv(1.0, 1.3, lt));
  skyFill(ctx, 0, mix('#3ea6ee', '#04050c', gone), mix('#c9ecfb', '#0a0c1a', gone)); if (gone < 1) drawSun(ctx, 540, 520, 110 * (1 - gone * .9), t, 1 - gone);
  if (lt > 1.0 && lt < 1.6) { const k = inv(1.0, 1.6, lt); burst(ctx, 540, 520, 300 * k, 12, '#fff2a0', 4); }
  nightHill(ctx, gone); drawStick(ctx, C(RED, { x: 540, y: 1235, s: 420, arms: lt > 1.3 ? { L: [2.5, .3], R: [2.5, .3] } : { L: [.3, -.1], R: [.3, -.1] }, face: lt < 1.2 ? { eyes: 'squint', mouth: 'smile', look: [0, -1] } : { eyes: 'wide', mouth: 'o', look: [0, -1], browUp: 1 } }));
} });
SHOTS.push({ start: 1.8, end: 7.3, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.05, d: 5.5, cy: 850 }); space(ctx, t);
  // Sun (gone, ghost X) and Earth, light travelling
  ctx.save(); ctx.globalAlpha = .45; circle(ctx, 170, 700, 130); ctx.setLineDash([16, 12]); ctx.lineWidth = 7; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); line(ctx, 105, 635, 235, 765, 12, '#e0392f'); line(ctx, 235, 635, 105, 765, 12, '#e0392f');
  circle(ctx, 880, 700, 95); fillStroke(ctx, '#3a8fe0', 9); ctx.fillStyle = '#58b84a'; circle(ctx, 850, 690, 30); ctx.fill();
  const p = clamp((lt - .4) / 4.6); for (let i = 0; i < 6; i++) { const f = ((p * 1.0 - i * .08)); if (f < 0 || f > 1) continue; const x = lerp(300, 780, f); line(ctx, x, 700 + (i - 2.5) * 40, x + 60, 700 + (i - 2.5) * 40, 10, '#ffe27a'); }
  // clock counting up to 8 min
  const mins = Math.min(8, p * 8.3), cx = 540, cy = 1030; circle(ctx, cx, cy, 120); fillStroke(ctx, '#fff', 10); const a = -Math.PI / 2 + mins / 8 * TAU; line(ctx, cx, cy, cx + Math.cos(a) * 90, cy + Math.sin(a) * 90, 10); circle(ctx, cx, cy, 10); ctx.fillStyle = INK; ctx.fill();
  pill(ctx, 'about 8 minutes', 540, 1250, '#ffe14d', 52, ease(clamp(inv(1.0, 1.4, lt))));
} });
SHOTS.push({ start: 7.3, end: 10.9, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.05, d: 3.6, cy: 900 }); space(ctx, t);
  ctx.save(); ctx.setLineDash([18, 14]); circle(ctx, 300, 900, 500); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.stroke(); ctx.restore();
  const a = Math.min(lt, 1.2) * .5, ex = 300 + Math.cos(a) * 500, ey = 900 - Math.sin(a) * 500 * -1; const tx = -Math.sin(a), ty = Math.cos(a); const off = Math.max(0, lt - 1.2) * 330;
  const x = 300 + Math.cos(0) * 500 + 0, y = 900; const px = 800 + off * 0.0 + Math.max(0, lt - .8) * 0, py = 900 + lt * 70; 
  const sx = 800 + 0, sy = 900 + Math.min(lt, 1.0) * 70 + Math.max(0, lt - 1.0) * 190; 
  drawEarth(ctx, sx, sy, 80, 0, t); line(ctx, sx, sy + 110, sx, sy + 110 + 50, 8, 'rgba(255,255,255,.5)');
  ctx.save(); ctx.globalAlpha = .7; ctx.beginPath(); ctx.moveTo(800, 900); ctx.lineTo(800, 1500); ctx.setLineDash([12, 12]); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
  const d = ease(inv(.2, 1.6, lt)); ctx.save(); ctx.globalAlpha = d * .55; ctx.fillStyle = '#000'; ctx.fillRect(-700, -700, 2500, 3300); ctx.restore();
} });
SHOTS.push({ start: 10.9, end: 13.3, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 2.4, cy: 1000 }); const w = ease(inv(.6, 2.2, lt));
  skyFill(ctx, 0, mix('#3a6a90', '#05070f', w), mix('#8ab8d0', '#0a0c1a', w)); nightHill(ctx, w);
  for (let i = 0; i < 6; i++) { const x = 140 + i * 160; plantSprite(ctx, x, 1140, 200 + (i % 2) * 30, w); }
  pill(ctx, 'no light, no food', 540, 380, '#ffb27a', 54, ease(clamp(inv(.4, .8, lt))));
} });
function plantSprite(ctx, x, y, h, wilt) { ctx.save(); ctx.translate(x, y); ctx.rotate(wilt * .6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10 + wilt * 30, -h * .5, 0, -h); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = mix('#4fb43e', '#554a30', wilt); ctx.stroke(); [[-1, .5], [1, .75]].forEach(([sd, k]) => { ctx.save(); ctx.translate(0, -h * k); ctx.rotate(sd * (.9 + wilt * .9)); ellipse(ctx, sd * 40, 0, 50, 20); fillStroke(ctx, mix('#5fd04a', '#4a4228', wilt), 6); ctx.restore(); }); ctx.restore(); }
SHOTS.push({ start: 13.3, end: 17.2, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.06, d: 3.9, cy: 1000 }); const k = ease(inv(.4, 3.4, lt));
  const g = ctx.createLinearGradient(0, -200, 0, 1900); g.addColorStop(0, mix('#1c2a5c', '#6fa2d8', k)); g.addColorStop(1, mix('#0a0c1a', '#dfeefb', k)); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3300);
  nightHill(ctx, 1 - k * .6); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.moveTo(-700, 1130); for (let x = -700; x <= 1800; x += 40) ctx.lineTo(x, 1130 - Math.sin(x * .004 + 1) * 40 - Math.sin(x * .012) * 14 + 18); ctx.lineTo(1800, 1180); ctx.lineTo(-700, 1180); ctx.closePath(); ctx.globalAlpha = k; ctx.fill(); ctx.globalAlpha = 1;
  thermometer(ctx, 190, 1180, 700, 1 - k * .95, k > .5 ? '#7fc2ff' : '#e0392f');
  pill(ctx, 'day ' + (1 + Math.min(6, Math.floor(k * 7))), 190, 400, '#ffe14d', 46);
  for (let i = 0; i < 40; i++) { const kk = ((t * .35 + i * .071) % 1); circle(ctx, (i * 97 + 30) % 1100, kk * 1400, 4 + (i % 3) * 2); ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.fill(); }
  drawStick(ctx, C(RED, { x: 700, y: 1235, s: 420, bob: Math.sin(t * 30) * .004, arms: { L: [.7, -2.0], R: [.7, -2.0] }, headTilt: Math.sin(t * 25) * .02, face: { eyes: k > .4 ? 'squint' : 'normal', mouth: k > .4 ? 'frown' : 'flat' } }));
} });
SHOTS.push({ start: 17.2, end: 22.0, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.06, d: 4.8, cy: 1000 }); const g = ctx.createLinearGradient(0, -200, 0, 1900); g.addColorStop(0, '#0b1a3a'); g.addColorStop(.35, '#1b4f8a'); g.addColorStop(1, '#0a2a52'); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3300);
  const ice = ease(inv(.2, 2.6, lt)) * 260; ctx.fillStyle = '#e8f6ff'; ctx.fillRect(-700, 500, 2500, 40 + ice); ctx.fillStyle = 'rgba(160,210,240,.7)'; ctx.fillRect(-700, 500 + 40 + ice - 24, 2500, 24); line(ctx, -700, 500, 1800, 500, 7, INK); line(ctx, -700, 540 + ice, 1800, 540 + ice, 7, INK);
  ctx.fillStyle = '#5a4a3a'; ctx.beginPath(); ctx.moveTo(-700, 2200); ctx.lineTo(-700, 1500); for (let x = -700; x <= 1800; x += 60) ctx.lineTo(x, 1500 + Math.sin(x * .01) * 30); ctx.lineTo(1800, 2200); ctx.closePath(); fillStroke(ctx, '#5a4a3a', 6);
  // hydrothermal vent glow + life
  const gl = ctx.createRadialGradient(540, 1480, 10, 540, 1480, 360); gl.addColorStop(0, 'rgba(255,170,60,.85)'); gl.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = gl; ctx.fillRect(100, 1100, 880, 700);
  ctx.beginPath(); ctx.moveTo(480, 1500); ctx.lineTo(510, 1360); ctx.lineTo(570, 1360); ctx.lineTo(600, 1500); ctx.closePath(); fillStroke(ctx, '#7a5a40', 7);
  for (let i = 0; i < 5; i++) { const k = ((t * .5 + i * .2) % 1); circle(ctx, 540 + Math.sin(k * 8 + i) * 24, 1360 - k * 360, 10 + i * 2); ctx.fillStyle = 'rgba(255,200,120,.6)'; ctx.fill(); }
  const fishc = ['#ffb52e', '#ff7aa8', '#7be0a0']; for (let i = 0; i < 3; i++) { const a = t * .9 + i * 2.1; const fx = 540 + Math.cos(a) * 280, fy = 1180 + Math.sin(a * 1.2) * 90; ctx.save(); ctx.translate(fx, fy); ctx.scale(Math.sign(-Math.sin(a)) * 56 || 56, 56); ellipse(ctx, 0, 0, .55, .32); fillStroke(ctx, fishc[i], .06); ctx.beginPath(); ctx.moveTo(-.5, 0); ctx.lineTo(-.85, -.26); ctx.lineTo(-.85, .26); ctx.closePath(); fillStroke(ctx, fishc[i], .06); circle(ctx, .28, -.06, .08); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
  pill(ctx, 'liquid underneath', 540, 400, '#9fd8ff', 52, ease(clamp(inv(2.0, 2.4, lt))));
} });
SHOTS.push({ start: 22.0, end: 26.6, tr: 'cut', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 4.6, cy: 900 }); skyFill(ctx, 0); drawSun(ctx, 860, 300, 90, t, 1); drawHills(ctx, 960, 0); drawGround(ctx, 1000, 0);
  const s = backOut(clamp(lt / .5));
  // energy chain: sun -> plant -> person
  const g = ease(inv(.8, 1.8, lt)); plantSprout2(ctx, 300, 1130, 70 + g * 240);
  for (let i = 0; i < 6; i++) { const k = ((t * .5 + i / 6) % 1); const x = lerp(820, 340, k), y = lerp(380, 880, k); sparkle(ctx, x, y, 22, Math.sin(k * Math.PI)); }
  drawStick(ctx, C(YEL, { x: 650, y: 1235, s: 400, bob: Math.abs(Math.sin(t * 6)) * .01, arms: { L: [2.5, .3], R: [2.5, .3] }, face: { eyes: 'happy', mouth: 'grin' } }));
  ctx.save(); ctx.translate(480, 1150); ctx.scale(s, s); circle(ctx, 0, 0, 56); fillStroke(ctx, '#e0392f', 7); ctx.restore();
} });
function plantSprout2(ctx, x, y, h) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -h * .5, 0, -h); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#4fb43e'; ctx.stroke(); [[-1, .55], [1, .8]].forEach(([sd, k]) => { ctx.save(); ctx.translate(0, -h * k); ctx.rotate(sd * .9); ellipse(ctx, sd * 36, 0, 44, 18); fillStroke(ctx, '#5fd04a', 5); ctx.restore(); }); ctx.restore(); }
