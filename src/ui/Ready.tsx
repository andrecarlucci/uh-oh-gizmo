import type { Settings } from '../game/state'
import { BOOKS } from './books'
import { TEXT } from './text'

/** Where the Fixer's QR code lands. The tap on the button is also what lets the browser play sound. */
export function Ready({ settings, onStart }: { settings: Settings; onStart: () => void }) {
  return (
    <main className="home">
      <header>
        <h1>Uh-Oh Gizmo</h1>
        <p>
          You are the <b>Fixer</b>. Do not show this screen to the Helper! They need the{' '}
          {TEXT.en.books[settings.book]} {BOOKS[settings.book].emoji}.
        </p>
      </header>
      <button className="big" onClick={onStart}>
        Start fixing!
      </button>
    </main>
  )
}
