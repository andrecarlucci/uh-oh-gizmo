/**
 * Puzzle rules. No 3D and no React here.
 * The manual page renders these same tables, so the book can never disagree with the gizmo.
 */

import { MAZES, routesFrom, type Maze } from './mazes'

export type Level = 'kid' | 'grownup'
export type Rng = () => number

// ---------- Wires ----------

export const CHARMS = {
  heart: { emoji: '❤️', color: '#ef476f' },
  drop: { emoji: '💧', color: '#2f9be8' },
  star: { emoji: '⭐', color: '#ffc21a' },
  clover: { emoji: '🍀', color: '#3aaf5c' },
  moon: { emoji: '🌙', color: '#8b5cf6' },
} as const
export type Charm = keyof typeof CHARMS

export type WireRuleId = 'anyStar' | 'noStar' | 'manyHearts' | 'noDrop' | 'starLast' | 'otherwise'

/** The words for each rule are in `ui/text`, by id. Change what a rule does and its text must change in every language. */
interface WireRule {
  id: WireRuleId
  test: (wires: Charm[]) => boolean
  pick: (wires: Charm[]) => number
}

const count = (wires: Charm[], charm: Charm) => wires.filter((w) => w === charm).length

/** Checked in order: the first rule that is true wins. The last rule is always true. */
export const WIRE_RULES: Record<Level, WireRule[]> = {
  kid: [
    { id: 'anyStar', test: (w) => w.includes('star'), pick: (w) => w.indexOf('star') },
    { id: 'noStar', test: () => true, pick: (w) => w.length - 1 },
  ],
  grownup: [
    { id: 'manyHearts', test: (w) => count(w, 'heart') >= 2, pick: (w) => w.lastIndexOf('heart') },
    { id: 'noDrop', test: (w) => !w.includes('drop'), pick: () => 1 },
    { id: 'starLast', test: (w) => w[w.length - 1] === 'star', pick: () => 0 },
    { id: 'otherwise', test: () => true, pick: (w) => w.lastIndexOf('drop') },
  ],
}

// ---------- Monsters ----------

