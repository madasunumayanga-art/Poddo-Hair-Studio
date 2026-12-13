// ---------- props for the "no rain" reel ----------
const GRASS = ['#74cc50', '#4fa83c'], DUST = ['#e3bb68', '#c99448'];
const gmix = (a, b, k) => mix(a, b, clamp(k));
function skyFill(ctx, dry = 0, top, bot) {
  const t0 = top || gmix('#3ea6ee', '#e6944a', dry), b0 = bot || gmix('#c9ecfb', '#fde2ae', dry);
  const g = ctx.createLinearGradient(0, -200, 0, 1100); g.addColorStop(0, t0); g.addColorStop(1, b0);
  ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3300);
}
function stormCloud(ctx, x, y, s, seed = 1, a = 1, col = '#7f8fa8') {
  ctx.save(); ctx.globalAlpha = a;
  cloudShape(ctx, x, y, s, seed); ctx.lineWidth = Math.max(3, s * .05); ctx.strokeStyle = '#3d4658'; ctx.stroke();
  cloudShape(ctx, x, y, s, seed); ctx.fillStyle = col; ctx.fill();
  ctx.save(); cloudShape(ctx, x, y, s, seed); ctx.clip(); ctx.fillStyle = 'rgba(30,40,70,.28)'; ctx.fillRect(x - 1.5 * s, y + .05 * s, 3 * s, .6 * s); ctx.restore();
  ctx.restore();
}
function rainFall(ctx, t, x0, x1, y0, y1, a = 1, n = 80, seed = 9, col = '#8fcff5') {
  if (a <= 0) return; const R = rng(seed); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 5;
  for (let i = 0; i < n; i++) {
    const px = x0 + R() * (x1 - x0), sp = 1100 + R() * 500, ph = R(), len = 30 + R() * 22, H0 = y1 - y0;
    const y = y0 + (((t * sp + ph * H0) % H0)), x = px - (y - y0) * .12;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * .12, y + len); ctx.stroke();
  }
  ctx.restore();
}
function drawGround(ctx, y, dry = 0, o = {}) {
  const g = ctx.createLinearGradient(0, y, 0, y + 900);
  g.addColorStop(0, gmix(GRASS[0], DUST[0], dry)); g.addColorStop(1, gmix(GRASS[1], DUST[1], dry));
  ctx.fillStyle = g; ctx.fillRect(-700, y, 2500, 1900);
  ctx.fillStyle = INK; ctx.fillRect(-700, y - 3, 2500, 6);
  // grass tufts fade with dry
  if (dry < .9) { const R = rng(21); ctx.strokeStyle = gmix('#3c8c34', '#a8793a', dry); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.globalAlpha = 1 - dry;
    for (let i = 0; i < 40; i++) { const x = -300 + R() * 1700, yy = y + 30 + R() * 700; const h = 14 + R() * 14; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x - 5, yy - h); ctx.moveTo(x, yy); ctx.lineTo(x + 5, yy - h); ctx.stroke(); }
    ctx.globalAlpha = 1; }
  if (dry > .15) drawCracks(ctx, o.x0 ?? -200, y + 40, o.x1 ?? 1300, o.y1 ?? y + 700, clamp((dry - .15) / .85), o.seed || 5);
}
function drawCracks(ctx, x0, y0, x1, y1, amt, seed = 5) {
  const R = rng(seed), n = 26; ctx.save(); ctx.strokeStyle = '#7a4a22'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    let x = lerp(x0, x1, R()), y = lerp(y0, y1, R()); const L = 4 + Math.floor(R() * 5), sc = .6 + (y - y0) / (y1 - y0 + 1) * 1.2;
    const k = clamp(amt * n - i, 0, 1); if (k <= 0) continue;
    ctx.lineWidth = 3 * sc; ctx.beginPath(); ctx.moveTo(x, y);
    const segs = Math.max(1, Math.round(L * k));
    for (let j = 0; j < segs; j++) { x += (R() - .5) * 90 * sc; y += (R() - .3) * 50 * sc; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.restore();
}
function drawHills(ctx, y, dry = 0, o = {}) {
  const layers = [[.5, 0, '#8fd078', '#d8b06a'], [.8, 1, '#6fbd5a', '#c99a55']];
  layers.forEach(([amp, k, g, d], li) => {
    ctx.beginPath(); ctx.moveTo(-700, y + 200);
    for (let x = -700; x <= 1800; x += 40) ctx.lineTo(x, y - 60 - li * 30 - Math.sin(x * .004 + li * 2 + (o.ph || 0)) * 70 * amp - Math.sin(x * .011 + li) * 22);
    ctx.lineTo(1800, y + 200); ctx.closePath(); ctx.fillStyle = gmix(g, d, dry); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.55)'; ctx.stroke();
  });
}
function flame(ctx, x, y, s, t, seed = 1) {
  const f = 1 + Math.sin(t * 14 + seed * 3) * .12 + Math.sin(t * 23 + seed) * .06, w = s * .5, h = s * f;
  const p = (sc, fill, lw) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - w * sc * 1.3, y - h * sc * .3, x - w * sc * .6, y - h * sc * .75, x + Math.sin(t * 9 + seed) * w * .25, y - h * sc); ctx.bezierCurveTo(x + w * sc * .5, y - h * sc * .65, x + w * sc * 1.3, y - h * sc * .3, x, y); ctx.closePath(); fillStroke(ctx, fill, lw); };
  p(1, '#ff6a1a', s * .05); p(.62, '#ffb52e', 0); p(.32, '#fff2a0', 0);
}
function drawTree(ctx, x, base, s, dry = 0, o = {}) {
  const sw = Math.sin((o.t || 0) * 1.7 + x) * .02 * (1 - dry * .5);
  // trunk
  ctx.beginPath(); ctx.moveTo(x - .07 * s, base); ctx.lineTo(x - .045 * s, base - .62 * s); ctx.lineTo(x + .045 * s, base - .62 * s); ctx.lineTo(x + .07 * s, base); ctx.closePath(); fillStroke(ctx, gmix('#8a5a2c', '#5e4630', dry), s * .018);
  const leaf = o.burnt ? '#2b2224' : gmix('#52b043', '#a8883e', dry * 1.6), leaf2 = o.burnt ? '#3a2e30' : gmix('#6fcb55', '#c6a24c', dry * 1.6);
  const a = clamp(1 - Math.max(0, dry - .55) * 2.2); // canopy thins and falls
  if (a > .02) {
    ctx.save(); ctx.translate(x, base - .62 * s); ctx.rotate(sw); ctx.globalAlpha = o.burnt ? .9 : 1;
    const bl = [[0, -.2, .3], [-.22, -.05, .22], [.22, -.05, .22], [-.08, -.34, .22], [.12, -.3, .2]];
    bl.forEach(([bx, by, br], i) => { circle(ctx, bx * s, by * s, br * s * (.55 + .45 * a)); fillStroke(ctx, i % 2 ? leaf2 : leaf, s * .018); });
    ctx.restore();
  } else { // bare branches
    ctx.strokeStyle = gmix('#8a5a2c', '#5e4630', dry); ctx.lineWidth = s * .03; ctx.lineCap = 'round';
    [[-.3, -.25], [.3, -.28], [-.15, -.42], [.18, -.46]].forEach(([bx, by]) => { ctx.beginPath(); ctx.moveTo(x, base - .55 * s); ctx.lineTo(x + bx * s, base - .55 * s + by * s); ctx.stroke(); });
  }
}
function drawEarth(ctx, x, y, r, dry, t) {
  ctx.save(); circle(ctx, x, y, r); ctx.clip();
  const g = ctx.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); g.addColorStop(0, gmix('#5ec8f4', '#d0a060', dry)); g.addColorStop(1, gmix('#1f78c8', '#a8743a', dry)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  const land = [[-.55, -.3, .32], [-.4, .1, .26], [.1, -.4, .3], [.25, .05, .34], [.5, .4, .22], [-.1, .5, .2], [.62, -.2, .2]];
  const off = (t * 40) % (r * 2.6);
  for (let rep = -1; rep <= 1; rep++) land.forEach(([lx, ly, lr], i) => { const px = x + lx * r + off + rep * r * 2.6; circle(ctx, px, y + ly * r, lr * r); ctx.fillStyle = gmix('#58b84a', '#b98840', dry); ctx.fill(); circle(ctx, px + lr * r * .35, y + ly * r + lr * r * .25, lr * r * .55); ctx.fillStyle = gmix('#3f9a3a', '#9a6a30', dry); ctx.fill(); });
  ctx.fillStyle = 'rgba(20,10,50,.22)'; circle(ctx, x + r * .45, y + r * .1, r * 1.05); ctx.arc(x, y, r, 0, TAU, true); ctx.fill();
  ctx.restore();
  circle(ctx, x, y, r); fillStroke(ctx, null, r * .028);
}
function arrowArc(ctx, cx, cy, r, a0, a1, col, lw) {
  ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke();
  const x = cx + Math.cos(a1) * r, y = cy + Math.sin(a1) * r, tx = -Math.sin(a1), ty = Math.cos(a1), nx = Math.cos(a1), ny = Math.sin(a1), h = lw * 2.2;
  ctx.beginPath(); ctx.moveTo(x + tx * h * 1.1, y + ty * h * 1.1); ctx.lineTo(x + nx * h, y + ny * h); ctx.lineTo(x - nx * h, y - ny * h); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function mountain(ctx, x, base, w, h, snow = 1, dry = 0) {
  ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.lineTo(x - w * .06, base - h); ctx.lineTo(x + w * .08, base - h * .96); ctx.lineTo(x + w / 2, base); ctx.closePath(); fillStroke(ctx, gmix('#8f8a9c', '#9c7e62', dry), 7);
  ctx.save(); ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.lineTo(x - w * .06, base - h); ctx.lineTo(x + w * .08, base - h * .96); ctx.lineTo(x + w / 2, base); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(30,20,50,.2)'; ctx.fillRect(x + w * .02, base - h, w, h);
  if (snow > .02) { const sy = base - h + h * .5 * snow; ctx.beginPath(); ctx.moveTo(x - w * .4, sy + 40); for (let i = 0; i <= 8; i++) ctx.lineTo(x - w * .4 + i * w * .1, sy + (i % 2 ? -26 : 34) * snow + 20); ctx.lineTo(x + w * .4, sy + 40); ctx.lineTo(x + w * .4, base - h - 30); ctx.lineTo(x - w * .4, base - h - 30); ctx.closePath(); ctx.fillStyle = '#f4f9ff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#a8c4e0'; ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.lineTo(x - w * .06, base - h); ctx.lineTo(x + w * .08, base - h * .96); ctx.lineTo(x + w / 2, base); ctx.closePath(); fillStroke(ctx, null, 7);
}
function crop(ctx, x, y, s, dry, t, seed = 1) {
  const sway = Math.sin(t * 2 + seed) * .04 * (1 - dry), droop = dry * .7;
  const col = gmix('#4fb43e', '#b08a3a', dry * 1.2);
  ctx.save(); ctx.translate(x, y);
  for (let i = -1; i <= 1; i++) {
    const a = i * .22 + sway + droop * (i || .6) * .7;
    ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-s * .03, 0); ctx.quadraticCurveTo(-s * .06 + droop * s * .1, -s * .5, 0, -s * (1 - dry * .45)); ctx.quadraticCurveTo(s * .06 + droop * s * .1, -s * .5, s * .03, 0); ctx.closePath(); fillStroke(ctx, col, s * .02);
    if (i === 0) { ellipse(ctx, 0, -s * (1 - dry * .45), s * .06, s * .13, 0); fillStroke(ctx, gmix('#f0c64a', '#8c6a2a', dry), s * .016); }
    ctx.restore();
  }
  ctx.restore();
}
function umbrella(ctx, hx, hy, open = 1, col = '#e0392f') {
  line(ctx, hx, hy + .02, hx, hy - .24, .014);
  if (open < .08) return;
  const R = .38 * open; ctx.beginPath(); ctx.moveTo(hx - R, hy - .22); ctx.quadraticCurveTo(hx - R, hy - .5, hx, hy - .52); ctx.quadraticCurveTo(hx + R, hy - .5, hx + R, hy - .22);
  for (let i = 0; i < 3; i++) { const x1 = hx + R - (i + 1) * (2 * R / 3); ctx.quadraticCurveTo(x1 + R / 3, hy - .17, x1, hy - .22); }
  ctx.closePath(); fillStroke(ctx, col, .016);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(hx - R * .15, hy - .6, R * .3, .5); ctx.fillStyle = 'rgba(30,0,20,.2)'; ctx.fillRect(hx + R * .35, hy - .6, R, .5); ctx.restore();
}
function palm(ctx, x, base, s, t = 0) {
  ctx.beginPath(); ctx.moveTo(x - .05 * s, base); ctx.quadraticCurveTo(x + .06 * s, base - .45 * s, x + .02 * s, base - .9 * s); ctx.lineTo(x + .08 * s, base - .9 * s); ctx.quadraticCurveTo(x + .13 * s, base - .45 * s, x + .05 * s, base); ctx.closePath(); fillStroke(ctx, '#a86f38', s * .018);
  const tx = x + .05 * s, ty = base - .9 * s;
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .55 + Math.sin(t * 2 + i) * .04; ctx.save(); ctx.translate(tx, ty); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-s * .12, -s * .3, 0, -s * .5); ctx.quadraticCurveTo(s * .12, -s * .3, 0, 0); fillStroke(ctx, i % 2 ? '#3fae4c' : '#52c35a', s * .014); ctx.restore(); }
  circle(ctx, tx - s * .03, ty + s * .03, s * .04); fillStroke(ctx, '#7a4a22', s * .012);
}
function building(ctx, x, base, w, h, col, lit = 0, seed = 1) {
  rrect(ctx, x - w / 2, base - h, w, h, 6); fillStroke(ctx, col, 6);
  ctx.save(); rrect(ctx, x - w / 2, base - h, w, h, 6); ctx.clip(); ctx.fillStyle = 'rgba(20,10,40,.2)'; ctx.fillRect(x + w * .15, base - h, w, h); ctx.restore();
  const R = rng(seed); const cols = Math.max(2, Math.floor(w / 46)), rows = Math.floor((h - 40) / 56);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const on = R() < lit; rrect(ctx, x - w / 2 + 18 + i * ((w - 36) / cols), base - h + 24 + j * 56, (w - 36) / cols - 10, 34, 4); ctx.fillStyle = on ? '#ffe27a' : '#a9d4ee'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
}
function coin(ctx, x, y, r, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(Math.cos(rot) * .5 + .55, 1); circle(ctx, 0, 0, r); fillStroke(ctx, '#ffd23a', r * .14); text(ctx, '$', 0, r * .05, r * 1.2, '#b8860b', INK, 0, 'Poppins', 700); ctx.restore();
}
function waterTank(ctx, x, y, w, h, level, t) {
  // legs
  line(ctx, x - w * .4, y, x - w * .4, y + 90, 14); line(ctx, x + w * .4, y, x + w * .4, y + 90, 14);
  rrect(ctx, x - w / 2, y - h, w, h, 30); ctx.fillStyle = 'rgba(190,230,250,.55)'; ctx.fill();
  if (level > .01) { ctx.save(); rrect(ctx, x - w / 2, y - h, w, h, 30); ctx.clip(); const wy = y - h * level; ctx.beginPath(); ctx.moveTo(x - w / 2 - 10, y + 10); ctx.lineTo(x - w / 2 - 10, wy); for (let i = 0; i <= 10; i++) ctx.lineTo(x - w / 2 + i * w / 10, wy + Math.sin(t * 3 + i) * 6); ctx.lineTo(x + w / 2 + 10, y + 10); ctx.closePath(); ctx.fillStyle = '#2f9fe0'; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x - w * .35, wy, w * .1, h); ctx.restore(); }
  rrect(ctx, x - w / 2, y - h, w, h, 30); fillStroke(ctx, null, 8);
  ctx.beginPath(); ctx.moveTo(x - w * .38, y - h * .88); ctx.lineTo(x - w * .38, y - h * .35); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke();
  // tap
  rrect(ctx, x + w / 2 - 6, y - 70, 64, 26, 8); fillStroke(ctx, '#9aa3ae', 6); rrect(ctx, x + w / 2 + 34, y - 52, 24, 40, 8); fillStroke(ctx, '#9aa3ae', 6);
}
function vapor(ctx, x, y, h, t, seed = 1, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); for (let i = 0; i <= 24; i++) { const k = i / 24; const px = x + Math.sin(k * 7 + t * 2 + seed) * (16 + k * 18), py = y - k * h; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.restore();
}
function glassWater(ctx, x, y, s, fill = 1) { // small drinking glass in local px
  ctx.beginPath(); ctx.moveTo(x - s * .5, y - s); ctx.lineTo(x - s * .38, y); ctx.lineTo(x + s * .38, y); ctx.lineTo(x + s * .5, y - s); ctx.closePath(); ctx.fillStyle = 'rgba(200,235,250,.6)'; ctx.fill();
  if (fill > 0) { ctx.beginPath(); ctx.moveTo(x - s * (.5 - .12 * (1 - fill)), y - s * fill); ctx.lineTo(x - s * .38, y); ctx.lineTo(x + s * .38, y); ctx.lineTo(x + s * (.5 - .12 * (1 - fill)), y - s * fill); ctx.closePath(); ctx.fillStyle = '#39a8e8'; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(x - s * .5, y - s); ctx.lineTo(x - s * .38, y); ctx.lineTo(x + s * .38, y); ctx.lineTo(x + s * .5, y - s); ctx.lineWidth = s * .06; ctx.strokeStyle = INK; ctx.stroke();
}
function sunDry(ctx, x, y, r, t, k = 1) { // hot cartoon sun
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * .25);
  for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.beginPath(); ctx.moveTo(-r * .12, r * 1.1); ctx.lineTo(r * .12, r * 1.1); ctx.lineTo(0, r * (1.45 + k * .25 + (i % 2) * .15)); ctx.closePath(); fillStroke(ctx, '#ffb62a', r * .03); }
  ctx.restore(); circle(ctx, x, y, r); fillStroke(ctx, '#ffd23a', r * .05);
  circle(ctx, x - r * .25, y - r * .28, r * .22); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill();
}
const handheld2 = (t, a = 3) => shake(t * .35, a, 1, 2);
function camTo(ctx, lt, o = {}) {
  const z = lerp(o.z0 || 1, o.z1 || 1.06, ease(clamp(lt / (o.d || 3)))), h = handheld2(lt + (o.seed || 0), o.h == null ? 3 : o.h);
  const cx = o.cx || 540, cy = o.cy || 960;
  ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx + h[0] + (o.px || 0) * lt, -cy + h[1] + (o.py || 0) * lt);
}
