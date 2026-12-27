import { QRCodeSVG } from 'qrcode.react'
import type { ReactNode } from 'react'
import { columnName, LANDMARKS, MAZES, mazeSize, type Maze } from '../game/mazes'
import {
  ACTIONS,
  ANIMALS,
  CHARMS,
  DOODLES,
  DOODLE_KID,
  DOODLE_NUMBERS,
  DOODLE_SUMS,
  ECHO_GROWNUP,
  ECHO_KID,
  EYES,
  INGREDIENTS,
  LET_GO_GROWNUP,
  LET_GO_KID,
  mix,
  MONSTER_GROWNUP,
  MONSTER_KID,
  RECIPES,
  SIGNS,
  SNACKS,
  TOPS,
  WIRE_RULES,
  type Doodle,
  type Eyes,
  type Level,
  type PuzzleKind,
  type Top,
} from '../game/puzzles'
import { BOOKS, bookHash, PAGES } from './books'
import { playUrl } from './playLink'
import { LANGS, TEXT, type BookText, type Lang } from './text'

const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T)[]

const DoodleIcon = ({ doodle }: { doodle: Doodle }) => (
  <svg className="doodle" viewBox="0 0 100 100" aria-hidden="true">
    <path d={DOODLES[doodle]} />
  </svg>
)

function MonsterIcon({ eyes, top }: { eyes?: Eyes; top?: Top }) {
  const xs = eyes ? { 1: [50], 2: [36, 64], 3: [28, 50, 72] }[eyes] : []
  return (
    <svg className="monster" viewBox="0 0 100 100" aria-hidden="true">
      {top === 'horns' && <path className="horn" d="M20 42 L22 8 L42 32 Z M80 42 L78 8 L58 32 Z" />}
      {top === 'hair' && <path className="hair" d="M34 32 L26 8 M42 30 L38 4 M50 30 V2 M58 30 L62 4 M66 32 L74 8" />}
      <ellipse className="face" cx="50" cy="62" rx="42" ry="34" />
      {top === 'bow' && <path className="bow" d="M50 26 L24 12 V40 Z M50 26 L76 12 V40 Z" />}
      {xs.map((x) => (
        <g key={x}>
          <circle cx={x} cy="56" r="10" fill="#fff" />
          <circle cx={x} cy="56" r="5" fill="#2a1d3f" />
        </g>
      ))}
      <path className="mouth" d="M42 82 Q50 76 58 82" />
    </svg>
  )
}

/** Each square is 20 wide. The names of the columns and rows match the ones on the gizmo. */
function MazeIcon({ maze }: { maze: Maze }) {
  const size = mazeSize(maze)
  const line = Array.from({ length: size }, (_, i) => i)
  const walls = maze.walls.flatMap((drawn, row) =>
    [...drawn].map((char, col) => {
      if (char === '-') return `M${(col - 1) * 10} ${row * 10} h20`
      if (char === '|') return `M${col * 10} ${(row - 1) * 10} v20`
      return ''
    }),
  )
  return (
    <svg className="maze" viewBox={`-14 -14 ${size * 20 + 17} ${size * 20 + 17}`} aria-hidden="true">
      <rect width={size * 20} height={size * 20} />
      {line.map((i) => (
        <g key={i} className="names">
          <text x={i * 20 + 10} y="-7">
            {columnName(i)}
          </text>
          <text x="-8" y={i * 20 + 10}>
            {i + 1}
          </text>
        </g>
      ))}
      {maze.landmarks.map(({ landmark, at }) => (
        <text key={landmark} x={(at % size) * 20 + 10} y={Math.floor(at / size) * 20 + 11}>
          {LANDMARKS[landmark]}
        </text>
      ))}
      <path d={walls.join(' ')} />
    </svg>
  )
}

const Answer = ({ emoji, name }: { emoji: string; name: string }) => (
  <span className="answer">
    {emoji} {name}
  </span>
)

function Page({ title, askFixer, ask, children }: { title: string; askFixer: string; ask: string; children: ReactNode }) {
  return (
    <article className="page">
      <h2>{title}</h2>
      <p className="ask">
        <b>{askFixer}</b> {ask}
      </p>
      {children}
    </article>
  )
}

