# Makes the DJ's two songs for the New Year's party, sounds/party-*.mp3. Every sound is worked out from numbers here: no recording is used.
# Run it only to change the music: python3 sounds/party.py [folder]   (needs numpy, scipy and ffmpeg)
# Both are written for this mall: a cumbia, and a club song of the kind that was everywhere around 2003.
import subprocess, sys
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
from mariachi import SR, chord, hz, midi, trumpet, tune
R = np.random.default_rng(2004)
filt = lambda y, f, kind, n=2: sosfilt(butter(n, f, kind, fs=SR, output='sos'), y)
T = lambda d: np.arange(int(SR * d)) / SR
def env(d, a=.004, r=.03): t = T(d + r); return np.minimum(1, t / a) * np.clip((d + r - t) / r, 0, 1)
def saw(f, t, p=0):                # a saw without the harsh top: as many overtones as fit
    y = np.zeros(len(t))
    for k in range(1, min(40, int(9000 / f)) + 1): y += np.sin(2 * np.pi * k * f * t + k * p) / k
    return y * .6
def kick(deep=1): t = T(.34); return np.sin(2 * np.pi * (47 * t + 5.2 * (1 - np.exp(-t / .024)))) * np.exp(-t / (.11 * deep)) + filt(R.normal(0, 1, len(t)), 3000, 'high') * np.exp(-t / .002) * .15
def clap(): t = T(.3); n = filt(R.normal(0, 1, len(t)), [900, 5200], 'band'); return n * (np.exp(-t / .07) * .7 + sum(np.exp(-((t - s) / .004) ** 2) for s in (.004, .014, .024)))
def hat(d=.03): t = T(d * 5); return filt(R.normal(0, 1, len(t)), 7500, 'high') * np.exp(-t / d)
def scrape(d=.05): t = T(d); return filt(R.normal(0, 1, len(t)), [2600, 7800], 'band') * (.45 + .55 * np.sin(2 * np.pi * 95 * t)) * np.minimum(1, t / .008) * np.clip((d - t) / .012, 0, 1)
def bell(f=562): t = T(.22); return (np.sign(np.sin(2 * np.pi * f * t)) + np.sign(np.sin(2 * np.pi * f * 1.482 * t))) * np.exp(-t / .045) * .3
def conga(f, slap=0): t = T(.26); return np.sin(2 * np.pi * (f * t + .5 * (1 - np.exp(-t / .012)))) * np.exp(-t / (.03 if slap else .085)) + filt(R.normal(0, 1, len(t)), [1200, 5000], 'band') * np.exp(-t / .006) * (.7 if slap else .2)
def low(m, d): t = T(d + .03); f = hz(m); return (np.sin(2 * np.pi * f * t) + .45 * filt(saw(f, t), 520, 'low')) * env(d, .006)
def reeds(m, d):                   # an accordion: three reeds a little apart
    t = T(d + .04); f = hz(m); y = sum(saw(f * 2 ** (c / 1200), t, i) for i, c in enumerate((-9, 1, 10))) / 3 + .35 * saw(f * 2, t, .4)
    return filt(filt(y, 4200, 'low'), 240, 'high') * env(d, .016, .04) * (1 - .12 * np.exp(-t / .05))
def wide(m, d): t = T(d + .05); f = hz(m); return filt(sum(saw(f * 2 ** (c / 1200), t, i * 1.7) for i, c in enumerate((-16, -7, 0, 8, 17))) / 3.2, 5200, 'low') * env(d, .006, .05)
def pluck(m, d=.3): t = T(d); y = saw(hz(m), t); return (filt(y, 900, 'low') * .7 + filt(y, 4500, 'low') * np.exp(-t / .05)) * np.exp(-t / .12)

class Set:
    def __init__(s, bpm, secs): s.q = 60 / bpm; s.b = {}; s.n = int(SR * secs)
    def put(s, tr, t, y, g=1): i = int(SR * (t * s.q + .15)); b = s.b.setdefault(tr, np.zeros(s.n)); y = y[:max(0, s.n - i)]; b[i:i + len(y)] += y * g
    def mix(s, path, duck=None, wet=('lead', 'horn', 'arp')):
        if duck is not None:
            for k in ('pad', 'arp', 'bass', 'lead'):
                if k in s.b: s.b[k] *= duck
        L = int(SR * .9); ir = filt(R.normal(0, 1, L) * np.exp(-np.arange(L) / SR / .2), [300, 5000], 'band'); ir /= np.sqrt(np.sum(ir ** 2)); y = sum(s.b.values()); y = y + fftconvolve(sum(s.b[k] for k in wet if k in s.b), ir)[:s.n] * .24
        y = filt(y, 34, 'high'); y = np.tanh(y / np.percentile(np.abs(y), 99.6) * 1.05) * .82; i = int(SR * .02); y[:i] *= np.linspace(0, 1, i); y[-SR // 2:] *= np.linspace(1, 0, SR // 2)
        p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '32000', '-b:a', '64k', '-map_metadata', '-1', path], input=y.astype('f4').tobytes()); assert p.returncode == 0; return round(s.n / SR, 2)

