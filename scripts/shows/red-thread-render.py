"""
Red Thread: Bach's Prelude and Fugue in C major, BWV 846, played for the show by this script.

The show (`apps/rube/src/shows/versions/well-tempered/`) is a loom the prelude strings and the fugue weaves on, so
its music is made here, note by note, from the Mutopia Project's engraving, and played on the Salamander Grand
Piano's samples. Nothing is measured off a recording: the picture is timed to the notes the recording was made from.

    python3 scripts/shows/red-thread-render.py <mutopia dir> <salamander samples dir>

writes

- apps/rube/src/shows/versions/well-tempered/bach-bwv846.mp3: the recording. Show zero is its first sample.
- scripts/shows/plans/red-thread-performance.json: every note as it was played, in show seconds: when its hammer
  lands, when its key comes up, pitch, velocity, and which voice it belongs to; the fugue's entries of the subject;
  and where every bar and every sixteenth of both pieces falls. `check:shows` holds the show to it.

Needs ffmpeg and numpy. The sources, each downloaded once:

- Mutopia Project, both placed in the public domain by their typesetters:
  https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=5  wtk1-prelude1.mid (Mutopia-2011/09/12-5)
  https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=4  wtk1-fugue1.mid and wtk1-fugue1.ly (Mutopia-2013/03/22-4)
  The MIDI has the fugue's four voices on two tracks; its LilyPond source names all four, so the voices are read from
  there, and the two are held to be the same notes.
- Salamander Grand Piano V3 by Alexander Holm, CC BY 3.0: https://archive.org/details/SalamanderGrandPianoV3 (its
  samples as FLAC, <note>v<layer>.flac and rel<key>.flac: https://github.com/sfzinstruments/SalamanderGrandPiano).

The performance is a pianist's choices written down. The engraving's MIDI is one velocity (90) at one tempo, every
note exactly as long as it is written. Here:

- The prelude is phrased by its harmony. A bar is as loud as its chord is far from home (`TENSION`), rising to the
  diminished chord over the dominant pedal in bar 28 and settling from there; each figure's second time is its first
  time's echo; the bass is laid a little longer, the top of each arpeggio sings, and the inner notes stay under both.
- The fugue is voiced. Whichever voice has the subject is brought out of the texture and shaped to the subject's own
  top note; the others go under it, and the whole grows from one voice alone to the strettos and thins to the end.
- Both breathe: tempo bends into cadences, bar lines and the last bars, never as a jitter; louder voices speak a few
  milliseconds before softer ones, as a pianist's hands do.
- The prelude is pedalled by the half bar; the fugue is held by the fingers, its eighths a little parted, its
  sixteenths joined, leaps lifted, and the pedal used only to carry the last pedal point.
"""
import json
import math
import os
import re
import struct
import subprocess
import sys
import wave
from fractions import Fraction as F

import numpy as np

SR = 44100
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT_AUDIO = os.path.join(ROOT, 'apps/rube/src/shows/versions/well-tempered/bach-bwv846.mp3')
OUT_PLAN = os.path.join(ROOT, 'scripts/shows/plans/red-thread-performance.json')

# Seconds of show before the prelude's first note, between its last chord and the fugue's first bar line, and after
# the fugue's last chord (the resonance, and the credits over it).
LEAD = 3.2
BETWEEN = 6.4
AFTER = 27.0

rng = np.random.default_rng(846)

# ------------------------------------------------------------------ the scores


def vlq(d, i):
    v = 0
    while True:
        b = d[i]
        i += 1
        v = (v << 7) | (b & 0x7F)
        if not b & 0x80:
            return v, i


def read_midi(path):
    """Notes as (on, off, pitch), in beats."""
    d = open(path, 'rb').read()
    ntr, div = struct.unpack('>HH', d[10:14])
    i, notes = 14, []
    for _ in range(ntr):
        n = struct.unpack('>I', d[i + 4:i + 8])[0]
        j, end = i + 8, i + 8 + n
        i = end
        tick, run, on = 0, None, {}
        while j < end:
            dt, j = vlq(d, j)
            tick += dt
            st = d[j]
            if st == 0xFF:
                ln, j = vlq(d, j + 2)
                j += ln
                continue
            if st in (0xF0, 0xF7):
                ln, j = vlq(d, j + 1)
                j += ln
                continue
            if st & 0x80:
                run = st
                j += 1
            kind, ch = run & 0xF0, run & 0x0F
            if kind in (0xC0, 0xD0):
                j += 1
                continue
            a, b = d[j], d[j + 1]
            j += 2
            if kind == 0x90 and b > 0:
                on.setdefault((ch, a), []).append(tick)
            elif kind in (0x80, 0x90) and on.get((ch, a)):
                notes.append((on[(ch, a)].pop(0) / div, tick / div, a))
    return sorted(notes)


