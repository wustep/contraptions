import { defineShow } from '../../registry'

/**
 * Fantaisie-Impromptu: Chopin's Op. 66 as a paper theatre cut open from the ridge to the footing, whose storm is all
 * stage machinery. One falling weight drives the sea; one red ball plays the sky. Its one take is labelled by who made
 * it.
 */
export default defineShow({
  title: 'Fantaisie-Impromptu',
  label: 'Opus 5.6',
  about: "Chopin's Fantaisie-Impromptu in a paper theatre seen in section: one falling weight works the storm, the sea and the ship, and one red ball plays the thunder, the moon and the sun.",
  still: 160.6,
  async load() {
    return (await import('./theatre')).performance
  },
})
