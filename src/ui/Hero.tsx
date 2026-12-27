import { Component, lazy, Suspense, useEffect, useReducer, useRef, useState, type ReactNode } from 'react'
import { reduce } from '../game/state'
import { demoGame, talkAbout } from './demo'
import poster from './gizmo.webp'
import { tutorialHash } from './practice'
import type { Lang } from './text'

const GizmoScene = lazy(() => import('../three/GizmoScene').then((m) => ({ default: m.GizmoScene })))

/** Without 3D the picture of the gizmo simply stays. */
class PictureOnly extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** A real gizmo to poke. It starts over a moment after it is fixed or goes splat. */
function DemoGizmo() {
  const [game, dispatch] = useReducer(reduce, undefined, demoGame)
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(true)
  const view = useRef<HTMLDivElement>(null)
  const { fixer, helper } = talkAbout(game)

  useEffect(() => {
    if (game.status === 'playing') return
    const id = setTimeout(() => dispatch({ type: 'restart', state: demoGame() }), 5000)
    return () => clearTimeout(id)
  }, [game.status])

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(view.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="demo">
      <div className="demo-view" ref={view}>
        <img src={poster} alt="The gizmo: a purple box on orange feet, covered in puzzles" hidden={ready} />
        <PictureOnly>
          <Suspense>
            <GizmoScene
              game={game}
              flipped={false}
              focus={null}
              curious
              paused={!visible}
              onReady={() => setReady(true)}
              onPress={(panel, input) => dispatch({ type: 'press', panel, input })}
            />
          </Suspense>
        </PictureOnly>
      </div>
      <div className="talk" aria-live="polite">
        <p className="bubble fixer">
          <b>Fixer</b> {fixer}
        </p>
        <p className="bubble helper">
          <b>Helper</b> {helper}
        </p>
      </div>
    </div>
  )
}

export function Hero({ lang, onSetup }: { lang: Lang; onSetup: () => void }) {
  return (
    <header className="hero">
      <div className="pitch">
        <h1>Uh-Oh Gizmo</h1>
        <p>
          A talking game for two. The <b>Fixer</b> sees the gizmo. The <b>Helper</b> has the book that says how to fix
          it. No peeking, and three mistakes make it go splat!
        </p>
        <div className="actions">
          <button className="big" onClick={onSetup}>
            Set up a game
          </button>
          <a className="plain" href={tutorialHash(lang)}>
            Learn to play
          </a>
        </div>
      </div>
      <DemoGizmo />
      <svg className="goo" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 62 C90 20 170 18 260 48 S420 96 520 70 S690 14 800 34 S960 88 1070 74 S1270 16 1440 52 V121 H0 Z" />
      </svg>
    </header>
  )
}
