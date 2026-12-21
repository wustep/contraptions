import { defineShow } from '../../registry'

/**
 * Red Thread: Bach's first prelude and fugue as a round loom. The prelude hangs its threads, one to a note; the fugue
 * weaves them. No ball: what the film follows is a thread. Its one take is labelled by who made it.
 */
export default defineShow({
  title: 'Red Thread',
  label: 'Opus 5.6',
  about: 'Bach’s Prelude and Fugue in C as a round loom: the prelude hangs 288 threads, a note to each, and the fugue weaves them, its subject always in red.',
  still: 190.4,
  async load() {
    return (await import('./red-thread')).load()
  },
})
