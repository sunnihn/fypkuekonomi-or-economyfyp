import { lazy, Suspense, useEffect } from 'react'
import { useStore, useAppState } from './store'
import { TopBar, ViewControls, HoverTip } from './ui/Chrome'
import { Rails } from './ui/Frame'
import Dock from './ui/Dock'
import RegionMap from './ui/RegionMap'
import DataLibrary from './ui/DataLibrary'
import Explorer2D from './ui/Explorer2D'

const CityScene = lazy(() => import('./scene/CityScene'))
function hasWebGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }

if (typeof window !== 'undefined') (window as any).__atlas = useStore
export default function App() {
  const { webgl, explorer2d, focus, tod, set } = useAppState()
  useEffect(() => {
    const q = new URLSearchParams(location.search); const t = q.get('tod')
    set({ webgl: q.has('nogl') ? false : hasWebGL(), ...(t === 'pagi' || t === 'siang' || t === 'malam' ? { tod: t } : {}) })
  }, [])
  useEffect(() => { document.documentElement.dataset.tod = tod }, [tod])
  const show3d = webgl && !explorer2d
  return <div className="app">
    <TopBar />
    <main className="frame">
      <Rails />
      <div className={'stage' + (focus === 'region' ? ' split' : '')}>
        <div className="view">
          {show3d ? <div className="scenewrap" style={{ display: focus === 'region' ? 'none' : undefined }}><Suspense fallback={<div className="loading">Membangun kota</div>}><CityScene /></Suspense></div> : focus !== 'region' && <Explorer2D />}
          {focus === 'region' && <RegionMap />}
          {focus !== 'region' && show3d && <ViewControls />}
          {!webgl && <div className="note nogl">Perangkatmu belum mendukung 3D, jadi datanya tampil sebagai daftar. Isinya sama.</div>}
        </div>
        <Dock />
      </div>
    </main>
    <HoverTip /><DataLibrary />
  </div>
}
