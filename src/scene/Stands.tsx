// One miniature building per measure. The kind of building tells you WHAT is measured; the shape in front of it shows the number.
// Platform towers are different: their number of floors IS the number (one shared scale, so heights compare).
import { useMemo, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useAppState } from '../store'
import { atlas, VARS, mainSeries, ptAt, latestPt, seriesMax, PLATFORMS, platformReach, Series, Pt } from '../lib/data'
import { STAND_POS, PLAT_POS, STAND_QUAD, V3 } from '../lib/layout'
import { Bx, GrowBox, useHoverProps, P, M, RM } from './prims'
import { Figures, Ring3D, Clock3D, Orbit, TrendBars, niceStep } from './Viz'
import { archGeo, towerGeo, C } from './arch'
import { bodyMat, ghostMat, blankMat, winMat } from './Env'

const DCOL: Record<string, string> = { audiens: P.blue, iklan: P.terra, konsumen: P.mustard, koneksi: P.emerald, wilayah: P.emerald }
/** Which kind of building stands for each measure. */
export const ARCH_OF: Record<string, string> = {
  A01: 'komunitas', A02: 'komunitas', A03: 'komunitas', A04: 'jam', A05: 'jam', A06: 'galeri', A07: 'jam', A08: 'galeri', A09: 'jam',
  B06: 'komunitas', B07: 'produksi', B08: 'produksi', B09: 'studio',
  C01: 'agensi', C02: 'layar', C03: 'bursa', C04: 'agensi', C05: 'produksi', C06: 'live', C07: 'layar', C08: 'layar', C09: 'billboard', C10: 'bursa',
  E01: 'warung', E02: 'minimarket', E03: 'live', E04: 'live', E05: 'live', E06: 'supermarket', E07: 'gudang',
  F01: 'service', F02: 'service', F03: 'service', F04: 'service', F05: 'fiber', F06: 'bts', D07: 'bts', D08: 'bts', D09: 'dc',
}
export const ARCH_NAME: Record<string, string> = { komunitas: 'gedung komunitas', jam: 'menara jam', galeri: 'galeri visual', produksi: 'studio produksi', studio: 'studio kreator', agensi: 'gedung agensi', layar: 'gedung layar iklan', bursa: 'pusat perdagangan perhatian', billboard: 'billboard', live: 'studio live commerce', warung: 'warung kelontong', minimarket: 'minimarket', supermarket: 'supermarket', gudang: 'gudang distribusi', service: 'pusat layanan', fiber: 'kawasan fiber', bts: 'menara BTS', dc: 'data center' }

export function pickPoint(s: Series | undefined, year: number, forecast: boolean): { pt: Pt | null; follows: boolean } {
  if (!s) return { pt: null, follows: false }
  const nums = s.pts.filter(p => !p.rng)
  if (nums.length >= 3) return { pt: ptAt(s, year, forecast), follows: true }
  return { pt: latestPt(s, forecast) || nums[nums.length - 1] || null, follows: false }
}
export function Ghost({ w = 0.8, h = 0.8 }: { w?: number; h?: number }) {
  return <mesh position={[0, h / 2 + 0.08, 0]}><boxGeometry args={[w, h, w]} /><meshBasicMaterial color="#8d9a92" transparent opacity={0.5} depthWrite={false} wireframe /></mesh>
}
type Mode = 'normal' | 'ghost' | 'blank'
function Model({ body, win, mode }: { body: THREE.BufferGeometry | null; win: THREE.BufferGeometry | null; mode: Mode }) {
  return <>
    {body && <mesh geometry={body} material={mode === 'blank' ? blankMat : mode === 'ghost' ? ghostMat : bodyMat} castShadow={mode !== 'ghost'} receiveShadow />}
    {win && mode !== 'blank' && <mesh geometry={win} material={winMat} />}
  </>
}
/** Tiny moving things. They only illustrate the kind of activity. They are not counts. */
function Pulse({ y, c }: { y: number; c: string }) {
  const refs = [useRef<THREE.Mesh>(null!), useRef<THREE.Mesh>(null!), useRef<THREE.Mesh>(null!)]
  useFrame(({ clock }) => { refs.forEach((r, i) => { const t = RM ? 0.3 : ((clock.elapsedTime * 0.5 + i / 3) % 1); r.current.scale.setScalar(0.2 + t * 1.5); (r.current.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.55 }) })
  return <group position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>{refs.map((r, i) => <mesh key={i} ref={r}><torusGeometry args={[0.3, 0.012, 6, 36]} /><meshBasicMaterial color={c} transparent opacity={0.5} depthWrite={false} /></mesh>)}</group>
}
function Belt({ p, len, n = 5, col }: { p: V3; len: number; n?: number; col: string[] }) {
  const refs = useRef<THREE.Mesh[]>([])
  useFrame(({ clock }) => { refs.current.forEach((m, i) => { if (!m) return; const t = RM ? i / n : ((clock.elapsedTime * 0.15 + i / n) % 1); m.position.x = -len / 2 + t * len }) })
  return <group position={p}>{Array.from({ length: n }, (_, i) => <mesh key={i} ref={el => { if (el) refs.current[i] = el }} position={[0, 0.05, 0]} castShadow><boxGeometry args={[0.09, 0.09, 0.09]} /><M c={col[i % col.length]} /></mesh>)}</group>
}
function Flow({ a, b, c, n = 4 }: { a: V3; b: V3; c: string; n?: number }) {
  const refs = useRef<THREE.Mesh[]>([])
  useFrame(({ clock }) => { refs.current.forEach((m, i) => { if (!m) return; const t = RM ? i / n : ((clock.elapsedTime * 0.35 + i / n) % 1); m.position.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t) }) })
  return <>{Array.from({ length: n }, (_, i) => <mesh key={i} ref={el => { if (el) refs.current[i] = el }}><sphereGeometry args={[0.03, 8, 6]} /><meshBasicMaterial color={c} /></mesh>)}</>
}
function Motion({ kind, s, acc }: { kind: string; s: number; acc: string }) {
  if (kind === 'bts') return <group scale={s}><Pulse y={2.0} c={acc} /></group>
  if (kind === 'fiber') return <group scale={s}><Flow a={[0, 0.7, 0.1]} b={[-0.38, 0.28, -0.12]} c={acc} /><Flow a={[0, 0.7, 0.1]} b={[0.4, 0.28, 0.22]} c={acc} /></group>
  if (kind === 'live') return <group scale={s}><Belt p={[0.35, 0.24, 0.45]} len={0.5} n={3} col={['#dc7964', '#e4b653', '#4f957b']} /></group>
  if (kind === 'supermarket') return <group scale={s}><Belt p={[0, 0.02, 0.8]} len={1.2} n={4} col={['#dc7964', '#e4b653', '#4877c9']} /></group>
  if (kind === 'gudang') return <group scale={s}><Belt p={[0, 0.2, 0.62]} len={1.1} n={4} col={['#a77b52']} /></group>
  return null
}

