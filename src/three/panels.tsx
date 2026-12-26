import { RoundedBox } from '@react-three/drei'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CatmullRomCurve3, Vector3, type Group } from 'three'
import { sounds } from '../audio'
import { ARROWS, columnName, LANDMARKS, mazeSize, walk, type Direction } from '../game/mazes'
import {
  ACTIONS,
  ANIMALS,
  CHARMS,
  COUNT_TO,
  INGREDIENTS,
  mix,
  SIGNS,
  SNACKS,
  TAP,
  type Action,
  type Animal,
  type Monster,
  type Puzzle,
  type Snack,
} from '../game/puzzles'
import { isSolved, type Panel } from '../game/state'
import { Button, DoodlePicture, Glyph, handCursor, tapProps, type Vec3 } from './parts'

type Of<K extends Puzzle['kind']> = Extract<Puzzle, { kind: K }>
interface BodyProps<K extends Puzzle['kind']> {
  puzzle: Of<K>
  solution: string[]
  progress: number
  solved: boolean
  onPress: (input: string) => void
}
const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T)[]

// ---------- Wires ----------

function Strand({ points, color }: { points: Vec3[]; color: string }) {
  const curve = useMemo(() => new CatmullRomCurve3(points.map((p) => new Vector3(...p))), [points])
  return (
    <mesh castShadow>
      <tubeGeometry args={[curve, 24, 0.045, 10]} />
      <meshStandardMaterial color={color} roughness={0.4} />
    </mesh>
  )
}

const WHOLE: Vec3[] = [[-0.6, 0, 0.05], [-0.25, 0.03, 0.2], [0.25, -0.03, 0.2], [0.6, 0, 0.05]]
const LEFT: Vec3[] = [[-0.6, 0, 0.05], [-0.35, 0.02, 0.2], [-0.15, -0.09, 0.28]]
const RIGHT: Vec3[] = [[0.6, 0, 0.05], [0.35, 0.02, 0.2], [0.15, -0.09, 0.28]]

function Wires({ puzzle, solution, solved, onPress }: BodyProps<'wires'>) {
  const gap = puzzle.wires.length > 3 ? 0.29 : 0.44
  const top = ((puzzle.wires.length - 1) / 2) * gap - 0.1
  return (
    <>
      {puzzle.wires.map((charm, i) => {
        const { color, emoji } = CHARMS[charm]
        const isCut = solved && solution[0] === String(i)
        return (
          <group key={i} position={[0, top - i * gap, 0]}>
            {isCut ? (
              <>
                <Strand points={LEFT} color={color} />
                <Strand points={RIGHT} color={color} />
              </>
            ) : (
              <Strand points={WHOLE} color={color} />
            )}
            <Glyph text={emoji} size={0.27} position={[-0.76, 0, 0.06]} />
            <Glyph text={emoji} size={0.27} position={[0.76, 0, 0.06]} />
            <mesh
              position={[0, 0, 0.15]}
              {...tapProps(() => onPress(String(i)), solved)}
            >
              <boxGeometry args={[1.8, gap * 0.95, 0.3]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        )
      })}
    </>
  )
}

// ---------- Monsters ----------

const MONSTER_COLORS = ['#6fd08c', '#ff9f68', '#6ec3f5']

function MonsterFace({ monster, color, happy }: { monster: Monster; color: string; happy: boolean }) {
  const ref = useRef<Group>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (!ref.current) return
    ref.current.rotation.z = Math.sin(t * (happy ? 9 : 1.6)) * (happy ? 0.16 : 0.05)
    // Blink now and then.
    ref.current.scale.y = t % 4 < 0.12 ? 0.94 : 1
  })
  const eyeX = { 1: [0], 2: [-0.17, 0.17], 3: [-0.27, 0, 0.27] }[monster.eyes]
  return (
    <group ref={ref} position={[0, 0.2, 0.14]}>
      <mesh scale={[0.52, 0.42, 0.22]} castShadow>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {eyeX.map((x) => (
        <group key={x} position={[x, 0.09, 0.2]}>
          <mesh>
            <sphereGeometry args={[0.105, 20, 16]} />
            <meshStandardMaterial color="white" roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <sphereGeometry args={[0.05, 16, 12]} />
            <meshStandardMaterial color="#2a1d3f" roughness={0.2} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, happy ? -0.1 : -0.24, 0.2]} rotation={[0, 0, happy ? Math.PI : 0]}>
        <torusGeometry args={[happy ? 0.14 : 0.09, 0.025, 10, 20, Math.PI]} />
        <meshStandardMaterial color="#2a1d3f" />
      </mesh>
      {monster.top === 'horns' &&
        [-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.3, 0.41, 0]} rotation={[0, 0, -s * 0.4]}>
            <coneGeometry args={[0.09, 0.28, 16]} />
            <meshStandardMaterial color="#fff1c9" />
          </mesh>
        ))}
      {monster.top === 'hair' &&
        [-2, -1, 0, 1, 2].map((s) => (
          <mesh key={s} position={[s * 0.08, 0.47 - Math.abs(s) * 0.02, 0]} rotation={[0, 0, -s * 0.25]}>
            <capsuleGeometry args={[0.025, 0.2, 4, 8]} />
            <meshStandardMaterial color="#5b3a8c" />
          </mesh>
        ))}
      {monster.top === 'bow' && (
        <group position={[0, 0.46, 0.06]}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.13, 0, 0]} rotation={[0, 0, s * (Math.PI / 2)]}>
              <coneGeometry args={[0.13, 0.22, 16]} />
              <meshStandardMaterial color="#ef476f" />
            </mesh>
          ))}
          <mesh>
            <sphereGeometry args={[0.065, 16, 12]} />
            <meshStandardMaterial color="#b91d45" />
          </mesh>
        </group>
      )}
    </group>
  )
}

