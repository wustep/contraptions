import { hash } from './atlas'
import type { RealmId } from './atlas'
import type { Universe } from './plan'

/**
 * What it all sounds like, if it is asked for.
 *
 * Every universe goes round once a beat, so every universe is a loop two seconds long: a note for each machine, when a
 * ball gets to it. They are all on one clock and in one key, so any two of them can be heard at once, and going from
 * one to the next is a crossfade. The key moves on under them, four bars round.
 */

const LOOP = 2
/** Notes fall on sixteenths of the loop. */
const GRID = LOOP / 16
/** Four chords, as notes over the root, from the bottom up. */
const CHORDS = [
  [0, 7, 12, 14, 16, 19, 24, 26],
  [-3, 4, 9, 12, 16, 19, 21, 24],
  [-7, 5, 9, 12, 14, 17, 21, 24],
  [-5, 2, 7, 11, 14, 19, 23, 26],
]
const ROOT = 196

/** A voice: what it is made of, how long it rings, how bright it is, what brings it level with the rest, and an octave up or down. */
interface Voice { wave: OscillatorType; ratio: number; depth: number; ring: number; bright: number; loud: number; octave?: number; soft?: number }
const VOICES: Record<RealmId, Voice> = {
  cave: { wave: 'sine', ratio: 0.5, depth: 1.6, ring: 0.5, bright: 700, loud: 0.9, octave: -1 },
  nile: { wave: 'triangle', ratio: 1, depth: 0.6, ring: 0.9, bright: 1900, loud: 1 },
  attic: { wave: 'triangle', ratio: 2, depth: 0.5, ring: 0.7, bright: 2400, loud: 1.05 },
  codex: { wave: 'sine', ratio: 3.5, depth: 1.4, ring: 1.6, bright: 5200, loud: 0.57 },
  vinci: { wave: 'triangle', ratio: 1, depth: 0.2, ring: 0.45, bright: 1700, loud: 1.25 },
  ukiyo: { wave: 'triangle', ratio: 3, depth: 0.9, ring: 0.8, bright: 3000, loud: 1 },
  arcade: { wave: 'square', ratio: 1, depth: 0, ring: 0.16, bright: 3600, loud: 2.4, octave: 1 },
  pop: { wave: 'sawtooth', ratio: 1, depth: 0, ring: 0.3, bright: 1800, loud: 3 },
  mobile: { wave: 'sine', ratio: 2.76, depth: 1.8, ring: 2.2, bright: 6000, loud: 0.55 },
  stijl: { wave: 'square', ratio: 1, depth: 0, ring: 0.24, bright: 1300, loud: 2.1 },
  bauhaus: { wave: 'triangle', ratio: 1.5, depth: 0.7, ring: 0.5, bright: 2200, loud: 1.25 },
  seurat: { wave: 'sine', ratio: 4, depth: 0.5, ring: 1.1, bright: 4200, loud: 0.65, octave: 1 },
  haring: { wave: 'square', ratio: 0.5, depth: 0.5, ring: 0.2, bright: 1600, loud: 2.3 },
  op: { wave: 'sine', ratio: 1.01, depth: 2.4, ring: 0.7, bright: 2600, loud: 0.85 },
  matisse: { wave: 'sine', ratio: 2, depth: 1.1, ring: 0.5, bright: 2600, loud: 1 },
  agit: { wave: 'sawtooth', ratio: 0.5, depth: 0.4, ring: 0.34, bright: 1100, loud: 3, octave: -1 },
  klimt: { wave: 'sine', ratio: 5.2, depth: 0.9, ring: 2.4, bright: 6000, loud: 0.46 },
  gogh: { wave: 'sawtooth', ratio: 1.005, depth: 0.5, ring: 1.5, bright: 1200, loud: 1.6, soft: 0.09 },
  workshop: { wave: 'triangle', ratio: 7, depth: 0.7, ring: 0.35, bright: 3600, loud: 1.45 },
  garden: { wave: 'sine', ratio: 3, depth: 0.7, ring: 0.8, bright: 3200, loud: 0.9, octave: 1 },
  harbor: { wave: 'sine', ratio: 1.41, depth: 1.5, ring: 1.4, bright: 2800, loud: 0.65 },
  midway: { wave: 'square', ratio: 2, depth: 0.3, ring: 0.3, bright: 2400, loud: 2.2, octave: 1 },
  deep: { wave: 'sine', ratio: 1.41, depth: 0.7, ring: 1.6, bright: 900, loud: 0.9 },
  jazari: { wave: 'triangle', ratio: 2.76, depth: 1.1, ring: 1.1, bright: 2600, loud: 0.8 },
  alpine: { wave: 'triangle', ratio: 3.02, depth: 1.3, ring: 1.4, bright: 3400, loud: 0.76 },
  vitrail: { wave: 'sine', ratio: 2.01, depth: 0.65, ring: 2.6, bright: 3600, loud: 0.5, soft: 0.05 },
  stitch: { wave: 'triangle', ratio: 2, depth: 0.1, ring: 0.24, bright: 1400, loud: 1.8 },
  orbit: { wave: 'sine', ratio: 1.5, depth: 2.8, ring: 1.9, bright: 2200, loud: 0.65, soft: 0.08 },
  willow: { wave: 'sine', ratio: 4.16, depth: 0.8, ring: 1.3, bright: 5100, loud: 0.59, octave: 1 },
  shadow: { wave: 'triangle', ratio: 0.5, depth: 1.4, ring: 1.2, bright: 1100, loud: 1.1, octave: -1 },
  blueprint: { wave: 'square', ratio: 2, depth: 0.2, ring: 0.21, bright: 2000, loud: 2 },
  candy: { wave: 'sine', ratio: 1.98, depth: 2, ring: 0.42, bright: 3700, loud: 1.2, octave: 1 },
  film: { wave: 'triangle', ratio: 2.02, depth: 0.65, ring: 0.6, bright: 2000, loud: 1.2 },
  jungle: { wave: 'sine', ratio: 3.01, depth: 1.8, ring: 0.52, bright: 1700, loud: 1.1, octave: -1 },
  post: { wave: 'sawtooth', ratio: 1, depth: 0.1, ring: 0.56, bright: 1400, loud: 2, soft: 0.035 },
  deco: { wave: 'triangle', ratio: 5, depth: 0.5, ring: 1.6, bright: 2500, loud: 0.72, soft: 0.04 },
}