STEP = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}
ORDER = 'cdefgab'
# The engraving's own names for its four voices: it calls the alto "tenor" and the tenor "alt".
VOICES = {'S': 'soprane', 'A': 'tenor', 'T': 'alt', 'B': 'bass'}


def read_voice(src, name):
    """One voice of the LilyPond source: the small part of the language it uses (relative pitches, ties, one chord)."""
    i = src.index(name + ' = ')
    j = src.index('{', i)
    depth, k = 0, j
    while True:
        depth += (src[k] == '{') - (src[k] == '}')
        k += 1
        if depth == 0:
            break
    head, body = src[i:j], src[j + 1:k - 1]
    m = re.search(r"\\relative ([a-g])([',]*)", head)
    prev = (ORDER.index(m.group(1)), 3 + m.group(2).count("'") - m.group(2).count(','))
    body = re.sub(r'%[^\n]*', '', body)
    body = re.sub(r'\\barNumberCheck\s*#\d+', '', body)
    body = re.sub(r'\^?_?\\(prall|downmordent|fermata)', r' !\1 ', body)
    body = re.sub(r'\\(voiceOne|voiceTwo|break|stemUp|stemDown|stemNeutral|bar)\b', '', body).replace('"|."', '')
    note = r"[a-g](?:is|es|s)?!?[',]*"

    def pitch(tok, prev):
        m = re.match(r"([a-g])(is|es|s)?!?([',]*)", tok)
        st, o = ORDER.index(m.group(1)), prev[1]
        o += -1 if st - prev[0] > 3 else 1 if st - prev[0] < -3 else 0
        o += m.group(3).count("'") - m.group(3).count(',')
        return (st, o), 12 * (o + 1) + STEP[ORDER[st]] + {'is': 1, 'es': -1, 's': -1, None: 0}[m.group(2)]

    t, dur, tie, notes = F(0), F(1, 4), False, []
    for k in re.findall(r"![a-z]+|<[^>]*>[\d.]*|" + note.replace('[a-g]', '[a-gr]') + r"\d*\.*|~|\|", body):
        if k == '|':
            assert t.denominator == 1, (name, t)
            continue
        if k == '~':
            tie = True
            continue
        if k[0] == '!':
            if k != '!fermata':
                notes[-1]['orn'] = k[1:]
            continue
        m = re.search(r'(\d+)(\.*)$', k)
        if m:
            dur = F(1, int(m.group(1))) * (2 - F(1, 2 ** len(m.group(2))))
        if k[0] == 'r':
            t += dur
            tie = False
            continue
        chord = re.findall(note, k) if k[0] == '<' else [k]
        first = None
        at = prev
        for tok in chord:
            at, p = pitch(tok, at)
            first = first or at
            if tie and notes and notes[-1]['p'] == p:
                notes[-1]['off'] = float((t + dur) * 4)
            else:
                notes.append({'on': float(t * 4), 'off': float((t + dur) * 4), 'p': p, 'step': at[0] + 7 * at[1]})
        prev, tie = first, False
        t += dur
    return notes


SHAPE = [0.5, 0.5, 0.75, 0.125, 0.125]
STEPS = [1, 1, 1, 1, -1, -1, 3, -4, 3]


def find_entries(voices):
    """Every entry of the subject: four steps up, the dotted turn, and then its leaps for as far as the voice keeps to it."""
    out = []
    for v, ns in voices.items():
        for i in range(len(ns) - 7):
            w = ns[i:i + 10]
            d = [b['on'] - a['on'] for a, b in zip(w, w[1:])]
            s = [b['step'] - a['step'] for a, b in zip(w, w[1:])]
            if d[0] >= 0.5 and np.allclose(d[1:6], SHAPE) and s[:6] == STEPS[:6]:
                n = 7
                while n < 10 and s[n - 1] == STEPS[n - 1]:
                    n += 1
                out.append({'voice': v, 'first': i, 'count': n, 'on': ns[i]['on']})
    out.sort(key=lambda e: e['on'])
    for k, e in enumerate(out):
        for j in range(e['first'], e['first'] + e['count']):
            voices[e['voice']][j]['entry'] = k
            voices[e['voice']][j]['nth'] = j - e['first']
    return out


