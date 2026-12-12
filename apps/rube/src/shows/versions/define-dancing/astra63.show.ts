import { defineShow } from '../../registry'

export default defineShow({
  title: 'Borrowed Light',
  label: 'Astra 6.3',
  film: 'WALL-E',
  about: 'Borrowed Light, after WALL-E. A street sweeper finds a chip of mirror among the towers of scrap, set to Thomas Newman’s Define Dancing.',
  still: 52.83,
  async load() { return (await import('./borrowed-light')).performance },
})
