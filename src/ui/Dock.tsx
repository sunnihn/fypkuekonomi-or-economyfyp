// The one dock under Monas. Always the same parts: one title, one main number, period and status, source, a picker, the year.
import { useEffect } from 'react'
import { useStore, useAppState } from '../store'
import { atlas, VARS, PLATFORMS, platformMetrics, platformReach, varMetrics, pickPointSafe, fmt, STATUS_ID, VAL_ID, change, reasonMissing, Metric, latestPt, ptAt, Pt, Series, YEARS } from '../lib/data'
import { DISTRICTS, DistrictKey, STAND_QUAD, LANDMARKS } from '../lib/layout'
import { ARCH_OF, ARCH_NAME } from '../scene/Stands'
import { D01_RANGE } from './RegionMap'
import Spark from './Spark'
import links from '../data/links.json'

const LK = links as Record<string, { url: string; alt: string; hint: string; source: string }>
const COL: Record<string, string> = { audiens: '#4877C9', iklan: '#DC7964', konsumen: '#E4B653', koneksi: '#4F957B', wilayah: '#4F957B' }
const NAME: Record<string, string> = { audiens: 'Audiens', iklan: 'Iklan', konsumen: 'Konsumen', koneksi: 'Koneksi', wilayah: 'Wilayah' }
const distOf = (vid: string) => STAND_QUAD[vid] || VARS[vid].district
const hm = (min: number) => { const h = Math.floor(min / 60), m = Math.round(min - h * 60); return `${h} jam ${m} menit` }
const short = (s: string, n = 30) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s)