function Shape({ vid, s, pt, year, c, op }: { vid: string; s: Series; pt: Pt; year: number; c: string; op: number }) {
  const vis = VARS[vid].vis, v = pt.v
  if (vis === 'figures') { const step = niceStep(seriesMax(s), 30); return <Figures n={Math.round(v / step)} c={c} op={op} /> }
  if (vis === 'ring') return <Ring3D frac={v / 100} c={c} op={op} />
  if (vis === 'clock') { const per = s.unit.includes('week') ? 10080 : s.unit.includes('day') ? 1440 : 60; return <Clock3D frac={v / per} c={c} op={op} /> }
  if (vis === 'orbit') return <Orbit n={v} c={c} op={op} />
  if (vis === 'speed') return <TrendBars s={s} year={year} c={c} width={1.0} hmax={1.4} />
  if (vis === 'tower') { const mx = seriesMax(s) || 1; return <GrowBox w={0.6} d={0.6} h={Math.max((v / mx) * 2.0, 0.03)} c={c} op={op} /> }
  return <TrendBars s={s} year={year} c={c} width={1.0} hmax={1.3} />
}
function Blocks({ vid, c, op }: { vid: string; c: string; op: number }) {
  const list = (atlas.series[vid] || []).filter(x => x.pts.some(p => !p.rng))
  if (!list.length) return <Ghost />
  const u = list[0].unit
  const rows = list.filter(x => x.unit === u).slice(0, 7).map(x => ({ x, p: latestPt(x, true)! })).filter(r => r.p)
  const mx = Math.max(...rows.map(r => Math.abs(r.p.v)), 1e-9)
  return <group>{rows.map((r, i) => <GrowBox key={i} p={[(i - (rows.length - 1) / 2) * 0.15, 0, 0]} w={0.11} d={0.45} h={Math.max((Math.abs(r.p.v) / mx) * 1.4, 0.03)} c={c} op={op * (r.p.st === 'Forecast' ? 0.5 : 1)} />)}</group>
}
function Marker({ s }: { s: number }) {
  const r = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }) => { if (r.current) { r.current.rotation.z = clock.elapsedTime * 0.8; r.current.position.y = 0.16 } })
  return <mesh ref={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.16, 0]}><ringGeometry args={[0.98 * s, 1.08 * s, 40, 1, 0, 4.8]} /><meshBasicMaterial color="#dc7964" /></mesh>
}

