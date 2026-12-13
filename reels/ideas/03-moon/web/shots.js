// ---------- "What if the Moon vanished tonight?" ----------
const BLUE = { cols: PAL.blue, hat: 'none' }, RED = { cols: PAL.red, hat: 'none' }, YEL = { cols: PAL.yellow, hat: 'none' }, GRN = { cols: PAL.green, hat: 'none' };
const C = (base, extra) => Object.assign({}, base, extra);
function moon(ctx, x, y, r, glow = 1, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createRadialGradient(x, y, r * .8, x, y, r * 3); g.addColorStop(0, `rgba(255,248,210,${.45 * glow})`); g.addColorStop(1, 'rgba(255,248,210,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  circle(ctx, x, y, r); fillStroke(ctx, '#f6f1d8', r * .035);
  [[-.3, -.2, .22], [.28, .1, .28], [-.1, .38, .16], [.1, -.42, .14]].forEach(([cx, cy, cr]) => { circle(ctx, x + cx * r, y + cy * r, cr * r); ctx.fillStyle = '#d8d2b4'; ctx.fill(); });
  ctx.save(); circle(ctx, x, y, r); ctx.clip(); ctx.fillStyle = 'rgba(80,70,110,.2)'; circle(ctx, x - r * .55, y, r * 1.05); ctx.arc(x, y, r, 0, TAU, true); ctx.fill(); ctx.restore();
  ctx.restore();
}
function stars(ctx, t, n = 60, seed = 3, a = 1) {
  const R = rng(seed); for (let i = 0; i < n; i++) { const x = R() * 1400 - 150, y = R() * 1100, tw = .5 + .5 * Math.sin(t * 3 + i); circle(ctx, x, y, 1.5 + R() * 3 * tw); ctx.fillStyle = `rgba(255,255,255,${(.5 + .4 * tw) * a})`; ctx.fill(); }
}
function nightSky(ctx, dark) { // dark 0 = moonlit, 1 = pitch black
  const g = ctx.createLinearGradient(0, -200, 0, 1100); g.addColorStop(0, mix('#1c2a5c', '#04050c', dark)); g.addColorStop(1, mix('#4a5a9a', '#0a0c1a', dark)); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3300);
}
function nightGround(ctx, y, dark) {
  ctx.beginPath(); ctx.moveTo(-700, y + 40); for (let x = -700; x <= 1800; x += 40) ctx.lineTo(x, y - Math.sin(x * .004 + 1) * 40 - Math.sin(x * .012) * 14); ctx.lineTo(1800, 2200); ctx.lineTo(-700, 2200); ctx.closePath(); fillStroke(ctx, mix('#2d3f5e', '#06080f', dark), 6, mix('#101828', '#04050a', dark));
}
function question(ctx, x, y, s, a = 1, rot = 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); text(ctx, '?', 0, 0, s, '#ffe14d', INK, s * .14, 'Poppins', 700); ctx.restore(); }
function fish(ctx, x, y, s, dir, col, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
  ctx.beginPath(); ctx.moveTo(-.5, 0); ctx.lineTo(-.85, -.28 + Math.sin(t * 9) * .06); ctx.lineTo(-.85, .28 + Math.sin(t * 9) * .06); ctx.closePath(); fillStroke(ctx, col, .05);
  ellipse(ctx, 0, 0, .55, .32); fillStroke(ctx, col, .05); circle(ctx, .3, -.06, .09); ctx.fillStyle = '#fff'; ctx.fill(); circle(ctx, .32, -.06, .04); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
}

