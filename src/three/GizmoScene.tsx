import { OrbitControls, RoundedBox } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Color, MathUtils, Object3D, type Group, type InstancedMesh, type PerspectiveCamera } from 'three'
import type { GameState } from '../game/state'
import { PanelView } from './panels'
import type { Vec3 } from './parts'

const FOV = 40
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const SPOTS: { position: Vec3; back?: boolean }[] = [
  { position: [-1.04, 1.04, 0.86] },
  { position: [1.04, 1.04, 0.86] },
  { position: [-1.04, -1.04, 0.86] },
  { position: [1.04, -1.04, 0.86] },
  { position: [1.04, 0, -0.86], back: true },
  { position: [-1.04, 0, -0.86], back: true },
]

/** Keeps the whole gizmo in view on phones held upright and on wide screens. */
function FitCamera() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const { width, height } = useThree((s) => s.size)
  useLayoutEffect(() => {
    const tan = Math.tan(MathUtils.degToRad(FOV / 2))
    const distance = Math.max(2.35 / (tan * (width / height)), 3.1 / tan) + 0.9
    camera.position.set(0, 0, distance)
    camera.updateProjectionMatrix()
  }, [camera, width, height])
  return null
}

/** Starts at its place, then glides to one panel, or back to the whole gizmo when `focus` is null. */
function GuideCamera({ focus }: { focus: number | null }) {
  const placed = useRef(false)
  useFrame(({ camera, size }, dt) => {
    const tan = Math.tan(MathUtils.degToRad(FOV / 2))
    const aspect = size.width / size.height
    const [x, y, z] = focus === null ? [0, 0, 0.9] : SPOTS[focus].position
    const [halfWidth, halfHeight] = focus === null ? [2.7, 3.1] : [1.1, 1.1]
    const distance = Math.max(halfWidth / (tan * aspect), halfHeight / tan) + z
    const glide = (from: number, to: number) => (calm || !placed.current ? to : MathUtils.damp(from, to, 5, dt))
    const at = camera.position
    at.set(glide(at.x, x), glide(at.y, y), glide(at.z, distance))
    placed.current = true
  })
  return null
}

const CONFETTI = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#ff9f1c']
const GOO = ['#7ae582', '#4cc96b', '#a3f7a0']

