/** All sounds are synthesized, so there are no files to load. */

let context: AudioContext | null = null
let muted = localStorage.getItem('gizmo-muted') === '1'

export const isMuted = () => muted
export function setMuted(value: boolean) {
  muted = value
  localStorage.setItem('gizmo-muted', value ? '1' : '0')
}

/** Browsers only allow sound after a tap: call this from a click handler. */
export function unlockAudio() {
  if (!context) {
    // iPhones silence web sounds when the ring switch is off, unless the page says it is playing media.
    const { audioSession } = navigator as Navigator & { audioSession?: { type: string } }
    if (audioSession) audioSession.type = 'playback'
    context = new AudioContext()
    // Locking the phone or switching apps pauses the sound, and only a tap can bring it back.
    document.addEventListener('click', unlockAudio)
  }
  if (context.state !== 'running') void context.resume()
}

interface Tone {
  from: number
  to?: number
  at?: number
  length?: number
  type?: OscillatorType
  volume?: number
}

function play(tones: Tone[]) {
  if (muted || !context) return
  for (const { from, to = from, at = 0, length = 0.18, type = 'triangle', volume = 0.2 } of tones) {
    const start = context.currentTime + at
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(from, start)
    oscillator.frequency.exponentialRampToValueAtTime(to, start + length)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(start)
    oscillator.stop(start + length + 0.02)
  }
}

export const sounds = {
  animal: (note: number) => play([{ from: note, to: note * 1.25, length: 0.32, type: 'square', volume: 0.08 }]),
  /** The sleepy button counting, a little higher each time. */
  count: (n: number) => play([{ from: 330 + n * 60, length: 0.09, volume: 0.12 }]),
  step: () => play([{ from: 520, to: 780, length: 0.12 }]),
  solved: () => play([523, 659, 784].map((from, i) => ({ from, at: i * 0.09 }))),
  oops: () => play([{ from: 300, to: 90, length: 0.45, type: 'sawtooth', volume: 0.12 }]),
  won: () => play([523, 659, 784, 1047, 784, 1047].map((from, i) => ({ from, at: i * 0.12, length: 0.25 }))),
  lost: () =>
    play([
      { from: 220, to: 45, length: 0.7, type: 'sawtooth', volume: 0.16 },
      { from: 140, to: 420, at: 0.7, length: 0.14 },
      { from: 420, to: 120, at: 0.9, length: 0.3 },
    ]),
}