function YearBar() {
  const { year, forecast, playing, set } = useAppState()
  useEffect(() => { if (!playing) return; const id = setInterval(() => { const y = useStore.getState().year; set({ year: y >= 2030 ? 2020 : y + 1 }) }, 1100); return () => clearInterval(id) }, [playing])
  const step = (d: number) => set({ year: Math.min(2030, Math.max(2020, year + d)), playing: false })
  return <div className="yearbar" role="group" aria-label="Pilih tahun">
    <button onClick={() => set({ playing: !playing })} aria-label={playing ? 'Jeda' : 'Putar tahun'}>{playing ? '❚❚' : '▶'}</button>
    <button className="ghost" onClick={() => step(-1)} aria-label="Tahun sebelumnya">‹</button>
    <span className="yr">{year}</span>
    <button className="ghost" onClick={() => step(1)} aria-label="Tahun berikutnya">›</button>
    <input type="range" min={2020} max={2030} value={year} onChange={e => set({ year: +e.target.value, playing: false })} aria-label="Tahun" />
    <label title="Proyeksi itu perkiraan masa depan"><input type="checkbox" checked={forecast} onChange={e => set({ forecast: e.target.checked })} /> proyeksi</label>
  </div>
}
function Source({ pt }: { pt: Pt | null }) {
  if (!pt) return <span className="src">Sumber: belum ada angka</span>
  const src = atlas.sources[pt.s]
  return <span className="src">Sumber: {pt.u ? <a href={pt.u} target="_blank" rel="noreferrer">{src?.name || 'buka sumber'}</a> : src?.name || 'tidak tercatat'}</span>
}
function Chips({ pt }: { pt: Pt }) {
  return <div className="chips"><span className="chip">{pt.p}</span><span className={'chip ' + (pt.st === 'Forecast' ? 'warn' : 'ok')}>{STATUS_ID[pt.st] || pt.st}</span><span className={'chip ' + (pt.val === 'Verified' ? 'ok' : 'warn')}>{VAL_ID[pt.val] || pt.val}</span></div>
}
function Missing({ vid }: { vid: string }) {
  const m = reasonMissing(vid); const meta = VARS[vid]; const lk = LK[vid]; const url = lk?.url || m.url
  return <div className="empty"><b>Belum ada angka.</b>
    <p>{meta.statusId === 'Terkunci (berbayar)' ? 'Angkanya ada, tapi disimpan sumber berbayar.' : 'Kami belum menemukan angka terbuka yang bisa dipercaya.'} Kosong bukan berarti nol.</p>
    {url && <p><a href={url} target="_blank" rel="noreferrer">Buka sumbernya</a></p>}</div>
}
function Evidence({ pt }: { pt: Pt }) {
  const src = atlas.sources[pt.s]
  return <div className="evid"><p><b>{src?.name || 'Sumber tidak tercatat'}</b></p>{pt.u && <p><a href={pt.u} target="_blank" rel="noreferrer">{pt.u.replace(/^https?:\/\//, '').slice(0, 64)}</a></p>}<p className="mono">{pt.o}</p>{pt.n && <details><summary>Catatan teknis dari sumber (bahasa Inggris)</summary><p>{pt.n}</p></details>}</div>
}
function Head({ eyebrow, color, title, back }: { eyebrow: string; color: string; title: string; back?: () => void }) {
  return <div className="dock-head"><div className="eyebrow"><i style={{ background: color }} />{eyebrow}</div><h2>{title}</h2>{back && <button className="close" onClick={back} aria-label="Kembali">×</button>}</div>
}
function Picker({ metrics }: { metrics: Metric[] }) {
  const { metric, set } = useAppState()
  if (metrics.length < 2) return null
  return <div className="pills" role="tablist" aria-label="Pilih indikator">{metrics.map((x, i) => <button key={x.key + i} role="tab" aria-selected={i === metric} className={i === metric ? 'on' : ''} onClick={() => set({ metric: i })}>{short(x.title, 34)}</button>)}</div>
}
/** The number block + detail for one metric. */
function MetricBlock({ metrics, color, extra }: { metrics: Metric[]; color: string; extra?: React.ReactNode }) {
  const { metric, year, forecast, detail } = useAppState()
  const m = metrics[Math.min(metric, metrics.length - 1)]; const s = m.series
  const { pt, follows } = pickPointSafe(s, year, forecast)
  const ch = pt ? change(s, pt) : null; const nums = s.pts.filter(p => !p.rng)
  const timeText = pt && /minutes per (week|day)/.test(s.unit) ? hm(pt.v) + (s.unit.includes('week') ? ' per minggu' : ' per hari') : null
  return <>
    <Picker metrics={metrics} />
    <div className="dock-main">
      {pt ? <div className="num"><span className="big">{fmt(pt.v)}</span><span className="unit">{s.unitId}</span>{timeText && <span className="unit eq">atau {timeText}</span>}</div>
        : <div className="num"><span className="big dim">Belum ada</span><span className="unit">untuk {year}. Tahun yang ada: {nums.map(p => p.yl).join(', ') || 'tidak ada'}.</span></div>}
      <div className="meta">{pt && <Chips pt={pt} />}
        {ch && <p className="sub">{ch.isPct ? `${ch.diff >= 0 ? 'Naik' : 'Turun'} ${fmt(Math.abs(ch.diff))} poin dari ${ch.from.yl}.` : `${ch.pct >= 0 ? 'Naik' : 'Turun'} ${fmt(Math.abs(ch.pct))} persen dari ${ch.from.yl}.`}{pt!.st === 'Forecast' ? ' Ini proyeksi.' : ''}</p>}
        {pt && !follows && <p className="sub">Hanya ada satu atau dua tahun, jadi angka ini tidak ikut geser tahun.</p>}</div>
    </div>
    <div className="dock-foot"><Source pt={pt} /><YearBar /></div>
    {detail && <div className="dock-detail">
      {extra}
      {nums.length > 1 && <><h3>Dari tahun ke tahun</h3><Spark s={s} year={year} color={color} /><p className="sub">Titik kosong berarti proyeksi. Garis putus berarti ada tahun tanpa data.</p></>}
      {pt && <><h3>Asal angka</h3><Evidence pt={pt} /></>}
    </div>}
  </>
}
function Toggle() { const { detail, set } = useAppState(); return <button className="more" onClick={() => set({ detail: !detail })} aria-expanded={detail}>{detail ? 'Tutup detail' : 'Detail'}</button> }

function DistrictSelect({ d, vid, pid }: { d: DistrictKey; vid?: string; pid?: string }) {
  const select = useStore(s => s.select)
  const ids = Object.keys(VARS).filter(id => STAND_QUAD[id] === d)
  const val = pid ? 'p:' + pid : 'v:' + vid
  return <label className="pick"><span>Gedung</span><select value={val} onChange={e => { const [k, id] = e.target.value.split(':'); select({ kind: k as 'v' | 'p', id }) }}>
    {d === 'audiens' && PLATFORMS.map(p => <option key={p.name} value={'p:' + p.name}>Gedung {p.label}</option>)}
    {ids.map(id => <option key={id} value={'v:' + id}>{id} {short(VARS[id].name, 40)}</option>)}</select></label>
}
function VarView({ vid }: { vid: string }) {
  const { set } = useAppState(); const meta = VARS[vid]; const ms = varMetrics(vid); const d = distOf(vid); const col = COL[d]; const kind = ARCH_OF[vid]
  const back = () => set({ sel: null })
  return <>
    <Head eyebrow={`${NAME[d]} · ${meta.id}`} color={col} title={meta.head} back={back} />
    {ms.length ? <MetricBlock metrics={ms} color={col} extra={<>
      {meta.insight && <><h3>Artinya apa</h3><p>{meta.insight}</p></>}
      {kind && <p className="note">Gedung kecil ini ({ARCH_NAME[kind]}) hanya penanda jenis. Angkanya ada pada bentuk di depannya.</p>}</>} />
      : <><p className="sub">{meta.name}</p><Missing vid={vid} /><div className="dock-foot"><span className="src">Sumber: {LK[vid]?.source || meta.source}</span><YearBar /></div></>}
  </>
}
function PlatformView({ name }: { name: string }) {
  const { set } = useAppState(); const p = PLATFORMS.find(x => x.name === name)!; const ms = platformMetrics(p)
  const mx = Math.max(...PLATFORMS.flatMap(q => { const r = platformReach(q); return r ? r.pts.filter(z => !z.rng).map(z => z.v) : [0] }), 1)
  return <>
    <Head eyebrow={`Audiens · ${p.label}`} color={COL.audiens} title={p.vid ? VARS[p.vid].head : 'Satu aplikasi yang kita pakai tiap hari.'} back={() => set({ sel: null })} />
    {ms.length ? <MetricBlock metrics={ms} color={COL.audiens} extra={<p className="note">Makin banyak lantai, makin besar jangkauan iklan. Semua gedung platform memakai satu skala: 20 lantai sama dengan {fmt(mx)} juta orang. Jangkauan iklan bukan jumlah pengguna aktif.</p>} />
      : <><div className="empty"><b>Belum ada angka.</b><p>Gedung {p.label} dibiarkan putih polos karena angka jangkauannya belum ada. Kosong bukan berarti nol.</p></div><div className="dock-foot"><span className="src">Sumber: belum ada</span><YearBar /></div></>}
  </>
}
function DistrictView({ k }: { k: DistrictKey }) {
  const { go, select } = useAppState(); const d = DISTRICTS[k]
  const ids = Object.keys(VARS).filter(id => STAND_QUAD[id] === k); const have = ids.filter(id => VARS[id].numObs > 0).length
  const line = k === 'audiens' ? 'Berapa orang online, di aplikasi mana, dan berapa lama.' : k === 'iklan' ? 'Seberapa besar uang iklan yang mengalir ke layar kita.' : k === 'konsumen' ? 'Dari lihat-lihat sampai checkout.' : 'Sinyal, kuota, dan kecepatan di balik semuanya.'
  return <>
    <Head eyebrow={`Distrik ${d.short}`} color={d.color} title={d.ask} back={() => go('city')} />
    <div className="dock-main"><div className="num"><span className="big">{have}<small> dari {ids.length}</small></span><span className="unit">ukuran sudah punya angka</span></div><div className="meta"><p className="sub">{line}</p><p className="sub">Pilih satu gedung di kota, atau dari daftar ini.</p></div></div>
    <div className="pills scroll">{k === 'audiens' && PLATFORMS.map(p => <button key={p.name} onClick={() => select({ kind: 'p', id: p.name })}>{p.label}</button>)}{ids.map(id => <button key={id} className={VARS[id].numObs ? '' : 'faint'} onClick={() => select({ kind: 'v', id })}>{short(VARS[id].name, 26)}</button>)}</div>
    <div className="dock-foot"><span className="src">Pilihan di bawah bisa dibuka satu per satu.</span><YearBar /></div>
  </>
}
function Ranking() {
  const rows = atlas.provinces.map(p => ({ p, v: p.d01?.['2025'] ?? null })).filter(r => r.v != null).sort((a, b) => (b.v as number) - (a.v as number))
  const row = (r: typeof rows[number]) => <button key={r.p.code} className="row" onClick={() => useStore.getState().pickProvince(r.p.code)}><span>{r.p.name}</span><span className="mono">{fmt(r.v)}%</span></button>
  return <div className="two"><div><h3>Lima tertinggi</h3><div className="list">{rows.slice(0, 5).map(row)}</div></div><div><h3>Lima terendah</h3><div className="list">{rows.slice(-5).reverse().map(row)}</div></div></div>
}
function RegionView() {
  const { regionCode, go, set, detail } = useAppState(); const p = atlas.provinces.find(x => x.code === regionCode)
  const rank = (() => { const rows = atlas.provinces.filter(x => x.d01?.['2025'] != null).sort((a, b) => b.d01['2025']! - a.d01['2025']!); const i = rows.findIndex(x => x.code === regionCode); return i < 0 ? null : { i: i + 1, n: rows.length } })()
  const v = p?.d01?.['2025'] ?? null; const v0 = p?.d01?.['2024'] ?? null; const lm = LANDMARKS.find(l => l.code === regionCode)
  const sel = useStore.getState().select
  return <>
    <Head eyebrow={lm ? `Kartu ${lm.city}` : 'Wilayah'} color={COL.wilayah} title="Indonesia bukan Jakarta doang." back={() => { set({ regionCode: null }); go('city') }} />
    <div className="dock-main">
      {p ? <div className="num"><span className="big">{v != null ? fmt(v) : 'Belum ada'}{v != null && <small>%</small>}</span><span className="unit">{p.name}: penduduk yang pakai internet{v != null ? ', 2025' : ''}</span></div>
        : <div className="num"><span className="big dim">Pilih provinsi</span><span className="unit">Klik peta atau kartu di pinggir.</span></div>}
      <div className="meta">{p && <div className="chips"><span className="chip ok">Survei APJII</span>{rank && <span className="chip">peringkat {rank.i} dari {rank.n}</span>}</div>}
        {p && v != null && v0 != null && <p className="sub">Tahun lalu {fmt(v0)}%. {v >= v0 ? 'Naik' : 'Turun'} {fmt(Math.abs(v - v0))} poin.</p>}
        <p className="sub">Hanya data provinsi. Data kabupaten dan kota belum ada.</p></div>
    </div>
    <label className="pick wide"><span>Ukuran lain</span><select value="D01" onChange={e => { if (e.target.value !== 'D01') sel({ kind: 'v', id: e.target.value }) }}>
      <option value="D01">D01 Penetrasi internet provinsi</option>{['D02', 'D03', 'D04', 'D05', 'D06', 'D10'].map(id => <option key={id} value={id}>{id} {short(VARS[id].name, 40)} {VARS[id].numObs ? '' : '(belum ada angka)'}</option>)}</select></label>
    <div className="dock-foot"><span className="src">Sumber: <a href={LK.D01.url} target="_blank" rel="noreferrer">APJII, Survei Internet</a></span></div>
    {detail && <div className="dock-detail"><Ranking /><p className="note">Warna peta hanya satu ukuran: persen penduduk pakai internet. Tidak ada skor gabungan, karena ukuran lain per provinsi belum ada.</p></div>}
  </>
}
function Summary() {
  const { select } = useAppState()
  const a04 = (atlas.series.A04 || []).find(s => /incl/.test(s.label)) || atlas.series.A04?.[0]; const c03 = atlas.series.C03?.[0]; const a01 = atlas.series.A01?.[0]
  const t = (s: Series | undefined, y?: number) => (s ? (y ? ptAt(s, y, true) : latestPt(s, false)) : null)
  const p4 = t(a04, 2026) || t(a04), p3 = t(c03, 2025), p1 = t(a01)
  const tile = (q: string, big: string, unit: string, pt: Pt | null, vid: string) => <button className="tile" onClick={() => select({ kind: 'v', id: vid })}><em>{q}</em><span className="big">{big}</span><span className="unit">{unit}</span><span className="src">{pt ? `${atlas.sources[pt.s]?.name || ''}, ${pt.yl}` : ''}</span></button>
  return <>
    <Head eyebrow="Attention Atlas" color="#173D36" title="Tiga angka untuk mulai." />
    <div className="tiles">
      {p4 && tile('Lho, udah tiga jam aja?', hm(p4.v).replace(' jam ', ' j ').replace(' menit', ' m'), 'di media sosial tiap minggu, termasuk video', p4, 'A04')}
      {p3 && tile('Di balik skip ad, ada duit.', `US$ ${fmt(p3.v)} M`, 'pendapatan iklan internet Indonesia (miliar)', p3, 'C03')}
      {p1 && tile('Siapa saja yang online?', `${fmt(p1.v)} jt`, 'pengguna internet Indonesia', p1, 'A01')}
    </div>
    <div className="dock-foot"><span className="src">Tiap gedung adalah satu angka dari data nyata. Gedung putih polos berarti angkanya belum ada.</span></div>
  </>
}
export default function Dock() {
  const { sel, focus, detail } = useAppState()
  let body: React.ReactNode; let canDetail = false
  if (sel?.kind === 'p') { body = <PlatformView name={sel.id} />; canDetail = true }
  else if (sel?.kind === 'v') { body = <VarView vid={sel.id} />; canDetail = true }
  else if (focus === 'region') { body = <RegionView />; canDetail = true }
  else if (focus in DISTRICTS) body = <DistrictView k={focus as DistrictKey} />
  else body = <Summary />
  const d = sel ? (sel.kind === 'p' ? 'audiens' : distOf(sel.id)) : null
  return <section className={'dock ' + (detail ? 'open' : '')} aria-label="Penjelasan angka">
    <div className="dock-body">{body}</div>
    <div className="dock-side">
      {sel && d && d !== 'wilayah' && <DistrictSelect d={d as DistrictKey} vid={sel.kind === 'v' ? sel.id : undefined} pid={sel.kind === 'p' ? sel.id : undefined} />}
      {canDetail && <Toggle />}
    </div>
  </section>
}
