# Tideglass

`/shows/tideglass/` · `/shows/tideglass/astra63/` · [Astra 6.3](./astra63.show.ts) · Ambient · 1 min 42 s

A hollow vermilion stone skips across an instrument afloat in a strait. Its first phrase goes
up a fourth, up a step, and falls back. When the stone dives, the answer comes from the
underside of the water. The same camera stays with it all the way to the catch.

## Where to look

| Seconds | Passage |
| ---: | --- |
| 0.52 | The first fan takes the weight. Its two banks of leaves stand up in sequence. |
| 6.98 | The first double skip. The second arc is shorter and the second sheet of spray smaller. |
| 19.72 | The first liquid lens turns a ring of shutters. Watch the mountains change scale inside it. |
| 24.34 | Three mallets strike one comb. The cable carries the first blow to the next mallet ahead of the stone. |
| 36.50 | The surface opens. The stone goes through it, slows, and rises into a fan. |
| 40.16 | The first of four bells widens under pressure. The melody has dropped into its lower register. |
| 58.07 | The stone comes back up into sunset. The opening phrase returns an octave higher. |
| 67.74 | The second comb in a quicker metre, then the copper shutters. |
| 71.19 | The setting sun fills the copper iris. This is the [share card](../../../../../../public/shows/tideglass/astra63.png). |
| 90.36 | The last fan catches the stone and latches open. The last two lyres sink as the final chord dies away. |

## From the score to the water

[The score](./lagoon/score.ts) gives each contact a pitch, a surface height, and a number of
eighths before the next one. The eighth changes with the phrase. A bar usually groups twelve of them.
The harmony starts and ends on E-flat, with C minor under the dive.

[The flight solver](./lagoon/motion.ts) lays out the bridges from those intervals. In cells and seconds,
the downward acceleration is 10.8 in air and −7.4 in water. For a flight of length T and vertical
displacement d, the required launch velocity is d/T − aT/2. At the two crossings, bisection finds the
division of T between air and water that keeps velocity continuous. This is an idealized buoyant body
with the change of force at the centre crossing and no drag.

The instruments supply energy. A loaded bow takes the stroke on one spring and gives it back on a
second. Two quarter cycles meet at their common maximum compression with zero vertical velocity.
The horizontal speed changes under constant acceleration during that contact. Both the stone and the
struck surface read the same displacement. Skips lose vertical speed, and the catch is critically damped.

* A lyre string has fixed ends. On release its triangular velocity profile rings down in eight normal modes.
* Two chains of torsion springs turn the fan leaves and the circular shutters. A clutch takes the
  compression stroke and returns slowly. The lens magnifies the actual scene behind it as the vanes turn.
* A [comb](./lagoon/comb.ts) is a line of 49 sprung tongues with fixed ends. Each mallet drives three
  neighbours. The returning wave meets the next stroke. The comb and the torsion chains run at 360 Hz.
* A bell shortens along its axis. Its radius scales with the inverse square root of its length to keep
  the volume constant.
* [The mirror](./lagoon/water.ts) samples the scene through horizontal strips. Each expanding crest
  shifts the two sides of a strip in opposite directions. At the crossings the view through the surface
  takes over from the reflection. The light shafts below come from overlapping fans of refracted rays.

## Sound and playback

[The synthesizer](./lagoon/music.ts) renders 340 notes from scratch. Each strike excites damped
resonators, with close pairs for the glass, stiffer upper partials for the strings and a darker spectrum
below water. The melody lands on all 72 contacts. The vanes and the comb add notes when they cross
their stops. A low pluck and slowly bowed tones carry the harmony. Four unequal delays scatter the
stereo reflections. No samples or external audio are used.

A worker renders one 32 kHz stereo PCM WAV when the take loads. The player and Save video use the
same in-memory file, with the usual pitch-preserving speed control. [The camera](./lagoon/camera.ts)
frames the stroke in 16:9 and gives Zoom the stone as its focus. Overview spans the neighbouring bars.
The two end cards use `Performance.titles`. The page sets them in the DOM during playback. Save video paints them into the frame.
Overview and saved PNGs keep the picture alone.

`npm run check:shows` runs [the checks](../../../../checks/tideglass.ts), including the velocity on
both sides of every contact, compression and release, both surface crossings, the strings, comb and
bells, camera margins, end cards and the generated WAV. See [attribution](./ATTRIBUTION.txt) for the licence.
