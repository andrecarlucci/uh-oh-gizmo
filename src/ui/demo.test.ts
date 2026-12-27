import { expect, test } from 'vitest'
import { ACTIONS, ANIMALS, CHARMS, SNACKS } from '../game/puzzles'
import { isSolved, reduce } from '../game/state'
import { demoGame, talkAbout } from './demo'

test('doing what the Helper says fixes the gizmo on the home page', () => {
  const pictures: Record<string, { emoji: string }> = { ...ACTIONS, ...ANIMALS, ...SNACKS }
  let game = demoGame()
  while (game.status === 'playing') {
    const panel = game.panels.findIndex((p) => !isSolved(p))
    const { puzzle, solution, progress } = game.panels[panel]
    const input = solution[progress]
    const { emoji } = puzzle.kind === 'wires' ? CHARMS[puzzle.wires[Number(input)]] : pictures[input]
    expect(talkAbout(game).helper).toContain(emoji)
    game = reduce(game, { type: 'press', panel, input })
  }
  expect(game.status).toBe('won')
})
