/**
 * Puzzle rules. No 3D and no React here.
 * The manual page renders these same tables, so the book can never disagree with the gizmo.
 */

export type Level = 'kid' | 'grownup'
export type Rng = () => number

// ---------- Wires ----------

export const CHARMS = {
  heart: { emoji: '❤️', name: 'heart', color: '#ef476f' },
  drop: { emoji: '💧', name: 'drop', color: '#2f9be8' },
  star: { emoji: '⭐', name: 'star', color: '#ffc21a' },
  clover: { emoji: '🍀', name: 'clover', color: '#3aaf5c' },
  moon: { emoji: '🌙', name: 'moon', color: '#8b5cf6' },
} as const
export type Charm = keyof typeof CHARMS

interface WireRule {
  when: string
  cut: string
  test: (wires: Charm[]) => boolean
  pick: (wires: Charm[]) => number
}

const count = (wires: Charm[], charm: Charm) => wires.filter((w) => w === charm).length

/** Checked in order: the first rule that is true wins. The last rule is always true. */
export const WIRE_RULES: Record<Level, WireRule[]> = {
  kid: [
    {
      when: 'Is there a ⭐ wire?',
      cut: 'Cut the ⭐ wire. (Two stars? Cut the higher one.)',
      test: (w) => w.includes('star'),
      pick: (w) => w.indexOf('star'),
    },
    { when: 'No ⭐ at all?', cut: 'Cut the bottom wire.', test: () => true, pick: (w) => w.length - 1 },
  ],
  grownup: [
    {
      when: 'Two or more ❤️ wires?',
      cut: 'Cut the lowest ❤️ wire.',
      test: (w) => count(w, 'heart') >= 2,
      pick: (w) => w.lastIndexOf('heart'),
    },
    {
      when: 'Otherwise, no 💧 wires at all?',
      cut: 'Cut the second wire from the top.',
      test: (w) => !w.includes('drop'),
      pick: () => 1,
    },
    {
      when: 'Otherwise, is the bottom wire ⭐?',
      cut: 'Cut the top wire.',
      test: (w) => w[w.length - 1] === 'star',
      pick: () => 0,
    },
    {
      when: 'None of those?',
      cut: 'Cut the lowest 💧 wire.',
      test: () => true,
      pick: (w) => w.lastIndexOf('drop'),
    },
  ],
}

// ---------- Monsters ----------

export const ACTIONS = {
  feed: { emoji: '🍪', name: 'Feed it' },
  tickle: { emoji: '🪶', name: 'Tickle it' },
  sing: { emoji: '🎵', name: 'Sing to it' },
} as const
export type Action = keyof typeof ACTIONS

export const TOPS = ['horns', 'hair', 'bow'] as const
export type Top = (typeof TOPS)[number]
export const EYES = [1, 2, 3] as const
export type Eyes = (typeof EYES)[number]
export interface Monster {
  eyes: Eyes
  top: Top
}

export const MONSTER_KID: Record<Eyes, Action> = { 1: 'feed', 2: 'tickle', 3: 'sing' }
export const MONSTER_GROWNUP: Record<Top, Record<Eyes, Action>> = {
  horns: { 1: 'sing', 2: 'feed', 3: 'tickle' },
  hair: { 1: 'tickle', 2: 'sing', 3: 'sing' },
  bow: { 1: 'feed', 2: 'tickle', 3: 'feed' },
}

// ---------- Animal echo ----------

export const ANIMALS = {
  frog: { emoji: '🐸', name: 'Frog', color: '#7bd389', note: 262 },
  cat: { emoji: '🐱', name: 'Cat', color: '#ffb35c', note: 392 },
  duck: { emoji: '🦆', name: 'Duck', color: '#7cc6fe', note: 523 },
  cow: { emoji: '🐮', name: 'Cow', color: '#f7a1c4', note: 175 },
} as const
export type Animal = keyof typeof ANIMALS

export const SIGNS = { sun: '☀️', moon: '🌙' } as const
export type Sign = keyof typeof SIGNS

export const ECHO_KID: Record<Animal, Animal> = { frog: 'cat', cat: 'duck', duck: 'cow', cow: 'frog' }
export const ECHO_GROWNUP: Record<Sign, Record<Animal, Animal>> = {
  sun: { frog: 'duck', cat: 'cat', duck: 'cow', cow: 'frog' },
  moon: { frog: 'cow', cat: 'frog', duck: 'duck', cow: 'cat' },
}

// ---------- Doodles ----------

export const SNACKS = {
  pizza: { emoji: '🍕', name: 'Pizza' },
  banana: { emoji: '🍌', name: 'Banana' },
  cheese: { emoji: '🧀', name: 'Cheese' },
  donut: { emoji: '🍩', name: 'Donut' },
} as const
export type Snack = keyof typeof SNACKS

