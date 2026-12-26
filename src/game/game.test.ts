import { describe, expect, it } from 'vitest'
import { MAZES, mazeSize, routesFrom, walk } from './mazes'
import { makePuzzle, mix, RECIPES, solution, WIRE_RULES, type Charm, type Level, type Puzzle } from './puzzles'
import { newGame, reduce, type GameState } from './state'

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const LEVELS: Level[] = ['kid', 'grownup']
const wires = (book: Level, ...w: Charm[]) => solution({ kind: 'wires', wires: w }, book)[0]
const press = (s: GameState, panel: number, input: string) => reduce(s, { type: 'press', panel, input })
const kidGame = (timer: number | null = null) => newGame({ fixer: 'kid', book: 'kid', timer }, seeded(1))
const gameWith = (puzzle: Puzzle): GameState => ({
  ...kidGame(),
  panels: [{ puzzle, solution: solution(puzzle, 'kid'), progress: 0 }],
})

describe('wires', () => {
  it('follows the kid book', () => {
    expect(wires('kid', 'heart', 'star', 'drop')).toBe('1')
    expect(wires('kid', 'heart', 'moon', 'drop')).toBe('2')
  })
  it('follows the grown-up book in order', () => {
    expect(wires('grownup', 'heart', 'heart', 'star')).toBe('1')
    expect(wires('grownup', 'heart', 'moon', 'star')).toBe('1')
    expect(wires('grownup', 'moon', 'drop', 'star')).toBe('0')
    expect(wires('grownup', 'drop', 'drop', 'moon')).toBe('1')
  })
  it('always ends with a catch-all rule', () => {
    for (const book of LEVELS) expect(WIRE_RULES[book].at(-1)!.test([])).toBe(true)
  })
})

describe('other books', () => {
  it('reads monsters', () => {
    const puzzle = { kind: 'monster' as const, monsters: [{ eyes: 1 as const, top: 'horns' as const }] }
    expect(solution(puzzle, 'kid')).toEqual(['feed'])
    expect(solution(puzzle, 'grownup')).toEqual(['sing'])
  })
  it('adds doodle numbers in the grown-up book', () => {
    expect(solution({ kind: 'doodle', doodles: ['umbrella', 'key'] }, 'grownup')).toEqual(['donut'])
  })
  it('swaps animals by sign', () => {
    const puzzle = { kind: 'echo' as const, sign: 'moon' as const, calls: ['cat' as const, 'duck' as const] }
    expect(solution(puzzle, 'kid')).toEqual(['duck', 'cow'])
    expect(solution(puzzle, 'grownup')).toEqual(['frog', 'duck'])
  })
})

describe('lost mouse', () => {
  const maze = MAZES.kid[0]
  const start = () => gameWith({ kind: 'maze', maze, mouse: 0, cheese: 8 })

  it('has well-drawn mazes where every square can be reached', () => {
    for (const { walls, landmarks } of LEVELS.flatMap((l) => MAZES[l])) {
      const size = mazeSize({ walls, landmarks })
      for (const row of walls) expect(row).toHaveLength(walls.length)
      expect(routesFrom({ walls, landmarks }, 0).size).toBe(size * size)
      for (const { at } of landmarks) expect(at).toBeLessThan(size * size)
    }
  })
  it('can tell every maze in a book apart by its landmarks', () => {
    for (const level of LEVELS) {
      const names = MAZES[level].map((m) => m.landmarks.map((l) => l.landmark).sort().join())
      expect(new Set(names).size).toBe(names.length)
    }
  })
  it('sees walls and the edge', () => {
    expect(walk(maze, 0, 'down')).toBe('wall')
    expect(walk(maze, 0, 'up')).toBe('edge')
    expect(walk(maze, 0, 'right')).toBe(1)
  })
  it('only counts walls as an oops, and takes any way to the cheese', () => {
    let s = start()
    expect(press(s, 0, 'up')).toBe(s)
    expect(press(s, 0, 'down').oops).toBe(1)
    // To the right and back first, then the short way.
    for (const step of ['right', 'right', 'left', 'down', 'left', 'down']) s = press(s, 0, step)
    expect(s.oops).toBe(0)
    expect(s.status).toBe('won')
  })
})

describe('secret recipe', () => {
  it('always has wheels for exactly one recipe, not shown yet', () => {
    for (const fixer of LEVELS)
      for (const book of LEVELS)
        for (let seed = 0; seed < 300; seed++) {
          const puzzle = makePuzzle('recipe', fixer, book, seeded(seed))
          if (puzzle.kind !== 'recipe') throw new Error('wrong kind')
          const possible = RECIPES[book].filter((r) => r.every((item, i) => puzzle.wheels[i].includes(item)))
          expect(possible).toHaveLength(1)
          expect(solution(puzzle, book)).toEqual([mix(possible[0])])
          expect(mix(puzzle.wheels.map((w) => w[0]))).not.toBe(mix(possible[0]))
        }
  })
})

describe('sleepy button', () => {
  it('is tapped awake, and let go by the blanket only in the grown-up book', () => {
    const puzzle: Puzzle = {
      kind: 'sleepy',
      faces: [{ awake: true, blanket: 'star' }, { awake: false, blanket: 'heart' }],
    }
    expect(solution(puzzle, 'kid')).toEqual(['tap', '3'])
    expect(solution(puzzle, 'grownup')).toEqual(['tap', '4'])
  })
})

describe('game', () => {
  it('can be won at every level combination, for many random gizmos', () => {
    for (const fixer of LEVELS)
      for (const book of LEVELS)
        for (let seed = 0; seed < 300; seed++) {
          let s = newGame({ fixer, book, timer: null }, seeded(seed))
          expect(s.panels).toHaveLength(fixer === 'kid' ? 4 : 6)
          s.panels.forEach((p, i) => {
            expect(p.solution.every((x) => typeof x === 'string' && x !== '-1' && x !== 'undefined')).toBe(true)
            for (const input of p.solution) s = press(s, i, input)
          })
          expect(s.status).toBe('won')
          expect(s.oops).toBe(0)
        }
  })
  it('ends after three oopses and then ignores presses', () => {
    let s = kidGame()
    for (let i = 0; i < 3; i++) s = press(s, 0, 'nope')
    expect(s.status).toBe('lost')
    expect(press(s, 0, s.panels[0].solution[0])).toBe(s)
  })
  it('restarts an animal tune after a mistake', () => {
    let s = gameWith({ kind: 'echo', sign: 'sun', calls: ['frog', 'cat'] })
    s = press(s, 0, s.panels[0].solution[0])
    expect(s.panels[0].progress).toBe(1)
    expect(press(s, 0, 'nope').panels[0].progress).toBe(0)
  })
  it('never has the same puzzle twice', () => {
    for (const fixer of LEVELS)
      for (let seed = 0; seed < 50; seed++) {
        const kinds = newGame({ fixer, book: 'kid', timer: null }, seeded(seed)).panels.map((p) => p.puzzle.kind)
        expect(new Set(kinds).size).toBe(kinds.length)
      }
  })
  it('only runs out of time when a timer is set', () => {
    expect(reduce(kidGame(), { type: 'tick', seconds: 9999 }).status).toBe('playing')
    const s = reduce(kidGame(10), { type: 'tick', seconds: 4 })
    expect(s.timeLeft).toBe(6)
    expect(reduce(s, { type: 'tick', seconds: 7 }).status).toBe('lost')
  })
})
