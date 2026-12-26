import { KINDS, makePuzzle, shuffle, solution, type Level, type Puzzle, type Rng } from './puzzles'

export const MAX_OOPS = 3

export interface Settings {
  fixer: Level
  book: Level
  /** Seconds, or null for no timer. */
  timer: number | null
}
export const DEFAULT_SETTINGS: Settings = { fixer: 'kid', book: 'kid', timer: null }

export interface Panel {
  puzzle: Puzzle
  solution: string[]
  /** How many presses of the solution are done. */
  progress: number
}

export type GameEvent = 'start' | 'step' | 'solved' | 'oops' | 'won' | 'lost'

export interface GameState {
  settings: Settings
  panels: Panel[]
  oops: number
  status: 'playing' | 'won' | 'lost'
  timeLeft: number | null
  /** The latest thing that happened; `id` changes each time so views can react once. */
  event: { id: number; type: GameEvent; panel: number | null }
}

export type GameAction =
  | { type: 'press'; panel: number; input: string }
  | { type: 'tick'; seconds: number }
  | { type: 'restart'; state: GameState }

export const isSolved = (p: Panel) => p.progress >= p.solution.length

export function newGame(settings: Settings, rng: Rng = Math.random): GameState {
  // Kids get one of each puzzle; grown-ups get two extra on the back.
  const kinds = shuffle(KINDS, rng)
  if (settings.fixer === 'grownup') kinds.push(...shuffle(KINDS, rng).slice(0, 2))
  return {
    settings,
    panels: kinds.map((kind) => {
      const puzzle = makePuzzle(kind, settings.fixer, settings.book, rng)
      return { puzzle, solution: solution(puzzle, settings.book), progress: 0 }
    }),
    oops: 0,
    status: 'playing',
    timeLeft: settings.timer,
    event: { id: 0, type: 'start', panel: null },
  }
}

export function reduce(state: GameState, action: GameAction): GameState {
  if (action.type === 'restart') return action.state
  if (state.status !== 'playing') return state

  const happened = (type: GameEvent, panel: number | null) => ({ id: state.event.id + 1, type, panel })

  if (action.type === 'tick') {
    if (state.timeLeft === null) return state
    const timeLeft = Math.max(0, state.timeLeft - action.seconds)
    return timeLeft > 0 ? { ...state, timeLeft } : { ...state, timeLeft, status: 'lost', event: happened('lost', null) }
  }

  const panel = state.panels[action.panel]
  if (!panel || isSolved(panel)) return state

  const update = (progress: number) => state.panels.map((p, i) => (i === action.panel ? { ...p, progress } : p))

  if (panel.solution[panel.progress] !== action.input) {
    const oops = state.oops + 1
    const lost = oops >= MAX_OOPS
    return {
      ...state,
      // An animal tune starts over; everything else lets you try the same step again.
      panels: panel.puzzle.kind === 'echo' ? update(0) : state.panels,
      oops,
      status: lost ? 'lost' : 'playing',
      event: happened(lost ? 'lost' : 'oops', action.panel),
    }
  }

  const panels = update(panel.progress + 1)
  if (panels.every(isSolved)) return { ...state, panels, status: 'won', event: happened('won', action.panel) }
  return { ...state, panels, event: happened(isSolved(panels[action.panel]) ? 'solved' : 'step', action.panel) }
}
