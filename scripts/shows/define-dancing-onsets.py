"""Measure Borrowed Light's demo cue. Run with a local analysis copy of aqiqXTA7hX4.

    uv run --with numpy --with scipy scripts/shows/define-dancing-onsets.py out/review/cue.m4a

Requires ffmpeg. All times are seconds from the first sample of the album upload.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.signal import find_peaks

samples = subprocess.check_output([
    'ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', '16000', '-f', 'f32le', '-',
])
audio = np.frombuffer(samples, dtype='<f4')
# A 64 ms Hann window advanced in 5 ms steps. Ignore falling energy, and
# compress before differencing so the quiet opening ticks register too.
windows = np.lib.stride_tricks.sliding_window_view(audio, 1024)[::80]
magnitudes = np.abs(np.fft.rfft(windows * np.hanning(1024)))[:, :360]
bands = np.log1p(5 * magnitudes)
attack = np.maximum(0, bands[3:] - bands[:-3]).sum(axis=1)
flux = gaussian_filter1d(attack, 1.5)
peaks, _ = find_peaks(flux, distance=35, prominence=10)
# Midpoint of the two window centres is 39.5 ms after the first window starts.
data = dict(youtube='aqiqXTA7hX4', duration=round(len(audio) / 16000, 6),
            onsets=[round(i / 200 + .04, 3) for i in peaks])
out = Path(__file__).parent / 'plans' / 'define-dancing-onsets.json'
out.write_text(json.dumps(data, indent=2) + '\n')
