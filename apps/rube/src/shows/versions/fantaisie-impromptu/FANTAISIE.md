# Fantaisie-Impromptu

Chopin's Fantaisie-Impromptu in C-sharp minor, Op. 66, whole, as a paper theatre cut open from the ridge to the
footing. One falling weight works the storm, the sea and the ship. One red ball plays the thunder, the moon and the
sun. The music is performed for the show, from a public domain engraving. Attribution is in
`apps/rube/src/shows/versions/fantaisie-impromptu/ATTRIBUTION.txt`.

Open it at `/shows/fantaisie-impromptu/` or `/shows/fantaisie-impromptu/opus56/`. In the picker it is
**Fantaisie-Impromptu**, on the **Machine** shelf: one take, **Opus 5.6**. The code is `fantaisie-impromptu/theatre/`.

## The idea

The piece is a storm, a song in the middle of it, the storm again, and at the very end the song once more, low in the
left hand under the last of the storm. So the show is a play about a ship: a gale, a calm night, the gale again, and a
sunrise. And the play is all stage machinery, seen from the side with the wall off, so that whatever the music does in
the picture it has first done in the works.

The piece is also famous for one thing: the right hand plays sixteen notes in the time the left hand plays twelve. The
heart of the machine is that. Two ratchet wheels on one shaft, twelve teeth of brass and sixteen of iron, and a pawl
on each. The shaft goes round once a bar, so one pawl clicks on every note of the left hand and the other on every note
of the right, and they fall together where the hands do.

## What drives it

A weight hangs at the top of the left wing. The ball falls the height of the house onto a treadle, on the opening
octave; that lifts the brake; and the weight begins to go down. Its rope turns the great wheel, that the second wheel,
that by a belt the shaft, and the shaft everything else. The weight goes down the whole height of the house in the
length of the piece and touches the floor on the last chord. Its rope goes slack, and then nothing moves.

It is the darkest thing in the house, solid iron, and it is seen four times on its way: at the top as the
ball lets it go, half way down at the end of the song, nearly down as the storm cloth goes up, and on the floor.

## The machines, and what each is for

All of them are new, made for this piece.

| Machine | What in the music it is |
| --- | --- |
| **The great weight**, wheel, brake and treadle | the piece's length; let go by the first octave, down on the last chord |
| **Twelve against sixteen**: two ratchets on one shaft, a pawl to each | the two hands. Each pawl is let down when its hand comes in and lifted when that hand stops |
| **The sea**: five boards of waves, each on two crank discs, the discs in mesh | the bar: a wave a bar. Each crank's pin is thrown out as the music grows, so the sea runs as high as the playing |
| **The lift of cups** | bars 5 to 12, the first theme: the ball goes up as the theme does |
| **The thunder run**: three long troughs in the loft, fourteen cords through them | the accents. The thumb has the tune in bars 13 to 24, one note a beat; the ball meets a paddle on each, and the cord lets a paper bolt down under it, as far as the note is loud. The two end cords come down over the piers, and are led in to the stage over sheaves |
| **The wind drum**: slats turning under a strap of canvas, that hangs down the far side; the near side is its mouth | bars 25 to 34, the theme again; the ball runs in it, and on bar 33 goes round with it twice |
| **The thirty flaps** | bars 35 and 36, the long chromatic fall: the first note throws the ball out of the drum, and there is a flap for every note after it |
| **The nine great steps**, on springs, on one cut string, and the rocker at their foot | bars 37 to 40, fortissimo: the left hand's octaves, a step each. Each throws the ball up and over its own nosing onto the next, and the last of them rock it |
| **The cradle**: a crescent of card on a lift | the song. With the ball in it, it is the moon |
| **The star barrel**: a dark barrel with a bright pin for every star | bars 51 to 58, the song's second time: a star for each note of the tune, as high as the note is. The barrel goes round once in the eight bars, and each pin comes down to its latch on its note. Bars 75 to 82 take it round again, and the stars up, note for note |
| **The whale**: on a trolley and a pair of lazy tongs, jointed with split pins | bars 63 to 70, the song from the heart. It breathes on bar 68's high note |
| **The peg and the trap** | bars 95 to 102, the echoes: each works the peg out a little, and on bar 103 the ball is through the floor and on the ship |
| **The ship**, on a post between two rows of waves | rides on both, so it pitches with the difference between them. The hardest blow of bars 91 to 94, the last beat of 92, has its topmast down |
| **The fan of rays**, shut up behind the cradle | bars 129 to 136, the song in the bass: the ball comes up again as the sun, the first note puts the fan out, and each opens a ray each way |

