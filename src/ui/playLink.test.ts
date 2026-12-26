import { describe, expect, it } from 'vitest'
import { parsePlayHash, playHash } from './playLink'

describe('play links', () => {
  it('carry the whole setup', () => {
    for (const fixer of ['kid', 'grownup'] as const)
      for (const book of ['kid', 'grownup'] as const)
        for (const timer of [null, 300, 150])
          expect(parsePlayHash(playHash({ fixer, book, timer }))).toEqual({ fixer, book, timer })
  })
  it('fall back to the easy choices', () => {
    expect(parsePlayHash('#/play')).toEqual({ fixer: 'kid', book: 'kid', timer: null })
    expect(parsePlayHash('#/play/x/y/-5')).toEqual({ fixer: 'kid', book: 'kid', timer: null })
  })
  it('ignore other pages', () => {
    expect(parsePlayHash('')).toBeNull()
    expect(parsePlayHash('#/manual/nl/kid')).toBeNull()
  })
})
