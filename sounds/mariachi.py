# Makes the mariachi's songs, sounds/mariachi-*.mp3. Every instrument is worked out from numbers here: no recording is used.
# Run it only to change the music: python3 sounds/mariachi.py [folder]   (needs numpy, scipy and ffmpeg)
# The tunes: Cielito Lindo (Quirino Mendoza y Cortés, 1882), De Colores and La Cucaracha (traditional), and El Paso del Tren, a son written for this mall.
import re, subprocess, sys, zlib
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt
SR = 44100
NAMES = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
midi = lambda s: NAMES[s[0]] + s.count('#') - s.count('b') + (int(s[-1]) + 1) * 12
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def tune(s, t=0):                  # 'C5:2 .:1' : a note and how many beats, a dot for a rest
    L = []
    for w in s.replace('|', ' ').split():
        n, d = w.split(':'); d = float(d)
        if n != '.': L.append((t, midi(n), d))
        t += d
    return L, t
def chord(c):                      # 'A7' -> the notes in it, 0 to 11, root first
    m = re.match(r'([A-G][#b]?)(m?)(7?)', c); r = midi(m[1] + '0') % 12
    return [r, (r + (3 if m[2] else 4)) % 12, (r + 7) % 12] + ([(r + 10) % 12] if m[3] else [])
def under(m, c, scale, low=3):     # the second voice: a third below, or the nearest note of the chord that is about as far
    for q in list(range(low, 6)) + list(range(6, 10)):
        if (m - q) % 12 in c and (m - q) % 12 in scale + c: return m - q
    return m - 4

# ---- instruments ----------------------------------------------------------------------------------------
def pluck(m, dur, bright, ring, pick, rng):   # a plucked string: a burst of noise going round and round, losing its edge
    n = int(SR * dur); P = SR / hz(m); s = .5 - bright * .42; N = int(P - s); f = P - s - N; x = np.zeros(n); b = rng.uniform(-1, 1, N + 1); b -= b.mean()
    b = lfilter([1 - .6 * (1 - bright)], [1, -.6 * (1 - bright)], b); k = max(1, int(N * pick)); b = b - .9 * np.roll(b, k); x[:N + 1] = b[:n]
    g = 10 ** (-3 * P / SR / ring); lp = np.convolve([1 - s, s], [1 - f, f]) * g; a = np.zeros(N + 4); a[0] = 1; a[N:N + 3] = -lp; return lfilter([1], a, x)
def vib(n, rate, depth, delay, rng):
    t = np.arange(n) / SR; return depth * np.clip((t - delay) / .25, 0, 1) * np.sin(2 * np.pi * rate * t + rng.uniform(0, 6))
def trumpet(m, dur, v, rng):
    n = int(SR * (dur + .09)); t = np.arange(n) / SR; f = hz(m); at = .028; e = np.minimum(1, t / at) * (.8 + .2 * np.exp(-t / .12)) * np.clip((dur + .06 - t) / .07, 0, 1); e *= 1 + .06 * np.clip(t / max(.3, dur), 0, 1)
    cents = -38 * np.exp(-t / .018) + vib(n, 5.7 + rng.uniform(-.2, .2), 15, .22, rng) + rng.uniform(-4, 4); ph = 2 * np.pi * np.cumsum(f * 2 ** (cents / 1200)) / SR; y = np.zeros(n); lv = np.clip(e, 0, 1.2) * v
    for k in range(1, min(26, int(12500 / f)) + 1):
        F = k * f; form = 1 + 1.5 * np.exp(-((F - 1250) / 700) ** 2) + .8 * np.exp(-((F - 2500) / 900) ** 2); y += np.sin(k * ph + k * .6) * form * np.exp(-F / 2600) * lv ** (1 + .16 * min(k, 14))
    hiss = sosfilt(butter(2, [1200, 6000], 'band', fs=SR, output='sos'), rng.normal(0, 1, n)) * e * (.006 + .05 * np.exp(-t / .02)); return (y * .3 + hiss * v)
