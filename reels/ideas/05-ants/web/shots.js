// ---------- "What if every ant on Earth vanished?" ----------
const BLUE = { cols: PAL.blue, hat: 'none' }, RED = { cols: PAL.red, hat: 'none' }, YEL = { cols: PAL.yellow, hat: 'none' }, GRN = { cols: PAL.green, hat: 'none' };
const C = (base, extra) => Object.assign({}, base, extra);
function ant(ctx, x, y, s, ang, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); if (o.alpha != null) ctx.globalAlpha = o.alpha;
  const col = o.col || '#7a2f1c', lw = .07;
  for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const ph = Math.sin(t * 14 + i * 2 + (sd > 0 ? 1.5 : 0)) * .25; ctx.beginPath(); ctx.moveTo(-.1 + i * .22, 0); ctx.lineTo(-.1 + i * .22 + ph * .3, sd * .45); ctx.lineTo(-.1 + i * .22 + ph * .3 - .1, sd * .75); ctx.lineWidth = .06; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  ellipse(ctx, -.55, 0, .42, .3); fillStroke(ctx, col, lw); ellipse(ctx, -.05, 0, .26, .2); fillStroke(ctx, col, lw); circle(ctx, .42, 0, .27); fillStroke(ctx, col, lw);
  ctx.beginPath(); ctx.moveTo(.6, -.12); ctx.quadraticCurveTo(.9, -.35, 1.0, -.15); ctx.moveTo(.6, .12); ctx.quadraticCurveTo(.9, .35, 1.0, .15); ctx.lineWidth = .05; ctx.strokeStyle = INK; ctx.stroke();
  if (o.face) { circle(ctx, .5, -.1, .07); ctx.fillStyle = '#fff'; ctx.fill(); circle(ctx, .52, -.1, .035); ctx.fillStyle = INK; ctx.fill(); circle(ctx, .5, .1, .07); ctx.fillStyle = '#fff'; ctx.fill(); circle(ctx, .52, .1, .035); ctx.fillStyle = INK; ctx.fill(); }
  ctx.restore();
}
function sky(ctx, dry = 0) { skyFill(ctx, dry, '#52b0ee', '#d4f1fb'); }
function soilCut(ctx, topY, compact = false, t = 0) {
  const g = ctx.createLinearGradient(0, topY, 0, 1900); g.addColorStop(0, '#8a5a34'); g.addColorStop(1, '#4e2f1c'); ctx.fillStyle = g; ctx.fillRect(-700, topY, 2500, 2400);
  ctx.fillStyle = compact ? '#b29a6a' : '#5fbf48'; ctx.fillRect(-700, topY - 26, 2500, 40); ctx.fillStyle = INK; ctx.fillRect(-700, topY + 12, 2500, 5);
  const R = rng(9); for (let i = 0; i < 40; i++) { circle(ctx, R() * 1300 - 100, topY + 60 + R() * 900, 5 + R() * 11); ctx.fillStyle = 'rgba(40,20,10,.35)'; ctx.fill(); }
}
const TUN = [[[300, 0], [300, 190], [520, 280], [520, 470], [250, 560], [250, 740]], [[760, 0], [760, 220], [620, 330], [840, 460], [860, 700], [700, 800]]];
function tunnels(ctx, a = 1) { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = a; TUN.forEach(p => { for (const [w, c] of [[88, INK], [70, '#2a170d']]) { ctx.beginPath(); p.forEach(([x, y], i) => i ? ctx.lineTo(x, 1000 + y) : ctx.moveTo(x, 1000 + y)); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); } }); ctx.restore(); }
function plantSprout(ctx, x, y, h, wilt = 0, col = '#4fb43e') { ctx.save(); ctx.translate(x, y); ctx.rotate(wilt * .5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10 + wilt * 30, -h * .5, 0, -h); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = mix(col, '#9a8a3a', wilt); ctx.stroke(); [[-1, .55], [1, .8]].forEach(([sd, k]) => { ctx.save(); ctx.translate(0, -h * k); ctx.rotate(sd * (.9 + wilt * .8)); ellipse(ctx, sd * 36, 0, 44, 18); fillStroke(ctx, mix('#5fd04a', '#a89a44', wilt), 5); ctx.restore(); }); ctx.restore(); }
function march(ctx, t, y, n, x0, x1, s, dir = 1, col) { for (let i = 0; i < n; i++) { const k = ((t * .12 * dir + i / n) % 1 + 1) % 1; ant(ctx, lerp(x0, x1, k), y + Math.sin(k * 9 + i) * 10, s, dir > 0 ? 0 : Math.PI, t + i, { col }); } }
function pill(ctx, str, x, y, fill = '#ffe14d', size = 54, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width + 60; rrect(ctx, x - w / 2, y - size * .9, w, size * 1.8, size * .9); fillStroke(ctx, fill, 6); text(ctx, str, x, y + 2, size, INK, INK, 0); ctx.restore(); }

