import { useEffect, useState } from 'react'
import { useStore, useAppState } from '../store'
import { DISTRICTS, DistrictKey } from '../lib/layout'

const TODS = [
  { k: 'pagi' as const, l: 'Pagi', i: <svg viewBox="0 0 24 24" width="16" height="16"><path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M5 9l2 2M19 9l-2 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg> },
  { k: 'siang' as const, l: 'Siang', i: <svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg> },
  { k: 'malam' as const, l: 'Malam', i: <svg viewBox="0 0 24 24" width="16" height="16"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg> },
]
export function TopBar() {
  const s = useAppState()
  const items: { k: string; label: string; c?: string; on: boolean; fn: () => void }[] = [
    { k: 'city', label: 'Kota', on: s.focus === 'city' && !s.sel, fn: () => s.go('city') },
    ...(['audiens', 'iklan', 'konsumen', 'koneksi'] as DistrictKey[]).map(k => ({ k, label: DISTRICTS[k].short, c: DISTRICTS[k].color, on: s.focus === k, fn: () => s.go(k) })),
    { k: 'region', label: 'Wilayah', c: '#4F957B', on: s.focus === 'region', fn: () => s.go('region') },
  ]
  return <header className="topbar">
    <div className="brand"><b>Attention Atlas</b><span>Ekonomi di balik layar kita.</span></div>
    <h1 className="slogan">Kita scroll, mereka cuan.</h1>
    <nav className="nav" aria-label="Navigasi kota">
      {items.map(i => <button key={i.k} className={i.on ? 'on' : ''} onClick={i.fn}>{i.c && <span className="dot" style={{ ['--c' as any]: i.c }} />}{i.label}</button>)}
      <button onClick={() => s.set({ dataOpen: true })}>Data</button>
    </nav>
    <div className="tod" role="group" aria-label="Waktu di kota">{TODS.map(t => <button key={t.k} className={s.tod === t.k ? 'on' : ''} onClick={() => s.set({ tod: t.k })} aria-pressed={s.tod === t.k} title={t.l}>{t.i}<span>{t.l}</span></button>)}</div>
  </header>
}
export function ViewControls() {
  const s = useAppState()
  if (s.focus === 'region') return null
  return <div className="viewctl" role="group" aria-label="Kamera">
    <button onClick={() => s.set({ zoomStep: Math.min(4, s.zoomStep + 1), camNonce: s.camNonce + 1 })} aria-label="Perbesar">+</button>
    <button onClick={() => s.set({ zoomStep: Math.max(-2, s.zoomStep - 1), camNonce: s.camNonce + 1 })} aria-label="Perkecil">−</button>
    <button onClick={() => s.resetCam()} title="Kembali ke pandangan awal">Reset</button>
    <button className={s.topView ? 'on' : ''} onClick={() => s.set({ topView: !s.topView, camNonce: s.camNonce + 1 })} title="Lihat dari atas">Atas</button>
    <button className={s.explorer2d ? 'on' : ''} onClick={() => s.set({ explorer2d: !s.explorer2d })} title="Tampilan daftar tanpa 3D">Daftar</button>
  </div>
}
export function HoverTip() {
  const hover = useStore(s => s.hover); const [xy, setXY] = useState([0, 0])
  useEffect(() => { const f = (e: PointerEvent) => setXY([e.clientX, e.clientY]); window.addEventListener('pointermove', f); return () => window.removeEventListener('pointermove', f) }, [])
  if (!hover) return null
  return <div className="tip" style={{ left: xy[0], top: xy[1] }}><b>{hover.text}</b>{hover.sub && <span>{hover.sub}</span>}</div>
}
