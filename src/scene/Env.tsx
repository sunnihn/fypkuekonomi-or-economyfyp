// Time of day (pagi, siang, malam): sky, fog, sun and the window glow all ease to the next setting.
import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useStore, Tod } from '../store'
import { RM } from './prims'

export const NIGHT = { value: 0 }
export const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 })
export const ghostMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, transparent: true, opacity: 0.42, depthWrite: false })
export const blankMat = new THREE.MeshStandardMaterial({ color: '#ece8dc', roughness: 1, metalness: 0 })
export const winMat = new THREE.MeshBasicMaterial({ vertexColors: true })
winMat.onBeforeCompile = sh => {
  sh.uniforms.uNight = NIGHT
  sh.fragmentShader = 'uniform float uNight;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float lit = vColor.r;
    vec3 dayC = mix(vec3(0.40,0.50,0.56), vec3(0.70,0.80,0.84), lit);
    vec3 nightC = mix(vec3(0.03,0.04,0.08), vec3(1.0,0.76,0.38), step(0.5, lit));
    diffuseColor.rgb = mix(dayC, nightC, uNight);`)
}
export const lampMat = new THREE.MeshBasicMaterial({ color: '#fff3d0' })

type EnvDef = { bg: string; fog: string; hemiS: string; hemiG: string; hemiI: number; sunC: string; sunI: number; sun: [number, number, number]; fogNear: number; fogFar: number; night: number; fillC: string; fillI: number }
export const ENV: Record<Tod, EnvDef> = {
  pagi: { bg: '#f1d6bd', fog: '#f0d3b9', hemiS: '#ffe2c4', hemiG: '#9aa089', hemiI: 0.95, sunC: '#ffc387', sunI: 2.1, sun: [30, 12, -4], fogNear: 70, fogFar: 150, night: 0.3, fillC: '#9bb3d6', fillI: 0.35 },
  siang: { bg: '#d9e6ea', fog: '#dce8e6', hemiS: '#fff6e3', hemiG: '#97ab94', hemiI: 0.95, sunC: '#fff2d6', sunI: 2.3, sun: [20, 34, 13], fogNear: 90, fogFar: 190, night: 0, fillC: '#bcd4ff', fillI: 0.3 },
  malam: { bg: '#18223d', fog: '#18223d', hemiS: '#52659b', hemiG: '#1a2230', hemiI: 0.75, sunC: '#a8bdf0', sunI: 0.8, sun: [-16, 26, 20], fogNear: 60, fogFar: 140, night: 1, fillC: '#e7a86a', fillI: 0.25 },
}
const c = (s: string) => new THREE.Color(s)
export default function Env() {
  const { scene } = useThree()
  const hemi = useRef<THREE.HemisphereLight>(null!); const sun = useRef<THREE.DirectionalLight>(null!); const fill = useRef<THREE.DirectionalLight>(null!)
  const bgC = useRef(c(ENV.siang.bg))
  useFrame((_, dt) => {
    const e = ENV[useStore.getState().tod]; const k = RM ? 1 : 1 - Math.exp(-dt * 2.6)
    bgC.current.lerp(c(e.bg), k); scene.background = bgC.current
    if (scene.fog) { (scene.fog as THREE.Fog).color.lerp(c(e.fog), k); (scene.fog as THREE.Fog).near += (e.fogNear - (scene.fog as THREE.Fog).near) * k; (scene.fog as THREE.Fog).far += (e.fogFar - (scene.fog as THREE.Fog).far) * k }
    hemi.current.color.lerp(c(e.hemiS), k); hemi.current.groundColor.lerp(c(e.hemiG), k); hemi.current.intensity += (e.hemiI - hemi.current.intensity) * k
    sun.current.color.lerp(c(e.sunC), k); sun.current.intensity += (e.sunI - sun.current.intensity) * k
    sun.current.position.x += (e.sun[0] - sun.current.position.x) * k; sun.current.position.y += (e.sun[1] - sun.current.position.y) * k; sun.current.position.z += (e.sun[2] - sun.current.position.z) * k
    fill.current.color.lerp(c(e.fillC), k); fill.current.intensity += (e.fillI - fill.current.intensity) * k
    NIGHT.value += (e.night - NIGHT.value) * k
    lampMat.color.lerp(c(e.night > 0.6 ? '#ffd48a' : '#f3ecd8'), k)
  })
  return <>
    <fog attach="fog" args={['#dce8e6', 90, 190]} />
    <hemisphereLight ref={hemi} args={['#fff6e3', '#97ab94', 0.95]} />
    <directionalLight ref={sun} position={[20, 34, 13]} intensity={2.3} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={24} shadow-camera-bottom={-24} shadow-camera-near={1} shadow-camera-far={110} shadow-bias={-0.0004} shadow-normalBias={0.03} />
    <directionalLight ref={fill} position={[-18, 12, -10]} intensity={0.3} color="#bcd4ff" />
  </>
}
