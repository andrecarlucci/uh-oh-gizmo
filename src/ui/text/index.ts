import type { Action, Animal, Charm, Level, Snack, Top, WireRuleId } from '../../game/puzzles'
import { en } from './en'
import { nl } from './nl'
import { ptBR } from './pt-BR'

/** Every word in the Helper's book. A missing translation fails the type check. */
export interface BookText {
  /** The language's own name, for the picker. */
  language: string
  pickLanguage: string
  books: Record<Level, string>
  heading: (book: string) => string
  intro: string
  print: string
  wrongBook: (other: string) => string
  askFixer: string
  charms: Record<Charm, string>
  actions: Record<Action, string>
  tops: Record<Top, string>
  animals: Record<Animal, string>
  snacks: Record<Snack, string>
  wires: {
    title: string
    ask: string
    how: Record<Level, string>
    rules: Record<WireRuleId, { when: string; cut: string }>
    pictures: string
  }
  monster: { title: string; ask: Record<Level, string>; how: string }
  echo: {
    title: string
    ask: Record<Level, string>
    how: string
    lights: string
    press: string
    pressIf: (sign: string) => string
    ignoreSign: string
    restart: string
  }
  doodle: { title: string; ask: Record<Level, string>; how: Record<Level, string> }
}

export const TEXT = { en, nl, 'pt-BR': ptBR } satisfies Record<string, BookText>
export type Lang = keyof typeof TEXT
export const LANGS = Object.keys(TEXT) as Lang[]

/** The first of the reader's preferred languages that we have, or English. Any Dutch or Portuguese will do. */
export function detectLang(preferred: readonly string[]): Lang {
  const base = (tag: string) => tag.toLowerCase().split('-')[0]
  for (const tag of preferred) {
    const found = LANGS.find((lang) => base(lang) === base(tag))
    if (found) return found
  }
  return 'en'
}
