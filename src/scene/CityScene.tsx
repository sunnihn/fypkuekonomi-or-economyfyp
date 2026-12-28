import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Html, PerformanceMonitor } from '@react-three/drei'
import { DISTRICTS, DistrictKey } from '../lib/layout'
import { DistrictStands, PlatformBuildings } from './Stands'
import { STAND_POS, STAND_QUAD } from '../lib/layout'
import { Board, Trees, Fillers, Lamps, Cars, People } from './Fill'
import Monas from './Monas'
import Env from './Env'
import CameraRig from './CameraRig'
import { useStore, useAppState } from '../store'

const ids = (d: DistrictKey) => Object.keys(STAND_POS).filter(k => STAND_QUAD[k] === d)
const PLAQUE: Record<DistrictKey, [number, number]> = { audiens: [-8.4, -16.2], iklan: [8.4, -16.2], konsumen: [-16.2, 8.4], koneksi: [16.2, 8.4] }
function Plaques() {
  const { focus, go } = useAppState()
  return <>{(Object.keys(DISTRICTS) as DistrictKey[]).map(k => <Html key={k} position={[PLAQUE[k][0], 0.5, PLAQUE[k][1]]} center zIndexRange={[6, 0]}>
    <button className={'plaque ' + (focus === k ? 'on' : '')} style={{ ['--c' as any]: DISTRICTS[k].color }} onClick={() => go(k)}>{DISTRICTS[k].short}</button>
  </Html>)}</>
}
export default function CityScene() {
  const [dpr, setDpr] = useState(1.5)
  const region = useStore(s => s.focus === 'region')
  return <Canvas orthographic shadows dpr={dpr} frameloop={region ? 'never' : 'always'} camera={{ position: [40, 37, 40], zoom: 18, near: 0.1, far: 400 }}
    gl={{ antialias: true, powerPreference: 'high-performance' }}
    onPointerMissed={() => { const s = useStore.getState(); if (s.sel) s.set({ sel: null }) }}>
    <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} />
    <Env />
    <Suspense fallback={null}>
      <Board /><Monas /><PlatformBuildings />
      {(Object.keys(DISTRICTS) as DistrictKey[]).map(d => <DistrictStands key={d} ids={ids(d)} />)}
      <Fillers /><Trees /><Lamps /><Cars /><People /><Plaques />
    </Suspense>
    <CameraRig />
  </Canvas>
}