def cumbia(path):                  # 'Cumbia de Medianoche'. Sixteen bars twice over, four beats to a bar
    bpm, bars = 98, 28; s = Set(bpm, bars * 4 * 60 / bpm + 1.2); prog = 'Am Am E7 E7 E7 E7 Am Am Dm Dm Am Am E7 E7 Am Am'.split(); at = lambda b: prog[(b - 4) % 16]
    for b in range(bars):
        t = b * 4; c = chord(at(b)); up = b >= 4; last = b == bars - 1
        if last: [s.put('drum', t, kick()), s.put('bass', t, low(33, .5)), s.put('perc', t, bell())]; [s.put('pad', t, reeds(57 + k, .3), .3) for k in (0, 3, 7)]; break
        for i in (0, 2): s.put('drum', t + i, kick(.9), .95); s.put('perc', t + i + 1, conga(205), .5); s.put('perc', t + i + 1.5, conga(275), .42)
        for i in range(4): s.put('perc', t + i, scrape(.12), .3); s.put('perc', t + i + .5, scrape(), .26); s.put('perc', t + i + .75, scrape(), .22); s.put('perc', t + i, bell(), .34 if i % 2 else .22)
        if b % 4 == 3: [s.put('perc', t + 3 + k / 4, conga(300 - 26 * k, 1), .55) for k in range(4)]
        if b >= 2:
            r = c[0] + 24; r += 12 * (r < 31); f = c[2] + 24; f += 12 * (f < 31); s.put('bass', t, low(r, .9 * s.q), .8); s.put('bass', t + 2, low(f, .42 * s.q), .7); s.put('bass', t + 3, low(r, .42 * s.q), .7)
        for i in (1, 3): [s.put('pad', t + i, reeds(m, .2 * s.q), .15) for m in range(57, 72) if m % 12 in c[:3]]; [s.put('pad', t + i + .5, reeds(m, .12 * s.q), .09) for m in range(57, 72) if m % 12 in c[:3]]
    A = '.:.5 E5:.5 A5:.5 C6:.5 B5:.5 A5:.5 G5:.5 A5:.5 | E5:1.5 C5:.5 D5:.5 E5:1.5 | .:.5 E5:.5 G#5:.5 B5:.5 A5:.5 G#5:.5 F5:.5 G#5:.5 | E5:3 .:1 | .:.5 E5:.5 G#5:.5 B5:.5 D6:.5 C6:.5 B5:.5 A5:.5 | G#5:1 B5:.5 G#5:.5 F5:.5 E5:1.5 | .:.5 A5:.5 C6:.5 B5:.5 A5:.5 G5:.5 F5:.5 E5:.5 | A5:3 .:1 | '
    B = 'F5:1 A5:.5 D6:1 C6:.5 A5:1 | F5:.5 G5:.5 A5:.5 F5:.5 D5:2 | E5:1 A5:.5 C6:1 B5:.5 A5:1 | E5:.5 F5:.5 E5:.5 C5:.5 A4:2 | '; E = 'E5:.5 E5:.5 G#5:.5 B5:.5 D6:1 C6:.5 B5:.5 | G#5:.5 A5:.5 B5:.5 G#5:.5 E5:2 | A5:1.5 E5:.5 C5:.5 E5:.5 A5:1 | A5:2 .:2 | '
    for t, m, d in tune(A + B + E, 16)[0]: s.put('lead', t, reeds(m, d * s.q * .88), .42)
    for t, m, d in tune(A, 80)[0]: s.put('horn', t, trumpet(m - 12, d * s.q * .85, .9, R), .5); s.put('horn', t, trumpet(m - 16 if (m - 16) % 12 in (9, 11, 0, 2, 4, 5, 7, 8) else m - 15, d * s.q * .85, .7, R), .34)
    for t, m, d in tune('.:6 A4:.5 C5:.5 E5:1 | .:6 G#4:.5 B4:.5 E5:1 | .:6 E5:.5 D5:.5 B4:1 | .:4 A4:.5 C5:.5 E5:.5 A5:1.5 .:1', 16)[0] + tune('.:2 A4:.5 A4:.5 A4:1 | .:2 A4:.5 C5:.5 E5:1', 8)[0]: s.put('horn', t, trumpet(m, d * s.q * .8, .8, R), .36)
    for t, m, d in tune('.:4 E5:.5 D5:.5 C5:.5 B4:.5 A4:2 | .:4 E5:.5 F5:.5 E5:.5 D5:.5 B4:2 | .:4 D5:.5 C5:.5 B4:.5 A4:.5 G#4:2 | .:4 E5:1 C5:1 A4:2', 80)[0]: s.put('lead', t, reeds(m, d * s.q * .85), .34)
    return s.mix(path)
