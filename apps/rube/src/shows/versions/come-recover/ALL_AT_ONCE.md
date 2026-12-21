# Come Recover, All at Once

The recording is copyrighted. This take is a private tech demo only; do not ship this audio in a public build.
Nothing here claims any right to it.

The music is Son Lux's *Come Recover (Empathy Fight)*, the finale cue of *Everything Everywhere All at Once*
(Daniels, 2022). The attribution is in `apps/rube/src/shows/versions/come-recover/ATTRIBUTION.txt`.

Open it at `/shows/come-recover/`. In the Shows picker it is the work **Everything**,
whose one take is **Opus 5.5**. A work with one take has no Version row, so the panel reads "Everything · Opus 5.5".

## What it is

A Rube Goldberg machine plays the cue from its first sample, 5:32 in all, with the end credits over its quiet tail.
It is one ball on one path through many worlds.

- **Evelyn** is the vermilion ball (`#E4572E`). She is in every world, and every machine is hers to make go.
- **Joy** is the violet ball (`#8A63D2`), her daughter. She is also Jobu Tupaki.
- **Waymond** is the jade ball (`#3F9A82`), her husband. He is kind, and he wears a googly eye from the first frame.

Evelyn is given her googly eye on the cue's great hit (191.2 s), when she chooses kindness. Joy is given hers on the
peak, as her mother pulls her back (254.5 s).

The film's three parts are the show's, and each is named by a chapter card as it begins, as the film's are: the page
sets them in its own face, as it does the credits (`CHAPTERS` in `credits.ts`). *Everything* comes up over the
storefront's dark glass in the opening's wide shot, *Everywhere* in the premiere's lower widescreen bar, and *All at
Once* in the dark she breaks through into.

1. **Everything** (0 to 58 s): the Wang family laundromat at night.
2. **Everywhere** (58 to 166 s): verse-jumps through her other lives, to Jobu and the everything bagel.
3. **All at Once** (166 s to the end):
   - every world at once;
   - kindness;
   - the rocks;
   - the pull back out of the bagel;
   - home.

Every piece, world, palette and drawing is new for this take. Nothing comes from Machine's worlds, from Liftoff, or
from any other take. The only thing shared with Liftoff is its plumbing: the part kit, the camera director, and the
page's credits and byline hooks.

## The cue

**Why Come Recover.** It is the film's own finale, the empathy fight, and it has the biggest arc on the soundtrack.
- It has a quiet, free first two minutes.
- A 150 bpm pulse arrives and builds to a fight.
- It drops to near silence.
- It swells back to the loudest passage of the cue.
- It settles into a long, quiet tail.

That shape gave the layout: the laundromat in the quiet, the jumps as it thickens, everything at once on the fight,
the rocks in the silence, the pull back on the peak, and the credits over the tail.

**The audio.** Playback is YouTube only.
- The page embeds the official upload (provided to YouTube by Virgin Music Group for A24 Music) through YouTube's
  privacy-enhanced player. It plays from its first second to 5:32, fading over the last nine seconds. No copy of the
  recording is in the repository or the build (`ATTRIBUTION.txt`).
- To measure it, the upload was once fetched privately with yt-dlp (Homebrew's got a 403; a current one in a scratch
  venv worked) and cut the same way by `scripts/shows/eeaao-cue.sh`. That cut was the only edit, so every onset is
  the recording's own. The cut file was then removed.

**Its clock.** `scripts/shows/eeaao-onsets.py` measured the file once (numpy and ffmpeg) into
`scripts/shows/plans/eeaao-onsets.json`:
- **Every onset**, with its strength. The first 142 s have no steady pulse at all, only these.
- **Three combs** where the pulse holds, each fitted to the flux on its own phase. The drop at 200 s and the break at
  266 s each shift the pulse by a fraction of a beat. Strong beats sit on each comb within a few ms.
  - **The fight:** 142 to 200 s, beat 0 at 142.015 s, 0.39998 s a beat.
  - **The fall:** 200 to 266 s, beat 0 at 200.163 s, 0.39988 s a beat.
  - **Home:** 278 to 320 s, beat 0 at 278.205 s, 0.39986 s a beat.
- **Loudness** every quarter second. Parts use it for motion the music drives without striking: the dryer's drum turns
  faster in a swell, and the griddle's gas rises with it.

## How a jump works

`show.ts` is a `MultiverseShow`.
- The ball's path is cut into legs, one world a leg. Each leg's parts are laid from an entry cell the score chooses.
- At a jump the ball moves into the next world's cells, and the camera moves by exactly the same amount at the same
  instant.
- So on the screen the ball holds still while everything round it becomes somewhere else: a match cut on the ball.
  `seams.ts` says the ball's velocity and the camera's distance at each jump, so the parts on either side agree
  without seeing each other.

Before most jumps the next world bleeds through for a frame or two, the way the film's jumps do.
- The stage shows the next leg's world, with the ball carried into it by the jump's own offset.
- Each flicker starts 60 ms after an onset, so the leg going out is seen striking it first.
- There are two before a jump, on the last two onsets before it, so with the cut a jump stays under three flashes a
  second.
- Seven jumps have none:
  - into everywhere at once, whose break is its own event, the bagel's seeds flung out round her: a flicker there
    showed the mosaic's full wall of worlds twenty seconds early;
  - the two that close in an iris, into the kitchen (the romance's heart) and into the surf (the cartoon's round):
    the iris is the jump, and a flicker of the next world whole in the middle of it broke it;
  - the first, which builds in the dryer's own glass instead;
  - the jump into the dark, where the surf's worlds collapse into her on their own;
  - the fold home on the great hit, where the camera dives into home's own panel;
  - the drop into the rocks' silence, which is a clean cut.

Through every jump she is moving at, the ball draws out along its way for a few frames, most at the cut itself, as if
it went through something.

Every life is its own picture (`film.ts`), so a jump changes the film as well as the world. At home the show is the
plain full frame. The movie star's life (the premiere and the alley) is in widescreen, 2.39:1 between black bars,
with a soft vignette and fine grain. The kung fu picture (the dojo) is an old print in scope: faded warm, blacks
lifted, heavy grain that changes 24 times a second, a scratch down the emulsion and dust. The hot dog life is a
soft-focus romance, its edges gone to a soft pink haze. A flicker before a jump shows the next life in its own
picture. The surf's new worlds have pictures too: the IRS office is under green office tubes, and karaoke is a VHS
tape, with scanlines and a tracking band rolling down it. Everywhere at once is a wall of every kind of film at once:
each panel is in its life's picture, and on the great hit the camera has dived into the one panel that is home, the laundromat's plain frame. Even the
lives in the washer's window under the credits are in theirs. Raccacoonie, Jobu's dark and the rocks are left as
they are.

The camera takes the show's nine biggest hits in the body: a push-in of about 4.5% that eases back (`PUNCHES` in
`score.ts`). There are none in the rocks. The kung fu picture has its own camera: on the dojo's five hardest blows
(the two big ricochets, both kicks and the gong) it crash-zooms, in 10–17% over a tenth of a second, holding on the
blow and letting go (`CRASHES`). The movie star's picture throws no lens flares: its flashes, lamp and neon are light
alone, each falling off from where it is. The alley, the film's
"in another life", is step-printed as Wong Kar-wai's pictures are (the film's movie-star life borrows from them): while
she floats down the steps to Waymond, and again as the drain takes her from him, the picture goes at six steps a
second, smeared. The rain falls in held steps with two fading echoes, and she and Waymond are each drawn out into one
smear, its tail held on the step; it comes out sharp, in real time, for the touch. Nothing that strikes is moved: the ball and
every part keep real time. The romance and the
cartoon end their scenes as their pictures do: the hot dog life closes on her in a heart-shaped iris as the finger
snaps (105.85 to the jump), and Raccacoonie's kitchen opens on her in a round iris that blooms out to the frame
(106.73 to 107.4) and closes on her in one before the surf (120.3 to the jump). Each iris is centred on her, a little
smoothed, so she is always in it.

For a viewer whose system asks to reduce motion, the flickers, the punches, the crash zooms and the alley's step-printing are left out (`CALM` in `score.ts`), and
the old print's grain holds still, without its scratches and dust.

## In order

Times are show seconds. The fight's pulse is `fight(k)` (142 to 200 s), the fall's `fall(k)` (200 to 266 s) and home's
`home(k)` (278 to 320 s).

### Everything: the laundromat (0 to 57.9 s)

| Time | Music | What happens |
| ---: | --- | --- |
| 0 | the chord | The Wang family laundromat at night, a lit box on a dark street, with a red neon washer in the window. On the chord's eight onsets the fluorescent tubes blink and catch, the one over Evelyn first. In the silence Waymond sets a slumped, googly-eyed laundry bag back on its bottom. |
| 7.93 | the entry | She rolls onto the foot lever of the washer by the door. Four quarters drop from the coin column on the next four onsets, and the washer fills, spins up and walks toward the lever. |
| 12.79 | the great hit | The washer jumps and slams onto the lever, and she is thrown across the shop into a heap of receipts. The receipts storm up and come down onto the spike, the audit letter last (16.78). |
| 19.8 to 30 | the soft run | The taxes: she works the adding machine's long keyboard, rolling to a key on the long gaps and bouncing key to key on the quick notes, twenty strokes. On each one the crank ratchets, and the tape curls down the counter's end into loops on the floor. Joy comes in on the door's bell (20.19), crosses the shop, and stops right below her mother (23.74), leaning up toward her. Her mother does not look up. Joy turns and goes on the bell (29.37), and Waymond edges after her. Subtitled, high on the tile wall: *Mom? Can I —* (hers, in italic) / *Not now, Joy.* |
| 30.65 | two accents | The crank slams to the total and throws her into the lantern hanger's basket (31.46). It rides the garland, and a lantern pops open on each onset. |
| 34.33 | the breath | The hanger hits its stop and tips her into the big dryer. For twenty-three seconds of swells she tumbles in the drum, which turns with the music's loudness. The camera pushes in until its window fills the frame. From 46 s other worlds show in the drum's bays: a red carpet's flashbulb, a dojo's lacquer, hot dogs, a raccoon's mask, the bagel's black. |
| 57.95 | the first jump | The door bursts, and she flies out through the circle into the flashbulbs. |

### Everywhere (57.9 to 165.6 s)

| Time | Music | World | What happens |
| ---: | --- | --- | --- |
| 57.95 | louder | the premiere | The red carpet of her own premiere. Press flash guns fire as she flies in, and she lands and bounces. The marquee's spotlight hunts over the press and finds her (61.06), and the press fire a volley together, one burst of light over the frame. She clips a brass stanchion and the posts go over like dominoes, one an onset (63.1 to 64.3). The theatre's doors crack and swing wide on 66.21, and a second run of posts goes. |
| 68.7 | sustained | the alley | Behind the theatre, in the rain, the film's "in another life": a neon washer in a laundromat window stutters on (71.95), and Waymond waits under a streetlamp. She floats down the stone steps and reaches him (76.46). The neon dips twice, and the camera pushes in on the two of them. The drain's iron cover knocks under her four times and gives (82.13), and she slides away from him into the lit shaft, and down the race after a flyer for her picture that the rain has washed off the wall. He rolls onto the shut cover where she was, and does not follow. They speak, subtitled in the widescreen's lower bar: *I don't know where I am.* / *Here. With me. Stay a little.* (his, in italic) / *I can't.* |
| 86.30 | the flurry | the dojo | The kung fu picture she could have lived. Four wing chun wooden men trade her down their arms, tak-tak-tak, each arm swinging into her and ringing. A bo staff on a rope bats her over their heads, and a high kick sends her up to the bronze gong (95.42). A last kick is the jump. |
| 97.15 | flurry | hot dog fingers | A pink room and a grand piano, played with the feet. Her shin is posed as the dummy's thigh was. She rides and bounces up the keys, each dipping and blushing lilac as it sounds, into a hand of floppy sausage fingers that drapes over her. On 103.56 she lands on the mustard bottle and it squirts. The index finger sags under her and snaps on 106.73. |
| 106.73 | flurry | Raccacoonie | A teppanyaki chef who is a machine, and Raccacoonie inside the toque working the levers. The cleaver chops, and the spatula flicks her into the onion volcano, where she rattles like a lid. On 112.71 it erupts, and a shrimp tail is flung into the hat's pocket (113.69). In the breath the raccoon comes out under the brim and eats it, and in the last run an egg cracks on the spatula. |
| 120.95 | six big hits | the surf | One long flight, and a new world on every hit: a piñata party, a sign spinner on a street corner, the IRS office with its trophies, karaoke under a mirror ball, then a canyon, held, where two stones sit on a ledge in the foreground, faintly vermilion and faintly violet: the rocks, before we know them. Then flashes of every world she came through, backwards, and black. |
| 127.66 | two hits | the surf's end | Out of the black, every world she flew through comes back at her as slivers, clamps into a ring round her (127.66), spins, and collapses into her, down to a point (127.79). |
| 127.79 | the hush | the dark | She drifts down through the dark, Jobu's nothing. Seeds and salt pass at three depths, a sliver of colossal rim catching light below. On 133.79 a soft beam finds Joy, sitting still on the crown of the everything bagel, and a ring of everything gathers round her: Jobu's crown (`void/crown.ts`). Then the show's one conversation in shot and reverse shot: a cut to Jobu, close under her light, the ring going round her, for *There you are.*; to her mother alone in the dark for *Joy? What is this place?*; and back to Jobu for *Come and see.*, from whom the camera draws back and back until the whole lit bagel is in the frame and she is tiny on its crown. |
| 142 | the pulse | the pull | Everything drifts in on slow spirals and goes over the lip on the beats, one thing a beat: a coat hanger, a sock, a trophy, a dog. Each time the well's violet glow flares and the bagel throbs, hardest on the loudest beats, with dust kicked off the lip. Evelyn is drawn in on a decaying orbit, a step closer each bar. The camera rides the orbit with her, close, the crust streaming past and things going over the lip beside her, with a warm catch-light under her. On beat 56 the lip brakes her to the brink, and in the held break Joy watches from the crown. On 165.62 she tips in. |

### All at Once (165.6 s to the end)