const SHOTS = [];
SHOTS.push({ start: 0, end: 2.0, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 2, cy: 1000 }); sky(ctx); drawHills(ctx, 960, 0); drawGround(ctx, 1000, 0);
  const gone = lt > 1.2; const k = inv(1.2, 1.7, lt);
  if (!gone) march(ctx, t, 1180, 7, -50, 1130, 62, 1);
  else for (let i = 0; i < 7; i++) { const x = lerp(-50, 1130, (i / 7 + t * .12 * 0) % 1) ; sparkle(ctx, 80 + i * 150, 1180, 40 * (1 - k), 1 - k); }
  drawStick(ctx, C(GRN, { x: 640, y: 1100, s: 380, headTilt: gone ? .15 : 0, arms: gone ? { L: [1.4, .9], R: [1.4, .9] } : { L: [.3, -.1], R: [.3, -.1] }, face: gone ? { eyes: 'wide', mouth: 'o', look: [-.5, .7], browUp: 1 } : { eyes: 'normal', mouth: 'smile', look: [-.2, .8] } }));
} });
SHOTS.push({ start: 2.0, end: 4.4, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.1, d: 2.4, cy: 1000 }); sky(ctx); drawHills(ctx, 900, 0); drawGround(ctx, 940, 0);
  const R = rng(4); for (let i = 0; i < 130; i++) { const k = ((R() + t * .06 * (R() < .5 ? 1 : -1) * (.5 + R())) % 1 + 1) % 1; const rows = 1 + Math.floor(R() * 8); ant(ctx, lerp(-100, 1200, k), 980 + (i % 11) * 62 + R() * 20, 26 + (i % 11) * 4, (i % 2 ? 0 : Math.PI), t + i, { alpha: clamp(lt * 3 - i / 130 * 2) }); }
  pill(ctx, '20 quadrillion ants', 540, 340, '#ffe14d', 64, ease(clamp(inv(.8, 1.2, lt))));
} });
SHOTS.push({ start: 4.4, end: 7.0, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 2.6, cy: 1000 }); sky(ctx); drawHills(ctx, 930, 0); drawGround(ctx, 970, 0);
  drawStick(ctx, C(BLUE, { x: 540, y: 1180, s: 400, arms: { L: [.5, -.15], R: [.5, -.15] }, face: { eyes: 'wide', mouth: 'o' } }));
  for (let i = 0; i < 46; i++) { const a = t * (.7 + (i % 5) * .08) + i * 2.4, rr = 170 + (i % 7) * 34, x = 540 + Math.cos(a) * rr * 1.5, y = 930 + Math.sin(a) * rr * .8 + 120; ant(ctx, x, y, 34, a + Math.PI / 2, t + i, { alpha: clamp(lt * 2.5 - i / 46) }); }
  pill(ctx, '2.5 million each', 540, 330, '#9be37c', 64, ease(clamp(inv(.4, .8, lt))));
} });
SHOTS.push({ start: 7.0, end: 10.0, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 3, cy: 1100 }); sky(ctx); drawGround(ctx, 600, 0); soilCut(ctx, 1000, false, t);
  plantSprout(ctx, 150, 986, 160 + Math.sin(t) * 6); plantSprout(ctx, 900, 986, 120);
  tunnels(ctx, ease(clamp(lt / .7)));
  TUN.forEach((p, pi) => { for (let i = 0; i < 3; i++) { const k = ((t * .2 + i / 3 + pi * .2) % 1); const n = p.length - 1, f = k * n, j = Math.min(n - 1, Math.floor(f)), u = f - j; const x = lerp(p[j][0], p[j + 1][0], u), y = 1000 + lerp(p[j][1], p[j + 1][1], u); const ang = Math.atan2(p[j + 1][1] - p[j][1], p[j + 1][0] - p[j][0]); ant(ctx, x, y, 34, ang, t + i); if (i === 0) { circle(ctx, x + Math.cos(ang) * 34 * 1.2, y + Math.sin(ang) * 34 * 1.2 - 14, 11); fillStroke(ctx, '#8a5a34', 4); } } });
} });
SHOTS.push({ start: 10.0, end: 12.7, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 2.7, cy: 1000 }); sky(ctx); drawHills(ctx, 940, 0); drawGround(ctx, 980, 0);
  const x = lerp(-120, 620, clamp(lt / 1.8)); ant(ctx, x, 1150, 150, 0, t, { face: true }); const sx = x + 150 * 1.2; ellipse(ctx, sx + 30, 1105, 52, 30, -.2); fillStroke(ctx, '#e8c04a', 7);
  const g = ease(inv(1.8, 2.6, lt)); if (lt > 1.8) { circle(ctx, 640, 1170, 20); ctx.fillStyle = '#4a2c1c'; ctx.fill(); plantSprout(ctx, 760, 1180, 60 + g * 330); if (g > .6) { const fl = clamp((g - .6) / .4); for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(760 + 20, 1180 - 60 - g * 330); ctx.rotate(i * TAU / 6); ellipse(ctx, 0, -36 * fl, 18 * fl, 34 * fl); fillStroke(ctx, '#ff7aa8', 5); ctx.restore(); } circle(ctx, 780, 1180 - 60 - g * 330, 20 * fl); fillStroke(ctx, '#ffd23a', 5); } }
} });
SHOTS.push({ start: 12.7, end: 15.7, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.08, d: 3, cy: 1000 }); sky(ctx); drawHills(ctx, 940, 0); drawGround(ctx, 980, 0);
  // caterpillar pest chased by ants
  const cx = lerp(880, 300, clamp(lt / 2.6)); for (let i = 0; i < 5; i++) { circle(ctx, cx + i * 50, 1150 - Math.abs(Math.sin(t * 6 + i)) * 12, 34); fillStroke(ctx, i === 0 ? '#9be37c' : '#6fcb55', 6); } circle(ctx, cx - 10, 1140, 8); ctx.fillStyle = INK; ctx.fill();
  for (let i = 0; i < 4; i++) ant(ctx, cx + 340 + i * 70, 1190 + (i % 2) * 22, 56, Math.PI, t + i);
  // dead beetle carried away
  ellipse(ctx, 220 - lt * 20, 1240, 50, 34); fillStroke(ctx, '#2a2a3a', 6); for (let i = 0; i < 3; i++) ant(ctx, 120 - lt * 20 + i * 60, 1275, 44, 0, t + i);
  if (lt > 2.2) sparkle(ctx, 540, 1000, 40, clamp((lt - 2.2) / .3));
} });
SHOTS.push({ start: 15.7, end: 19.3, tr: 'whip', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.07, d: 3.6, cy: 1100 }); sky(ctx, ease(clamp(lt / 3)) * .7); drawGround(ctx, 600, 0.6); soilCut(ctx, 1000, true, t);
  const w = ease(clamp(lt / 3)); plantSprout(ctx, 150, 986, 160, w); plantSprout(ctx, 900, 986, 120, w);
  // compact soil: cracks, no tunnels
  ctx.save(); ctx.globalAlpha = .6; drawCracks(ctx, 0, 1040, 1080, 1500, .8, 4); ctx.restore();
  for (let i = 0; i < 4; i++) { const x = 360 + i * 90; for (let j = 0; j < 4; j++) { circle(ctx, x + j * 30, 960 - ((lt * 15 + j * 6) % 10), 22); fillStroke(ctx, j % 2 ? '#9be37c' : '#6fcb55', 5); } }
  pill(ctx, 'hard soil, more pests', 540, 1560, '#ffb27a', 46, ease(clamp(inv(1.0, 1.4, lt))));
} });
SHOTS.push({ start: 19.3, end: 21.7, tr: 'cut', draw(ctx, lt, t) {
  camTo(ctx, lt, { z0: 1, z1: 1.1, d: 2.4, cy: 900 }); sky(ctx); drawHills(ctx, 1000, 0); drawGround(ctx, 1040, 0);
  const p = backOut(clamp(lt / .4)); ant(ctx, 520, 940, 280 * p, 0, t * .3, { face: true }); ellipse(ctx, 900, 840, 90, 52, -.2); fillStroke(ctx, '#e8c04a', 8);
  if (lt > .6) { sparkle(ctx, 300, 720, 50, 1); sparkle(ctx, 800, 640, 40, 1); }
} });
