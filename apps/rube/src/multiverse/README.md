# Blue Ball Multiverse

At `/multiverse/`. An endless plane of small universes with blue balls going through them. It starts from an eighteen-panel collage, each panel in another style; here the collage is home, the seams are portals, and it carries on past the frame in every direction.

There are thirty-six worlds. The first eighteen are the picture. In the next row four (workshop, garden, harbor, midway) run on Machine's own pieces. The other two were made for this: **The deep** (`deep`), after the plates of Haeckel's *Kunstformen der Natur*, and **Tilework** (`jazari`), after the machines in al-Jazari's *Book of Knowledge of Ingenious Mechanical Devices* (1206).

Two more rows hang beneath those. Their first showpieces, in order across the wall, are below. The thirty-six worlds have 543 contraptions between them, including 144 showpieces, four to a world.

| World | `?realm=` | At home |
| --- | --- | --- |
| Alpine | `alpine` | The red express runs over a five-arch viaduct. |
| Stained glass | `vitrail` | Twelve cups turn round a rose window. |
| Needlework | `stitch` | A shuttle carries a ball through the warp. |
| Orbit | `orbit` | A gravity assist sends it round a ringed planet. |
| Porcelain | `willow` | A blue and white pot pours it into a bowl. |
| Shadow play | `shadow` | A bat on two strings flies it across the stage. |
| Blueprint | `blueprint` | A compass draws an arc with it. |
| Candy | `candy` | Five gumdrops bounce it from one to the next. |
| Film | `film` | It runs through the reels of a projector. |
| Rainforest | `jungle` | A leaf tosses it up to a toucan, who rolls it down its bill. |
| Air mail | `post` | A biplane takes it across the map. |
| Deco | `deco` | A ballroom staircase rises under it, one step at a time. |

`npm run dev`, then <http://localhost:8791/multiverse/>. It is the last tab on the mode switch, and it asks not to be indexed.

## The opening

It opens on its name, a word at a time, and each word comes with the thing it names (`opening.ts`, and the letters are in `letters.ts`). The screen is all blue, with BLUE printed on it. The camera pulls back and it is a ball, which rolls round once and stops, the right way up, over BALL. The camera pulls back again and it is one ball of hundreds, and ten of the worlds they go through are the letters of MULTIVERSE. Then it goes in after the same ball, and you are riding it.

It is one shot of a real ball on the real wall. It is looked for on whatever plane this is: one with a long level line to itself in the Bauhaus, not too near a door, and nowhere near a wormhole. The camera and the clock are both worked out from how many seconds in it is, so nothing is carried from frame to frame, and at the end the camera is just where it would be if it had been riding all along.

The blue is not only for show. Behind it the wall is dealt out and painted, and it is held until that is nearly done.

It goes with its music. Where the browser wants a press before it lets that sound, which is on most phones, the blue stands still with one large play button in the middle of it, and the press starts both. It plays on every visit, and again from the start whenever the page is refreshed. A link to a place (`?at=`) goes straight there. A click, a key or a scroll cuts it short: it goes in after the ball from wherever it has got to. With the card out, which is how whoever comes by the tab arrives, it is framed in what the card leaves, and the card's buttons and keys do what they say. For whoever would rather things kept still, it is three stills.

## What you can do

- Drag, scroll, or use the arrow keys or WASD to go any way. Ctrl or cmd and scroll, a pinch, or `+` and `-` to zoom.
- Click a ball to ride it, and drag to get off. Click a round window to go through it. Double-click to go in on a universe, and again to go back out.
- The bar at the foot is the one that every mode has, and says where you are. `P` (or `O`, or its handle) brings out the card, which is every mode's too (`src/ui/shell.ts`, `src/ui/player.ts`), with the way to the other modes under it. Its title is the world you are in, and opens the list of them all, live and in full colour once you have been there, any of which can be flown to. Beside that is the ball, to ride or to let go of. In the row are home, sound, zoom, and another multiverse; and behind the last button the seed, a link to this place, the speed, and what is on the screen as a picture to save.
- Left alone, the bar goes away. Any movement of the hand brings it back.
- By key: `R` rides the nearest ball, `H` home, `Z` in or out, space to pause, `M` sound (on unless turned off), `N` another multiverse; and, as in every mode, `F` is fullscreen, and the backtick clears everything but the picture.
- The address holds the seed and the place, so anywhere is a link. (Refreshed, it opens on its name again.)

For working on it: `?realm=<id>` makes every universe one realm, `?bare=1` hides the chrome (the play button too, so nothing waits for that there, and the music comes in on the first press of anything), and `window.multiverse` holds the clock and the camera. While the opening is on, `multiverse.hold(true)` stops it and `multiverse.opening.seek(4.2, { w: innerWidth, h: innerHeight })` goes to any second of it.

## How it holds together

