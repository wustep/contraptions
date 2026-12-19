import type { Performance, TitleCard } from '../../../registry'
import { smooth } from './paint'
import { END, LAST } from './score'
import { show } from './show'
import { camera, overview } from './camera'

/** The sky above the open fan. The player typesets these two cards, live and on a saved film. */
export function titles(t: number): TitleCard[] {
  const age = t - LAST
  const title = age < 5.65
  const u = title ? age - 1.25 : age - 5.65
  const light = smooth(u, 0, .95) * (1 - smooth(u, title ? 3 : 4, title ? 4.36 : 5.24))
  if (light <= 0) return []
  return [{
    key: title ? 'tideglass' : 'tideglass-credit',
    title, role: title ? undefined : 'Music and direction',
    names: [title ? 'Tideglass' : 'Astra 6.3'],
    light, rise: .8 * (1 - smooth(u, 0, .95)),
    at: [.5, .11], lift: .47, least: 4,
  }]
}

async function recording(): Promise<string> {
  const wav = typeof Worker === 'undefined'
    ? (await import('./music')).render()
    : await new Promise<ArrayBuffer>((resolve, reject) => {
        const worker = new Worker(new URL('./render.worker.ts', import.meta.url), { type: 'module' })
        worker.onmessage = (e) => { worker.terminate(); resolve(e.data) }
        worker.onerror = (e) => { worker.terminate(); reject(new Error(e.message)) }
      })
  return URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))
}

let tape: Promise<string> | undefined

export async function load(): Promise<Performance> {
  tape ??= recording().catch(error => { tape = undefined; throw error })
  return {
    show, camera, overview, duration: END, cuts: () => false, titles,
    soundtrack: {
      src: await tape,
      credit: 'Tideglass · Original score synthesized from the stone and glass in your browser · MIT',
    },
  }
}
