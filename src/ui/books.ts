import type { Level } from '../game/puzzles'
import { detectLang, LANGS, type Lang } from './text'

/** The two manuals. The emoji and color on the gizmo screen tell the helper which one to open, in any language. */
export const BOOKS: Record<Level, { emoji: string; color: string }> = {
  kid: { emoji: '🌻', color: '#ffd166' },
  grownup: { emoji: '🦉', color: '#a8dcff' },
}

export const bookHash = (lang: Lang, level: Level) => `#/manual/${lang}/${level}`
export const bookUrl = (lang: Lang, level: Level) => `${location.origin}${location.pathname}${bookHash(lang, level)}`

/** Links without a language (`#/manual/kid`) open in the reader's own. */
export function parseBookHash(hash: string, preferred: readonly string[]): { lang: Lang; level: Level } | null {
  const [root, page, ...rest] = hash.split('/')
  if (root !== '#' || page !== 'manual') return null
  return {
    lang: LANGS.find((lang) => lang === rest[0]) ?? detectLang(preferred),
    level: rest.at(-1) === 'grownup' ? 'grownup' : 'kid',
  }
}
