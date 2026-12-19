# The Long Hand

A contraption short after *Interstellar*. On the Movies shelf, choose **The Long Hand** · **Astra 6.3**, or open
[/shows/the-long-hand/astra63/](/shows/the-long-hand/astra63/). The film runs for 2 minutes 24 seconds.

One clock has two keepers of time. The porcelain ball stays with the counterweight. The vermilion ball rides
the wheel out of the valley. Listen for the three notes as the porcelain ball rolls away. The traveller has
to play them back from the far side of the clock.

## Projection notes

| Time | What to watch |
| --- | --- |
| 0:00 | The beam tips. Three brass pins sound at 4.50, 5.25 and 6 seconds. The cup descends, the beam reverses and the pin between the bearings withdraws. |
| 0:12.5 | The flywheel takes the traveller. Its outer lip folds away at the tangent. |
| 0:24 | A cut on the red bearing. A carriage catches it at 0:30 and opens two pleated sails. The camera pulls back far enough to see the whole orbit. |
| 0:54 | Six seconds by the carriage clock. Three and a half days in the valley. |
| 1:00 | The far side of the band bends over the shadow. The traveller winds inwards. At 1:24 even the reverberation stops. |
| 1:27 | The wire takes the weight. The three notes return at 1:34.5 and 1:40.5. On the last rebound the traveller seats in the hub. |
| 1:45 | The same hub turns at home. The returning weight extends the long hand. Its jaws open and the two ends of the balance slope towards each other. |
| 2:00 | First contact. The needle settles, the line between them is gone and the valley turns to night. Credits begin at 2:10. |

The show is a function of elapsed score time. The two enamel bearings are drawn with their mechanisms so the
inlaid dots can turn independently of the incident light. There are no trails. Follow composes for 16:9, Zoom
keeps the active bearing in view and Overview shows the working space of each set.

The share card is the clean frame at 68.5 seconds, 1200 × 630. The player sets the end cards as DOM.
Save PNG omits them. Save video paints them through the stage's credit pass and records the original score.

## Music

The Long Hand is an original MIT-licensed score. See [ATTRIBUTION.txt](ATTRIBUTION.txt). There are 48 bars of
6/8 at 40 dotted quarters a minute. Two groups of three notes run against the clock's three ticks per bar.
A hammer with two slightly detuned strings plays the pulse. A wind chest and two bowed ranks come up under
it. The call is A, E, D. The last note becomes F-sharp when the bearings meet.

To render the stereo recording again, run these from the repository root with NumPy, SciPy and ffmpeg available.

```sh
python3 scripts/shows/long-hand.py /tmp/long-hand.wav
ffmpeg -i /tmp/long-hand.wav -codec:a libmp3lame -q:a 3 apps/rube/src/shows/versions/the-long-hand/long-hand.mp3
```

The recording starts at zero. The synthesizer uses a fixed seed for tuning, air and the stereo room.
`npm run check:shows` checks the pins, the wire, the meeting point, both camera modes and the end cards.
