// Small reusable data visuals. Each one maps a number to a shape in a way you can explain in one sentence.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Bx, Cy, Sp, GrowBox, M, P, RM } from './prims'
import { Series, Pt, seriesMax } from '../lib/data'

const NICE = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000]
export const niceStep = (max: number, cap = 36) => NICE.find(n => n >= max / cap) ?? 1000

export function Person({ p, c, s = 1, op = 1 }: { p: [number, number, number]; c: string; s?: number; op?: number }) {
  return <group position={p} scale={s}>
    <mesh position={[0, 0.17, 0]} castShadow><capsuleGeometry args={[0.07, 0.14, 4, 10]} /><M c={c} op={op} /></mesh>
    <mesh position={[0, 0.38, 0]} castShadow><sphereGeometry args={[0.07, 12, 10]} /><M c="#f1d9c0" op={op} /></mesh>
  </group>
}
/** n little people in a grid. Each one stands for a fixed amount, stated in the legend. */
export function Figures({ n, c, op = 1, cols = 8, gap = 0.17, origin = [0, 0.08, 0] as [number, number, number] }: { n: number; c: string; op?: number; cols?: number; gap?: number; origin?: [number, number, number] }) {
  const k = Math.min(Math.max(n, 0), 48)
  return <group position={origin}>{Array.from({ length: k }, (_, i) => <Person key={i} p={[((i % cols) - (cols - 1) / 2) * gap, 0, (Math.floor(i / cols)) * gap - 0.2]} c={c} op={op} s={0.9} />)}</group>
}
export function Ring3D({ frac, c, r = 0.42, op = 1, y = 0.1 }: { frac: number; c: string; r?: number; op?: number; y?: number }) {
  const f = Math.min(Math.max(frac, 0), 1)
  return <group position={[0, y + r + 0.05, 0]} rotation={[0, 0, 0]}>
    <mesh castShadow><torusGeometry args={[r, 0.09, 12, 56]} /><M c="#e4e0d3" op={op} /></mesh>
    {f > 0.001 && <mesh castShadow rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[r, 0.12, 12, 56, f * Math.PI * 2]} /><M c={c} op={op} /></mesh>}
  </group>
}
/** Clock face: the coloured wedge is the share of the dial. A 24 hour dial for per-day values, a 60 minute dial for sessions. */
export function Clock3D({ frac, c, r = 0.5, op = 1, y = 0.1 }: { frac: number; c: string; r?: number; op?: number; y?: number }) {
  const f = Math.min(Math.max(frac, 0), 1); const hand = useRef<THREE.Mesh>(null!)
  const cur = useRef(0)
  useFrame((_, dt) => { cur.current += (f - cur.current) * (RM ? 1 : Math.min(1, dt * 3)); if (hand.current) hand.current.rotation.z = -cur.current * Math.PI * 2 })
  return <group position={[0, y + r + 0.04, 0]} rotation={[Math.PI / 2 - 0.35, 0, 0]}>
    <mesh castShadow><cylinderGeometry args={[r, r, 0.1, 40]} /><M c={P.ivory} op={op} /></mesh>
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
      {f > 0.001 && <mesh rotation={[0, 0, Math.PI / 2 - f * Math.PI * 2]}><circleGeometry args={[r * 0.86, 40, 0, f * Math.PI * 2]} /><M c={c} op={op} /></mesh>}
      {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[Math.cos((i / 12) * 6.283) * r * 0.93, Math.sin((i / 12) * 6.283) * r * 0.93, 0.01]}><boxGeometry args={[0.03, 0.03, 0.01]} /><M c={P.forest} op={op} /></mesh>)}
      <mesh ref={hand} position={[0, 0, 0.02]}><boxGeometry args={[0.03, r * 0.8, 0.02]} /><M c={P.forest} op={op} /></mesh>
    </group>
  </group>
}
export function Phone({ p = [0, 0, 0] as [number, number, number], ry = 0, c = P.blue, op = 1, s = 1 }) {
  const tex = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const g = cv.getContext('2d')!
    const gr = g.createLinearGradient(0, 0, 128, 256); gr.addColorStop(0, '#fbf2e0'); gr.addColorStop(1, '#cfe0d0'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256)
    ;['#4877C9', '#DC7964', '#E4B653', '#4F957B'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.roundRect(10, 14 + i * 58, 108, 48, 8); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(30, 38 + i * 58, 11, 0, 7); g.fill() })
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t
  }, [])
  return <group position={p} rotation={[-0.25, ry, 0]} scale={s}>
    <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[0.5, 1, 0.06]} /><M c={P.forest} op={op} rough={0.4} /></mesh>
    <mesh position={[0, 0.5, 0.033]}><planeGeometry args={[0.44, 0.9]} /><meshBasicMaterial map={tex} transparent={op < 1} opacity={op} /></mesh>
  </group>
}
/** Trend bars: one bar per observed point. Missing years have no bar (never interpolated). Forecast bars are see-through. */
export function TrendBars({ s, year, c, width = 2.6, hmax = 1.5 }: { s: Series; year: number; c: string; width?: number; hmax?: number }) {
  const pts = s.pts.filter(p => !p.rng).slice(-14)
  const mx = Math.max(...pts.map(p => Math.abs(p.v)), 1e-9)
  const gap = pts.length > 1 ? width / (pts.length - 1) : 0; const bw = Math.min(0.24, gap * 0.7 || 0.24)
  return <group>{pts.map((p: Pt, i: number) => {
    const x = (i - (pts.length - 1) / 2) * gap; const h = Math.abs(p.v) / mx * hmax; const neg = p.v < 0
    return <GrowBox key={p.o + i} p={[x, 0, 0]} w={bw} d={bw} h={Math.max(h, 0.02)} c={p.y === year ? P.mustard : neg ? P.terra : c} op={p.st === 'Forecast' ? 0.45 : 1} speed={3 + (i % 4)} />
  })}</group>
}
export function Gauge({ frac, c, op = 1, r = 0.45 }: { frac: number; c: string; op?: number; r?: number }) {
  const f = Math.min(Math.max(frac, 0), 1); const needle = useRef<THREE.Mesh>(null!); const cur = useRef(0)
  useFrame((_, dt) => { cur.current += (f - cur.current) * (RM ? 1 : Math.min(1, dt * 3)); if (needle.current) needle.current.rotation.z = Math.PI / 2 - cur.current * Math.PI })
  return <group position={[0, 0.12 + 0.05, 0]} rotation={[-0.3, 0, 0]}>
    <mesh><torusGeometry args={[r, 0.07, 10, 40, Math.PI]} /><M c="#e4e0d3" op={op} /></mesh>
    {f > 0.001 && <mesh rotation={[0, 0, Math.PI - f * Math.PI]}><torusGeometry args={[r, 0.1, 10, 40, f * Math.PI]} /><M c={c} op={op} /></mesh>}
    <mesh ref={needle} position={[0, 0, 0.02]}><boxGeometry args={[0.04, r * 0.9, 0.03]} /><M c={P.forest} op={op} /></mesh>
    <mesh position={[0, 0, 0.02]}><cylinderGeometry args={[0.07, 0.07, 0.04, 12]} /><M c={P.forest} op={op} /></mesh>
  </group>
}
/** Cards orbiting a pole: count is the published average number of platforms used. */
export function Orbit({ n, c, op = 1 }: { n: number; c: string; op?: number }) {
  const g = useRef<THREE.Group>(null!)
  useFrame((_, dt) => { if (g.current && !RM) g.current.rotation.y += dt * 0.7 })
  const k = Math.max(1, Math.round(n))
  return <group position={[0, 0.9, 0]}><Cy p={[0, -0.9, 0]} r={0.05} h={1.3} c={P.grey} op={op} />
    <group ref={g}>{Array.from({ length: k }, (_, i) => { const a = (i / k) * 6.283; return <mesh key={i} position={[Math.cos(a) * 0.5, Math.sin(i * 1.7) * 0.15, Math.sin(a) * 0.5]} rotation={[0, -a, 0]} castShadow><boxGeometry args={[0.22, 0.3, 0.03]} /><M c={['#4877C9', '#DC7964', '#E4B653', '#4F957B'][i % 4]} op={op} /></mesh> })}</group></group>
}
export const seriesPeak = seriesMax
export { Bx, Cy, Sp }
