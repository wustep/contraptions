## STYLE_NOTES

- **Paper and ink.** Clair de Lune at 45 s and the Classic grid share Okazz. The paper is #EBF1F4, the pen #212121. The five spot colours are yellow, blue, green, orange and pink. The other Regular sheet, Atelier, puts brass and oxblood on warm paper. Flat fills occupy very little of either sheet. A workshop backdrop can be plain, ruled or very faintly dotted at cell corners.
- **One pen.** In both the generator and Machine the stroke is `max(0.75, 0.037 × cell pixels)` times the theme weight. Ends and joins are round. A post foot is a single short cross-stroke. A wheel is often empty paper with short radial ticks, a few spokes and a solid hub. A lever gets a pin and a weight, a chute gets a lip, a belt two tangent lines and a return arc. A guide or a cord goes somewhere. In the Classic grid even adjoining cells can share a line.
- **One thread.** Machine's ball has a radius of 0.13 cells, a full ink outline and an eccentric ink dot. Centre at zero, floor at +0.13. It rolls, accelerates into an opening or takes a parabola to the next contact. The mechanism reacts there, then winds back in its own time. In Everything and Kick a particular colour stays with a particular player. Windowlight puts the near lip of the carrier in front of the ball.
- **Frame.** Flat elevation, y down. Clair and Première Arabesque use the workshop pieces themselves. The camera takes a weighted look ahead, usually about six cells high. Long bare reaches separate dense bits of linkage. The rail can run right out of shot. The Explorations grid packs a square almost to the edges but leaves the inside of each device open. Ostinato moves between the whole machine and close views where you can see a single key give.
- **Light and time.** Regular has no modelled light. Gymnopédie and Windowlight save the strongest contrast for the contact or its consequence, a lamp lighting or a cup passing the light. Their quiet comes in part from longer camera moves than mechanical moves. Let a note ring in the drawing while the ball travels. Keep the paper still.
- **Kit.** Use the p5 stage's `drawWorld`, its `PieceCtx` pen, the `draw` and `over` passes, and the stage ball. Use `outline`, `solid`, `teeth`, `coil` from core, `rail`, `post`, `FLOOR`, `R` and the lane helpers from Machine. Sample everything from music seconds so a seek, a still and a running frame agree.

Reference frames came from the dev player, Machine and the Classic grid (seed `morning`). Windowlight has left the picker. Its code and original card are in main just before 0e7227ec, under `near-light`.

## Walking Beam · Astra 6.3

`/shows/walking-beam/astra63/` · Ambient

Two cranks carry a row of forks. All seven come up together but only one comes up with the orange ball.
The empty forks pass back under the line of seats and the next one takes its turn. At the end the ball
runs off onto four balances, brushes the hanging hammers on the way home and winds up on a counterweight lift.
The two circuits are a call and its answer.

## Reviews

1. **5.5 s, beside Clair at 45 s, Windowlight and the grid.** The pen, paper and little orange dot belong. The floating T shapes under the ball looked like seven separate icons. I pinned the seats to a common rail between the two posts and brought the near rim of the forks forward with `over`, so the ball sits in its carrier as it does in Windowlight.
2. **16.6 s, on the second balance.** The zigzag read well against Clair's diagonal belt, but the pivot stuck through the track and into the ball. The four identical bare triangles also felt unfinished beside Machine's seesaw. I moved the pivot below the plank and computed the centre of the rolling ball at its normal offset from the top face. A plumb weight, a fixed stop and a sprung stop now show why each lever turns and where it comes to rest. The plank takes a small, decaying recoil at either end.
3. **28.5 s, returning under the hammers.** The row resembled the Classic pendulums, but the orange ball was already halfway through a bob on its note. That undermined the cause and effect you can see in Clair. I moved the pivot left by the horizontal distance at first contact, gave the arms lengths from the melody, and used the core pendulum table with damping. The top bar now reaches the lift so the last hammer can swing clear. The arms retune while the ball rides up.
4. **40.8 s, in the lift.** Same site, but a close crop of three uprights with both ends missing told very little. The camera also followed every reversal and repeated the same framing on the second circuit. I used the cubic camera channels from Merry-Go-Round to hold across the zigzag, open to the whole circuit on the lift and come back down to the detail of a catch on the second pass. A weighted focus lets Zoom follow a landing without chasing a fall.
5. **1.01 s, first fork, then the handoffs frame by frame.** It looks at home even beside the stock conveyor. In motion the mark spun through the carry as though the ball were rolling on a rail. It now stays put in each fork and in the cage. The cranks ease through pickup and release at matching speeds. I also raised the hoist clear of the cage roof and meshed its wheel with a half-size pinion.

## The music and its clock

The score is 32 bars of 4/4 in B flat at 80 bpm. Both halves have the same rhythm. The second reverses
the opening climb of the hammer phrase, with a higher answering voice over the keys. The lengths of the
hanging rods change with it. The lifted ball comes round to the first seat as the bass resolves.

| Beats in each half | What sounds | What moves |
| --- | --- | --- |
| 0–14 | Eight half notes | The first seat and seven handoffs between forks. |
| 16–32 | Four downbeats and the next phrase's first note | The four balances catch the ball, then it lands on the return rail. |
| 34–46½ | A run in groups of two and three eighths | Each hammer swings on first contact with the ball. |
| 48–60 | Five notes three beats apart | The cage takes the ball and rises in four pulls. |
| 60–64 | The last note rings | The ball rolls off the lift to the first seat. |

`machine/music.ts` supplies the same attacks to the instrument and the mechanism. To render the recording,
run the command at the top of `scripts/shows/walking-beam.ts` with ffmpeg installed. The two channels use
slightly detuned partials, a short hammer attack and a room made from four delay lines. Notes wrap into
the head of the buffer. The room runs over the last eight seconds before recording starts. Two seconds of
matching audio on either side let the player loop the middle 96 seconds. Source and licence are in
`ATTRIBUTION.txt`.

## Verification

The show checks sample the path at 120 Hz, test all 56 melody attacks and check the ball inside the
normal and Zoom frames. The time just before the loop meets the opening camera and spin. In Chromium
the first and last frames matched byte for byte, as did a frame requested again after a seek.
The final comparison uses 18.5 s, between the second and third tips. The stills show the first lift
by a fork at 1.02 s, that same balance shot at 18.5 s and the whole machine at 52.17 s.
