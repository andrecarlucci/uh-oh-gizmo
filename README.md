# Uh-Oh Gizmo

A two-player talking game for ages 8 and up. The Fixer sees a silly 3D gizmo. The Helper reads the book. Neither can
see the other's screen.

**Play:** https://andrecarlucci.github.io/uh-oh-gizmo/

**Learn to play:** https://andrecarlucci.github.io/uh-oh-gizmo/#/tutorial

## Run

```sh
pnpm install
pnpm dev     # open the "Network" address so phones and tablets on your Wi-Fi can join
pnpm test
pnpm build   # static site in dist/, works on any static host
```

## Deploy

Every push to `main` is tested, built and published to GitHub Pages by `.github/workflows/deploy.yml`. If a test
fails, the live game stays as it was.

Once per repository, before the first deploy: in Settings → Pages, set Source to "GitHub Actions". Without it, the
deploy job fails.

## Where things are

- `src/game/puzzles.ts`: puzzle rules and tables. The solver and the manual both read these.
- `src/game/mazes.ts`: the mazes, drawn as text, and how the mouse walks through them.
- `src/game/state.ts`: one round (progress, oopses, timer) as a pure reducer.
- `src/three/`: the 3D gizmo and its puzzle panels.
- `src/ui/`: home, play screen, manual and tutorial. `demo.ts` holds the gizmo on the home page and what the two players
  say about it. `gizmo.webp` is a picture of that same gizmo, shown until the 3D one has loaded: replace it if the gizmo
  changes. `practice.ts` holds the practice puzzles; the Fixer's lines in
  `src/ui/text/` describe them, so change both together.
- `src/ui/text/`: the words of the Helper's book and the tutorial in English, Dutch and Brazilian Portuguese. The
  Fixer's screens are in English.

## Add a puzzle

1. In `puzzles.ts`: add its shape to `Puzzle` and `KINDS`, then a case in `makePuzzle` and `solution`.
2. In `panels.tsx`: add a component that calls `onPress(input)`.
3. In `Manual.tsx`: add a page for both books, built from the same tables.
4. In `practice.ts`: add one to `PRACTICE`. The tutorial shows four at a time: the first four, then the last four. A
   ninth puzzle needs a change to `firstShown`.
5. In `src/ui/text/`: add its words to `BookText` and to every language. The type check lists what is missing.

## Add a language

Copy `src/ui/text/en.ts`, translate it, and add it to `TEXT` in `src/ui/text/index.ts`. The pickers find it there.
