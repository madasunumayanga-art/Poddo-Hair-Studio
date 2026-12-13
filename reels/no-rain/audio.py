import numpy as np, soundfile as sf, json
from scipy import signal
SR = 44100
import json as _j, os as _os
WARP = _j.load(open('audio/warp.json')) if _os.path.exists('audio/warp.json') else None
def toNew(x):
    if not WARP: return x
    A = WARP['anchors']
    if x <= A[0][0]: return x - A[0][0] + A[0][1]
    for i in range(len(A) - 1):
        if x <= A[i + 1][0]: k = (x - A[i][0]) / (A[i + 1][0] - A[i][0]); return A[i][1] + k * (A[i + 1][1] - A[i][1])
    return x - A[-1][0] + A[-1][1]
DUR = (WARP['new_end'] + 0.6 if WARP else 37.4) + 0.6
N = int(DUR * SR)
rng = np.random.default_rng(3)
def T(n): return np.arange(n) / SR
def env(n, a=.005, d=.2, curve=4):
    t = T(n); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) * curve / max(d, 1e-4)); return e
def place(buf, x, at, g=1.0):
    i = int(toNew(at) * SR); j = min(len(buf), i + len(x))
    if i < 0 or i >= len(buf): return
    buf[i:j] += x[:j - i] * g
def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), .99)], 'band'); return signal.lfilter(b, a, x)
def lp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)

# ---------------- SFX ----------------
def whoosh(dur=.35, up=True):
    n = int(dur * SR); x = rng.standard_normal(n); t = T(n)
    lo, hi = bp(x, 250, 1200), bp(x, 1500, 6000); k = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return (lo * (1 - k) + hi * k) * e * 1.6
def thud(f0=70, dur=.35, g=1):
    n = int(dur * SR); t = T(n); f = f0 * (1 + 1.5 * np.exp(-t * 30))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)
    x += lp(rng.standard_normal(n), 900) * np.exp(-t * 40) * .6
    return x * g
def clang(f0=520, dur=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for k, (r, a, d) in enumerate([(1, 1, 5), (2.76, .6, 7), (5.4, .4, 10), (8.9, .25, 14), (1.5, .5, 6)]):
        x += a * np.sin(2 * np.pi * f0 * r * t + k) * np.exp(-t * d)
    x += hp(rng.standard_normal(n), 2000) * np.exp(-t * 60) * .8
    return x * .5 + thud(90, dur, .7)[:n]
def pluck(f, dur=.5, bright=.5):
    n = int(dur * SR); p = int(SR / f); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = bright * buf[i % p] + (1 - bright) * .5 * (buf[i % p] + buf[(i + 1) % p]) * .996 if False else .5 * (buf[i % p] + buf[(i + 1) % p]) * .995
    return out
def chime(f=1760, dur=.8):
    n = int(dur * SR); t = T(n)
    return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.01 * t) + .3 * np.sin(2 * np.pi * f * 3 * t)) * np.exp(-t * 6) * np.minimum(1, t / .003) * .5
def sparkle_sfx():
    out = np.zeros(int(.7 * SR))
    for i, f in enumerate([2093, 2637, 3136, 4186]): place(out, chime(f, .5) * .5, i * .05)
    return out
def tick(): n = int(.04 * SR); t = T(n); return hp(rng.standard_normal(n), 3000) * np.exp(-t * 200) * .8 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 150) * .4
def pop(f=600):
    n = int(.12 * SR); t = T(n); fr = f * (1 + 2 * t * 10); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 40)
def boing(f=220, dur=.5):
    n = int(dur * SR); t = T(n); fr = f * (1 + .35 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 3)) * (1 + t)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5) * .6
def tweet():
    out = np.zeros(int(1.2 * SR))
    for i in range(4):
        n = int(.1 * SR); t = T(n); fr = 3200 + 900 * np.sin(2 * np.pi * 30 * t)
        place(out, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / .1) * .25, i * .25)
    return out
def scribble(dur=.18):
    n = int(dur * SR); t = T(n); return bp(rng.standard_normal(n), 1500, 6000) * (0.5 + .5 * np.sin(2 * np.pi * 30 * t)) * np.sin(np.pi * t / dur) * .5
def riser(dur=2.8):
    n = int(dur * SR); t = T(n); f = 200 * (2 ** (t / dur * 2.5))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + bp(rng.standard_normal(n), 800, 5000) * .3 * (t / dur)
    return x * (t / dur) ** 2