# ------------------------------------------------------------------ the playing


def curve(points):
    """A smooth line through (x, y) points: monotone between them, flat past the ends."""
    xs, ys = np.array([p[0] for p in points], float), np.array([p[1] for p in points], float)
    h, d = np.diff(xs), np.diff(ys) / np.diff(xs)
    m = np.zeros(len(xs))
    for i in range(1, len(xs) - 1):
        if d[i - 1] * d[i] > 0:
            w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]
            m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])

    def f(x):
        if x <= xs[0]:
            return float(ys[0])
        if x >= xs[-1]:
            return float(ys[-1])
        i = int(np.searchsorted(xs, x, side='right') - 1)
        u = (x - xs[i]) / h[i]
        return float(ys[i] * (1 + 2 * u) * (1 - u) ** 2 + m[i] * h[i] * u * (1 - u) ** 2 + ys[i + 1] * u * u * (3 - 2 * u) + m[i + 1] * h[i] * u * u * (u - 1))

    return f


def clock(bpm, bend, length):
    """Beats to seconds, given the tempo as a share of `bpm` at each beat."""
    step = 1 / 64
    grid = np.arange(0, length + 1 + step, step)
    spb = np.array([60 / (bpm * bend(b)) for b in grid])
    secs = np.concatenate([[0], np.cumsum((spb[:-1] + spb[1:]) / 2 * step)])
    return lambda b: float(np.interp(b, grid, secs))


def dips(points):
    """Tempo that gives way into each (beat, depth, before, after) and picks up again."""

    def f(b):
        v = 0.0
        for at, depth, before, after in points:
            if at - before < b <= at:
                v = max(v, depth * ((b - at + before) / before) ** 2)
            elif at < b < at + after:
                v = max(v, depth * (1 - (b - at) / after) ** 2)
        return v

    return f


# How far each bar of the prelude is from home, as a velocity: the chord, and where the phrase is going.
TENSION = [
    45, 46, 49, 46, 49, 54, 51, 47,  # C | ii/C | V7/B | C || vi/C | V7/V | V/B | IM7/B
    45, 49, 49, 54, 51, 53, 47, 43,  # vi7 | V7/V | V || dim/G | ii/F | dim/F | C/E | IVM7/E
    43, 45, 42, 46, 44, 52, 57, 52,  # ii7 | V7 | C, an octave down || V7/IV | IVM7 | dim/F# | dim/Ab | V7
    54, 57, 60, 69, 64, 58, 53, 48,  # over the dominant: I | V4 | V7 | dim (the top) | I | V4 | V7 || V7/IV over C
    45, 42, 38,                      # IV/C | V7/C | C
]
PRELUDE_BPM = 69.0
FUGUE_BPM = 63.0


