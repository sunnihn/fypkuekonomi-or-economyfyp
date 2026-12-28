// Model builder: draws a small architectural model out of boxes, cylinders and roofs into ONE geometry with vertex colours.
// Walls are matte paper and plaster. Windows go into a second geometry so they can light up at night.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const tmp = new THREE.Color()
export class Mb {
  parts: THREE.BufferGeometry[] = []
  /** Add any geometry with one colour. */
  raw(g: THREE.BufferGeometry, color: string) { this.add(g, color); return this }
  private add(g: THREE.BufferGeometry, color: string | number[]) {
    const geo = g.index ? g.toNonIndexed() : g
    geo.deleteAttribute('uv')
    const n = geo.getAttribute('position').count
    const arr = new Float32Array(n * 3)
    if (typeof color === 'string') { tmp.set(color); for (let i = 0; i < n; i++) { arr[i * 3] = tmp.r; arr[i * 3 + 1] = tmp.g; arr[i * 3 + 2] = tmp.b } }
    else for (let i = 0; i < n; i++) { arr[i * 3] = color[0]; arr[i * 3 + 1] = color[1]; arr[i * 3 + 2] = color[2] }
    geo.setAttribute('color', new THREE.BufferAttribute(arr, 3))
    this.parts.push(geo)
  }
  /** Box. x,z = centre, y = bottom. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: string, ry = 0, rz = 0) {
    const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0)
    if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); this.add(g, color); return this
  }
  cyl(x: number, y: number, z: number, rt: number, rb: number, h: number, color: string, seg = 16, ry = 0) {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(0, h / 2, 0); if (ry) g.rotateY(ry); g.translate(x, y, z); this.add(g, color); return this
  }
  cone(x: number, y: number, z: number, r: number, h: number, color: string, seg = 12) { return this.cyl(x, y, z, 0.001, r, h, color, seg) }
  sph(x: number, y: number, z: number, r: number, color: string, sx = 1, sy = 1, sz = 1) {
    const g = new THREE.SphereGeometry(r, 12, 9); g.scale(sx, sy, sz); g.translate(x, y, z); this.add(g, color); return this
  }
  tor(x: number, y: number, z: number, r: number, t: number, color: string, rx = 0, ry = 0) {
    const g = new THREE.TorusGeometry(r, t, 8, 24); g.rotateX(rx); g.rotateY(ry); g.translate(x, y, z); this.add(g, color); return this
  }
  /** Gable roof: ridge runs along z. w = eave to eave, d = length, h = ridge height above y. */
  gable(x: number, y: number, z: number, w: number, d: number, h: number, color: string, ry = 0, over = 0.06) {
    const s = new THREE.Shape(); s.moveTo(-w / 2 - over, 0); s.lineTo(w / 2 + over, 0); s.lineTo(0, h); s.closePath()
    const g = new THREE.ExtrudeGeometry(s, { depth: d + over * 2, bevelEnabled: false }); g.translate(0, 0, -(d + over * 2) / 2)
    if (ry) g.rotateY(ry); g.translate(x, y, z); this.add(g, color); return this
  }
  /** Hip / pyramid roof on a square-ish base. */
  pyramid(x: number, y: number, z: number, w: number, d: number, h: number, color: string, ry = 0) {
    const g = new THREE.ConeGeometry(0.5, h, 4); g.rotateY(Math.PI / 4); g.scale(w * Math.SQRT2, 1, d * Math.SQRT2); g.translate(0, h / 2, 0)
    if (ry) g.rotateY(ry); g.translate(x, y, z); this.add(g, color); return this
  }
  /** Saw-tooth roof strip (n teeth) along x. */
  saw(x: number, y: number, z: number, w: number, d: number, h: number, n: number, color: string, glass = '#cfd8d4') {
    const tw = w / n
    for (let i = 0; i < n; i++) {
      const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(tw, 0); s.lineTo(tw, h); s.closePath()
      const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(x - w / 2 + i * tw, y, z - d / 2); this.add(g, color)
      this.box(x - w / 2 + i * tw + tw * 0.5, y + 0.01, z + d / 2 + 0.001, tw * 0.9, h * 0.8, 0.01, glass)
    }
    return this
  }
  /** Window rectangle on a wall. lit: 1 = lamp on at night, 0 = dark room. side: 0 front(+z) 1 right(+x) 2 back 3 left. */
  win(cx: number, cy: number, cz: number, w: number, h: number, side: number, lit: number) {
    const g = new THREE.BoxGeometry(side % 2 ? 0.025 : w, h, side % 2 ? w : 0.025); g.translate(cx, cy + h / 2, cz)
    this.add(g, [lit, lit, lit]); return this
  }
  build(): THREE.BufferGeometry | null {
    if (!this.parts.length) return null
    const g = mergeGeometries(this.parts, false)!; g.computeBoundingSphere(); this.parts.forEach(p => p.dispose()); return g
  }
}
/** Deterministic random so every reload gives the same city. */
export function rng(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 } }
export function mix(a: string, b: string, t: number) { return '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString() }

/** Windows on one face of a block. Keeps rows aligned and lights a share of them at night. */
export function windows(w: Mb, cx: number, cz: number, width: number, depth: number, y0: number, floors: number, fh: number, per: number, ww: number, wh: number, litShare: number, r: () => number, faces: number[] = [0, 1, 2, 3], shutter?: { b: Mb; color: string }) {
  for (const side of faces) {
    const len = side % 2 ? depth : width
    const n = Math.max(1, Math.round(len * per))
    for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) {
      const off = ((i + 0.5) / n - 0.5) * len; const lit = r() < litShare ? 1 : 0.18
      const y = y0 + f * fh + (fh - wh) / 2
      if (side === 0) w.win(cx + off, y, cz + depth / 2 + 0.002, ww, wh, 0, lit)
      if (side === 2) w.win(cx - off, y, cz - depth / 2 - 0.002, ww, wh, 2, lit)
      if (side === 1) w.win(cx + width / 2 + 0.002, y, cz - off, ww, wh, 1, lit)
      if (side === 3) w.win(cx - width / 2 - 0.002, y, cz + off, ww, wh, 3, lit)
      if (shutter && side === 0) { shutter.b.box(cx + off - ww * 0.62, y, cz + depth / 2 + 0.012, ww * 0.22, wh, 0.02, shutter.color); shutter.b.box(cx + off + ww * 0.62, y, cz + depth / 2 + 0.012, ww * 0.22, wh, 0.02, shutter.color) }
    }
  }
}
