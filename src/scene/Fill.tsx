// Everything that makes the board feel like a living model: ground, roads, trees, lamps, cars, people and the small filler buildings.
import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Mb, rng, mix } from './mb'
import { C, fillGeo, FillKind, FILL_H } from './arch'
import { bodyMat, winMat, lampMat } from './Env'
import { SOLIDS, PLAZA_R, DISTRICTS, HALF, DistrictKey } from '../lib/layout'
import { RM } from './prims'

/* ---------- paper grain ---------- */
function useGrain(base: string, speck: string, rep = 6) {
  return useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d')!
    g.fillStyle = base; g.fillRect(0, 0, 256, 256); const r = rng(5)
    for (let i = 0; i < 2600; i++) { g.fillStyle = speck; g.globalAlpha = 0.04 + r() * 0.07; g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2) }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; return t
  }, [base, speck, rep])
}

/* ---------- generic instancing ---------- */
type Item = { x: number; y?: number; z: number; ry?: number; s?: number; sy?: number; color?: string }
function Inst({ geo, mat, items, cast = true, receive = true, tint = false }: { geo: THREE.BufferGeometry | null; mat: THREE.Material; items: Item[]; cast?: boolean; receive?: boolean; tint?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return; const o = new THREE.Object3D(); const col = new THREE.Color()
    items.forEach((it, i) => { o.position.set(it.x, it.y || 0, it.z); o.rotation.set(0, it.ry || 0, 0); o.scale.set(it.s || 1, (it.sy ?? it.s) || 1, it.s || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (tint) { col.set(it.color || '#ffffff'); m.setColorAt(i, col) } })
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [items, tint])
  if (!geo || !items.length) return null
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} castShadow={cast} receiveShadow={receive} frustumCulled={false} />
}

/* ---------- ground and roads ---------- */
const QUAD: { k: DistrictKey; sx: number; sz: number; tint: string }[] = [
  { k: 'audiens', sx: -1, sz: -1, tint: '#b9c7a4' }, { k: 'iklan', sx: 1, sz: -1, tint: '#cdc39d' },
  { k: 'konsumen', sx: -1, sz: 1, tint: '#c9cba0' }, { k: 'koneksi', sx: 1, sz: 1, tint: '#acc4a6' },
]
export function Board() {
  const grain = useGrain('#d3d8b9', '#6f7a52', 7); const wood = useGrain('#8a6847', '#3a2614', 3)
  const asphalt = '#66645e', walk = '#dad3be'
  const dashes = useMemo(() => { const a: Item[] = []; for (let t = 6.4; t < HALF - 0.4; t += 1.2) for (const s of [-1, 1]) { a.push({ x: s * t, z: 0 }); a.push({ x: 0, z: s * t, ry: Math.PI / 2 }) } return a }, [])
  const zebra = useMemo(() => { const a: Item[] = []; for (const s of [-1, 1]) for (let i = -3; i <= 3; i++) { a.push({ x: s * 5.9, z: i * 0.3 }); a.push({ x: i * 0.3, z: s * 5.9, ry: Math.PI / 2 }) } return a }, [])
  const dash = useMemo(() => { const m = new Mb().box(0, 0, 0, 0.55, 0.012, 0.07, '#efe9d6'); return m.build() }, [])
  const zeb = useMemo(() => { const m = new Mb().box(0, 0, 0, 0.18, 0.012, 0.9, '#efe9d6'); return m.build() }, [])
  const flat = (w: number, d: number, h: number, y: number, c: string, map?: THREE.Texture) => <mesh position={[0, y + h / 2, 0]} receiveShadow castShadow><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={c} roughness={0.98} map={map || null} /></mesh>
  return <group>
    {flat(34.8, 34.8, 1.0, -1.0, '#8a6847', wood)}
    {flat(34.0, 34.0, 0.06, 0.0, '#e9dfc2')}
    {flat(33.2, 33.2, 0.05, 0.0, '#d3d8b9', grain)}
    {QUAD.map(q => { const x = q.sx * 8.4, z = q.sz * 8.4; return <group key={q.k}>
      <mesh position={[x, 0.07, z]} receiveShadow><boxGeometry args={[14.6, 0.04, 14.6]} /><meshStandardMaterial color={q.tint} roughness={1} map={grain} /></mesh>
      <mesh position={[q.sx * 8.4, 0.1, q.sz * 1.62]} receiveShadow><boxGeometry args={[14.6, 0.05, 0.16]} /><meshStandardMaterial color={DISTRICTS[q.k].color} roughness={0.9} /></mesh>
      <mesh position={[q.sx * 1.62, 0.1, q.sz * 8.4]} receiveShadow><boxGeometry args={[0.16, 0.05, 14.6]} /><meshStandardMaterial color={DISTRICTS[q.k].color} roughness={0.9} /></mesh>
    </group> })}
    {/* avenues + pavement */}
    <mesh position={[0, 0.07, 0]} receiveShadow><boxGeometry args={[33.2, 0.05, 2.5]} /><meshStandardMaterial color={walk} roughness={1} /></mesh>
    <mesh position={[0, 0.07, 0]} receiveShadow><boxGeometry args={[2.5, 0.05, 33.2]} /><meshStandardMaterial color={walk} roughness={1} /></mesh>
    <mesh position={[0, 0.115, 0]} receiveShadow><boxGeometry args={[33.2, 0.03, 1.6]} /><meshStandardMaterial color={asphalt} roughness={1} /></mesh>
    <mesh position={[0, 0.116, 0]} receiveShadow><boxGeometry args={[1.6, 0.03, 33.2]} /><meshStandardMaterial color={asphalt} roughness={1} /></mesh>
    {/* ring road and plaza */}
    <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[PLAZA_R + 0.35, PLAZA_R + 1.5, 64]} /><meshStandardMaterial color={asphalt} roughness={1} /></mesh>
    <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[PLAZA_R + 1.65, 64]} /><meshStandardMaterial color={walk} roughness={1} /></mesh>
    <mesh position={[0, 0.131, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[PLAZA_R + 0.35, PLAZA_R + 1.5, 64]} /><meshStandardMaterial color={asphalt} roughness={1} /></mesh>
    <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[PLAZA_R, 64]} /><meshStandardMaterial color="#e6dfc8" roughness={1} map={grain} /></mesh>
    <mesh position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[PLAZA_R - 0.8, 64]} /><meshStandardMaterial color="#9fb88a" roughness={1} /></mesh>
    {[1.6, 2.4, 3.2].map(r => <mesh key={r} position={[0, 0.152, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r, r + 0.05, 48]} /><meshStandardMaterial color="#cfd9b8" roughness={1} /></mesh>)}
    <mesh position={[0, 0.153, 0]} receiveShadow><boxGeometry args={[PLAZA_R * 2 - 0.2, 0.01, 0.5]} /><meshStandardMaterial color="#e6dfc8" roughness={1} /></mesh>
    <mesh position={[0, 0.153, 0]} receiveShadow><boxGeometry args={[0.5, 0.01, PLAZA_R * 2 - 0.2]} /><meshStandardMaterial color="#e6dfc8" roughness={1} /></mesh>
    <Inst geo={dash} mat={bodyMat} items={dashes.map(d => ({ ...d, y: 0.13 }))} cast={false} />
    <Inst geo={zeb} mat={bodyMat} items={zebra.map(d => ({ ...d, y: 0.13 }))} cast={false} />
  </group>
}