def play_prelude(notes):
    bar = 4.0
    arcs = curve([(0, 0.95), (8, 1.0), (16, 0.985), (30, 1.02), (44, 0.985), (54, 1.015), (72, 0.965), (84, 1.0), (92, 1.0), (108, 0.985), (116, 0.99), (128, 0.985), (134, 0.92), (137, 0.80), (139, 0.60), (140, 0.48)])
    give = dips([(44, 0.05, 3, 2), (72, 0.09, 3, 2.5), (92, 0.04, 2, 2), (108, 0.05, 2, 2), (128, 0.05, 3, 2)])
    now = clock(PRELUDE_BPM, lambda b: arcs(b) - give(b), 140)
    level = curve([(i * bar + 1.0, v) for i, v in enumerate(TENSION)])
    out = []
    sway = 0.0
    for on, off, p in notes:
        b = int(on // bar)
        half = int((on % bar) // 2)
        k = int(round((on % 2) / 0.25))
        free = b >= 32  # the last two arpeggios, once each, and the last chord
        t = now(on)
        v = level(on)
        if b == 34:
            role = 'chord'
            v += {36: 6, 48: 1, 64: -3, 67: -4, 72: 5}[p]
            # The last chord, rolled from the bottom as slowly as the bar has become.
            t += 0.062 * [36, 48, 64, 67, 72].index(p)
        else:
            role = 'bass' if (k == 0 and (half == 0 or not free)) else 'tenor' if (k == 1 and (half == 0 or not free)) else 'upper'
            if role == 'bass':
                v += 6 if half == 0 else 3
            elif role == 'tenor':
                v += 0
            else:
                # The arpeggio leans up to its top note, more the first time than the second.
                v += {2: -4, 3: -3, 4: 2.5, 5: -4.5, 6: -3, 7: 0.5}.get(k, -2) if not free else 3.5 * math.sin(math.pi * ((on % bar) - 0.5) / 3.5) - 2.5
            # The figure's second time is the first time's echo, less so as the tension grows.
            if half == 1 and not free:
                v -= 4.5 - 2.5 * np.clip((level(on) - 47) / 18, 0, 1)
            # The bass is laid; the rest of the figure follows a breath behind it and has caught up by its top note.
            lay = 0.020 if half == 0 else 0.010
            t += lay * (0 if k == 0 else max(0, 1 - (k - 1) / 6))
        sway = 0.86 * sway + rng.normal(0, 0.0013)
        t += sway
        v += rng.normal(0, 0.9)
        out.append({'t': t, 'end': now(off) if b < 34 else now(136) + 4.6, 'p': p, 'v': v, 'voice': role, 'beat': on})
    downs = [now(b * 2.0) for b in range(68)] + [now(136)]
    ups = [d + 0.045 for d in downs[1:]] + [now(136) + 4.9]
    return out, now, ups


def play_fugue(voices, entries):
    level = curve([(0, 46), (6, 48), (14, 51), (24, 55), (34, 54), (44, 53), (51.5, 49), (53, 46), (58, 53), (64, 59), (70, 62), (72.5, 54), (76, 52), (82, 57), (88, 62), (92, 63), (97, 57), (101, 50), (104, 44), (106, 40)])
    arcs = curve([(0, 0.96), (4, 1.0), (24, 1.015), (40, 1.01), (56, 1.0), (66, 1.03), (80, 1.015), (92, 0.99), (100, 0.95), (104, 0.84), (105.5, 0.66), (106, 0.55), (108, 0.55)])
    give = dips([(24, 0.03, 2, 2), (52, 0.12, 3, 2.5), (72, 0.09, 2.5, 2), (92, 0.08, 3, 3)])
    now = clock(FUGUE_BPM, lambda b: arcs(b) - give(b), 108)
    base = {'S': 1.5, 'A': -2.5, 'T': -1.5, 'B': 1.0}
    out = []
    for v, ns in voices.items():
        sway = 0.0
        lo, hi = min(n['p'] for n in ns), max(n['p'] for n in ns)
        for i, n in enumerate(ns):
            on, off, p = n['on'], n['off'], n['p']
            dur = off - on
            nxt = ns[i + 1] if i + 1 < len(ns) else None
            vel = level(on) + base[v]
            subject = 'entry' in n
            if subject:
                # Up the scale to the dotted note, back a little over the turn, and up again to the leap it is named by.
                vel += 6.5 + [0, 1.2, 2.4, 5.0, 1.0, 0.5, 2.5, 6.0, 3.0, 4.0][n['nth']]
            else:
                vel += -3.5 + 4 * ((p - lo) / (hi - lo) - 0.5)
                # Running sixteenths lean on their beats.
                if dur <= 0.26:
                    vel += 1.8 if (on * 2) % 1 == 0 else -1.4
                if on % 4 == 0:
                    vel += 1.5
                elif on % 2 == 0:
                    vel += 0.8
            sway = 0.8 * sway + rng.normal(0, 0.0016)
            # The louder a voice, the sooner it speaks.
            t = now(on) + sway - 0.0007 * np.clip(vel - 50, -10, 16) + 0.006
            # Touch.
            if nxt is None or nxt['on'] - off > 0.2:
                held = 0.94
            elif dur <= 0.26:
                held = 1.04
            else:
                leap = abs(nxt['p'] - p)
                held = 0.9 if dur <= 0.5 else 0.96
                if leap >= 5:
                    held -= 0.10
                elif leap <= 2 and dur > 0.5:
                    held = 1.0
            end = now(on + dur * held) if on < 106 and p != 48 else now(off)
            if on >= 104 and dur >= 2:
                # The last chord: gathered from the bottom, held as long as the hand would.
                end = now(106) + 5.2
                t += {76: 0.05, 79: 0.10, 84: 0.17}.get(p, 0)
                vel += {84: 5, 76: -2, 79: -2}.get(p, 0)
            if v == 'B' and dur >= 8:
                end = now(106) + 5.2
                vel += 6
            vel += rng.normal(0, 0.9)
            row = {'t': t, 'end': end, 'p': p, 'v': vel, 'voice': v, 'beat': on}
            if subject:
                row['entry'] = n['entry']
                row['nth'] = n['nth']
            orn = n.get('orn')
            if orn:
                # A short trill from the note above, on the beat, and then the note itself.
                up = p + (1 if (p % 12) in (4, 11) else 2)
                seq = [p, p - 1 if (p % 12) in (0, 5) else p - 2, p] if orn == 'downmordent' else [up, p, up, p]
                if orn == 'downmordent' and p % 12 == 11:
                    seq[1] = p - 2
                each = 0.068
                for j, q in enumerate(seq):
                    last = j == len(seq) - 1
                    r = {**row, 't': t + j * each, 'end': end if last else t + (j + 1) * each + 0.012, 'p': q, 'v': vel - 2.5 * (0 if j == 0 else 1), 'grace': 0 if last else 1}
                    out.append(r)
                continue
            out.append(row)
    # A little pedal through the pedal point, changed with the harmony, to carry the bass to the end.
    ups = [now(b) + 0.05 for b in np.arange(92, 106, 1.0)] + [now(106) + 5.6]
    return out, now, ups


# ------------------------------------------------------------------ the piano

NAMES = {'C': 0, 'D#': 3, 'F#': 6, 'A': 9}
# The velocities each of the sixteen layers was mapped to in the instrument's own sfz.
LAYERS = [(1, 1, 26), (2, 27, 34), (3, 35, 36), (4, 37, 43), (5, 44, 46), (6, 47, 50), (7, 51, 56), (8, 57, 64), (9, 65, 72), (10, 73, 80), (11, 81, 87), (12, 88, 94)]


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)


class Piano:
    """
    The samples, with their loudness evened: a layer is chosen by velocity for its tone, and its level is then set by
    one smooth curve of velocity (fitted to the layers' own levels), so a crescendo has no steps where layers change.
    """

    def __init__(self, root):
        self.dir = root
        self.cache = {}
        self.roots = {12 * (o + 1) + s: f'{n}{o}' for o in range(1, 7) for n, s in NAMES.items() if os.path.exists(os.path.join(root, f'{n}{o}v7.flac'))}
        self.levels = {}

    def sample(self, name, layer):
        key = (name, layer)
        if key not in self.cache:
            x = decode(os.path.join(self.dir, f'{name}v{layer}.flac'))
            env = np.abs(x).max(1)
            at = int(np.argmax(env > env.max() * 0.045))
            x = x[max(0, at - 30):].copy()
            x[:24] *= np.linspace(0, 1, 24, dtype=np.float32)[:, None]
            body = x[int(0.01 * SR):int(0.45 * SR)]
            self.cache[key] = (x, 10 * math.log10(float((body ** 2).mean()) + 1e-12))
        return self.cache[key]

    def fit(self, pitches):
        """The level curve: a line in dB over velocity for each root, smoothed across the roots."""
        used = sorted({self.root(p) for p in pitches})
        fits = []
        for r in used:
            pts = [((lo + hi) / 2, self.sample(self.roots[r], layer)[1]) for layer, lo, hi in LAYERS[1:11]]
            fits.append(np.polyfit([p[0] for p in pts], [p[1] for p in pts], 1))
        fits = np.array(fits)
        xs = np.array(used, float)
        self.slope = float(fits[:, 0].mean())
        at60 = fits[:, 0] * 60 + fits[:, 1]
        self.keyed = np.polyfit(xs, at60, 2)

    def root(self, p):
        return min(self.roots, key=lambda r: (abs(r - p), r))

    def level(self, p, v):
        return float(np.polyval(self.keyed, p)) + self.slope * 1.55 * (v - 60)

    def voice(self, p, v):
        r = self.root(p)
        layer = next(n for n, lo, hi in LAYERS if v <= hi + 0.5)
        x, has = self.sample(self.roots[r], layer)
        return x, 2 ** ((p - r) / 12), 10 ** ((self.level(p, v) - has) / 20)

    def release(self, p):
        key = ('rel', p)
        if key not in self.cache:
            path = os.path.join(self.dir, f'rel{p - 20}.flac')
            self.cache[key] = decode(path) if os.path.exists(path) else None
        return self.cache[key]


def resample(x, ratio, n):
    """`n` frames of `x` read at `ratio`, by Catmull-Rom."""
    pos = np.arange(n, dtype=np.float64) * ratio
    i = pos.astype(np.int64)
    f = (pos - i)[:, None].astype(np.float32)
    at = lambda k: x[np.clip(k, 0, len(x) - 1)]
    p0, p1, p2, p3 = at(i - 1), at(i), at(i + 1), at(i + 2)
    return p1 + 0.5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0)))


