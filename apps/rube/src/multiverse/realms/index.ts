import type { RealmId } from '../atlas'
import type { Realm } from '../kit'
import { agit } from './agit'
import { alpine } from './alpine'
import { arcade } from './arcade'
import { attic } from './attic'
import { bauhaus } from './bauhaus'
import { blueprint } from './blueprint'
import { candy } from './candy'
import { cave } from './cave'
import { codex } from './codex'
import { deco } from './deco'
import { deep } from './deep'
import { film } from './film'
import { gogh } from './gogh'
import { haring } from './haring'
import { jazari } from './jazari'
import { jungle } from './jungle'
import { klimt } from './klimt'
import { matisse } from './matisse'
import { mobile } from './mobile'
import { nile } from './nile'
import { op } from './op'
import { orbit } from './orbit'
import { pop } from './pop'
import { post } from './post'
import { seurat } from './seurat'
import { shadow } from './shadow'
import { stijl } from './stijl'
import { stitch } from './stitch'
import { ukiyo } from './ukiyo'
import { vinci } from './vinci'
import { vitrail } from './vitrail'
import { willow } from './willow'
import { garden, harbor, midway, workshop } from '../machine/worlds'

/** Every school there is, in the order they hang in the picture. */
export const REALMS: Record<RealmId, Realm> = {
  cave, nile, attic, codex, vinci, ukiyo,
  arcade, pop, mobile, stijl, bauhaus, seurat,
  haring, op, matisse, agit, klimt, gogh,
  garden, deep, workshop, midway, harbor, jazari,
  alpine, vitrail, stitch, orbit, willow, shadow,
  blueprint, candy, film, jungle, post, deco,
}

/** What each is called for short, on the tray. */
export const CALLED: Record<RealmId, string> = {
  cave: 'Cave', nile: 'Nile', attic: 'Attic', codex: 'Codex', vinci: 'Notebook', ukiyo: 'Woodblock',
  arcade: 'Arcade', pop: 'Pop', mobile: 'Mobile', stijl: 'Grid', bauhaus: 'Bauhaus', seurat: 'Dots',
  haring: 'Marker', op: 'Op', matisse: 'Cut-outs', agit: 'Poster', klimt: 'Gold leaf', gogh: 'Night',
  garden: 'Garden', deep: 'The deep', workshop: 'Workshop', midway: 'Midway', harbor: 'Harbor', jazari: 'Tilework',
  alpine: 'Alpine', vitrail: 'Stained glass', stitch: 'Needlework', orbit: 'Orbit', willow: 'Porcelain', shadow: 'Shadow play',
  blueprint: 'Blueprint', candy: 'Candy', film: 'Film', jungle: 'Rainforest', post: 'Air mail', deco: 'Deco',
}
