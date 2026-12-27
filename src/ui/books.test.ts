import { describe, expect, it } from 'vitest'
import { KINDS } from '../game/puzzles'
import { bookHash, PAGES, parseBookHash } from './books'
import { detectLang, LANGS } from './text'

it('has every puzzle on one of the printed pages', () => {
  expect(PAGES.flat().sort()).toEqual([...KINDS].sort())
})

describe('book links', () => {
  it('open the language and book they name, whatever the reader prefers', () => {
    for (const lang of LANGS)
      for (const level of ['kid', 'grownup'] as const)
        expect(parseBookHash(bookHash(lang, level), ['en', 'nl'])).toEqual({ lang, level })
  })
  it('without a language use the reader’s own', () => {
    expect(parseBookHash('#/manual/grownup', ['nl-BE'])).toEqual({ lang: 'nl', level: 'grownup' })
    expect(parseBookHash('#/manual', ['fr'])).toEqual({ lang: 'en', level: 'kid' })
  })
  it('ignore other pages', () => {
    expect(parseBookHash('', ['nl'])).toBeNull()
  })
})

describe('detectLang', () => {
  it('takes the first language we have', () => {
    expect(detectLang(['fr-FR', 'pt-PT', 'en'])).toBe('pt-BR')
    expect(detectLang(['en-GB', 'nl'])).toBe('en')
    expect(detectLang([])).toBe('en')
  })
})
