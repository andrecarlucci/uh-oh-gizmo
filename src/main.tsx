import { lazy, StrictMode, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { unlockAudio } from './audio'
import { DEFAULT_SETTINGS } from './game/state'
import '@fontsource/bagel-fat-one/latin.css'
import './style.css'
import { Home } from './ui/Home'
import { parseBookHash } from './ui/books'
import { Manual } from './ui/Manual'
import { parsePlayHash, playHash } from './ui/playLink'
import { parseTutorialHash } from './ui/practice'
import { Ready } from './ui/Ready'
import { detectLang } from './ui/text'

// Loaded on demand, so the helper's device never downloads the 3D engine.
const loadPlay = () => import('./ui/Play')
const Play = lazy(() => loadPlay().then((m) => ({ default: m.Play })))
const Tutorial = lazy(() => import('./ui/Tutorial').then((m) => ({ default: m.Tutorial })))
const loading = <p className="loading">Winding up the gizmo…</p>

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

  // A deploy removes the old files, so a page opened before it cannot load the game. Reload into the same setup,
  // or into the tutorial if that is what was opening. The home page needs no reload: it keeps its picture of the gizmo.
  useEffect(() => {
    const reload = () => {
      const learning = parseTutorialHash(location.hash, [])
      if (!learning && !playing) return
      if (!learning) location.replace(playHash(settings))
      location.reload()
    }
    window.addEventListener('vite:preloadError', reload)
    return () => window.removeEventListener('vite:preloadError', reload)
  }, [settings, playing])

  const book = parseBookHash(hash, navigator.languages)
  if (book) return <Manual {...book} />
  const tutorial = parseTutorialHash(hash, navigator.languages)
  if (tutorial)
    return (
      <Suspense fallback={loading}>
        <Tutorial {...tutorial} />
      </Suspense>
    )
  if (playing)
    return (
      <Suspense fallback={loading}>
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
