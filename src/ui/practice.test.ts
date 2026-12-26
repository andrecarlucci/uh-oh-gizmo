import { describe, expect, it } from 'vitest'
import { KINDS } from '../game/puzzles'
import { LANGS, TEXT } from './text'
import { firstShown, parseTutorialHash, PRACTICE, practiceGame, practicePress, tutorialHash } from './practice'

describe('tutorial links', () => {
  it('open the language they name, or the reader’s own', () => {
    for (const lang of LANGS) expect(parseTutorialHash(tutorialHash(lang), ['en'])).toEqual({ lang })
    expect(parseTutorialHash('#/tutorial', ['nl-BE'])).toEqual({ lang: 'nl' })
  })
  it('ignore other pages', () => {
    expect(parseTutorialHash('#/manual/en/kid', ['en'])).toBeNull()
    expect(parseTutorialHash('', ['en'])).toBeNull()
  })
})

describe('practice', () => {
  it('teaches every kind of puzzle', () => {
    expect(PRACTICE.map((p) => p.kind).sort()).toEqual([...KINDS].sort())
  })
  it('has a Fixer line for every monster and every button, in every language', () => {
    const { monsters } = PRACTICE.find((p) => p.kind === 'monster')!
    const { faces } = PRACTICE.find((p) => p.kind === 'sleepy')!
    for (const lang of LANGS) {
      expect(TEXT[lang].tutorial.fixerSays.monster).toHaveLength(monsters.length)
      expect(TEXT[lang].tutorial.fixerSays.sleepy).toHaveLength(faces.length)
    }
  })
  it('always shows four puzzles, with the current one among them', () => {
    PRACTICE.forEach((_, active) => {
      const spot = active - firstShown(active)
      expect(spot).toBeGreaterThanOrEqual(0)
      expect(spot).toBeLessThan(4)
      expect(PRACTICE.slice(firstShown(active)).length).toBeGreaterThanOrEqual(4)
    })
  })
  it('forgives any number of oopses and can still be won', () => {
    let s = practiceGame()
    for (let i = 0; i < 5; i++) s = practicePress(s, { panel: 0, input: 'nope' })
    expect(s.status).toBe('playing')
    expect(s.event.type).toBe('oops')
    s.panels.forEach((p, panel) => {
      for (const input of p.solution) s = practicePress(s, { panel, input })
    })
    expect(s.status).toBe('won')
  })
})