/* ---------- trees ---------- */
function treeGeo(kind: 'bulat' | 'palem') {
  const b = new Mb()
  if (kind === 'bulat') { b.cyl(0, 0, 0, 0.035, 0.05, 0.3, '#7a5a3c', 6); b.sph(0, 0.46, 0, 0.27, '#6f9a58', 1, 0.85, 1); b.sph(0.17, 0.36, 0.07, 0.19, '#5e8a4c'); b.sph(-0.15, 0.38, -0.08, 0.2, '#7fa862') }
  else { b.cyl(0, 0, 0, 0.022, 0.035, 0.75, '#8a6a4a', 6); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; b.box(Math.cos(a) * 0.13, 0.72, Math.sin(a) * 0.13, 0.3, 0.015, 0.06, i % 2 ? '#5f9054' : '#6f9f5c', -a, -0.3) } }
  return b.build()
}
export function Trees() {
  const bulat = useMemo(() => treeGeo('bulat'), []); const palem = useMemo(() => treeGeo('palem'), [])
  const { a, p } = useMemo(() => {
    const r = rng(11); const A: Item[] = [], Pm: Item[] = []; const hue = () => mix('#ffffff', ['#e9f0d8', '#d8e8c8', '#f2ecc8', '#cfe3c0'][Math.floor(r() * 4)], 0.5)
    const place = (x: number, z: number) => { if (r() < 0.22) Pm.push({ x, z, s: 0.9 + r() * 0.5, ry: r() * 6, color: hue() }); else A.push({ x, z, s: 0.75 + r() * 0.6, ry: r() * 6, color: hue() }) }
    for (let t = 6.6; t < HALF - 0.3; t += 1.6) for (const s of [-1, 1]) { place(s * t, 1.42); place(s * (t + 0.8), -1.42); place(1.42, s * t); place(-1.42, s * (t + 0.8)) }
    for (let i = 0; i < 12; i++) { const ang = (i / 12) * 6.283 + 0.2; const rr = PLAZA_R - 0.4; place(Math.cos(ang) * rr, Math.sin(ang) * rr) }
    return { a: A, p: Pm }
  }, [])
  return <><Inst geo={bulat} mat={bodyMat} items={a} tint /><Inst geo={palem} mat={bodyMat} items={p} tint /></>
}

