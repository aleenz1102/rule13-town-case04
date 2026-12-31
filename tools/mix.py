"""In This Town soundtrack (from faceless-shorts): narration + soft procedural sound effects + a quiet music bed, all made here with numpy.
No samples, no AI audio, no downloads.

  python3 tools/mix.py [project=.]          → data/mix.wav (48 kHz stereo)

Reads data/cues.json (node tools/capture.mjs cues), data/narration.wav if it exists (voice.py or words.py --audio),
and script.json "music": "bed" (the procedural score, default) · "none" · "audio/your-track.mp3" (your own royalty-free
track, any format ffmpeg reads). Rule 13 mix v4 (Case 03 onward; Case 01/02 locked on v2/v3): music, SFX and voice
levels are unchanged; while a line is speaking the music ducks to 30% (70% low) and SFX duck to 55% (45% low),
line-keyed from data/lines.json (see BED_DB / DUCK_GAIN / SFX_DUCK_GAIN below); the tension bed and the sub-only
effects carry harmonics so they are audible on phone speakers.

Sound rules (STYLE.md): every effect is soft and rounded, nothing above ~5 kHz, no ticks / hats / glitches / beeps.
Cue types: whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm  (+ gain, dur)
"""
import json, os, shutil, subprocess, sys
def _ffmpeg():
    try: e = json.loads((__import__('pathlib').Path.home() / '.in-this-town' / 'env.json').read_text()).get('ffmpeg')
    except Exception: e = None
    p = os.environ.get('FFMPEG') or e or shutil.which('ffmpeg')
    if p: return p
    import imageio_ffmpeg; return imageio_ffmpeg.get_ffmpeg_exe()
FFMPEG = _ffmpeg()
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SR = 48000
rng = np.random.default_rng(11)
cj = json.loads((P / 'data/cues.json').read_text())
script = json.loads((P / 'script.json').read_text())
DUR = float(cj['duration'])
N = int(DUR * SR) + SR // 10


def lp(x, f, o=2): b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = signal.butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def db(x): return 10 ** (x / 20)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=None):
    """attack a seconds then exponential release over the rest"""
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    rest = n - na; e[na:] = np.exp(-np.linspace(0, r or 5, rest)) if rest > 0 else 1; return e
def sweep(f0, f1, d, shape='exp'):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if shape == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d): return rng.standard_normal(int(d * SR))


# ---------- the effects ----------
def whoosh(d=0.38, **_):
    n = noise(d); lo, hi = lp(n, 500), lp(n, 2200)
    k = np.sin(np.pi * np.linspace(0, 1, len(n))); x = (lo * (1 - k) + hi * k) * k ** 1.5
    return x / (np.abs(x).max() + 1e-9) * 0.5
def slide(d=1.0, **_):
    n = lp(noise(d), 700); e = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
    return n / (np.abs(n).max() + 1e-9) * e * 0.35 + sweep(260, 120, d) * e * 0.08
def pop(**_): x = sweep(560, 240, 0.11) * env(int(0.11 * SR), 0.002, 6); return lp(x, 3000) * 0.7
def plop(**_): x = sweep(700, 180, 0.14) * env(int(0.14 * SR), 0.002, 5); return lp(x, 2500) * 0.6
def gulp(**_):
    a = sweep(320, 140, 0.16) * env(int(0.16 * SR), 0.01, 4); b = sweep(240, 90, 0.2) * env(int(0.2 * SR), 0.01, 4)
    x = np.concatenate([a, np.zeros(int(0.04 * SR)), b]); return lp(x, 1800) * 0.8
def boing(**_):
    d = 0.42; t = tt(d); f = 200 * (1 + 0.6 * t / d) * (1 + 0.08 * np.sin(2 * np.pi * 18 * t))
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.004, 4), 2000) * 0.55
def bubbles(d=2.0, **_):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 7)):
        st = rng.integers(0, max(1, len(x) - int(0.08 * SR))); f = rng.uniform(380, 900); b = sweep(f, f * 1.6, 0.06) * env(int(0.06 * SR), 0.003, 5)
        x[st:st + len(b)] += b * rng.uniform(0.2, 0.5)
    return lp(x, 2500) * 0.5