BODY = [(285, 60, 1.3), (460, 90, 1.5), (560, 90, 1.0), (1050, 260, .8), (2700, 700, 1.3)]
def violin(m, dur, v, rng):
    out = np.zeros(int(SR * (dur + .3)))
    for _ in range(3):              # three of them, never quite together
        off = int(SR * rng.uniform(0, .022)); n = int(SR * (dur + .16)); t = np.arange(n) / SR; f = hz(m + rng.normal(0, .045)); at = .05 if dur > .3 else .03
        e = (1 - np.exp(-t / at)) * np.clip((dur + .12 - t) / .13, 0, 1) * (.88 + .12 * np.sin(np.pi * np.clip(t / dur, 0, 1))); cents = vib(n, rng.uniform(5.2, 6.1), 17, .1, rng) - 20 * np.exp(-t / .03) + np.interp(t, np.arange(0, dur + .5, .06), rng.normal(0, 3, len(np.arange(0, dur + .5, .06))))
        ph = 2 * np.pi * np.cumsum(f * 2 ** (cents / 1200)) / SR; y = np.zeros(n)
        for k in range(1, min(34, int(11000 / f)) + 1):
            F = k * f; b = .5 + sum(g * np.exp(-((F - c) / w) ** 2) for c, w, g in BODY); y += np.sin(k * ph + rng.uniform(0, 6)) * b / k ** 1.08 * np.exp(-max(0, F - 3200) / 2600) * (1 + .1 * np.sin(2 * np.pi * 5.6 * t + k))
        bow = sosfilt(butter(2, [2000, 7000], 'band', fs=SR, output='sos'), rng.normal(0, 1, n)) * .012; y = (y * .3 + bow) * e * v; out[off:off + n] += y[:len(out) - off]
    return out / 2.2

