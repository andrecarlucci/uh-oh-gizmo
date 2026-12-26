import { QRCodeSVG } from 'qrcode.react'
import type { Settings } from '../game/state'
import { BOOKS, bookHash, bookUrl } from './books'
import { playUrl } from './playLink'
import { tutorialHash } from './practice'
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
  return (
    <main className="home">
      <header>
        <h1>Uh-Oh Gizmo</h1>
        <p>
          One of you is the <b>Fixer</b> and sees the gizmo. The other is the <b>Helper</b> and reads the book. No
          peeking! Talk fast, fix it, and stay goo-free.
        </p>
        <a className="learn" href={tutorialHash(lang)}>
          <strong>🎓 New here? Learn to play</strong>
          <span>Try each puzzle once, with no goo</span>
        </a>
      </header>

      <Choice
        label="🔧 Fixer"
        value={settings.fixer}
        onChange={(fixer) => onChange({ ...settings, fixer })}
        options={[
          { value: 'kid', title: 'Easy gizmo', hint: '4 puzzles' },
          { value: 'grownup', title: 'Busy gizmo', hint: '6 longer puzzles, on both sides' },
        ]}
      />
      <Choice
        label="📖 Helper"
        value={settings.book}
        onChange={(level) => onChange({ ...settings, book: level })}
        options={[
          { value: 'kid', title: '🌻 Sunny Book', hint: 'Pictures and short rules' },
          { value: 'grownup', title: '🦉 Tricky Book', hint: 'Sneakier rules' },
        ]}
      />
      <Choice
        label="💬 Book language"
        value={lang}
        onChange={onLang}
        options={LANGS.map((l) => ({ value: l, title: TEXT[l].language, hint: TEXT[l].books[settings.book] }))}
      />
      <Choice
        label="⏰ Timer"
        value={settings.timer}
        onChange={(timer) => onChange({ ...settings, timer })}
        options={[
          { value: null, title: 'No timer', hint: 'Take your time' },
          { value: 300, title: '5 minutes', hint: 'A little tickly' },
          { value: 150, title: '2½ minutes', hint: 'Aaaaah!' },
        ]}
      />

      <section className="share">
        <QRCodeSVG value={bookUrl(lang, settings.book)} size={116} marginSize={2} />
        <div>
          <h2>
            Helper: open the {TEXT.en.books[settings.book]} {book.emoji}
          </h2>
          <p>
            Scan this with a second device, or{' '}
            <a href={bookHash(lang, settings.book)} target="_blank" rel="noreferrer">
              open it here to print
            </a>
            .
          </p>
        </div>
      </section>
      <section className="share">
        <QRCodeSVG value={playUrl(settings)} size={116} marginSize={2} />
        <div>
          <h2>Fixer: play on a phone 🔧</h2>
          <p>Scan this to fix the gizmo on a phone or tablet, with the setup chosen above.</p>
        </div>
      </section>
      {onlyHere && (
        <p className="note">
          These codes only work on this computer. To use a phone or tablet, open the game with the “Network” address
          shown in the terminal.
        </p>
      )}

      <button className="big" onClick={onStart}>
        Start fixing!
      </button>
    </main>
  )
}
