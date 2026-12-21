"""
Fantaisie-Impromptu: Chopin's Op. 66, played for the show by this script.

The show (`apps/rube/src/shows/versions/fantaisie-impromptu/`) is timed to a
performance, and the performance is made here from the Mutopia Project's
engraving, played on the Salamander Grand Piano's samples.

    python3 scripts/shows/fantaisie-render.py <mutopia dir> <salamander dir>

writes

- apps/rube/src/shows/versions/fantaisie-impromptu/chopin-fantaisie-impromptu.mp3
  (constant bit rate, so that a seek lands where the show's clock says). The
  show's zero is the file's: LEAD seconds of silence, then the first note.
- scripts/shows/plans/fantaisie-performance.json: every note as it was
  played, in show seconds, with its bar and beat, velocity and voice; every
  beat of the tempo; and the loudness of what came out. The show is timed to
  this file and check:shows holds every strike to it. Nothing is measured off
  the audio but the loudness, since these are the notes the file was made from.

Needs ffmpeg and numpy. The sources, each downloaded once:

- Mutopia Project, Mutopia-2009/09/05-1693, chopin_fantaisie-impromptu.mid,
  typeset by Guy D. Lederfein after Herrmann Scholtz's edition; public domain.
  https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1693
- Salamander Grand Piano V3 (44.1 kHz 16 bit) by Alexander Holm, CC BY 3.0.
  https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html

What the MIDI has is the notes: 3,014 of them, every one at velocity 127, in
four metronomic tempos, the trills left out and no pedal. What a pianist adds
is written down below, in the order it is applied:

1. TEMPO: a pulse for every section, phrases that go forward and settle, the
   score's own ritenutos, and the middle section's rubato beat by beat.
2. ORNAMENTS: the melody's nine trills, which the MIDI plays as plain notes.
3. VOICES: which note is the tune, the bass, the filling in, bar by bar.
4. DYNAMICS: the engraving's markings as a curve, the shape of every line on
   top of it, and the theme's four statements each at a level of its own.
5. TOUCH: the tune a little ahead of its chords or leaning late into a peak,
   the last chords rolled, a few milliseconds of hand.
6. PEDAL: down and up where the engraving says, half of it in the fast music.
"""
import json
import math
import os
import re
import struct
import subprocess
import sys
import wave

import numpy as np

SR = 44100
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT_AUDIO = os.path.join(ROOT, 'apps/rube/src/shows/versions/fantaisie-impromptu/chopin-fantaisie-impromptu.mp3')
OUT_PLAN = os.path.join(ROOT, 'scripts/shows/plans/fantaisie-performance.json')

# Silence before the first note: the ball's fall from the loft to the cellar.
LEAD = 2.75
# Seconds of ring after the last chord.
TAIL = 9.0
BARS = 138

rng = np.random.default_rng(1834)

# ------------------------------------------------------------------ the score


def vlq(d, i):
    v = 0
    while True:
        b = d[i]
        i += 1
        v = (v << 7) | (b & 0x7F)
        if not b & 0x80:
            return v, i