The cloths (the storm, the night, the rain's gauze, the curtain) are on rollers, and go up and come down by them.

## The ball

One ball, one path, 304 seconds, never hidden and never cut. It is thrown, carried, rolled and dropped; every landing is
on a note. Which layer of the drawing it is behind changes as it goes: before the sky and behind the sea as the moon,
behind the bulwark on deck, among the waves when it is washed overboard. It goes round things and not through them: in at
the drum's mouth and out of it, over the corner of every step, and from the top of one crest to the top of the next.

## The performance

The MIDI is the notes and nothing else: 3,014 of them, every one at velocity 127, in four fixed tempos, the trills
left out and no pedal. Played as it comes, the song is as loud as the storm, the accompaniment as loud as the tune, and
the piece has no shape. `scripts/shows/fantaisie-render.py` plays it. What it adds, and why:

1. **Tempo.** A pulse for every section, in place of four numbers. The fast music's four-bar phrases go forward and
   settle; the second fall is faster than the first; the coda runs down from 168 to 60. The song has a rubato of its
   own, beat by beat over each phrase: forward through the rising quavers, time on the note they rise to, a breath
   where the line comes down. Three holds: after the storm's last chord, before the storm comes back, and over the last
   chord but one.
2. **Ornaments.** The song's ten trills, played as three quick notes from the note itself.
3. **Voices.** Every note is given a part: the tune, its echo, the run, the filling in, the bass, the figure, the song's
   second voice in the left hand. In bars 13 to 24 the tune is the thumb's, so the thumb is brought out and the notes
   between are 24 lower. In the song the tune stands well over what carries it.
4. **Dynamics.** Two curves, a hand each, from the engraving's markings and the phrases inside them; on top of them each
   run swells as it climbs and each bass note is leant on. The theme's four times and the song's four times each have
   a level of their own, so that nothing is said twice the same way. Velocities now run from 8 to 123.
5. **Touch.** The tune a hair ahead of its chords, and late into the notes its phrases rise to; the last two chords
   rolled from the bottom; a few milliseconds of hand everywhere else.
6. **Pedal.** Changed where the engraving changes it. The fast music is on half of it, so that it stays clear; the
   chromatic run is nearly dry; the last chord has all of it.
7. **The piano.** The Salamander Grand's own sixteen velocity layers, so that soft is a different sound and not just
   less of one; the top of the close microphones taken off; a small hall; and a slow, gentle levelling of at most 5 dB,
   so that the last chords can be heard on a phone and the storm still stands over the song.

The same script writes every note as played, in show seconds, to `scripts/shows/plans/fantaisie-performance.json`. The
show is timed to that, so nothing had to be measured off the audio.

Measured on the finished file: 294.9 s, integrated loudness −15.6 LUFS, loudness range 10.6 LU, peak −1.4 dBFS, no
clipped samples; 463 clear attacks found in it are a median 3 ms from where the plan says they are.

## The show, by the clock

| Show s | Bars | Music | Picture |
| ---: | --- | --- | --- |
| 0.0 | | silence | the whole house; the ball let go |
| 2.8 | 1–4 | the octave; the left hand alone | the treadle; the great wheel; twelve teeth |
| 9.6 | 5–12 | the right hand: sixteen against twelve | the second pawl; the sea; the curtain up on the ship |
| 21.5 | 13–24 | the thumb's tune, loud and then soft | the thunder run; the ship under it |
| 41.8 | 25–34 | the theme again | the wind drum |
| 56.6 | 35–36 | the chromatic fall | twice round, and down the thirty flaps |
| 59.4 | 37–40 | fortissimo | the nine steps; the rocker |
| 67.8 | 41–42 | Largo | the storm cloth goes up; the ball rolls back under the stage |
| 76.3 | 43–50 | the song | the cradle takes it up: moonrise |
| 100.2 | 51–58 | the song, more openly | the stars let down |
| 123.2 | 59–62 | its turn | under the calm: the whale brought in by the cellar rail |
| 135.0 | 63–70 | the song, from the heart | the whale up; its breath |
| 157.3 | 71–74 | the turn | the works and the play together; the whale down |
| 169.2 | 75–82 | the song, remembered | the stars taken up; the moon goes up through the loft |
| 195.5 | 83–90 | Presto | the storm cloth let go; the wind drum |
| 206.8 | 91–94 | the thumb's tune, louder | the thunder run; the topmast struck |
| 212.8 | 95–102 | its echo, dying away | the peg works loose |
| 226.2 | 103–112 | the theme, growing | through the floor onto the ship; to and fro on deck |
| 240.3 | 113–118 | the second fall; fortissimo | overboard, from wave to wave, and down the steps |
| 249.9 | 119–128 | the coda | the ship alone; the ball back to the cradle; the storm cloth up |
| 264.7 | 129–136 | the song in the bass | sunrise, a ray a note |
| 281.2 | 137–138 | two chords | the whole house; the weight on the floor |
| 287.8 | | the ring | the credits, on the paper beside the house |

## Craft notes

- **The drawing.** Card, ink and brass: flat fills, one weight of outline, hatching where a wall is cut through, a
  thin soft shadow under each sheet laid on another. No glow, no bloom, no grain, no particles. The rain is strokes
  printed on a gauze; the light on the sea is strips of paper.
- **The light** is four sets of named colours (`look.ts`): day, gale, night and dawn, and every part of the house takes
  its colour from where the show is between them.
- **Everything turns from one number.** `turns(t)` in `drive.ts` is the shaft, a turn a bar, on a smooth curve through
  every beat the pianist plays; the wheels, belts, cranks, waves, cups, drum and weight are all gears off it. Nothing
  has a motion of its own.
- **Cause is on the screen before effect.** A pawl drops, a paddle is knocked, a cord is pulled, a cloth's roller goes
  up. If something in the play moves, what moves it can be found in the house.
- **The camera** reads one drawing, from the whole of it down to a tooth of a wheel. It cuts 21 times, on notes but for
  two that go ahead to where the ball is about to land, and holds long takes where the ball does: the fall from the
  peg to the ship to the waves to the steps is one shot. The pull-back ends before the last chord, so that the weight
  lands in a still picture.
- **One thing for one job.** What did not do anything has been taken out: the cords' weights, a second weight on the
  drum's canvas, eight of the nine posts under the steps, the spray where the ball met the waves.
- **Zoom** sits closer on what each shot is of, which is not always the ball: on the ship's shots the ball is in the
  loft. It eases out for the credits.

`apps/rube/checks/fantaisie.ts` holds all of this to the plan: the landings, paddles, flaps, steps, stars, rays and
cuts to the notes, the pawls to the hands, the weight to the last chord, the ball's path to being one.

## Measured

- **Every frame, at 60 a second** (18,240 of them), compared with the ones either side of it: the only jumps in the
  picture are the 21 cuts.
- **A frame** costs a median 4.5 ms at 1280 × 800 in a headless Chromium, 7.5 ms at 95%, about 10 ms at the worst.
- **Save video** (on the first cut of the show, before the polish), pressed on the page in a headless Chromium and played through at 1×: 304 s of 1080p VP9 and Opus,
  14,734 frames. Its sound is the recording's (correlation 0.999 at five places, 12 ms late at all of them). The credits
  are painted in and nothing else is written on any frame looked at.