function Monsters({ puzzle, progress, solved, onPress }: BodyProps<'monster'>) {
  const index = Math.min(progress, puzzle.monsters.length - 1)
  return (
    <>
      <MonsterFace monster={puzzle.monsters[index]} color={MONSTER_COLORS[index]} happy={solved} />
      {keys(ACTIONS).map((action: Action, i) => (
        <Button
          key={action}
          position={[(i - 1) * 0.58, -0.55, 0.08]}
          size={[0.5, 0.42]}
          color="#ffe08a"
          glyph={ACTIONS[action].emoji}
          disabled={solved}
          onTap={() => onPress(action)}
        />
      ))}
    </>
  )
}

// ---------- Animal echo ----------

function Echo({ puzzle, solved, onPress }: BodyProps<'echo'>) {
  /** Position in the tune while it plays; the half steps are the gaps between animals. */
  const [beat, setBeat] = useState<number | null>(null)
  const [tapped, setTapped] = useState<Animal | null>(null)

  useEffect(() => {
    if (beat === null) return
    if (beat >= puzzle.calls.length) {
      setBeat(null)
      return
    }
    if (Number.isInteger(beat)) sounds.animal(ANIMALS[puzzle.calls[beat]].note)
    const id = setTimeout(() => setBeat(beat + 0.5), Number.isInteger(beat) ? 480 : 200)
    return () => clearTimeout(id)
  }, [beat, puzzle])

  useEffect(() => {
    if (!tapped) return
    const id = setTimeout(() => setTapped(null), 160)
    return () => clearTimeout(id)
  }, [tapped])

  const lit = beat !== null ? puzzle.calls[beat] : tapped
  return (
    <>
      <Glyph text={SIGNS[puzzle.sign]} size={0.36} position={[-0.68, 0.66, 0.05]} />
      <Button
        position={[0, 0.66, 0.06]}
        size={[0.62, 0.34]}
        color="#b79cf2"
        glyph="▶"
        disabled={solved || beat !== null}
        onTap={() => setBeat(0)}
      />
      {keys(ANIMALS).map((animal, i) => (
        <Button
          key={animal}
          position={[i % 2 ? 0.42 : -0.42, i < 2 ? 0.17 : -0.42, 0.06]}
          size={[0.74, 0.5]}
          color={ANIMALS[animal].color}
          glyph={ANIMALS[animal].emoji}
          lit={lit === animal}
          disabled={solved || beat !== null}
          onTap={() => {
            setTapped(animal)
            sounds.animal(ANIMALS[animal].note)
            onPress(animal)
          }}
        />
      ))}
    </>
  )
}

