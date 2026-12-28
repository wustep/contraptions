import type { RealmId } from '../atlas'
import type { Realm } from '../kit'
import { agit } from './agit'
import { arcade } from './arcade'
import { attic } from './attic'
import { bauhaus } from './bauhaus'
import { cave } from './cave'
import { codex } from './codex'
import { deep } from './deep'
import { gogh } from './gogh'
import { haring } from './haring'
import { jazari } from './jazari'
import { klimt } from './klimt'
import { matisse } from './matisse'
import { mobile } from './mobile'
import { nile } from './nile'
import { op } from './op'
import { pop } from './pop'
import { seurat } from './seurat'
import { stijl } from './stijl'
import { ukiyo } from './ukiyo'
import { vinci } from './vinci'
import { garden, harbor, midway, workshop } from '../machine/worlds'

/** Every school there is, in the order they hang in the picture. */
export const REALMS: Record<RealmId, Realm> = {
  cave, nile, attic, codex, vinci, ukiyo,
  arcade, pop, mobile, stijl, bauhaus, seurat,
  haring, op, matisse, agit, klimt, gogh,
  garden, deep, workshop, midway, harbor, jazari,
}

/** What each is called for short, on the tray. */
export const CALLED: Record<RealmId, string> = {
  cave: 'Cave', nile: 'Nile', attic: 'Attic', codex: 'Codex', vinci: 'Notebook', ukiyo: 'Woodblock',
  arcade: 'Arcade', pop: 'Pop', mobile: 'Mobile', stijl: 'Grid', bauhaus: 'Bauhaus', seurat: 'Dots',
  haring: 'Marker', op: 'Op', matisse: 'Cut-outs', agit: 'Poster', klimt: 'Gold leaf', gogh: 'Night',
  garden: 'Garden', deep: 'The deep', workshop: 'Workshop', midway: 'Midway', harbor: 'Harbor', jazari: 'Tilework',
}