/** One puzzle's page. The tutorial shows these too. */
export function BookPage({ kind, lang, level }: { kind: PuzzleKind; lang: Lang; level: Level }) {
  const kid = level === 'kid'
  const t: BookText = TEXT[lang]
  const act = (action: keyof typeof ACTIONS) => <Answer emoji={ACTIONS[action].emoji} name={t.actions[action]} />
  const beast = (animal: keyof typeof ANIMALS) => <Answer emoji={ANIMALS[animal].emoji} name={t.animals[animal]} />
  const eat = (snack: keyof typeof SNACKS) => <Answer emoji={SNACKS[snack].emoji} name={t.snacks[snack]} />
  const pages: Record<PuzzleKind, ReactNode> = {
    wires: (
      <Page title={`✂️ ${t.wires.title}`} askFixer={t.askFixer} ask={t.wires.ask}>
        <p>{t.wires.how[level]}</p>
        <ol className="rules">
          {WIRE_RULES[level].map(({ id }) => (
            <li key={id}>
              <b>{t.wires.rules[id].when}</b>
              <span>👉 {t.wires.rules[id].cut}</span>
            </li>
          ))}
        </ol>
        <p className="fine">
          {t.wires.pictures}{' '}
          {keys(CHARMS)
            .map((c) => `${CHARMS[c].emoji} ${t.charms[c]}`)
            .join('  ')}
        </p>
      </Page>
    ),
    monster: (
      <Page title={`👾 ${t.monster.title}`} askFixer={t.askFixer} ask={t.monster.ask[level]}>
        <p>{t.monster.how}</p>
        {kid ? (
          <ul className="cards three">
            {EYES.map((eyes) => (
              <li key={eyes}>
                <MonsterIcon eyes={eyes} />
                {act(MONSTER_KID[eyes])}
              </li>
            ))}
          </ul>
        ) : (
          <table>
            <thead>
              <tr>
                <td />
                {EYES.map((eyes) => (
                  <th key={eyes}>
                    <MonsterIcon eyes={eyes} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TOPS.map((top) => (
                <tr key={top}>
                  <th>
                    <MonsterIcon top={top} />
                    {t.tops[top]}
                  </th>
                  {EYES.map((eyes) => (
                    <td key={eyes}>{act(MONSTER_GROWNUP[top][eyes])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Page>
    ),
    echo: (
      <Page title={`🎶 ${t.echo.title}`} askFixer={t.askFixer} ask={t.echo.ask[level]}>
        <p>{t.echo.how}</p>
        <table>
          <thead>
            <tr>
              <th>{t.echo.lights}</th>
              {kid ? (
                <th>{t.echo.press}</th>
              ) : (
                keys(SIGNS).map((sign) => <th key={sign}>{t.echo.pressIf(SIGNS[sign])}</th>)
              )}
            </tr>
          </thead>
          <tbody>
            {keys(ANIMALS).map((animal) => (
              <tr key={animal}>
                <th>{beast(animal)}</th>
                {kid ? (
                  <td>{beast(ECHO_KID[animal])}</td>
                ) : (
                  keys(SIGNS).map((sign) => <td key={sign}>{beast(ECHO_GROWNUP[sign][animal])}</td>)
                )}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="fine">
          {kid && `${t.echo.ignoreSign} `}
          {t.echo.restart}
        </p>
      </Page>
    ),
    doodle: (
      <Page title={`✏️ ${t.doodle.title}`} askFixer={t.askFixer} ask={t.doodle.ask[level]}>
        <p>{t.doodle.how[level]}</p>
        <ul className="cards four">
          {keys(DOODLES).map((doodle) => (
            <li key={doodle}>
              <DoodleIcon doodle={doodle} />
              {kid ? eat(DOODLE_KID[doodle]) : <span className="number">{DOODLE_NUMBERS[doodle]}</span>}
            </li>
          ))}
        </ul>
        {!kid && (
          <ul className="sums">
            {Object.entries(DOODLE_SUMS).map(([sum, snack]) => (
              <li key={sum}>
                <b>{sum}</b> {eat(snack)}
              </li>
            ))}
          </ul>
        )}
      </Page>
    ),
    maze: (
      <Page title={`🐭 ${t.maze.title}`} askFixer={t.askFixer} ask={t.maze.ask[level]}>
        <p>{t.maze.how[level]}</p>
        <ul className="cards mazes">
          {MAZES[level].map((maze) => (
            <li key={maze.landmarks.map((l) => l.landmark).join('-')}>
              <MazeIcon maze={maze} />
              <span className="answer">{maze.landmarks.map((l) => t.landmarks[l.landmark]).join(' + ')}</span>
            </li>
          ))}
        </ul>
        <p className="fine">{t.maze.bump}</p>
      </Page>
    ),
    recipe: (
      <Page title={`🥣 ${t.recipe.title}`} askFixer={t.askFixer} ask={t.recipe.ask[level]}>
        <p>{t.recipe.how}</p>
        <ul className="cards three recipes">
          {RECIPES[level].map((recipe) => (
            <li key={mix(recipe)} className="recipe">
              {recipe.map((item) => INGREDIENTS[item].emoji).join(' ')}
            </li>
          ))}
        </ul>
        <p className="fine">
          {keys(INGREDIENTS)
            .map((item) => `${INGREDIENTS[item].emoji} ${t.ingredients[item]}`)
            .join('  ')}
        </p>
      </Page>
    ),
    sleepy: (
      <Page title={`😴 ${t.sleepy.title}`} askFixer={t.askFixer} ask={t.sleepy.ask[level]}>
        <ul className="rules">
          <li>
            <b>{t.sleepy.awake.when}</b>
            <span>👉 {t.sleepy.awake.act}</span>
          </li>
          <li>
            <b>{t.sleepy.asleep.when}</b>
            <span>👉 {t.sleepy.asleep.act[level]}</span>
            {kid && <span>👉 {t.sleepy.letGo(LET_GO_KID)}.</span>}
          </li>
        </ul>
        {!kid && (
          <ul className="sums">
            {keys(CHARMS).map((charm) => (
              <li key={charm}>
                {CHARMS[charm].emoji} {t.charms[charm]}: <b>{t.sleepy.letGo(LET_GO_GROWNUP[charm])}</b>
              </li>
            ))}
          </ul>
        )}
        <p className="fine">
          {kid && `${t.sleepy.ignoreBlanket} `}
          {t.sleepy.again}
        </p>
      </Page>
    ),
  }
  return pages[kind]
}

export function Manual({ lang, level }: { lang: Lang; level: Level }) {
  const book = BOOKS[level]
  const other = level === 'kid' ? 'grownup' : 'kid'
  const t: BookText = TEXT[lang]
  return (
    <main className={`manual ${level}`} lang={lang}>
      <header style={{ background: book.color }}>
        <nav className="languages no-print" aria-label={t.pickLanguage}>
          {LANGS.map((l) => (
            <a key={l} href={bookHash(l, level)} lang={l} aria-current={l === lang ? 'page' : undefined}>
              {TEXT[l].language}
            </a>
          ))}
        </nav>
        <h1>
          {book.emoji} {t.heading(t.books[level])}
        </h1>
        <p>{t.intro}</p>
        {/* The easy gizmo goes with the easy book. Anyone who wants another mix can leave the game and change it. */}
        <figure className="scan">
          <QRCodeSVG value={playUrl({ fixer: level, book: level, timer: null })} size={110} marginSize={2} />
          <figcaption>🔧 {t.scan}</figcaption>
        </figure>
        <p className="no-print">
          <button className="plain" onClick={() => window.print()}>
            🖨️ {t.print}
          </button>{' '}
          <a href={bookHash(lang, other)}>
            {t.wrongBook(t.books[other])} {BOOKS[other].emoji}
          </a>
        </p>
      </header>
      {PAGES.map((kinds, i) => (
        <div key={i} className="sheet">
          {kinds.map((kind) => (
            <BookPage key={kind} kind={kind} lang={lang} level={level} />
          ))}
        </div>
      ))}
    </main>
  )
}