class Band:
    def __init__(s, bpm, key, seed):
        s.q = 60 / bpm; s.tr = {}; s.rng = np.random.default_rng(seed); s.scale = [(midi(key + '0') + k) % 12 for k in (0, 2, 4, 5, 7, 9, 11)]; s.ch = []; s.cache = {}; s.end = 0
    def put(s, tr, t, y, g=1, human=.006):
        i = max(0, int(SR * (t * s.q + .15 + s.rng.normal(0, human)))); b = s.tr.setdefault(tr, np.zeros(SR * 110)); b[i:i + len(y)] += y * g; s.end = max(s.end, i + len(y))
    def at(s, t): return next((c for a, b, c in s.ch if a <= t + 1e-6 < b), s.ch[-1][2])
    def string(s, m, dur, bright, ring, pick, v=0):     # each string is plucked a little differently every time, out of three
        k = (m, dur, bright, ring, int(s.rng.integers(3)))
        if k not in s.cache: s.cache[k] = pluck(m, dur, bright, ring, pick, s.rng)
        return s.cache[k]
    def strum(s, t, c, up=0, v=1, long=0):
        pc = chord(c); d = .5 if long else .2
        for tr, lo, hi, br, g in (('vihuela', 57, 76, .93, .5), ('guitar', 48, 67, .7, .42)):
            N = [m for m in range(lo, hi) if m % 12 in pc][:6]
            if tr == 'vihuela': N = N[-5:]
            for i, m in enumerate(N[::-1] if up else N):
                y = s.string(m, .75, br, 1.1 if tr == 'guitar' else .7, .13).copy(); L = len(y); y *= np.exp(-np.maximum(0, np.arange(L) / SR - d) / .035); s.put(tr, t + i * .009 / s.q, y, g * v * (.85 if up else 1), .001)
        n = int(SR * .03); y = sosfilt(butter(2, [2500, 8000], 'band', fs=SR, output='sos'), s.rng.normal(0, 1, n)) * np.exp(-np.arange(n) / SR / .007); s.put('vihuela', t, y, .1 * v, .001)
    def bass(s, t, m, v=1, d=.5):   # the guitarrón plays octaves
        while m > 45: m -= 12
        while m < 34: m += 12
        for q, g in ((0, 1), (12, .55)):
            y = s.string(m + q, 1.1, .32, 1.5, .28).copy(); L = len(y); y *= np.exp(-np.maximum(0, np.arange(L) / SR - d) / .06); s.put('bass', t, y, 1.25 * g * v, .003)
    def lead(s, who, L, v=1, voices=2, up=0, tight=.93):
        for i, (t, m, d) in enumerate(L):
            c = chord(s.at(t)); m += up; ms = [m, under(m, c, s.scale)][:voices]; D = max(.1, d * s.q * tight - (.02 if d * s.q > .3 else .012)); a = v * (1.08 if t % s.bar == 0 else 1)
            for j, q in enumerate(ms): s.put(who, t, (trumpet if who == 'trumpet' else violin)(q, D, a * (1 if j == 0 else .8), s.rng))
    def groove(s, a, b, quiet=1):
        t = a
        while t < b - 1e-6:
            c = s.at(t); r, f = chord(c)[0] + 36, chord(c)[2] + 36; k = round(t / s.bar)
            if s.kind == 'waltz':
                s.bass(t, r if k % 2 == 0 else f, 1); [s.strum(t + i, s.at(t + i), 0, .8 * quiet) for i in (1, 2)]
                if k % 4 == 3: s.strum(t + 2.5, s.at(t + 2), 1, .5 * quiet)
            elif s.kind == 'six':   # 6/8, counted in eighths
                s.bass(t, r); s.bass(t + 3, chord(s.at(t + 3))[2] + 36, .85); [s.strum(t + i, s.at(t + i), i in (2, 5), (.85 if i in (1, 4) else .6) * quiet) for i in (1, 2, 4, 5)]
            elif s.kind == 'polka': # eighths, eight to a bar
                for i in (0, 4): c = s.at(t + i); s.bass(t + i, chord(c)[0 if i == 0 else 2] + 36, 1, .32); s.strum(t + i + 2, c, 0, .9 * quiet); s.strum(t + i + 3, c, 1, .45 * quiet)
            else:                   # a son: two in one bar, three in the next, which is what makes it turn
                if k % 2 == 0: s.bass(t, r); s.bass(t + 3, f, .9); [s.strum(t + i, s.at(t + i), i in (2, 5), (.95 if i in (1, 4) else .6) * quiet, 0) for i in (1, 2, 4, 5)]
                else: [s.bass(t + i, m, .9, .3) for i, m in ((0, r), (2, chord(c)[1] + 36), (4, f))]; [s.strum(t + i, s.at(t + i), 1, .7 * quiet) for i in (1, 3, 5)]
            t += s.bar
    def chords(s, L, t=0):          # 'C:3 G7:6'
        for w in L.replace('|', ' ').split(): c, d = w.split(':'); s.ch.append((t, t + float(d), c)); t += float(d)
        return t
    def mix(s, path):
        n = s.end + int(SR * .9); y = np.zeros(n); G = dict(trumpet=.62, violin=.62, vihuela=.5, guitar=.42, bass=.62)
        for k, b in s.tr.items(): b = b[:n]; y += b / (np.sqrt(np.mean(b[np.abs(b) > 1e-3] ** 2)) + 1e-9) * G[k] * .2
        r = np.random.default_rng(3); L = int(SR * .8); ir = r.normal(0, 1, L) * np.exp(-np.arange(L) / SR / .17); ir = sosfilt(butter(1, [250, 4200], 'band', fs=SR, output='sos'), ir); ir[:int(SR * .012)] = 0; ir /= np.sqrt(np.sum(ir ** 2)); wet = fftconvolve(y, ir)[:n]; y = y + wet * .2
        y = sosfilt(butter(2, 55, 'high', fs=SR, output='sos'), y); y = np.tanh(y / np.percentile(np.abs(y), 99.7) * .95) * .84; i = int(SR * .1); y[:i] *= np.linspace(0, 1, i); y[-i * 4:] *= np.linspace(1, 0, i * 4)
        p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '32000', '-b:a', '64k', '-map_metadata', '-1', path], input=y.astype('f4').tobytes()); assert p.returncode == 0; return n / SR