// ---------- Doodles ----------

function Doodles({ puzzle, solved, onPress }: BodyProps<'doodle'>) {
  const two = puzzle.doodles.length > 1
  return (
    <>
      <RoundedBox args={[1.5, 0.95, 0.1]} radius={0.05} position={[-0.08, 0.27, 0.02]}>
        <meshStandardMaterial color="#23403a" roughness={0.3} />
      </RoundedBox>
      {puzzle.doodles.map((doodle, i) => (
        <DoodlePicture
          key={doodle}
          doodle={doodle}
          size={two ? 0.68 : 0.84}
          position={[-0.08 + (two ? (i ? 0.37 : -0.37) : 0), 0.27, 0.08]}
        />
      ))}
      {keys(SNACKS).map((snack: Snack, i) => (
        <Button
          key={snack}
          position={[(i - 1.5) * 0.44, -0.52, 0.07]}
          size={[0.4, 0.44]}
          color="#ffd3b0"
          glyph={SNACKS[snack].emoji}
          disabled={solved}
          onTap={() => onPress(snack)}
        />
      ))}
    </>
  )
}

// ---------- Lost mouse ----------

const GRID = 1.16
const GRID_Y = 0.2

function MouseMaze({ puzzle, solved, onPress }: BodyProps<'maze'>) {
  const { maze, mouse, cheese } = puzzle
  const size = mazeSize(maze)
  const cell = GRID / size
  const x = (col: number) => (col + 0.5) * cell - GRID / 2
  const y = (row: number) => GRID_Y + GRID / 2 - (row + 0.5) * cell
  const at = (square: number, z: number): Vec3 => [x(square % size), y(Math.floor(square / size)), z]
  const line = Array.from({ length: size }, (_, i) => i)
  return (
    <>
      <RoundedBox args={[GRID + 0.08, GRID + 0.08, 0.08]} radius={0.03} position={[0, GRID_Y, 0]}>
        <meshStandardMaterial color="#8fbf7f" roughness={0.6} />
      </RoundedBox>
      {line.map((i) => (
        <group key={i}>
          <Glyph text={columnName(i)} size={0.15} position={[x(i), GRID_Y + GRID / 2 + 0.11, 0.02]} />
          <Glyph text={String(i + 1)} size={0.15} position={[-GRID / 2 - 0.12, y(i), 0.02]} />
        </group>
      ))}
      {line.flatMap((row) =>
        line.map((col) => (
          <mesh key={`${row}-${col}`} position={[x(col), y(row), 0.045]}>
            <planeGeometry args={[cell * 0.9, cell * 0.9]} />
            <meshStandardMaterial color="#eaf7dc" roughness={0.8} />
          </mesh>
        )),
      )}
      {maze.landmarks.map((l) => (
        <Glyph key={l.landmark} text={LANDMARKS[l.landmark]} size={cell * 0.85} position={at(l.at, 0.06)} />
      ))}
      {!solved && <Glyph text="🧀" size={cell * 0.8} position={at(cheese, 0.07)} />}
      <Glyph text={solved ? '😋' : '🐭'} size={cell * 0.85} position={at(mouse, 0.09)} />
      {keys(ARROWS).map((direction: Direction, i) => (
        <Button
          key={direction}
          position={[(i - 1.5) * 0.44, -0.68, 0.07]}
          size={[0.4, 0.4]}
          color="#a9d6ff"
          glyph={ARROWS[direction]}
          disabled={solved || walk(maze, mouse, direction) === 'edge'}
          onTap={() => onPress(direction)}
        />
      ))}
    </>
  )
}

// ---------- Secret recipe ----------

