import { defineShow } from '../../registry'

export default defineShow({
  title: 'Tideglass',
  label: 'Astra 6.3',
  about: 'A hollow stone skips across a floating instrument, dives, and plays its way back up through the water.',
  still: 21.8,
  async load() {
    const { show, camera, overview } = await import('./lagoon/show')
    const { END } = await import('./lagoon/score')
    return { show, camera, overview, duration: END, cuts: () => false }
  },
})
