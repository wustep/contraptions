"""The Long Hand. Original score in 6/8, two beats to the bar, 40 dotted quarters a minute.

Render with Python, NumPy and SciPy, then encode with ffmpeg (see THE_LONG_HAND.md).
All the sound starts here, including the air, the pins and the pawls. MIT.
"""
import sys
import numpy as np
from scipy.signal import butter, sosfilt, oaconvolve
from scipy.io.wavfile import write

RATE = 44100
TAU = 2 * np.pi
random = np.random.default_rng(806)
mix = np.zeros((144 * RATE, 2), dtype=np.float32)
# Bass, open fifths, inner voices and a high suspension. The top note walks.
D = (38, 45, 50, 53, 57, 64)
B = (34, 41, 50, 53, 57, 62)
G = (31, 43, 50, 53, 58, 65)
C = (36, 43, 48, 52, 55, 62)
F = (29, 41, 48, 53, 57, 60)
A = (33, 40, 48, 52, 55, 64)
S = (33, 45, 50, 52, 57, 62)
E = (28, 40, 47, 50, 55, 62)
H = (35, 42, 50, 54, 57, 64)
LIGHT = (38, 45, 50, 54, 57, 64)
bars = [
    D, D, B, G, D, C, B, S,              # balance / spring
    D, F, C, G, B, D, G, C, B, S,        # first light / rings
    D, D, E, E, H, H, B, G, A, S,        # tides
    D, D, C, B, G, B, S,                 # wire
    B, C, D, F, G, S, LIGHT, LIGHT,      # return
    LIGHT, H, LIGHT, LIGHT, LIGHT,       # coda
]