function RecipeWheels({ puzzle, solution, solved, onPress }: BodyProps<'recipe'>) {
  const { wheels } = puzzle
  const [turns, setTurns] = useState(() => wheels.map(() => 0))
  const shown = wheels.map((wheel, i) => wheel[turns[i]])
  const turn = (i: number, by: number) =>
    setTurns(turns.map((t, j) => (j === i ? (t + by + wheels[i].length) % wheels[i].length : t)))
  return (
    <>
      {wheels.map((wheel, i) => {
        // Once solved, always show the right recipe: the tutorial can come back to a finished panel.
        const item = solved ? wheel.find((w) => solution[0].split('-')[i] === w)! : shown[i]
        return (
          <group key={i} position={[(i - 1) * 0.5, 0, 0]}>
            <RoundedBox args={[0.46, 0.46, 0.1]} radius={0.05} position={[0, 0.24, 0.02]}>
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </RoundedBox>
            <Glyph text={INGREDIENTS[item].emoji} size={0.38} position={[0, 0.24, 0.08]} />
            {[1, -1].map((s) => (
              <Button
                key={s}
                position={[0, 0.24 + s * 0.38, 0.05]}
                size={[0.42, 0.24]}
                color="#b79cf2"
                glyph={s > 0 ? '▲' : '▼'}
                disabled={solved}
                onTap={() => turn(i, s)}
              />
            ))}
          </group>
        )
      })}
      <Button
        position={[0, -0.58, 0.08]}
        size={[1.1, 0.46]}
        color="#7be0a3"
        glyph="🥣"
        disabled={solved}
        onTap={() => onPress(mix(shown))}
      />
    </>
  )
}

// ---------- Sleepy button ----------

/** Milliseconds. Shorter than the first is a tap; the second is slow enough to say "ready… now!" */
const HOLD = 400
const BEAT = 1200

function SleepyButton({ puzzle, progress, solved, onPress }: BodyProps<'sleepy'>) {
  const index = Math.min(progress, puzzle.faces.length - 1)
  const { awake, blanket } = puzzle.faces[index]
  /** Null when nobody touches it, 0 until it is long enough to be a hold, then the number it shows. */
  const [count, setCount] = useState<number | null>(null)
  const letGo = useRef<(() => void) | null>(null)
  const controls = useThree((s) => s.controls) as { enabled: boolean } | null
  useEffect(() => () => letGo.current?.(), [])

  const grab = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (letGo.current) return
    const { pointerId, clientX, clientY } = e.nativeEvent
    let n = 0
    const next = () => {
      n = (n % COUNT_TO) + 1
      setCount(n)
      sounds.count(n)
      timer = setTimeout(next, BEAT)
    }
    let timer = setTimeout(next, HOLD)
    setCount(0)
    if (controls) controls.enabled = false

    const end = () => {
      clearTimeout(timer)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      if (controls) controls.enabled = true
      letGo.current = null
      setCount(null)
    }
    // On the window, because a finger can slide off the button while it holds.
    const up = (u: PointerEvent) => {
      if (u.pointerId !== pointerId) return
      end()
      if (n > 0) onPress(String(n))
      else if (Math.hypot(u.clientX - clientX, u.clientY - clientY) <= 10) onPress(TAP)
    }
    const cancel = (c: PointerEvent) => c.pointerId === pointerId && end()
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    letGo.current = end
  }

  const held = count !== null && !solved
  const open = awake || solved
  return (
    <>
      <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.65, 0.69, 0.1, 40]} />
        <meshStandardMaterial color="#6b5a8c" roughness={0.5} />
      </mesh>
      <group position={[0, -0.08, held ? 0.06 : 0.14]} {...(solved ? {} : { onPointerDown: grab, ...handCursor })}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.55, 0.59, 0.2, 40]} />
          <meshStandardMaterial color={MONSTER_COLORS[index]} roughness={0.45} />
        </mesh>
        {[-0.22, 0.22].map((x) =>
          open ? (
            <group key={x} position={[x, 0.16, 0.1]}>
              <mesh>
                <sphereGeometry args={[0.12, 20, 16]} />
                <meshStandardMaterial color="white" roughness={0.2} />
              </mesh>
              <mesh position={[0, 0, 0.09]}>
                <sphereGeometry args={[0.06, 16, 12]} />
                <meshStandardMaterial color="#2a1d3f" roughness={0.2} />
              </mesh>
            </group>
          ) : (
            <mesh key={x} position={[x, 0.17, 0.11]} rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[0.11, 0.025, 10, 20, Math.PI]} />
              <meshStandardMaterial color="#2a1d3f" />
            </mesh>
          ),
        )}
        <mesh position={[0, -0.08, 0.11]} rotation={[0, 0, open ? Math.PI : 0]}>
          <torusGeometry args={[open ? 0.15 : 0.06, 0.025, 10, 20, open ? Math.PI : Math.PI * 2]} />
          <meshStandardMaterial color="#2a1d3f" />
        </mesh>
        {held && count > 0 && (
          <group position={[0, -0.27, 0.18]}>
            <RoundedBox args={[1.2, 0.5, 0.12]} radius={0.05}>
              <meshStandardMaterial color={CHARMS[blanket].color} roughness={0.8} />
            </RoundedBox>
            {[-0.38, 0, 0.38].map((x) => (
              <group key={x} position={[x, 0, 0.065]}>
                <mesh raycast={() => null}>
                  <circleGeometry args={[0.17, 24]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                <Glyph text={CHARMS[blanket].emoji} size={0.24} position={[0, 0, 0.01]} />
              </group>
            ))}
          </group>
        )}
      </group>
      {!open && !held && <Glyph text="💤" size={0.34} position={[0.45, 0.7, 0.1]} />}
      {held && count > 0 && <Glyph text={String(count)} size={0.42} position={[0, 0.79, 0.12]} />}
    </>
  )
}