/* ---------- filler buildings ---------- */
const THEME: Record<DistrictKey, [FillKind, number][]> = {
  audiens: [['ruko2', 3], ['ruko3', 2], ['rumah', 2], ['kampung', 1.4], ['kantor', 1], ['apartemen', 0.5], ['masjid', 0.35]],
  iklan: [['kantor', 2.2], ['ruko3', 2], ['ruko2', 1.4], ['bilbord', 1.5], ['apartemen', 1.1], ['gudangK', 0.6]],
  konsumen: [['ruko2', 3], ['ruko3', 2.2], ['rumah', 2], ['kampung', 1.6], ['gudangK', 1], ['masjid', 0.3]],
  koneksi: [['rumah', 2.6], ['kampung', 2], ['ruko2', 1.4], ['btsK', 1.2], ['kantor', 1], ['gudangK', 0.7], ['masjid', 0.3]],
}
function pickKind(r: () => number, t: [FillKind, number][]): FillKind { const tot = t.reduce((s, x) => s + x[1], 0); let v = r() * tot; for (const [k, w] of t) { v -= w; if (v <= 0) return k } return t[0][0] }
const pastel = ['#ffffff', '#f6efe0', '#efe6d4', '#f3e2dc', '#e9efe0', '#e8ecf0', '#f3e9cf']
export function Fillers() {
  const { groups, parks } = useMemo(() => {
    const r = rng(2027); const g: Record<string, Item[]> = {}; const parks: Item[] = []
    const step = 1.3
    for (const q of QUAD) for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) {
      const ax = 2.15 + i * step, az = 2.15 + j * step; if (ax > HALF - 0.55 || az > HALF - 0.55) continue
      const x = q.sx * ax + (r() - 0.5) * 0.1, z = q.sz * az + (r() - 0.5) * 0.1
      if (Math.hypot(x, z) < PLAZA_R + 2.1) continue
      if (SOLIDS.some(s => Math.abs(x - s.x) < s.hw + 0.55 && Math.abs(z - s.z) < s.hd + 0.55)) continue
      if (r() < 0.14) { parks.push({ x, z, s: 0.8 + r() * 0.5, ry: r() * 6, color: pastel[Math.floor(r() * pastel.length)] }); continue }
      let kind = pickKind(r, THEME[q.k]); const near = x + z > 4
      if ((kind === 'apartemen' || kind === 'kantor') && near && r() < 0.8) kind = 'ruko3'
      const faceX = Math.abs(x) < Math.abs(z); const dx = faceX ? -Math.sign(x) : 0, dz = faceX ? 0 : -Math.sign(z)
      ;(g[kind] ||= []).push({ x, z, ry: Math.atan2(dx, dz) + (r() < 0.2 ? Math.PI : 0), s: 0.92 + r() * 0.2, sy: kind === 'ruko2' || kind === 'ruko3' ? 0.9 + r() * 0.35 : 0.95 + r() * 0.15, color: pastel[Math.floor(r() * pastel.length)] })
    }
    return { groups: g, parks }
  }, [])
  const bulat = useMemo(() => treeGeo('bulat'), [])
  return <>
    {(Object.keys(groups) as FillKind[]).map(k => { const geo = fillGeo(k); return <group key={k}><Inst geo={geo.body} mat={bodyMat} items={groups[k]} tint /><Inst geo={geo.win} mat={winMat} items={groups[k]} cast={false} /></group> })}
    <Inst geo={bulat} mat={bodyMat} items={parks} tint />
  </>
}

/* ---------- lamps ---------- */
export function Lamps() {
  const pole = useMemo(() => new Mb().cyl(0, 0, 0, 0.02, 0.03, 0.62, '#3e3b36', 6).box(0, 0.6, 0, 0.17, 0.02, 0.02, '#3e3b36').build(), [])
  const head = useMemo(() => new Mb().box(0, 0.58, 0, 0.07, 0.04, 0.07, '#fff').build(), [])
  const items = useMemo(() => { const a: Item[] = []; for (let t = 6.4; t < HALF - 0.6; t += 3.1) for (const s of [-1, 1]) { a.push({ x: s * t, z: 1.14 }, { x: s * t + 1.5, z: -1.14 }, { x: 1.14, z: s * t }, { x: -1.14, z: s * t + 1.5 }) } return a }, [])
  const heads = useMemo(() => items.map(i => ({ ...i })), [items])
  return <><Inst geo={pole} mat={bodyMat} items={items} /><Inst geo={head} mat={lampMat} items={heads} cast={false} /></>
}