def clock(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def hz(n):
    return 440 * 2 ** ((n - 69) / 12)


def put(at, wave, gain, pan=0):
    start = round(at * RATE)
    end = min(len(mix), start + len(wave))
    wave = gain * wave[:end-start]
    mix[start:end, 0] += wave * np.sqrt(1 - pan)
    mix[start:end, 1] += wave * np.sqrt(1 + pan)


def air(t, lo, hi):
    return sosfilt(butter(2, [lo, hi], fs=RATE, btype='bandpass', output='sos'), random.normal(size=len(t)))


def felt(at, pitch, gain, pan=0, bell=False):
    t = clock(6 if bell else 4.5)
    f = hz(pitch)
    y = np.zeros_like(t)
    spectrum = (1, 2.014, 2.71, 4.106, 5.37, 7.43) if bell else (1, 2.001, 3.006, 4.016, 5.04, 6.08)
    for i, partial in enumerate(spectrum):
        cycle = TAU * f * partial * t
        life = (2.2 if bell else 1.42) * (220/f)**0.29 / (1 + i * 0.62)
        y += (np.sin(cycle) + 0.64 * np.sin(cycle * 1.0018)) * np.exp(-t/life) / (i+1)**1.55
    y += 0.23 * air(t, 300, 2300) * np.exp(-50*t)
    put(at, y * np.minimum(1, 180*t) * np.minimum(1, (t[-1]-t)*2), gain, pan)


def wind(at, pitch, gain, length, swell, edge=0, pan=0):
    """A pipe with a soft chiff and two independently bowed ranks to either side."""
    t = clock(length)
    env = np.sin(1.57 * np.minimum(1, t / swell))**2 * np.minimum(1, (t[-1]-t)/1.35)**2
    for side in (-1, 0, 1):
        f = hz(pitch + side * random.uniform(.025, .074))
        a = TAU * f * t + random.uniform(0, TAU)
        a += .0012 * f * np.sin(random.uniform(2.2, 3.9) * t) + .0005 * f * np.sin(31*t)
        y = np.sin(a) + .29 * np.sin(a*2) + .14 * np.sin(a*3) + .045 * np.sin(4*a)
        if side and edge:
            for k in range(5, 14):
                y += edge * np.sin(k*a) * (1 + np.sin(3*t+k)*.3) / k**1.35
        y += .046 * air(t, 400, 2400)
        put(at, y * env, gain * (.52 if side else .8), pan + side*.55)


def strike(at, size, gain, pan=0):
    t = clock(.58)
    ring = np.sin(TAU * size * t) + .44 * np.sin(TAU * size * 2.41 * t)
    put(at, gain * np.minimum(1, 1000*t) * (ring * np.exp(-18*t) + 2 * air(t, 1400, 6100) * np.exp(-90*t)), 1, pan)


def pedal(at, gain):
    t = clock(2.7)
    y = np.sin(TAU * (36.71*t - .73 * np.exp(-33*t))) + air(t, 50, 350) * 4
    put(at, y * np.minimum(1, 100*t) * np.exp(-2.7*t), gain)


# Bar dynamics, rest for the fall, then rebuild the wind chest a rank at a time.
strength = [0, 0, 2, 2, 3, 4, 5, 7, 5, 5, 6, 7, 9, 9, 10, 10, 8, 6,
            1, 1, 4, 5, 6, 7, 9, 10, 11, 12, 0, 1, 2, 4, 6, 8, 10, 11, 12, 13, 13, 12, 10, 7, 4, 3, 2, 2, 1, 0]
for bar, (chord, power) in enumerate(zip(bars, strength, strict=True)):
    start = 3 * bar
    if power:
        for j, note in enumerate(chord):
            if power < 4 and j in (1, 3, 5):
                continue
            wind(start, note, .016 * power * (1.5 if j == 0 else .81), 4.55, 1.3 if power < 8 else .68,
                 max(0, (power-5)/6), (-1)**j * .23)
    if 3 <= bar < 18 or 20 <= bar < 28 or 30 <= bar <= 40:
        # Two groups of three over three pairs. Let the repetitions change hands.
        figure = (1, 3, 4, 2, 5, 4) if bar % 2 == 0 else (0, 3, 5, 2, 4, 3)
        for i, voice in enumerate(figure):
            if power < 5 and i % 2:
                continue
            level = (.20 if i % 3 == 0 else .115) * (.6 + power/16)
            felt(start+i*.5, chord[voice] + 12, level, .35 * (-1)**i)
            if power >= 8:
                felt(start+i*.5+.25, chord[figure[5-i]] + 12, level*.49, -.45)
        if power >= 6:
            for i in range(3):
                felt(start+i, chord[0] + (12 if i == 1 else 0), .21)
    if bar in (7, 8, 12, 16, 20, 24, 26, 27, 29, 33, 35, 36, 37, 38, 41):
        pedal(start, .42 + power*.035)

# The call. Three different lengths of wire; the answer inverts the last interval.
for at, up, level in [(4.5, 0, .36), (19.5, 0, .27), (52.5, 0, .23), (94.5, 0, .42), (100.5, 0, .44),
                      (105, 0, .39), (118.5, 1, .43), (130.5, 1, .26), (139.5, 1, .19)]:
    for i, n in enumerate((81, 76, 78 if up else 74)):
        felt(at + .75*i, n, level, .38 - .38*i, True)

for at, note in [(0, 50), (.5, 57), (1.5, 64), (3, 41), (6.5, 46), (8, 53), (12.5, 38),
                 (54, 50), (55.5, 57), (57, 64), (58.5, 65), (87, 38), (88, 50), (88.5, 57),
                 (90, 55), (91.5, 62), (123, 38), (123, 57), (124.5, 64), (126, 66), (128, 69),
                 (129, 50), (132, 47), (135, 45), (138, 38), (141, 50)]:
    felt(at, note, .29)
# A long line rising over the rings, remembered in half measures over the wires.
for at, n, length in [(21, 57, 4), (24, 64, 5.5), (28.5, 65, 2.5), (30, 67, 4), (33, 62, 4),
                      (36, 69, 5.5), (40.5, 72, 2.5), (42, 74, 4), (45, 76, 2.5), (46.5, 72, 2.5),
                      (48, 69, 4), (51, 64, 3.6), (66, 59, 7), (72, 62, 4), (75, 65, 4), (78, 64, 6),
                      (96, 62, 4), (99, 65, 4), (102, 69, 4), (105, 72, 2.5), (106.5, 69, 2.5),
                      (108, 67, 4), (111, 76, 4), (114, 77, 4), (117, 74, 4), (120, 69, 4), (123, 66, 7)]:
    wind(at, n, .178, length, .85, 1)

for k in range(144):
    if 21 <= k < 54 or 60 <= k < 105 or k >= 141:
        continue
    strike(k, 740 if k % 2 else 1010, .072, .25*(-1)**k)
for at in (3, 6.5, 9, 12.5, 21, 30, 48, 54, 87, 108, 111, 120):
    strike(at, 129, .26)
for i in range(32):
    strike(12.5+8.5*np.sqrt((i+1)/32), 450, .07, .33)
    strike(54 + 6*np.sqrt((i+1)/32), 620, .058, -.3)
for at in (20.85, 29.9, 36, 48, 60, 72, 81, 104.9, 111, 119.9, 123):
    t = clock(4)
    put(at-2.4, air(t, 150, 1600) * np.sin(np.pi*t/4)**4, .22)

# A shared hall, a different diffuse tail in each ear. Leave the last breath to go to silence.
for ear in (0, 1):
    t = clock(5.6)
    ir = air(t, 95, 4100) * np.exp(-1.45*t) * np.minimum(1, t*20)
    ir *= .49 / np.linalg.norm(ir)
    for j in range(5):
        ir[int(RATE * (.037+j*.019+ear*.006))] += .14/(j+1)
    mix[:, ear] += oaconvolve(mix[:, ear], ir, mode='full')[:len(mix)]
mix[83*RATE:84*RATE] *= np.linspace(1, 0, RATE)[:, None]
mix[84*RATE:87*RATE] = 0
mix[-3*RATE:] *= np.linspace(1, 0, 3*RATE)[:, None]
mix = np.tanh(mix * .91)
write(sys.argv[1], RATE, np.int16(mix * (29300/np.max(np.abs(mix)))))