// ---------- Panel frame ----------

export function PanelView({ panel, onPress }: { panel: Panel; onPress: (input: string) => void }) {
  const { puzzle, progress } = panel
  const solved = isSolved(panel)
  const shared = { solution: panel.solution, progress, solved, onPress }
  const steps = panel.solution.length
  return (
    <group>
      <RoundedBox args={[1.98, 1.98, 0.14]} radius={0.06} position={[0, 0, -0.07]} receiveShadow>
        <meshStandardMaterial color={solved ? '#d5f5dc' : '#fff6e6'} roughness={0.7} />
      </RoundedBox>
      <mesh position={[0.8, 0.8, 0.04]}>
        <sphereGeometry args={[0.1, 20, 16]} />
        <meshStandardMaterial
          color={solved ? '#2ecc71' : '#b8aecb'}
          emissive={solved ? '#2ecc71' : '#000000'}
          emissiveIntensity={0.7}
        />
      </mesh>
      {solved && <Glyph text="✓" color="#ffffff" size={0.17} position={[0.8, 0.8, 0.15]} />}
      {/* No dots for the maze: they would show how far the cheese is. */}
      {steps > 1 &&
        puzzle.kind !== 'maze' &&
        Array.from({ length: steps }, (_, i) => (
          <mesh key={i} position={[(i - (steps - 1) / 2) * 0.16, -0.87, 0.02]}>
            <sphereGeometry args={[0.045, 12, 10]} />
            <meshStandardMaterial color={i < progress ? '#2ecc71' : '#cfc5df'} />
          </mesh>
        ))}
      {puzzle.kind === 'wires' && <Wires puzzle={puzzle} {...shared} />}
      {puzzle.kind === 'monster' && <Monsters puzzle={puzzle} {...shared} />}
      {puzzle.kind === 'echo' && <Echo puzzle={puzzle} {...shared} />}
      {puzzle.kind === 'doodle' && <Doodles puzzle={puzzle} {...shared} />}
      {puzzle.kind === 'maze' && <MouseMaze puzzle={puzzle} {...shared} />}
      {puzzle.kind === 'recipe' && <RecipeWheels puzzle={puzzle} {...shared} />}
      {puzzle.kind === 'sleepy' && <SleepyButton puzzle={puzzle} {...shared} />}
    </group>
  )
}
