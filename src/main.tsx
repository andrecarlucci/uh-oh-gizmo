import { lazy, StrictMode, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { unlockAudio } from './audio'
import { DEFAULT_SETTINGS } from './game/state'
import './style.css'
import { Home } from './ui/Home'
import { parseBookHash } from './ui/books'
import { Manual } from './ui/Manual'
import { parsePlayHash, playHash } from './ui/playLink'
import { Ready } from './ui/Ready'
import { detectLang } from './ui/text'

// Loaded on demand, so the helper's device never downloads the 3D engine.
const loadPlay = () => import('./ui/Play')
const Play = lazy(() => loadPlay().then((m) => ({ default: m.Play })))

function useHash() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const update = () => setHash(location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return hash
}

function App() {
  const hash = useHash()
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [lang, setLang] = useState(() => detectLang(navigator.languages))
  const [playing, setPlaying] = useState(false)

  // A deploy removes the old files, so a page opened before it cannot load the game. Reload into the same setup.
  useEffect(() => {
    const reload = () => {
      location.replace(playHash(settings))
      location.reload()
    }
    window.addEventListener('vite:preloadError', reload)
    return () => window.removeEventListener('vite:preloadError', reload)
  }, [settings])

  const book = parseBookHash(hash, navigator.languages)
  if (book) return <Manual {...book} />
  if (playing)
    return (
      <Suspense fallback={<p className="loading">Winding up the gizmo…</p>}>
        <Play settings={settings} onExit={() => setPlaying(false)} />
      </Suspense>
    )

  const start = () => {
    unlockAudio()
    setPlaying(true)
  }
  const linked = parsePlayHash(hash)
  if (linked)
    return (
      <Ready
        settings={linked}
        onStart={() => {
          setSettings(linked)
          start()
          // Leaving the game then shows the home page with this same setup.
          location.replace('#/')
        }}
      />
    )
  return (
    <Home
      settings={settings}
      onChange={setSettings}
      lang={lang}
      onLang={setLang}
      onStart={start}
    />
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