def waves(dur):
    n = int(dur * SR); t = T(n); x = lp(rng.standard_normal(n), 700, 2)
    return x * (0.5 + .5 * np.sin(2 * np.pi * t / 4.5) ** 2) * .5
def heartbeat():
    out = np.zeros(int(.8 * SR)); place(out, thud(55, .3, .8), 0); place(out, thud(50, .3, .6), .22); return out


def rain_bed(dur, g=1.0):
    n = int(dur * SR); x = bp(rng.standard_normal(n), 2500, 9000) * .55 + lp(rng.standard_normal(n), 900) * .25
    return x * g
def wind_bed(dur):
    n = int(dur * SR); t = T(n); x = bp(rng.standard_normal(n), 200, 900, 2)
    return x * (.5 + .5 * np.sin(2 * np.pi * t / 5.5 + 1) ** 2) * np.minimum(1, t / 1.0)
def crackle(dur):
    n = int(dur * SR); out = np.zeros(n)
    for _ in range(int(dur * 70)):
        i = int(rng.random() * (n - 800)); m = int(rng.uniform(.002, .012) * SR); out[i:i + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / (m / 4)) * rng.uniform(.3, 1)
    return hp(out, 500) * .6 + lp(rng.standard_normal(n), 400) * .25 * np.linspace(0, 1, n)
def drip(f=1500):
    n = int(.25 * SR); t = T(n); fr = f * (1 + 1.8 * t * 8); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 28) * .5
