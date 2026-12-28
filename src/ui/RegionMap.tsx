// Flat vintage map of the 38 provinces. Colour = share of people online in 2025 (D01). One measure, so no made-up composite score.
import { useMemo } from 'react'
import { useStore, useAppState } from '../store'
import { atlas, fmt } from '../lib/data'
import { LANDMARKS } from '../lib/layout'

const LON0 = 94.6, LAT0 = 6.4, K = 21.2
const px = (lon: number) => (lon - LON0) * K, py = (lat: number) => (LAT0 - lat) * K
const vals = atlas.provinces.map(p => p.d01?.['2025']).filter((v): v is number => v != null)
export const D01_RANGE = { lo: Math.floor(Math.min(...vals)), hi: Math.ceil(Math.max(...vals)) }
const STOPS = ['#f1e6bd', '#c9d99a', '#78ac84', '#3d8068', '#1b4a40']
export function d01Color(v: number | null | undefined) {
  if (v == null) return null
  const t = Math.min(1, Math.max(0, (v - D01_RANGE.lo) / (D01_RANGE.hi - D01_RANGE.lo))); const f = t * (STOPS.length - 1); const i = Math.min(STOPS.length - 2, Math.floor(f)); const u = f - i
  const a = parse(STOPS[i]), b = parse(STOPS[i + 1]); return '#' + a.map((x, k) => Math.round(x + (b[k] - x) * u).toString(16).padStart(2, '0')).join('')
}
const parse = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const ISLANDS: [string, number, number][] = [['Sumatera', 100.6, -0.2], ['Jawa', 110.2, -8.2], ['Kalimantan', 114, 0.4], ['Sulawesi', 121.2, -2.3], ['Papua', 137, -4.2], ['Nusa Tenggara', 120.5, -9.6], ['Maluku', 128.2, -3.2]]

export default function RegionMap() {
  const { regionCode, pickProvince } = useAppState()
  const shapes = useMemo(() => atlas.provinces.map(p => ({ p, d: p.rings.map(r => 'M' + r.map(([lo, la]) => `${px(lo).toFixed(1)},${py(la).toFixed(1)}`).join('L') + 'Z').join('') })), [])
  const sel = shapes.find(s => s.p.code === regionCode)
  const pins = LANDMARKS.map((l, i) => ({ n: i + 1, p: atlas.provinces.find(p => p.code === l.code) })).filter(x => x.p)
  const set = useStore.getState().set
  return <div className="regionmap">
    <svg viewBox="0 0 1000 400" role="group" aria-label="Peta provinsi Indonesia. Warna menunjukkan persen penduduk yang memakai internet pada 2025.">
      <defs>
        <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#e9e3cf" /><line x1="0" y1="0" x2="0" y2="6" stroke="#b9b199" strokeWidth="1.4" /></pattern>
        <pattern id="wave" width="26" height="12" patternUnits="userSpaceOnUse"><path d="M0 6q6.5-6 13 0t13 0" fill="none" stroke="#b8cbd0" strokeWidth=".8" opacity=".6" /></pattern>
      </defs>
      <rect width="1000" height="400" fill="#dfe9e6" /><rect width="1000" height="400" fill="url(#wave)" />
      {shapes.map(({ p, d }) => { const v = p.d01?.['2025']; const fill = d01Color(v) || 'url(#hatch)'
        return <path key={p.code} d={d} fill={fill} stroke="#f7f0dc" strokeWidth="1" strokeLinejoin="round" tabIndex={0} role="button" className={'prov ' + (p.code === regionCode ? 'on' : '')}
          aria-label={`${p.name}. ${v != null ? `Pengguna internet 2025: ${fmt(v)} persen.` : 'Data belum ada.'}`}
          onClick={() => pickProvince(p.code)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickProvince(p.code) } }}
          onPointerEnter={() => set({ hover: { text: p.name, sub: v != null ? `Pengguna internet 2025: ${fmt(v)}%` : 'Data belum ada' } })} onPointerLeave={() => set({ hover: null })} />
      })}
      {sel && <path d={sel.d} fill="none" stroke="#c9674c" strokeWidth="2.6" strokeLinejoin="round" pointerEvents="none" />}
      {ISLANDS.map(([n, lo, la]) => <text key={n} x={px(lo)} y={py(la)} className="island" textAnchor="middle">{n}</text>)}
      {pins.map(({ n, p }) => <g key={n} transform={`translate(${px(p!.c[0])},${py(p!.c[1])})`} pointerEvents="none"><circle r="7" fill="#c9674c" stroke="#fbf7ea" strokeWidth="1.5" /><text y="3" textAnchor="middle" className="pinno">{n}</text></g>)}
      <g transform="translate(930,340)" opacity=".75" pointerEvents="none"><circle r="22" fill="none" stroke="#6b7a72" strokeWidth="1" /><path d="M0-26L5 0 0 26-5 0z" fill="#c9674c" /><path d="M-26 0L0-5 26 0 0 5z" fill="#6b7a72" opacity=".6" /><text y="-30" textAnchor="middle" className="pinno" fill="#44564e">U</text></g>
    </svg>
    <div className="maplegend" aria-hidden="true"><div className="legend-bar" style={{ background: `linear-gradient(90deg, ${STOPS.join(',')})` }} /><div className="legend-ends"><span>{D01_RANGE.lo}%</span><span>penduduk yang pakai internet, 2025</span><span>{D01_RANGE.hi}%</span></div><div className="hatchnote"><i /> Belum ada angka</div></div>
  </div>
}
