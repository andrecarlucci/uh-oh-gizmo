import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CatmullRomCurve3, Vector3, type Group } from 'three'
import { sounds } from '../audio'
import {
  ACTIONS,
  ANIMALS,
  CHARMS,
  SIGNS,
  SNACKS,
  type Action,
  type Animal,
  type Monster,
  type Puzzle,
  type Snack,
} from '../game/puzzles'
import { isSolved, type Panel } from '../game/state'
import { Button, DoodlePicture, Glyph, tapProps, type Vec3 } from './parts'

type Of<K extends Puzzle['kind']> = Extract<Puzzle, { kind: K }>
interface BodyProps<K extends Puzzle['kind']> {
  puzzle: Of<K>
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

function Wires({ puzzle, solved, onPress }: BodyProps<'wires'>) {
  const [cut, setCut] = useState<number | null>(null)
  const gap = puzzle.wires.length > 3 ? 0.29 : 0.44
  const top = ((puzzle.wires.length - 1) / 2) * gap - 0.1
  return (
    <>
      {puzzle.wires.map((charm, i) => {
        const { color, emoji } = CHARMS[charm]
        const isCut = solved && cut === i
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
              {...tapProps(() => {
                setCut(i)
                onPress(String(i))
              }, solved)}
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

// ---------- Panel frame ----------

export function PanelView({ panel, onPress }: { panel: Panel; onPress: (input: string) => void }) {
  const { puzzle, progress } = panel
  const solved = isSolved(panel)
  const shared = { progress, solved, onPress }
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
      {steps > 1 &&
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
    </group>
  )
}
