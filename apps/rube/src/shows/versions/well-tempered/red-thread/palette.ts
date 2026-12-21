import type { VoiceName } from './music'

/**
 * Five dyes and a metal. Linen, undyed: the prelude's threads, from flax for its lowest notes to bleached for its
 * highest. Indigo, for the fugue's four voices: one bath, dipped more often the lower the voice. Madder, for the
 * subject and nothing else in the film. The machine is one blackened steel, its weights are lead.
 */
export const DYE = {
  flax: '#A08A62',
  linen: '#E3D9C4',
  bleached: '#F6F1E6',
  ground: '#D9CFBA',
  madder: '#A3211C',
  S: '#8DA2B4',
  A: '#58728C',
  T: '#2F4A68',
  B: '#17253A',
  steel: '#23262A',
  steelWorn: '#4A4E53',
  lead: '#8A8D90',
  /** The two hands' own bright steel: they work in the dark. */
  bright: '#B9BDC0',
} as const

export const dyeOf = (v: VoiceName): string => DYE[v]

export type Rgb = [number, number, number]

/** A colour as light: sRGB taken to linear, which the shaders work in. */
export function lin(hex: string): Rgb {
  const c = (i: number) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return [c(1), c(3), c(5)]
}
export const mixRgb = (a: Rgb, b: Rgb, f: number): Rgb => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