**The seam is the contract.** Each border has one door. Where it is, which way the balls go through, and on which part of the beat come from hashes of the place and nothing else (`atlas.ts`). A universe is made from its own four doors, so it can be made at any time, in any order, on any thread, and it will meet its neighbours. Nothing is stored and there is no edge.

**No ball is lost, by construction.** Each corner of the lattice has a height, and the balls crossing a border are the difference between its two ends. That always comes to two in and two out. A ball's whole way can be worked out from the atlas without building anything (`Atlas.circuit`).

**Next to none goes round in circles.** Left to the hashes, three balls in ten would be back within a dozen universes, and see nothing new from then on. So a way that comes round in under 24 of them (`SHORT`, three and a half minutes) is opened: in one of its universes the two tracks are joined the other way, which makes one way of it and its neighbour. Round a corner with none of its height about it, or a pair, no joining would help, so those take the other height first. Every universe works this out for itself, from the hashes round about. Wormholes aside, it only ever joins ways and never cuts one, so next to no new short ones come of it. Nine balls in ten now have no end within a thousand universes. About one in a hundred is still back within 24, and the camera does not pick those.

**Everything is a function of the clock.** Balls are two seconds apart on every track. A track is run a little fast or slow so that it lands on its far door's part of the beat (`plan.ts`), and layouts that would need more than about 40% are thrown out.

**Two kinds of portal.** A door is in the border and leads next door. About one universe in five also has a wormhole, a live view of another universe at least five away and of another school. They come in pairs, so they lead back.

**Worlds are dealt, not drawn at random.** The plane is cut into deals of six by six, and each deal has every world in it once. Within a deal they are shuffled so that no world is near its like in the next one, and so that two of the same temper (old paper, night, the loud ones) are seldom side by side. Then the deal is cast (`castOf`): each universe is given its colours and its great work together with all the rest. A deal goes by one of four bills, which put each world down for a different great work, and no deal touches another with the same bill. So a wide view, some forty-eight universes, hardly ever has the same showpiece in it twice. A universe departs from the bill only when one near it is known by the same mechanism (`kind`): there is more than one wheel on the plane, and more than one cannon.

**The great work goes first.** Every world has four showpieces, too large for a track to happen to fit. So the planner stands the one it was cast with somewhere first and leads the track to it, then does the same for a small machine that would seldom find itself suited (`particular`), and only then fills in the rest. It does that twenty times over and keeps the liveliest: the most different machines, the least plain climbing, and a clear piece of ground for a picture. A machine that is there already is never put within `APART` cells of itself, and about one universe in a hundred has two of one at all: the planner would sooner leave the track plain. Nor does it like to put anything that goes up or down right at a door, which has a ring, and the ring would be in front of it; nor to stand a machine where the border would go through its body, nor two hard against each other with only a scrap of track left over between them. The same goes for what hangs on the walls. A picture may say what it is `of`, and a universe has no second one of anything, moving or still.

**No two hands alike.** The small machines are dealt too (`dealt`). A world has them by sorts: for a level piece of track, for a step up or down, for a lift, for a fall. A universe does without one of each sort and has a good deal of another, and the next few of its world do without different ones. So two of the same world near each other are different in their showpiece, their colours, their way across, and about half of what stands along it.

**Worlds spill over their edges.** At every border one of the two sides paints a fringe over the other (`fringe.ts`), and a ball changes its look exactly at the line.

**Ground, plate, live.** Grounds, fringes, props and plain track are painted once, off the main thread (`bake.ts`). Near by, the machines, doors and balls are drawn over them on every frame (`stage.ts`). From further off each universe has a plate, which is a small picture of it with its machines as they were a moment ago. Plates are painted again in turn, as many on a frame as there is time for, and the balls go over them live. So nothing stands still at any distance. When there is too much to do it is the machines that go in larger steps first, down to four a second; then the frames that come slower; and a computer that still cannot keep up gets a softer picture.

**Any contraption can be looked at alone.** `solo.ts` makes a universe with one contraption in it, plain track to it and away, and its own world's ground behind it, and it is built, timed and drawn by the same code as every other. The Playground's Multiverse side (`../playground/multiverse.ts`) is a sheet of all of them, any one by itself, and any world run from map to map on the stage here. A new contraption is on it as soon as it is in its realm's kit, and `/playground/?view=multiverse&world=<realm>&solo=<name>` is the place to watch it go round while working on it. A ground that is a pattern is carried on past the panel there, and one that is a view is drawn larger: which it is, is in `PATTERNS`.