/** SVG stroke paths in a 100 x 100 box. Deliberately nameless in the UI: describing them is the game. */
export const DOODLES = {
  spiral: 'M50 50 a8 8 0 0 1 16 0 a16 16 0 0 1 -32 0 a24 24 0 0 1 48 0 a32 32 0 0 1 -64 0',
  zigzag: 'M15 70 L32 40 L50 70 L68 40 L85 70 M50 12 a8 8 0 1 0 .1 0',
  umbrella: 'M15 50 a35 35 0 0 1 70 0 Z M50 50 V80 a9 9 0 0 1 -18 0',
  fish: 'M12 50 Q40 12 70 50 Q40 88 12 50 M70 50 L90 30 V70 Z M32 42 a3 3 0 1 0 .1 0',
  key: 'M50 12 a18 18 0 1 0 .1 0 M50 48 V90 M50 70 H66 M50 86 H66',
  cactus: 'M42 88 V22 a8 8 0 0 1 16 0 V88 M42 62 H24 V42 M58 54 H76 V34 M28 88 H72',
  ufo: 'M15 52 a35 13 0 1 0 70 0 a35 13 0 1 0 -70 0 M32 41 a18 18 0 0 1 36 0 M30 74 L24 90 M50 76 V92 M70 74 L76 90',
  ghost: 'M25 88 V42 a25 25 0 0 1 50 0 V88 L62 76 L50 88 L38 76 Z M40 42 a3 3 0 1 0 .1 0 M60 42 a3 3 0 1 0 .1 0',
} as const
export type Doodle = keyof typeof DOODLES

export const DOODLE_KID: Record<Doodle, Snack> = {
  spiral: 'donut',
  zigzag: 'cheese',
  umbrella: 'pizza',
  fish: 'banana',
  key: 'cheese',
  cactus: 'donut',
  ufo: 'banana',
  ghost: 'pizza',
}
export const DOODLE_NUMBERS: Record<Doodle, number> = {
  spiral: 3,
  zigzag: 1,
  umbrella: 4,
  fish: 2,
  key: 4,
  cactus: 1,
  ufo: 3,
  ghost: 2,
}
export const DOODLE_SUMS: Record<number, Snack> = {
  2: 'cheese',
  3: 'pizza',
  4: 'donut',
  5: 'banana',
  6: 'cheese',
  7: 'pizza',
  8: 'donut',
}

// ---------- Puzzles ----------

export type Puzzle =
  | { kind: 'wires'; wires: Charm[] }
  | { kind: 'monster'; monsters: Monster[] }
  | { kind: 'echo'; sign: Sign; calls: Animal[] }
  | { kind: 'doodle'; doodles: Doodle[] }
export type PuzzleKind = Puzzle['kind']
export const KINDS: PuzzleKind[] = ['wires', 'monster', 'echo', 'doodle']

const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T)[]
const pickOne = <T>(items: readonly T[], rng: Rng): T => items[Math.floor(rng() * items.length)]
const times = <T>(n: number, make: () => T): T[] => Array.from({ length: n }, make)

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** `fixer` sets how much there is to do on the gizmo; `book` sets how tricky the rules are. */
export function makePuzzle(kind: PuzzleKind, fixer: Level, book: Level, rng: Rng): Puzzle {
  const kid = fixer === 'kid'
  switch (kind) {
    case 'wires': {
      const charms = keys(CHARMS)
      return { kind, wires: kid ? shuffle(charms, rng).slice(0, 3) : times(5, () => pickOne(charms, rng)) }
    }
    case 'monster':
      return { kind, monsters: times(kid ? 2 : 3, () => ({ eyes: pickOne(EYES, rng), top: pickOne(TOPS, rng) })) }
    case 'echo':
      return { kind, sign: pickOne(keys(SIGNS), rng), calls: times(kid ? 3 : 5, () => pickOne(keys(ANIMALS), rng)) }
    case 'doodle':
      return { kind, doodles: shuffle(keys(DOODLES), rng).slice(0, book === 'kid' ? 1 : 2) }
  }
}

/** Every puzzle comes down to the list of presses that solves it. */
export function solution(puzzle: Puzzle, book: Level): string[] {
  switch (puzzle.kind) {
    case 'wires':
      return [String(WIRE_RULES[book].find((r) => r.test(puzzle.wires))!.pick(puzzle.wires))]
    case 'monster':
      return puzzle.monsters.map((m) => (book === 'kid' ? MONSTER_KID[m.eyes] : MONSTER_GROWNUP[m.top][m.eyes]))
    case 'echo': {
      const table = book === 'kid' ? ECHO_KID : ECHO_GROWNUP[puzzle.sign]
      return puzzle.calls.map((c) => table[c])
    }
    case 'doodle':
      return book === 'kid'
        ? puzzle.doodles.map((d) => DOODLE_KID[d])
        : [DOODLE_SUMS[puzzle.doodles.reduce((sum, d) => sum + DOODLE_NUMBERS[d], 0)]]
  }
}