def sizzle(d=1.0, **_):
    n = bp(noise(d), 1800, 4500); crack = (rng.random(len(n)) < 0.002).astype(float); crack = lp(crack, 300) * 40
    e = np.minimum(1, np.linspace(0, 6, len(n))) * np.linspace(1, 0.2, len(n)); return n * (0.4 + crack) * e * 0.12
def sparkle(d=1.2, **_):
    notes = [784, 880, 1047, 1175, 1319, 1568]; x = np.zeros(int(d * SR) + SR // 2)
    for k, f in enumerate(notes):
        st = int(k * d / len(notes) * SR); n = int(0.4 * SR); t = tt(0.4)
        x[st:st + n] += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.004, 6) * 0.22
    return lp(x, 4500)
def thud(**_):
    d = 0.35; t = tt(d); x = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 30)) * t) * env(len(t), 0.002, 7)
    return x * 0.9 + lp(noise(d), 220) * env(len(t), 0.001, 12) * 0.3
def slam(**_):
    d = 0.5; t = tt(d); x = np.sin(2 * np.pi * (60 + 60 * np.exp(-t * 25)) * t) * env(len(t), 0.002, 6)
    return np.tanh(1.6 * (x + lp(noise(d), 1200) * env(len(t), 0.001, 10) * 0.6)) * 0.9
def tock(**_): d = 0.09; t = tt(d); return (np.sin(2 * np.pi * 420 * t) + 0.3 * np.sin(2 * np.pi * 840 * t)) * env(len(t), 0.001, 9) * 0.35
def zip_(**_):
    d = 0.32; n = bp(noise(d), 400, 3000); k = np.linspace(0, 1, len(n))
    return (n / (np.abs(n).max() + 1e-9) * 0.35 + sweep(300, 1100, d) * 0.12) * np.sin(np.pi * k) ** 1.2
