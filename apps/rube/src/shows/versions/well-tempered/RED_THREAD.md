# Red Thread

`/shows/well-tempered/opus56/`. Bach's Prelude and Fugue in C major, BWV 846, from Book I of *The Well-Tempered Clavier*,
as a round loom. The prelude hangs its threads; the fugue weaves them. 4:18, one take, no ball.

## The idea

The prelude is one figure, over and over, on 35 bars of chords. Every figure is played twice but the last two, which are
sixteen notes long and played once. So its distinct notes are 32 bars of eight and two of sixteen: **288**. The keyboard
the book was written for has four octaves, C to c‴: 48 semitones. 288 is that compass six times over, up and down three
times round a ring. So the prelude hangs a loom exactly the size the fugue needs, a thread to a note, and closes the ring
on its last chord.

The fugue has a subject and hardly anything else: 24 entries in 27 bars, in four voices, piled closer and closer. German
has a phrase for the idea that runs through a whole work, *der rote Faden*, the red thread: Goethe took it from the
British navy's ropes, which had one red yarn laid through the whole of them, so that the smallest piece could be known
for the Crown's. Here the subject is that thread. Everything else is undyed linen or indigo.

What is hung at the end is the whole piece: the prelude along the fringe, its weights still hanging where its notes put
them, and the fugue above it, first bar at the foot.

## The machine

Everything is new, and nothing in it is there for looks (`red-thread/machine.ts`).

- **The crown and the weights.** 288 threads run from one point out over a ring and down, each to a lead plumb bob. The
  bobs wait latched under the ring. A bob's thread is as long as its note is low, so what hangs is the prelude's piano
  roll, round a cylinder. A bob is let go before its note by the time it takes to fall, so the thread snaps taut on it.
- **Two hands on one shaft.** One goes round tripping the latches. The other comes half a bar behind with a harpsichord's
  jack and quill, and plucks the threads the first has hung: the figure's second time. A string that sounds is drawn as
  the eye sees one, spread over its swing and brightest at the two edges where it turns.
- **The hoops.** Each voice of the fugue is two hoops round the warp that turn against each other, with three bobbins on
  each. Turned to a key, they stand at all six of its places at once. They arrive as the note sounds, and run a hair past.
- **The turrets.** Each bobbin carries two threads, its voice's indigo and the madder, and goes over for an entry.
- **The race.** Twenty-four small bobbins of plain linen go round under them, one place on to a sixteenth, laying the
  ground. A row is beaten home on every sixteenth of the fugue.
- **The drive.** There is no motor on the cloth. The weights the prelude hung draw it down as it is woven.
- **The end.** The last row; the hoops, race and shaft go up off the work; the cloth is drawn up to the crown, comes apart
  at its seam (low C, where nothing is woven), and opens flat, thread by thread the same width all the way.

The cloth is a draft, not a picture (`red-thread/pattern.ts`): a column to a thread, a row to a sixteenth, a note woven at
its key for as long as it is held, and the weft running on from each note to the next. 288 × 462 cells, none added.

## The look

Not the house's paper and ink. One material, thread, and what thread makes; one window's light; a plain wall. Five dyes
and a metal (`red-thread/palette.ts`): linen, from flax for the lowest notes to bleached for the highest; indigo, one bath
dipped more often the lower the voice; madder, for the subject and nothing else in the film. No bloom, no grain, no
trails, no glow. The film begins before it is day and ends in plain daylight, and the light comes up with the music.

It is lit and drawn in three dimensions by a small WebGL 2 renderer of its own (`red-thread/loom.ts`, `shaders.ts`,
`gl.ts`, `solids.ts`), onto a canvas the show's own canvas then takes like any image, so stills, Save video, Zoom,
Overview and a phone's tall frame all work as they do for any show. Thread is drawn as ribbons that share their light over
however wide they are, so a thread a third of a pixel across never flickers. The cloth is one sheet that works out at
every point which of warp and weft is over there, and turns to its own average far off, so it has no moiré. Shadows are
real: one from the light, and one on the wall. Any frame is a function of its time alone. Where there is no WebGL 2 the
same loom is drawn flat (`flat.ts`).

The camera never cuts and never leaves its side of the room; the loom turns to it (`red-thread/film.ts`):

| Bars | What is seen |
| --- | --- |
| Prelude 1–7 | The whole of the premise in one fall; then close on the weights as they fill in |
| 8–12 | Up the threads to the crown: the latches, the two hands |
| 13–19 | From underneath, up into the loom, the hands going round over it |
| 20–27 | Down at the hem as the bass goes down to the dominant pedal |
| 28–35 | Back from the diminished chord to the whole loom, and the gap closing |
| Fugue 1–6 | One red thread, close; each voice's hoops come down as it enters |
| 7–14 | The pattern on the cloth, to the cadence |
| 14–19 | Close on the fell for the strettos, then over it |
| 20–27 | Back over the pedal point to the whole of it |
| After | The machine lifts away, the cloth opens, the credits beside it |

## The music

`scripts/shows/red-thread-render.py` makes it from the Mutopia Project's public-domain engraving, on the Salamander Grand
Piano's samples (CC BY 3.0). Sources, licences and checksums are in `ATTRIBUTION.txt`. The engraving's MIDI is one
velocity at one tempo. What the script puts in:

- **Dynamics.** The prelude is as loud as its harmony is tense, bar by bar, from about −23 dB at the start to −14 at the
  diminished chord over the pedal (bar 28), and back to −23. The fugue grows from one voice alone at −24 to −14 in the
  strettos of bar 17, and thins to the end. Sample layers are matched in loudness first, so a crescendo has no steps.
- **Voices.** The LilyPond source names the fugue's four voices, so each can be played. Whichever has the subject is
  brought out and shaped to the subject's own top note, and the others go under it. In the prelude the bass and the top of
  each arpeggio lead.
- **Time.** Tempo bends into cadences, bar lines and the ends of phrases, and nowhere else: bars run from 3.4 s to 3.8 s in
  the prelude, 3.7 s to 4.2 s in the fugue. Louder voices speak a few milliseconds before softer ones.
- **Touch.** The prelude is pedalled by the half bar. The fugue is held by the fingers: eighths a little parted, sixteenths
  joined, leaps lifted, its ornaments played, and the pedal only for the last pedal point.

−17.3 LUFS, loudness range 7.8 LU, peak −1.2 dB. It also writes `scripts/shows/plans/red-thread-performance.json`, every
note as it was played, and that is what the machine moves on: the picture is timed to the notes the recording was made
from, not to a measurement of it. (Measured afterwards, attacks in the file fall within a few milliseconds of the plan.)

## Checks

`apps/rube/checks/red-thread.ts`, run by `npm run check:shows`: every weight is caught on its note and each hand is at its
thread; all 742 notes of the fugue are woven at their keys, the subject always in madder; a row is beaten on every
sixteenth; every voice's hoops are at the key as it sounds; the turrets go over for the entries and nothing else; the
cloth keeps its width as it opens; and neither the camera nor the light ever jumps.