const SHOTS = [];
// 1 — hook: the Moon pops out of the sky
SHOTS.push({ start: 0, end: 2.3, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 2.3, cy: 900 });
  nightSky(ctx, 0); stars(ctx, t, 70, 3);
  const gone = ease(inv(1.15, 1.45, lt)); moon(ctx, 540, 560, 190 * (1 - gone * .9), 1 - gone, 1 - gone);
  if (lt > 1.15 && lt < 1.7) { const k = inv(1.15, 1.7, lt); burst(ctx, 540, 560, 260 * k, 12, '#fff2a0', 4); for (let i = 0; i < 8; i++) puff(ctx, 540 + Math.cos(i) * 220 * k, 560 + Math.sin(i) * 220 * k, 40, t, '#f6f1d8', i + 1, 1 - k); }
  nightGround(ctx, 1130, gone * .5);
  const up = lt < 1.2;
  drawStick(ctx, C(BLUE, { x: 540, y: 1235, s: 420, headTilt: up ? -.1 : .06, arms: { L: [.3, -.1], R: lt > 1.4 ? [2.6, .4] : [.3, -.1] }, face: up ? { eyes: 'normal', mouth: 'smile', look: [0, -1] } : { eyes: 'wide', mouth: 'o', look: [0, -1], browUp: 1 } }));
} });
// 2 — the night sky goes dark
SHOTS.push({ start: 2.3, end: 4.8, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 2.5, cy: 1000 });
  const dark = ease(inv(.6, 2.2, lt));
  nightSky(ctx, dark); stars(ctx, t, 70, 3, 1 - dark * .3); const ma = 1 - ease(inv(.2, .8, lt)); moon(ctx, 760, 420, 90, ma * .8, ma * .35);
  nightGround(ctx, 1130, dark);
  // fence silhouette
  for (let i = 0; i < 9; i++) { rrect(ctx, 80 + i * 110, 1060, 26, 110, 6); ctx.fillStyle = mix('#1c2742', '#05060c', dark); ctx.fill(); }
  const sil = dark > .55 ? mix('#0a0d18', '#05060c', dark) : null;
  drawStick(ctx, C(BLUE, { x: 330 + Math.sin(t * 2) * 6 * dark, y: 1240, s: 420, sil, eyesGlow: true, arms: { L: [1.2, -.2], R: [1.0, -.3] }, headTilt: Math.sin(t * 3) * .05, face: { eyes: 'wide', mouth: 'o', look: [.5, 0] } }));
  if (dark > .75) { const bl = lt % 1.4 < .12 ? 1 : 0; }
} });
// 3 — tides shrink
SHOTS.push({ start: 4.8, end: 9.2, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 4.4, cy: 1050 });
  skyFill(ctx, .1, '#46a8e8', '#cdeefb'); drawSun(ctx, 860, 300, 70, t, .8);
  const shift = lerp(170, -110, ease(inv(1.2, 3.4, lt))); // sand rises as the tide drops
  drawSea(ctx, 900, t, 1200, ['#7fd3e0', '#25a7cc', '#0d7fa6']);
  ctx.save(); ctx.translate(0, shift); ctx.beginPath(); ctx.moveTo(-700, 2400); ctx.lineTo(-700, 1160); ctx.lineTo(500, 1060); ctx.quadraticCurveTo(900, 1010, 1300, 940); ctx.lineTo(1300, 2400); ctx.closePath(); fillStroke(ctx, '#f0dca0', 6);
  ctx.beginPath(); ctx.moveTo(-700, 1180); ctx.lineTo(500, 1080); ctx.quadraticCurveTo(900, 1030, 1300, 960); ctx.lineTo(1300, 1010); ctx.lineTo(500, 1130); ctx.lineTo(-700, 1230); ctx.closePath(); ctx.fillStyle = 'rgba(200,170,110,.35)'; ctx.fill(); ctx.restore();
  // tide pole with marks (water-line marker follows the sand edge)
  line(ctx, 800, 700, 800, 1300, 22, INK); line(ctx, 800, 700, 800, 1300, 12, '#e8c04a'); for (let i = 0; i < 9; i++) line(ctx, 780, 740 + i * 66, 820, 740 + i * 66, 7, INK);
  const lv = 1030 + shift - 10; ctx.beginPath(); ctx.moveTo(860, lv); ctx.lineTo(920, lv - 26); ctx.lineTo(920, lv + 26); ctx.closePath(); fillStroke(ctx, '#e0392f', 5);
  // ghost moon crossed out
  ctx.save(); ctx.globalAlpha = .55; circle(ctx, 200, 300, 70); ctx.setLineDash([14, 12]); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); line(ctx, 150, 250, 250, 350, 9, '#e0392f');
  drawStick(ctx, C(YEL, { x: 330, y: 1095 + lerp(170, -110, ease(inv(1.2, 3.4, lt))), s: 320, arms: { L: [.3, -.1], R: [.3, -.1] }, face: { eyes: lt > 2 ? 'wide' : 'normal', mouth: lt > 2 ? 'o' : 'smile', look: [.8, .2] } }));
} });
// 4 — sea animals get confused
SHOTS.push({ start: 9.2, end: 13.3, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 4.1, cy: 1000 });
  const g = ctx.createLinearGradient(0, -200, 0, 1900); g.addColorStop(0, '#2fa6d8'); g.addColorStop(1, '#0b3f78'); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3300);
  for (let i = 0; i < 4; i++) { const x = 100 + i * 290; ctx.save(); ctx.globalAlpha = .12; ctx.beginPath(); ctx.moveTo(x, -100); ctx.lineTo(x + 120, -100); ctx.lineTo(x + 360, 1300); ctx.lineTo(x + 200, 1300); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); }
  const mA = 1 - ease(inv(.3, 1.0, lt)); moon(ctx, 840, 240, 80, mA, .2 + mA * .6);
  ctx.fillStyle = '#d9b86a'; ctx.beginPath(); ctx.moveTo(-700, 2200); ctx.lineTo(-700, 1180); for (let x = -700; x <= 1800; x += 60) ctx.lineTo(x, 1180 + Math.sin(x * .01) * 30); ctx.lineTo(1800, 2200); ctx.closePath(); fillStroke(ctx, '#d9b86a', 6);
  for (const [x, c] of [[150, '#ff7aa8'], [330, '#ffb52e'], [820, '#ff7aa8'], [980, '#ffb52e']]) { for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * 22, 1190); ctx.quadraticCurveTo(x + i * 40, 1090, x + i * 26 + Math.sin(t * 2 + i) * 8, 1040); ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = c; ctx.stroke(); } }
  const cols = ['#ffb52e', '#ff7aa8', '#7be0a0', '#c98bff', '#ff8f5a'];
  for (let i = 0; i < 5; i++) { const a = t * (1.1 + i * .15) + i * 1.3, rr = 160 + i * 36; const fx = 540 + Math.cos(a) * rr * 1.4, fy = 640 + Math.sin(a * 1.3) * rr * .6 + i * 40; const vx = -Math.sin(a) * 1.4; const confused = lt > 1.5; fish(ctx, fx, fy, 74, (confused ? Math.sign(Math.sin(t * 3 + i)) || 1 : Math.sign(vx) || 1), cols[i], t + i); if (confused) question(ctx, fx, fy - 70, 54, clamp((lt - 1.5) / .3), Math.sin(t * 5 + i) * .25); }
  // bubbles
  for (let i = 0; i < 14; i++) { const k = ((t * .25 + i * .13) % 1); circle(ctx, 60 + i * 75 + Math.sin(t * 2 + i) * 14, 1170 - k * 1100, 8 + (i % 4) * 4); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.stroke(); }
} });
// 5 — Earth's tilt wobbles
SHOTS.push({ start: 13.3, end: 17.5, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 4.2, cy: 800 });
  const g = ctx.createLinearGradient(0, -200, 0, 1900); g.addColorStop(0, '#0f1a3d'); g.addColorStop(1, '#2a2468'); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3300); stars(ctx, t, 50, 8);
  const amp = lerp(.04, .75, ease(inv(1.2, 4, lt))), ang = .41 + Math.sin(lt * 2.6) * amp;
  drawEarth(ctx, 540, 820, 270, 0, t);
  ctx.save(); ctx.translate(540, 820); ctx.rotate(ang); line(ctx, 0, -400, 0, 400, 18, INK); line(ctx, 0, -400, 0, 400, 9, '#ffe14d'); circle(ctx, 0, -400, 20); fillStroke(ctx, '#ff7aa8', 5); circle(ctx, 0, 400, 20); fillStroke(ctx, '#ff7aa8', 5); ctx.restore();
  // faint guide: where the axis used to be
  ctx.save(); ctx.globalAlpha = .45; ctx.translate(540, 820); ctx.rotate(.41); ctx.setLineDash([16, 14]); ctx.beginPath(); ctx.moveTo(0, -460); ctx.lineTo(0, 460); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
  // time passing: tick marks (millions of years)
  for (let i = 0; i < 6; i++) { const on = lt > .5 + i * .6; circle(ctx, 190 + i * 140, 1210, 12); fillStroke(ctx, on ? '#7fd3ff' : 'rgba(255,255,255,.2)', 4, 'rgba(255,255,255,.5)'); }
} });
// 6 — seasons get stranger
SHOTS.push({ start: 17.5, end: 20.4, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.06, d: 2.9, cy: 900 });
  ctx.fillStyle = '#f4efe3'; ctx.fillRect(-700, -700, 2500, 3300);
  const R = rng(11);
  const kinds = [['#cfe8ff', 'snow'], ['#ffd96a', 'sun'], ['#ffb27a', 'leaf'], ['#bff0a8', 'flower']];
  for (let i = 0; i < 4; i++) {
    const x = 90 + (i % 2) * 450, y = 230 + Math.floor(i / 2) * 470, step = Math.floor(lt * 4.5 + i * 3 + (lt > 1.5 ? R() * 4 * i : 0));
    const k = kinds[(step * (i % 2 ? 3 : 5) + i) % 4], pop = backOut(clamp((lt * 4.5 % 1) * 4));
    ctx.save(); ctx.translate(x + 220, y + 220); ctx.scale(.9 + pop * .1, .9 + pop * .1); rrect(ctx, -220, -220, 440, 440, 48); fillStroke(ctx, k[0], 8);
    if (k[1] === 'sun') { sunDry(ctx, 0, 0, 80, t, 1); } else if (k[1] === 'snow') { for (let j = 0; j < 3; j++) { ctx.save(); ctx.rotate(j * Math.PI / 3 + t); line(ctx, -90, 0, 90, 0, 14, '#fff'); line(ctx, -90, 0, 90, 0, 6, '#7fb8e8'); ctx.restore(); } }
    else if (k[1] === 'leaf') { ctx.rotate(-.5); ellipse(ctx, 0, 0, 80, 130); fillStroke(ctx, '#e0752a', 8); line(ctx, 0, -130, 0, 130, 6, '#8a3a10'); }
    else { for (let j = 0; j < 6; j++) { ctx.save(); ctx.rotate(j * TAU / 6); ellipse(ctx, 0, -70, 34, 56); fillStroke(ctx, '#ff7aa8', 6); ctx.restore(); } circle(ctx, 0, 0, 36); fillStroke(ctx, '#ffd23a', 6); }
    ctx.restore();
  }
  drawStick(ctx, C(RED, { x: 540, y: 1235, s: 330, arms: { L: [.5, -.4], R: [.5, -.4] }, headTilt: Math.sin(t * 5) * .06, face: { eyes: 'spiral', mouth: 'o' }, t }));
} });
// 7 — the quiet stabilizer: Moon back
SHOTS.push({ start: 20.4, end: 22.5, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 2.1, cy: 900 });
  nightSky(ctx, 0); stars(ctx, t, 70, 3);
  const mp = backOut(clamp(lt / .5)); moon(ctx, 540, 520, 200 * mp, 1, clamp(lt / .3));
  nightGround(ctx, 1130, 0);
  drawStick(ctx, C(BLUE, { x: 540, y: 1235, s: 420, bob: Math.abs(Math.sin(t * 6)) * .012, arms: { L: [2.6, .3], R: [2.6, .3] }, face: { eyes: 'happy', mouth: 'grin' } }));
  if (lt > .3 && lt < .9) sparkle(ctx, 700, 400, 60 * (1 - (lt - .3) / .6), 1);
} });
// 8 — Earth's steady partner
SHOTS.push({ start: 22.5, end: 25.1, tr: 'cut', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 2.6, cy: 820 });
  const g = ctx.createLinearGradient(0, -200, 0, 1900); g.addColorStop(0, '#0f1a3d'); g.addColorStop(1, '#2a2468'); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3300); stars(ctx, t, 50, 8);
  drawEarth(ctx, 540, 820, 240, 0, t);
  ctx.save(); ctx.translate(540, 820); ctx.rotate(.41); line(ctx, 0, -360, 0, 360, 16, INK); line(ctx, 0, -360, 0, 360, 8, '#ffe14d'); ctx.restore();
  ctx.save(); ctx.translate(540, 820); ctx.scale(1, .32); circle(ctx, 0, 0, 470); ctx.setLineDash([16, 14]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.stroke(); ctx.restore();
  const a = t * 1.1; const mx = 540 + Math.cos(a) * 470, my = 820 + Math.sin(a) * 150; moon(ctx, mx, my, 62, .6, 1);
  const k = clamp(inv(1.0, 1.6, lt)); if (k > 0) { ctx.save(); ctx.translate(540, 1130); ctx.scale(backOut(k), backOut(k)); circle(ctx, 0, 0, 70); fillStroke(ctx, '#3fb85c', 8); ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-8, 24); ctx.lineTo(34, -26); ctx.lineWidth = 18; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
} });
