# Makes the songs of the rock band by FYE, sounds/rock-*.mp3. Every sound is worked out from numbers here: no recording is used.
# Run it only to change the music: python3 sounds/rock.py [folder]   (needs numpy, scipy and ffmpeg)
# All three are written for this mall, in the way alternative rock sounded around 2003: two guitars, bass, drums and a crowd that sings along without words.
import subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.signal import fftconvolve
from mariachi import SR, hz, midi, pluck, tune
from party import T, filt, hat, saw
peak = lambda y, f, w, g: y + filt(y, [f / w, f * w], 'band', 1) * g
def kick(): t = T(.3); return np.sin(2 * np.pi * (52 * t + 4.4 * (1 - np.exp(-t / .02)))) * np.exp(-t / .085) + filt(R0.normal(0, 1, len(t)), [2500, 6000], 'band') * np.exp(-t / .006) * .5
def snare(): t = T(.34); n = R0.normal(0, 1, len(t)); return np.sin(2 * np.pi * (188 * t + .9 * (1 - np.exp(-t / .01)))) * np.exp(-t / .06) * .8 + filt(n, [1500, 9000], 'band') * (np.exp(-t / .085) * .75 + np.exp(-t / .012) * .6)
def tom(f): t = T(.4); return np.sin(2 * np.pi * (f * t + 1.1 * (1 - np.exp(-t / .03)))) * np.exp(-t / .13) + filt(R0.normal(0, 1, len(t)), [900, 5000], 'band') * np.exp(-t / .012) * .3
def crash(d=1.5): t = T(d); return filt(R0.normal(0, 1, len(t)), 3800, 'high') * (np.exp(-t / (d * .27)) + np.exp(-t / .03) * .5)
def ride(): t = T(.5); return filt(R0.normal(0, 1, len(t)), 6500, 'high') * np.exp(-t / .1) * .5 + sum(np.sin(2 * np.pi * f * t) for f in (3170, 4410, 5230)) * np.exp(-t / .13) * .09
R0 = np.random.default_rng(1977)

