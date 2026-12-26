# Uh-Oh Gizmo

A two-player talking game for ages 8 and up. The Fixer sees a silly 3D gizmo. The Helper reads the book. Neither can
see the other's screen.

## Run

```sh
pnpm install
pnpm dev     # open the "Network" address so phones and tablets on your Wi-Fi can join
pnpm test
pnpm build   # static site in dist/, works on any static host
```

## Where things are

- `src/game/puzzles.ts`: puzzle rules and tables. The solver and the manual both read these.
- `src/game/state.ts`: one round (progress, oopses, timer) as a pure reducer.
- `src/three/`: the 3D gizmo and its puzzle panels.
- `src/ui/`: home, play screen and manual.

## Add a puzzle

1. In `puzzles.ts`: add its shape to `Puzzle` and `KINDS`, then a case in `makePuzzle` and `solution`.
2. In `panels.tsx`: add a component that calls `onPress(input)`.
3. In `Manual.tsx`: add a page for both books, built from the same tables.
