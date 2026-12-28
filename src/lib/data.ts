// Data access layer. Every number the site shows comes from atlas.json (built from the ATTENTION ATLAS master dataset).
import raw from '../data/atlas.json'
import { labelId } from './labels'

export type Pt = { y: number; yl: string; p: string; v: number; st: string; val: string; s: number; u: string; o: string; rng: boolean; n: string }
export type Series = { label: string; ind: string; platform: string; category: string; unit: string; unitId: string; pts: Pt[] }
export type VarMeta = { id: string; dim: string; name: string; unitTarget: string; source: string; status: string; statusId: string; head: string; vis: string; district: string; insight: string; numObs: number; years: string }
export type Prov = { code: string; name: string; c: [number, number]; rings: number[][][]; d01: Record<string, number | null>; pop: number | null }
export const atlas = raw as unknown as {
  generated: string; stats: any; vars: VarMeta[]; series: Record<string, Series[]>; provinces: Prov[]
  sources: { id: string; name: string; rows: number; numeric: number; url: string; access: string }[]
  library: any[]; quality: any[]; premium: any[]; missing: any[]
}
export const VARS: Record<string, VarMeta> = Object.fromEntries(atlas.vars.map(v => [v.id, v]))
export const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030]

const nf0 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })
const nf1 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 })
const nf2 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })
export function fmt(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return 'NA'
  const a = Math.abs(v)
  return a >= 1000 ? nf0.format(v) : a >= 100 ? nf1.format(v) : nf2.format(v)
}
export const STATUS_ID: Record<string, string> = { Actual: 'Aktual', 'Survey estimate': 'Survei', 'Model estimate': 'Estimasi', Forecast: 'Proyeksi', Derived: 'Turunan' }
export const VAL_ID: Record<string, string> = { Verified: 'Terverifikasi', 'Partially verified': 'Sebagian terverifikasi', Unverified: 'Belum diverifikasi' }

export function ptAt(s: Series | undefined, year: number, forecast: boolean): Pt | null {
  if (!s) return null
  let hit: Pt | null = null
  for (const p of s.pts) if (!p.rng && p.y === year && (forecast || p.st !== 'Forecast')) hit = p
  return hit
}
export function latestPt(s: Series | undefined, forecast = false): Pt | null {
  if (!s) return null
  let hit: Pt | null = null
  for (const p of s.pts) if (!p.rng && (forecast || p.st !== 'Forecast')) hit = p
  return hit
}
export const seriesMax = (s: Series | undefined) => (s ? Math.max(...s.pts.filter(p => !p.rng).map(p => p.v), 0) : 0)
export const mainSeries = (vid: string): Series | undefined => atlas.series[vid]?.[0]
/** Previous point in the same series, strictly before the given point's year. */
export function prevPt(s: Series, p: Pt): Pt | null {
  let hit: Pt | null = null
  for (const q of s.pts) if (!q.rng && q.y < p.y && q.st !== 'Forecast') hit = q
  return hit
}

export type PlatformDef = { name: string; label: string; vid: string | null; match: string; color: string }
export const PLATFORMS: PlatformDef[] = [
  { name: 'TikTok', label: 'TikTok', vid: 'B01', match: 'TikTok', color: '#1d1d2b' },
  { name: 'YouTube', label: 'YouTube', vid: 'B03', match: 'YouTube', color: '#c9473d' },
  { name: 'Instagram', label: 'Instagram', vid: 'B02', match: 'Instagram', color: '#d9738f' },
  { name: 'Facebook', label: 'Facebook', vid: 'B04', match: 'Facebook', color: '#4877C9' },
  { name: 'LinkedIn', label: 'LinkedIn', vid: 'B05', match: 'LinkedIn', color: '#2f6f9f' },
  { name: 'X', label: 'X (Twitter)', vid: 'B10', match: 'Twitter', color: '#2b2b2b' },
  { name: 'WhatsApp', label: 'WhatsApp', vid: null, match: 'WhatsApp', color: '#4F957B' },
]
export type Metric = { key: string; title: string; vid: string; series: Series; kind: 'reach' | 'time' | 'growth' | 'gender' | 'share' | 'other' }
function best(vid: string, platform: string, filter?: (s: Series) => boolean): Series | undefined {
  return (atlas.series[vid] || []).filter(s => s.platform === platform && (!filter || filter(s))).sort((a, b) => b.pts.length - a.pts.length)[0]
}
export function platformMetrics(p: PlatformDef): Metric[] {
  const out: Metric[] = []
  const add = (key: string, title: string, vid: string, s: Series | undefined, kind: Metric['kind']) => { if (s) out.push({ key, title, vid, series: s, kind }) }
  if (p.vid) add('reach', 'Jangkauan iklan', p.vid, best(p.vid, p.match, s => s.unit === 'million persons'), 'reach')
  add('time', 'Durasi penggunaan harian', 'A05', best('A05', p.match), 'time')
  add('growth', 'Pertumbuhan jangkauan', 'B09', best('B09', p.match), 'growth')
  add('gender', 'Porsi perempuan di audiens', 'B06', best('B06', p.match), 'gender')
  add('share', 'Pangsa referral traffic', 'B07', best('B07', p.match), 'share')
  return out
}
export const platformReach = (p: PlatformDef) => platformMetrics(p).find(m => m.kind === 'reach')?.series
export function varMetrics(vid: string): Metric[] {
  const all = atlas.series[vid] || []
  return all.slice(0, 14).map((s, i) => ({ key: String(i), title: labelId(s, all), vid, series: s, kind: 'other' as const }))
}
export function reasonMissing(vid: string) {
  const m = atlas.missing.find(x => x.variable_id === vid)
  const p = atlas.premium.find(x => x.variable_id === vid)
  return { note: m?.reason_or_note as string | undefined, action: p?.action_needed as string | undefined, url: p?.source_url as string | undefined }
}
/** Growth text from two points of one series. Never invents: returns null when there is no earlier point. */
export function change(s: Series, p: Pt) {
  const q = prevPt(s, p)
  if (!q || q.v === 0) return null
  const pct = ((p.v - q.v) / Math.abs(q.v)) * 100
  const isPct = s.unit.startsWith('percent')
  return { from: q, pct, diff: p.v - q.v, isPct }
}
export function downloadCsv(filename: string, rows: Record<string, any>[]) {
  if (!rows.length) return
  const cols = Object.keys(rows[0])
  const esc = (x: any) => `"${String(x ?? '').replace(/"/g, '""')}"`
  const blob = new Blob([cols.join(',') + '\n' + rows.map(r => cols.map(c => esc(r[c])).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); URL.revokeObjectURL(a.href)
}
export function allRows() {
  const rows: Record<string, any>[] = []
  for (const vid of Object.keys(atlas.series)) for (const s of atlas.series[vid]) for (const p of s.pts)
    rows.push({ variable_id: vid, indicator: s.label, year: p.yl, period: p.p, value: p.v, unit: s.unit, data_status: p.st, validation_status: p.val, source: atlas.sources[p.s]?.name, source_url: p.u, observation_id: p.o })
  return rows
}

/** Same rule as the 3D stands: 3 or more points follow the year slider, snapshots always show their latest point. */
export function pickPointSafe(s: Series | undefined, year: number, forecast: boolean): { pt: Pt | null; follows: boolean } {
  if (!s) return { pt: null, follows: false }
  const nums = s.pts.filter(p => !p.rng)
  if (nums.length >= 3) return { pt: ptAt(s, year, forecast), follows: true }
  return { pt: latestPt(s, forecast) || nums[nums.length - 1] || null, follows: false }
}
