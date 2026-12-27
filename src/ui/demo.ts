import { solution, type Puzzle, type PuzzleKind } from '../game/puzzles'
import type { GameState } from '../game/state'

/** The gizmo on the home page. Always the same, because the lines below describe exactly these puzzles. */
const PUZZLES: Puzzle[] = [
  { kind: 'doodle', doodles: ['fish'] },
  { kind: 'monster', monsters: [{ eyes: 2, top: 'horns' }, { eyes: 3, top: 'bow' }] },
  { kind: 'wires', wires: ['heart', 'star', 'drop'] },
  { kind: 'echo', sign: 'sun', calls: ['frog', 'duck'] },
]

export const demoGame = (): GameState => ({
  settings: { fixer: 'kid', book: 'kid', timer: null },
  panels: PUZZLES.map((puzzle) => ({ puzzle, solution: solution(puzzle, 'kid'), progress: 0 })),
  oops: 0,
  status: 'playing',
  timeLeft: null,
  event: { id: 0, type: 'start', panel: null },
})

export interface Talk {
  fixer: string
  helper: string
}

/** One exchange per press. A no-break space keeps each picture on the line of its word. The Helper is always right, so a visitor who listens fixes the gizmo. */
const TALK: Partial<Record<PuzzleKind, Talk[]>> = {
  doodle: [{ fixer: 'There’s a fish with a pointy tail!', helper: 'Found it! Press the banana 🍌' }],
  monster: [
    { fixer: 'A monster! It has two eyes!', helper: 'Two? Tickle it with the feather 🪶' },
    { fixer: 'Now there’s one with three eyes!', helper: 'Quick, sing to it 🎵' },
  ],
  wires: [{ fixer: 'Wires! A heart, a star and a drop.', helper: 'Cut the one with the star ⭐' }],
  echo: [
    { fixer: 'It sings! First the frog, then the duck.', helper: 'Start with the cat 🐱' },
    { fixer: 'Cat done. And for the duck?', helper: 'Press the cow 🐮' },
  ],
}

export function talkAbout({ panels, status, event }: GameState): Talk {
  if (status === 'won') return { fixer: 'It’s dancing! We fixed it!', helper: 'And I never even saw it.' }
  if (status === 'lost') return { fixer: 'SPLAT! It’s in my socks.', helper: 'That is not what I said!' }
  const { puzzle, progress } = panels.find((p) => p.progress < p.solution.length)!
  const talk = TALK[puzzle.kind]![progress]
  return event.type === 'oops' ? { ...talk, fixer: 'Uh-oh. It didn’t like that!' } : talk
}
