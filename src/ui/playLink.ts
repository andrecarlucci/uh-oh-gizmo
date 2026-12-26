import type { Level } from '../game/puzzles'
import type { Settings } from '../game/state'

/** The link carries the whole setup, so the phone's gizmo always matches the Helper's book. */
export const playHash = ({ fixer, book, timer }: Settings) => `#/play/${fixer}/${book}/${timer ?? 'none'}`
export const playUrl = (settings: Settings) => `${location.origin}${location.pathname}${playHash(settings)}`

/** Anything unreadable falls back to the easy choice. */
export function parsePlayHash(hash: string): Settings | null {
  const [root, page, fixer, book, timer] = hash.split('/')
  if (root !== '#' || page !== 'play') return null
  const level = (value: string | undefined): Level => (value === 'grownup' ? 'grownup' : 'kid')
  return { fixer: level(fixer), book: level(book), timer: /^[1-9]\d{0,3}$/.test(timer ?? '') ? Number(timer) : null }
}