def trickle(dur):
    n = int(dur * SR); out = np.zeros(n)
    for _ in range(int(dur * 18)):
        i = int(rng.random() * (n - SR // 4)); place(out, drip(rng.uniform(1100, 2200)) * .5, i / SR)
    return out
def fade_out(x, start, end, sr=SR):
    k = np.ones(len(x)); a, b = int(start * sr), int(end * sr); k[a:b] = np.linspace(1, 0, b - a); k[b:] = 0; return x * k

sfx = np.zeros(N)
whips = [2.4, 4.5, 6.4, 9.7, 12.4, 15.4, 18.4, 22.3, 25.8, 29.6, 33.6, 37.9]
for w in whips: place(sfx, whoosh(.36), w - .22, .33)
# 1: last rain, then it stops
place(sfx, fade_out(rain_bed(1.4, 1.0), .5, 1.2), 0, .5); place(sfx, pop(420), 1.5, .3); place(sfx, wind_bed(1.0), 1.4, .2)
# 2: rain as background noise
place(sfx, rain_bed(2.2, 1.0), 2.4, .5); place(sfx, fade_out(rain_bed(2.0), 0, 1.9), 4.5, .25)
place(sfx, sparkle_sfx(), 4.65, .3)
# 3-4: drying out
place(sfx, wind_bed(34.0), 6.4, .22)
place(sfx, trickle(2.2), 7.0, .5); place(sfx, fade_out(trickle(2.2), 0, 2.0), 8.2, .45)
for i in range(3): place(sfx, scribble(.25), 8.0 + i * .4, .25)
# 5-6: farm
place(sfx, rain_bed(2.4, 1.0) * .5, 9.7, .3)
place(sfx, boing(260, .4), 10.9, .25)
for i in range(4): place(sfx, scribble(.3), 13.0 + i * .3, .3)
# 7: fire
place(sfx, crackle(3.1), 16.5, .7); place(sfx, riser(1.8), 16.0, .25)
# 8: river and melting
place(sfx, fade_out(trickle(3.8), 1.0, 3.6), 18.4, .5); place(sfx, chime(1800, .6), 20.9, .18); place(sfx, chime(1500, .6), 21.2, .18)
# 9: tank draining
place(sfx, fade_out(trickle(3.2), 0, 3.0), 22.9, .6); place(sfx, thud(55, .5, .6), 25.5)
# 10: desal plant + coins
place(sfx, lp(rng.standard_normal(int(2.6 * SR)), 500) * .25 * np.minimum(1, T(int(2.6 * SR)) / .5), 26.9, .5)
for i in range(5): place(sfx, chime(2400 + i * 140, .35) * .5, 27.7 + i * .45, .3)
# 11: crowd walking
for i in range(30): place(sfx, thud(110 + (i % 3) * 25, .07, .3), 29.7 + i * .125, .22)
# 12: vapor rises, drops vanish
place(sfx, wind_bed(2.4) * .6, 33.7, .2)
for i in range(7): place(sfx, pop(900 + i * 60) * .5, 35.2 + i * .38, .25)
# 13: the first drop returns
place(sfx, riser(2.0), 38.2, .22)
place(sfx, drip(1700), 40.82, .8); place(sfx, sparkle_sfx(), 40.9, .4); place(sfx, chime(1568, 1.2), 41.0, .3); place(sfx, rain_bed(1.0, 1.0) * np.linspace(0, 1, SR), 41.1, .12)

# ---------------- music: sparse, thoughtful, ends hopeful ----------------
BEAT = 60 / 84
music = np.zeros(N)
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def pizz(m, dur=.5, g=1.0):
    x = pluck(midi(m), dur); n = len(x); t = T(n)
    x = bp(x, 180, 3500) * np.exp(-t * 6); return x / (np.max(np.abs(x)) + 1e-9) * g
def glock(m, dur=1.2, g=1.0):
    n = int(dur * SR); t = T(n); f = midi(m)
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 3.2) * np.minimum(1, t / .002) * .5 * g
def strings(ms, dur, g=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for m in ms:
        for d in (-.004, 0, .005):
            ph = np.cumsum(midi(m) * (1 + d) * (1 + .003 * np.sin(2 * np.pi * 5 * t))) / SR; x += 2 * (ph % 1) - 1
    x = lp(x / (len(ms) * 3), 1000); e = np.minimum(1, t / .8) * np.minimum(1, (dur - t) / .8)
    return x * e * g
prog = [(45, (57, 60, 64)), (41, (57, 60, 65)), (48, (55, 60, 64)), (43, (55, 59, 62))]  # Am F C G
t = 6.2; bar = 0
while t < 37.7:
    r, ch = prog[bar % 4]
    place(music, pizz(r, .8, .7), t); place(music, pizz(r + 12, .5, .35), t + 2 * BEAT)
    if bar % 2 == 0:
        for k, m in enumerate((ch[0] + 12, ch[2] + 12, ch[1] + 12)): place(music, glock(m, 1.4, .25), t + (k * 1.5 + .5) * BEAT)
    t += 4 * BEAT; bar += 1
for k in range(4): place(music, strings(prog[k][1], 8 * BEAT, .32), 6.2 + k * 8 * BEAT * 1.0) if 6.2 + k * 8 * BEAT < 37.7 else None
place(music, strings((57, 60, 64), 6, .3), 6.2); place(music, strings((53, 57, 60), 6, .3), 12.2)
place(music, strings((52, 55, 60), 6, .3), 18.4); place(music, strings((53, 57, 60), 6, .3), 24.4)
place(music, strings((55, 59, 62), 6, .3), 30.4)
# hopeful ending: D major-ish resolve on the drop
place(music, strings((50, 57, 62, 66), 3.4, .5), 40.0)
for k, m in enumerate([62, 66, 69, 74, 78]): place(music, glock(m + 12, 1.4, .3), 40.9 + k * .18)
# playful bookends: first 6 seconds light
for k in range(12): place(music, pizz([57, 60, 64, 60][k % 4], .4, .45), .2 + k * BEAT * .5)
music = lp(music, 6000)

# ---------------- VO + mix ----------------
vo, vsr = sf.read('audio/vo.wav')
if vo.ndim > 1: vo = vo.mean(1)
vo = signal.resample_poly(vo, SR, vsr)
vo = hp(vo, 90)
# gentle compression
envv = np.abs(signal.hilbert(vo)); envv = lp(envv, 20)
gain = np.where(envv > .15, (.15 / np.maximum(envv, 1e-6)) ** .4, 1.0); vo = vo * gain
vo = vo / np.max(np.abs(vo)) * .9
VO = np.zeros(N); VO[:min(N, len(vo))] = vo[:N]
# duck music under VO
venv = lp(np.abs(VO), 6); vtrack = np.clip(venv / .05, 0, 1)
duck = 1 - .55 * vtrack
mixL = VO * 1.0 + music * .22 * duck + sfx * .7
mixR = mixL.copy()
out = np.stack([mixL, mixR], 1)
fade = np.ones(N); fl = int(.5 * SR); fade[-fl:] = np.linspace(1, 0, fl); out *= fade[:, None]
pk = np.max(np.abs(out)); out = out / pk * .89
sf.write('audio/mix.wav', out, SR)
print('done', out.shape, 'rms dB', 20 * np.log10(np.sqrt(np.mean(out ** 2))))