| Time | Music | World | What happens |
| ---: | --- | --- | --- |
| 165.62 | a hit, then a swell | everywhere | She breaks through into the dark, the bagel's seeds flung out round her, and falls slowly past them, and the laundromat comes up round her, its tubes coming on. On `fight(72)` she lands on a seesaw and the frame tears into two panels: home and the premiere. |
| 170.8 to 190 | the pumping pulse | everywhere | The frame splits into 4 panels on beat 76, 9 on 88, 16 on 96, 36 on 104 and 64 on 112. Each panel is another world with her in it, the same seesaw in its own materials, each in its own kind of picture (widescreen, an old print, a soft-focus haze, a VHS tape, office tubes). It is one wall, and it only grows: every panel keeps its world and its place in the wall through every break, home's included, and a break only adds new worlds in the rows and columns round the old, so the camera goes back and back over the one wall. The film's own lives come first while the panels are big (the premiere at 2; the dojo and the hot dogs at 4; the kitchen and the rest of her jumps at 9 and 16; lives from the film's multiverse montage from 16 to 64), then lives she might have had. There are 144 worlds in all, 53 of them from the film, and the wall of 144 shows every one of them once. She and the weight trade throws on every beat. In every life she has, he is there: Waymond arrives beside her machine in more and more of the panels, on a beat each, his googly eye on her, until he is in three in four; in the last phrases Joy is there in some, without an eye yet. |
| 190 to 191.2 | the crescendo | everywhere | The wall crowds to 144 panels, and the seesaw throws her high in every one. Then, of all of them, this one: the camera dives into the wall toward the panel that is home, a lurch on each of 121½, 122 and 122½, every other life swelling out past the frame's edges, until home's panel, the party corner with Jobu's jumpers already waiting in it, is the whole frame a few frames before the hit. |
| 191.22 | the great hit | home | She lands alone, home, at the party, and the googly eye slaps onto her, the room jolting, its pupil whirling round before it settles. Jobu's jumpers are in the room, each rearing at her in turn: a boxing glove on a spring out of a gift box (125), a steel trap (128), a mallet from the ceiling (130), a scissor arm (133). On each one's beat a copy of her own eye flies off her and lands on it, and its blow turns gentle: a nudge, a squeeze, a scoop, a cradle. The arm sets her on the dumpling steamers, and she steps down one a beat to the table, touching Waymond on the fight's last hit (199.61). |
| 200.16 | the drop | the rocks | Silence. Two stones on a ledge over a vast canyon, lumpy and flat-bottomed, the colour drained out of them: Evelyn's with her eye, Joy's beside it, where Waymond was. A pale sun hangs low over the far canyon, and the cloud's shadows go slowly over its far walls. Pebbles fall from the lip and take forever to land; with the last, the camera draws back down the wall after it, and on, until the two stones are two specks on the rim of a canyon as big as the world, and holds them there in the silence (204.4 to 207.0); then it comes back in, in one long move, under Joy's first words. Joy's stone teeters forward on its flat underside (207.56, 208.36) and rolls out to the brink (209.96). On 213.96, the strongest note in the quiet, it goes over. Evelyn rolls to where she was (214.76), flinches back (216.36), and goes after her (219.56). The stones speak in subtitles, as the film's do, plain words low in the frame (this show's own lines, Evelyn's in roman and Joy's in italic): *It is quiet here. Nothing has to mean anything.* / *You don't have to follow me.* Nothing as she goes over; then *Joy —* and *I'm coming.* |
| 220 to 241.8 | a soft swell | the rocks | The long way down, on the beats, ledge by ledge. The camera goes over the brink after her and stays close, the wall's strata going up past. On a bench halfway down Joy is waiting, and Evelyn comes to rest against her (226.56) in a close two-shot, looking at her: where the stones touch, each one's colour comes back first and spreads over it. Joy goes on (227.76) and the camera goes down the gorge with them, Joy a bound ahead. On the long talus it draws back for a breath, the canyon most of the frame and the two of them small on the scree, then comes in again for the last bounds. At the bottom the everything bagel lies in the sand, Jobu's black crust risen and seeded, warm in the last light. Joy drops into its hole, and on 241.76 Evelyn follows. On the bench: *You came all this way.* / *Where else would I be?* |
| 241.76 | a breath | the dark | They fall into the bagel's hole. Joy is drawn up into its dark, shrinking and dimming, and Evelyn holds her at the lip. |
| 247.35 | the peak | the dark | A line comes down from a pulley high above: Waymond's. He drops as the counterweight, and on every beat the line turns the bagel backwards, a ratchet kick of the whole crust. On 118½ Evelyn heaves back, and on 122 Joy pops out of the dark. From 123 everything the bagel swallowed bursts back out of the hole, one thing a beat, last in first out, each with a googly eye, and a spray of seeds goes out on every eighth. On 136 an eye rises out of the hole and lands on Joy. The bagel shrinks as it gives, until its hole is exactly a washer's window, and the hole fills with glass light. On the loud beats what comes out is flung past the lens; on the others the dark drags it to a stop past the rim, and it hangs there, turning slowly on the open side away from the iron, its eye coming round to the two of them in the hole. Beat by beat the dark fills with what she had: a hanger, mustard, a fan, a hot dog, a sock, a report. As the bagel closes into the window the camera goes in through them, and the dark takes them back. Once Joy has her eye, her mother says to her what Waymond said to her in the alley: *Here. With me.* |
| 264.14 | the peak's end | home | Through the window: they are inside the drum of the washer by the door, where the morning started. The cycle ends, the door swings open (268.39), and they drop out. Waymond leaps the foot lever and touches Joy, and the touch runs through to Evelyn. |
| 275.2 | a hush | home | The camera closes slowly on the three of them together at the washer's foot, the window's light on them, and holds. Outside, a neighbour's cat comes along the pavement and sits at the door's glass, looking in at them, until Evelyn sets off. Joy nestles against her mother on a soft note (279.84). He asks what he asked in the alley, *Stay a little?*, and this time she can: *I'm staying.* |
| 282.2 | home's pulse | home | The family portrait. A wooden box camera with a bellows stands on a tripod by the door, facing them. Joy and Waymond straighten up on two small hops. Evelyn rolls to a foot switch under the window and presses it on 286.20: a string of lanterns over the family lights one a beat, and the camera draws back to take in the whole portrait. The self-timer's red lamp blinks faster and faster while she hurries back beside Joy (290.38). |
| 290.99 | the last great hit | home | The flash: the bulb bursts, the room is lit white from the camera's side, without whiting out the frame with their shadows thrown on the washer, and a firework fills the door's glass with gold; across the street windows light, the neighbours woken, one of them at a window looking out. The photograph ejects (291.20), flutters down like a leaf and props itself against the washer beside them (292.77). It develops by 293.01: the glowing washer window with the three of them in it, eyes and all. |
| 295.01 | the last hit | home | The tubes go out in the reverse order of the opening, and the neon with them. The three of them rest in the washer window's warm light. |
| 297 to 313.6 | the tail | home | The end credits, over the dark (below). The lanterns have gone down to an ember with the tubes, and the camera comes in close on the washer's window, the credits over the door's dark glass to its left. The dryer's window opened the multiverse; the washer's closes it. In its lit glass the lives she went through come back once, in the order back home, about two seconds each: the bagel, the rocks, Raccacoonie's kitchen, the hot dog piano, the dojo, the red carpet. In each the three of them are there together, small, eyes and all (on the rocks, three stones on the ledge where there were two). The three look up at the window all through them, and the empty drum gives a slow half-turn among them (305.40). Then the glass is only its own warm light; it swells once (312.59), and they look at one another. |
| 313.6 to 332 | the tail | home | After the swell the light goes on down the shop: from `home(95)` (316.19), a beat apart, the washers, the big dryer and the dryer stacks light one by one away from the family, each with one of her lives turning slowly past in its glass and the three of them in it: the red carpet, the alley, the dojo, the canyon (in the big dryer, three stones), the hot dog piano, the kitchen, the piñata, karaoke, the IRS, the sign spinner, the opera, mahjong. Each throws its colour on the dark floor and the machines round it. The camera draws back from the one window as they light, until the row runs out of the frame's right edge: the storefront's glass at the left, the family small under their own window, and over the shop the family's home in section, asleep, the credits over its dark. From the last card's going the end's dark takes the room, the far machines first, the washer's window last. |

## The polish pass

*A log, in the order the passes were made: what each looked at, what it found and why it changed what it did. For
the show as it now is, read* In order *above and* The looks, What `check:shows` holds it to *and* How it is built
*below; the later, larger passes are gathered by theme under* The director's passes.

After the first cut, the whole show was audited in two ways:
- against the recording, for strong accents with nothing striking them;
- frame by frame, for readability.

The notes went back to the builders who made each part, who still had their context.

- **Music.** Every strong beat of the three combs is now struck, and only two strong free onsets are not. One is the premiere-to-dojo jump itself; the other is a 0.9-strength note in the surf. New hits:
  - the dojo's catch on 96.62;
  - the surf's ring of worlds on 127.66 and its collapse on 127.79;
  - the mosaic's break into the dark on 165.62 and the net snapping shut on 191.01;
  - the peak's second kick on 248.35;
  - Waymond's bump on 273.18, and the tail's two accents under the credits.
- **The pull** got a camera that rides Evelyn's orbit instead of a single slowly tightening top-down shot. Things are aimed to pass close to her, she has a catch-light, and the heavy beats hit harder.
- **The taxes and Joy's visit** were restaged as a two-shot, with Evelyn working the keys rather than sitting still.
- **Kindness.** The jumpers threaten before they soften, the eyes visibly come from her, and the glove is a glove.
- **The peak's fountain** is fuller.
- **The mosaic's last calm field** is the laundromat itself, so the fold home is seamless.
- **A third round:**
  - the rocks are drawn as stones, lumpy and flat-bottomed, turning as they roll, with Evelyn's eye in her stone's face;
  - the surf's canyon glimpse shows the same two stones up close;
  - the finale was re-staged around the family portrait, with a close three-shot of the family before it;
  - the surf's last clear note (122.69) is struck, with a second stamp in the IRS office;
  - the ball never leaves the frame under Zoom, which is now checked;
  - the earth under the shop is a band that fades into the night.
- **A director's pass:**
  - the googly eyes now arrive with a slap and a whirl, and Evelyn's comes with a burst of light, so the great hit is the turning point it should be;
  - performance was measured at 1440×810 on a 2× display in real Chrome with the GPU. Every heavy stretch holds 58–60 fps: the pull, the mosaic, the peak and the portrait. Headless software rendering is much slower there, which is not what a viewer sees.
- **Lead changes:**
  - the first frame is the laundromat's own wide shot;
  - the zoom punches are stronger;
  - the ball draws out in a brief streak along its way through each jump;
  - the flickers before the jump into the dark were taken off, since the surf's collapse owns it;
  - the ground under the laundromat is drawn as earth, not a black band.
- **A visual pass.** The whole show was rendered at 4 fps and around every jump at 20 fps, and what read wrong was
  fixed:
  - the tail's slow draw-back framed the shop's left end wall and the dark past it for 35 s of credits; it now stays
    inside the room, with the storefront's glass as the frame's left edge, and the earth under the floor goes on
    outside the walls;
  - over the ceiling, the storey above is drawn in section, in the same tone as the earth under the floor, not as
    a black band across the top of the bright party;
  - the garland's last lantern hung over the big dryer, cut in half by its glass all through the tumble, and the
    one before it hung inside the empty hanger's basket; both are set on, between where the hanger comes to rest
    and the dryer's face;
  - the theatre's front ended in a thin post onto the alley, like a flat; it now turns the corner in stone quoins
    on a plinth;
  - the alley's culvert pours into a puddle, with rings and spray, not into nothing;
  - Raccacoonie's reach for the shrimp tail no longer crosses his face, and the close-up sits a little higher;
  - the stray net of frames left on the wall after the great hit fades as it shrinks;
  - in the mosaic, the hot-dog world's piano stands on legs, its keys over the seesaw's swing rather than
    through it, and the laundromat's tube hangs from a ceiling;
  - kindness's scissor arm keeps its lattice at full reach;
  - the rocks' pull-back after the last pebble no longer loses the two stones to specks;
  - the finale's push-in takes the lantern string whole or not at all, not by its tassels;
  - in the peak, the strand off the pulley meets the line wound round the shrinking bagel in one line, and after
    the release its free end carries its clothespin away rather than hanging as a rod in the dark.
- **A second visual pass, for craft.** The laundromat had machines and no life: bare walls wherever the camera
  looked up. It now has:
  - a wall clock over the door's washer, at ten to two in the morning when the tubes come on, its minute hand
    going round a minute a second. It is in the opening's wide shot and still there in the washer's glow under
    the credits;
  - a price board by the first bank, drawn in pictures (a shirt, a sock, a towel, and their prices in coins),
    which the garland ride passes;
  - a calendar over the party's gift box, red-headed with a fish for luck, one day ringed.
  - All three are in stretches of wall nothing passes through, and are under the room's light, so they go dark
    and come up with the tubes.
  - The family has soft contact shadows on the floor through the finale, so the three of them sit on it.
  - Raccacoonie's kitchen has a rail of tools along its back wall (ladles, a spatula, a wok, a strainer),
    dim and swaying a little, so the dark behind the chef is a kitchen's far side and not a blank.
- **A third pass, for motion and the tail.** The busiest stretches were watched at 10 fps (the press volley, the
  dojo, the piano, the surf, kindness, the peak's fountain); their motion holds.
  - The press's flashes lit the frame with a flat white sheet, so the dark under the carpet went a dead grey on
    every volley. The wash now falls off from the gun that fired it.
  - Under the credits, the night goes on outside: twice (299.6 s and 317.4 s, between the tail's two accents) a
    car goes by in the street, right to left, and its headlights sweep across the shop through the glass, by way
    of the room's light map.
- **A fourth pass, for the canyon.** On the long way down (220 to 241 s) the two stones shrank to specks against
  cliff bands of their own tone, and at about 233 s were all but lost.
  - Each stone now has a shadow on the ledge it is on, fading as it falls away from it, and never under a few
    pixels across.
  - Once a stone is only a few pixels across, a faint light of the sky's colour gathers round it, stronger the
    smaller it is. The eye finds the two of them on the canyon's face without either being drawn bigger than it
    is, and close up nothing changes.
  - The share card (243.5 s) was rendered again and compared: it is unchanged.
- **A fifth pass, for the photograph.** Its picture's glow was a bare disc. It is now the washer it leans on: the
  enamel body, the window in its steel rim, glowing, and the three of them in front of it, eyes and all. As it
  comes down it has a shadow on the floor, like the family beside it.
- **Polish round 1, the great hit and the premiere's foot.** The show was watched at 1 fps and at full size around
  its turning points.
  - The great hit (191.22) landed on a frame whose lower third was the flat earth under the floor: the mosaic's last
    calm held her high. As the net closes (from 121½) the frame now settles with her, low, so she lands with the
    floor near the bottom of the frame and the wall over her.
  - Her burst of light was a soft disc that read as a smudge on the pale tile. It is now a sunburst: fourteen rays
    thrown out from her, white-hot at her and gold to their ends, turning slightly as they fade, with a gold ring going
    out across the room on the hit. It lasts a little over a second.
  - Under the premiere's carpet the street was a dead band of dark, a fifth of the frame for ten seconds. The carpet
    now lies to a stone kerb, and the street is wet. The pilasters' gold, the poster cases, the doors' light, the
    spotlight's pool and every flash of the press show in it as long smears.
- **Polish round 2, the party and the street.** Every jump was watched again at 20 fps, and each holds its match cut.
  - Kindness happens at the new year party, but over the table the wall was bare cream, with only two lanterns. It is
    now dressed for the new year: red and gold crepe festoons hang under the ceiling from gold rosettes. A pair of red
    couplet scrolls on wooden rods flank the table, brushed down in gold. Between them a red luck card hangs on its
    point with a gold flower. The paper stirs, and stirs more when the arm rushes past (`drawPartyWall` in
    `kindness-draw.ts`).
  - The car that goes by under the credits was a toy beside the far fronts. It is half as big again, with the
    street's light along its roof.
- **Polish round 3, the peak's line and the credits.** The world-jumps were watched at full size: the alley, the
  dojo, the piano, the kitchen, the surf's worlds, the peak and the portrait.
  - In the peak, after the release, the line's free end fell with Waymond as a dead-straight stroke with its
    clothespin on top. With the camera rising, it hung in frame for a second like a stick standing up out of the
    dark. Now it streams loose, whipping most at its free end with the pin swinging, and runs away below in about
    half a second.
  - The credits stood top-centre, across the clock, the door's bell and the lantern string. They now stand left of
    middle, over the storefront's dark glass and the night street, like film credits over night. The clock, the
    lanterns and the family by the washer are clear of them. It fits at phone width too.
- **Polish round 4, the shop's walls in the opening.** The opening was watched at the viewer's own framing, not the
  share card's wider one. Through Joy's visit and the taxes (19.8 to 30.6) the top third of the two-shot was bare
  cream wall.
  - Over the counter's far end, where the taxes are done, a corkboard: a red envelope, and a crayon drawing Joy made
    when she was small, the three of them in their own colours under a sun. It hangs over
    her mother at the adding machine all through the visit she does not look up from. It sits clear of the throw up
    to the hanger, which leaves from the counter's near end.
  - High between the door's washer and the counter (higher still after a later pass), a shelf: a white lucky cat waving its paw, a money plant
    trailing over the edge, and between them an old framed photograph of the three of them by the shop's window.
    It is in the opening's wide shot and under the credits, where it sits over the finale's lantern string and
    answers the photograph the night ends by taking.
  - Both are drawn by the room (`set.ts`), under its light, so they go dark and come up with the tubes.
- **Polish round 5, the kitchen's counter, and a sweep.** In the kitchen (106.7 to 121 s) the lower fifth of every shot
  was the counter's face under the burners, a flat slate with a few seams.
  - It now carries the griddle's heat, glowing down the steel and rising with the gas. A row of gas knobs, two to a
    panel, sit over little windows of blue pilot flame that flicker. Their pointers turn up as the music swells.
  - Along its foot, below most shots, is a red lacquered apron rail with a brass edge, where diners would sit.
  - The mosaic was watched at full size at 4 and 16 panels. Its worlds read as their own, so nothing changed.
  - Then the whole show was swept again every 3.3 s, for anything the five rounds broke. Nothing had.
- **A further pass, for frame edges.** The close framings were checked for what their edges cut. Two of the cuts
  were of things added in these rounds.
  - In the finale's close shots (275 s, 293 s) the frame's top edge cut the new shelf: the lucky cat lost its head
    and the photograph its top. The shelf now hangs higher, up under the tubes, where a shop keeps its luck. It is
    still in the opening's wide shot and under the credits, and above every close framing of the finale.
  - On the fight's last hit (199.6 s) the top of the frame sliced the party's luck card in half. It now hangs lower
    on a longer cord, whole in that frame. It hangs a little to the right, so she no longer rides the arm's cradle
    across it, vermilion on red.
  - Seen and kept: the canyon floor and its bagel, the peak's opening, the photograph, the dojo's gong, and the
    hush. In the hush the two of them are specks on purpose (see Known limits).
- **A pass for Joy's eye.** The surf, its collapse and the peak were watched at 10 fps. The show's second turning
  point, Joy's eye (254.5 s), was its quietest moment. The eye came up out of the hole as a white fleck against
  the scattering seeds, and landed with only the slap.
  - It now rises in a soft violet light of its own, so it reads as something given and carried up to her.
  - It lands with a burst, in her violet lifted toward white, about three-fifths the size and strength of her
    mother's gold one. It answers the great hit without outdoing it.
  - Every burst is now drawn under every eye, and each burst has every eye-wearing ball cut out of it. Joy's light,
    beside her mother, no longer veils Evelyn's face or tints her vermilion.
- **A pass for the receipt storm.** The washer's slam, the storm and the portrait's flash were watched at 10 fps.
  The storm (13.7 to 16.7 s) goes up right across the corkboard over the counter, and the receipts pinned on the
  board made the flying ones look pinned too.
  - The board no longer has receipts. Its cork is darker, it is a little smaller, and Joy's drawing is on yellow
    construction paper. Nothing on it is white paper, so every receipt in the storm reads as flying in front of it.
  - The drawing reads better in the two-shot of her visit too.
- **A pass for the opening's first beat.** The canyon's hesitation, the alley's drain, the dojo, the piano and the
  opening chord were watched at 10 fps, and their motion holds.
  - In the cold open, Waymond setting the slumped bag back on its bottom (4.45 s) is the show's first beat, and it
    happened at the frame's right edge, half cut off.
  - The opening's wide shot now reaches a little further right, with the same left edge at the storefront. He and
    the bag are inside the frame all through it.
- **A pass for Waymond at the washer.** The crescendo's card-flips into the great hit and the washer's door home
  were watched at 10 to 16 fps.
  - Through the end of the cycle (264 to 268.4 s), Waymond waits by the foot lever for them to come out, and he sat
    at the frame's right edge, cut in half for four seconds.
  - After the match cut the close shot on the window now draws back, slowly, from 2.4 cells to about 2.75, so he is
    whole in the frame before he leaps the lever. The window is still the subject, and the jump's own framing is
    unchanged.
- **A pass for the ending.** The premiere's run into the alley, the kitchen's eruption and the peak's first tug
  were watched at 5 to 10 fps, and they hold.
  - After the last card went (325.9 s) the room held fully lit to the final frame while the recording faded to
    silence. The show cut off rather than ended.
  - Now the room goes down into the dark with the music over its last five seconds. The washer's window, the light
    the family rests in, is the last to go, the way the tubes went out at the last hit. The googly eyes go down with
    the room, so no eye-whites float on the dark. The last card is not dimmed.
- **A pass for the switch.** The dryer's tumble, the mosaic's first splits and the portrait's setup were watched at
  3 to 4 fps, and their motion holds.
  - As Evelyn pressed the foot switch (284.8 to 287.5 s) and the string lit a lantern a beat, its last lantern and
    its anchor were cut by the frame's right edge. A third of the frame was the storefront's dark glass.
  - The two framings there now hold further right and a little higher. The whole string is in, anchor to anchor,
    over the family, with her at the switch and the camera on its tripod between them.
- **A pass for the cradle.** The hush, the pull, the rocks' first silence and kindness were watched at 3 to 6 fps.
  The rocks' wide shot as Joy's stone teeters is a deliberate wide, the stones clear on the ledge, and was kept.
  - Through the cradle (194.8 to 198.6 s) the scissor arm's lattice ran straight across the party's luck card, with
    Evelyn, red on red, carried just under it, so the arm, the card and the ball read as one tangle.
  - The card now hangs between the two scrolls, over the table's left end, left of the arm's whole reach. It is
    clear of the lattice and of her all through the cradle, and whole in the frame on the fight's last hit. The
    lattice crossing the right scroll was kept: it reads as an arm in front of a wall hanging.
- **A pass at phone width.** The taxes, the dense mosaic and the peak's fountain were watched at 3 to 4 fps, and
  hold. Key moments were then watched on a 390 px-wide phone, where the stage is nearly square and the camera sees
  more above and below.
  - In the laundromat, the earth cut under the floor filled about a quarter of the phone's frame as a flat grey band,
    even on the great hit.
  - It now has what is in the ground under a shop. Stones are bedded in the earth, and a water main runs the length
    of the shop. Under the washers is the laundromat's own drain line, falling gently toward the street, with a drop
    and a U-trap up to each washer. It is all in the earth's own tones (`underground` in `set.ts`). On a wide stage
    it is a quiet strip at the frame's foot.
- **A pass for Zoom.** The other worlds held at the phone's square frame. Then key moments were watched under Zoom
  (the viewer's Z, the same middle 1.5 times closer).
  - Through the switch and the portrait (284.8 to 294 s), Zoom's bottom edge fell on the floor line, so the family
    and Evelyn at the switch sat on the frame's edge, cut in half. The photograph propped by the washer was cut off
    too.
  - Those holds now sit a little lower. Under Zoom a strip of floor shows under the three of them and the
    photograph. The normal frame still holds the lantern string whole, anchor to anchor.
  - The whole show was then swept under Zoom every 4 s. Under the credits (294.6 s to the end) the family sat on
    Zoom's bottom edge, cut in half, for the whole tail. The tail's framing now holds a little lower. Zoom keeps the
    three of them whole on a strip of floor, and the normal frame still takes in the clock and the lucky cat's
    shelf.
  - On the great hit's first wide (192 s), Evelyn landed at Zoom's left edge. It is held a little further left, and
    Waymond at the table's far end stays in the normal frame.
  - Under Zoom, the credits' longest line crosses the lantern string's near end. The words are set by the page,
    the same in every mode, and this was left.
- **A pass for Overview.** Overview (the viewer's O) frames a world's bounds, and the show kept them per world. Two
  worlds are each visited twice, far apart: the surf and the mosaic share one world, and the dark and the peak
  another. So their Overview framed both visits at once.
  - The surf's worlds were small vignettes in a huge field of their colour, the ball lost in it. The dark and the
    peak showed the bagel as a speck in the black.
  - Each leg now hands the stage its world with that leg's own bounds (`legWorlds` in `show.ts`), one object a leg,
    so what compares worlds (the trails) still can. The home legs keep the whole shop, the room every one of them
    happens in.
  - In Overview the surf's worlds now fill the frame, and the pull and the peak frame the bagel large. The normal
    view and Zoom are unchanged.
- **A pass for performance, and the credits.** After all the passes' drawing (the party wall, the bursts, the
  underground, the knobs, the end's dark), the heavy stretches were measured as before: 1440×810 on a 2× display,
  real Chrome with the GPU, against `origin/main` in fresh browsers, three runs each. Both hold 59–60 fps, with the
  same occasional 30–40 ms frame. Nothing regressed.
  - The tail's lower framing (for Zoom, above) had brought the lantern string down into the credits' band. In the
    normal view the film's title ran onto the first lantern. The cards now stand a little higher and further left,
    over the storefront's glass and above the string, and still fit at phone width. Under Zoom the longest line
    still crosses the string's near end.
- **A pass for the saved video.** The whole show was swept again every 2.5 s, and the credits were rendered as a
  saved 1080p video paints them (`shows/words.ts`): they sit where the page's do.
  - Behind the names, the window's unlit red neon washer showed through the soft dark, a ring under "Evelyn, Joy,
    Waymond". The dark under the cards is now a little deeper at its heart and a little narrower. The neon recedes
    under the words, and the lanterns and the family keep their light.
- **A pass for an ultrawide stage.** The share card was rendered again and is pixel for pixel the committed one,
  and every pre-jump flicker was watched at full size. Then the show was swept on a 21:9 stage, where the frame
  sees more world at the sides.
  - Under the credits, and in the cold open, the frame looked past the shop's left end wall onto a flat slab of
    dark.
  - The street the window looks onto now carries on past the wall: the block across the way, its fronts going on
    to the left in their own widths and heights, their lit windows, and the far lantern string. Past the wall it is
    the night street, not a void, and a car passing under the credits drives on out past the wall. On a 16:9 stage
    and on a phone nothing changes.
  - The whole show was then swept at 21:9 every 4 s. From the break into the dark (165.6 s) to the first tear
    (about 170.8 s), the mosaic drew its one panel as a 16:9 box, with the dark down both sides of a wider stage.
    Before the first tear there are no neighbours, so that one panel is now the whole stage (and the whole of a
    phone's squarer one). On the tear the sides become the neighbouring worlds, as before. The 16:9 view is unchanged.
- **A pass for colour vision and flashing.**
  - The family was checked under simulated protanopia, deuteranopia and tritanopia. The three stay distinct in each:
    olive, blue and grey for the first two, and red, grey and teal for the third. Waymond's eye, there from the
    first frame, sets him apart too. Nothing was changed.
  - The bright stretches were measured at 30 fps, as the frame's mean relative luminance. The press volley, the
    surf, the great hit and the portrait's flash are each at most two flashes a second.
  - The pre-jump flickers were not. Three flickers and the cut made seven swings of the whole frame's light in about
    half a second. Between a bright world and a dark one (the kitchen into the surf, the dark into the mosaic, the
    canyon into the bagel, the bagel into home), that was three to three and a half flashes in a second, at or over
    the three a second that is safe for a viewer sensitive to flashing.
  - Each jump now has two flickers, on the last two onsets before it, and every jump measures at most two flashes a
    second. The bleed-through still comes just before each cut. `check:shows` holds it to at most two flickers a
    jump.
  - Measured again by quarters of the frame, any 2×2 block of a 4×4 grid, since a flash need cover only a quarter of
    the view. Nearly everything stayed at two and a half a second or less. The jump into the surf reached three:
    two flickers from the dark kitchen into a bright world, and then a new world on every hit. It now has one
    flicker, and its stretch measures two at most. The jump into the piano also reaches three by quarters, but its
    swings are small, just over the threshold, between two bright worlds. It was kept.
- **A pass for a slower machine.** No colour in the show's palette is saturated red (red at most about 65% of the
  total), so the guideline's red-flash rule cannot trigger. Then the show was played in real Chrome with the CPU
  throttled 4×, like a modest laptop. Most of it held 57–60 fps, but the peak fell to 24–34 and the credits to about
  40. `origin/main` measured the same, so this was the show's own cost, not these passes'.
  - A profile of the peak put a third of each frame in finding where a ball is. A carried lane is laid at sixty
    segments a second, so the peak's is over a thousand. `laneAt` walks a lane from its start, and the googly eyes
    ask where each ball was over the last 1.2 s, at 120 steps a second, three lookups a step.
  - `show.ts` now finds the segment by halving, over cumulative times kept once per lane (`laneXY`). It hands that
    one segment to `laneAt`, so the answer is the one `laneAt` gives. `fx.ts` looks each sample up once, not three
    times. The shared `parts.ts` is untouched.
  - Seventeen frames across the show, full of eyes and long lanes, are pixel for pixel what they were. Throttled 4×,
    the peak now holds 58–60 fps and the credits 60.
  - The whole show was then swept throttled 4×, two seconds every eight. Every sample holds 56–60 fps; the softest
    are the kitchen's eruption (114 s, 57) and the peak (250 s, 56.5). Throttled 6×, the heaviest stretches hold
    58–60 except the peak, at 48–51. What is left there is the bagel's thousand seeds, already batched into one path
    a colour and brightness, and it was left.
  - The hush (128–133 s), nearly black in every sweep, was watched again at full size. The seeds drift at their
    depths and the rim comes up out of the dark, the quiet the music asks for, and it was kept.
- **A pass for Waymond's catch.** The story's beats were looked at for whether each one lands. The photograph, small
  in its Known limit, reads at normal size, about 70 px across, the glowing window and the three eyes clear.
  Waymond's catch did not land.
  - In the peak he sits on the pulley, steps off it (about 247.4 s) and catches the line taut (247.9). It is the
    moment he chooses to be the weight that pulls Joy back. All of it happened in the frame's top-left corner, half
    off its edge, and the pulley itself came into frame only at 248.3, after the catch.
  - The framing from 246.4 s now opens sooner and higher: the pulley, Waymond on it, his drop and catch, the line,
    and Evelyn and Joy in the hole below, all in one frame. It sits low enough that Zoom still keeps Evelyn and Joy
    in the hole, with Waymond on the line. Then it opens on out to the whole machine as before.
- **A pass for the beats, by name.** Every beat the table above names was watched at its moment in the viewer's own
  framing: the audit letter onto the spike, Joy's coming and going, the spotlight, the neon, the drain, the gong, the
  mustard, the eruption, the beam on Joy, Joy's stone going over and Evelyn after her, the door of the washer and
  Waymond's touch, the nestle, the switch, the flash. They read, but for one.
  - The shrimp tail's flight from the spoon into the hat's pocket (113.85–114.6 s) sets up Raccacoonie's peek and
    his meal. In the shot's wide it was a few pixels, all but unseen.
  - It now trails a fading arc of itself, and is drawn larger at the top of its flight, back to its own size as it
    drops into the pocket. The throw reads, and so does the peek it sets up.
- **A pass for the beats on a phone.** The same beats were watched on a 390 px-wide phone, where everything is about
  a quarter of its desktop size. They hold, Waymond's catch and Joy's eye included, but for the finale's payoff.
  - The photograph was about 19 px across on a phone, a blank card.
  - The print is now 1.4 times the size, an instant photo's proportion beside balls this big. It rests a little
    further left, still leaning on the washer's edge, clear of the tripod's leg and of Evelyn. It reads on a desktop
    as the glowing window with the three of them in it. On a phone its colours show.
- **A pass for the gifts.** The heart of kindness is that each jumper is given a copy of Evelyn's own eye, and its
  blow turns gentle. The jumpers read wearing their eyes, but the gifts themselves, stepped through at 10 fps, were
  white specks crossing the pale tile, all but unseen.
  - Each eye now carries the great hit's lantern gold as it flies: a soft light round it and a fading gold trail
    along its arc. It swells a little in mid-flight and lands at its own size. The kindness is seen passing from her
    to each machine, in the light she chose it in.
- **A pass for the beats in motion.** The pull was stepped through at 10 fps. Each thing goes over the lip on its
  beat, down into the hole (the spatula at 152.0 s). The alley's parting (82–86 s) was watched at full size: Waymond
  stays on the shut cover in the lamplight while she is carried away down the drain below. Both land, and nothing
  was changed.
- **A pass for Waymond's look.** In that parting his eye only swung with his own motion, so he stared off while she
  was carried away. Now he watches her go. From the cover giving under her (82.0 s) to the jump out of the alley,
  his pupil turns along the line to her and follows her down the shaft and along the drain pipe, easing in and out.
  It is an optional `gaze` on an eye (`fx.ts`), used only here. Every other eye, and his everywhere else, swings as
  before.
- **A pass for looks.** The gaze can now hold Evelyn, Joy, or a point that moves. Two more moments use it:
  - In the opening, when Joy gives up and goes (27.4–30.3 s), Waymond's eye follows her across the shop and out of
    the door, while her mother works on without looking up.
  - The portrait. From Evelyn hurrying back beside Joy (290.4 s) through the flash, all three look into the lens.
    Then, as the photograph comes out of the slot, flutters down and develops, all three eyes follow it down to the
    floor. Before, their pupils hung where their bobbing left them, so the family photo had nobody looking at the
    camera.
- **A pass for the looks between them.** The same gaze carries the story's other looks:
  - Through the empathy fight (192–200 s), Waymond, who gave her the eye, watches her the whole way to him.
  - At the brink (213.8–219.7 s), as Joy's stone goes over, Evelyn's eye follows it down over the edge while she
    flinches and then goes after her (from a later pass she looks at Joy's stone through the whole silence before).
  - In the bagel's hole (from 242 s), as she holds Joy at the lip, she looks at her.
  - Once Joy's eye has settled (255.3 s), mother and daughter look at each other.
  - At home, as Joy nestles against her (279.6 s), Joy looks up at her mother.
- **A pass for the looks in motion.** Every gaze was followed through its span from the show's own positions, and
  the closest one was stepped at 7 fps. They ease on and off without snapping or fluttering, and each target is in
  the frame until its span ends.
  - A watching pupil could sit up to 5% past its eye's rim. It is now held inside it.
  - Mother and daughter's look (from 255.3 s) began as the camera pulled back to the fountain, so it showed for
    about a third of a second. The close on them now holds to 256.0 s, then opens out.
- **A pass for the cut into the rocks.** Stepped at 10 fps, the clean cut on the silence (200.16 s) is a true match
  cut. Evelyn and Waymond side by side on the table become her stone and Joy's on the ledge, in the same place on
  the screen.
  - In the last half second before it, the push-in's top edge sliced the luck card. The card hangs a little lower
    and smaller, whole to the cut and still clear of the cradle.
- **A pass for edges, by measure.** The write-up's figures were checked against the show (434 strikes, as stated).
  Joy's and Waymond's place in the frame was then measured every twentieth of a second through the whole show,
  rather than looked for in stills.
  - Through the receipt storm (14.45–17.15 s), Waymond, watching from the floor, was cut in half by the bottom edge
    for 2.7 s. The storm's framing is now a touch wider and lower, so he and the floor are whole and the storm still
    fills the frame above.
  - Left as they are: Joy going out of the door (29 s), the camera rising with the throw to the hanger (31 s), and
    the slow pull-back after the cut home (264 s). Each is under a second, with the camera or the family on the move.
  - `check:shows` now holds Joy and Waymond to the same: never left cut by the frame's edge for more than a second.
- **A pass for edges under Zoom.** The same measure was run under Zoom, for all three. Evelyn's check had only kept
  her centre in Zoom's frame, so she could sit half off its edge and pass.
  - During Raccacoonie's peek (114.75–117.75 s), Zoom's bottom edge cut Evelyn in half on the counter for three
    seconds. The two framings there sit a little lower. Under Zoom she is whole below his face, and the normal view
    still has his face whole.
  - In the hush at home (275.45–276.45 s), Zoom cut all three at the bottom. The framing there sits a little lower,
    and in the normal view the lantern string is still whole or out of the frame.
  - Joy and Waymond under Zoom were left: Zoom is a closer look at Evelyn, and the others cropped by it is what it
    is for.
  - `check:shows` now holds Evelyn under Zoom to the same as the others: never left cut by its edge for more than a
    second.
- **A pass for the camera's motion, and the family's spacing, by measure.** Neither found anything to change.
  - The camera's on-screen pan and zoom speed was measured every sixtieth of a second within each world, for sudden
    changes. Every large one is by design: the camera carried into the next world for a pre-jump flicker, and the
    ten zoom punches on the biggest hits. The rest are under a quarter of a frame-height a second, where it follows
    a ball being batted about in the premiere and the dojo.
  - The three balls' spacing was measured every fiftieth of a second. They never draw into each other but for two
    frames at 247.5 s, as Evelyn heaves back on Joy, by 0.15 of a radius (about 2 px).
- **A pass for the tail.** The credits are thirty-five seconds of the family at rest, and the music gives them two
  soft accents that the family did not answer. Now they do, with a glance each:
  - As the empty drum gives its slow half-turn (305.40 s), all three look up at it.
  - On the window's swell (312.59 s), they look at one another: Evelyn and Joy at each other, Waymond at her.
  - Each glance lasts about two seconds and eases back.
- **A pass for father and daughter.** Joy and Waymond never once looked at each other. Now, as he leaps the foot
  lever and touches her at home (271.4–273.6 s), they do. The gaze can now hold Waymond too.
- **A pass for the opening's witness.** Waymond now watches the whole of Joy's visit:
  - Joy coming in on the bell and across the shop to her mother (20.3–23.9 s);
  - then up at her mother at the keys, who does not look up (23.7–27.6 s);
  - then Joy going out again, as before.
  - Gazes that overlap now blend by how far each has eased in, so one look hands over to the next in a smooth sweep
    rather than a snap at the midpoint. A gaze on its own is as it was.
- **A pass for the rocks' silence.** In the film the rocks are the one quiet talk between mother and daughter, two
  stones side by side. Evelyn's stone wore her eye but stared at nothing until Joy's went over. Now from the cut
  (200.7 s) she looks at Joy's stone beside her through the whole silence, and her look follows it down over the
  brink as before.
- **A pass for the looks, together.** All twenty-four looks were checked: each is live, the one looking and the one
  looked at both on the stage, for 99–100% of its span. `check:shows` now holds them to it, and a section above,
  *The looks*, lists them in one table.
- **A pass for the write-up.** Its reference sections were checked against the code. The check list now names the
  looks; the entries for `fx.ts`, `credits.ts`, `show.ts` and `score.ts` say what they now do; and Known limits
  names two trade-offs taken on purpose, Zoom's crop of Joy and Waymond and the credits' line over the string under
  Zoom.
- **A pass for the whole build.** `npm run build` was run: the typecheck, every check suite (3,064 checks) and the
  production build. It passes. The show's own chunk loads only when it is opened. It is 390 KB (143 KB gzipped)
  against `origin/main`'s 376 KB (138 KB), so every pass together added 5.4 KB on the wire. Vite's warning about
  chunks over 500 KB is for other parts of the site.
  Run again after the looks, the bags and the machines: it still passes (3,065 checks, one of them new), and the
  chunk is 391.5 KB (143.7 KB gzipped), 5.7 KB gzipped over `origin/main` in all.
- **A pass for Waymond on the line.** In the peak he catches the line and drops as the weight that pulls Joy back out
  of the bagel, but his eye only swung with his fall. Now from his catch (247.9 s) he watches Joy, until he is
  carried down out of the frame (249.6 s).
- **A pass for whether the looks are seen.** The looks check only asked that the one looking and the one looked at
  exist. Each look was measured for how much of it is seen: its eye inside the frame and at least 7 px across on a
  720p stage. All but one were seen for 81–100% of their span. Waymond's on the line was seen 11%, from his catch
  until he goes down out of the frame. It now ends there. `check:shows` holds every look to being seen for at least
  half its span.
- **A regression sweep.** After the looks, the camera changes and the new dressing, the whole show was swept again in
  the viewer's framing, a frame every 2 s. Every world reads, the dressing stays out of the action, the credits sit
  over the night glass, and the end goes down to dark. Nothing had regressed, and nothing was changed.
- **A pass for the hush.** In every sweep the hush (128–133 s) was a near-black frame with one red dot. On a desktop
  screen it could read as a stalled show. The seeds and salt drifting at three depths are now about half again as
  bright, so the fall reads as depth and motion, and the frame stays dark: still the quiet the music asks for.
- **A pass for the meeting in the alley.** Waymond watched her go down the drain, but not come to him. Now from
  71.0 s, as she floats down the steps in the rain, his eye is on her. He watches her arrive and the moment they
  share, and his look runs on unbroken as the drain takes her.
- **A pass for one long playthrough.** The whole show was played straight through, once, in real time, in real
  Chrome with the GPU (1440×810 at 2×). All 19,885 frames ran at a flat 60 fps. The worst frame was 20 ms, and none
  was over 40 ms. Memory after a forced collection rose from 27 MB to 34 MB over the show. Played three times over
  its first 100 s, it rose 1 MB the first time and not at all after. That is caches filling as each stretch is first
  played, not a leak. Nothing was changed.
- **A pass for the song.** Every audit used the dev's `?music=file` override, so the real page was checked. Opened
  plainly, it reaches only for YouTube's privacy-enhanced embed of the official upload, and the music is ready. No
  audio file is requested. The production build ships none of this recording (its audio files are other shows').
  The write-up's account of the audio had still described a cut file as if the show played it. It now says that
  playback is YouTube only, and that the scripts are for measuring.
- **A pass for the sync with YouTube.** The strikes are timed to the recording within 40 ms, which holds only if the
  page keeps the show in step with the player. Played on the real page with YouTube's audio, the show's clock was
  within ±1 ms of the player's own time: from the start, after two seeks, and through 60 s of the peak. The music is
  the clock. What this cannot measure is the device's audio output latency, which is the same for any web player.
  Nothing was changed.
  Later measured at the panel's other speeds too: at 0.5× within ±3 ms and at 2× within ±19 ms, from the start and
  after seeks. Once, at 0.5×, YouTube's player failed to load after a seek and the show ran on without it. It did
  not happen again in two reruns, and the page's soundtrack code is shared, not this show's.
- **A pass for the cold open.** The first eight seconds were the one stretch where Waymond, the only one with an
  eye yet, looked at nothing. Now he looks up at the tubes as they blink and catch over him, left then right. He looks
  down at the slumped bag as he rights it, then at Evelyn before she sets the washer going. The show's first seconds
  introduce him as the one who notices. All four looks are checked at full size and seen 80–100% of their span.
- **A pass for the panel.** The panel beside the show was looked at open, on a desktop and on a phone. The title,
  the long music credit (it wraps to two lines), the YouTube player (whose terms want it seen), the transport, the
  camera modes and the export all fit and read. On a phone the panel stacks under the stage, and the stage still
  holds each world's action. The panel is the site's own and was not changed.
- **A pass for the share card.** The still a link unfurls with was 243.5 s, chosen before any of these passes: the two
  of them small and off-centre in the hole, Joy without her eye yet. It is now 255.75 s. Both have their eyes and
  look at each other, centred in the glowing hole, with everything the bagel swallowed bursting back out round them.
  That is the story in one frame. `public/shows/come-recover/opus55-all-at-once.png` was rendered by
  `scripts/shows/show-cards.mjs`. In the Shows page's four-up `public/shows/card.png`, only this show's quadrant was
  replaced, so the other shows' cards are byte for byte as they were.
  (In a later pass the four-up card's alt text in `shows/index.html` was brought up to the new picture as well:
  "Everything's mother and daughter, googly-eyed, in the glowing hole of the everything bagel".)
- **A pass for Evelyn's kindness.** She gave each of Jobu's jumpers her eye without looking at it. Now, as each eye
  leaves her (`GIFT_LOOKS` in `kindness-draw.ts`), she looks at the machine it goes to, from a breath before until
  it has landed: left to the glove's box, right to the trap, up to the mallet, up to the arm. The first waits until
  her own new eye has had its fling.
- **A pass for the end of the fight.** Waymond watched her all the way to him, but she did not look back. Now, as the
  arm sets her on the steamers and she steps down to him (from beat 140, 198.0 s), she looks at him. On the fight's
  last hit the two of them are looking at each other, before the silence of the rocks.
- **A pass for the gaps in Evelyn's looks at Joy.** Two long stretches where she is fixed on her daughter had her eye
  only swinging: the long way down the canyon (219.7–241.8 s) and the heave in the peak (247.3–254.9 s). Her looks at
  Joy now run unbroken from the rocks' cut to the brink, and from the hole to Joy's eye. On the way down Joy is mostly
  ahead and out of the shot, so Evelyn looks down the canyon after her. Both are seen for most of their span.
- **A pass for the home-coming.** Through the washer's window, the family's first moment back in one place, nobody
  looked at anybody. Now, from inside the drum, Evelyn and Joy look out at Waymond waiting by the lever. He looks
  back at them through the glass until he leaps the lever to Joy, where his look at her takes over.
- **A pass for restraint.** A googly eye's charm is its loose pupil, so the looks were measured for how much of each
  eye's time they hold. From the rocks to the peak, Evelyn's eye was held 88% of the time. The canyon look (added a
  pass before) aimed at a Joy mostly off-screen, while her stone drops ledge by ledge on the beats. It now ends as
  she goes over after Joy, and down the canyon her pupil jolts on each landing again. That stretch is held 55% now.
  Over the whole show the eyes are held 25–37% of the time, so the looks stay moments.
- **A pass for the dryer's audience.** The dryer was the longest stretch with the least in it. From 34 s to 46 s,
  before the other worlds show in its bays, it was a ball and laundry going round. Evelyn has no eye yet and
  Waymond is out of the shot, but Waymond's googly-eyed laundry bags sit on the washers either side. Now they watch
  her go round the drum, their pupils turned to her, easing in as she lands and out as the door bursts. The room
  takes a target through `BAG_WATCH` in `set.ts`, which the score sets to her. By about 45 s the camera has pushed
  in past them, and the worlds in the bays take over.
- **A pass for stillness, by measure.** The whole show was rendered at 4 fps and measured for how much of the frame
  changes from one quarter second to the next, to find stretches where attention can slip. The only ones with less
  than 0.6% of the frame changing, for three seconds or more, are under the credits (302.5–312.5, 313–317.3 and
  320.3–328.3 s). That is the intended rest, and the page's words fading over it are not even counted. Every other
  stretch keeps something moving, the rocks' silence and the hush included. Nothing was changed.
- **A pass for the gentled machines.** Each of Jobu's jumpers, once given her eye, let its pupil hang loose. Now
  each one, once its new eye has settled from its landing (0.9 s after), turns to watch her, wherever she goes,
  to the end of the fight: the glove after the push it gave her, the trap after its toss, the mallet after its
  scoop, and the arm as it cradles her. Kindness answered with fondness (`watching` in `kindness-draw.ts`).

- **A pass for reduced motion.** The site honoured `prefers-reduced-motion` only in its menus. The show now does too
  (`CALM` in `score.ts`). A viewer who asks their system to reduce motion is spared the two jolts that carry no
  story: the next world flickering through before each jump (also the show's flashing), and the camera's punch on
  the ten biggest hits. The cuts and everything else are as for anyone. It is read in the browser when the show is
  built, so the checks, share cards and everyone else see the show as made. Tested with Chrome's emulated
  preference: 13 flickers become none, and the great hit's frame follows its own move without the push-in.
  Its one side effect, on files saved by such a viewer, is under Known limits.
- **A pass for testing the calm version.** The checks run in Node, where there is no preference, so they only ever
  saw the full-motion show. `compose(calm)` now takes the mode, defaulting to the viewer's. `check:shows` builds both
  and holds the calm one to no flickers, no punch on the great hit, and every jump at the same moment. It was
  confirmed to fail when the punch ignores the mode.
- **A pass for a code review.** The branch's code was reviewed for correctness. Five findings were in this show's own
  code and were fixed:
  - At the very end the googly eyes went dark at the room's rate, while the window's light still lit the balls they
    sit on, so the eyes vanished before the faces. `endShade` now darkens with the same falloff round the window as
    the room's dark.
  - Reduced motion was read once, so turning it on mid-show did nothing until a reload. It now follows the setting
    live: the punch reads it each frame, and the show skips the flickers while it is set (a `quiet` on
    `MultiverseShow`).
  - The binary search was used by `where()` but not `at()`, which the stage, the eyes' targets and the bags all call.
    Both now use it (`seek` in `show.ts`). Seventeen frames are pixel for pixel as before.
  - A burst cut the balls' discs out with one even-odd path, which lets the overlap of two discs back in. Each disc
    is now clipped out on its own.
  - `BAG_WATCH` was rebound by every `compose()`, so a later one (in the checks or a tool) took the bags over. The
    first, the viewer's, now keeps it.
  - Five more findings were in shared code that this branch does not touch (the player, the shell and the engine),
    and were left to their owners.
- **A second code review, of the PR alone.** Ten findings came back, each checked first.
  - **Looks let go at handovers.** Each look eased out as the next eased in, so where one ended as the next began,
    the hold dipped to nothing and the eyes flopped loose for a moment (at the portrait's lens-to-photograph
    handover among others). Looks that meet now make one run, eased only at its ends, and the eye hands from one
    target to the next. A look on its own is as it was.
  - **The street's colours had shifted.** Putting the further fronts ahead of the original five in one list
    renumbered them, which changed the original block's tones and lit windows in every view through the glass. Each
    keeps its old number now, and the storefront matches `origin/main` again.
  - **The mosaic's first tear snapped** on a wider stage. The home panel now shrinks from the whole stage to its
    place in step with the tear.
  - **A machine's pupil could turn the long way round** as it began to watch her. The turn is now the short way.
  - **The rope's free end** is no longer drawn once it has run down past Waymond. It was already out of the frame by
    then.
  - Tidying: the bags' target is looked up once a frame, not once a bag; the check reuses a composed show; and
    `drawCounter` has its doc comment back.
  - Left, with reasons. In a saved 1080p video the credits' long title starts about 35 px in from the left edge, so
    it is tight but whole. `BAG_WATCH` keeps the first composed show, which in the page is the one playing. The
    eases written out in three places are each one line.
- **A pass for unintended changes.** The street's colours had shifted without anyone meaning them to, so frames were
  compared with `origin/main` where nothing was meant to change. That covered twenty frames of the dojo, the piano,
  the surf, the mosaic after its first tear, and the pull, and all twenty are pixel for pixel the same. In the
  worlds that were changed, each difference falls where it was meant to:
  - the alley: Waymond's eye, and at its first frame the premiere's kerb under the carpet's corner;
  - the kitchen: the counter's face, and the whole frame where its camera moved;
  - the rocks: Evelyn's eye.
  - This log had also gone out of order (three entries placed early) and was missing the second review's entry. Both
    are put right.
- **A third code review, of the PR.** Ten findings came back. Each was checked against the show first.
  - **The mosaic's first tear opened on one side.** While the home panel was still oversized, panels on its right
    were drawn over it and panels on its left under it. It is now drawn first, and neighbours on every side come in
    over it.
  - **On an ultrawide stage, the car under the credits vanished** past the shop's end wall, where the street now
    shows. It drives on out of the frame now. The lantern string across the street runs on in more spans, so it
    never ends in the air.
  - **The credits' long title** started about 35 px from the left edge of a 1920 px frame, so a wider fallback font
    could clip it. The cards stand at 30% of the width now, which doubles that margin and still clears the lantern
    string.
  - **The bags' target** had been a module-global, kept by the first composed show. It is now the room's own
    state (`RoomState`), one per composed show and filled by that show's score, the way the eyes get their show.
  - **Smaller things.** A pupil whose history begins after `t` hangs at rest rather than taking a step. Looks merge
    into a run only when they touch or overlap, not across a gap. The scrolls use the kit's `hash`, and every
    hand-written ease uses the kit's `smooth`. The end's dark is one set of stops, used by both the dark and the eyes.
  - Frames are pixel for pixel as before except the scrolls' brush strokes.
  - Left as it is: making `laneAt` itself fast belongs in the shared `parts.ts`, which this PR does not touch.
- **A pass for the full build, after the reviews.** `npm run build` passes again: the typecheck, all 3,066 checks
  (one more, the reduced-motion check), and the production bundle. The show's chunk is 392.3 KB (144.1 KB gzipped),
  6.1 KB gzipped over `origin/main` in all. The machine was heavily loaded by other work at the time. The shows'
  checks took 638 s on the clock, but only 272 s of processor time, of which this show's own checks are about 7 s.
  So the slowness was the load, not this show.
- **A regression sweep after the reviews.** The three code reviews changed visible things: the tear, the street past
  the wall, the credits' place and the looks' handovers. So the whole show was swept again at the viewer's framing, a
  frame every 2 s. Every world reads, the credits sit whole over the night glass, and the end goes down to dark.
  Nothing had regressed, and nothing was changed.
- **A pass for Safari.** Twelve key frames were rendered in WebKit, Safari's engine (26.6, in a throwaway install),
  and compared with Chrome: the great hit's sunburst, Joy's violet burst, the bursts' clipping, the end's dark and
  the reduced-motion listener. They match, apart from the edges of type and lines, and the page reports no errors.

## The director's passes

After the polish passes above had stopped finding much, a later session took the show further in larger passes,
watched whole between them. Their order is in git; here they are by what they did.

### Every life is its own film

`film.ts`. A jump changes the picture as well as the world.

- **The movie star's life** (the premiere and the alley) is 2.39:1 widescreen between black bars, with a soft vignette
  and fine grain. Its lens flares: every press flash throws a blue-white streak, and the alley's lamp and neon flare
  faintly (`flare` in `star/premiere-light.ts`). The alley, which the life borrows from Wong Kar-wai, is step-printed
  at six steps a second while she floats down to Waymond and as the drain takes her: the rain in held steps with two
  fading echoes, and each of the two of them drawn out into one tapered smear whose tail holds on the step
  (`stepPrint` in `star/premiere-alley.ts`, `paintSmears` in `film.ts`). It comes out sharp for the touch.
- **The kung fu picture** (the dojo) is a faded old scope print: lifted blacks, heavy grain changing 24 times a
  second, a scratch and dust. It crash-zooms on its five hardest blows, the gong deepest (`CRASHES` in `score.ts`).
- **The hot dog life** is a soft-focus romance, its edges a pink haze, and ends as a romance does, closing on her in a
  heart-shaped iris as the finger snaps.
- **Raccacoonie** is a cartoon: it opens on her in a round iris and closes on her in one before the surf (`IRISES`).
- **The surf's new worlds** have looks too: karaoke is a VHS tape with a tracking band, the IRS office green under its
  tubes.
- **Home** is the plain full frame, so the picture opens up on the way home.
- The looks carry wherever a life is seen: in everywhere at once (a wall of every kind of film, a lighter version in
  small panels), the surf's glimpses, the big dryer's first glimpses (their colour, without bars, which in a wedge of
  the drum read as black chunks), and the washer's window under the credits.
- Into the two irises and into everywhere at once there are no flickers: the iris, and the mosaic's violet break, are
  those jumps, and a flicker in the middle of them broke them or showed the mosaic's full wall twenty seconds early.

### The story

- **The chapters.** *Part one, Everything* over the storefront's dark glass (on a tall stage, the dark storey above
  the shop), *Part two, Everywhere* in the premiere's lower widescreen bar, *Part three, All at Once* in the dark she
  breaks into (`CHAPTERS` in `credits.ts`).
- **The conversations.** Seventeen lines, the show's own, in subtitles (`SUBTITLES`): Evelyn in roman, the other in
  italic, the frame's foot (or, at the taxes, its top) in shade across its width where the scene is pale (`subtitleBed`). The taxes are the wound (*Mom? Can I —* /
  *Not now, Joy.*) and the rest answers it: the alley's *Here. With me. Stay a little.* / *I can't.*; the hush, where
  Joy speaks first and ends *Come and see.*; the rocks, as the film's stones talk, opening on eight seconds of
  silence; at the peak Evelyn says Waymond's *Here. With me.* to Joy; and home, *Stay a little?* / *I'm staying.* A
  trim pass took out three lines: one that said the show's title before its card, one that crowded the rim's
  silence, and Evelyn's third question of where she was. They are the viewer's choice, off by default (see *Dialogue
  off by default*, below).
- **The rocks' long way down** stays close on the two of them, with one wide breath on the long scree; where the
  stones touch on the bench each one's colour comes back first (`flushOf` in `rocks/ledge.ts`).
- **The dark takes her colours, and gives them back.** In the pull each thing trails a ribbon of its life's colour
  into the hole (`drain` in `void/radiance.ts`); at the peak each thing given back comes out with a beam of that
  colour (by `THING_WORLD`), until the bagel stands black in a radiance of every life (`radiance`). (Cut in the third
  fullness round, below: the dark now fills with the things themselves.)
- **Kindness up close.** The camera comes in on each eye she gives, opens out for the lob, holds the cradle as a
  two-shot with Waymond, and closes on the two of them.
- **He is in every life.** In everywhere at once Waymond drops in beside her machine in more and more of her lives, Joy in some, eyeless yet
  (`family` in `multi/mosaic.ts`).
- **Every life once more.** Under the credits the lives she went through pass once through the washer's lit glass,
  the three of them together in each, in the picture each was in (`home/finale-lives.ts`); then the glass is its own
  light, and on its swell they look at one another.
- **Of all of them, this one.** The ending was thirty-five seconds of one held wide shot, the lives in the window
  about 30 px across. Now the camera comes in close for the lives (about three times the size), and after the swell
  draws back out of the shop into a night of other lit windows, every life she might have lived, which gather into a
  ring, the bagel remade from them, with home the one light in its hole (`home/multitude.ts`).
  - The windows are drawn in depth (each at its own distance behind the shop), so the draw back has real parallax.
    Under reduced motion they do not sweep: each lights where it will rest.
  - Seen whole from far off, the shop is every drawing in the laundromat at once, which dropped a 4× throttled
    machine to 11 fps. By then it has gone into the night, so the stage's camera eases to a hold at about 36 cells,
    out of sight, and only the windows go on as the draw back would show them (`pullAt`, `cameraCellsAt`): back to
    25 to 32 fps there, with 41 at 290 s in the same run (the machine was loaded).
  - The end's dark waits for the ring (328.1 s, not 0.5 s after the last card), and the credits' bed is a little
    deeper, for the close shot's lit tile. Two more lines of audio description: the lives in the glass, and the
    night of windows.
  - Once the night covers it all, the room is not drawn at all (`LIGHTS.hidden` in `home/set.ts`): with that, the
    draw back holds 57 to 60 fps at 4× throttle, as 290 s does.
- **The rocks, as big as the world.** The camera never left the two stones: the universe where life never formed
  was a set of medium shots. Now, in the opening silence, it draws back with the last pebble down the wall and on
  (to 27 cells, from 2.5) until they are two specks on the canyon's rim, holds, and comes back in under Joy's first
  words, in one long move. A pale sun hangs low over the far canyon, fixed in the frame as the high cloud is
  (`paintSun` in `rocks/ledgeLand.ts`). The two being specks there is on purpose, as in the hush (`REVEAL`, which the
  size check allows); under Zoom they stay in the frame.
- **Jobu, seen.** Jobu Tupaki was an 8 px violet dot on the bagel's crown. Now, while she is Jobu, a ring of
  everything goes round her, tilted as the bagel is seen, behind her and in front of her: the bagel's own seeds and a
  few small things from every life (a sock, a hot dog, a coin, a googly eye, a fan), the bagel in small with her for
  its hole (`void/crown.ts`). It gathers as the light finds her, goes round quicker on the pulse, is round her in the
  hole at the peak (round her mother too, as she holds her), and flies apart when her mother gives her the eye.
  - The hush's lines are now shot and reverse shot, the show's only cuts of the camera inside a world: Jobu close,
    her mother, and Jobu again, from whom the reveal draws back to the whole bagel (`REVERSES` in `void/pull.ts`). In
    Jobu's shots the ball is out of the frame, on purpose, the one time it is; the checks that keep it in the frame
    and that a jump never moves it on the screen allow exactly those spans and cuts.
  - Her beam was a hard-edged wedge, which seen close read as a flat shape; it is ten nested beams now, soft-sided.
  - Cost: the ring's things are many shapes each, so they are drawn only on its near side, fading as they go round
    behind her. Its paint measured 1.2 to 2.5 ms a frame at 4× throttle on a machine at a load of 30 to 60 (so a
    fraction of a millisecond unthrottled); a cache of the things as images was tried and was slower.
- **The great hit, as the turning point.** Into the great hit the wall of 144 lives turned over like cards twice, to
  other lives and then to windows on one room, each turn showing the dark between the cards: the frame's mean light
  went 0.26, 0.01, 0.30, 0.01, 0.57 in about a third of a second (measured at 60 fps), two near-black dips on top of
  the cut. And the hit landed in an empty room, the party and Jobu's jumpers appearing on the cut.
  - Now the camera dives into the wall toward home's panel, a lurch a beat on 121½, 122 and 122½, the other lives
    swelling past the frame's edges, the gutters thinning away; the dive is all the way in a few frames before the
    hit, home's panel then covering the whole stage (on 4:3 and on a phone as well as 16:9). The frame's light holds
    between 0.26 and 0.30 through it and rises once, as home's pale room fills it.
  - Home's panel in the dive is the room as the kindness leg draws it, the party wall, the table and Jobu's jumpers
    in it (`drawHome` in `multi/mosaic.ts`), so the cut on the hit changes nothing.
  - The burst on the hit is the show's biggest: longer rays, two rings of light going out wide, and, for the great
    hit only, a warm wash over the room for a moment (a fifth of the way to gold at most, never over her), and it
    lasts longer. Joy's burst at the peak is the same shape at her smaller size and keeps its old length, so the
    share card (255.75 s, just after it) is pixel for pixel the committed one.
  - The dive drew faster than the unchanged wall before it (33 against 14 fps at 4× throttle on a loaded machine).
- **Overview, at the end.** The draw back lays its windows round the show's camera; in Overview (the viewer's O, the
  whole shop) the ring sat off to one side and a grey box floated in the night. The pieces are not told which view is
  on, but through the draw back the show's camera is within a cell or so of home's window and Overview
  is centred far from it, so the night stands aside there (`OVERVIEW` in `home/multitude.ts`) and the shop is seen.
- **Measured, and a browser tried.** A whole-show frame-time sweep at 4× throttle held 55 to 60 fps everywhere but the
  peak (249 to 257 s, 38 to 44); the show as it was at the start of these passes measured the same there, side by side,
  so it is not a regression, and a profile found its cost spread across the bagel's own drawing. Firefox was tried
  again with Playwright's matching build (Firefox 156): it exits at launch with *Could not find profile folder*, even
  run directly with a profile folder that exists, so it is still untried here.
- **The subtitles' shade.** The soft dark under a subtitle was an ellipse floating mid-frame, which on the rocks' pale
  canyon read as a smudge of dirt. It is now the frame's whole foot in shade, eased up to just over the words (at the
  taxes, its top, down to just under them), as a film's lower frame is under its subtitles.

### Less: a subtraction pass

The director's passes had each added something; this one watched the newest of them again and took out what did not
earn its place. Nothing was added, the song is the same, and every jump and hit is where it was.

- **The opening is the laundromat again.** For a while the show opened in the night of every life's lit window,
  falling in to the shop. From that far out the windows read as a field of glitter, the shop as a grey strip in the
  dark, and the tubes catching (the show's first beat) were too small to see; Waymond's looks at the tubes and the bag
  had to go with it. It also spent the ending's one reveal in the first six seconds. The show opens on the shop again,
  the tubes catching over Waymond as he looks up at them, and the night of windows is the last shot's alone.
- **The hush is dark.** Far-off lit windows filled the dark she drifts into and went out a ninth at a time on the
  hush's notes, then came back behind the peak's radiance. In the hush they read as a starfield, so the dark was busy
  where it should be nothing, and at the peak they were a spatter of dots over the beams. Gone (`void/farWindows.ts`).
- **The bagel's hole is a well.** Rounds of her lives spiralling down its drain through the pull read as a muddy pink
  smudge in the hole, a third account of the dark taking her colours over the ribbons and the rings on the lip, which
  already tell it. Gone.
- **Waymond is not in the IRS office.** He sat on the auditor's desk in the surf, but the frame's foot cut him to a
  sliver for the half second she flies past. The mosaic, where he is beside her in life after life, says it.
- **Waymond does not say *Be kind. Especially now.*** It came over the wall of 144 lives just before the great hit, small
  at the foot of the busiest picture in the show, and its shade dimmed the wall's lower rows on the crescendo. It said
  out loud what the next ten seconds show: she gives each of Jobu's machines an eye. The alley's *Stay a little* and
  home's *I'm staying* carry his part in words.

### Less again: a second subtraction pass

The whole show was watched again after the first cut. Two more things went; nothing was added.

- **The ending is the shop, not a night of windows.** After the swell the camera drew back out of the shop into 1,150
  lit windows that settled into a ring. Every frame of it read as confetti on black (the flaw that took it out of the
  opening and the hush), and the ring was the bagel a fourth time. The camera now draws back from the window to the
  shop at night, and the end's dark takes the room after the last card, the washer's window last, as the music fades.
  `home/multitude.ts` is gone, and with it the room-hiding the draw back needed for its frame rate, and its line of
  audio description.
- **The kitchen counter has no knobs.** The row of gas knobs over flickering pilot flames sat on the frame's foot, cut
  in half in most shots, and turned with the music under a scene already full of motion. The griddle's heat and the red
  apron rail still make it a counter.
- Kept, watched again: each life's own picture, the chapters, the other subtitles, Jobu's crown and the hush's reverse
  shots, the rocks' reveal, the dive into the great hit, the lives in the washer's window, and the last shot's draw back
  into the night of windows, now the show's one reveal of them.
- Checked after the cuts: `check:shows` passes; the opening, hush, pull, peak, wall, great hit and ending watched again
  frame by frame; the ending in Overview shows the shop; under reduced motion the show opens as before; the page logs no
  errors.

### Dialogue off by default

The subtitled conversations are now behind a toggle, off unless the viewer turns them on: a "Dialogue" row in the
player, above "Sound captions", or D, remembered in this browser (`Performance.dialogue`, `setDialogue` in
`credits.ts`). Off, no line is set, spoken or shaded for: the subtitle cards and the shade under them (`subtitleBed`)
both follow the choice. On, all seventeen lines come back as they were, a saved video's too.

- No scene waits on a line: every move is on the music, so with them off the show plays straight through, with
  nothing held empty where a line was. Each scene that had one (the taxes, the alley, the hush, the rocks, the
  peak, home) was watched both ways; the taxes' tile wall and the rocks' foot simply stay clear.
- Nothing else changed: the song, the jumps and hits, the chapters, the audio description and the sound captions.

### Sets and light: a fourth round

The whole show was rendered every two seconds and at its key frames at 1280×720, and the places that read as
unfinished were given a set and a light. Nothing in the song, the jumps, the strikes or the ball's path changed; the
share card (255.75 s) is pixel-identical.

- **The night is blue, and the window amber.** The laundromat's dark was the tile's own green gone grey, so the 35 s
  of credits read as an olive murk with the family's colours dulled to grey. The room's night is now a moonlit blue
  (`AMBIENT` in `home/set.ts`), and the washer's window throws a lamp's amber on the room as the evening warms
  (`THROWN` in `home/finale.ts`), so the family rests in a warm pool against a cool night. What is drawn over the
  light map (the googly eyes, the tripod's front legs) is now lit by the light map's own pools (`shade`), so their
  eyes are warm in the window's light rather than tinted with the night. The opening's dark, before the tubes, is the
  same blue night.
- **The premiere's step-and-repeat.** The press were dark silhouettes against the theatre's dark front: one mass of
  dark for the first five seconds of Everywhere. Behind them now stands a red carpet's step-and-repeat, an ivory
  board printed over and over with her picture's mark (the gold moon over two ridges, as on the poster cases) and a
  brass star, lit from a truss of lamps along its top, on black stands at its ends. Every hat and camera reads
  against it. Between the big flashes the pen never stops: on the recording's other onsets a gun or two near her
  pops, small and local, and lights the board behind its shooter (`TWINKLES`): never within a tenth of a second of
  a big flash, never closer than 0.12 s to the last, none for a viewer who asks for less motion. (Cut in the third
  fullness round: they carried no story, and the board's stars are now printed, not glints.) The lobby behind the
  glass doors is gold-lit, the warm light at the end of the rope line, so their bursting open is into light.
- **The dojo is an afternoon hall.** The sun is low outside: the paper glows with the yard's bamboo shadowed on it,
  the beam and the plaster stand back in shade, and shafts of sun come in under the beam and slant down through the
  hall to the floor, dust turning in them, laid on in light so the wooden men walk through it and stay themselves.
  Between the pillars the hall keeps its things where the men leave room: a rack of spears, a broadsword and a staff
  by the first pillar, a scroll in jade silk past the last man, and incense by the first, its smoke going up into
  the sun. In both exchanges the camera stands back a little and lower, so the men stand on the waxed boards, the
  paper's light in them.
- **The surf's canyon is the rocks' own place.** It was a flat grey sky over beige shapes. It now paints the rocks
  leg's own sky, low pale sun and high cloud, a far plateau of mesas and a spire in the haze, a nearer rim of
  buttes, and the far wall in the rocks' strata, so at 200 s the canyon is a place already seen.
- **Into everywhere at once, the room comes up in moonlight.** The four seconds of falling into the laundromat were
  a flat grey murk until the tubes. The dark now goes from the bagel's black to the room's moonlit blue as she
  falls, and the room comes up in it, so the tubes flicker on in a room already seen.
- **The party at the great hit.** It read as a bare kitchen corner in every close shot of the fight: a cream wall
  over blank tile, and dumpling steamers drawn as tan boxes. The steamers are now bamboo baskets seen side-on, with
  woven walls between bound rims and a lattice lid on each stack, and a thin curl of steam rises off them. Red
  paper-cut window flowers are pasted on the tile where the close shots of the glove, the trap and the cradle look.
  A branch of plum blossom stands in a blue-and-white vase behind Waymond, leaning toward the couplet over it, and a
  dish of mandarins sits by the karaoke machine. The party's two lanterns come on with the great hit, as she
  chooses kindness.
- **Checked:** `npm run build` (lint, typecheck, every check suite, the site). Frame time against `main`, each frame
  painted by the dev hook in real Chrome at 1280×720 on a 2× display, the two builds alternating frame by frame on
  a loaded machine: within noise in every stretch touched (the opening, the premiere, the dojo, the fall, the
  party, the credits), all under 5 ms a frame on the median.

Then two rounds of watching it whole as a viewer, each weighing what to add against what to cut. They ended
there: past them, what was left to add was density for its own sake.

- **The peak's seeds, a puff (cut).** On each eighth the hole sprayed fifteen to twenty-seven seeds that grew as
  they flew, several sprays in the air at once: a hundred flakes of confetti over the two of them and over every
  thing coming back out with its eye. Each spray is now a handful, smaller and quicker (`SPRAYS` in
  `void/peakClock.ts`), still on its eighth, so the eighths pulse in the hole and the things it gives back are what
  the eye follows.
- **The kitchen, lit from below (added).** Raccacoonie's kitchen was a flat dark board for thirteen seconds. The
  griddle now lights the slats from below the whole length of the counter, rising and falling with the burners, and
  the hanging tools catch it.
- **The step-and-repeat steps back (refined).** The board was the brightest thing in the premiere's wide shots, so
  the spotlight's beam hardly showed across it as it found her. Its face is a deeper rose between narrower lamp
  scallops, so the beam, its pool, the flashes and she lead; and the press's small pops go off only on the clear
  onsets (0.3 and up), about 1.8 a second from 2.5, so the louder runs sparkle and the quiet between them does not.
- **Checked:** the peak, the heaviest stretch, at a mean of 8.5 ms a frame and a 95th percentile of 15 ms, as
  before the cut; the kitchen as before.

### Fuller: a first round

The brief this time was fullness: fill the frame, give every scene depth, never stop moving, light it like a colorist,
build the machine up to a final third busier than the opening, make every change of section an event, move the camera,
and make one moment that would stop someone walking through a gallery. All of it through substance: places, people,
machines and light, not gloss, and anything glossy found on the way came off.

**How it was audited.** Ten frames evenly spaced through the show (16.6, 49.8, 83, 116.2, 149.4, 182.6, 215.8, 249,
282.2 and 315.4 s), and the whole show every four seconds. Where more than a third of a frame was empty or static:
- the alley's right third and lower half (83 s);
- the kitchen's blank board over the chef (116 s), and the hot dog room's bare wall;
- the hush, almost all black (130 to 134 s);
- the rocks' sky, empty and still (202 to 218 s);
- the peak's left half, black but for a line (242 to 254 s);
- the finale, never further than the door end of the shop, so the tail was no busier than the opening.

**Depth.** The kit has `depth()`: a layer drawn at its own distance, moving at `f` of the camera's speed, under 1
behind the world's plane and over 1 in front of it. Every world below uses it.

- **The shop is running.** The two washers that run all night shudder on their feet, and the googly-eyed bags on them
  jiggle with it, their pupils wobbling. A dryer in the stacks tumbles someone's towels. The block across the street
  moves at about half the camera's speed and the lanterns over it a little faster, so the storefront's glass is a
  window onto somewhere (`STREET_DEPTH` in `home/set.ts`).
- **The alley is a place in a city.** Its back wall is two buildings:
  - a tall one over the steps, with the fire escape and the theatre's stage door under a caged bulb;
  - the laundromat, one storey, ending in a corner short of the lower lane.

  Over its roof is a rain sky lit from under by the city, towers in the haze, and nearer roofs with a water tank and a
  chimney. Past its corner stands a tenement with lit rooms, washing on its fire escape, someone at a window, and a shop
  with its shutter half up under a sign of red glass tube. Each depth moves at its own pace. In front pass a line of
  washing, a bin and a nearer rain. The dryer vent breathes steam past the window, a poster of her picture peels on the
  wall behind the two of them, and the rain rings the wet stone (`star/premiere-city.ts`).
- **The hot dog piano is a recital.** Behind it, the papered wall has two tall windows onto a lilac evening, the
  rooftops beyond sliding by slower than the wall. Rose velvet drapes are tied back in gold, and between them hangs a
  gilt portrait of the house's grandmother, her hands all sausages. The music on the desk turns a page. Along the frame's
  foot the audience sits with their backs to us, swaying with the music and starting at the squirt; from then until the
  heart closes, three of them applaud, their fingers flopping (`hotdog/fingers-room.ts`).
- **Raccacoonie's kitchen is a restaurant.** On the far wall, set back, a pass looks into a warm back kitchen, a noren
  stirring across it and a cook at the stockpot; a shelf of sake bottles stands at the right. A steel hood hangs over
  the volcano's end of the griddle, and the cooking's smoke goes up into it in thin curls. Nearest of all the diners sit
  at the counter, the griddle's light along their crowns. They turn to follow her, throw up their hands at the
  eruption, clap the shrimp tail into the pocket and look up after her at the flip (`hibachi/raccacoonie-room.ts`).
- **The hush has depth and is still dark.** Far behind, strata of a darker dark drift by at a third of the camera's
  speed, a breath of violet in some and of the great light's warmth in others. Close to the lens a few of the bagel's
  own sesame seeds drift past, big, slow and out of focus, lit only along the edge that faces the light, and thinner
  near the family. There are still no points of light.
- **The rocks are one afternoon passing.** At the drop it is a high, flat noon, and only the wind moves:
  - long banks of cloud slide behind the high streaks;
  - sand lifts off a far rim in the gusts;
  - two birds circle far off, one after the other;
  - dry grass at the near edge bends below the stones (`rocks/ledgeWind.ts`).

  When the stones touch on the bench the light warms as their colour comes back, the sun lower and the shadows longer.
  Down the gorge to the ring it is dusk, the far canyon backlit in paling slices (`rocks/ledgeLight.ts`).
- **The peak's pulley hangs from something.** An iron headframe stands in the dark beside the bagel, and Waymond goes
  down between its guides as the counterweight. A great brass escapement on the tower governs the line: its pendulum is
  let go on beat 119 and swings a beat each way, the wheel letting go a tooth a beat, every lurch of the bagel a tick, to
  the window. Behind, the far iron of the house shows as the beams rise; in front, a slack hawser shivers on each tick
  (`void/peakRig.ts`). The machine is now the show's largest at the show's loudest.

**The gallery moment: every machine a life.** After the window's swell (312.59), when the three of them have looked
at one another, the light goes on down the shop: a beat apart on home's pulse from 316.19, every washer, the big dryer
and the dryer stacks light, one by one away from the family. Each holds one of her lives turning slowly past in its
glass, with the three of them in it:
- her own: the red carpet, the dojo, the canyon (in the big dryer, three stones), the hot dog piano and the kitchen;
- the surf's and the film's other worlds, as everywhere at once had them.

Each throws its own colour on the dark floor and the machines round it, so the palette of the whole show comes back as
light in the room. The camera draws back from the one window as they light, until the row runs out of the frame's right
edge, the family small under their own window (`home/finale-shop.ts`). Over the shop is the family's home in section,
asleep at two in the morning: Gong Gong's television left on and flickering, the rice cooker keeping warm, Joy's old
room as she left it, her parents' room and the altar's small red lamp, the boxes of receipts. It is lit only by its own
lamps, never by the tubes under its floor, and the credits come over its dark (`UPSTAIRS` in `home/set.ts`). The end's
dark takes the far machines first, the family's window last. The final third is now the busiest part of the show: the
long way down the canyon, the peak's machine, and a whole shop of lives.

**The camera floats.** Through the whole show it drifts a little and breathes its scale, about a hundredth of the
frame at most, as a held camera does, so even a held frame is never quite still (`float` in `score.ts`). It is one
function of the clock, so every match cut holds; there is none for a viewer who asks for less motion. For the last
draw-back the camera names Evelyn as Zoom's focus, so the closer frame keeps her.

**The gloss off.** Each of these moments now reads through what is in it, not through a light laid over it:
- the great hit's sunburst of rays, its rings of light and its wash, and Joy's violet burst, are gone; the eyes arrive
  with their slap and whirl, the room's jolt and the punch;
- the violet flare at the break into everywhere at once is gone; the seeds flung out round her are the event;
- the surf's piñata, stamp, mirror-ball and ring-clamp flashes are gone (the mirror ball keeps its beams, which are
  its light);
- the romance keeps its haze but loses its bloom, and the haze is thinner, so the room stays at the frame's edges;
- the volcano erupts in flame, not in a halo;
- the movie star's lens flares and star glints are gone;
- Evelyn's catch-light in the pull is a small pool, not a halo.

**Transitions** were audited jump by jump. Each is already an event: the dryer's door bursting, the flickers, the two
irises, the surf's collapse, the break into the dark, the dive into home's panel, the hole becoming the washer's
window. The one clean cut, into the rocks' silence, is the music's own drop and stays.

**Checked:** `npm run build` (lint, typecheck, every check suite, the site), with `check:shows` holding the family's
size, every look and the ball under Zoom. Frame time in real Chrome on a 2× display at 1280×720, each frame painted by
the dev hook: 60 fps in every stretch. The paint's CPU median is 0.6 to 2.2 ms a stretch, and the worst warm frame
under 10 ms; the peak, the heaviest, has a median of 2.2 ms and a 95th percentile of 4.5. The share card (255.75 s) is
not regenerated in this round.

### Fuller: a second round

The same brief with fresh eyes: the ten frames and the four-second sweep again, the weakest stretches first, and
anything glossy the first round had added or left taken off.

**What the second audit found.**
- The pull's wide shots (142 to 150 s) were a bagel in a field of dead black: the things still to be taken were drawn
  wholly dark past the bagel's light.
- In the finale's hold on the family (275 to 282 s), the storefront's glass took a third of the frame, and nothing moved
  in it until the fireworks.
- The alley's drain (83 to 86 s) was the weakest of the ten frames: half of it was the race's flat black.
- The great hit, with its sunburst gone, was the eye's slap and nothing round it.

**What it does now.**
- **The dark is full of everything on its way in.** Out past the bagel's light, the things the pull will take are dim
  shapes turning in the dark, out to the widest frame's edges, and the hush's strata go on behind the pull, thinner,
  to the tip in. There are still no points of light.
- **The night outside is alive.** While the camera holds on the three of them, a neighbour's cat comes along the
  pavement, sits down at the door's glass and looks in at the family, its tail going, and gets up and goes on down the
  street when Evelyn sets off for the switch. The fireworks wake the street. Across it a window lights, then another
  with someone at it looking out, then a third (`LIGHTS.wake` in `home/set.ts`). Under the credits the one with someone
  at it goes dark again, back to bed.
- **The race runs.** Down the drain, the culvert's stone shows in courses where the shaft's light reaches, and fades
  into the dark either way. The current's lines go out toward the mouth on the alley's own clock, so they step-print
  with it. Ahead of her, a flyer for her picture, washed off the wall by the rain, floats down the race and out of the
  mouth: the life she might have had, carried off before she is.
- **The great hit jolts the party.** As the eye lands on her, the lanterns, the luck card and the plum branch swing and
  settle, as the opening's washers hop on its great hit.
- **The machines' light falls where light falls.** The lit machines threw round pools up the wall above them. Their
  light is now on their own faces and laid forward along the floor in front of each, so the row is lit like a row of
  lamps in a dark room.

**Gloss off.** The canyon's sun spread a warm bloom nine times its size across the sky. It is now a disc in the haze,
its warmth close round it. The first round's new layers were checked for glows: none lays one. The lights they add
are lamps, windows and a television, each falling off from where it is.

**Left as it is.** The hush (128 to 135 s) is still the emptiest stretch of the show, and on purpose: the dark she
drifts into is the film's nothing. Its near seeds and far strata give it depth; more would make it busy. The dojo's
bamboo is a shadow on its paper and moves with the paper, as a shadow does.

**Checked, both rounds.**
- `npm run build` passes: lint, typecheck, every check suite (with `check:shows` holding the family's size, every look
  and the ball under Zoom), and the site.
- Frame time, against the show before both rounds (`002e3359`): both builds in the same real Chrome on a 2× display at
  1280×720, each frame painted by the dev hook in a requestAnimationFrame at 60 steps a second, after a warming pass.
  Every stretch holds 60 fps in both, with a median frame of 16.7 ms and a 95th percentile of 18.1 to 18.3 ms.

| Stretch (s) | Paint median, before → after (ms) | Paint p95, before → after (ms) | Worst warm frame, after (ms) |
| --- | ---: | ---: | ---: |
| the laundromat (0–58) | 0.9 → 1.0 | 1.3 → 1.7 | 5.4 |
| the premiere and the alley (58–87) | 0.8 → 1.2 | 1.5 → 2.1 | 3.9 |
| the dojo, the piano, the kitchen (87–121) | 0.5 → 0.7 | 1.0 → 1.0 | 1.4 |
| the surf and the hush (121–142) | 0.5 → 0.7 | 1.4 → 1.9 | 2.5 |
| the pull (142–166) | 1.2 → 1.3 | 2.0 → 2.2 | 3.1 |
| everywhere and kindness (166–200) | 0.8 → 0.7 | 2.3 → 2.1 | 6.1 |
| the rocks (200–242) | 0.6 → 0.8 | 1.1 → 1.1 | 3.5 |
| the peak (242–264) | 1.7 → 2.1 | 3.4 → 3.9 | 10.3 |
| home (264–297) | 1.2 → 1.7 | 1.7 → 2.5 | 4.8 |
| the credits and the shop (297–332) | 1.4 → 1.9 | 2.0 → 2.7 | 3.1 |

The share card (255.75 s, `public/shows/come-recover/`) is outside the show's folder and was not regenerated; its frame
has changed only slightly: the camera's float, and the peak's faint far iron at its edges.

### Fuller: a third round

The brief once more, with a firmer rule: cut and refine as much as is added, and nothing that shines for its own sake.

**What the third audit found.** Ten frames on new offsets (8, 41.2, 74.4, 107.6, 140.8, 174, 207.2, 240.4, 273.6 and
306.8 s), and the four-second sweep:
- The peak's give-back (249 to 262 s) carried the show's last big piece of gloss: a sunburst of screen-blended beams
  behind the bagel, each flaring as its thing came out, with a soft bloom round the bagel. Without it the frame's right
  half was black.
- In the pull each thing trailed a comet's ribbon into the hole, and set off a ring of light round the lip.
- The first panels of everywhere at once (170 to 177 s) were diagrams: one seesaw on a bare wall, four times over.
- The rocks had two birds in the sky and grass at the rim, added in the first round. But this is the universe where
  life never formed.
- Between the story's flashes, the red carpet's press popped on every onset, "so the press sparkles with the music";
  the board's stars were four-pointed glints.
- Smaller shine: a halo round the eye given back to Joy, the dojo gong flaring with light when struck, a star
  twinkling in the washer window's premiere, and a bloom past that window's rim.

**Cut.**
- The peak's beams and their bloom, and the pull's ribbons and lip rings: `void/radiance.ts` is gone.
- The rocks' birds and grass. The wind still moves the cloud and lifts the sand: nothing else moves there.
- The carpet's in-between pops. Its board's stars are printed brass now.
- The halo round Joy's eye; the twinkle; the window's rim bloom (its light stays in its glass, and its light on the
  room is the light map's pool).
- The gong's flare. Struck, the bronze shivers instead: its hammered rings tremble against each other as the note dies.
- In the panels, the kitchen's flame halo and the premiere's flash glows and sparkles.

**Added.**
- **At the peak the dark fills with what she had.** The seven things on the loud beats are still flung past the lens.
  The other twenty-two are dragged to a stop past the rim and left hanging, turning slowly, on the open side, away
  from the headframe, the pulley and his line. Each one's eye comes round to the two of them in the hole. By the
  release the frame is the iron on the left, the bagel in the middle and everything given back on the right. As the
  bagel closes into the window the camera goes in through them, and the dark takes them back (`hangs` in
  `void/peakClock.ts`).
- **The first panels are places.** At one, two and four panels each life has its place round the seesaw:
  - the laundromat: its lantern garland, rocking on the slams;
  - the premiere: a crowd behind the rope, up on their toes at a loud landing, the press lifting their cameras;
  - the dojo: a rack of staffs and spears that rattle;
  - the kitchen: diners along the griddle in front of it, the flame along their crowns, rocking back at the volcano;
  - the recital: drapes, and an audience who clap with floppy fingers.

  The surf flies through the same backdrops, so its stage has its drapes and its carpet its crowd.

**Checked.** `npm run build` passes. Frame time, measured as before and against the show before all three rounds
(`002e3359`), the after column now the third round's:

| Stretch (s) | Paint median, before → after (ms) | Paint p95, before → after (ms) | Worst warm frame, after (ms) |
| --- | ---: | ---: | ---: |
| the laundromat (0–58) | 0.9 → 0.8 | 1.3 → 1.2 | 4.9 |
| the premiere and the alley (58–87) | 0.8 → 1.2 | 1.5 → 2.4 | 4.0 |
| the dojo, the piano, the kitchen (87–121) | 0.5 → 0.9 | 1.0 → 1.2 | 1.7 |
| the surf and the hush (121–142) | 0.5 → 0.6 | 1.4 → 1.6 | 2.1 |
| the pull (142–166) | 1.2 → 1.3 | 2.0 → 1.6 | 2.6 |
| everywhere and kindness (166–200) | 0.8 → 0.7 | 2.3 → 2.2 | 7.2 |
| the rocks (200–242) | 0.6 → 0.7 | 1.1 → 1.0 | 3.8 |
| the peak (242–264) | 1.7 → 1.6 | 3.4 → 3.3 | 4.9 |
| home (264–297) | 1.2 → 1.2 | 1.7 → 2.1 | 2.9 |
| the credits and the shop (297–332) | 1.4 → 1.5 | 2.0 → 2.0 | 2.4 |

Every stretch holds 60 fps, with a median frame of 16.7 ms and a 95th percentile of 18.0 to 18.5 ms. The peak is cheaper
than after the second round (its worst warm frame was 10.3 ms, now 4.9): the beams were large screen-blended gradients,
and the things that hang are a few small paths each.

The share card (255.75 s) falls in the peak's give-back, so its frame is now further from the show (no beams; things
hanging round the bagel). It is outside the show's folder, and still not regenerated.

### Fuller: a fourth round

The brief again, with the same rule: cut and refine as much as is added, and nothing that shines for its own sake.

**What the fourth audit found.** Ten frames on new offsets (24, 57.2, 90.4, 123.6, 156.8, 190, 223.2, 256.4, 289.6
and 322.8 s), the sweep on new offsets (every four seconds from 2 s), and a count of each frame's empty ninths:
- In the last seconds before the first jump (57 s) the dryer's lamp stood round its window as a white halo, on the
  dryer's face and on the wall either side. The red carpet's glimpse in its glass was a four-pointed star in a glow.
- Under the credits (297 to 316 s) the family's window threw one round pool a washer and a half wide: a halo up the
  wall, and in the wide shot a blur running on down into the ground under the floor. The big dryer in the lit row
  ringed its window on the wall the same way.
- The firework in the door's glass burst out of a soft bloom.
- In the wall of worlds the crystal cave's crystals glowed and twinkled. In the pull the grains of salt pulsed.
- The rocks (200 to 242 s) were the stillest long stretch. The far canyon is half the frame, and nothing moved on it
  but the sand off one rim.
- By the count, the emptiest frames were the hush and the break into everywhere at once (166 s). Both are the dark on
  purpose, a breath long, and stay.

**Cut.**
- The red carpet's glimpse: a press photographer's flash gun held up past the rope, its dish popping white, flat
  (`home/dryer.ts`).
- The dryer's halo. The lamp is inside the drum: its light is in the glass, to the rim, and thrown down on the floor
  in front.
- The firework's bloom. Its sparks are the burst, and its light still crosses the street.
- The cave's glows and twinkles (`multi/skins-wild.ts`). The pull's salt is steady.

**Refined.**
- The family's window lights its glass and the three of them at its foot, and throws its light forward down the
  floor (`home/finale.ts`). With the tubes out, the room is the night with one lamp in it. In the wide shot its light
  stays on the floor.
- The lit row does the same: each window's colour to its rim and on the floor, and the big dryer no longer rings
  its window on the wall (`home/finale-shop.ts`).

**Added.**
- **The cloud's shadows go over the canyon.** Wide, rounded patches of shade lie on every far wall, each wall its own,
  and slide on the wind at one speed over all of them. So the nearer walls' shadows cross the frame faster than the
  far ones', and the canyon's depth is in how they move. They are flat, with a paler rim for a high cloud's soft edge,
  and laid under the haze, so the far ones are fainter. They go with the light at dusk (`paintShade` in
  `rocks/ledgeWind.ts`, through a new `shade` hook in `paintSlices`). None fall on the near ledge: a shadow there
  would have to shade the stones as well, and the camera is close on them.

**Checked.** `npm run build` passes. Frame time, measured as before and against the show before all four rounds
(`002e3359`), the after column now the fourth round's:

| Stretch (s) | Paint median, before → after (ms) | Paint p95, before → after (ms) | Worst warm frame, after (ms) |
| --- | ---: | ---: | ---: |
| the laundromat (0–58) | 1.1 → 1.1 | 1.8 → 2.0 | 6.5 |
| the premiere and the alley (58–87) | 1.1 → 1.6 | 2.1 → 2.9 | 4.7 |
| the dojo, the piano, the kitchen (87–121) | 0.7 → 1.1 | 1.3 → 2.1 | 3.0 |
| the surf and the hush (121–142) | 0.8 → 0.5 | 2.5 → 1.4 | 2.2 |
| the pull (142–166) | 1.7 → 1.4 | 2.2 → 1.8 | 2.6 |
| everywhere and kindness (166–200) | 0.7 → 0.6 | 2.3 → 1.9 | 6.4 |
| the rocks (200–242) | 1.0 → 1.2 | 1.5 → 1.9 | 9.1 |
| the peak (242–264) | 2.0 → 2.1 | 3.9 → 4.0 | 5.1 |
| home (264–297) | 1.6 → 1.3 | 2.3 → 1.9 | 2.7 |
| the credits and the shop (297–332) | 1.6 → 1.8 | 2.0 → 2.3 | 2.8 |

Every stretch holds 60 fps, with a median frame of 16.7 ms and a 95th percentile of 17.7 to 18.4 ms. This time the
two builds were measured back to back, a stretch at a time, because the machine ran slower than in the earlier
rounds: the show before all four rounds took 0.5 ms a frame at the median in the dojo's stretch then, and 0.7 now. So
this table is not comparable figure for figure with the ones above. Once each slice's clips were merged into one, the
cloud's shadows cost the rocks about 0.3 ms a frame at the median. The worst frame anywhere is 9.1 ms, at the drop
into the ring (241.47 s); the show before all four rounds has its rocks' worst frame there too (8.0 ms).

### For every viewer

- **Heard.** The page's words layer is `aria-hidden`, as its cards fade and blur, so a card can be spoken (`TitleCard.said`): once,
  as it first comes up while the show plays at 1× or slower. Every line is spoken with who says it, since a reader
  cannot see roman from italic, and the chapters and credits as they read.
- **Described.** An audio description, 26 short lines at the scenes and their turns, spoken between the lines on empty
  cards nobody sees (`DESCRIBED`). Each is tied to the moment it describes (`of`) and is never said before it, is
  short enough to be said whole at a reader's ordinary rate, and cuts nothing off.
- **Captioned.** Sound captions for what the music does, 21 in brackets in a dark box at the top of the frame, on the
  cue's own structure (`CAPTIONS`). They are the viewer's choice: a "Sound captions" row in the player, or C, off by
  default and remembered (`Performance.captions`, `TitleCard.caption`); not spoken, not in a saved video.
- **Read on a phone.** Words that must be read keep a floor on their size on the page (`TitleCard.least`), and a card
  grown by it is kept within the stage.
- **By keyboard.** The "Sound captions" toggle is in the Tab order where it sits, after the camera, shows the accent
  focus ring the other controls do, and toggles on Enter; C does the same from anywhere.

### How it was checked

- **Every jump watched in motion** at 30 fps, and the whole show swept at 48 to 80 frames after the larger passes.
- **Every stage and mode:** Zoom, Overview, an upright phone, 4:3, ultrawide (2.57:1, where the widescreen lives have
  no bars), reduced motion, the saved video's painted words, and WebKit (the whole show scrubbed every half second
  with no errors, its new pictures matching Chrome's). Firefox would not start where the passes ran.
- **Frame time:** the heaviest stretches played against the show before these passes (`7f5f9dd3`), both at 16.7 ms
  a frame; after the words, the speech, the captions and the family, the taxes, everywhere at once, the peak and the
  credits (captions on) played again against it, interleaved, on a machine at a load of 20 to 25: a median frame of
  16.7 ms in every stretch in both, and 95th percentiles of 19 to 31 ms that went with the load, not the version; the
  mosaic's family measured by direct renders, below the noise. The beams and the panels' looks were each made cheaper
  where a first version cost too much.
- **Size:** the family is at least 14 px across at 1280×720 everywhere but the hush. (A figure of "about 10 px" in
  the kindness fight came from a thumbnail; she was 30 to 47 px.)
- **The full build** passes after every round of them: 3,074 checks. The show's chunk is 415.9 KB (152.5 KB gzipped)
  as of the film looks and the story, 23.6 KB (8.4 KB) more than before.

### Shared code this take changed

Each in its own commit; cards and shows that do not use them are as before.

- `shows/words.ts`: a saved video sets a card at its `scale`, and a `plain` card's accents in cream, as the page does
  (Boléro's and Soft Lamp's scaled credits needed it too).
- `shows/registry.ts`, `shows/player.ts`: `TitleCard.least`, measured once per card rather than laid out every frame;
  `TitleCard.said`, spoken through a visually hidden polite live region; `Performance.captions` and
  `TitleCard.caption`, with the player's "Sound captions" row and the C key.
- `shows/stage.ts`: a saved video leaves sound captions out. `src/ui/styles.css`: the captions' box and row.
- `shows/player.ts`: a card grown by `least` is kept above the stage's foot as well as within its sides (polish
  wave 3).

### Three fixes

Stephen watched the show and named three things; each was found in frames, fixed at its cause and scrubbed again.

- **Grey bars in the dojo's panel.** In everywhere at once, from the four-panel break (172.4 s), a broad grey pill and
  a pale band came and went across the kung fu picture's panel. They were the old print's scratches (`paintWear` in
  `film.ts`): their width was floored at 1, which is a pixel only where the drawing's units are pixels. A panel draws
  in scene cells, so each scratch was a cell wide, and the wall's round line caps made the dark one a pill. The floor
  is now one pixel of the canvas in the drawing's own units, so a scratch is a hairline in a panel as in the dojo
  itself. The panel's print also keeps its own clock by its cell now, not by where it is on the screen, so its grain
  and wear do not start over as the wall goes back round it.
- **One wall, not a new one at every break.** The wall used to deal a whole new screen of worlds at every break, so
  nothing stayed where it was. Now it is one wall that only grows (`WALL` in `multi/skins.ts`): each grid holds the
  one before it with home at (0, 0), every panel keeps its world and its place, and a break deals the next worlds
  only into the cells it adds, nearest home first and unlike their neighbours, old and new. 2, 4, 9, 16, 36, 64 and
  144 panels take 1, 2, 5, 7, 20, 28 and 80 new worlds; so the kitchen, which came in at four, now comes in at nine.
  Past the wall's last grid (a wider stage, the slide before the dive) the wall goes on as itself again. The 144 and
  the dive into home's panel are as they were. `check:shows` holds it.
- **The bagel at the bottom of the canyon.** It was a thin black disc, a record or a puck, with a violet glow in its
  hole and a lighter, ungraded patch of sand under it. It is now an everything bagel (`paintRing` in
  `rocks/ledgeLand.ts`): Jobu's black crust, baked and warmed by the evening, a fat risen round settled a little into
  the sand, shaded up from its sides to the sky's light on its top, with a warm streak along its far crest from the
  low sun behind the far wall. Sesame, poppy, onion, garlic and salt lie thickest along its crest. In its hole the far
  inner wall goes down into the dark, with no glow, and it throws a shadow on the sand as the stones do. It keeps its
  size and place, and the lip the stones land on, so their path and every beat are unchanged; the floor's edge is a
  little lower (`LIP_OVER` in `rocks/ledgePath.ts`), for its height. It is drawn once a frame into a canvas of its own
  and laid down whole behind the stones and again, in part, over them; the ground under it is painted by the wall's
  own painter, clipped on whole pixels, so nothing shows where the two passes meet.

### The coat hanger

Stephen asked for the coat hanger at the start to be fixed. It was found in frames, fixed at its cause and scrubbed
again; the rest of the show was then swept every two seconds for the same kind of fault.

- **Its hook was not a hook.** The opening's hanger (`home/set-garland.ts`) drew its hook as a small loop floating a
  little off the wire, with a gap between it and the neck. It is now one bent wire: a question mark whose crown sits
  on the wire and runs on down into the neck and the shoulders. The bar and the basket hang where they did.
- **Its basket came off the bar.** The basket swings as a pendulum about the middle of the bar, but its two cords
  were drawn from the bar's ends, so as it swung they slid off them. The cords now meet at the bar's middle, the
  point it swings about.
- **It came to rest in a lantern.** Knocked back off the stop, the empty hanger slid down to the wire's low point,
  6.47, but the hanger reaches a quarter of a cell either side of its hook and an open lantern as much again, so the fourth lantern (6.9) hung through its
  basket from 37 s on, through the push into the drum. It now slides back with the hook's own rolling drag and
  eases to rest in the gap between the third and fourth lanterns (`REST_X`), clear of both, by 39 s: the damping
  that rests it there is worked out once, as the ride's drag is. The ride, the stop, the lanterns and every beat are
  as they were.
- **The bagel's hanger had the same hook.** The coat hanger that drifts round the bagel and comes back out of it
  (`void/bagelThings.ts`) drew its hook as a near-closed ring apart from the neck, so it read as a funnel. It is the
  same question mark now, one wire into the neck.

### Polish waves

Five polish waves after the coat hanger, each a fresh watch of the whole show on a desktop and a phone.

- **Wave 1.** The premiere's volley drew three flashes' washes and glows on top of one another, a white smear over
  the press; guns that fire together now share one flash of the frame. The portrait's flash peaked at a full white-out
  of the frame for a few frames; it now lights the room from the camera's side, the room still there through it. On a
  phone the credits are lifted into the dark over the room, and the long ones widen to the stage's middle, but the
  dark under them stayed where a 16:9 frame would have it, a smudge off to the left; it now goes up with them, and
  wide enough to lie under a short card left of middle and a long one across the stage.
- **Wave 2.** Knocked back off its stop, the empty hanger crept back along the wire through the last two lanterns,
  its basket sitting inside each for about a second; it is knocked back harder now, loses a little speed at each knot it
  jumps, and each lantern swings away as the basket brushes past, so it is clear of them half a second sooner and the
  pass reads as contact. Under the credits the passing car's headlight was a hard-edged wedge that showed before the
  car did, like a torch held up in the dark; it is a soft pool thrown ahead of the lamp. And the credits' shade is a
  lower, flatter band that eases out, where it was an oval that clouded the ceiling as the camera drew back.
- **Wave 3.** Every jump was watched frame by frame across its second (the flickers, the match cuts, the irises and
  the dive into home): they held. The copy of her eye that flies to each jumper carried a soft gold halo as well as its
  trail; the halo is gone, and the trail shows the gift going. On a phone held sideways (a stage wider and shorter than
  16:9) *Everywhere*'s chapter card, grown by its floor on size, ran off the stage's foot and was cut; the page now keeps
  such a card above it (`shows/player.ts`). And there the credits' shade had been laid against the whole canvas, not the
  16:9 box the page sets the words in, so it drifted off them.
- **Wave 4.** At full size, frame by frame on the props: the bench Joy waits on (226 s) had its sand and its lit top
  ending square where the ground turns up the slope, a hard seam across open stone; both now thin out at the ledge's
  back over the same short way, so they meet with no step. The tax counter, the alley, the dojo's dummies, the
  piano, the kitchen, the drop out of the washer and the portrait were looked at closely and left as they are.
- **Wave 5.** A last watch for what the others had not: the show played at real speed in eight stretches of eight
  seconds (a median frame of 16.7 ms and a 95th percentile of 16.8 ms in every one), the tubes catching in the first
  two seconds, the room going down to the dark at the end, and the dialogue turned on, on a desktop and an upright
  phone. Nothing was worth changing, so nothing was changed.
- **After the waves.** A regret watch of the whole show. Wave 4's fade at the bench's back read at speed as a smudge,
  the ledge's dark line running straight over it; the sand and the lit top are flat fills again, ending square. Wave 1
  had tamed the portrait's flash past the last great hit into a small glow at the camera; it has some of its bite
  back (a 0.7 peak, the far room at a quarter), still short of a white-out. And *Part one*'s gold line sat on the red
  neon washer: the card is set lower on the dark glass, clear of the sign, and lifted the further on a tall stage so it
  is where it was there.

### Seams, frame by frame

A last pass on the seams only: where two things meet, where one world hands over to the next, and where something was
drawn over the light instead of under it. No beat, cut, camera move or line changed. Each fix was compared with the
frames before it.

**At home.**
- As the tubes settled, the shop's floor flickered dark (2.25 to 2.35 s) and, on the great hit, went from grey to
  beige in one frame (13.4 s). The light map now lifts to white with the tubes themselves (`lightMap` in
  `home/set.ts`), and a tube's flutter is left out of it.
- The receipts that came down on the adding machine stood on its keys on their edges, in the air, until the end of the
  scene. They touch down on the sloped keys now, slide off into the spent heap and lie flat
  (`home/laundromat-counter.ts`).
- The big dryer's open door was drawn over the night's light map, so through the credits' last wide a pale oval was the
  brightest thing in a dark room. It is drawn over the light only while Evelyn is in the drum (`home/dryer.ts`).
- The dojo's glimpse in the drum was a brown arc and a dot. It is the gong she rings there, which reads whichever way up
  the drum has it.
- The credits' shade leaves with the last words. It had begun to lift only after they were gone.

**Everywhere.**
- The heart that ends the romance slid off her in its last few frames and closed on an empty piano. An iris follows her
  over the frames either side, and those past the jump were in the next world's cells. It looks no further than the
  jump now (`irisOn` in `film.ts`), and a check holds every iris on her from its first frame to its last.
- The volcano's flame ran up the front of the kitchen's hood. It goes up into it.
- In the surf the ledges, the street, the garden and the stage ended in the air on a tall phone. They go down out of the
  frame, and what hangs is hung from above it. The auditor's desk moves with its room, so it stays in the frame
  (`multi/surf.ts`).
- Joy's beam is one soft light in 48 thin slices, where ten nested wedges showed their edges, and it stops on the
  bagel's crown instead of shining through it (`void/pull.ts`). The bagel's gloss ends in a curve, and the things in
  its crust lie over it (`void/bagel.ts`).

**All at once.**
- The first tear opens on a clean gutter. A thread of home had shown along the tops of its neighbours.
- On the wall, the letterboxed worlds have no hairline of colour at their bars, and the hot dog hand has a sleeve that
  comes from the top of the frame. It had been a hand with no arm.
- A quick ball has one streak behind it, not four fading balls (`trail` in `show.ts`).
- The cloud's shadow on the near mesa, behind the two stones' reunion, came out nearly round and read as a stain. The
  shadows are all several times as wide as they are deep, with a softer edge (`rocks/ledgeWind.ts`).
- What the bagel gives back had been placed each by its own number, so a dog, a bulb and the hanger hung in one knot and
  a fan, a hot dog and a sock in another. Each takes the nearest place to its own that has room (`withRoom` in
  `void/peakClock.ts`). The beats, the count and the things flung past are the same, and the share card's frame no
  longer has a hot dog cut in half over the fan.

Looked at closely and left: the heart's cleft coming into the frame before its sides (a heart that wide does), and the
square ends of the sand on the bench and on the canyon's floor.

### Fewer things, each one clear

A pass from the first frame to the last again, on a desktop frame and a phone's, asking of each beat what in it was in
the way. Most of it is taking out. No beat, strike, cut, camera move, subtitle or credit changed.

**Taken out.**
- The small things pressed in the bagel's crust. They were dim copies of the things going into it, so the real ones
  were lost among them. Only seeds are in the crust now, and its gloss is half as strong with one glint, not two
  (`void/bagel.ts`).
- The alley's stepped ghosts, which read as more balls. Each of the two is one tapered smear (`paintSmears` in `film.ts`).
- The party's couplet scrolls and its paper-cut window flowers, which stood behind her all through the jumpers and
  under the arm's lattice. The luck card, the festoons and the lanterns are enough (`home/kindness-draw.ts`).
- Half the kitchen's hanging tools, so the rail behind the hat is clear, and all but three ribbons of its smoke, each
  over something that is cooking (`hibachi/raccacoonie-room.ts`).
- The sand blown off the canyon's rim, and the paler rims on the cloud's shadows: each shadow is one flat shape
  (`rocks/ledgeWind.ts`).
- The wall socket that hung on the shop's glass in the finale, and its lead (`home/finale-draw.ts`).

**Made clearer.**
- One thing at a time goes to the bagel's lip. Each has its own way round (`CLEAR` in `void/bagel.ts`), so none crosses
  another, her or Joy, and the beats they go over on are the same. The dark near seeds are out before Joy is lit
  (`void/pull.ts`).
- The last things the bagel gave back faded to grey ghosts as it closed into the window. They go small and dark, back
  into it, and are gone before the cut (`void/peakClock.ts`).
- The big dryer shows one world to a bay, solid, where two had shown through each other. Its washing is in the drum
  from the first frame, not from when she lands (`home/dryer.ts`).
- The dark before the tubes was a grey wash over the room for three seconds. It is the room's own moonlight, multiplied
  as its light map does it, and the black lifts off it (`multi/mosaic.ts`).
- The adding machine's tape came to the floor as a white lump. It lies in one slack coil, turn on turn
  (`home/laundromat-counter.ts`).
- The sun goes down beside the tall spire, not behind it, and the sand drifts up into the cliffs' feet, where its ends
  had been square (`rocks/ledgeLand.ts`).
- The fireworks' sparks burn out while they are still a burst. The cat sits clear of the tripod's leg, its tail round
  its feet.
- The heart's lobes are round where they had shown corners, and the auditor's stamp stays under her as it lifts.

The share card (255.75 s) falls in the peak, so its frame has changed again (no things in the crust). It is outside the
show's folder and was not regenerated.

## The looks

The googly eyes swing with their balls, but at the story's turns they look at someone. Each look eases in and out
over a quarter second. Looks that meet or overlap make one run, eased only at its ends, so the eye hands from one
target to the next without letting go. They are listed in
`score.ts` as each eye's `gaze` (`fx.ts`). `check:shows` holds every one of them live, the one looking and the one
looked at both there, and seen: its eye in the frame and big enough to read for at least half of it.

| Time (s) | Who looks | At | The moment |
| ---: | --- | --- | --- |
| 0.5–2.3 | Waymond | the tubes | up at each as it blinks and catches over him, left then right |
| 3.9–5.1 | Waymond | the slumped bag | as he sets it back on its bottom |
| 6.3–8.3 | Waymond | Evelyn | before she sets the first machine going |
| 20.3–23.9 | Waymond | Joy | she comes in on the bell and crosses to her mother |
| 23.7–27.6 | Waymond | Evelyn | her mother at the keys, not looking up |
| 27.4–30.3 | Waymond | Joy | she gives up and goes |
| 71.0–82.1 | Waymond | Evelyn | she comes down the steps to him in the rain, and they meet |
| 82.0–86.3 | Waymond | Evelyn | the drain carries her away from him |
| 192.1–200.2 | Waymond | Evelyn | the empathy fight, all the way to him |
| 191.7–195.5 | Evelyn | each jumper in turn | as she gives it her eye: the glove, the trap, the mallet, the arm |
| 198.0–200.2 | Evelyn | Waymond | set down on the steamers, she steps down to him: on the last hit they look at each other |
| 200.7–220.2 | Evelyn | Joy | the two stones in the silence, and over the brink after hers |
| 225.9–228.4 | Evelyn | Joy | down on the bench, she rolls up against her and rests there |
| 242.1–257.2 | Evelyn | Joy | holding her at the lip of the hole, heaving her back, and into her eyes once she has hers |
| 247.9–249.6 | Waymond | Joy | on the line, the weight that pulls her back, until he is carried out of the frame |
| 255.3–257.2 | Joy | Evelyn | once she has her eye, looking back into her mother's |
| 264.4–268.9 | Evelyn and Joy | Waymond | from inside the washer's window, out at him waiting by the lever |
| 264.4–271.5 | Waymond | Evelyn | back at them through the glass, until he leaps the lever |
| 271.4–273.6 | Joy and Waymond | each other | he touches her at home: father and daughter |
| 279.6–282.3 | Joy | Evelyn | she nestles against her mother |
| 290.3–291.4 | all three | the camera's lens | the portrait |
| 291.4–293.6 | all three | the photograph | it ejects, falls and develops |
| 298.9–311.4 | all three | the washer's window | their other lives passing through it under the credits, and the drum's half-turn among them |
| 312.5–315.2 | all three | one another | the window's swell under the credits |

Two other kinds of eye watch her too, drawn by the room and the kindness part rather than as the family's gazes, so
the checks above do not cover them:

- **Waymond's googly-eyed laundry bags** on the washers either side of the big dryer watch her go round the drum
  (34.6–57.9 s; each composed show's `RoomState` in `set.ts`, filled by the score). They ease in and out like the
  family's looks.
- **Jobu's jumpers**, once given her eye, watch her from 0.9 s after it lands to the end of the fight (`watching` in
  `kindness-draw.ts`). Their pupils turn to her while the machines go on waving, bobbing and swaying.

## End credits

The credits come after the last hit, over the quiet tail of the cue, while the family rests in the dark by the washer's
glow. A card comes into focus, holds and goes out of focus as the next comes. The words are the page's
(`Performance.titles(t)`, as in Liftoff): a show's canvas sets no type, so a saved PNG has none; a saved video has them painted in (`shows/words.ts`).
The canvas lays only a soft dark under them. They stand left of middle, over the storefront's dark glass, so the
clock, the lanterns and the family by the washer stay clear of the words. The cards are:

| Starts (s) | Role | Names | Fine print |
| ---: | --- | --- | --- |
| 297.0 | Directed by | Claude Opus 5.5 | |
| 302.2 | With | Evelyn, the vermilion ball; Joy, the violet ball; Waymond, the jade ball | |
| 308.4 | Music | Son Lux | "Come Recover (Empathy Fight)"; Ryan Lott, Rafiq Bhatia and Ian Chang |
| 314.8 | After | Everything Everywhere All at Once | a film by Daniels (2022) |
| 320.8 | Drawn with | p5.js | |

There is no title card. The last two cards come over the draw back along the shop as its machines light, over the dark
of the family's home upstairs. After p5.js's card goes (about 325.9 s) the lit row holds alone; then the machines go
out from the far end, and the room goes down into the dark as the music fades to 332, the family's window last; the
googly eyes go with it (`endDarkAt` in `credits.ts`, `shopLit` in `home/finale-shop.ts`).

## What `check:shows` holds it to

`apps/rube/checks/all-at-once.ts`, run by `npm run check:shows` for this take:

- **The recording:**
  - the whole cue from zero to its fade (332 s);
  - credited to Son Lux, the cue and the film, and linked to the official upload.
- **The worlds:** in the story's order:
  - the laundromat, the premiere, the dojo, hot dog fingers and Raccacoonie;
  - the surf, the dark, everywhere, home;
  - the rocks, the dark again, home.
  - Every jump is on a clear onset. The drop into the rocks is the exception: it comes on the silence after the
    fight's last hit, the fall's beat 0.
- **No portals, and no cuts drawn.**
- **Reduced motion:** the calm version has no flickers and no punch, and the same jumps.
- **Flickers:** only in the second before a jump, each a frame or three, and no more than two before any jump, so a
  jump never flashes more than three times a second; none into the two irises (the kitchen, the surf) or into
  everywhere at once; at least eight in all.
- **The ball:**
  - inside a world it never jumps;
  - at every jump it holds its place on the screen, within 1% of the frame a millisecond: every jump is a match cut;
  - it is never hidden for more than 2.5 s;
  - every iris stays on it, from its first frame to its last;
  - under Zoom (1.5× closer) it never leaves the frame.
- **The wall:** each grid of everywhere at once holds the one before it, and is the one the worlds are dealt for; a
  world is only ever in one panel, home's at the middle, so every panel keeps its world and its place through every
  break and a break adds only worlds not seen before. The premiere is beside home from the first tear, and the wall of
  144 shows every world once.
- **The pictures.** In the lives in widescreen the frame is the band between the bars: the checks for the ball under
  Zoom, for the family cut by the frame's edge and for the looks being seen all measure against it there (`keepIn`
  in `film.ts`).
- **Every strike lands on the recording.** 434 strikes, each within 40 ms of a measured onset or 30 ms of a comb's
  beat or eighth.
  - Everywhere-at-once and the kindness after it strike at least 85% of the fight's beats from 170.8 to 199.6 s.
  - The peak strikes at least 85% of the fall's beats from 247.7 to 264.1 s.
  - Home's last three hits are struck.
- **The family:**
  - Joy and Waymond, and Evelyn under Zoom, are never left cut by the frame's edge for more than a second;
  - none of the three is under 14 px across at 1280×720 for more than 2 s, but in the hush;
  - Joy and Waymond never jump;
  - each only comes and goes out of shot, or at a jump, when the whole world changes;
  - there are never two of anyone.
- **The googly eyes:** Evelyn's comes on the fight's beat 123, the great hit. Joy's comes after the brink and before
  home. Every look is live (the one looking and the one looked at both there for nearly all of its span) and seen (its
  eye in the frame and big enough to read for at least half of it); see *The looks*.
- **The end credits:**
  - after the last hit, and gone before the end;
  - set by the page;
  - opening on "Directed by Claude Opus 5.5", and naming Evelyn, Joy, Waymond, Son Lux, the cue, the film, Daniels and p5.js;
  - with no demo disclaimer on the frame. The attribution file keeps it.
- **The words:**
  - the chapters, *Everything*, *Everywhere* and *All at Once*, each within a second of its part's start and gone well
    before the next;
  - the dialogue off until the viewer turns it on, and every line back when they do;
  - the subtitles each in its own scene, one at a time, none over a jump, nothing said as Joy goes over;
  - every line spoken to a screen reader with its speaker, and every chapter and credit spoken;
  - the audio description: at every scene, unseen, never over a line, never said before what it describes, each said
    whole and cutting nothing off at a reader's ordinary rate;
  - sound captions offered, each one a caption card, unspoken, one at a time.
- **The panel:** the work is Everything, one take, Opus 5.5, with no note and no byline.

## How it is built

- **The version file:** `apps/rube/src/shows/versions/come-recover/opus55-all-at-once.show.ts`. Everything with
  weight is behind `load()`.
- **The show:** `.../come-recover/all-at-once/`.
  - `show.ts`: the `MultiverseShow` (legs, jumps, flickers, the family's spans, and each leg's own bounds for
    Overview). It finds where the ball is on a long lane by halving, which is what lets the eyes' many lookups run
    on a slow machine.
  - `score.ts`: the order of the legs and parts, their entry cells, the flickers and the camera. Each leg has its own
    director, and each opens on the framing the last one closed on, carried by the jump. It also holds the zoom
    punches and every eye's looks.
  - `kit.ts`: the part contract. It is Liftoff's: `Slot` and `Built`, timed `route` and `carried` lanes, `lay`,
    `frame`, and the p5 fill-cache guard. `physics.ts` adds `throwFor` and `launch` for flights handed across a
    jump. `camera.ts` is Liftoff's director.
  - `music.ts`: the onsets, the three combs, loudness, and the jumps.
  - `seams.ts`: what the ball is doing at each jump.
  - `worlds.ts`: the eight worlds' palettes and materials, and the family's colours.
  - `fx.ts`: the googly eyes, over every world. Each is a white disc with a pupil that is a heavy bead in a round
    cage, thrown by the ball's acceleration and settling. It is worked out afresh each frame from the ball's last
    second of path, so it scrubs true. An eye can also be given looks: spans when its pupil turns to Evelyn, Joy,
    Waymond or a point (`gaze`, listed under *The looks*). In the laundromat the room's light shades it. An eye given during the show
    arrives: it slaps on oversized, squashes past its size and settles, and its pupil is flung round the rim.
  - `home/finale-lives.ts`: the lives in the washer's window under the credits; `home/finale-shop.ts`: the lives in
    every other machine's glass after the swell.
  - `film.ts`: the picture each life is in (widescreen, the old print, the soft-focus romance, the tape, the office
    tubes), painted over a world's whole frame, a panel of everywhere at once, the surf, or the washer's window.
  - `credits.ts`: the cards, the soft dark under them, and the room's fade to dark with the music after the last
    card, the washer's window last.
  - `hits.ts`: every strike, gathered for the check.
- **The parts:** one folder a world.
  - `home/`: `set.ts` is the room and its fixtures, with a light map that the tubes, lanterns, washer windows and
    fireworks drive. The parts are `laundromat`, `dryer`, `kindness` and `finale`.
  - `star/premiere`, `dojo/dummies`, `hotdog/fingers`, `hibachi/raccacoonie`, `rocks/ledge`. Their layers at other
    depths, each drawn with the kit's `depth()`: the alley's city (`star/premiere-city.ts`), the recital room
    (`hotdog/fingers-room.ts`), the restaurant (`hibachi/raccacoonie-room.ts`), the rocks' light and wind
    (`rocks/ledgeLight.ts`, `rocks/ledgeWind.ts`), and the peak's headframe and escapement (`void/peakRig.ts`).
  - `multi/`: 144 worlds as skins for one seesaw. `skins.ts` holds the first thirteen and the wall: which world is in which panel, the same on every screen (`skinAt`). The rest are in `skins-film.ts`, `skins-montage.ts`, `skins-flash.ts` and `skins-verse.ts` (the film's), and in `skins-far.ts`, `skins-odd.ts`, `skins-shop.ts`, `skins-play.ts`, `skins-wild.ts`, `skins-sky.ts`, `skins-past.ts` and `skins-toy.ts` (lives she might have had). They share `skins-kit.ts` and `skins-pen.ts`. Parts: `surf`, `mosaic`.
  - `void/`: `bagel.ts` is the everything bagel, driven by the pull and then by the peak, plus the drawings of the
    things it swallows. Parts: `pull`, `peak`.
- **The shared files.** The hooks in `registry.ts`, `main.ts`, `styles.css` and `engine.ts` came in with Liftoff
  (PR #88):
  - `Performance.titles` and the page's words layer, for the credits;
  - `Framing.angle`, the camera roll, which is unused here.
- **Shared files this take changed**, each in its own commit:
  - `shows/words.ts`: a saved video sets a card at its `scale`, and a `plain` card's accents in cream, as the page
    does (for the chapters; Boléro's and Soft Lamp's scaled credits needed it too);
  - `shows/registry.ts` and `shows/player.ts`: `TitleCard.least`, a floor on a card's type on the page, for words
    read on a phone, and a card it grows kept within the stage; and `TitleCard.said`, a card spoken to a screen
    reader as it comes up while the show plays; and `Performance.captions` with `TitleCard.caption`, sound captions
    behind the player's opt-in "Sound captions" row (`stage.ts` leaves them out of a saved video, `styles.css` gives
    them their box and the row its look). Cards and shows without them are as before;
  - `shows/registry.ts` and `shows/player.ts`: `Performance.dialogue`, a show's dialogue behind the player's opt-in
    "Dialogue" row and the D key, off by default; the player tells the show the viewer's choice, and its words and
    picture follow it. Shows without it are as before.
- **Measuring the audio again.** For authoring only: `sh scripts/shows/eeaao-cue.sh <fetched cue>` cuts a private
  copy, and `python3 scripts/shows/eeaao-onsets.py` measures it. The copy is not to be committed or shipped; the
  show plays from YouTube.

## How it was made

- **Plan.** The lead chose and measured the cue, and wrote the plumbing: the multiverse show, the kit, the seams,
  the eyes, the credits, the checks and a stand-in for every part. The builder brief (the story, the rules, the
  per-part onsets and the seams) stayed outside the repo.
- **Build.** Nine fresh builders then built the parts in parallel, one world or two each, on one dev server. The laundromat's builder landed `set.ts` early so the other home legs could use its fixtures, and the pull's
  builder landed `bagel.ts` early for the peak.
- **Review.** The lead reviewed every part in context and sent notes:
  - the peak was reworked to be kinetic and legible: the machine in a wide shot, ratchet kicks, a rope that reads
    as cord, and things bursting out on the beats;
  - the pull's hush got depth, and its ball-like clutter came out;
  - the flickers moved 60 ms after their onsets so they no longer hid the last strikes;
  - the ground under the laundromat was drawn as earth, not a black band.
- **Result.** The whole show plays at 60 fps at 960×540 in headless Chromium, worst frame 43 ms.

## Known limits

- In the widest shots of the pull (16 cells) the balls are small. It is scale on purpose. The canyon's widest is now
  the breath on the long talus (about 9 cells), where a faint sky-coloured light round each stone keeps them findable.
- At 64 and 144 panels, Evelyn in the mosaic is a red dot on each plank.
- The photograph's picture, and the lives in the washer's window under the credits, are clearest large or under
  Zoom; on a phone they show their colours, not the faces. The words are kept readable there by a floor on their size.
- On a tall stage (a phone held upright) the widescreen lives are a band across its middle, between deep bars,
  where the other lives fill the stage with more world round them.
- Zoom is a closer look at Evelyn: Joy and Waymond are cropped by it at times, which is what it is for.
- Under Zoom, the credits' longest line crosses the near end of the lantern string. The words are set by the page,
  the same in every mode.
- The spoken words (the lines and the described track) are spoken only at 1× or slower.
- A saved video has the dialogue only if the viewer had it on when saving.
- Sound captions are not in a saved video: they are the viewer's choice on the page, and the recorder does not know
  it.
- The reduced-motion preference is followed live, and the page's Save PNG and Save video paint from the same show. So a viewer with it set saves a file without the flickers and punches. Telling the show that a frame is
  for a file would take a change to the shared stage and recorder, and that viewer has asked for the calmer show.
- Only Chrome on macOS has been watched playing. In WebKit (Safari's engine) the whole show was scrubbed every half
  second (663 frames, and the reduced-motion version) with no errors, and key frames of every new picture, word and
  beat match Chrome's; it has not been watched playing in Safari itself. Firefox has not been tried. Its engine would not start in the sandbox the
  passes ran in, and a later attempt with Playwright's matching Firefox 156 build, outside the sandbox too, exited
  at once ("Could not find profile folder") on this macOS. The recording export has not been re-measured for this take.
