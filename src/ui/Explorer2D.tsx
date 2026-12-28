// Plain list view. Used when WebGL is missing or the person prefers it. Same data, same panel, no 3D.
import { useStore, useAppState } from '../store'
import { VARS, mainSeries, pickPointSafe, fmt, PLATFORMS, platformReach } from '../lib/data'
import { DISTRICTS, DistrictKey } from '../lib/layout'
import Spark from './Spark'

export default function Explorer2D() {
  const { year, forecast, set } = useAppState()
  return <div className="explorer">
    <div className="cols">
      {(Object.keys(DISTRICTS) as DistrictKey[]).map(k => {
        const d = DISTRICTS[k]
        const ids = Object.keys(VARS).filter(id => VARS[id].district === k || (k === 'koneksi' && VARS[id].district === 'wilayah'))
        return <section key={k} className="dcard" style={{ ['--c' as any]: d.color }}>
          <h3>{d.short}: {d.story}</h3>
          <div className="list">
            {k === 'audiens' && PLATFORMS.map(p => { const s = platformReach(p); const { pt } = pickPointSafe(s, year, forecast); return <button key={p.name} className="row" onClick={() => set({ sel: { kind: 'p', id: p.name }, metric: 0 })}><span>{p.label}</span><span className="mono">{pt ? `${fmt(pt.v)} juta` : 'Belum ada angka'}</span></button> })}
            {ids.filter(id => !/^B0[1-5]$|^B10$/.test(id)).map(id => { const s = mainSeries(id); const { pt } = pickPointSafe(s, year, forecast); return <button key={id} className="row" onClick={() => set({ sel: { kind: 'v', id }, metric: 0 })}><span>{VARS[id].head}</span><span className="mono">{pt ? `${fmt(pt.v)} ${s!.unitId}` : 'Belum ada angka'}</span></button> })}
          </div>
        </section>
      })}
    </div>
  </div>
}
