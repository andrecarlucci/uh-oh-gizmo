import { QRCodeSVG } from 'qrcode.react'
import { useRef } from 'react'
import type { Settings } from '../game/state'
import { BOOKS, bookHash, bookUrl } from './books'
import { Hero } from './Hero'
import { playUrl } from './playLink'
import { LANGS, TEXT, type Lang } from './text'

interface ChoiceProps<T> {
  label: string
  value: T
  options: { value: T; title: string; hint: string }[]
  onChange: (value: T) => void
}

function Choice<T extends string | number | null>({ label, value, options, onChange }: ChoiceProps<T>) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className={options.length === 3 ? 'options three' : 'options'}>
        {options.map((o) => (
          <label key={String(o.value)} className={o.value === value ? 'option on' : 'option'}>
            <input type="radio" name={label} checked={o.value === value} onChange={() => onChange(o.value)} />
            <strong>{o.title}</strong>
            <span>{o.hint}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

interface Props {
  settings: Settings
  onChange: (settings: Settings) => void
  /** Language of the Helper's book. The Fixer's screens are in English. */
  lang: Lang
  onLang: (lang: Lang) => void
  onStart: () => void
}

export function Home({ settings, onChange, lang, onLang, onStart }: Props) {
  const book = BOOKS[settings.book]
  const onlyHere = ['localhost', '127.0.0.1'].includes(location.hostname)
  const setup = useRef<HTMLDivElement>(null)
  const toSetup = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setup.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
    setup.current?.focus({ preventScroll: true })
  }
  return (
    <main className="front">
      <Hero lang={lang} onSetup={toSetup} />

      <div className="setup" ref={setup} tabIndex={-1} role="group" aria-label="Set up a game">
        <section className="helper-side" style={{ background: book.color }}>
          <h2>First, the Helper opens the book</h2>
          <Choice
            label="Which book?"
            value={settings.book}
            onChange={(level) => onChange({ ...settings, book: level })}
            options={[
              { value: 'kid', title: '🌻 Sunny Book', hint: 'Pictures and short rules' },
              { value: 'grownup', title: '🦉 Tricky Book', hint: 'Sneakier rules' },
            ]}
          />
          <Choice
            label="In which language?"
            value={lang}
            onChange={onLang}
            options={LANGS.map((l) => ({ value: l, title: TEXT[l].language, hint: TEXT[l].books[settings.book] }))}
          />
          <div className="share">
            <QRCodeSVG value={bookUrl(lang, settings.book)} size={116} marginSize={2} />
            <p>
              Scan this with the Helper’s phone or tablet, or{' '}
              <a href={bookHash(lang, settings.book)} target="_blank" rel="noreferrer">
                open the {TEXT.en.books[settings.book]} here to print
              </a>
              .
            </p>
          </div>
        </section>

        <section className="fixer-side">
          <h2>Then the Fixer starts the gizmo</h2>
          <Choice
            label="Which gizmo?"
            value={settings.fixer}
            onChange={(fixer) => onChange({ ...settings, fixer })}
            options={[
              { value: 'kid', title: 'Easy gizmo', hint: '4 puzzles' },
              { value: 'grownup', title: 'Busy gizmo', hint: '6 longer puzzles, on both sides' },
            ]}
          />
          <Choice
            label="Against the clock?"
            value={settings.timer}
            onChange={(timer) => onChange({ ...settings, timer })}
            options={[
              { value: null, title: 'No timer', hint: 'Take your time' },
              { value: 300, title: '5 minutes', hint: 'A little tickly' },
              { value: 150, title: '2½ minutes', hint: 'Aaaaah!' },
            ]}
          />
          <div className="share">
            <QRCodeSVG value={playUrl(settings)} size={116} marginSize={2} />
            <p>Scan this to fix the gizmo on a phone or tablet, or start it on this screen.</p>
          </div>
        </section>

        <button className="big start" onClick={onStart}>
          Start fixing!
        </button>

        {onlyHere && (
          <p className="note">
            These codes only work on this computer. To use a phone or tablet, open the game with the “Network” address
            shown in the terminal.
          </p>
        )}
      </div>
    </main>
  )
}
