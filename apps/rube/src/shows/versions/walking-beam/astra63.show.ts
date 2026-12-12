import { defineShow } from '../../registry'

export default defineShow({
  title: 'Walking Beam',
  label: 'Astra 6.3',
  about: 'An original round for seven walking forks, four balances and an orange ball that plays the tune on its way home.',
  still: 5.5,
  async load() { return (await import('./machine')).performance },
})
