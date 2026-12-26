import { lazy, StrictMode, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { unlockAudio } from './audio'
import { DEFAULT_SETTINGS } from './game/state'
import './style.css'
import { Home } from './ui/Home'
import { Manual } from './ui/Manual'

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
  const [playing, setPlaying] = useState(false)

  if (hash.startsWith('#/manual')) return <Manual level={hash.endsWith('/grownup') ? 'grownup' : 'kid'} />
  if (playing)
    return (
      <Suspense fallback={<p className="loading">Winding up the gizmo…</p>}>
        <Play settings={settings} onExit={() => setPlaying(false)} />
      </Suspense>
    )
  return (
    <Home
      settings={settings}
      onChange={setSettings}
      onStart={() => {
        unlockAudio()
        setPlaying(true)
      }}
    />
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
