import type { Action, Animal, Charm, Level, PuzzleKind, Snack, Top, WireRuleId } from '../../game/puzzles'
import { en } from './en'
import { nl } from './nl'
import { ptBR } from './pt-BR'

/** Every word in the Helper's book and the tutorial. A missing translation fails the type check. */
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
  tutorial: {
    title: string
    leave: string
    back: string
    next: string
    skip: string
    start: string
    play: string
    fixer: string
    helper: string
    fixerSees: string
    helperSees: string
    intro: { title: string; points: string[] }
    /** What the Fixer says about the gizmo in `ui/practice.ts`. A new line follows each right answer. */
    fixerSays: Record<PuzzleKind, string[]>
    todo: Record<PuzzleKind, string>
    solved: string
    oops: string
    end: { title: string; points: string[] }
  }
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
