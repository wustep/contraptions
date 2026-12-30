import { clamp } from '../../../../src/core/ease'
import type { Alone, Done } from '../multiverse/bake.worker'
import BakeWorker from '../multiverse/bake.worker?worker&inline'
import { groundOf, type Box, type Solo } from '../multiverse/solo'

/** Something painted, to be drawn on what is seen. */
export type Picture = CanvasImageSource & { width: number; height: number; close?(): void }

/** Where the grounds of contraptions by themselves are painted: off the main thread, one at a time each, the nearest first. */
export interface Painters {
  /**
   * A ground. `near` says how near the eye it is to go, and is asked again whenever there is somebody free to paint it;
   * null is that it is not wanted any more, and null is what comes of it.
   */
  paint(solo: Solo, seed: string, box: Box, near?: () => number | null): Promise<Picture | null>
  close(): void
}

interface Job {
  solo: Solo
  seed: string
  box: Box
  near(): number | null
  done(picture: Picture | null): void
}

export function createPainters(): Painters {
  let queue: Job[] = []
  /** Whoever paints, once there has been something to paint. */
  let hands: { worker: Worker; job: Job | null }[] | null = null
  let closed = false
  let later = 0

  /** The nearest of what is still wanted, off the queue. */
  function next(): Job | undefined {
    const ranked: [number, Job][] = []
    for (const job of queue) {
      const near = job.near()
      if (near === null) job.done(null)
      else ranked.push([near, job])
    }
    ranked.sort((a, b) => a[0] - b[0])
    queue = ranked.map(([, job]) => job)
    return queue.shift()
  }

  function give(): void {
    if (closed) return
    hands ??= hire()
    for (const hand of hands) {
      if (hand.job) continue
      const job = next()
      if (!job) return
      hand.job = job
      const { realm, c } = job.solo
      hand.worker.postMessage({ id: 0, which: { realm, name: c.name }, seed: job.seed, box: job.box } satisfies Alone)
    }
    // A page that may not run a worker paints them itself, a turn at a time.
    if (hands.length || later || !queue.length) return
    later = window.setTimeout(() => {
      later = 0
      const job = next()
      job?.done(groundOf(job.solo, job.box) as Picture)
      give()
    })
  }

  function hire(): NonNullable<typeof hands> {
    const all: NonNullable<typeof hands> = []
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return all
    try {
      for (let n = clamp((navigator.hardwareConcurrency || 4) - 1, 1, 3); n > 0; n--) {
        const hand: (typeof all)[number] = { worker: new BakeWorker(), job: null }
        hand.worker.onmessage = (e: MessageEvent<Done>) => {
          const { job } = hand
          hand.job = null
          job?.done(e.data.picture)
          give()
        }
        hand.worker.onerror = fire
        all.push(hand)
      }
      return all
    } catch {
      for (const { worker } of all) worker.terminate()
      return []
    }
  }

  function fire(): void {
    for (const { worker, job } of hands ?? []) {
      worker.terminate()
      if (job) queue.push(job)
    }
    hands = []
    give()
  }

  return {
    paint: (solo, seed, box, near = () => 0) =>
      new Promise((done) => {
        if (closed) return done(null)
        queue.push({ solo, seed, box, near, done })
        // Once everything that is asked for together has been: then it is known which is the nearest.
        queueMicrotask(give)
      }),
    close() {
      closed = true
      window.clearTimeout(later)
      for (const { worker, job } of hands ?? []) {
        worker.terminate()
        job?.done(null)
      }
      for (const job of queue) job.done(null)
      hands = queue = []
    },
  }
}