# ---- the songs --------------------------------------------------------------------------------------------
def ending(s, t, key, m):           # cha, cha-cha
    r = midi(key + '2')
    for i, d in ((0, .5), (1, .5), (2, 1)): u = t + i * s.hit; s.bass(u, r, 1.1, .25 if i < 2 else .8); s.strum(u, key, 0, 1.2, i == 2)
    s.lead('trumpet', [(t + s.hit, m, s.hit * .8), (t + 2 * s.hit, m, s.hit * 1.6)], 1.05); s.lead('violin', [(t + 2 * s.hit, m, s.hit * 1.8)], 1)
def cielito():
    s = Band(176, 'C', 11); s.kind = 'waltz'; s.bar = 3; s.hit = 1
    close = 'D4:1 B4:1 G4:1 | A4:1 A4:1 G4:1 | F4:2 E4:1 | D4:3 | '; V = 'C5:2 C5:1 | A4:1 B4:1 G4:1 | C5:2 C5:1 | A4:1 B4:1 G4:1 | C5:2 C5:1 | A4:1 B4:1 G4:1 | F4:3 | D4:3 | B4:2 B4:1 | B4:1 A4:1 G4:1 | F4:2 F4:1 | D4:1 E4:1 F4:1 | G4:2 G4:1 | G4:1 F4:1 E4:1 | D4:3 | C4:3'
    C = 'E5:3 | D5:2 C5:1 | A4:5 .:1 | D5:1 D5:1 C5:1 | E5:3 | G4:3 | G4:1 A4:1 G4:1 | A4:1 A4:1 G4:1 | F4:3 | F4:3 | ' + close; cv = 'C:18 G7:6 G7:12 C:6 G7:3 C:3 '; cc = 'C:3 C7:3 F:6 G7:3 C:9 A7:3 Dm:6 G7:12 '
    end = s.chords('G7:12 C:3 ' + cv + cc + 'C:3 ' + cc + 'C:3 ' + cc + 'C:12'); s.groove(0, 15 + 48 * 4)
    s.lead('trumpet', tune(close + 'C4:3')[0], .95, up=12); t = 15; s.lead('violin', tune(V, t)[0], 1, up=12)
    for a, f in ((18, 'A4:1 B4:1 C5:1 D5:3'), (45, 'E5:1 D5:1 C5:1')): s.lead('trumpet', tune(f, t + a)[0], .7)
    t += 48; s.lead('trumpet', tune(C + 'C4:3', t)[0], 1.05); s.lead('violin', tune('.:6 C5:1 D5:1 E5:1 F5:3 | .:6 C5:1 D5:1 E5:1 G5:3 | .:3 D5:1 D5:1 F5:1 A5:3 .:9 E5:3', t)[0], .75)
    t += 48; s.lead('violin', tune(C + 'C4:3', t)[0], 1, up=12); s.lead('trumpet', tune('.:6 A4:1 G4:1 F4:1 A4:3 | .:6 E4:1 G4:1 C5:1 E5:3', t)[0], .65)
    t += 48; s.lead('trumpet', tune(C + 'C5:1', t)[0], 1.1); s.lead('violin', tune(C, t)[0], .8, voices=1, up=12); ending(s, t + 48, 'C', 76); return s
