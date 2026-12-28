// Small buildings that tell you what kind of place it is. Fronts face +z. All matte, all hand-built from simple parts.
import * as THREE from 'three'
import { Mb, rng, windows, mix } from './mb'

export const C = { cream: '#ede3c8', plaster: '#e3d3ae', ochre: '#d6b878', brick: '#b8694e', tile: '#b4573b', seng: '#8f9593', glass: '#9db4bd', dark: '#4a463f', white: '#f4f0e4', wood: '#a77b52', blue: '#4877C9', terra: '#DC7964', mustard: '#E4B653', emerald: '#4F957B', forest: '#173D36', concrete: '#b9b6ab', red: '#c9473d', sage: '#bccaa4' }

type Fn = (b: Mb, w: Mb, r: () => number, acc: string) => void
const ARCH: Record<string, Fn> = {
  // creator studio: ring light, saw-tooth roof, camera on a mast
  studio: (b, w, r, acc) => {
    b.box(0, 0, 0, 1.2, 0.62, 0.9, C.cream); b.box(-0.18, 0.62, -0.05, 0.78, 0.34, 0.7, mix(C.cream, acc, 0.35))
    b.saw(0.2, 0.62, 0.0, 0.5, 0.8, 0.2, 3, C.concrete)
    b.tor(0.4, 0.62, 0.47, 0.17, 0.03, C.white); b.cyl(0.4, 0.4, 0.46, 0.02, 0.02, 0.28, C.dark, 6)
    b.box(0, 0.36, 0.5, 1.0, 0.035, 0.2, acc); b.box(-0.32, 0, 0.452, 0.24, 0.34, 0.02, C.dark)
    b.cyl(-0.5, 0.96, -0.2, 0.012, 0.012, 0.4, C.dark, 6); b.box(-0.5, 1.34, -0.2, 0.08, 0.05, 0.08, C.dark)
    windows(w, 0, 0, 1.2, 0.9, 0.12, 1, 0.4, 2.4, 0.16, 0.18, 0.55, r, [0, 1, 3]); windows(w, -0.18, -0.05, 0.78, 0.7, 0.68, 1, 0.3, 2.6, 0.16, 0.14, 0.6, r, [0, 3])
  },
  // digital cinema: marquee, poster boards, tall vertical sign
  bioskop: (b, w, r, acc) => {
    b.box(0, 0, 0, 1.3, 0.8, 0.95, mix(C.plaster, C.brick, 0.25)); b.box(0, 0.8, -0.1, 1.1, 0.22, 0.7, C.concrete)
    b.box(0, 0.34, 0.62, 1.2, 0.05, 0.3, acc); b.box(0, 0.39, 0.77, 1.2, 0.17, 0.03, C.white)
    for (let i = 0; i < 4; i++) b.box(-0.48 + i * 0.32, 0.1, 0.481, 0.2, 0.24, 0.02, [C.mustard, C.terra, C.blue, C.emerald][i])
    b.box(-0.58, 0.8, 0.4, 0.14, 0.7, 0.14, acc); b.box(-0.58, 1.3, 0.48, 0.1, 0.06, 0.02, C.white)
    b.box(0.3, 0.55, 0.48, 0.5, 0.2, 0.02, C.dark)
    windows(w, 0, 0, 1.3, 0.95, 0.2, 1, 0.3, 1.6, 0.14, 0.14, 0.5, r, [1, 3])
  },
  // gallery: white cube, glass wall, framed panels
  galeri: (b, w, r, acc) => {
    b.box(0, 0, 0, 1.2, 0.75, 0.9, C.white); b.box(0.1, 0.75, 0, 0.6, 0.2, 0.7, C.cream)
    b.box(0, 0.1, 0.452, 0.8, 0.45, 0.02, C.glass); b.box(0, 0.58, 0.45, 1.2, 0.04, 0.12, acc)
    for (let i = 0; i < 3; i++) b.box(-0.45 + i * 0.1 * 3, 0.5, 0.455, 0.2, 0.24, 0.03, [C.mustard, C.terra, C.blue][i])
    for (let i = 0; i < 4; i++) b.box(-0.45 + i * 0.3, 0.76, 0.35, 0.22, 0.12, 0.02, [C.terra, C.mustard, C.blue, C.emerald][i])
    windows(w, 0, 0, 1.2, 0.9, 0.12, 1, 0.5, 1.4, 0.2, 0.28, 0.5, r, [1, 3])
  },
  // community hall: joglo style pitched tile roof and open front columns
  komunitas: (b, w, r, acc) => {
    b.box(0, 0, 0, 1.15, 0.12, 0.95, C.concrete); b.box(0, 0.12, -0.1, 0.9, 0.42, 0.55, C.plaster)
    for (let i = 0; i < 4; i++) b.cyl(-0.45 + i * 0.3, 0.12, 0.35, 0.03, 0.03, 0.42, C.wood, 8)
    b.gable(0, 0.54, 0, 1.0, 0.95, 0.3, C.tile, 0); b.gable(0, 0.84, 0, 0.5, 0.5, 0.18, C.tile, 0)
    b.box(0, 0.5, 0.5, 0.9, 0.04, 0.04, acc)
    windows(w, 0, -0.1, 0.9, 0.55, 0.2, 1, 0.3, 2, 0.14, 0.18, 0.5, r, [1, 3])
  },
  // clock tower
  jam: (b, w, r, acc) => {
    b.box(0, 0, 0, 0.9, 0.2, 0.9, C.concrete); b.box(0, 0.2, 0, 0.5, 1.0, 0.5, mix(C.plaster, acc, 0.15))
    b.box(0, 1.2, 0, 0.6, 0.55, 0.6, C.cream)
    b.box(0, 1.27, 0.305, 0.4, 0.4, 0.02, C.white); b.box(0.305, 1.27, 0, 0.02, 0.4, 0.4, C.white)
    b.box(0, 1.46, 0.318, 0.015, 0.14, 0.01, C.dark); b.box(0.04, 1.43, 0.318, 0.1, 0.015, 0.01, C.dark)
    b.box(0.318, 1.46, 0, 0.01, 0.14, 0.015, C.dark)
    b.pyramid(0, 1.75, 0, 0.66, 0.66, 0.42, acc); b.cyl(0, 2.17, 0, 0.012, 0.012, 0.18, C.dark, 6)
    windows(w, 0, 0, 0.5, 0.5, 0.35, 3, 0.27, 1, 0.1, 0.14, 0.4, r)
  },
  // content production: dish, antenna, roller door
  produksi: (b, w, r, acc) => {
    b.box(0, 0, 0, 1.2, 0.6, 0.9, C.concrete); b.box(0.2, 0.6, 0, 0.7, 0.3, 0.8, mix(C.cream, acc, 0.3))
    b.box(-0.2, 0, 0.452, 0.4, 0.34, 0.02, C.dark); for (let i = 0; i < 6; i++) b.box(-0.2, 0.04 + i * 0.05, 0.456, 0.4, 0.012, 0.005, C.concrete)
    b.cyl(-0.45, 0.6, -0.2, 0.02, 0.02, 0.5, C.dark, 6); b.cyl(-0.45, 1.05, -0.2, 0.17, 0.02, 0.1, C.white, 14)
    b.cyl(0.5, 0.9, -0.2, 0.01, 0.01, 0.55, C.red, 6); b.cyl(0.5, 1.4, -0.2, 0.025, 0.025, 0.03, C.red, 6)
    b.box(0.4, 0, 0.5, 0.3, 0.14, 0.2, C.wood)
    windows(w, 0.2, 0, 0.7, 0.8, 0.66, 1, 0.24, 2.2, 0.16, 0.12, 0.6, r, [0, 1, 3])
  },
  // ad agency: glass office with colour fins and a rooftop board
  agensi: (b, w, r, acc) => {
    b.box(0, 0, 0, 1.1, 1.1, 0.85, C.cream); for (let i = 0; i < 5; i++) b.box(-0.45 + i * 0.225, 0.14, 0.43, 0.04, 0.9, 0.06, acc)
    b.box(0, 0, 0.44, 1.1, 0.14, 0.02, C.glass)
    b.box(0, 1.1, 0, 1.15, 0.05, 0.9, C.concrete); b.box(0, 1.15, -0.1, 0.9, 0.5, 0.05, C.white); b.box(0, 1.2, -0.07, 0.8, 0.4, 0.02, acc)
    b.cyl(-0.4, 1.15, -0.1, 0.02, 0.02, 0.08, C.dark, 6); b.cyl(0.4, 1.15, -0.1, 0.02, 0.02, 0.08, C.dark, 6)
    windows(w, 0, 0, 1.1, 0.85, 0.18, 4, 0.23, 3.4, 0.16, 0.14, 0.55, r, [0, 1, 3])
  },
  // billboard on two legs over a tiny shop
  billboard: (b, w, r, acc) => {
    b.box(-0.2, 0, 0.1, 0.8, 0.4, 0.6, C.plaster); b.gable(-0.2, 0.4, 0.1, 0.7, 0.6, 0.14, C.tile)
    b.cyl(-0.4, 0, -0.25, 0.04, 0.04, 1.1, C.dark, 6); b.cyl(0.4, 0, -0.25, 0.04, 0.04, 1.1, C.dark, 6)
    b.box(0, 0.95, -0.25, 1.35, 0.7, 0.06, C.white)
    b.box(0, 0.99, -0.215, 1.27, 0.62, 0.02, acc); b.box(-0.3, 1.1, -0.2, 0.5, 0.18, 0.01, C.white); b.box(0.35, 1.0, -0.2, 0.3, 0.3, 0.01, C.mustard)
    b.box(0, 1.66, -0.25, 1.4, 0.04, 0.12, C.dark)
    windows(w, -0.2, 0.1, 0.8, 0.6, 0.12, 1, 0.3, 2, 0.12, 0.14, 0.5, r, [0, 1])
  },
  // LED screen building
  layar: (b, w, r, acc) => {
    b.box(0, 0, 0, 1.15, 0.95, 0.8, C.concrete); b.box(0, 0.12, 0.401, 1.0, 0.7, 0.03, C.dark)
    ;[C.terra, C.mustard, C.blue, C.emerald, C.white].forEach((c, i) => b.box(-0.4 + i * 0.2, 0.2 + (i % 3) * 0.08, 0.42, 0.14, 0.3 - (i % 2) * 0.1, 0.01, c))
    b.box(0, 0.8, 0.43, 1.0, 0.03, 0.02, acc); b.box(0, 0.95, 0, 1.2, 0.05, 0.85, C.dark)
    b.cyl(0.4, 1.0, -0.2, 0.01, 0.01, 0.4, C.dark, 6)
  },
  // attention exchange: drum building with ticker band and flags
  bursa: (b, w, r, acc) => {
    b.cyl(0, 0, 0, 0.55, 0.6, 0.8, C.cream, 28); b.cyl(0, 0.8, 0, 0.62, 0.62, 0.06, C.concrete, 28)
    b.cyl(0, 0.34, 0, 0.605, 0.605, 0.12, acc, 28); b.cyl(0, 0.86, 0, 0.36, 0.5, 0.3, C.white, 28); b.sph(0, 1.16, 0, 0.3, mix(C.glass, '#ffffff', 0.3), 1, 0.55, 1)
    for (let i = 0; i < 3; i++) { b.cyl(-0.45 + i * 0.45, 0, 0.62, 0.012, 0.012, 0.8, C.dark, 6); b.box(-0.41 + i * 0.45, 0.58, 0.62, 0.1, 0.07, 0.01, [C.terra, C.mustard, C.blue][i]) }
    for (let a = 0; a < 6; a++) { const t = (a / 6) * 6.283; w.win(Math.sin(t) * 0.57, 0.5, Math.cos(t) * 0.57, 0.1, 0.1, a % 2, a % 3 ? 1 : 0.18) }
  },
  // supermarket: wide box, saw-tooth roof, canopy, cart
  supermarket: (b, w, r, acc) => {
    b.box(0, 0, -0.05, 1.4, 0.55, 0.9, C.cream); b.saw(0, 0.55, -0.05, 1.3, 0.8, 0.18, 4, C.concrete)
    b.box(0, 0.08, 0.403, 1.0, 0.36, 0.02, C.glass); b.box(0, 0.4, 0.5, 1.3, 0.04, 0.22, acc); b.box(-0.45, 0.46, 0.46, 0.5, 0.2, 0.03, C.white)
    b.box(0, 0.62, 0.47, 0.5, 0.14, 0.02, acc)
    b.box(0.5, 0, 0.62, 0.18, 0.1, 0.12, C.dark); b.box(0.5, 0.1, 0.62, 0.2, 0.01, 0.14, C.concrete)
    for (let i = 0; i < 5; i++) b.box(-0.6 + i * 0.3, 0, 0.8, 0.02, 0.005, 0.2, C.white)
    windows(w, 0, -0.05, 1.4, 0.9, 0.18, 1, 0.3, 1.2, 0.18, 0.2, 0.5, r, [1, 3])
  },
  // warung kelontong: little house, tile roof, front counter with canopy and crates
  warung: (b, w, r, acc) => {
    b.box(0, 0, -0.05, 0.9, 0.5, 0.75, C.plaster); b.gable(0, 0.5, -0.05, 0.85, 0.75, 0.28, C.tile)
    b.box(0, 0.22, 0.4, 0.95, 0.03, 0.26, acc); b.box(0, 0, 0.45, 0.7, 0.2, 0.14, C.wood)
    for (let i = 0; i < 3; i++) { b.box(-0.25 + i * 0.25, 0.2, 0.46, 0.14, 0.1, 0.1, [C.mustard, C.terra, C.emerald][i]) }
    b.box(0.5, 0, 0.35, 0.16, 0.14, 0.16, C.wood); b.box(0.5, 0.14, 0.35, 0.14, 0.08, 0.14, C.blue)
    b.box(-0.2, 0.26, 0.321, 0.4, 0.13, 0.02, C.white)
    windows(w, 0, -0.05, 0.9, 0.75, 0.2, 1, 0.26, 1.2, 0.13, 0.15, 0.5, r, [1, 3])
  },
  // warehouse: long barrel roof, roller doors, loading dock
  gudang: (b, w, r, acc) => {
    b.box(0, 0, 0, 1.35, 0.55, 0.9, C.concrete)
    { const g = new THREE.CylinderGeometry(0.5, 0.5, 1.34, 20); g.rotateZ(Math.PI / 2); g.scale(1, 0.5, 0.9); g.translate(0, 0.55, 0); b.raw(g, C.seng) }
    for (let i = 0; i < 3; i++) { b.box(-0.4 + i * 0.4, 0, 0.452, 0.3, 0.36, 0.02, acc); for (let k = 0; k < 5; k++) b.box(-0.4 + i * 0.4, 0.04 + k * 0.07, 0.457, 0.3, 0.01, 0.005, C.white) }
    b.box(0, 0, 0.6, 1.35, 0.1, 0.3, C.concrete); for (let i = 0; i < 4; i++) b.box(-0.5 + i * 0.33, 0.1, 0.62, 0.18, 0.14, 0.18, C.wood)
  },
  // minimarket: glass front, coloured sign band
  minimarket: (b, w, r, acc) => {
    b.box(0, 0, 0, 0.95, 0.5, 0.8, C.white); b.box(0, 0.5, 0, 1.0, 0.05, 0.85, C.concrete)
    b.box(0, 0.36, 0.41, 0.98, 0.14, 0.02, C.red); b.box(0, 0.4, 0.42, 0.98, 0.04, 0.02, C.blue)
    b.box(0, 0.06, 0.402, 0.8, 0.26, 0.02, C.glass); b.box(0, 0.32, 0.5, 0.95, 0.03, 0.2, acc)
    b.cyl(0.55, 0, 0.6, 0.02, 0.02, 0.7, C.dark, 6); b.box(0.55, 0.62, 0.6, 0.2, 0.2, 0.03, acc)
    b.box(-0.5, 0, 0.5, 0.12, 0.12, 0.12, C.terra)
  },
  // live commerce studio: ring light pylon and a display table out front (products move on it, see Stands)
  live: (b, w, r, acc) => {
    b.box(-0.1, 0, -0.1, 0.9, 0.55, 0.7, C.cream); b.box(-0.1, 0.55, -0.1, 0.95, 0.04, 0.75, acc)
    b.cyl(-0.55, 0, 0.1, 0.025, 0.025, 1.0, C.dark, 6); b.tor(-0.55, 1.0, 0.16, 0.2, 0.035, C.white)
    b.box(0.35, 0.2, 0.45, 0.6, 0.04, 0.3, C.wood); b.box(0.12, 0, 0.35, 0.04, 0.2, 0.04, C.wood); b.box(0.58, 0, 0.35, 0.04, 0.2, 0.04, C.wood)
    b.box(-0.1, 0.1, 0.262, 0.5, 0.3, 0.02, C.dark); b.box(0.35, 0.36, 0.3, 0.28, 0.02, 0.02, acc)
    windows(w, -0.1, -0.1, 0.9, 0.7, 0.12, 1, 0.3, 1.8, 0.14, 0.16, 0.55, r, [0, 1])
  },
  // BTS tower: lattice legs, antenna panels, equipment shelter
  bts: (b, w, r, acc) => {
    b.box(0.4, 0, 0.3, 0.4, 0.28, 0.32, C.concrete); b.box(0.4, 0.28, 0.3, 0.44, 0.03, 0.36, C.dark)
    const H = 2.0
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const g = new THREE.CylinderGeometry(0.01, 0.016, H, 5); g.translate(0, H / 2, 0); g.rotateZ(-sx * 0.085); g.rotateX(sz * 0.085); g.translate(sx * 0.24, 0, sz * 0.24); b.raw(g, C.white)
    }
    for (let i = 0; i < 8; i++) { const y = 0.1 + i * 0.24; const s = 0.27 * (1 - (y / H) * 0.62) * 2; b.box(0, y, 0, s, 0.012, s, C.white) }
    for (let k = 0; k < 3; k++) { const a = (k / 3) * 6.283 + 0.4; b.box(Math.sin(a) * 0.12, H - 0.32, Math.cos(a) * 0.12, 0.09, 0.3, 0.025, acc, a) }
    b.cyl(0, H, 0, 0.012, 0.012, 0.2, C.red, 6); b.sph(0, H + 0.22, 0, 0.025, C.red)
    for (let k = 0; k < 2; k++) b.cyl(-0.32 + k * 0.1, 0, 0.55, 0.05, 0.05, 0.02, C.sage, 8)
  },
  // data centre: low block, louvres, cooling units on roof
  dc: (b, w, r, acc) => {
    b.box(0, 0, 0, 1.35, 0.55, 0.95, mix(C.concrete, C.cream, 0.4)); for (let i = 0; i < 12; i++) b.box(-0.6 + i * 0.109, 0.1, 0.476, 0.05, 0.36, 0.02, C.seng)
    b.box(0, 0.5, 0.48, 1.36, 0.05, 0.04, acc)
    for (let i = 0; i < 3; i++) { b.cyl(-0.4 + i * 0.4, 0.55, -0.05, 0.14, 0.14, 0.1, C.seng, 14); b.cyl(-0.4 + i * 0.4, 0.65, -0.05, 0.1, 0.1, 0.01, C.dark, 14) }
    b.box(0.5, 0, 0.62, 0.3, 0.2, 0.2, C.dark); b.box(0.5, 0.2, 0.62, 0.32, 0.02, 0.22, C.concrete)
    b.box(-0.5, 0, 0.62, 0.3, 0.12, 0.2, C.emerald)
  },
  // fibre hub: cluster of houses, poles and cable
  fiber: (b, w, r, acc) => {
    const hs: [number, number, number][] = [[-0.38, -0.12, 0.5], [0.12, -0.2, 0.62], [0.4, 0.22, 0.46], [-0.3, 0.3, 0.42]]
    hs.forEach(([x, z, s], i) => { b.box(x, 0, z, 0.38, 0.28, 0.34, i % 2 ? C.plaster : C.cream); b.gable(x, 0.28, z, 0.36, 0.34, 0.16, i % 2 ? C.tile : C.seng) ; windows(w, x, z, 0.38, 0.34, 0.07, 1, 0.2, 2, 0.08, 0.1, 0.5, r, [0]) })
    b.cyl(0.0, 0, 0.1, 0.018, 0.018, 0.75, C.wood, 6); b.box(0, 0.7, 0.1, 0.4, 0.015, 0.015, C.wood); b.cyl(0.0, 0.44, 0.1, 0.07, 0.07, 0.06, acc, 10)
  },
  // service centre: small office, big sign, glass front, queue canopy
  service: (b, w, r, acc) => {
    b.box(0, 0, 0, 1.1, 0.7, 0.8, C.cream); b.box(0, 0.7, 0, 1.15, 0.05, 0.85, C.concrete)
    b.box(0, 0.08, 0.402, 0.7, 0.4, 0.02, C.glass); b.box(0, 0.5, 0.42, 1.1, 0.16, 0.03, acc); b.box(0, 0.4, 0.55, 1.1, 0.03, 0.3, acc)
    for (let i = 0; i < 4; i++) b.cyl(-0.45 + i * 0.3, 0, 0.66, 0.018, 0.018, 0.4, C.dark, 6)
    b.cyl(0.45, 0.75, -0.2, 0.012, 0.012, 0.5, C.dark, 6); b.sph(0.45, 1.27, -0.2, 0.05, acc)
    windows(w, 0, 0, 1.1, 0.8, 0.28, 1, 0.3, 2.2, 0.14, 0.14, 0.55, r, [1, 3])
  },
}
export const ARCH_KEYS = Object.keys(ARCH)
const cache = new Map<string, { body: THREE.BufferGeometry | null; win: THREE.BufferGeometry | null }>()
export function archGeo(kind: string, acc: string, seed = 1) {
  const key = kind + acc + seed; const hit = cache.get(key); if (hit) return hit
  const b = new Mb(), w = new Mb(), r = rng(seed * 977 + kind.length * 31)
  ;(ARCH[kind] || ARCH.warung)(b, w, r, acc)
  const out = { body: b.build(), win: w.build() }; cache.set(key, out); return out
}