export function Stand({ vid }: { vid: string }) {
  const { year, forecast, sel, select, set } = useAppState()
  const meta = VARS[vid]; const pos = STAND_POS[vid]
  const quad = STAND_QUAD[vid]; const col = DCOL[quad] || P.blue
  const s = mainSeries(vid); const { pt } = pickPoint(s, year, forecast)
  const selected = sel?.kind === 'v' && sel.id === vid
  const kind = ARCH_OF[vid] || 'warung'; const sc = quad === 'audiens' ? 0.92 : 1.22
  const geo = useMemo(() => archGeo(kind, col, vid.charCodeAt(1) + vid.charCodeAt(2)), [kind, col, vid])
  const hasAny = !!s && s.pts.some(p => !p.rng) && !!pt
  const h = useHoverProps(x => set({ hover: x }), meta.name, pt ? `${ARCH_NAME[kind]} · ${pt.yl}` : `${ARCH_NAME[kind]} · belum ada angka`, () => select({ kind: 'v', id: vid }))
  const lot = quad === 'audiens' ? 1.62 : 2.2
  return <group position={pos}>
    <group {...h}>
      <Bx p={[0, 0.1, 0]} s={[lot, 0.05, lot]} c={selected ? '#fff3d6' : '#f1ead6'} cast={false} />
      <Bx p={[0, 0.1, lot / 2 + 0.02]} s={[lot, 0.06, 0.07]} c={col} cast={false} />
      <mesh position={[0, 0.8, 0]} visible={false}><boxGeometry args={[lot, 1.6, lot]} /><meshBasicMaterial /></mesh>
    </group>
    <group position={[0, 0.13, -0.3 * sc]} scale={sc}><Model body={geo.body} win={geo.win} mode={!hasAny ? 'blank' : pt!.st === 'Forecast' ? 'ghost' : 'normal'} />{hasAny && <Motion kind={kind} s={1} acc={col} />}</group>
    <group position={[0, 0.13, 0.5 * sc]} scale={0.82}>
      {!hasAny ? <Ghost /> : meta.vis === 'blocks' ? <Blocks vid={vid} c={col} op={pt!.st === 'Forecast' ? 0.5 : 1} /> : <Shape vid={vid} s={s!} pt={pt!} year={year} c={col} op={pt!.st === 'Forecast' ? 0.5 : 1} />}
    </group>
    {selected && <Marker s={lot * 0.5} />}
  </group>
}
export function DistrictStands({ ids }: { ids: string[] }) { return <>{ids.map(id => <Stand key={id} vid={id} />)}</> }
export const ALL_STANDS = Object.keys(STAND_POS)

/** Platform towers. ONE scale for all: one floor = the same number of million ad reach. */
const FLOORS_MAX = 20
function Tower({ p }: { p: (typeof PLATFORMS)[number] }) {
  const { year, forecast, sel, select, set } = useAppState()
  const s = platformReach(p)
  const mx = useMemo(() => Math.max(...PLATFORMS.flatMap(q => { const r = platformReach(q); return r ? r.pts.filter(z => !z.rng).map(z => z.v) : [0] }), 1), [])
  const pt = s ? ptAt(s, year, forecast) : null
  const floors = pt ? Math.max(1, Math.round((pt.v / mx) * FLOORS_MAX)) : 6
  const pos = PLAT_POS[p.name] as V3
  const selected = sel?.kind === 'p' && sel.id === p.name
  const geo = useMemo(() => towerGeo(p.name, floors, p.color), [p.name, floors, p.color])
  const hv = useHoverProps(x => set({ hover: x }), p.label, pt ? `${p.label} · ${pt.yl}` : 'belum ada angka untuk tahun ini', () => select({ kind: 'p', id: p.name }))
  const g = useRef<THREE.Group>(null!); const prev = useRef(floors); const k = useRef(1)
  useEffect(() => { if (prev.current !== floors) { k.current = RM ? 1 : (0.12 + 0.88 * Math.min(prev.current, floors) / Math.max(prev.current, floors)) * (prev.current > floors ? 1.0 : 1.0); k.current = prev.current / floors; prev.current = floors } }, [floors])
  useFrame((_, dt) => { if (!g.current) return; k.current += (1 - k.current) * Math.min(1, dt * 6); g.current.scale.y = k.current })
  const mode: Mode = !pt ? 'blank' : pt.st === 'Forecast' ? 'ghost' : 'normal'
  return <group position={pos} {...hv}>
    <Bx p={[0, 0.1, 0]} s={[2.3, 0.05, 2.3]} c={selected ? '#fff3d6' : '#f1ead6'} cast={false} />
    <Bx p={[0, 0.1, 1.17]} s={[2.3, 0.06, 0.07]} c={P.blue} cast={false} />
    <group ref={g} position={[0, 0.13, 0]}><Model body={geo.body} win={geo.win} mode={mode} /></group>
    {!pt && <group position={[0, 0.13, 0]}><Ghost w={1.5} h={floors * 0.26 + 0.6} /></group>}
    {selected && <Marker s={1.25} />}
  </group>
}
export function PlatformBuildings() { return <>{PLATFORMS.map(p => <Tower key={p.name} p={p} />)}</> }
