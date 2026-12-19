import { render } from './music'

// One transfer, including in Theater when this is the *next* show and another is still playing.
const wav = render()
self.postMessage(wav, { transfer: [wav] })
