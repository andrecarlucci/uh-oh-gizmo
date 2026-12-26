import type { Level } from '../game/puzzles'

/** The two manuals. The name on the gizmo screen tells the helper which one to open. */
export const BOOKS: Record<Level, { name: string; emoji: string; color: string }> = {
  kid: { name: 'Sunny Book', emoji: '🌻', color: '#ffd166' },
  grownup: { name: 'Tricky Book', emoji: '🦉', color: '#a8dcff' },
}

export const bookHash = (level: Level) => `#/manual/${level}`
export const bookUrl = (level: Level) => `${location.origin}${location.pathname}${bookHash(level)}`
