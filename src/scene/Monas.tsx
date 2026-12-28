// Monas in the middle of the board. Marble tower, golden flame. Click it to get back to the summary.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Mb } from './mb'
import { bodyMat, NIGHT } from './Env'
import { useAppState } from '../store'
import { useHoverProps } from './prims'

export default function Monas() {
  const { go, set } = useAppState()
  const geo = useMemo(() => {
    const b = new Mb(); const M = '#f3eedf', M2 = '#e2dbc6', G = '#d6cfb9'
    b.box(0, 0, 0, 3.1, 0.16, 3.1, G); b.box(0, 0.16, 0, 2.6, 0.22, 2.6, M2)
    for (const [dx, dz, ry] of [[0, 1.5, 0], [0, -1.5, 0], [1.5, 0, Math.PI / 2], [-1.5, 0, Math.PI / 2]] as const) { b.box(dx, 0, dz, 1.0, 0.1, 0.4, M2, ry); b.box(dx * 1.06, 0, dz * 1.06, 0.9, 0.06, 0.3, G, ry) }
    b.box(0, 0.38, 0, 1.9, 0.28, 1.9, M)
    b.cyl(0, 0.66, 0, 1.15, 0.72, 0.42, M, 4, Math.PI / 4)
    b.box(0, 1.08, 0, 1.75, 0.07, 1.75, M2)
    const ob = new THREE.CylinderGeometry(0.4, 0.74, 4.6, 4); ob.rotateY(Math.PI / 4); ob.translate(0, 1.15 + 2.3, 0); b.raw(ob, M)
    for (let i = 0; i < 4; i++) b.box(0, 1.25 + i * 1.0, 0, 0.9 - i * 0.07, 0.03, 0.9 - i * 0.07, M2)
    b.box(0, 5.55, 0, 1.0, 0.14, 1.0, M2); b.box(0, 5.69, 0, 0.62, 0.34, 0.62, M)
    for (const [dx, dz, w, d] of [[0, 0.5, 1.0, 0.02], [0, -0.5, 1.0, 0.02], [0.5, 0, 0.02, 1.0], [-0.5, 0, 0.02, 1.0]] as const) b.box(dx, 5.69, dz, w, 0.12, d, G)
    b.box(0, 6.03, 0, 0.5, 0.05, 0.5, M2); b.pyramid(0, 6.08, 0, 0.42, 0.42, 0.16, G)
    return b.build()
  }, [])
  const flame = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(() => { if (flame.current) flame.current.emissiveIntensity = 0.35 + NIGHT.value * 1.5 })
  const h = useHoverProps(x => set({ hover: x }), 'Monas', 'Pusat kota. Klik untuk ringkasan.', () => go('city'))
  return <group position={[0, 0.15, 0]} {...h}>
    {geo && <mesh geometry={geo} material={bodyMat} castShadow receiveShadow />}
    <group position={[0, 6.24, 0]}>
      <mesh castShadow><sphereGeometry args={[0.17, 14, 10]} /><meshStandardMaterial ref={flame} color="#e8b845" emissive="#e69a2a" emissiveIntensity={0.4} roughness={0.5} /></mesh>
      <mesh position={[0, 0.3, 0]} castShadow><coneGeometry args={[0.15, 0.46, 12]} /><meshStandardMaterial color="#efc24f" emissive="#e69a2a" emissiveIntensity={0.5} roughness={0.5} /></mesh>
    </group>
  </group>
}