def alarm(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = np.sin(2 * np.pi * 150 * tt(0.22)) * env(int(0.22 * SR), 0.02, 5)
    for st in np.arange(0, d - 0.25, 0.5): i = int(st * SR); x[i:i + len(one)] += one
    return lp(x, 900) * 0.55

def inhale(d=1.0, **_):
    n = bp(noise(d), 300, 2600); k = np.linspace(0, 1, len(n)); e = np.sin(np.pi * np.minimum(1, k * 1.15)) ** 1.5 * (0.6 + 0.4 * k)
    return n / (np.abs(n).max() + 1e-9) * e * 0.5
def heartbeat(**_):
    one = lambda d, f: np.sin(2 * np.pi * f * tt(d)) * env(int(d * SR), 0.004, 7)
    x = np.concatenate([one(0.16, 58), np.zeros(int(0.09 * SR)), one(0.2, 52) * 0.75]); return lp(x, 300) * 1.0

def ding(**_):
    t = tt(1.4); x = sum(np.sin(2 * np.pi * f * t) * g for f, g in [(1318, 1), (2637, 0.35), (3951, 0.12)]) * env(len(t), 0.002, 4); return x * 0.5
def chirp(d=1.0, **_):
    x = np.zeros(int(d * SR))
    for k, st in enumerate(np.arange(0, d - 0.12, 0.17)):
        i = int(st * SR); c = sweep(3200 + (k % 3) * 300, 4400, 0.08) * env(int(0.08 * SR), 0.004, 6); x[i:i + len(c)] += c[:len(x) - i] * (0.6 + 0.4 * rng.random())
    return x * 0.4
def chug(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = bp(noise(0.14), 200, 1600) * env(int(0.14 * SR), 0.005, 6)
    for k, st in enumerate(np.arange(0, d - 0.15, 0.22)): i = int(st * SR); x[i:i + len(one)] += one * (1 if k % 2 == 0 else 0.6)
    return x * 0.7
def stampit(**_):
    t = tt(0.18); x = np.sin(2 * np.pi * 95 * t) * env(len(t), 0.001, 10) + bp(noise(0.18), 1500, 5000) * env(len(t), 0.001, 14) * 0.6; return x * 0.9

def thunder(**_):
    d = 2.4; t = tt(d); crack = bp(noise(d), 400, 3000) * np.exp(-t * 9) * 0.8
    roll = lp(noise(d), 160, 3) * (np.minimum(1, t / 0.15) * np.exp(-t * 1.4)) * 3.0
    return crack + roll
def rumble(**_):
    d = 1.6; t = tt(d); return lp(noise(d), 120, 3) * np.sin(np.pi * t / d) * 3.0
def rain(d=2.0, **_):
    t = tt(d); x = bp(noise(d), 900, 4200) * 0.6 + lp(noise(d), 500) * 0.4
    for k in range(int(d * 14)):
        i = int(rng.random() * (len(t) - 2000)); x[i:i + 600] += bp(noise(600 / SR), 1500, 4000) * env(600, 0.001, 8) * 1.2
    f = int(min(0.3, d / 3) * SR); e = np.ones(len(t)); e[:f] = np.linspace(0, 1, f); e[-f:] = np.linspace(1, 0, f); return x * e
def cheer(**_):
    d = 1.8; t = tt(d); x = np.zeros(len(t))
    for k in range(9):
        f0 = 260 + rng.random() * 300; s = int(rng.random() * 0.5 * SR); n = int(0.9 * SR)
        v = sweep(f0, f0 * 1.35, 0.9) * env(n, 0.05, 2.5) + bp(noise(0.9), 800, 2500) * env(n, 0.05, 3) * 0.3
        x[s:s + n] += v[:len(x) - s]
    for k in range(10):
        i = int((0.2 + rng.random() * 1.3) * SR); c = bp(noise(0.04), 1000, 4000) * env(int(0.04 * SR), 0.001, 10); x[i:i + len(c)] += c * 1.5
    return x * np.minimum(1, (d - t) / 0.4)
def grow(**_):
    d = 0.9; t = tt(d); return (sweep(90, 220, d) + 0.3 * bp(noise(d), 200, 900)) * np.sin(np.pi * t / d)
def steps(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = lp(noise(0.06), 900) * env(int(0.06 * SR), 0.002, 12)
    for st in np.arange(0, d - 0.1, 0.42): i = int(st * SR); x[i:i + len(one)] += one * (0.7 + 0.3 * rng.random())
    return x
def birds(d=3.0, **_):
    x = np.zeros(int(d * SR))
    for st in np.arange(0.1, d - 0.3, 0.55):
        for k in range(2 + int(rng.random() * 2)):
            i = int((st + k * 0.09) * SR); f = 2600 + rng.random() * 900; c = sweep(f, f * 1.25, 0.07) * env(int(0.07 * SR), 0.004, 6); x[i:i + len(c)] += c[:len(x) - i]
    return x * 0.5

FX = dict(ding=ding, chirp=chirp, chug=chug, stamp=stampit, inhale=inhale, heartbeat=heartbeat, whoosh=whoosh, slide=slide, pop=pop, plop=plop, gulp=gulp, boing=boing, bubbles=bubbles, sizzle=sizzle,
          sparkle=sparkle, thud=thud, slam=slam, tock=tock, zip=zip_, alarm=alarm,
          thunder=thunder, rumble=rumble, rain=rain, cheer=cheer, grow=grow, steps=steps, birds=birds)
LEVEL = dict(ding=-17, chirp=-19, chug=-20, stamp=-12, inhale=-15, heartbeat=-8, whoosh=-17, slide=-19, pop=-14, plop=-15, gulp=-11, boing=-15, bubbles=-21, sizzle=-18, sparkle=-17,
             thud=-11, slam=-9, tock=-18, zip=-14, alarm=-17,
             thunder=-9, rumble=-13, rain=-21, cheer=-17, grow=-15, steps=-19, birds=-24)


# ---------- the music bed: soft pad + plucked arpeggio, 100 BPM, I–vi–IV–V ----------
def music_bed():
    bpm = 100; beat = 60 / bpm; bar = beat * 4
    chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
    x = np.zeros(N)
    nb = int(np.ceil(DUR / bar)) + 1
    for b in range(nb):
        ch = chords[b % 4]; st = int(b * bar * SR); n = int(bar * SR)
        if st >= N: break
        t = tt(bar); e = np.minimum(1, t / 0.4) * np.minimum(1, (bar - t) / 0.4)
        pad = sum(np.sin(2 * np.pi * f / 2 * t) + 0.25 * np.sin(2 * np.pi * f * t) for f in ch) * e * 0.10
        x[st:st + n] += pad[:max(0, min(n, N - st))]
        for k in range(8):                                                       # eighth-note pluck arpeggio
            f = ch[[0, 1, 2, 1, 2, 0, 1, 2][k]] * (2 if k % 4 == 2 else 1); ps = st + int(k * beat / 2 * SR); pn = int(0.5 * SR)
            if ps + pn >= N: continue
            pt = tt(0.5); pl = (np.sin(2 * np.pi * f * pt) + 0.35 * np.sin(4 * np.pi * f * pt)) * env(pn, 0.003, 7) * 0.12
            x[ps:ps + pn] += pl
    x = lp(x, 3200)
    fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_bounce():
    """light comedy: oom-pah bass + staccato plucked melody, 118 BPM, major (script.json "music": "bounce")"""
    bpm = 118; beat = 60 / bpm; x = np.zeros(N)
    prog = [(130.8, [261.6, 329.6, 392.0]), (174.6, [261.6, 349.2, 440.0]), (196.0, [246.9, 293.7, 392.0]), (130.8, [261.6, 329.6, 392.0])]
    mel = [0, 2, 1, 2, 0, 1, 2, 1]
    pl = lambda f, d, g: (np.sin(2 * np.pi * f * tt(d)) + 0.4 * np.sin(4 * np.pi * f * tt(d)) + 0.15 * np.sin(6 * np.pi * f * tt(d))) * env(int(d * SR), 0.003, 9) * g
    for k in range(int(DUR / beat) + 1):
        bass, ch = prog[(k // 8) % 4]; i = int(k * beat * SR)
        b = pl(bass if k % 2 == 0 else bass * 1.5, 0.3, 0.35) if k % 2 == 0 else pl(ch[0] / 2 * 1.5, 0.22, 0.18)
        if i + len(b) < N: x[i:i + len(b)] += b
        if k % 2 == 1:
            c = sum(pl(f, 0.16, 0.07) for f in ch)
            if i + len(c) < N: x[i:i + len(c)] += c
        f = ch[mel[k % 8]] * 2; m = pl(f, 0.18, 0.09); j = i + int(beat / 2 * SR) if k % 4 == 3 else i
        if j + len(m) < N and k % 8 not in (3, 7): x[j:j + len(m)] += m
    x = lp(x, 4200); fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_tension():
    """low drone + slow minor pulse, for mysterious / tense explainers (script.json "music": "tension").
    Rule 13 mix v3: the drone carries octave and third harmonics, plus a quiet A-minor pad in the 175-520 Hz
    band, so the bed is heard on phone speakers (the old 55-131 Hz fundamentals held 92% of the energy and
    were effectively silent there)."""
    t = np.arange(N) / SR; x = np.zeros(N)
    for f, g in [(55, 0.28), (82.4, 0.17), (110, 0.13), (130.8, 0.08)]:
        ph = 2 * np.pi * f * t + np.sin(t * 0.3) * 0.5
        x += g * (np.sin(ph) + 0.55 * np.sin(2 * ph + 0.7) + 0.30 * np.sin(3 * ph + 1.4) + 0.18 * np.sin(4 * ph + 2.1))
    pad = np.zeros(N)
    for f, g in [(174.6, 0.35), (220.0, 0.75), (261.6, 0.55), (329.6, 0.60), (440.0, 0.40), (523.3, 0.20)]:
        for dt in (-0.5, 0.5):
            q = 2 * np.pi * (f + dt) * t
            pad += g * (np.sin(q + 0.3 * dt) + 0.32 * np.sin(2 * q + 0.8) + 0.12 * np.sin(3 * q + 1.6))
    pad *= 0.5 + 0.5 * np.sin(2 * np.pi * t / 11 + 1.0) ** 2
    x += 0.85 * pad
    x *= 0.72 + 0.28 * np.sin(2 * np.pi * t / 8) ** 2
    beat = 60 / 84; ping = lambda f: (np.sin(2 * np.pi * f * tt(1.2)) + 0.3 * np.sin(4 * np.pi * f * tt(1.2))) * env(int(1.2 * SR), 0.01, 5)
    seq = [220.0, 261.6, 196.0, 174.6]
    for k in range(int(DUR / (beat * 2))):
        i = int(k * beat * 2 * SR); pg = ping(seq[(k // 2) % 4]) * 0.38
        if i + len(pg) < N: x[i:i + len(pg)] += pg
    x = lp(x, 3000); fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.8 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_town():
    """In This Town bed: soft music-box + felt piano, 78 BPM, Am-F-C-G (wistful, warm). script.json "music": "town" """
    bpm = 78; beat = 60 / bpm; bar = beat * 4; x = np.zeros(N)
    chords = [[220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [130.8, 196.0, 261.6], [196.0, 246.9, 293.7]]
    mel = [[659.3, 523.3, 440.0, 523.3], [698.5, 523.3, 440.0, 349.2], [659.3, 523.3, 392.0, 523.3], [587.3, 493.9, 392.0, 493.9]]
    bell = lambda f, d, g: (np.sin(2 * np.pi * f * tt(d)) + 0.25 * np.sin(2 * np.pi * 2.76 * f * tt(d)) * np.exp(-tt(d) * 6) + 0.1 * np.sin(4 * np.pi * f * tt(d))) * env(int(d * SR), 0.004, 3.2) * g
    for b in range(int(np.ceil(DUR / bar)) + 1):
        st = int(b * bar * SR)
        if st >= N: break
        ch = chords[b % 4]; t = tt(bar); e = np.minimum(1, t / 0.6) * np.minimum(1, (bar - t) / 0.6); n = min(len(t), N - st)
        pad = sum(np.sin(2 * np.pi * f / 2 * t) * 0.5 + 0.15 * np.sin(2 * np.pi * f * t) for f in ch) * e * 0.08
        x[st:st + n] += pad[:n]
        lo = bell(ch[0] / 2, 1.6, 0.18); n = min(len(lo), N - st); x[st:st + n] += lo[:n]
        for k in range(8):
            if b == 0 and k < 4: continue
            f = mel[b % 4][k % 4] if k % 2 == 0 else ch[(k // 2) % 3] * 2; ps = st + int(k * beat / 2 * SR); pl = bell(f, 1.0, 0.1 if k % 2 == 0 else 0.05)
            if ps + len(pl) < N: x[ps:ps + len(pl)] += pl
    x = lp(x, 3800); fade = np.ones(N); fo = int(1.6 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def load_audio(f):
    out = subprocess.run([FFMPEG, '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64); return a


mix = np.zeros((N, 2))
# voice
vf = P / 'data/narration.wav'
voice = None
if vf.exists():
    v = load_audio(vf)[:N]; voice = np.zeros((N, 2)); voice[:len(v)] = v
    rms = np.sqrt(np.mean(voice ** 2) + 1e-12); voice *= db(-19) / rms
    mix += voice
# --- Rule 13 mix v4 (Case 03 onward; Case 01/02 keep their own copies of the old mix) ----------
# Owner spec (2026-12-31): bed, SFX and voice levels stay as they were; ONLY while a line is speaking the
# music ducks to 30% of normal (-70%) and the SFX duck to 55% of normal (-45%), keyed from data/lines.json:
# ramp down over the 30 ms before each line, hold through the line, ramp back up over the 150 ms after it
# ends (100% is back inside the 0.24 s gaps). The single musicDips event multiplies on top. BED_DB is the
# 100% bed level in dBFS RMS (the voice is normalised to -19 dBFS RMS). v3 used 35% for the music and did
# not duck SFX; v1/v2 normalised the bed by peak (v1 -24, v2 -19 dBFS peak). Case 01/02 are locked.
BED_DB = -25.0
DUCK_GAIN = 0.30                   # music gain while a line is speaking (30% of normal = 70% low)
SFX_DUCK_GAIN = 0.55               # SFX gain while a line is speaking (55% of normal = 45% low)
DUCK_PRE = 0.030                   # ramp down starts 30 ms before each line start
DUCK_RELEASE = 0.150               # ramp back up finishes 150 ms after each line end
ln = json.loads((P / 'data/lines.json').read_text())['lines'] if (P / 'data/lines.json').exists() else []
def _speech_gain(level):           # 1.0 in gaps, 'level' while a line speaks
    g = np.ones(N)
    if voice is None or not ln: return g
    def _ramp(n):                  # raised-cosine 0 -> 1 over n samples
        return 0.5 - 0.5 * np.cos(np.pi * np.arange(n) / max(n - 1, 1))
    pre = int(round(DUCK_PRE * SR)); rel = int(round(DUCK_RELEASE * SR)); depth = 1.0 - level
    for L in ln:
        a = min(N, max(0, int(round(float(L['start']) * SR)))); b = min(N, max(a, int(round(float(L['end']) * SR))))
        a0 = max(0, a - pre); b1 = min(N, b + rel)
        if a > a0: g[a0:a] = np.minimum(g[a0:a], 1.0 - depth * _ramp(a - a0))
        g[a:b] = np.minimum(g[a:b], 1.0 - depth)
        if b1 > b: g[b:b1] = np.minimum(g[b:b1], 1.0 - depth * (1.0 - _ramp(b1 - b)))
    return g
# music
mus = script.get('music', 'bed')
if mus and mus != 'none':
    m = music_town() if mus == 'town' else music_bed() if mus == 'bed' else music_tension() if mus == 'tension' else music_bounce() if mus == 'bounce' else None
    if m is None:
        a = load_audio(P / mus)[:N]; m = np.zeros(N); m[:len(a)] = a.mean(1); m /= np.abs(m).max() + 1e-9
    m = m / (np.sqrt(np.mean(m ** 2)) + 1e-9)                                  # normalise the bed to RMS 1.0
    m = np.stack([m, m], 1) * db(BED_DB if voice is not None else BED_DB + 4)
    m *= _speech_gain(DUCK_GAIN)[:, None]
    for dp in script.get('musicDips') or []:                                   # script.json musicDips: dip the bed at a line
        t0 = float(ln[int(dp['line'])]['start']) + float(dp.get('lead', 0.0)); dl = float(dp.get('dur', 2.0)); dd = float(dp.get('depth', 0.5))
        e = np.ones(N); a = int(max(0.0, t0) * SR); b = min(N, a + int(dl * SR))
        if b - a > 8: e[a:b] = 1 - dd * np.hanning(b - a)
        m *= e[:, None]
    mix += m
# effects (collected on their own bus so the speech duck can be applied to SFX only)
sfx = np.zeros_like(mix)
for c in cj['cues']:
    fn = FX.get(c['type'])
    if not fn: print('unknown cue type, skipped:', c['type']); continue
    x = fn(**({'d': c['dur']} if c.get('dur') else {}))
    x = lp(x, 5000)
    # Rule 13 mix v3: sub-only cues (fundamentals 50-150 Hz, where a phone speaker cannot play) get a soft
    # harmonic layer, so heartbeat / thud / stamp / gulp / boing / alarm still land on a phone.
    if c['type'] in ('heartbeat', 'thud', 'stamp', 'gulp', 'boing', 'alarm'):
        k = np.abs(x).max() + 1e-9; h = np.tanh(8.0 * x / k); h = hp(h, 180)
        x = x / k + h / (np.abs(h).max() + 1e-9)
    x = x * db(LEVEL[c['type']]) * c.get('gain', 1.0) / (np.abs(x).max() + 1e-9) * 0.9
    i = int(c['t'] * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: pan = c.get('pan', 0.0); sfx[i:i + n, 0] += x[:n] * (1 - max(0, pan)); sfx[i:i + n, 1] += x[:n] * (1 + min(0, pan))
mix += sfx * _speech_gain(SFX_DUCK_GAIN)[:, None]
# master: gentle soft-clip, peak -1 dBFS
mix = np.tanh(mix * 1.2) / 1.2
mix *= db(-1) / (np.abs(mix).max() + 1e-9)
wavfile.write(P / 'data/mix.wav', SR, (mix * 32767).astype(np.int16))
print(f"data/mix.wav: {DUR:.2f} s · voice: {'yes' if voice is not None else 'NO (captions-only)'} · music: {mus} · {len(cj['cues'])} cues")
