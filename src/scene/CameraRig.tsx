// Orthographic isometric camera. Focus changes tween the target and the zoom in ~0.8 s; the city stays in view.
import { useEffect, useRef } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { useStore } from '../store'
import { DISTRICTS, PLAT_POS, STAND_POS } from '../lib/layout'
import { RM } from './prims'

const DIR = new THREE.Vector3(1, 0.92, 1).normalize()
export function baseZoom(w: number, h: number) { return Math.min(w / 54, (h * 0.86) / 34) }
type View = { tgt: THREE.Vector3; zoom: number; top?: boolean }
export function viewFor(s: ReturnType<typeof useStore.getState>, w: number, h: number): View {
  const Z = baseZoom(w, h); let tgt = new THREE.Vector3(0, 1.4, 0); let zoom = Z
  if (s.sel) {
    const p = s.sel.kind === 'p' ? PLAT_POS[s.sel.id] : STAND_POS[s.sel.id]
    if (p) { tgt = new THREE.Vector3(p[0], s.sel.kind === 'p' ? 2.4 : 0.8, p[2]); zoom = Z * (s.sel.kind === 'p' ? 2.7 : 3.6) }
  } else if (s.focus === 'hub') { tgt = new THREE.Vector3(0, 3, 0); zoom = Z * 2.4 }
  else if (s.focus in DISTRICTS) { const c = DISTRICTS[s.focus as keyof typeof DISTRICTS].c; tgt = new THREE.Vector3(c[0], 0.8, c[1]); zoom = Z * 1.85 }
  zoom *= Math.pow(1.35, s.zoomStep)
  if (s.topView) zoom *= 1.0
  // push the scene up a little so the dock below Monas never covers it
  const shift = w > 860 ? Math.min(110, h * 0.13) : h * 0.16
  const up = new THREE.Vector3(-DIR.x * DIR.y, DIR.x * DIR.x + DIR.z * DIR.z, -DIR.z * DIR.y).normalize()
  tgt = tgt.clone().addScaledVector(up, -shift / zoom)
  return { tgt, zoom: Math.min(Math.max(zoom, Z * 0.6), Z * 9), top: s.topView }
}
export default function CameraRig() {
  const ctl = useRef<any>(null); const { camera, size } = useThree()
  const first = useRef(true)
  const nonce = useStore(s => s.camNonce); const topView = useStore(s => s.topView); const zoomStep = useStore(s => s.zoomStep); const autoRotate = useStore(s => s.autoRotate)
  useEffect(() => {
    const c = ctl.current; if (!c) return
    const cam = camera as THREE.OrthographicCamera
    const v = viewFor(useStore.getState(), size.width, size.height)
    const pos = v.top ? new THREE.Vector3(v.tgt.x, 70, v.tgt.z + 0.01) : v.tgt.clone().addScaledVector(DIR, 80)
    if (first.current) { first.current = false; cam.position.copy(v.tgt).addScaledVector(new THREE.Vector3(0.2, 0.92, 1.4).normalize(), 80); cam.zoom = v.zoom * 0.55; cam.updateProjectionMatrix(); c.target.copy(v.tgt); c.update() }
    const dur = RM ? 0 : 0.85
    gsap.killTweensOf(cam.position); gsap.killTweensOf(c.target); gsap.killTweensOf(cam)
    gsap.to(cam.position, { x: pos.x, y: pos.y, z: pos.z, duration: dur * 1.2, ease: 'power3.inOut' })
    gsap.to(c.target, { x: v.tgt.x, y: v.tgt.y, z: v.tgt.z, duration: dur * 1.2, ease: 'power3.inOut', onUpdate: () => c.update() })
    gsap.to(cam, { zoom: v.zoom, duration: dur * 1.2, ease: 'power3.inOut', onUpdate: () => cam.updateProjectionMatrix() })
  }, [nonce, topView, zoomStep, size.width, size.height])
  useFrame(() => { if (ctl.current) ctl.current.autoRotate = autoRotate && !RM })
  return <OrbitControls ref={ctl} makeDefault enableDamping dampingFactor={0.09} minZoom={8} maxZoom={260} maxPolarAngle={1.3} minPolarAngle={0.05} autoRotateSpeed={0.5} screenSpacePanning />
}