def read_midi(path):
    """Notes as on and off in quarters from bar 1, pitch, and the hand (track) that plays them."""
    d = open(path, 'rb').read()
    ntr, div = struct.unpack('>HH', d[10:14])
    i = 14
    notes = []
    for tr in range(ntr):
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
                t0 = on[(ch, a)].pop(0)
                notes.append({'on': t0 / div, 'off': tick / div, 'p': a, 'hand': 'R' if tr == 1 else 'L'})
    notes.sort(key=lambda n: (n['on'], n['p']))
    for n in notes:
        n['bar'] = int(n['on'] // 4) + 1
        n['beat'] = n['on'] - (n['bar'] - 1) * 4
    return notes


def q(bar, beat=0.0):
    """Quarters from the start to `beat` of `bar`."""
    return (bar - 1) * 4 + beat


# ------------------------------------------------------------------ 1. tempo

# The pulse, in quarters a minute, at a bar: straight lines between. The engraving gives four numbers (168, 60, 90,
# 168) and four words (rit., a tempo, poco a poco più tranquillo, riten.); this is what they come to.
PULSE = [
    (1.0, 158), (3.0, 122), (4.0, 146), (5.0, 156), (8.0, 162), (12.5, 158), (13.0, 150), (16.75, 156),
    (17.0, 148), (20.0, 152), (22.0, 142), (23.75, 120), (24.99, 96), (25.0, 152), (28.0, 160), (32.0, 162),
    (33.0, 164), (35.0, 168), (36.9, 176), (37.0, 142), (38.0, 146), (39.0, 134), (40.0, 116), (40.99, 78),
    # Largo, pesante.
    (41.0, 56), (41.6, 60), (42.4, 58), (42.99, 47),
    # Moderato cantabile.
    (43.0, 82), (50.0, 84), (50.5, 76), (50.99, 66), (51.0, 84), (58.5, 86), (59.0, 88), (61.5, 86), (62.99, 70),
    (63.0, 87), (70.5, 88), (71.0, 90), (73.5, 86), (74.99, 66), (75.0, 80), (80.5, 82), (81.5, 74), (82.0, 66), (82.99, 46),
    # Presto: the storm again, faster than it was.
    (83.0, 158), (84.0, 166), (90.5, 170), (91.0, 158), (94.75, 166), (95.0, 156), (98.0, 160), (100.0, 150),
    (101.75, 124), (102.99, 98), (103.0, 160), (106.0, 168), (110.0, 170), (113.0, 174), (114.9, 184),
    (115.0, 146), (116.0, 150), (117.0, 144), (118.0, 134), (118.99, 118),
    # The coda.
    (119.0, 158), (120.5, 164), (124.0, 168), (126.0, 164), (127.0, 156), (129.0, 146), (131.0, 138), (133.0, 128),
    (135.0, 114), (135.99, 100), (136.0, 92), (136.99, 58), (137.0, 60), (139.5, 60),
]

# The middle section's rubato: the pulse times this, beat by beat, over each of its four-bar phrases. Forward through
# the rising quavers, time on the note they rise to, and a breath where the line comes down.
RUBATO = {
    # aes, bes-aes-des-ees | f, aes | ges f ees f-des | aes, bes
    'call': [0.97, 0.97, 1.02, 1.07, 0.90, 0.98, 1.03, 1.02, 0.98, 1.02, 1.0, 0.93, 0.94, 1.0, 1.0, 1.03],
    # bes, ces-bes-ees-f | ges f ees f | des, f ees | ees, des
    'answer': [1.0, 1.0, 1.05, 1.08, 0.90, 0.98, 1.02, 1.0, 0.96, 0.97, 0.92, 0.90, 0.93, 0.97, 0.98, 0.93],
    # aes, bes a bes c | aes, c-bes-aes-fes-des-bes | ees, bes a bes ees | aes, bes des-c-bes
    'turn': [1.0, 1.02, 1.0, 1.04, 0.98, 0.86, 1.02, 0.94, 0.97, 1.02, 1.0, 1.0, 0.98, 1.0, 0.97, 0.90],
}
SONG = [(43, 'call'), (47, 'answer'), (51, 'call'), (55, 'answer'), (59, 'turn'), (63, 'call'), (67, 'answer'),
        (71, 'turn'), (75, 'call'), (79, 'answer')]


def tempo_map():
    """Quarters to seconds from the first note, on a fine grid."""
    step = 1 / 96
    grid = np.arange(0, q(BARS + 1) + step, step)
    bpm = np.interp(grid / 4 + 1, [b for b, _ in PULSE], [v for _, v in PULSE])
    lilt = np.ones_like(grid)
    # The fast music's phrases, four bars each: into the middle, and settling over the last two beats.
    for first, last in [(5, 12), (25, 32), (83, 90), (103, 110)]:
        for b in range(first, last + 1, 4):
            u = (grid - q(b)) / 16
            inside = (u >= 0) & (u < 1)
            lilt[inside] *= (1 + 0.028 * np.sin(np.pi * u[inside]) - 0.05 * np.clip((u[inside] - 0.86) / 0.14, 0, 1))
    for b, name in SONG:
        shape = np.array(RUBATO[name])
        for k in range(16):
            u = grid - q(b) - k
            inside = (u >= 0) & (u < 1)
            nxt = shape[k + 1] if k < 15 else shape[k]
            # Each beat eases into the next.
            s = u[inside] ** 2 * (3 - 2 * u[inside])
            lilt[inside] *= shape[k] + (nxt - shape[k]) * s
    spb = 60 / (bpm * lilt)
    secs = np.concatenate([[0], np.cumsum(spb[:-1] * step)])

    # Three places where the music stops for longer than its notes: after the storm's last chord, before the storm
    # comes back, and over the last chord but one.
    holds = [(q(41), 0.55), (q(83), 0.30), (q(138), 0.35)]
    for at, extra in holds:
        secs = secs + extra * (grid >= at - 1e-9)

    def clock(beat):
        return float(np.interp(beat, grid, secs))

    return clock


# ------------------------------------------------------------------ 2. ornaments

# The trills of the middle section: bar, beat, the note, the note above it.
TRILLS = [(43, 2.0, 70, 72), (47, 2.0, 71, 72), (51, 2.0, 70, 72), (55, 2.0, 71, 72), (63, 2.0, 70, 72),
          (67, 2.0, 71, 72), (75, 2.0, 70, 72), (79, 2.0, 71, 72), (59, 2.0, 70, 72), (71, 2.0, 70, 72)]


def ornament(notes):
    out = []
    for n in notes:
        t = next((t for t in TRILLS if t[0] == n['bar'] and abs(t[1] - n['beat']) < 1e-6 and t[2] == n['p'] and n['hand'] == 'R'), None)
        if not t:
            out.append(n)
            continue
        # Note, upper, note, quickly, and the note held on: a shake, in time, from the note itself.
        long = n['off'] - n['on']
        d = 0.115
        for k, p in enumerate([t[2], t[3], t[2]]):
            on = n['on'] + k * d
            off = n['on'] + (k + 1) * d if k < 2 else n['on'] + long
            out.append({**n, 'on': on, 'off': off, 'p': p, 'beat': n['beat'] + k * d, 'orn': k})
    out.sort(key=lambda n: (n['on'], n['p']))
    return out


# ------------------------------------------------------------------ 3. voices


def voices(notes):
    """
    What every note is for: `tune`, `echo` (the tune's octave under or over it), `run` (the storm's semiquavers),
    `fill`, `bass` (the lowest note of the left hand's figure, on the pedal), `figure` (the rest of it), `chord`,
    `grace`.
    """
    for n in notes:
        b, beat = n['bar'], n['beat']
        k = b - 78 if 83 <= b <= 118 else b  # the storm's second time is its first, bar for bar
        sixteenth = round(beat * 4) % 4
        if b <= 2:
            n['role'] = 'chord'
        elif n['hand'] == 'R' and 5 <= k <= 40 and not 41 <= b <= 82:
            if 13 <= k <= 16:
                n['role'] = 'tune' if sixteenth == 0 else 'echo' if sixteenth == 1 else 'fill'
            elif 17 <= k <= 24:
                n['role'] = 'echo' if sixteenth == 0 else 'tune' if sixteenth == 1 else 'fill'
            else:
                n['role'] = 'run'
        elif n['hand'] == 'R' and 43 <= b <= 82:
            short = n['off'] - n['on'] < 0.115
            n['role'] = 'grace' if (short and 'orn' not in n) or n.get('orn', 9) < 2 else 'tune'
        elif n['hand'] == 'R' and 119 <= b <= 136:
            accented = b <= 124 and sixteenth == 2
            n['role'] = 'tune' if accented else 'run'
        elif b >= 137:
            n['role'] = 'chord'
        elif n['hand'] == 'L' and 129 <= b <= 136:
            n['role'] = 'tune'
        elif n['hand'] == 'L' and (k in (35, 36, 37, 38, 39, 40)) and not 41 <= b <= 82:
            n['role'] = 'chord'
        else:
            n['role'] = 'bass' if beat % 2 < 1e-6 else 'figure'
    # The middle section's left hand has a line of its own over its figure (aes | ges f ees des): a second voice.
    for n in notes:
        if n['hand'] == 'L' and 43 <= n['bar'] <= 82 and n['off'] - n['on'] > 0.95:
            n['role'] = 'second'
    return notes


# ------------------------------------------------------------------ 4. dynamics

# The level of the right hand (or of the tune, where there is one), as a velocity at a bar: straight lines between.
# The engraving's markings, and the phrases inside them.
RIGHT = [
    (5.0, 44), (6.9, 48), (7.0, 48), (7.5, 66), (7.99, 54), (8.5, 52), (9.0, 47), (10.0, 52), (11.0, 60), (11.6, 76),
    (12.0, 66), (12.99, 50),
    (13.0, 86), (14.0, 82), (14.75, 94), (15.0, 84), (16.0, 84), (16.99, 90),
    (17.0, 56), (18.0, 54), (18.75, 70), (19.0, 64), (20.0, 54), (21.0, 58), (22.0, 52), (23.0, 50), (24.0, 42), (24.99, 34),
    (25.0, 42), (27.0, 48), (27.5, 70), (27.99, 56), (28.99, 50), (29.0, 50), (30.0, 60), (31.0, 66), (32.0, 74), (32.99, 80),
    (33.0, 72), (33.6, 84), (34.0, 78), (34.6, 90), (35.0, 94), (35.5, 88), (36.0, 84), (36.99, 106),
    (37.0, 108), (38.0, 102), (39.0, 98), (40.0, 94), (40.99, 82),
    # The song's four times. Sotto voce; more openly; from the heart; and remembered.
    (43.0, 50), (44.0, 60), (44.5, 62), (45.0, 58), (46.0, 48), (46.5, 56), (47.5, 60), (48.0, 68), (48.99, 58), (49.0, 56), (49.5, 60), (50.0, 50), (50.99, 44),
    (51.0, 54), (52.0, 66), (52.5, 68), (53.0, 62), (54.0, 52), (54.5, 64), (55.5, 66), (56.0, 74), (57.0, 60), (57.5, 66), (58.0, 56), (58.5, 48),
    (59.0, 66), (59.5, 60), (60.0, 58), (60.25, 80), (60.9, 58), (61.0, 62), (61.6, 58), (62.0, 50), (62.5, 38), (62.99, 40),
    (63.0, 58), (64.0, 72), (64.5, 76), (65.0, 70), (66.0, 58), (66.5, 78), (67.5, 78), (68.0, 86), (69.0, 72), (69.5, 76), (70.0, 64), (70.5, 54),
    (71.0, 72), (71.5, 68), (72.0, 66), (72.25, 90), (72.9, 62), (73.0, 64), (73.6, 58), (74.0, 48), (74.5, 34), (74.99, 34),
    (75.0, 42), (76.0, 50), (76.5, 52), (77.0, 48), (78.0, 40), (78.5, 56), (79.5, 58), (80.0, 64), (81.0, 50), (81.5, 52), (82.0, 44), (82.99, 38),
    # The storm again, and worse.
    (83.0, 56), (84.9, 58), (85.0, 60), (85.5, 78), (85.99, 64), (86.5, 60), (87.0, 56), (88.0, 62), (89.0, 72), (89.6, 88), (90.0, 76), (90.99, 60),
    (91.0, 96), (92.0, 92), (92.75, 104), (93.0, 94), (94.0, 94), (94.99, 100),
    (95.0, 52), (96.0, 50), (96.75, 68), (97.0, 62), (98.0, 52), (99.0, 58), (100.0, 50), (101.0, 46), (102.0, 38), (102.99, 32),
    (103.0, 50), (105.0, 58), (105.5, 82), (105.99, 68), (106.99, 62), (107.0, 64), (108.0, 74), (109.0, 80), (110.0, 88), (110.99, 94),
    (111.0, 84), (111.6, 96), (112.0, 90), (112.6, 102), (113.0, 104), (113.5, 98), (114.0, 94), (114.99, 116),
    (115.0, 118), (116.0, 112), (117.0, 108), (118.0, 106), (118.99, 100),
    # The coda: twice loud with a soft answer, then all the way down.
    (119.0, 98), (119.25, 112), (120.24, 104), (120.49, 98), (120.5, 58), (120.99, 54), (121.0, 94), (121.25, 110), (122.24, 102), (122.49, 96), (122.5, 56), (122.99, 54),
    (123.0, 96), (124.0, 98), (124.99, 92), (125.0, 86), (126.0, 74), (127.0, 58), (127.5, 48), (128.0, 42), (128.99, 34),
    (129.0, 31), (132.0, 31), (135.0, 28), (136.0, 26), (136.99, 21), (137.0, 30), (139, 27),
]
# The left hand's, under it.
LEFT = [
    (1.0, 98), (2.99, 98), (3.0, 34), (4.0, 40), (4.99, 46), (5.0, 41), (7.5, 50), (8.0, 44), (9.0, 42), (11.6, 56), (12.99, 44),
    (13.0, 58), (14.75, 64), (16.99, 62), (17.0, 42), (18.75, 50), (20.0, 42), (21.0, 46), (24.0, 34), (24.99, 30),
    (25.0, 39), (27.5, 52), (28.99, 42), (30.0, 48), (32.0, 56), (33.0, 58), (34.99, 68), (35.0, 92), (35.6, 84), (36.99, 90),
    (37.0, 116), (38.0, 112), (39.0, 110), (40.0, 104), (40.99, 96),
    # Largo.
    (41.0, 70), (41.5, 74), (42.0, 60), (42.5, 52), (42.99, 34),
    (43.0, 34), (45.0, 37), (47.9, 40), (50.99, 32), (51.0, 36), (55.9, 44), (58.99, 36), (59.0, 40), (60.25, 46), (62.5, 32), (62.99, 32),
    (63.0, 40), (66.5, 48), (67.9, 54), (70.5, 40), (71.0, 46), (72.25, 54), (74.5, 30), (75.0, 30), (79.9, 38), (82.0, 32), (82.99, 28),
    (83.0, 50), (85.5, 60), (86.99, 50), (89.6, 66), (90.99, 52), (91.0, 70), (92.75, 78), (94.99, 74), (95.0, 42), (96.75, 50), (99.0, 44), (102.99, 30),
    (103.0, 48), (105.5, 62), (107.0, 52), (110.0, 68), (112.99, 78), (113.0, 100), (113.6, 92), (114.99, 98),
    (115.0, 122), (116.0, 120), (117.0, 118), (118.0, 114), (118.99, 106),
    (119.0, 82), (120.49, 80), (120.5, 52), (120.99, 50), (121.0, 80), (122.49, 78), (122.5, 50), (122.99, 50), (123.0, 80), (124.99, 76),
    (126.0, 60), (127.0, 46), (128.0, 40),
    # Il canto un poco marcato: the song, in the bass.
    (129.0, 56), (130.0, 58), (131.0, 68), (132.0, 74), (133.0, 66), (134.0, 62), (135.0, 54), (136.0, 44), (137.0, 34), (139, 30),
]


def curve(points):
    xs, ys = [p[0] for p in points], [p[1] for p in points]
    return lambda bar, beat: float(np.interp(bar + beat / 4, xs, ys))


def dynamics(notes):
    right, left = curve(RIGHT), curve(LEFT)
    # How high a run stands in its own half bar: a line swells as it climbs.
    span = {}
    for n in notes:
        if n['role'] == 'run':
            span.setdefault((n['bar'], n['beat'] >= 2), []).append(n['p'])
    for n in notes:
        b, beat, role = n['bar'], n['beat'], n['role']
        k = b - 78 if 83 <= b <= 118 else b
        lvl = (right if n['hand'] == 'R' else left)(b, beat)
        s = round(beat * 4) % 4
        if role == 'run':
            ps = span[(b, beat >= 2)]
            lift = (n['p'] - np.mean(ps)) / 12
            v = lvl + 9 * lift + (4 if beat % 2 < 1e-6 else 2 if s == 0 else -2)
            if 37 <= k <= 40:
                # Three voices in one hand: the falling line leads, the octaves under it ring.
                v = lvl + (4 if s == 0 else -4 if s == 1 else 0 if s == 2 else -6)
            if 33 <= k <= 34 and abs(beat % 2 - 1.25) < 1e-6:
                v = lvl + 12
            if b >= 119:
                v = lvl + (2 if s == 2 else -6 if s == 3 else -3)
            if b >= 127:
                v = lvl + (3 if s == 0 else 1 if s == 2 else -2)
        elif role == 'tune' and n['hand'] == 'R':
            v = lvl + (4 if 119 <= b <= 124 else 0)
        elif role == 'tune':
            v = lvl
        elif role == 'echo':
            v = lvl - (11 if 13 <= k <= 16 else 9)
        elif role == 'fill':
            v = lvl - 24
        elif role == 'grace':
            v = lvl - 12
        elif role == 'bass':
            v = lvl + (9 if beat < 1e-6 else 5)
        elif role == 'figure':
            # The figure rises to its top note and falls back.
            top = abs((beat % 2) - 1.0)
            v = lvl - 3 + 4 * (1 - top)
        elif role == 'second':
            v = lvl + 11
        elif role == 'chord':
            v = lvl
            if b >= 137:
                v = lvl + (3 if n['p'] >= 61 else 0)
            elif n['hand'] == 'L' and k >= 37:
                v = lvl - (0 if beat == math.floor(beat) else 8)
        n['v'] = int(np.clip(round(v + rng.normal(0, 1.3)), 8, 124))
    return notes


# ------------------------------------------------------------------ 5. touch


def touch(notes, clock):
    for n in notes:
        n['t'] = LEAD + clock(n['on'])
        n['end'] = LEAD + clock(n['off'])
        b, role = n['bar'], n['role']
        slow = 43 <= b <= 82
        if slow and role == 'tune' and 'orn' not in n:
            # Leaning late into the notes the phrases rise to; elsewhere the tune is a hair ahead of its chords.
            start = max(p for p, _ in SONG if p <= b)
            peak = n['beat'] < 1e-6 and b - start in (1,)
            n['t'] += 0.034 if peak else -0.012
        elif slow and role == 'second':
            n['t'] += 0.008
        elif role == 'tune' and n['hand'] == 'L':
            n['t'] -= 0.008
        n['t'] += float(np.clip(rng.normal(0, 0.0035 if slow else 0.0022), -0.008, 0.008))
    # The last two chords, rolled from the bottom as they are written.
    for b, gap in [(137, 0.085), (138, 0.1)]:
        chord = sorted((n for n in notes if n['bar'] == b), key=lambda n: n['p'])
        for i, n in enumerate(chord):
            n['t'] += gap * i
    # The first note is on the clock exactly: the show's ball lands on it.
    for n in notes:
        if n['bar'] == 1:
            n['t'] = LEAD
    # Legato: a tune's notes are held into the next. The runs are let go a little early, under the pedal.
    tune = [n for n in notes if n['role'] == 'tune' and 43 <= n['bar'] <= 82]
    for a, b in zip(tune, tune[1:]):
        if 0 < b['t'] - a['end'] < 0.12:
            a['end'] = b['t'] + 0.03
    for n in notes:
        n['end'] = max(n['end'], n['t'] + 0.05)
    notes.sort(key=lambda n: (n['t'], n['p']))
    return notes


# ------------------------------------------------------------------ 6. pedal


def pedal(clock):
    """Where the pedal is changed, in quarters: up with the new bass and down again at once. From the engraving."""
    whole = {5, 6, 7, 8, 9, 20, 25, 26, 27, 28, 29}
    ups = []
    for b in range(3, BARS + 1):
        k = b - 78 if 83 <= b <= 118 else b
        fast = not 41 <= b <= 82
        if b == 3 or (fast and k in whole):
            ups.append(q(b))
        elif b == 4 or b in (41, 42):
            # Largo: two bars of one harmony, with a half change between.
            ups.append(q(b))
        elif fast and k == 35:
            ups += [q(b), q(b, 0.5), q(b, 2), q(b, 3)]
        elif fast and k == 36:
            # The chromatic run, dry: the pedal fluttered.
            ups += [q(b, x) for x in (0, 1, 2, 3)]
        elif fast and 37 <= k <= 39:
            ups += [q(b, x) for x in (0, 1, 2, 3)]
        elif fast and k == 40:
            ups += [q(b, x) for x in (0, 1, 2)]
        elif not fast and b in (45, 48, 53, 56, 65, 68, 77, 80):
            ups += [q(b, x) for x in (0, 1, 2, 3)]
        elif 129 <= b <= 136:
            # The song in the bass, over the murmur: changed with its notes.
            ups += {129: [q(b)], 130: [q(b, x) for x in (0, 1, 2, 3)], 131: [q(b)], 132: [q(b)], 133: [q(b), q(b, 2)],
                    134: [q(b), q(b, 2), q(b, 3)], 135: [q(b)], 136: [q(b)]}[b]
        else:
            ups += [q(b), q(b, 2)]
    return [LEAD + clock(x) + 0.03 for x in ups]


# ------------------------------------------------------------------ the piano


class Piano:
    """The Salamander's samples: sixteen velocities of every third note, each trimmed to its own attack."""

    def __init__(self, root):
        self.dir = os.path.join(root, '44.1khz16bit')
        sfz = open(os.path.join(root, 'SalamanderGrandPianoV3.sfz'), encoding='latin1').read()
        self.regions = []
        pat = r'sample=44\.1khz16bit\\([A-G]#?\d)v(\d+)\.wav\s+lokey=(\d+)\s+hikey=(\d+)\s+lovel=(\d+)(?:\s+hivel=(\d+))?(?:\s+pitch_keycenter=(\d+))?'
        for m in re.finditer(pat, sfz):
            name, layer, lo, hi, lv, hv, kc = m.groups()
            lo, hi = int(lo), int(hi)
            self.regions.append({'file': f'{name}v{layer}.wav', 'lo': lo, 'hi': hi, 'lv': int(lv), 'hv': int(hv or 127), 'center': int(kc) if kc else (lo + hi) // 2})
        self.cache = {}

    def load(self, f):
        if f not in self.cache:
            path = os.path.join(self.dir, f)
            if not os.path.exists(path):
                self.cache[f] = None
            else:
                w = wave.open(path)
                x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, w.getnchannels()).astype(np.float32) / 32768
                if not f.startswith('rel'):
                    env = np.abs(x).max(1)
                    at = int(np.argmax(env > env.max() * 0.04))
                    x = x[max(0, at - 24):]
                self.cache[f] = x
        return self.cache[f]

    def region(self, pitch, vel):
        for r in self.regions:
            if r['lo'] <= pitch <= r['hi'] and r['lv'] <= vel <= r['hv']:
                return r
        raise ValueError((pitch, vel))


def resample(x, ratio, n):
    """`n` frames of `x` read at `ratio`: cubic (Catmull-Rom) interpolation."""
    pos = np.arange(n, dtype=np.float64) * ratio
    i = pos.astype(np.int64)
    f = (pos - i)[:, None].astype(np.float32)
    last = len(x) - 1

    def at(k):
        return x[np.clip(k, 0, last)]

    p0, p1, p2, p3 = at(i - 1), at(i), at(i + 1), at(i + 2)
    return p1 + 0.5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0)))


