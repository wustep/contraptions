import { defineShow } from '../../registry'

export default defineShow({
  title: 'Tideglass',
  label: 'Astra 6.3',
  about: 'A hollow stone skips across a floating instrument, dives, and plays its way back up through the water.',
  still: 71.19,
  async load() {
    return (await import('./lagoon')).load()
  },
})
