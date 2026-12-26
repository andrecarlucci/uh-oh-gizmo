import type { ReactNode } from 'react'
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
  MONSTER_GROWNUP,
  MONSTER_KID,
  SIGNS,
  SNACKS,
  TOPS,
  WIRE_RULES,
  type Action,
  type Animal,
  type Doodle,
  type Eyes,
  type Level,
  type Snack,
  type Top,
} from '../game/puzzles'
import { BOOKS, bookHash } from './books'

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

const Do = ({ action }: { action: Action }) => (
  <span className="answer">
    {ACTIONS[action].emoji} {ACTIONS[action].name}
  </span>
)
const Eat = ({ snack }: { snack: Snack }) => (
  <span className="answer">
    {SNACKS[snack].emoji} {SNACKS[snack].name}
  </span>
)
const Beast = ({ animal }: { animal: Animal }) => (
  <span className="answer">
    {ANIMALS[animal].emoji} {ANIMALS[animal].name}
  </span>
)

function Page({ title, ask, children }: { title: string; ask: string; children: ReactNode }) {
  return (
    <article className="page">
      <h2>{title}</h2>
      <p className="ask">
        <b>Ask the Fixer:</b> {ask}
      </p>
      {children}
    </article>
  )
}

export function Manual({ level }: { level: Level }) {
  const kid = level === 'kid'
  const book = BOOKS[level]
  const other = kid ? 'grownup' : 'kid'
  return (
    <main className="manual">
      <header style={{ background: book.color }}>
        <h1>
          {book.emoji} The {book.name}
        </h1>
        <p>You are the Helper. Read this, ask questions, and tell the Fixer what to do. Three oopses and it goes SPLAT!</p>
        <p className="no-print">
          <button className="plain" onClick={() => window.print()}>
            🖨️ Print
          </button>{' '}
          <a href={bookHash(other)}>
            Wrong book? Open the {BOOKS[other].name} {BOOKS[other].emoji}
          </a>
        </p>
      </header>

      <Page title="✂️ Wires" ask="“Which pictures are on the wires, from top to bottom?”">
        <p>{kid ? 'Cut just one wire.' : 'Cut just one wire. Go down the list and stop at the first yes.'}</p>
        <ol className="rules">
          {WIRE_RULES[level].map((rule) => (
            <li key={rule.when}>
              <b>{rule.when}</b>
              <span>👉 {rule.cut}</span>
            </li>
          ))}
        </ol>
        <p className="fine">
          The pictures:{' '}
          {keys(CHARMS)
            .map((c) => `${CHARMS[c].emoji} ${CHARMS[c].name}`)
            .join('  ')}
        </p>
      </Page>

      <Page
        title="👾 Moody monsters"
        ask={kid ? '“How many eyes does it have?”' : '“How many eyes, and what is on its head?”'}
      >
        <p>Another monster pops up after each right answer. Its color does not matter.</p>
        {kid ? (
          <ul className="cards three">
            {EYES.map((eyes) => (
              <li key={eyes}>
                <MonsterIcon eyes={eyes} />
                <Do action={MONSTER_KID[eyes]} />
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
                    {top}
                  </th>
                  {EYES.map((eyes) => (
                    <td key={eyes}>
                      <Do action={MONSTER_GROWNUP[top][eyes]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Page>

      <Page
        title="🎶 Mixed-up animals"
        ask={
          kid
            ? '“Press ▶. Which animals light up, in order?”'
            : '“Is there a ☀️ or a 🌙? Press ▶. Which animals light up, in order?”'
        }
      >
        <p>The animals are mixed up! Swap each one, then press the new ones in the same order.</p>
        <table>
          <thead>
            <tr>
              <th>It lights up</th>
              {kid ? (
                <th>Press</th>
              ) : (
                keys(SIGNS).map((sign) => <th key={sign}>Press if {SIGNS[sign]}</th>)
              )}
            </tr>
          </thead>
          <tbody>
            {keys(ANIMALS).map((animal) => (
              <tr key={animal}>
                <th>
                  <Beast animal={animal} />
                </th>
                {kid ? (
                  <td>
                    <Beast animal={ECHO_KID[animal]} />
                  </td>
                ) : (
                  keys(SIGNS).map((sign) => (
                    <td key={sign}>
                      <Beast animal={ECHO_GROWNUP[sign][animal]} />
                    </td>
                  ))
                )}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="fine">{kid && "Ignore the ☀️ or 🌙. "}Oops? The tune starts again from the first animal.</p>
      </Page>

      <Page title="✏️ Doodles" ask={kid ? '“What does the doodle look like?”' : '“What do the two doodles look like?”'}>
        <p>
          {kid
            ? 'Find the same doodle here, then press its snack.'
            : 'Find both doodles, add their numbers together, then press the snack for the total.'}
        </p>
        <ul className="cards four">
          {keys(DOODLES).map((doodle) => (
            <li key={doodle}>
              <DoodleIcon doodle={doodle} />
              {kid ? <Eat snack={DOODLE_KID[doodle]} /> : <span className="number">{DOODLE_NUMBERS[doodle]}</span>}
            </li>
          ))}
        </ul>
        {!kid && (
          <ul className="sums">
            {Object.entries(DOODLE_SUMS).map(([sum, snack]) => (
              <li key={sum}>
                <b>{sum}</b> <Eat snack={snack} />
              </li>
            ))}
          </ul>
        )}
      </Page>
    </main>
  )
}
