import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import type { DistrictKey } from './lib/layout'

export type Focus = 'city' | 'hub' | DistrictKey | 'region'
export type Tod = 'pagi' | 'siang' | 'malam'
type S = {
  focus: Focus
  sel: { kind: 'v' | 'p'; id: string } | null; metric: number
  year: number; forecast: boolean; playing: boolean
  regionCode: string | null
  tod: Tod
  hover: { text: string; sub?: string } | null
  dataOpen: boolean; explorer2d: boolean; autoRotate: boolean; topView: boolean; camNonce: number; zoomStep: number
  detail: boolean
  webgl: boolean
  set: (p: Partial<S>) => void
  go: (f: Focus) => void
  select: (sel: S['sel']) => void
  pickProvince: (code: string | null) => void
  resetCam: () => void
}
export const useStore = create<S>((set) => ({
  focus: 'city', sel: null, metric: 0, year: 2025, forecast: false, playing: false,
  regionCode: null, tod: 'siang', hover: null, dataOpen: false, explorer2d: false,
  autoRotate: false, topView: false, camNonce: 0, zoomStep: 0, detail: false, webgl: true,
  set: p => set(p),
  go: f => set(s => ({ focus: f, sel: null, metric: 0, topView: false, zoomStep: 0, detail: false, camNonce: s.camNonce + 1 })),
  select: sel => set(s => ({ sel, metric: 0, detail: false, zoomStep: 0, camNonce: s.camNonce + 1 })),
  pickProvince: code => set(s => ({ regionCode: code, focus: 'region', sel: null, metric: 0, detail: false, camNonce: s.camNonce + 1 })),
  resetCam: () => set(s => ({ camNonce: s.camNonce + 1, topView: false, zoomStep: 0 })),
}))

/** Whole store without `hover`, so moving the mouse over a building does not re-render every component. */
export const useAppState = () => useStore(useShallow(({ hover, ...rest }) => rest))
