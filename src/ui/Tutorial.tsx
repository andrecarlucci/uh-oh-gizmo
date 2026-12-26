import { useEffect, useReducer, useRef, useState } from 'react'
import { sounds, unlockAudio } from '../audio'
import { isSolved } from '../game/state'
import { GizmoScene } from '../three/GizmoScene'
import { BOOKS } from './books'
import { BookPage } from './Manual'
import { LANGS, TEXT, type BookText, type Lang } from './text'
import { firstShown, PRACTICE, practiceGame, practicePress, tutorialHash } from './practice'

/** Step 0 explains the roles, then one step per puzzle, then how to start a real game. */
const LAST = PRACTICE.length + 1

/** A practice round where one person sees both sides: the real gizmo and the real book, one puzzle at a time. */
export function Tutorial({ lang }: { lang: Lang }) {
  const t: BookText = TEXT[lang]
  const words = t.tutorial
  const [game, press] = useReducer(practicePress, undefined, practiceGame)
  const [step, setStep] = useState(0)
  const top = useRef<HTMLElement>(null)
  const { event } = game

  useEffect(() => {
    if (event.type !== 'start') sounds[event.type]()
  }, [event.id, event.type])

  const go = (to: number) => {
    unlockAudio()
    setStep(to)
    top.current?.scrollIntoView()
  }

  const active = step - 1
  const first = firstShown(active)
  const panel = game.panels[active]
  const solved = panel !== undefined && isSolved(panel)
  const list = step === 0 ? words.intro : words.end

  const talk = () => {
    const { kind } = panel.puzzle
    const says = words.fixerSays[kind]
    return (
      <>
        <p className="bubble helper">
          <b>📖 {words.helper}</b> {kind === 'wires' ? t.wires.ask : t[kind].ask.kid}
        </p>
        <p className="bubble fixer">
          <b>🔧 {words.fixer}</b> {says[Math.min(panel.progress, says.length - 1)]}
        </p>
      </>
    )
  }
  const coach = () => {
    const oops = event.type === 'oops' && event.panel === active
    return (
      <p className={solved ? 'coach good' : oops ? 'coach bad' : 'coach'} role="status">
        {solved ? `✅ ${words.solved}` : oops ? `🙈 ${words.oops}` : `👉 ${words.todo[panel.puzzle.kind]}`}
      </p>
    )
  }

  return (
    <main className={panel ? 'tutorial with-book' : 'tutorial'} lang={lang} ref={top}>
      <header>
        <h1>{words.title}</h1>
        <nav className="languages" aria-label={t.pickLanguage}>
          {LANGS.map((l) => (
            <a key={l} href={tutorialHash(l)} lang={l} aria-current={l === lang ? 'page' : undefined}>
              {TEXT[l].language}
            </a>
          ))}
        </nav>
        <a className="leave" href="#/">
          ✕ {words.leave}
        </a>
      </header>

      <section className="stage" aria-label={words.fixerSees}>
        <span className="chip">🔧 {words.fixerSees}</span>
        <div className="view">
          <GizmoScene
            game={{ ...game, panels: game.panels.slice(first, first + 4) }}
            flipped={false}
            // Solving the last puzzle steps back, so the whole gizmo can dance.
            focus={panel && game.status === 'playing' ? active - first : null}
            onPress={(i, input) => first + i === active && press({ panel: active, input })}
          />
        </div>
      </section>

      <section className="lesson">
        {panel ? (
          talk()
        ) : (
          <>
            <h2>{list.title}</h2>
            <ul className="points">
              {list.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </>
        )}
      </section>

      {panel && (
        <section className="open-book" style={{ background: BOOKS.kid.color }}>
          <span className="chip">
            {BOOKS.kid.emoji} {words.helperSees}
          </span>
          <BookPage kind={panel.puzzle.kind} lang={lang} level="kid" />
        </section>
      )}

      <footer>
        {panel && coach()}
        <nav className="steps">
          {step > 0 && (
            <button className="plain" onClick={() => go(step - 1)}>
              ← {words.back}
            </button>
          )}
          <span>
            {step + 1} / {LAST + 1}
          </span>
          {step === LAST ? (
            <a className="big" href="#/">
              {words.play}
            </a>
          ) : (
            <button className={panel && !solved ? 'plain' : 'big'} onClick={() => go(step + 1)}>
              {step === 0 ? words.start : solved ? words.next : words.skip} →
            </button>
          )}
        </nav>
      </footer>
    </main>
  )
}
