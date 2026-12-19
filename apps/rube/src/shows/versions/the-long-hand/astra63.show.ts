import { defineShow } from '../../registry'

export default defineShow({
  title: 'The Long Hand',
  label: 'Astra 6.3',
  film: 'Interstellar',
  about:
    'A clock sends one enamel ball into orbit. The other waits for three notes to come home. A mechanical short after Interstellar, with an original score.',
  still: 68.5,
  async load() {
    return (await import('./index')).performance
  },
})