def damper(p):
    return 0.07 + 0.24 * float(np.clip((72 - p) / 40, 0, 1))


def render(buf, notes, ups, piano, half, finals):
    ups = np.array(sorted(ups))
    for n in notes:
        x, ratio, gain = piano.voice(n['p'], n['v'])
        key_off = n['end']
        later = ups[ups > key_off] if len(ups) else []
        # Only a note let go while the pedal is down is held by it: the fugue's pedal begins at its first change.
        pedal = len(later) and (half is not None) and key_off > ups[0] - 4.0
        stop = float(later[0]) if pedal else key_off
        tau = damper(n['p'])
        if stop in finals or key_off in finals:
            tau *= 5
        dur = min(len(x) / ratio / SR, stop - n['t'] + 9 * tau)
        m = int(dur * SR)
        if m <= 0:
            continue
        y = resample(x, ratio, m) * gain
        tt = np.arange(m, dtype=np.float32) / SR + n['t']
        env = np.ones(m, dtype=np.float32)
        if pedal and stop > key_off:
            env *= np.where(tt > key_off, np.exp(-np.clip(tt - key_off, 0, None) / half), 1).astype(np.float32)
        env *= np.where(tt > stop, np.exp(-np.clip(tt - stop, 0, None) / tau), 1).astype(np.float32)
        fade = min(m, 441)
        env[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
        s = int(round(n['t'] * SR))
        e = min(len(buf), s + m)
        buf[s:e] += (y * env[:, None])[:e - s]
        rel = piano.release(n['p'])
        if rel is not None and stop not in finals and not n.get('grace'):
            s = int(round(stop * SR))
            e = min(len(buf), s + len(rel))
            if e > s:
                buf[s:e] += rel[:e - s] * 10 ** (-40 / 20) * (n['v'] / 64)


def room(seconds, seed):
    """A small stone room: a few near reflections, then a tail whose highs die first."""
    n = int(seconds * 1.5 * SR)
    t = np.arange(n) / SR
    g = np.random.default_rng(seed)
    ir = np.zeros((n, 2))
    freqs = np.fft.rfftfreq(n, 1 / SR)
    for ch in range(2):
        spec = np.fft.rfft(g.standard_normal(n))
        tail = np.zeros(n)
        for lo, hi, share, lvl in [(80, 300, 1.05, 0.9), (300, 1800, 1.0, 1.0), (1800, 5000, 0.72, 0.8), (5000, 12000, 0.42, 0.5)]:
            band = np.fft.irfft(np.where((freqs >= lo) & (freqs < hi), spec, 0), n)
            tail += lvl * band * np.exp(-6.91 * t / (seconds * share))
        tail *= np.clip((t - 0.016) / 0.035, 0, 1)
        ir[:, ch] = tail
        for d, a in [(0.0093, 0.42), (0.0141, 0.34), (0.0197, 0.30), (0.0268, 0.22), (0.0361, 0.17)]:
            ir[int((d + 0.0011 * g.standard_normal()) * SR), ch] += a * 3.2 * (1 if g.random() > 0.5 else -1)
    return (ir / np.sqrt((ir ** 2).sum(0))).astype(np.float32)


def convolve(x, ir):
    size = 1 << math.ceil(math.log2(len(x) + len(ir)))
    out = np.zeros_like(x)
    for c in range(2):
        out[:, c] = np.fft.irfft(np.fft.rfft(x[:, c], size) * np.fft.rfft(ir[:, c], size), size)[:len(x)]
    return out


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    src, sal = sys.argv[1], sys.argv[2]
    prelude = read_midi(os.path.join(src, 'wtk1-prelude1.mid'))
    ly = open(os.path.join(src, 'wtk1-fugue1.ly'), encoding='utf8').read()
    voices = {v: read_voice(ly, name) for v, name in VOICES.items()}
    same = {(round(n['on'], 3), n['p']) for ns in voices.values() for n in ns} == {(round(on, 3), p) for on, _, p in read_midi(os.path.join(src, 'wtk1-fugue1.mid'))}
    assert same, 'the four voices are not the MIDI'
    entries = find_entries(voices)

    a, now_a, ups_a = play_prelude(prelude)
    b, now_b, ups_b = play_fugue(voices, entries)
    at_b = LEAD + now_a(136) + BETWEEN
    for n in a:
        n['t'] += LEAD
        n['end'] += LEAD
    for n in b:
        n['t'] += at_b
        n['end'] += at_b
    ups_a = [u + LEAD for u in ups_a]
    ups_b = [u + at_b for u in ups_b]
    last = at_b + now_b(106)
    duration = round(last + AFTER, 1)

    piano = Piano(sal)
    piano.fit([n['p'] for n in a + b])
    dry = np.zeros((int((duration + 0.5) * SR), 2), dtype=np.float32)
    render(dry, a, ups_a, piano, 2.6, {ups_a[-1]})
    # Two voices on one key at once are one string: the louder has it.
    keyed = {}
    for n in b:
        keyed.setdefault((n['p'], round(n['beat'], 3), n.get('grace', 0)), []).append(n)
    render(dry, [max(g, key=lambda n: (n['end'] - n['t'], n['v'])) for g in keyed.values()], ups_b, piano, 1.5, {ups_b[-1]} | {n['end'] for n in b if n['beat'] >= 105.99})
    wet = convolve(dry, room(1.9, 1722))
    mix = dry * 0.86 + wet * 0.30
    # The two microphones, brought a little nearer each other.
    mid, side = mix.mean(1, keepdims=True), (mix[:, :1] - mix[:, 1:]) / 2
    mix = np.concatenate([mid + 0.8 * side, mid - 0.8 * side], 1)
    mix *= 10 ** (-1.2 / 20) / np.abs(mix).max()
    end = int(1.5 * SR)
    mix[-end:] *= np.linspace(1, 0, end)[:, None] ** 2

    os.makedirs(os.path.dirname(OUT_AUDIO), exist_ok=True)
    tmp = OUT_AUDIO + '.wav'
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    # The encoder's own delay is written in the file's header, and players take it off, so zero stays zero.
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', tmp, '-codec:a', 'libmp3lame', '-q:a', '3', OUT_AUDIO], check=True)
    os.remove(tmp)

    def row(n):
        r = {'t': round(n['t'], 4), 'e': round(n['end'], 4), 'p': n['p'], 'v': round(float(n['v'])), 'k': n['voice'], 'b': round(n['beat'], 4)}
        for k in ('entry', 'nth', 'grace'):
            if n.get(k) is not None and (k != 'grace' or n[k]):
                r[k] = n[k]
        return r

    plan = {
        'about': 'Bach, BWV 846, played for Red Thread by scripts/shows/red-thread-render.py. Show seconds; the file is apps/rube/src/shows/versions/well-tempered/bach-bwv846.mp3, from its first sample.',
        'duration': duration,
        'prelude': {
            'from': LEAD,
            'last': round(LEAD + now_a(136), 4),
            'beats': [round(LEAD + now_a(i), 4) for i in range(137)],
            'notes': [row(n) for n in sorted(a, key=lambda n: (n['t'], n['p']))],
        },
        'fugue': {
            'from': round(at_b, 4),
            'last': round(last, 4),
            'sixteenths': [round(at_b + now_b(i / 4), 4) for i in range(106 * 4 + 1)],
            'entries': [{'voice': e['voice'], 'beat': e['on']} for e in entries],
            'notes': [row(n) for n in sorted(b, key=lambda n: (n['t'], n['p']))],
        },
    }
    with open(OUT_PLAN, 'w') as f:
        json.dump(plan, f, separators=(',', ':'))
    vs = [n['v'] for n in a + b]
    print(f'prelude {LEAD:.1f}-{LEAD + now_a(136):.1f}  fugue {at_b:.1f}-{last:.1f}  show {duration:.1f}s  {len(a)}+{len(b)} notes, {len(entries)} entries, velocity {min(vs):.0f}-{max(vs):.0f}')


if __name__ == '__main__':
    main()