def colores():
    s = Band(300, 'D', 23); s.kind = 'six'; s.bar = 6; s.hit = 2      # beats are eighths
    A1 = 'A4:5 G4:1 | G4:1 F#4:3 F#4:1 G4:1 | A4:1 A4:1.5 A4:.5 A4:1 G4:1 F#4:1 | A4:1 A4:1.5 A4:.5 A4:1 G4:1 F#4:1 | A4:1 G4:5 | '; A2 = 'G4:5 F#4:1 | F#4:1 E4:3 G4:1 A4:1 | B4:1 B4:1.5 B4:.5 B4:1 A4:1 G4:1 | B4:1 B4:1.5 B4:.5 B4:1 A4:1 G4:1 | B4:1 A4:5 | '; A3 = 'A4:5 G4:1 | G4:1 F#4:3 F#4:1 G4:1 | A4:1 A4:1 A4:1 A4:1 G4:1 F#4:1 | A4:1 A4:1.5 A4:.5 A4:1 B4:1 C5:1 | B4:4 G4:1 A4:1 | '
    B = 'B4:1 B4:1 B4:1 B4:1 C#5:1.5 B4:.5 | B4:1 A4:1.5 A4:.5 A4:1 B4:1 A4:1 | '; B1 = B + 'A4:1 G4:1 A4:1 B4:1 A4:1 G4:1 | F#4:4 G4:1 A4:1 | '; B2 = B + 'A4:1 G4:1 A4:1 B4:1 A4:1 C#5:1 | D5:6 | '
    ca = 'D:24 A7:30 D:24 D7:6 G:6 '; cb = 'G:3 A7:3 D:3 Bm:3 Em:3 A7:3 D:6 '; pre = tune(B2)[1]
    s.chords(cb + ca + cb + cb + cb + cb + 'D:20'); s.lead('trumpet', tune(B2)[0], .95); n = tune(A1 + A2 + A3)[1]; t = pre; s.lead('violin', tune(A1 + A2 + A3, t)[0], 1, up=12)
    for a, f in ((24, '.:2 C#5:1 D5:1 E5:1 D5:1'), (54, '.:2 A4:1 B4:1 C#5:1 D5:1')): s.lead('trumpet', tune(f, t + a)[0], .65)
    t += n; m = tune(B1)[1]; s.lead('trumpet', tune(B1 + B2, t)[0], 1.05); s.lead('violin', tune('D5:3 E5:3 F#5:6 G5:3 E5:3 F#5:6 | G5:3 E5:3 F#5:6 G5:3 C#5:3 D5:6', t)[0], .7)
    t += m * 2; s.lead('violin', tune(B1, t)[0], 1, up=12); s.lead('trumpet', tune(B2, t + m)[0], 1.1); s.lead('violin', tune(B2, t + m)[0], .75, voices=1, up=12); t += m * 2; s.groove(0, t); ending(s, t, 'D', 74); return s
def cucaracha():
    s = Band(330, 'F', 31); s.kind = 'polka'; s.bar = 8; s.hit = 2
    a = 'F4:3 A4:2 C4:1 C4:1 C4:1 | F4:3 A4:5 | F4:2 F4:2 E4:1 E4:1 D4:1 D4:1 | C4:5 C4:1 C4:1 C4:1 | E4:3 G4:2 C4:1 C4:1 C4:1 | E4:3 G4:5 | C5:2 D5:2 C5:1 Bb4:1 A4:1 G4:1 | '; M = a + 'F4:5 C4:1 C4:1 C4:1 | '; Z = a + 'F4:5 .:3 | '; c = 'F:20 C7:36 F:8 '
    b = 'F4:1 F4:1 A4:1 A4:1 C5:2 C5:2 | D5:1 C5:1 Bb4:1 A4:1 G4:4 | E4:1 E4:1 G4:1 G4:1 Bb4:2 Bb4:2 | C5:1 Bb4:1 A4:1 G4:1 F4:4 | F4:1 F4:1 A4:1 A4:1 C5:2 F5:2 | D5:1 E5:1 F5:1 D5:1 C5:4 | Bb4:2 D5:2 C5:1 Bb4:1 A4:1 G4:1 | F4:5 C4:1 C4:1 C4:1 | '; cb = 'F:8 Bb:4 C7:16 F:12 Bb:4 F:4 Bb:4 C7:4 F:8 '     # a middle part of our own
    s.chords('F:8 ' + c + c + cb + c + c + 'F:20'); s.groove(0, 8 + 64 * 5); s.lead('trumpet', tune('.:5 C4:1 C4:1 C4:1')[0], 1, tight=.8); t = 8
    s.lead('trumpet', tune(M, t)[0], 1.05, tight=.85); s.lead('violin', tune('.:11 A5:1 G5:1 F5:1 E5:1 D5:1 | .:8 | C5:3 .:16 G5:1 F5:1 E5:1 D5:1 C5:1', t)[0], .7); t += 64
    s.lead('violin', tune(Z, t)[0], 1, up=12); s.lead('trumpet', tune('.:11 C5:1 A4:1 F4:1 A4:1 C5:1 | .:27 Bb4:1 G4:1 E4:1 G4:1 Bb4:1', t)[0], .65, tight=.7); t += 64
    s.lead('trumpet', tune(b, t)[0], 1, tight=.8); s.lead('violin', tune('A5:8 Bb5:8 G5:8 G5:4 A5:4 A5:8 Bb5:4 A5:4 Bb5:4 G5:4 A5:5', t)[0], .6); t += 64
    s.lead('violin', tune(M, t)[0], 1, up=12); s.lead('trumpet', tune('.:11 C5:1 A4:1 F4:1 A4:1 C5:1', t)[0], .65, tight=.7); t += 64
    s.lead('trumpet', tune(Z, t)[0], 1.1, tight=.85); s.lead('violin', tune(Z, t)[0], .8, voices=1, up=12); ending(s, t + 64, 'F', 77); return s
