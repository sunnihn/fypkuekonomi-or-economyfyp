// Small line chart. Dots only join when the years are right next to each other, so a gap in the data stays a visible gap.
import { Series, fmt } from '../lib/data'
export default function Spark({ s, year, color = '#4877C9' }: { s: Series; year?: number; color?: string }) {
  const pts = s.pts.filter(p => !p.rng)
  if (!pts.length) return null
  const W = 320, H = 96, L = 10, R = 10, T = 12, B = 20
  const ys = pts.map(p => p.y); const y0 = Math.min(...ys), y1 = Math.max(...ys)
  const vs = pts.map(p => p.v); const vmin = Math.min(0, ...vs), vmax = Math.max(...vs) || 1
  const X = (y: number) => (y1 === y0 ? W / 2 : L + ((y - y0) / (y1 - y0)) * (W - L - R))
  const Y = (v: number) => T + (1 - (v - vmin) / (vmax - vmin || 1)) * (H - T - B)
  const segs: string[] = []; let cur = ''
  pts.forEach((p, i) => { const prev = pts[i - 1]; const joined = prev && p.y - prev.y === 1 && p.st !== 'Forecast' && prev.st !== 'Forecast'; cur = joined ? cur + ` L${X(p.y)},${Y(p.v)}` : (cur && segs.push(cur), `M${X(p.y)},${Y(p.v)}`) }); if (cur) segs.push(cur)
  return <svg className="spark" viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Grafik nilai per tahun">
    <line x1={L} x2={W - R} y1={Y(0)} y2={Y(0)} stroke="#d6d3c9" />
    {segs.map((d, i) => <path key={i} d={d} fill="none" stroke={color} strokeWidth="2.2" />)}
    {pts.map((p, i) => <g key={i}>
      <circle cx={X(p.y)} cy={Y(p.v)} r={p.y === year ? 6 : 4} fill={p.st === 'Forecast' ? '#F8F5EB' : p.y === year ? '#E4B653' : color} stroke={p.st === 'Forecast' ? color : '#173D36'} strokeWidth={p.st === 'Forecast' ? 2 : 1} strokeDasharray={p.st === 'Forecast' ? '2 2' : undefined} />
      {(pts.length <= 8 || i === 0 || i === pts.length - 1 || p.y === year) && <text x={X(p.y)} y={Y(p.v) - 8} textAnchor="middle">{fmt(p.v)}</text>}
      {(pts.length <= 8 || i === 0 || i === pts.length - 1) && <text x={X(p.y)} y={H - 6} textAnchor="middle">{p.yl}</text>}
    </g>)}
  </svg>
}