/** One burst of confetti (win) or goo (lose). Mounted when the game ends. */
function Burst({ kind }: { kind: 'won' | 'lost' }) {
  const ref = useRef<InstancedMesh>(null)
  const amount = calm ? 60 : 260
  const bits = useMemo(
    () =>
      Array.from({ length: amount }, () => {
        const angle = Math.random() * Math.PI * 2
        const speed = 1.5 + Math.random() * 4
        return {
          at: [0, 0, 1.2] as Vec3,
          v: [Math.cos(angle) * speed, Math.sin(angle) * speed + 3.5, Math.random() * 3.5] as Vec3,
          spin: Math.random() * 8,
          size: 0.5 + Math.random(),
        }
      }),
    [amount],
  )
  const dummy = useMemo(() => new Object3D(), [])

  useLayoutEffect(() => {
    const colors = kind === 'won' ? CONFETTI : GOO
    bits.forEach((_, i) => ref.current!.setColorAt(i, new Color(colors[i % colors.length])))
    ref.current!.instanceColor!.needsUpdate = true
  }, [bits, kind])

  useFrame(({ clock }, rawDt) => {
    const mesh = ref.current
    if (!mesh) return
    const dt = Math.min(rawDt, 0.05)
    const gravity = kind === 'won' ? 3 : 7
    bits.forEach((b, i) => {
      b.v[1] = Math.max(b.v[1] - gravity * dt, kind === 'won' ? -1.6 : -9)
      for (const axis of [0, 1, 2] as const) b.at[axis] += b.v[axis] * dt
      dummy.position.set(...b.at)
      const turn = clock.elapsedTime * b.spin
      dummy.rotation.set(turn, turn * 0.7, 0)
      dummy.scale.setScalar(b.size)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, amount]} frustumCulled={false} raycast={() => null}>
      {kind === 'won' ? <boxGeometry args={[0.13, 0.08, 0.01]} /> : <sphereGeometry args={[0.12, 12, 10]} />}
      <meshStandardMaterial roughness={kind === 'won' ? 0.6 : 0.15} />
    </instancedMesh>
  )
}

/** Where the gizmo starts. From then on it turns by itself. */
const STRAIGHT: Vec3 = [0, 0, 0]
const ANGLED: Vec3 = [0.08, -0.32, 0]

interface Props {
  game: GameState
  flipped: boolean
  onPress: (panel: number, input: string) => void
  /** For the tutorial: the front panel to zoom in on, or null for all of them. Leave out to let the player spin it. */
  focus?: number | null
  /** For the home page: stands at an angle and turns to look at the pointer. */
  curious?: boolean
  /** Stops drawing, to save battery while the gizmo is out of sight. */
  paused?: boolean
  /** The first picture is on the screen. */
  onReady?: () => void
}

function Gizmo({ game, flipped, onPress, curious }: Pick<Props, 'game' | 'flipped' | 'onPress' | 'curious'>) {
  const body = useRef<Group>(null)
  const shake = useRef(0)
  const { id, type } = game.event

  useEffect(() => {
    if (type === 'oops' || type === 'lost') shake.current = 1
  }, [id, type])

  useFrame(({ clock, pointer }, dt) => {
    const g = body.current
    if (!g) return
    const t = clock.elapsedTime
    shake.current = Math.max(0, shake.current - dt * 1.8)
    const wobble = calm ? 0 : 1
    const dance = game.status === 'won' ? 5 : 1
    g.position.x = Math.sin(t * 55) * 0.12 * shake.current * wobble
    g.position.y = Math.sin(t * 1.4 * dance) * 0.04 * dance * wobble
    g.rotation.z = Math.sin(t * 0.9 * dance) * 0.012 * dance * wobble
    const [x, y] = curious
      ? [ANGLED[0] - pointer.y * 0.14 * wobble, ANGLED[1] + pointer.x * 0.3 * wobble]
      : [0, flipped ? Math.PI : 0]
    g.rotation.x = MathUtils.damp(g.rotation.x, x, 6, dt)
    g.rotation.y = MathUtils.damp(g.rotation.y, y, 6, dt)
  })

  return (
    <group ref={body} rotation={curious ? ANGLED : STRAIGHT}>
      <RoundedBox args={[4.4, 4.4, 1.6]} radius={0.28} smoothness={5} castShadow>
        <meshStandardMaterial color={game.status === 'lost' ? '#7ae582' : '#7a4fd0'} roughness={0.35} />
      </RoundedBox>
      {/* Feet, antenna and handles: pure silliness. */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 1.2, -2.35, 0.1]} scale={[1, 0.55, 1.3]}>
            <sphereGeometry args={[0.42, 24, 16]} />
            <meshStandardMaterial color="#ff9f1c" roughness={0.5} />
          </mesh>
          <mesh position={[s * 2.2, 0, 0]}>
            <torusGeometry args={[0.38, 0.1, 12, 28]} />
            <meshStandardMaterial color="#ffd166" roughness={0.4} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.35, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.4, 12]} />
        <meshStandardMaterial color="#ffd166" />
      </mesh>
      <mesh position={[0, 2.62, 0]}>
        <sphereGeometry args={[0.17, 24, 16]} />
        <meshStandardMaterial
          color={['#06d6a0', '#ffd166', '#ff7a1c', '#ef476f'][game.oops]}
          emissive={['#06d6a0', '#ffd166', '#ff7a1c', '#ef476f'][game.oops]}
          emissiveIntensity={0.5}
        />
      </mesh>
      {game.panels.map((panel, i) => (
        <group key={i} position={SPOTS[i].position} rotation={[0, SPOTS[i].back ? Math.PI : 0, 0]}>
          <PanelView panel={panel} onPress={(input) => onPress(i, input)} />
        </group>
      ))}
    </group>
  )
}

export function GizmoScene({ focus, paused, onReady, ...props }: Props) {
  const { status } = props.game
  return (
    <Canvas
      // A long press on the sleepy button must not open a menu.
      onContextMenu={(e) => e.preventDefault()}
      // Two frames later the first picture is really there.
      onCreated={() => requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()))}
      frameloop={paused ? 'never' : 'always'}
      flat
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ fov: FOV, position: [0, 0, 10] }}
    >
      {focus === undefined ? <FitCamera /> : <GuideCamera focus={focus} />}
      <hemisphereLight args={['#ffffff', '#ffd9a0', 1.6]} />
      <directionalLight position={[3, 5, 8]} intensity={2} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-3, 3, -8]} intensity={1.4} />
      <Gizmo {...props} />
      {status !== 'playing' && <Burst kind={status} />}
      {focus === undefined && (
        <OrbitControls
          // Lets the sleepy button hold the gizmo still.
          makeDefault
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={(Math.PI * 2) / 3}
          rotateSpeed={0.7}
        />
      )}
    </Canvas>
  )
}