export const ACTIONS = {
  feed: { emoji: '🍪' },
  tickle: { emoji: '🪶' },
  sing: { emoji: '🎵' },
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
  frog: { emoji: '🐸', color: '#7bd389', note: 262 },
  cat: { emoji: '🐱', color: '#ffb35c', note: 392 },
  duck: { emoji: '🦆', color: '#7cc6fe', note: 523 },
  cow: { emoji: '🐮', color: '#f7a1c4', note: 175 },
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
  pizza: { emoji: '🍕' },
  banana: { emoji: '🍌' },
  cheese: { emoji: '🧀' },
  donut: { emoji: '🍩' },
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

// ---------- Secret recipe ----------

export const INGREDIENTS = {
  mushroom: { emoji: '🍄' },
  lemon: { emoji: '🍋' },
  sock: { emoji: '🧦' },
  snail: { emoji: '🐌' },
  pepper: { emoji: '🌶️' },
  egg: { emoji: '🥚' },
  bone: { emoji: '🦴' },
  carrot: { emoji: '🥕' },
} as const
export type Ingredient = keyof typeof INGREDIENTS

/** One ingredient for each wheel, from left to right. */
export type Recipe = readonly [Ingredient, Ingredient, Ingredient]
export const RECIPES: Record<Level, Recipe[]> = {
  kid: [
    ['mushroom', 'sock', 'lemon'],
    ['egg', 'snail', 'carrot'],
    ['bone', 'lemon', 'pepper'],
    ['sock', 'carrot', 'egg'],
    ['snail', 'bone', 'mushroom'],
    ['pepper', 'egg', 'bone'],
  ],
  // Many start the same, so the first wheel is never enough.
  grownup: [
    ['mushroom', 'sock', 'lemon'],
    ['mushroom', 'sock', 'egg'],
    ['mushroom', 'snail', 'lemon'],
    ['mushroom', 'bone', 'carrot'],
    ['sock', 'snail', 'pepper'],
    ['sock', 'snail', 'egg'],
    ['sock', 'lemon', 'pepper'],
    ['sock', 'mushroom', 'carrot'],
    ['lemon', 'bone', 'pepper'],
    ['lemon', 'bone', 'egg'],
    ['lemon', 'sock', 'carrot'],
    ['snail', 'mushroom', 'lemon'],
    ['snail', 'mushroom', 'egg'],
    ['snail', 'bone', 'lemon'],
    ['snail', 'carrot', 'pepper'],
  ],
}
/** What the Fixer presses: everything on the wheels at once. */
export const mix = (recipe: readonly Ingredient[]) => recipe.join('-')

// ---------- Sleepy button ----------

export interface Face {
  awake: boolean
  /** Only shows while the button is held. */
  blanket: Charm
}
export const TAP = 'tap'
/** While the button is held it counts up to this, over and over. */
export const COUNT_TO = 5
export const LET_GO_KID = 3
export const LET_GO_GROWNUP: Record<Charm, number> = { heart: 4, drop: 1, star: 5, clover: 2, moon: 3 }

// ---------- Puzzles ----------

export type Puzzle =
  | { kind: 'wires'; wires: Charm[] }
  | { kind: 'monster'; monsters: Monster[] }
  | { kind: 'echo'; sign: Sign; calls: Animal[] }
  | { kind: 'doodle'; doodles: Doodle[] }
  | { kind: 'maze'; maze: Maze; mouse: number; cheese: number }
  | { kind: 'recipe'; wheels: Ingredient[][] }
  | { kind: 'sleepy'; faces: Face[] }
export type PuzzleKind = Puzzle['kind']
export const KINDS: PuzzleKind[] = ['wires', 'monster', 'echo', 'doodle', 'maze', 'recipe', 'sleepy']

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

const canMix = (wheels: Ingredient[][], recipe: Recipe) => recipe.every((item, i) => wheels[i].includes(item))

/** Wheels that can make exactly one recipe in the book, and do not show it yet. */
function makeWheels(choices: number, book: Level, rng: Rng): Ingredient[][] {
  for (;;) {
    const target = pickOne(RECIPES[book], rng)
    const wheels = target.map((item) => {
      const others = shuffle(keys(INGREDIENTS).filter((other) => other !== item), rng)
      return shuffle([item, ...others.slice(0, choices - 1)], rng)
    })
    const makeable = RECIPES[book].filter((recipe) => canMix(wheels, recipe))
    if (makeable.length === 1 && mix(wheels.map((wheel) => wheel[0])) !== mix(target)) return wheels
  }
}

/** The mouse, the cheese and the landmarks all get their own square. */
function makeMaze(fixer: Level, book: Level, rng: Rng): Puzzle {
  const maze = pickOne(MAZES[book], rng)
  const taken = maze.landmarks.map((l) => l.at)
  const [least, most] = fixer === 'kid' ? [3, 5] : [6, 9]
  const starts = [...routesFrom(maze, 0).keys()].filter((at) => !taken.includes(at))
  const options = starts.flatMap((mouse) =>
    [...routesFrom(maze, mouse)]
      .filter(([cheese, route]) => !taken.includes(cheese) && route.length >= least && route.length <= most)
      .map(([cheese]) => ({ mouse, cheese })),
  )
  return { kind: 'maze', maze, ...pickOne(options, rng) }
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
    case 'maze':
      return makeMaze(fixer, book, rng)
    case 'recipe':
      return { kind, wheels: makeWheels(kid ? 3 : 4, book, rng) }
    case 'sleepy': {
      // Always at least one of each, so nobody gets away with only tapping.
      const awake = shuffle(kid ? [true, false] : [true, false, rng() < 0.5], rng)
      return { kind, faces: awake.map((a) => ({ awake: a, blanket: pickOne(keys(CHARMS), rng) })) }
    }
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
    case 'maze':
      // The shortest way. Other ways are fine too: `reduce` works this out again after every step.
      return routesFrom(puzzle.maze, puzzle.mouse).get(puzzle.cheese)!
    case 'recipe':
      return [mix(RECIPES[book].find((recipe) => canMix(puzzle.wheels, recipe))!)]
    case 'sleepy':
      return puzzle.faces.map((f) => (f.awake ? TAP : String(book === 'kid' ? LET_GO_KID : LET_GO_GROWNUP[f.blanket])))
  }
}