def damper(pitch):
    """How fast a released note dies once the damper is on it, seconds; the top of the piano has no dampers."""
    if pitch >= 89:
        return None
    return 0.075 + 0.26 * float(np.clip((72 - pitch) / 40, 0, 1))


def half_pedal(bar):
    """How long a string the pedal alone is holding rings: the fast music is played on half of it, so it stays clear."""
    if bar <= 4:
        return 7.0
    if 37 <= bar <= 40 or 115 <= bar <= 118:
        return 2.2
    if bar <= 36 or 83 <= bar <= 114:
        return 1.15
    if 41 <= bar <= 42:
        return 5.0
    if bar <= 82:
        return 3.6
    if bar <= 128:
        return 1.5
    return 3.2 if bar <= 136 else 9.0


def render(notes, ups, length, piano):
    buf = np.zeros((int(length * SR), 2), dtype=np.float32)
    ups = np.array(sorted(ups))
    final = max(ups) - 1e-6
    # A key struck again takes its string back from the note before.
    again = {}
    for n in reversed(notes):
        n['again'] = again.get(n['p'], math.inf)
        again[n['p']] = n['t']
    for n in notes:
        r = piano.region(n['p'], n['v'])
        x = piano.load(r['file'])
        ratio = 2 ** ((n['p'] - r['center']) / 12)
        # Within a layer the velocity still counts for a little, so sixteen layers do not make sixteen steps.
        span = max(1, r['hv'] - r['lv'])
        gain = 10 ** ((-3.0 * (1 - (n['v'] - r['lv']) / span)) / 20)
        key_off = n['end'] - 0.02
        nxt = ups[ups > key_off]
        held = float(nxt[0]) if len(nxt) else length
        tau = damper(n['p'])
        stop = max(key_off, held)
        ring = (len(x) / ratio) / SR
        dur = min(ring, (stop - n['t']) + (8 * tau if tau else 20), n['again'] - n['t'] + 0.06, length - n['t'])
        m = int(dur * SR)
        if m <= 0:
            continue
        y = resample(x, ratio, m) * gain
        tt = np.arange(m, dtype=np.float32) / SR + n['t']
        env = np.ones(m, dtype=np.float32)
        if held > key_off:
            env *= np.where(tt > key_off, np.exp(-np.clip(tt - key_off, 0, None) / half_pedal(n['bar'])), 1).astype(np.float32)
        if tau:
            env *= np.where(tt > stop, np.exp(-np.clip(tt - stop, 0, None) / tau), 1).astype(np.float32)
        fade = min(m, int(0.05 * SR) if n['again'] < math.inf else 441)
        env[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
        y *= env[:, None]
        start = int(round(n['t'] * SR))
        end = min(len(buf), start + m)
        buf[start:end] += y[:end - start]
        # The damper coming down on the string: the key's own release, very quiet.
        if tau and n['role'] in ('tune', 'bass', 'chord') and stop < final:
            rel = piano.load(f"rel{n['p'] - 20}.wav")
            if rel is not None:
                s = int(round(stop * SR))
                e = min(len(buf), s + len(rel))
                if s < len(buf):
                    buf[s:e] += rel[:e - s] * 10 ** (-46 / 20) * (n['v'] / 64)
    return buf


def room(seconds=2.0, seed=66):
    """A small hall's impulse response: a few early reflections, then a diffuse tail that darkens as it dies."""
    n = int(seconds * 1.6 * SR)
    t = np.arange(n) / SR
    g = np.random.default_rng(seed)
    ir = np.zeros((n, 2))
    for ch in range(2):
        spec = np.fft.rfft(g.standard_normal(n))
        freqs = np.fft.rfftfreq(n, 1 / SR)
        tail = np.zeros(n)
        for lo, hi, rt in [(90, 250, seconds * 1.05), (250, 2000, seconds), (2000, 6000, seconds * 0.68), (6000, SR / 2, seconds * 0.4)]:
            tail += np.fft.irfft(np.where((freqs >= lo) & (freqs < hi), spec, 0), n) * np.exp(-6.91 * t / rt)
        tail *= np.clip((t - 0.02) / 0.03, 0, 1)
        ir[:, ch] = tail
        for d, a in [(0.009, 0.5), (0.015, 0.38), (0.022, 0.3), (0.031, 0.22), (0.043, 0.16)]:
            ir[int((d + 0.002 * g.standard_normal()) * SR), ch] += a * (1 if g.random() > 0.5 else -1) * 3
    ir /= np.sqrt((ir ** 2).sum(0))
    return ir


def convolve(x, ir):
    size = 1 << int(math.ceil(math.log2(len(x) + len(ir))))
    out = np.zeros_like(x)
    for c in range(2):
        out[:, c] = np.fft.irfft(np.fft.rfft(x[:, c], size) * np.fft.rfft(ir[:, c], size), size)[:len(x)]
    return out


def shelf(x, freq, db):
    """A gentle shelf above `freq`: the top of a close microphone, taken off."""
    size = 1 << int(math.ceil(math.log2(len(x))))
    f = np.fft.rfftfreq(size, 1 / SR)
    h = 10 ** (db / 20 * (1 / (1 + (freq / np.maximum(f, 1)) ** 2)))
    return np.stack([np.fft.irfft(np.fft.rfft(x[:, c], size) * h, size)[:len(x)] for c in range(2)], 1).astype(np.float32)


def level(x):
    """
    A hand on the fader. The samples' own range, pianissimo to fortissimo, is about 40 dB, more than a laptop or a phone
    in a room can carry: the last chords would be lost. A slow gain (seconds, looking ahead) lifts the quiet music by a
    seventh of the way to the loud, a few decibels, so that every phrase keeps its shape and the storm still stands well
    over the song; then a fast limiter catches the peaks of the loudest chords.
    """
    hop = SR // 50
    n = len(x) // hop
    e = np.sqrt((x[:n * hop].reshape(n, hop, 2) ** 2).mean((1, 2)) + 1e-12)
    win = np.hanning(int(2.6 * 50))
    win /= win.sum()
    slow = np.sqrt(np.convolve(e ** 2, win, 'same') + 1e-12)
    db = 20 * np.log10(slow)
    loud = np.percentile(db, 95)
    cut = (loud - db) * 0.15
    cut = np.clip(cut, 0, 5)
    # Nothing is brought up out of silence.
    cut *= np.clip((db - (loud - 46)) / 12, 0, 1)
    ease = np.hanning(int(1.6 * 50))
    ease /= ease.sum()
    cut = np.convolve(np.pad(cut, len(ease), 'edge'), ease, 'same')[len(ease):-len(ease)]
    g = np.interp(np.arange(len(x)), np.arange(n) * hop + hop / 2, 10 ** (cut / 20))
    x = x * g[:, None]
    # The limiter: 4 ms ahead, 120 ms to let go.
    x /= np.percentile(np.abs(x).max(1), 99.995)
    ceil = 10 ** (-1.2 / 20)
    drive = x * 1.05
    peak = np.abs(drive).max(1)
    want = np.minimum(1, ceil / np.maximum(peak, 1e-9))
    block = 64
    m = len(want) // block + 1
    w = np.pad(want, (0, m * block - len(want)), constant_values=1).reshape(m, block).min(1)
    ahead = 3
    w = np.min(np.stack([np.pad(w[k:], (0, k), constant_values=1) for k in range(ahead + 1)]), 0)
    out = np.empty(m)
    gain, rel = 1.0, math.exp(-block / SR / 0.12)
    for i in range(m):
        gain = min(w[i], 1 - (1 - gain) * rel)
        out[i] = gain
    g = np.interp(np.arange(len(x)), np.arange(m) * block + block / 2, out)
    return (np.clip(drive * g[:, None], -ceil, ceil)).astype(np.float32)


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    raw = read_midi(os.path.join(sys.argv[1], 'chopin_fantaisie-impromptu.mid'))
    clock = tempo_map()
    notes = touch(dynamics(voices(ornament(raw))), clock)
    last = max(n['t'] for n in notes)
    length = math.ceil((last + TAIL) * 10) / 10
    print(f'{len(raw)} notes in the engraving, {len(notes)} played; {length:.1f} s')
    marks = [1, 3, 5, 13, 25, 33, 37, 41, 43, 51, 59, 63, 71, 75, 83, 91, 103, 111, 115, 119, 129, 137, 138]
    print('  '.join(f'{b}:{LEAD + clock(q(b)):.1f}' for b in marks))
    if len(sys.argv) > 3 and sys.argv[3] == '--dry':
        return

    dry = render(notes, pedal(clock), length, Piano(sys.argv[2]))
    wet = convolve(dry, room())
    mix = shelf(dry * 0.84 + wet.astype(np.float32) * 0.27, 7500, -2.0)
    mix = level(mix)
    # The hall's last breath, down to nothing.
    fade = int(3.5 * SR)
    mix[-fade:] *= (np.cos(np.linspace(0, np.pi, fade)) * 0.5 + 0.5)[:, None].astype(np.float32)
    os.makedirs(os.path.dirname(OUT_AUDIO), exist_ok=True)
    tmp = OUT_AUDIO + '.wav'
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', tmp, '-codec:a', 'libmp3lame', '-b:a', '160k', OUT_AUDIO], check=True)
    os.remove(tmp)

    hop = SR // 10
    rms = np.sqrt((mix[: len(mix) // hop * hop].reshape(-1, hop, 2) ** 2).mean((1, 2)))
    plan = {
        'about': 'Chopin, Fantaisie-Impromptu, Op. 66, played for the show by scripts/shows/fantaisie-render.py from the Mutopia Project engraving. Show seconds, which are the seconds of chopin-fantaisie-impromptu.mp3. t: when the hammer lands; p: MIDI pitch; v: velocity; h: hand; r: voice; b, q: bar, and quarters into it.',
        'duration': length,
        'lead': LEAD,
        'beats': [round(LEAD + clock(x), 4) for x in range(0, BARS * 4 + 1)],
        'rms': [round(float(v), 4) for v in rms],
        'notes': [{'t': round(n['t'], 4), 'e': round(n['end'], 3), 'p': n['p'], 'v': n['v'], 'h': n['hand'], 'r': n['role'], 'b': n['bar'], 'q': round(n['beat'], 4)} for n in notes],
    }
    with open(OUT_PLAN, 'w') as f:
        json.dump(plan, f, separators=(',', ':'))
    print(f'wrote {OUT_AUDIO} and {OUT_PLAN}')


if __name__ == '__main__':
    main()
