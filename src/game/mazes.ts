import type { Level } from './puzzles'

export const LANDMARKS = { tree: '🌳', house: '🏠', fountain: '⛲', tent: '⛺' } as const
export type Landmark = keyof typeof LANDMARKS

export const ARROWS = { left: '←', up: '↑', down: '↓', right: '→' } as const
export type Direction = keyof typeof ARROWS
const STEP: Record<Direction, { row: number; col: number }> = {
  left: { row: 0, col: -1 },
  up: { row: -1, col: 0 },
  down: { row: 1, col: 0 },
  right: { row: 0, col: 1 },
}

/** Squares are numbered in reading order, from 0 at the top left. */
export interface Maze {
  /** A drawing: squares at the odd rows and columns, and between two squares a wall, or a space to walk through. */
  walls: string[]
  /** The Fixer sees only these. No two mazes in a book have the same ones, so they tell the Helper which maze it is. */
  landmarks: { landmark: Landmark; at: number }[]
}

export const mazeSize = (maze: Maze) => (maze.walls.length - 1) / 2
/** Like on a map: A1 is the top left. */
export const columnName = (col: number) => 'ABCDE'[col]

export const MAZES: Record<Level, Maze[]> = {
  kid: [
    {
      landmarks: [{ landmark: 'tree', at: 10 }],
      walls: [
        '+-+-+-+-+',
        '|     | |',
        '+-+ + + +',
        '|       |',
        '+ +-+-+ +',
        '|   |   |',
        '+-+ +-+ +',
        '|       |',
        '+-+-+-+-+',
      ],
    },
    {
      landmarks: [{ landmark: 'house', at: 5 }],
      walls: [
        '+-+-+-+-+',
        '| |     |',
        '+ + +-+ +',
        '| |     |',
        '+ +-+ +-+',
        '|       |',
        '+-+ +-+ +',
        '|       |',
        '+-+-+-+-+',
      ],
    },
    {
      landmarks: [{ landmark: 'fountain', at: 6 }],
      walls: [
        '+-+-+-+-+',
        '|     | |',
        '+-+-+ + +',
        '|   |   |',
        '+ + +-+ +',
        '| |     |',
        '+ + + +-+',
        '|       |',
        '+-+-+-+-+',
      ],
    },
  ],
  grownup: [
    {
      landmarks: [{ landmark: 'tree', at: 6 }, { landmark: 'house', at: 18 }],
      walls: [
        '+-+-+-+-+-+',
        '|         |',
        '+ +-+ + + +',
        '| |     | |',
        '+ + +-+-+ +',
        '| |   | | |',
        '+ +-+ + + +',
        '|   | |   |',
        '+-+ + + +-+',
        '|     |   |',
        '+-+-+-+-+-+',
      ],
    },
    {
      landmarks: [{ landmark: 'tree', at: 13 }, { landmark: 'fountain', at: 16 }],
      walls: [
        '+-+-+-+-+-+',
        '| |       |',
        '+ +-+ +-+ +',
        '| |   |   |',
        '+ + +-+ + +',
        '|   |     |',
        '+-+-+-+ + +',
        '|       | |',
        '+ +-+ +-+ +',
        '|   |     |',
        '+-+-+-+-+-+',
      ],
    },
    {
      landmarks: [{ landmark: 'tree', at: 21 }, { landmark: 'tent', at: 7 }],
      walls: [
        '+-+-+-+-+-+',
        '|     |   |',
        '+ + + + + +',
        '|     | | |',
        '+ +-+-+ + +',
        '|   |   | |',
        '+-+ + +-+ +',
        '| | | |   |',
        '+ + +-+ + +',
        '|       | |',
        '+-+-+-+-+-+',
      ],
    },
    {
      landmarks: [{ landmark: 'house', at: 11 }, { landmark: 'fountain', at: 8 }],
      walls: [
        '+-+-+-+-+-+',
        '|         |',
        '+-+-+-+ + +',
        '|   |   | |',
        '+ + +-+ + +',
        '| |     | |',
        '+ +-+-+ + +',
        '|   |   | |',
        '+ + + +-+ +',
        '| |       |',
        '+-+-+-+-+-+',
      ],
    },
    {
      landmarks: [{ landmark: 'house', at: 2 }, { landmark: 'tent', at: 17 }],
      walls: [
        '+-+-+-+-+-+',
        '| |       |',
        '+ + +-+-+ +',
        '| |     | |',
        '+ + +-+ +-+',
        '|     |   |',
        '+ + +-+-+ +',
        '| | |   | |',
        '+ + + + + +',
        '|     |   |',
        '+-+-+-+-+-+',
      ],
    },
    {
      landmarks: [{ landmark: 'fountain', at: 12 }, { landmark: 'tent', at: 15 }],
      walls: [
        '+-+-+-+-+-+',
        '|     |   |',
        '+-+-+ + + +',
        '|     | | |',
        '+ +-+ +-+ +',
        '|   |     |',
        '+-+ +-+-+ +',
        '|   |     |',
        '+ +-+ +-+ +',
        '|         |',
        '+-+-+-+-+-+',
      ],
    },
  ],
}

/** The square one step away, or what is in the way. The Fixer can see the edge of the grid, but not the walls. */
export function walk(maze: Maze, from: number, direction: Direction): number | 'wall' | 'edge' {
  const size = mazeSize(maze)
  const step = STEP[direction]
  const row = Math.floor(from / size)
  const col = from % size
  const to = { row: row + step.row, col: col + step.col }
  if (to.row < 0 || to.col < 0 || to.row >= size || to.col >= size) return 'edge'
  if (maze.walls[2 * row + 1 + step.row][2 * col + 1 + step.col] !== ' ') return 'wall'
  return to.row * size + to.col
}

/** The shortest way from every square that can be reached. */
export function routesFrom(maze: Maze, from: number): Map<number, Direction[]> {
  const routes = new Map<number, Direction[]>([[from, []]])
  // A Map also visits what is added while looping, so this spreads out one step at a time.
  for (const [at, route] of routes)
    for (const direction of Object.keys(ARROWS) as Direction[]) {
      const to = walk(maze, at, direction)
      if (typeof to === 'number' && !routes.has(to)) routes.set(to, [...route, direction])
    }
  return routes
}
