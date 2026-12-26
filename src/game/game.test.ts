import { describe, expect, it } from 'vitest'
import { solution, WIRE_RULES, type Charm, type Level } from './puzzles'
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
    let s = kidGame()
    const i = s.panels.findIndex((p) => p.puzzle.kind === 'echo')
    s = press(s, i, s.panels[i].solution[0])
    expect(s.panels[i].progress).toBe(1)
    expect(press(s, i, 'nope').panels[i].progress).toBe(0)
  })
  it('only runs out of time when a timer is set', () => {
    expect(reduce(kidGame(), { type: 'tick', seconds: 9999 }).status).toBe('playing')
    const s = reduce(kidGame(10), { type: 'tick', seconds: 4 })
    expect(s.timeLeft).toBe(6)
    expect(reduce(s, { type: 'tick', seconds: 7 }).status).toBe('lost')
  })
})