/** One universe being heard: how loudly, and how far to a side. */
export interface Heard { u: Universe; gain: number; pan: number }

const loops = new WeakMap<Universe, { at: number; tone: number; big: boolean }[]>()
function loopOf(u: Universe): { at: number; tone: number; big: boolean }[] {
  let l = loops.get(u)
  if (!l) {
    l = u.stands.map(({ placed: p, track }, n) => ({
      at: ((Math.round((track.phase + p.start + Math.min(p.dur / p.rate, 1.2) * 0.4) / GRID) * GRID) % LOOP + LOOP) % LOOP,
      tone: p.c.big ? 0 : 1 + Math.floor(hash(u.i * 31 + u.j, p.x, p.y, 70 + n) * 7),
      big: !!p.c.big,
    }))
    loops.set(u, l)
  }
  return l
}

export class Sound {
  private ctx: AudioContext | null = null
  private out: GainNode | null = null
  private wet: ConvolverNode | null = null
  /** The time on the plane up to which every note has been sent. */
  private sent = 0
  on = false

  toggle(t: number): boolean {
    this.on = !this.on
    if (this.on && !this.ctx) this.build()
    if (this.ctx && this.out) {
      void this.ctx.resume()
      this.out.gain.setTargetAtTime(this.on ? 1.15 : 0, this.ctx.currentTime, 0.08)
    }
    this.sent = t
    return this.on
  }

  private build(): void {
    const ctx = (this.ctx = new AudioContext())
    const squeeze = ctx.createDynamicsCompressor()
    squeeze.connect(ctx.destination)
    this.out = ctx.createGain()
    this.out.gain.value = 0
    this.out.connect(squeeze)
    // A room: noise, dying away.
    const n = Math.floor(ctx.sampleRate * 2.2)
    const room = ctx.createBuffer(2, n, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = room.getChannelData(c)
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2
    }
    this.wet = ctx.createConvolver()
    this.wet.buffer = room
    const send = ctx.createGain()
    send.gain.value = 0.3
    this.wet.connect(send).connect(this.out)
  }

  /** Send what is due between now and a little after it. */
  play(t: number, heard: Heard[]): void {
    if (!this.on || !this.ctx) return
    const ahead = t + 0.14
    // The clock was moved, or the page was away.
    if (this.sent > ahead || this.sent < t - 0.3) this.sent = t
    for (const h of heard) for (const note of loopOf(h.u)) {
      const due = Math.ceil((this.sent - note.at) / LOOP) * LOOP + note.at
      if (due < this.sent || due >= ahead) continue
      const bar = Math.floor(due / (LOOP * 4)) % CHORDS.length
      this.note(VOICES[h.u.realm.id], CHORDS[(bar + CHORDS.length) % CHORDS.length][note.tone], note.big, h.gain, h.pan, this.ctx.currentTime + Math.max(0.005, due - t))
    }
    this.sent = ahead
  }

  private note(v: Voice, tone: number, big: boolean, gain: number, pan: number, at: number): void {
    const ctx = this.ctx!
    const f = ROOT * 2 ** (tone / 12 + (big ? -1 : (v.octave ?? 0)))
    const ring = v.ring * (big ? 1.7 : 1)
    const amp = ctx.createGain()
    const peak = gain * v.loud * (big ? 0.34 : 0.22) * (v.wave === 'square' || v.wave === 'sawtooth' ? 0.42 : 1)
    amp.gain.setValueAtTime(0.0001, at)
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + (v.soft ?? 0.005))
    amp.gain.exponentialRampToValueAtTime(0.0001, at + (v.soft ?? 0) + ring)
    const dull = ctx.createBiquadFilter()
    dull.type = 'lowpass'
    dull.frequency.setValueAtTime(v.bright * 1.4, at)
    dull.frequency.exponentialRampToValueAtTime(Math.max(200, v.bright * 0.35), at + ring)
    const side = ctx.createStereoPanner()
    side.pan.value = pan
    const osc = ctx.createOscillator()
    osc.type = v.wave
    osc.frequency.value = f
    osc.connect(dull).connect(amp).connect(side)
    side.connect(this.out!)
    side.connect(this.wet!)
    const stop = at + ring + 0.15
    if (v.depth) {
      const mod = ctx.createOscillator()
      const much = ctx.createGain()
      mod.frequency.value = f * v.ratio
      much.gain.setValueAtTime(f * v.depth, at)
      much.gain.exponentialRampToValueAtTime(Math.max(0.01, f * v.depth * 0.04), at + ring * 0.6)
      mod.connect(much).connect(osc.frequency)
      mod.start(at)
      mod.stop(stop)
    }
    osc.start(at)
    osc.stop(stop)
  }
}
