# Red Crown

`/shows/red-crown/astra63/` · Machine · Astra 6.3 · 65.49 seconds

A pendulum carries a vermilion ball over a lake at daybreak. On the third sweep,
two reeds fold away. The ball leaves on the tangent and crosses the water to
become the crown of a sleeping clockwork crane.

| Seconds | Motion and music |
| --- | --- |
| 0–6.75 | A damped pendulum plays a seven-note comb forward, backward and partway back again. |
| 6.75–16.14 | Three wheels with 60, 48 and 40 teeth share a rim speed. Their forks meet at the same velocity. The studs play a syncopated plucked line. |
| 16.14–26.07 | Eight strings yield under the ball. Each returns less energy than it took in. The tune accelerates as the flights shorten. |
| 26.07–34.59 | A falling weight hauls a basket past sixteen chimes. Braking swings the load forward and the floor opens. |
| 34.59–43.74 | Four counterweights throw the ball. The catch, latch and stop have separate voices. |
| 43.74–65.49 | The crane wakes. A crank and connecting rod rock the wing spars. The opening pitches return on flute as three wild cranes fall in behind. |

## How it runs

`lake/motion.ts` uses hundredths of a cell and seconds. It integrates the angular
equations at 480 Hz, solves the loaded spring until its first upward crossing
and uses constant gravity between contacts. The train and hoist have prescribed
drive speeds. The catches and release latches are idealized. The rod lengths
and pin locations in `lake/flight.ts` determine the wing angle.

`lake/score.ts` takes the contact times from the same calculation. On first load,
`lake/synth.ts` renders a 32 kHz stereo WAV in memory. The player reads time
from that file through seeks, speed changes and video capture. The title uses
the player's end card. Live it sits above the canvas, Save video includes it,
and PNGs stay clean.

`npm run check:shows` checks the handoffs, gravity, rebound energy, linkage,
musical cues, framing, title and audio. The share image comes from 56.78 seconds.
