import { createContext, useContext, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { V3 } from '../lib/layout'

export const P = { ivory: '#F8F5EB', sage: '#B7CEB8', forest: '#173D36', blue: '#4877C9', terra: '#DC7964', mustard: '#E4B653', emerald: '#4F957B', grey: '#D6D3C9' }
export const DimCtx = createContext(1)
export const RM = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function M({ c, op = 1, rough = 0.85, metal = 0, em, ei = 0, map }: { c: string; op?: number; rough?: number; metal?: number; em?: string; ei?: number; map?: THREE.Texture | null }) {
  const dim = useContext(DimCtx); const o = op * dim
  return <meshStandardMaterial color={c} roughness={rough} metalness={metal} transparent={o < 0.99} opacity={o} depthWrite={o >= 0.99} emissive={em || '#000000'} emissiveIntensity={ei} map={map || null} />
}
type B = { p?: V3; s?: V3; c: string; op?: number; ry?: number; rx?: number; rz?: number; cast?: boolean; em?: string; ei?: number; rough?: number; metal?: number }
/** Box whose origin is the bottom centre. */
export function Bx({ p = [0, 0, 0], s = [1, 1, 1], c, op, ry = 0, rx = 0, rz = 0, cast = true, em, ei, rough, metal }: B) {
  return <mesh position={[p[0], p[1] + s[1] / 2, p[2]]} rotation={[rx, ry, rz]} castShadow={cast} receiveShadow><boxGeometry args={s} /><M c={c} op={op} em={em} ei={ei} rough={rough} metal={metal} /></mesh>
}
export function Cy({ p = [0, 0, 0], r = 0.5, r2, h = 1, c, seg = 28, op, em, ei, rough, metal, ry = 0 }: { p?: V3; r?: number; r2?: number; h?: number; c: string; seg?: number; op?: number; em?: string; ei?: number; rough?: number; metal?: number; ry?: number }) {
  return <mesh position={[p[0], p[1] + h / 2, p[2]]} rotation={[0, ry, 0]} castShadow receiveShadow><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><M c={c} op={op} em={em} ei={ei} rough={rough} metal={metal} /></mesh>
}
export function Co({ p = [0, 0, 0], r = 0.5, h = 1, c, seg = 24, ry = 0, op }: { p?: V3; r?: number; h?: number; c: string; seg?: number; ry?: number; op?: number }) {
  return <mesh position={[p[0], p[1] + h / 2, p[2]]} rotation={[0, ry, 0]} castShadow><coneGeometry args={[r, h, seg]} /><M c={c} op={op} /></mesh>
}
export function Sp({ p = [0, 0, 0], r = 0.3, c, op, em, ei }: { p?: V3; r?: number; c: string; op?: number; em?: string; ei?: number }) {
  return <mesh position={p} castShadow><sphereGeometry args={[r, 20, 14]} /><M c={c} op={op} em={em} ei={ei} /></mesh>
}
/** Box that eases to a target height. Strictly proportional: height = target, nothing added. */
export function GrowBox({ p = [0, 0, 0], w, d, h, c, op = 1, em, ei = 0, speed = 5, cyl = false }: { p?: V3; w: number; d: number; h: number; c: string; op?: number; em?: string; ei?: number; speed?: number; cyl?: boolean }) {
  const ref = useRef<THREE.Mesh>(null!); const cur = useRef(RM ? h : 0.001); const tgt = useRef(h); tgt.current = h
  useFrame((_, dt) => {
    cur.current += (tgt.current - cur.current) * (RM ? 1 : Math.min(1, dt * speed))
    const hh = Math.max(cur.current, 0.001)
    ref.current.scale.set(w, hh, d); ref.current.position.set(p[0], p[1] + hh / 2, p[2])
  })
  return <mesh ref={ref} castShadow receiveShadow>{cyl ? <cylinderGeometry args={[0.5, 0.5, 1, 28]} /> : <boxGeometry args={[1, 1, 1]} />}<M c={c} op={op} em={em} ei={ei} /></mesh>
}
export function Pad({ p = [0, 0, 0], w = 1.1, d = 1.1, c, h = 0.08, op }: { p?: V3; w?: number; d?: number; c: string; h?: number; op?: number }) {
  return <Bx p={p} s={[w, h, d]} c={c} op={op} />
}
export function useHoverProps(setHover: (h: { text: string; sub?: string } | null) => void, text: string, sub: string | undefined, onClick: () => void) {
  return {
    onPointerOver: (e: any) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; setHover({ text, sub }) },
    onPointerOut: () => { document.body.style.cursor = ''; setHover(null) },
    onClick: (e: any) => { e.stopPropagation(); onClick() },
  }
}