def tren():                         # El Paso del Tren, a son of our own
    s = Band(400, 'G', 47); s.kind = 'son'; s.bar = 6; s.hit = 2
    A = 'D5:1 B4:1 D5:1 G5:2 F#5:1 | E5:2 D5:2 B4:2 | C5:1 A4:1 C5:1 E5:2 D5:1 | C5:2 B4:2 A4:2 | A4:1 B4:1 C5:1 D5:2 E5:1 | F#5:2 E5:2 D5:2 | C5:1 B4:1 A4:1 F#4:2 A4:1 | '; A1 = A + 'B4:2 D5:4 | '; A2 = A + 'G4:2 G4:4 | '; ca = 'G:12 Am:12 D7:18 G:6 '
    B = 'G5:3 E5:3 | C5:2 E5:2 G5:2 | F#5:3 D5:3 | B4:2 D5:2 G5:2 | E5:1 D5:1 C5:1 A4:3 | C5:2 E5:2 D5:2 | B4:1 C5:1 A4:1 F#4:3 | G4:6 | '; cb = 'C:12 G:12 Am:6 D7:6 D7:6 G:6 '
    v = 'B4:3 D5:3 | G4:2 B4:2 D5:2 | C5:3 A4:3 | E4:2 A4:2 C5:2 | F#4:3 A4:3 | D5:2 C5:2 A4:2 | F#4:3 A4:3 | '; cr = 'G:24 '
    s.chords(cr + ca + ca + cb + cb + ca + ca + cb + ca + ca + 'G:30'); s.groove(0, 24 + 48 * 9); t = 24; two = lambda: (tune(A1 + A2, t)[0]); s.lead('violin', tune('.:12 G4:1 A4:1 B4:1 C5:1 D5:1 E5:1 | F#5:2 E5:2 C5:2')[0], .9)
    s.lead('violin', two(), 1, tight=.85); t += 96; s.lead('trumpet', tune(B + B, t)[0], 1.05); s.lead('violin', tune('.:18 D5:1 E5:1 F#5:1 G5:1 A5:1 B5:1 | .:18 D5:1 B4:1 G4:3', t)[0], .7); t += 96
    s.lead('trumpet', two(), 1, tight=.82); s.lead('violin', tune(v + 'G4:6 | ' + v + 'G4:6', t)[0], .6, up=12); t += 96; s.lead('violin', tune(B, t)[0], 1); t += 48
    s.lead('trumpet', two(), 1.1, tight=.85); s.lead('violin', two(), .75, voices=1); t += 96; ending(s, t, 'G', 79); return s
SONGS = dict(cielito=cielito, colores=colores, cucaracha=cucaracha, tren=tren)
def make(a): return a[0], round(SONGS[a[0]]().mix(f'{a[1]}/mariachi-{a[0]}.mp3'), 2)
if __name__ == '__main__':
    with ProcessPoolExecutor() as p: print(dict(p.map(make, [(k, sys.argv[1] if len(sys.argv) > 1 else 'sounds') for k in SONGS])))
