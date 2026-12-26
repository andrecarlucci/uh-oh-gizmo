import { walk, type Direction } from './mazes'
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
  // All different. Four fit on the front; grown-ups get two extra on the back.
  const kinds = shuffle(KINDS, rng).slice(0, settings.fixer === 'kid' ? 4 : 6)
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

/** The panel after a press, or null if the press was wrong. */
function pressPanel(panel: Panel, input: string, book: Level): Panel | null {
  const { puzzle } = panel
  if (puzzle.kind !== 'maze') return panel.solution[panel.progress] === input ? { ...panel, progress: panel.progress + 1 } : null
  // Any open way will do, so the rest of the route starts from wherever the mouse is now.
  const mouse = walk(puzzle.maze, puzzle.mouse, input as Direction)
  if (mouse === 'edge') return panel
  if (mouse === 'wall') return null
  const moved = { ...puzzle, mouse }
  return { puzzle: moved, solution: solution(moved, book), progress: 0 }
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

  const update = (next: Panel) => state.panels.map((p, i) => (i === action.panel ? next : p))

  const next = pressPanel(panel, action.input, state.settings.book)
  // Nothing moved: the mouse is at the edge of the grid.
  if (next === panel) return state
  if (!next) {
    const oops = state.oops + 1
    const lost = oops >= MAX_OOPS
    return {
      ...state,
      // An animal tune starts over; everything else lets you try the same step again.
      panels: panel.puzzle.kind === 'echo' ? update({ ...panel, progress: 0 }) : state.panels,
      oops,
      status: lost ? 'lost' : 'playing',
      event: happened(lost ? 'lost' : 'oops', action.panel),
    }
  }

  const panels = update(next)
  if (panels.every(isSolved)) return { ...state, panels, status: 'won', event: happened('won', action.panel) }
  return { ...state, panels, event: happened(isSolved(next) ? 'solved' : 'step', action.panel) }
}