def club(path):                    # 'Fade to 2004'. Four on the floor: in, build, drop, breathe, drop
    bpm, bars = 128, 36; s = Set(bpm, bars * 4 * 60 / bpm + 1.2); prog = ['Am', 'F', 'C', 'G']; t0 = np.arange(s.n) / SR; duck = np.ones(s.n)
    hook = 'A5:.75 A5:.75 G5:.5 A5:.5 C6:1 B5:.5 | A5:.75 F5:.75 A5:.5 C6:1 A5:1 | G5:.75 G5:.75 E5:.5 G5:.5 C6:1 D6:.5 | B5:.75 G5:.75 B5:.5 D6:1 B5:1 | '
    for b in range(bars - 1):
        t = b * 4; c = chord(prog[b % 4]); drop = 12 <= b < 20 or 24 <= b; calm = 20 <= b < 24; build = 8 <= b < 12
        for i in range(4):
            if not calm and not (b == 11 and i > 1): s.put('drum', t + i, kick(), 1); a = (t + i) * s.q + .15; w = (t0 >= a) & (t0 < a + s.q); duck[w] = .28 + .72 * np.minimum(1, (t0[w] - a) / (s.q * .62)) ** 1.5
            if b >= 4 and not calm: s.put('drum', t + i + .5, hat(.07), .34)
            if i % 2 and (b >= 4 and not calm): s.put('drum', t + i, clap(), .5)
            for k in range(4): s.put('drum', t + i + k / 4, hat(.018), .15 if k % 2 else .22) if b >= 2 else 0
            if not calm or b >= 22:
                r = c[0] + 24; r += 12 * (r < 29); s.put('bass', t + i + .5, low(r, .3 * s.q), .8); s.put('bass', t + i + .75, low(r + 12, .16 * s.q), .4) if drop else 0
        ch = [m for m in range(57, 74) if m % 12 in c[:3]]
        if drop: [s.put('pad', t + x, wide(m, d * s.q * .9), .2) for x, d in ((0, .75), (.75, .75), (1.5, .5), (2, .75), (2.75, .75), (3.5, .5)) for m in ch]
        elif b >= 4 or calm: [s.put('pad', t, filt(wide(m, 3.9 * s.q), 700 + 280 * (b % 4) * (build or calm), 'low'), .26) for m in ch]
        if b >= 0: [s.put('arp', t + k / 4, pluck([c[0] + 60, c[1] + 60 + 12 * (c[1] < c[0]), c[2] + 60 + 12 * (c[2] < c[0]), c[0] + 72][[0, 1, 2, 3, 2, 1, 3, 2][k % 8]]), .34 if not drop else .16) for k in range(16)]
        if b in (11, 23): [s.put('drum', t + k / 4 if k < 8 else t + 2 + (k - 8) / 8, clap(), .1 + .018 * k) for k in range(24)]; n = T(4 * s.q); s.put('drum', t, filt(R.normal(0, 1, len(n)), 2500, 'high') * (n / n[-1]) ** 2, .2)
        if b in (12, 24): n = T(1.6); s.put('drum', t, filt(R.normal(0, 1, len(n)), 3500, 'high') * np.exp(-n / .5), .28)
    for a in (12, 16, 24, 28, 31):
        for t, m, d in tune(hook, a * 4)[0] if a != 31 else []: s.put('lead', t, wide(m, d * s.q * .85), .34); s.put('lead', t, wide(m - 12, d * s.q * .85), .16)
    for t, m, d in tune('E5:2 C5:1 D5:1 | C5:4 | E5:2 G5:1 E5:1 | D5:4', 80)[0]: s.put('lead', t, filt(wide(m, d * s.q * .95), 1800, 'low'), .34)
    s.put('drum', (bars - 1) * 4, kick(1.4)); [s.put('pad', (bars - 1) * 4, wide(m, .5), .22) for m in (57, 60, 64, 69)]; return s.mix(path, duck)
if __name__ == '__main__':
    to = sys.argv[1] if len(sys.argv) > 1 else 'sounds'; print({k: f(f'{to}/party-{k}.mp3') for k, f in (('cumbia', cumbia), ('club', club))})
