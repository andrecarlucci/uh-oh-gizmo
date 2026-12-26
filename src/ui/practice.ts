import { solution, type Puzzle } from '../game/puzzles'
import { reduce, type GameState } from '../game/state'
import { detectLang, LANGS, type Lang } from './text'

export const tutorialHash = (lang: Lang) => `#/tutorial/${lang}`

/** A link without a language (`#/tutorial`) opens in the reader's own. */
export function parseTutorialHash(hash: string, preferred: readonly string[]): { lang: Lang } | null {
  const [root, page, lang] = hash.split('/')
  if (root !== '#' || page !== 'tutorial') return null
  return { lang: LANGS.find((l) => l === lang) ?? detectLang(preferred) }
}

/** Always the same gizmo, because the Fixer's lines in `ui/text` describe exactly these puzzles. */
export const PRACTICE: Puzzle[] = [
  { kind: 'wires', wires: ['heart', 'star', 'drop'] },
  { kind: 'monster', monsters: [{ eyes: 2, top: 'horns' }, { eyes: 3, top: 'bow' }] },
  { kind: 'echo', sign: 'sun', calls: ['frog', 'duck'] },
  { kind: 'doodle', doodles: ['fish'] },
]

export const practiceGame = (): GameState => ({
  settings: { fixer: 'kid', book: 'kid', timer: null },
  panels: PRACTICE.map((puzzle) => ({ puzzle, solution: solution(puzzle, 'kid'), progress: 0 })),
  oops: 0,
  status: 'playing',
  timeLeft: null,
  event: { id: 0, type: 'start', panel: null },
})

/** The real rules, except that oopses never add up, so practice cannot be lost. */
export const practicePress = (state: GameState, { panel, input }: { panel: number; input: string }): GameState =>
  reduce({ ...state, oops: 0 }, { type: 'press', panel, input })