class Rock:
    def __init__(s, bpm, bars, seed): s.q = 60 / bpm; s.bars = bars; s.secs = bars * 4 * s.q + 1.9; s.n = int(SR * s.secs); s.b = {}; s.r = np.random.default_rng(seed); s.cache = {}
    def put(s, tr, t, y, g=1, human=.003): i = max(0, int(SR * (t * s.q + .15 + s.r.normal(0, human)))); b = s.b.setdefault(tr, np.zeros(s.n)); y = y[:max(0, s.n - i)]; b[i:i + len(y)] += y * g
    def string(s, tr, t, m, d, g=1, mute=0, bright=.86, ring=5.5, cents=0):      # one string, stopped when the next chord comes. mute: the side of the hand lies on it
        sec = d * s.q; k = (m, round(sec, 2), mute, bright, cents, int(s.r.integers(3)))
        if k not in s.cache: y = pluck(m + cents / 100, sec + .05, bright * (.62 if mute else 1), .16 if mute else ring, .14, s.r); t0 = np.arange(len(y)) / SR; s.cache[k] = y * np.clip((sec + .03 - t0) / .025, 0, 1)
        s.put(tr, t, s.cache[k], g)
    def power(s, t, root, d, mute=0, g=1, low=0, third=None):      # root, fifth and octave on both guitars, which are never tuned quite alike
        for tr, c in (('gl', -4), ('gr', 5)):
            for m, v in ((root, 1), (root + 7, .85), (root + 12, .7)) + (((root + 12 + third, .4),) if third else ()): s.string(tr, t, m, d, g * v * (.9 if mute else 1), mute, cents=c)
    def bass(s, t, m, d, g=1): s.string('bass', t, m, d * .97, g, bright=.7, ring=3)
    def riff(s, t, root, pat, g=1, third=None):      # sixteenths or eighths to a bar: x let ring, m muted, . rest, - hold
        step = 4 / len(pat); i = 0
        while i < len(pat):
            j = i + 1
            while j < len(pat) and pat[j] == '-': j += 1
            if pat[i] in 'xm': s.power(t + i * step, root, (j - i) * step * (.97 if pat[i] == 'x' else .9), pat[i] == 'm', g * (1.05 if i % (len(pat) // 4) == 0 else .94), third=third if pat[i] == 'x' else None)
            i = j
    def drums(s, t, k='', sn='', h='', c=0, o='', rd='', fill=None):      # one bar in sixteenths
        for i in range(16):
            if i < len(k) and k[i] == 'x': s.put('kick', t + i / 4, kick(), 1.1)
            if i < len(sn) and sn[i] != '.': s.put('snare', t + i / 4, snare(), 1 if sn[i] == 'x' else .3)
            if i < len(h) and h[i] == 'x': s.put('cym', t + i / 4, hat(.03), .26 if i % 4 else .34)
            if i < len(o) and o[i] == 'x': s.put('cym', t + i / 4, hat(.11), .3)
            if i < len(rd) and rd[i] == 'x': s.put('cym', t + i / 4, ride(), .3)
        if c: s.put('cym', t, crash(), .42 * c)
        if fill:
            for i, q in enumerate(fill): {'s': lambda: s.put('snare', t + i / 4, snare(), .62 + .4 * i / len(fill)), 'h': lambda: s.put('kick', t + i / 4, tom(165), .8), 'm': lambda: s.put('kick', t + i / 4, tom(122), .9), 'l': lambda: s.put('kick', t + i / 4, tom(86), 1), '.': lambda: 0}[q]()
    def solo(s, L, g=1, tr='solo'):    # the lead guitar: long notes with a slow shake
        for t, m, d in L:
            x = T(d * s.q + .03); f = hz(m); c = 16 * np.clip((x - .2) / .3, 0, 1) * np.sin(2 * np.pi * 5.4 * x) - 45 * np.exp(-x / .022); ph = np.cumsum(f * 2 ** (c / 1200)) / SR; y = np.zeros(len(x))
            for k in range(1, min(16, int(7000 / f)) + 1): y += np.sin(2 * np.pi * k * ph) / k * np.sin(k * .55) * 1.4 * np.exp(-x * k * .22)
            s.put(tr, t, y * np.minimum(1, x / .004) * np.clip((d * s.q + .02 - x) / .03, 0, 1), g)
    def crowd(s, L, g=1):              # people singing 'oh', a little apart and a little out of tune
        for t, m, d in L:
            for i in range(7):
                sec = d * s.q * .96; x = T(sec + .12); f = hz(m - (12 if i % 3 else 0)) * 2 ** (s.r.normal(0, 13) / 1200); c = s.r.uniform(10, 22) * np.sin(2 * np.pi * s.r.uniform(4.6, 5.8) * x + s.r.uniform(0, 6)) - 70 * np.exp(-x / .05); ph = np.cumsum(f * 2 ** (c / 1200)) / SR; y = np.zeros(len(x)); a, b = 460 * s.r.uniform(.93, 1.08), 840 * s.r.uniform(.94, 1.07)
                for k in range(1, int(3600 / f) + 1): F = k * f; y += np.sin(2 * np.pi * k * ph + k) / k * (.12 + 1.5 * np.exp(-((F - a) / 120) ** 2) + 1.1 * np.exp(-((F - b) / 150) ** 2) + .35 * np.exp(-((F - 2600) / 300) ** 2)) * min(3, k ** .6)
                y += filt(s.r.normal(0, 1, len(x)), [500, 3000], 'band') * .03; s.put('oh', t, y * np.minimum(1, x / .07) * np.clip((sec + .1 - x) / .12, 0, 1), g / 5, .018)
    def mix(s, path, drive=9):
        def amp(y, g): y = filt(y, 110, 'high'); y = np.tanh(y * g); y = np.tanh(filt(y, 90, 'high') * 1.6 + .12) - np.tanh(.12); return peak(filt(filt(y, 4700, 'low', 4), 95, 'high'), 1150, 1.5, -.42)      # two stages of a hot amplifier into a speaker that lets nothing shrill through
        B = s.b; Z = np.zeros(s.n); at = lambda k: B.get(k, Z); lvl = lambda y, v: y * v / (np.percentile(np.abs(y), 97) + 1e-9) if y.any() else y
        g = amp(at('gl'), drive) + filt(amp(at('gr'), drive * .8), 3900, 'low'); solo = amp(at('solo'), 5); e = int(SR * s.q * .75); echo = np.zeros(s.n)
        for i in (1, 2, 3): echo[e * i:] += solo[:-e * i] * .33 ** i
        bass = np.tanh(filt(at('bass'), 1400, 'low') * 2.2) + .25 * filt(np.tanh(at('bass') * 7), [500, 2200], 'band'); clean = at('clean'); chorus = np.interp(np.arange(s.n) - 260 - 90 * np.sin(2 * np.pi * .8 * np.arange(s.n) / SR), np.arange(s.n), clean); clean = filt(clean + chorus * .8, 180, 'high')
        for i in (1, 2): clean[e * i:] += clean[:-e * i] * .3 ** i
        room = lambda y, d, f: fftconvolve(y, (lambda n: (lambda ir: ir / np.sqrt(np.sum(ir ** 2)))(filt(s.r.normal(0, 1, len(n)) * np.exp(-n / d), f, 'band')))(T(d * 5)))[:s.n]
        drums = at('kick') * .95 + at('snare') * .8 + at('cym') * .55; drums = drums + room(at('snare') * .8 + at('kick') * .25 + at('cym') * .1, .13, [300, 6500]) * .4; oh = at('oh'); oh = oh + room(oh, .3, [250, 4500]) * .6
        duck = 1 - .22 * np.clip(fftconvolve(np.abs(at('kick')), np.exp(-T(.12) / .04) / (.04 * SR))[:s.n] * 3, 0, 1)
        parts = dict(g=lvl(g, .42), solo=lvl(solo + echo, .36), bass=lvl(bass, .62), clean=lvl(clean, .3), oh=lvl(oh, .3)); y = sum(v * s.w.get(k, 1) for k, v in parts.items()) * duck + drums * .8 * s.w.get('drums', 1)
        y = filt(y, 38, 'high'); y = y + filt(y, 210, 'low', 1) * .5; y = np.tanh(y / np.percentile(np.abs(y), 99.5) * 1.12) * .8; i = int(SR * .02); y[:i] *= np.linspace(0, 1, i); y[-SR:] *= np.linspace(1, 0, SR) ** 1.5; s.y = y
        p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '32000', '-b:a', '64k', '-map_metadata', '-1', path], input=y.astype('f4').tobytes()); assert p.returncode == 0; return round(s.n / SR, 2)
    w = {}

def last(s, t, root):                  # everybody on one chord, left to ring
    s.power(t, root, 5); s.bass(t, root - 12 if root > 44 else root, 5); s.put('kick', t, kick(), 1.1); s.put('snare', t, snare(), .9); s.put('cym', t, crash(2), .5)

def transmountain(path):               # fast, in D: a road over the Franklins with the windows down
    s = Rock(164, 42, 5); D, A, B, G, E = 50, 45, 47, 43, 40; b = 0; V = [D, D, B, G, D, D, B, A]; C = [D, A, B, G]
    for i, r in enumerate([D, A, B, G]): s.riff((b + i) * 4, r, 'x-xx-xx-', third=4 if r != B else 3); s.drums((b + i) * 4, h='x...x...x...x...', fill='........ssssssss' if i == 3 else None)      # guitars alone, then a run-up
    b = 4
    for i, r in enumerate(C): t = (b + i) * 4; s.riff(t, r, 'x-xx-xx-', third=4 if r != B else 3); s.drums(t, 'x.....x.x.x.....', '....x.......x...', o='x.x.x.x.x.x.x.x.', c=i == 0); [s.bass(t + k / 2, r - 12 if r > 44 else r, .5) for k in range(8)]
    b = 8
    for i, r in enumerate(V): t = (b + i) * 4; s.riff(t, r, 'mmmmmmxm' if i % 2 else 'xmmmmmmm', .9); s.drums(t, 'x.....x.x.......', '....x.......x...' if i < 7 else '', h='x.x.x.x.x.x.x.x.', c=i == 0, fill='....s...sshhmmll' if i == 7 else None); [s.bass(t + k / 2, r - 12 if r > 44 else r, .5, .9) for k in range(8)]
    s.solo(tune('.:4 | .:1 F#4:1 A4:1 B4:1 | D5:2 B4:1 A4:1 | G4:3 .:1 | .:4 | .:1 F#4:1 A4:1 D5:1 | E5:2 D5:1 B4:1 | C#5:3 .:1', b * 4)[0], .8)
    H = 'F#5:1.5 E5:.5 D5:1 A5:1 | E5:1.5 D5:.5 C#5:2 | D5:1.5 E5:.5 F#5:1 D5:1 | B4:1 D5:1 G5:1 F#5:1 | F#5:1.5 E5:.5 D5:1 A5:1 | A5:1.5 G5:.5 E5:2 | F#5:1.5 E5:.5 D5:1 F#5:1 | G5:2 E5:2 | '; O = 'D5:2 F#5:2 | E5:4 | D5:2 B4:2 | D5:3 .:1 | '
    def chorus(b, solo=1):
        for i, r in enumerate(C * 2): t = (b + i) * 4; s.riff(t, r, 'x-x-xx-x', third=4 if r != B else 3); s.drums(t, 'x...x..xx...x...' if i % 2 else 'x.....x.x.x.....', '....x.......x...', o='x.x.x.x.x.x.x.x.', c=i % 4 == 0, fill='............sshl' if i == 7 else None); [s.bass(t + k / 2, (r - 12 if r > 44 else r) + (12 if k in (3, 7) and r < 46 else 0), .5) for k in range(8)]
        if solo: s.solo(tune(H, b * 4)[0])
        s.crowd(tune(O + O, b * 4)[0], 1 if solo else 1.3)
    chorus(16); b = 24
    for i, r in enumerate([B, B, G, G, E, E, A, A]):                     # the quiet part: half as fast, then climbing back
        t = (b + i) * 4; s.bass(t, r if r < 45 else r - 12, 3.9); [s.string('clean', t + k / 2, r + 12 + q, 1.6, .8, bright=.6, ring=3) for k, q in enumerate((0, 7, 12, 15 if r in (B, E) else 16, 19, 12, 15 if r in (B, E) else 16, 7))]
        if i > 3: s.riff(t, r, 'mmmmmmmm', .5 + .12 * (i - 3)); s.drums(t, 'x...x...x...x...', fill='s.s.s.s.ssssssss' if i == 7 else 's...s...s...s...' if i > 5 else None)
        else: s.drums(t, 'x.........x.....', '........x.......', rd='x...x...x...x...', c=i == 0)
    chorus(32); last(s, 160, D); s.w = dict(solo=.9, oh=.9); return s.mix(path)

def scenic(path):                      # 'Scenic Drive', in E minor: quiet, then loud
    s = Rock(126, 34, 8); E, C, G, D = 40, 48, 43, 50; P = [E, C, G, D]; kinds = {E: (0, 7, 12, 15, 19), C: (0, 7, 12, 16, 19), G: (0, 7, 12, 16, 19), D: (0, 7, 12, 14, 19)}
    def pick(t, r, g=1): [s.string('clean', t + k / 2, r + (12 if r < 48 else 0) + kinds[r][q], 2, g, bright=.68, ring=3.2) for k, q in enumerate((0, 2, 3, 4, 3, 2, 4, 3))]
    lo = lambda r: r - 12 if r > 46 else r
    for i in range(4): pick(i * 4, P[i]); s.drums(i * 4, h='x...x...x...x...' if i > 1 else '')
    for i in range(8):
        t = 16 + i * 4; r = P[i % 4]; pick(t, r); s.drums(t, 'x.....x...x.....', '....x.......x..g', h='x.x.x.x.x.x.x.x.', c=.6 * (i == 0), fill='........s.sshhll' if i == 7 else None); s.bass(t, lo(r), 1.5); s.bass(t + 1.5, lo(r), 1); s.bass(t + 2.5, lo(r) + 7, .5); s.bass(t + 3, lo(r), 1)
    s.solo(tune('B4:2 G4:1 A4:1 | G4:3 E4:1 | D4:1 G4:1 B4:1 D5:1 | A4:4 | B4:2 D5:1 B4:1 | C5:2 B4:1 G4:1 | B4:2 A4:1 G4:1 | F#4:4', 16)[0], .55, 'soft')
    s.b['clean'] += filt(s.b.pop('soft'), 2600, 'low') * .5
    Hk = 'E5:1 G5:1 B5:1.5 A5:.5 | G5:2 E5:1 G5:1 | D5:1 G5:1 B5:1.5 A5:.5 | A5:2 F#5:2 | E5:1 G5:1 B5:1.5 D6:.5 | C6:1 B5:1 G5:2 | B5:1.5 A5:.5 G5:1 D5:1 | F#5:1 A5:3 | '; O = 'B4:3 .:1 | C5:2 E5:2 | D5:3 B4:1 | A4:4 | '
    def loud(b, solo):
        for i in range(8): t = (b + i) * 4; r = P[i % 4]; s.riff(t, r, 'x--x--x-xxxxxxxx' if i % 4 == 3 else 'x--x--x-x-x-x-x-', third=3 if r == E else 4 if r != D else None); s.drums(t, 'x.....x.x.x.....', '....x.......x...', o='x...x...x...x...', c=i % 2 == 0, fill='............shml' if i == 7 else None); [s.bass(t + k / 2, lo(r), .5) for k in range(8)]
        s.crowd(tune(O + O, b * 4)[0], 1.2); solo and s.solo(tune(Hk, b * 4)[0])
    loud(12, 0)
    for i in range(4): t = 80 + i * 4; r = P[i]; pick(t, r); s.bass(t, lo(r), 3.8); s.drums(t, 'x.......x.......' if i > 1 else 'x...............', rd='x...x...x...x...', c=.5 * (i == 0), fill='ssssssssssssssss' if i == 3 else None)
    loud(24, 1)
    for i in range(2): t = 128 + i * 4; r = P[i]; s.riff(t, r, 'x---------------'); s.bass(t, lo(r), 3.9); pick(t, r); s.drums(t, 'x...............', c=1, fill='........l.l.m.ss' if i else None)
    last(s, 136, E); s.w = dict(oh=1.05, clean=1.1); return s.mix(path)

def dust(path):                        # 'Dust Advisory', low and heavy, in D minor with the bottom string let down
    s = Rock(98, 28, 13); D, F, G, Bb, C = 38, 41, 43, 46, 48
    def heavy(t, i, fill=None, g=1):   # two bars make the riff
        for a, r, d, m in ([(0, D, .72, 0), (.75, D, .22, 1), (1, D, .22, 1), (1.5, F, .45, 0), (2, D, .22, 1), (2.25, D, .22, 1), (2.5, G, .45, 0), (3, F, .95, 0)] if i % 2 == 0 else [(0, D, .72, 0), (.75, D, .22, 1), (1, D, .22, 1), (1.5, F, .45, 0), (2, D, .22, 1), (2.5, C, .45, 0), (3, Bb, .45, 0), (3.5, G, .45, 0)]): s.power(t + a, r, d, m, g); s.bass(t + a, r if r < 47 else r - 12, d, .9)
        s.drums(t, 'x..x..x.x.x.....', '....x.......x...', o='x...x...x...x...', c=i % 2 == 0, fill=fill)
    for i in range(2): s.riff(i * 4, D, 'x-----mmx---mmmm', .8); s.drums(i * 4, h='x...x...x...x...', fill='........ssssllll' if i else None)
    for i in range(4): heavy(8 + i * 4, i, '............sshl' if i == 3 else None)
    N = [D, D, Bb, C] * 2
    for i, r in enumerate(N):          # bass and drums, and one guitar far away
        t = 24 + i * 4; rr = r if r < 47 else r - 12; [s.bass(t + a, rr + q, d) for a, d, q in ((0, .7, 0), (.75, .7, 0), (1.5, .45, 7), (2, .7, 0), (2.75, .7, 0), (3.5, .45, 12))]; s.drums(t, 'x..x......x.....', '....x..g....x...', h='x.x.x.x.x.x.x.x.', c=.6 * (i == 0), fill='........sshhmmll' if i == 7 else None); [s.string('clean', t + k / 4, (r + 24 if r < 45 else r + 12) + (0, 7, 12, 7)[k // 4], .6, .5 + .3 * (k % 4 == 0), bright=.6, ring=1.6) for k in range(16)]
        if i > 5: s.riff(t, r, 'mmmmmmmm', .6)
    def big(b, solo):
        for i, r in enumerate([D, Bb, F, C] * 2): t = (b + i) * 4; s.riff(t, r, 'x--x--x-x-x-xxxx' if i % 4 == 3 else 'x-----x-x---x---'); s.drums(t, 'x..x..x.x.x.....', '....x.......x...', o='x...x...x...x...', c=i % 2 == 0, fill='............sshl' if i == 7 else None); rr = r if r < 47 else r - 12; [s.bass(t + k / 2, rr, .5) for k in range(8)]
        s.crowd(tune('A4:3 F4:1 | D5:2 C5:1 D5:1 | C5:3 A4:1 | G4:4 | A4:3 F4:1 | D5:2 E5:1 F5:1 | F5:2 C5:2 | E5:4', b * 4)[0], 1.2)
        if solo: s.solo(tune('D5:1 F5:1 A5:1.5 G5:.5 | F5:2 D5:1 F5:1 | A5:1.5 C6:.5 A5:1 F5:1 | G5:3 E5:1 | D6:1.5 C6:.5 A5:1 F5:1 | D5:1 F5:1 Bb5:2 | A5:1 G5:1 F5:1 C5:1 | E5:1 G5:1 C6:2', b * 4)[0])
    big(14, 1)
    for i in range(5): heavy(88 + i * 4, i, '........ssssllll' if i == 4 else None)
    last(s, 108, D); s.w = dict(oh=.95, solo=.95); return s.mix(path, 11)
SONGS = dict(transmountain=transmountain, scenic=scenic, dust=dust)
def make(a): return a[0], SONGS[a[0]](f'{a[1]}/rock-{a[0]}.mp3')
if __name__ == '__main__':
    to = sys.argv[1] if len(sys.argv) > 1 else 'sounds'
    with ProcessPoolExecutor(3) as ex: print(dict(ex.map(make, [(k, to) for k in SONGS])))
