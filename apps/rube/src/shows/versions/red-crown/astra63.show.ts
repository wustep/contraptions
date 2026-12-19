import { defineShow } from '../../registry'

export default defineShow({
  title: 'Red Crown',
  label: 'Astra 6.3',
  about: 'A vermilion ball plays a clockwork instrument across a mountain lake and wakes a mechanical crane.',
  still: 56.78,
  async load() { return (await import('./lake')).load() },
})
