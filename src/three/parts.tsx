import { RoundedBox } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useRef } from 'react'
import { CanvasTexture, SRGBColorSpace, type Group } from 'three'
import { DOODLES, type Doodle } from '../game/puzzles'

export type Vec3 = [number, number, number]

const SIZE = 256
const cache = new Map<string, CanvasTexture>()

function texture(key: string, draw: (c: CanvasRenderingContext2D) => void) {
  let found = cache.get(key)
  if (!found) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = SIZE
    draw(canvas.getContext('2d')!)
    found = new CanvasTexture(canvas)
    found.colorSpace = SRGBColorSpace
    found.anisotropy = 4
    cache.set(key, found)
  }
  return found
}

const glyphTexture = (text: string, color: string) =>
  texture(`glyph:${text}:${color}`, (c) => {
    c.font = `bold ${SIZE * 0.72}px ui-rounded, system-ui, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = color
    c.fillText(text, SIZE / 2, SIZE * 0.54)
  })

const doodleTexture = (doodle: Doodle) =>
  texture(`doodle:${doodle}`, (c) => {
    c.scale(SIZE / 100, SIZE / 100)
    c.strokeStyle = '#d9ffe8'
    c.lineWidth = 6
    c.lineCap = c.lineJoin = 'round'
    c.stroke(new Path2D(DOODLES[doodle]))
  })

function Picture({ map, size, position }: { map: CanvasTexture; size: number; position: Vec3 }) {
  return (
    <mesh position={position} raycast={() => null}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

export const Glyph = ({ text, color = '#3b2a55', ...rest }: { text: string; color?: string; size: number; position: Vec3 }) => (
  <Picture map={glyphTexture(text, color)} {...rest} />
)
export const DoodlePicture = ({ doodle, ...rest }: { doodle: Doodle; size: number; position: Vec3 }) => (
  <Picture map={doodleTexture(doodle)} {...rest} />
)

/** Shows a hand over things that can be pressed. */
export const handCursor = {
  onPointerOver: (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    document.body.style.cursor = 'pointer'
  },
  onPointerOut: () => {
    document.body.style.cursor = ''
  },
}

/** Click props that ignore the end of a drag, so spinning the gizmo never presses anything. */
export function tapProps(onTap: () => void, disabled = false) {
  if (disabled) return {}
  return {
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation()
      if (e.delta <= 10) onTap()
    },
    ...handCursor,
  }
}

interface ButtonProps {
  position: Vec3
  size: [number, number]
  color: string
  glyph: string
  glyphSize?: number
  lit?: boolean
  disabled?: boolean
  onTap: () => void
}

export function Button({ position, size, color, glyph, glyphSize = Math.min(...size) * 0.8, lit, disabled, onTap }: ButtonProps) {
  const cap = useRef<Group>(null)
  const pressed = useRef(0)
  useFrame((_, dt) => {
    pressed.current = Math.max(0, pressed.current - dt * 5)
    if (cap.current) {
      cap.current.position.z = lit ? 0.07 : -0.09 * pressed.current
      cap.current.scale.setScalar(lit ? 1.1 : 1)
    }
  })
  return (
    <group position={position}>
      <group
        ref={cap}
        {...tapProps(() => {
          pressed.current = 1
          onTap()
        }, disabled)}
      >
        <RoundedBox args={[size[0], size[1], 0.16]} radius={0.07} smoothness={3} castShadow>
          <meshStandardMaterial color={color} roughness={0.35} emissive={color} emissiveIntensity={lit ? 0.9 : 0.05} />
        </RoundedBox>
        <Glyph text={glyph} size={glyphSize} position={[0, 0, 0.09]} />
      </group>
    </group>
  )
}