/** Platform tower. Floors are the data: one floor stands for a fixed number of million ad reach. */
export const FLOOR_H = 0.26
export function towerGeo(kind: string, floors: number, color: string) {
  const key = 'T' + kind + floors + color; const hit = cache.get(key); if (hit) return hit
  const b = new Mb(), w = new Mb(), r = rng(floors * 31 + kind.length)
  const W = 1.5, base = 0.5, H = floors * FLOOR_H
  b.box(0, 0, 0, 1.9, base, 1.9, C.concrete); b.box(0, 0, 0.93, 1.9, 0.06, 0.1, C.white)
  b.box(0, base * 0.55, 0.98, 1.4, 0.05, 0.4, color); for (const x of [-0.6, 0.6]) b.cyl(x, 0, 1.1, 0.025, 0.025, base * 0.55, C.dark, 6)
  b.box(0, 0.04, 0.951, 0.9, base * 0.45, 0.02, C.glass)
  b.box(0, base, 0, W, H, W, mix(color, C.cream, 0.28))
  for (const [cx, cz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.box(cx * (W / 2 + 0.01), base, cz * (W / 2 + 0.01), 0.1, H, 0.1, C.cream)
  for (let f = 4; f < floors; f += 4) b.box(0, base + f * FLOOR_H - 0.015, 0, W + 0.1, 0.03, W + 0.1, C.cream)
  b.box(0, base + H, 0, W + 0.14, 0.07, W + 0.14, C.cream)
  windows(w, 0, 0, W - 0.14, W - 0.14, base + 0.06, floors, FLOOR_H, 2.5, 0.17, 0.13, 0.5, r)
  const y = base + H + 0.07
  b.box(-0.45, y, -0.4, 0.3, 0.18, 0.3, C.concrete); b.cyl(0.4, y, -0.4, 0.2, 0.2, 0.22, C.seng, 12)
  if (kind === 'TikTok') { b.tor(0, y + 0.55, 0.15, 0.36, 0.05, C.white); b.cyl(0, y, 0.15, 0.03, 0.03, 0.2, C.dark, 6); b.box(-0.2, y, -0.2, 0.08, 0.7, 0.3, C.terra); b.box(0.2, y, -0.2, 0.08, 0.5, 0.3, C.blue) }
  else if (kind === 'YouTube') { b.box(0, y, 0.3, 1.2, 0.05, 0.2, C.dark); b.box(0, y + 0.05, 0.3, 1.1, 0.7, 0.06, C.red); const g = new THREE.CylinderGeometry(0.2, 0.2, 0.04, 3); g.rotateX(Math.PI / 2); g.rotateZ(-Math.PI / 2); g.translate(0.04, y + 0.4, 0.35); b.raw(g, '#ffffff') }
  else if (kind === 'Instagram') { for (let i = 0; i < 4; i++) b.box(-0.45 + i * 0.3, y, 0.1, 0.2, 0.5 + (i % 2) * 0.15, 0.05, [C.terra, C.mustard, C.blue, C.emerald][i]); b.tor(0, y + 0.95, 0.1, 0.22, 0.04, C.white) }
  else if (kind === 'Facebook') { b.box(0, y, 0.2, 1.0, 0.8, 0.06, C.blue); b.box(-0.1, y + 0.1, 0.24, 0.1, 0.6, 0.02, C.white); b.box(0.0, y + 0.55, 0.24, 0.3, 0.1, 0.02, C.white); b.box(0.0, y + 0.35, 0.24, 0.24, 0.09, 0.02, C.white) }
  else if (kind === 'LinkedIn') { b.cyl(0, y, 0, 0.02, 0.02, 1.2, C.dark, 6); b.box(0, y + 0.8, 0.06, 0.56, 0.4, 0.05, C.blue); b.box(-0.16, y + 0.86, 0.1, 0.08, 0.25, 0.02, C.white) }
  else if (kind === 'X') { b.cyl(0, y, 0, 0.02, 0.02, 1.0, C.dark, 6); b.box(0, y + 0.55, 0.05, 0.09, 0.72, 0.05, C.white, 0, 0.6); b.box(0, y + 0.55, 0.05, 0.09, 0.72, 0.05, C.white, 0, -0.6) }
  else { b.cyl(0, y, 0, 0.02, 0.02, 0.9, C.dark, 6); b.sph(0, y + 0.95, 0, 0.16, C.emerald) }
  const out = { body: b.build(), win: w.build() }; cache.set(key, out); return out
}

/* ---------- filler templates (instanced) ---------- */
const soft = (c: string) => mix(c, '#e9e3d2', 0.38)
export type FillKind = 'ruko2' | 'ruko3' | 'rumah' | 'kampung' | 'kantor' | 'apartemen' | 'masjid' | 'gudangK' | 'bilbord' | 'btsK'
export function fillGeo(kind: FillKind) {
  const key = 'F' + kind; const hit = cache.get(key); if (hit) return hit
  const b = new Mb(), w = new Mb(), r = rng(kind.length * 131 + 7)
  switch (kind) {
    case 'ruko2': case 'ruko3': {
      const fl = kind === 'ruko2' ? 2 : 3, h = fl * 0.34, wd = 0.62, dp = 0.92
      b.box(0, 0, 0, wd, h, dp, soft(C.plaster)); b.box(0, h, 0, wd + 0.04, 0.05, dp + 0.04, soft(C.concrete)); b.box(0, 0.3, 0.5, wd + 0.04, 0.03, 0.14, soft(C.terra))
      b.box(0, h + 0.05, 0.42, wd + 0.04, 0.1, 0.04, soft(C.cream)); b.box(-0.14, 0, 0.462, 0.22, 0.28, 0.02, soft(C.dark)); b.box(0.12, 0, 0.462, 0.2, 0.22, 0.02, soft(C.glass))
      windows(w, 0, 0, wd, dp, 0.36, fl - 1, 0.34, 3, 0.15, 0.17, 0.5, r, [0, 1, 3], { b, color: soft(C.seng) });
      b.box(0.18, h + 0.05, -0.1, 0.2, 0.14, 0.18, soft(C.seng))
      break }
    case 'rumah':
      b.box(0, 0, 0, 0.78, 0.36, 0.7, soft(C.cream)); b.gable(0, 0.36, 0, 0.74, 0.7, 0.3, soft(C.tile)); b.box(-0.18, 0, 0.352, 0.16, 0.26, 0.02, soft(C.wood)); b.box(0, 0, 0.45, 0.78, 0.04, 0.2, soft(C.concrete))
      windows(w, 0, 0, 0.78, 0.7, 0.1, 1, 0.3, 1.6, 0.13, 0.15, 0.5, r, [0, 1, 3]); break
    case 'kampung':
      b.box(0, 0, 0, 0.62, 0.32, 0.6, soft(C.ochre)); b.gable(0, 0.32, 0, 0.64, 0.6, 0.2, soft(C.seng), 0); b.box(0.2, 0, 0.34, 0.2, 0.18, 0.16, soft(C.wood))
      windows(w, 0, 0, 0.62, 0.6, 0.08, 1, 0.24, 1.4, 0.11, 0.13, 0.4, r, [0, 1]); break
    case 'kantor':
      b.box(0, 0, 0, 0.95, 1.7, 0.9, soft(C.cream)); b.box(0, 1.7, 0, 1.0, 0.05, 0.95, soft(C.concrete)); b.box(0.2, 1.75, -0.1, 0.3, 0.14, 0.3, soft(C.seng)); b.cyl(-0.25, 1.75, 0.1, 0.12, 0.12, 0.2, soft(C.seng), 10)
      for (let i = 0; i < 4; i++) b.box(-0.36 + i * 0.24, 0, 0.452, 0.04, 1.7, 0.03, soft(C.concrete))
      windows(w, 0, 0, 0.95, 0.9, 0.2, 6, 0.24, 3, 0.15, 0.13, 0.5, r, [0, 1, 3]); break
    case 'apartemen':
      b.box(0, 0, 0, 0.9, 2.5, 0.8, soft(C.plaster)); for (let f = 0; f < 9; f++) b.box(0, 0.22 + f * 0.26, 0.42, 0.88, 0.03, 0.1, soft(C.white))
      b.box(0, 2.5, 0, 0.94, 0.05, 0.84, soft(C.concrete)); b.box(-0.2, 2.55, 0, 0.3, 0.2, 0.3, soft(C.seng))
      windows(w, 0, 0, 0.9, 0.8, 0.2, 9, 0.26, 3, 0.14, 0.12, 0.5, r, [0, 1, 3]); break
    case 'masjid':
      b.box(0, 0, 0, 0.8, 0.45, 0.8, soft(C.white)); b.cyl(0, 0.45, 0, 0.22, 0.26, 0.12, soft(C.white), 16); b.sph(0, 0.57, 0, 0.26, soft(C.emerald), 1, 0.85, 1)
      b.cyl(0, 0.78, 0, 0.012, 0.012, 0.12, soft(C.mustard), 6); b.cyl(0.52, 0, -0.3, 0.05, 0.06, 1.0, soft(C.white), 10); b.cone(0.52, 1.0, -0.3, 0.07, 0.18, soft(C.emerald), 10)
      windows(w, 0, 0, 0.8, 0.8, 0.1, 1, 0.3, 2, 0.1, 0.22, 0.5, r, [0, 1, 3]); break
    case 'gudangK':
      b.box(0, 0, 0, 1.0, 0.45, 0.8, soft(C.concrete)); b.gable(0, 0.45, 0, 0.9, 0.8, 0.16, soft(C.seng), Math.PI / 2); for (let i = 0; i < 2; i++) b.box(-0.2 + i * 0.4, 0, 0.402, 0.3, 0.3, 0.02, soft(C.blue)); break
    case 'bilbord':
      b.cyl(-0.3, 0, 0, 0.035, 0.035, 0.9, C.dark, 6); b.cyl(0.3, 0, 0, 0.035, 0.035, 0.9, C.dark, 6); b.box(0, 0.5, 0, 0.9, 0.5, 0.05, C.white); b.box(0, 0.54, 0.03, 0.82, 0.42, 0.02, soft(C.terra)); b.box(-0.18, 0.66, 0.045, 0.34, 0.1, 0.01, C.white); break
    case 'btsK': {
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.cyl(sx * 0.07, 0, sz * 0.07, 0.012, 0.016, 1.3, C.white, 5)
      for (let i = 0; i < 5; i++) b.box(0, 0.12 + i * 0.25, 0, 0.16 - i * 0.015, 0.01, 0.16 - i * 0.015, C.white)
      b.box(0, 1.1, 0.09, 0.14, 0.2, 0.03, C.seng); b.cyl(0, 1.3, 0, 0.01, 0.01, 0.15, C.red, 6); break }
  }
  const out = { body: b.build(), win: w.build() }; cache.set(key, out); return out
}
export const FILL_H: Record<FillKind, number> = { ruko2: 0.7, ruko3: 1.05, rumah: 0.66, kampung: 0.52, kantor: 1.75, apartemen: 2.55, masjid: 1.2, gudangK: 0.6, bilbord: 0.9, btsK: 1.4 }
