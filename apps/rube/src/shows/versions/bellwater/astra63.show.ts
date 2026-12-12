import { defineShow } from '../../registry'

export default defineShow({
  title: 'Bellwater',
  label: 'Astra 6.3',
  about: 'Three painted wind bells play an original score over a mountain lake, from the last light of evening through moonrise and back.',
  still: 1.32,
  async load() { return (await import('./lake')).performance },
})
