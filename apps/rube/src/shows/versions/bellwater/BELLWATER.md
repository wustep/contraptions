# Bellwater

`/shows/bellwater/astra63/` · Ambient · Astra 6.3 · 4 minutes, looping

The first thing to listen for is the low bell on the left. The crane and the blossom
answer it, then the crane sounds again. By moonrise there are long gaps between calls.
The boat keeps rocking, and the little line of windows on the far shore comes on.

## How to read the instrument

| On the lake | In the score |
| --- | --- |
| Goldfish, crane, plum blossom | The large bowl plays A4, the middle size D5 and the smallest E5. The stereo positions follow the bowls. |
| A clapper touches the glass | One of the 73 bell attacks. The wind starts the swing 760 ms earlier. The glass rocks back and the paper follows on a short silk tie. |
| A gust passes across the frame | Each low string adds a swell to the breeze. The left and right cords feel it at different times. |
| A petal touches the lake | Each of six plucked A4s ends a twelve-second fall. The petal floats away from its rings. |

The bells, paper, light and water are functions of seconds in the recording. The
camera holds still. The paper bends along its length, so the far end can keep going
as the clapper recoils. The sky changes colour over a whole turn. The water reflects
the sky and shore in moving strips before the boat and the foreground go on.

## Music

*Bellwater* is an original score in 6/4. Six eight-bar stanzas each take forty seconds.
The hands vary their timing within a stanza. The third pares the plucked part back
to one or two notes a bar, and the fourth brings back the opening call over a new bass.

[`lake/score.ts`](lake/score.ts) supplies the timed notes to both the drawing and
[the recording script](../../../../../../scripts/shows/render-bellwater.ts).
Two slightly different pitches beat against one another in each glass tone. The
strings have shorter, brighter upper partials when plucked and a slow attack under
the bow. A four-delay reverb carries the sound across the join. All voices are
synthesized from scratch. The score and recording share the repository's MIT license
([attribution](ATTRIBUTION.txt)).

To render the track from the repository root with Node 22 and FFmpeg with libmp3lame, run

```sh
npx esbuild scripts/shows/render-bellwater.ts --bundle --platform=node --outfile=node_modules/.cache/bellwater.cjs
node node_modules/.cache/bellwater.cjs
```

The file carries 2.4 seconds of the opposite end on each side. The player loops
the middle 240 seconds. After a score edit, regenerate the MP3 and run
`npm run check:shows`. The [checks](../../../../checks/bellwater.ts) compare the
clappers and petals to the notes and walk the paper tips at 120 samples per second.