/* ---------- cars and people ---------- */
export function Cars() {
  const geo = useMemo(() => new Mb().box(0, 0.04, 0, 0.36, 0.1, 0.17, '#ffffff').box(-0.02, 0.14, 0, 0.19, 0.08, 0.15, '#6b7378').box(0.1, 0.06, 0, 0.04, 0.03, 0.15, '#3e3b36').build(), [])
  const lanes = useMemo(() => {
    const r = rng(77); const L: { ax: 'x' | 'z'; sgn: number; off: number; lo: number; hi: number; t: number; sp: number; col: string }[] = []
    const paint = ['#e4b653', '#dc7964', '#4877c9', '#f4f0e4', '#4f957b', '#c9473d', '#e9e3d2']
    for (const ax of ['x', 'z'] as const) for (const side of [-1, 1]) for (const dir of [-1, 1]) for (let n = 0; n < 2; n++) {
      const lo = side < 0 ? -HALF + 0.4 : PLAZA_R + 2.0, hi = side < 0 ? -(PLAZA_R + 2.0) : HALF - 0.4
      L.push({ ax, sgn: dir, off: dir * 0.42, lo, hi, t: r(), sp: 0.05 + r() * 0.04, col: paint[Math.floor(r() * paint.length)] })
    }
    return L
  }, [])
  const ring = useMemo(() => Array.from({ length: 4 }, (_, i) => ({ a: (i / 4) * 6.283, sp: 0.14 + i * 0.02, col: ['#e4b653', '#4877c9', '#f4f0e4', '#dc7964'][i] })), [])
  const ref = useRef<THREE.InstancedMesh>(null!)
  const n = lanes.length + ring.length
  useLayoutEffect(() => { const c = new THREE.Color(); [...lanes, ...ring].forEach((l, i) => { c.set(l.col); ref.current.setColorAt(i, c) }); ref.current.instanceColor!.needsUpdate = true }, [])
  const o = useMemo(() => new THREE.Object3D(), [])
  useFrame((_, dt) => {
    lanes.forEach((l, i) => {
      if (!RM) l.t = (l.t + dt * l.sp) % 1
      const u = l.sgn > 0 ? l.t : 1 - l.t; const p = l.lo + (l.hi - l.lo) * u
      if (l.ax === 'x') { o.position.set(p, 0.135, l.off); o.rotation.y = l.sgn > 0 ? 0 : Math.PI } else { o.position.set(l.off, 0.135, p); o.rotation.y = l.sgn > 0 ? Math.PI / 2 : -Math.PI / 2 }
      o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix)
    })
    ring.forEach((c, j) => { if (!RM) c.a += dt * c.sp; const rr = PLAZA_R + 0.92; o.position.set(Math.cos(c.a) * rr, 0.14, -Math.sin(c.a) * rr); o.rotation.y = c.a - Math.PI / 2 * 0 + 0; o.rotation.y = c.a; o.updateMatrix(); ref.current.setMatrixAt(lanes.length + j, o.matrix) })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return geo ? <instancedMesh ref={ref} args={[geo, bodyMat, n]} castShadow frustumCulled={false} /> : null
}
export function People() {
  const geo = useMemo(() => new Mb().cyl(0, 0, 0, 0.03, 0.04, 0.12, '#ffffff', 6).sph(0, 0.16, 0, 0.032, '#e8cfb4').build(), [])
  const items = useMemo(() => { const r = rng(5); const a: Item[] = []; const col = ['#4877c9', '#dc7964', '#e4b653', '#4f957b', '#f4f0e4', '#8a6b9a']
    for (let i = 0; i < 46; i++) { const ang = r() * 6.283, rr = 1.9 + r() * (PLAZA_R - 2.4); a.push({ x: Math.cos(ang) * rr, y: 0.15, z: Math.sin(ang) * rr, s: 1, color: col[Math.floor(r() * col.length)] }) }
    for (let i = 0; i < 26; i++) { const t = (r() < 0.5 ? -1 : 1) * (6.5 + r() * 8); const side = r() < 0.5 ? 1.0 : -1.0; if (r() < 0.5) a.push({ x: t, y: 0.1, z: side * 1.2, color: col[Math.floor(r() * col.length)] }); else a.push({ x: side * 1.2, y: 0.1, z: t, color: col[Math.floor(r() * col.length)] }) }
    return a }, [])
  return <Inst geo={geo} mat={bodyMat} items={items} tint />
}
export { Inst }
