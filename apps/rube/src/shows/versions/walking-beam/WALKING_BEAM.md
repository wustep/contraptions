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
