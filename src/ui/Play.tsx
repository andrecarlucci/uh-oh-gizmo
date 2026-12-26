import { useEffect, useReducer, useState } from 'react'
import { isMuted, setMuted, sounds } from '../audio'
import { MAX_OOPS, newGame, reduce, type GameState, type Settings } from '../game/state'
import { GizmoScene } from '../three/GizmoScene'
import { BOOKS } from './books'
import { TEXT } from './text'

declare global {
  interface Window {
    __gizmo?: GameState
  }
}

const WIN_LINES = ['Confetti for everyone!', 'You two should run a space station.', 'The gizmo is purring now.']
const LOSE_LINES = ['Goo. So much goo.', 'It got in your socks, too.', 'The gizmo says sorry. It is not sorry.']
const clock = (s: number) => `${Math.floor(Math.ceil(s) / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`

export function Play({ settings, onExit }: { settings: Settings; onExit: () => void }) {
  const [game, dispatch] = useReducer(reduce, settings, (s) => newGame(s))
  const [round, setRound] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [quiet, setQuiet] = useState(isMuted)
  const { event, status, timeLeft, oops } = game
  const book = BOOKS[settings.book]

  useEffect(() => {
    if (event.type !== 'start') sounds[event.type]()
  }, [event.id, event.type])

  const ticking = status === 'playing' && settings.timer !== null
  useEffect(() => {
    if (!ticking) return
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      // Capped, so switching to another app pauses the clock instead of eating it.
      dispatch({ type: 'tick', seconds: Math.min((now - last) / 1000, 1) })
      last = now
    }, 250)
    return () => clearInterval(id)
  }, [ticking])

  useEffect(() => {
    if (import.meta.env.DEV) window.__gizmo = game
  }, [game])

  const again = () => {
    dispatch({ type: 'restart', state: newGame(settings) })
    setFlipped(false)
    setRound(round + 1)
  }
  const line = (lines: string[]) => lines[round % lines.length]

  return (
    <main className="play">
      <GizmoScene
        key={round}
        game={game}
        flipped={flipped}
        onPress={(panel, input) => dispatch({ type: 'press', panel, input })}
      />

      <header className="hud">
        <button className="chip" onClick={onExit}>
          ← Leave
        </button>
        <span className="chip" role="status" aria-label={`${oops} of ${MAX_OOPS} oopses`}>
          {Array.from({ length: MAX_OOPS }, (_, i) => (
            <span key={i} className={i < oops ? 'oops' : 'oops unused'}>
              🙈
            </span>
          ))}
        </span>
        {timeLeft !== null && <span className={timeLeft < 30 ? 'chip hurry' : 'chip'}>⏰ {clock(timeLeft)}</span>}
        <button
          className="chip"
          aria-label={quiet ? 'Turn sound on' : 'Turn sound off'}
          onClick={() => {
            setMuted(!quiet)
            setQuiet(!quiet)
          }}
        >
          {quiet ? '🔇' : '🔊'}
        </button>
      </header>

      <footer className="hud bottom">
        <span className="chip" style={{ background: book.color }}>
          {book.emoji} Use the {TEXT.en.books[settings.book]}
        </span>
        {game.panels.length > 4 && (
          <button className="chip" onClick={() => setFlipped(!flipped)}>
            🔄 {flipped ? 'See the front' : 'See the back'}
          </button>
        )}
      </footer>

      {status !== 'playing' && (
        <section className={`ending ${status}`} role="alertdialog" aria-label="Round over">
          <h2>{status === 'won' ? 'Phew! Gizmo fixed!' : 'SPLAT!'}</h2>
          <p>{line(status === 'won' ? WIN_LINES : LOSE_LINES)}</p>
          <div className="row">
            <button className="big" onClick={again}>
              Play again
            </button>
            <button className="plain" onClick={onExit}>
              Swap roles or change setup
            </button>
          </div>
        </section>
      )}
    </main>
  )
}