**The music.** Sound, on unless turned off, plays the Goldberg Variations on the piano: Kimiko Ishizaka's Open Goldberg Variations (CC0), the Aria, then Variatio 1 and Variatio 4, joined into one recording of about eight minutes that goes round and round (`sound.ts`, `goldberg-ishizaka.m4a`, `ATTRIBUTION.txt`). It begins to load once the first picture is painted, and is asked to play at once. How it starts, and what is done where it does not, is the same here as in a show, and in one place for both (`src/ui/autoplay.ts`, and the button is `src/ui/play-over.ts`). Where the browser lets it play there is nothing to press. Where it is slow to come there is a word on the picture that it is waited for, and the button beside that, or `M`, has everything go on without. Where the browser does not let it play, or where a call, the lock screen or another tab stops it later, all of it stands still under the button until a press, and nothing goes on in silence. It is taken to be playing when its own clock is seen to move, whatever the browser says. Turning sound off is remembered for the next visit, and then nothing of it loads, and nothing is waited for, until sound is turned on. But where it is turned off with everything standing still for it, that is only to go on without it this time, and the next visit asks for it again. It waits while the multiverse is paused.

## A realm

One file in `realms/`: three palettes or more, names (two halves, which together have to fit on the bar), a ground, a track, a ball, props, and its own contraptions. Props are the pictures on its walls, and the best of them move. Where the ground is a view, a picture may say in which rows it can hang (`rows`: a fir stands on the hill, and a gull does not); where the ground has a painted border (`frieze`), one that is `bare` keeps off it; and one that would soon be seen too often can be left out now and then (`skip`). Its edge is in `fringe.ts`. The ball is always the same blue and the same size, and only its surface is the world's own.

A contraption says which turns of track it stands on (`RRR` is two cells along, `UUU` two up, `RDR` a step down; left-facing is a mirror), what clear cells it needs (`clear`), which it leans over (`leans`: track may go there, but no other machine, and no picture) and which only its tip reaches (`tips`), where it hangs out so far that the border is not to cut there (`spills`), at which end it has next to no track of its own (`scraps`), whether it is `big` (a showpiece) or `firm` (keeps the beat itself), the ball's path through it, and how to draw it at any moment. The planner sees to it that every turn of track a world is likely to be dealt has something to go on it.

    contraption({
      name: 'the parasol',
      on: ['RRR', 'RRRR'],
      clear: () => [[1, 1]],
      make: (rng, on) => ({ path, s }),   // from (-0.5, 0) to where the track goes on
      draw(l, s) {},                      // behind the ball
      over(l, s) {},                      // in front of it
    })

`l` is the machine at one moment. `l.since(at)` and `l.until(at)` are the seconds from and to when a ball is at that point of its path; `l.near` is the balls close by, on it or not, for whatever shies from one; `l.count` is which ball this is, for whatever does not do the same thing twice. Showpieces and small machines that would crowd a realm's own file are in `great/` and `small/`; machines that several worlds have, each in its own hand, are in `works.ts` and `rides.ts`. `rides.ts` also has what the last twelve worlds share: the turns of track a small machine is made for (`ALONG`, `UP`, `DOWN`, `LIFT`, `FALL`), the pen their track is drawn with, and `ferry`, which carries a ball over and comes back empty by the same way. People and animals are drawn with `figures.ts`, and the people of the Nile with `canon.ts`, which keeps to the proportions the painters there worked to.

What `over` draws is in front of the ball to the end, at a door as well: the door goes over the machine beside it, and the ball goes over the door as far as the ring reaches and over nothing else. None of it is drawn over a round window.

A ball should always have something to roll on. The path is what the ball does and the drawing is what it does it on, and nothing but looking will tell you that they agree.

What holds something up should touch it, and what stops should have an end. The track is left off wherever a machine stands, so a machine that brings rail of its own has to run it into the track at the same height and width, with the marks on it in step. `rail` and `edge` in `rides.ts` do that for the last twelve worlds, a machine from `works.ts` is given the world’s own as `rail`, and `ends` in `kit.ts` says where a track stops and which side of it is which. Half the track runs to the left: a rail on one side of it only goes on the side that `under` gives it, or the ball hangs from it there. A piece borrowed from Machine is left as it is, in the colours of the palette it stands in, and what it wants at this size, a foot or a last bit of rail, is drawn with it from `machine/mend.ts`. An arm or a leg asked for more than its length only stretches, so bring the body nearer. Somebody who turns round is seen from in front on the way: that is `turn` in the pose of a `person`, and `facing` for a creature that is drawn some other way.

It should come in and go out at about the speed of the track (`V`), and nothing should take it from that to a standstill at once, or from a standstill to that. `Path` has a word for each way of changing: `stop` and `start` for what is going to hold it, `ramp` and `run` for what hurries it or slows it down, `fall` for a drop. `hop` is for what throws it, and should leave it room to land and roll before the way out.

`npm run check:multiverse` holds the rest of it to the above: 19,200 universes for their seams and for how soon a ball is back, 972 built and walked, every contraption's ends, that each is really to be found on the plane and that each can be made, drawn and framed alone, what is near what, twelve long rides, and the opening on twelve planes from end to end.
