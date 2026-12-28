import { useState } from 'react'
import { useStore, useAppState } from '../store'
import { atlas, VARS, downloadCsv, allRows, fmt } from '../lib/data'

const TABS = ['Ringkasan', 'Variabel', 'Sumber', 'Kualitas', 'Yang belum ada', 'Cara baca', 'Unduh']
export default function DataLibrary() {
  const { dataOpen, set } = useAppState(); const [t, setT] = useState('Ringkasan'); const [q, setQ] = useState('')
  if (!dataOpen) return null
  const st = atlas.stats
  const closeIt = () => set({ dataOpen: false })
  return <div className="modal" onClick={closeIt} role="dialog" aria-label="Perpustakaan data">
    <div className="modal-card" onClick={e => e.stopPropagation()}>
      <div className="modal-head"><h2>Perpustakaan Data</h2>
        <div className="tabs" style={{ margin: 0 }}>{TABS.map(x => <button key={x} className={x === t ? 'on' : ''} onClick={() => setT(x)}>{x}</button>)}</div>
        <button className="close" style={{ position: 'static', marginLeft: 'auto' }} onClick={closeIt} aria-label="Tutup">×</button></div>
      <div className="modal-body">
        {t === 'Ringkasan' && <>
          <p>Semua angka di kota ini berasal dari satu tabel induk. Tidak ada angka karangan. Kalau sebuah gedung kosong, artinya angkanya memang belum kami temukan.</p>
          <div className="grid2">
            <div className="stat"><b>{st.target_variables}</b>ukuran yang dicari</div>
            <div className="stat"><b>{st.status_counts.COMPLETE}</b>ukuran lengkap</div>
            <div className="stat"><b>{st.status_counts.PARTIAL}</b>ukuran sebagian</div>
            <div className="stat"><b>{st.status_counts.RESTRICTED}</b>terkunci (sumber berbayar)</div>
            <div className="stat"><b>{st.status_counts['NOT FOUND']}</b>belum ditemukan</div>
            <div className="stat"><b>{st.numeric}</b>titik angka ({st.actual_numeric} aktual, {st.forecast_numeric} proyeksi)</div>
            <div className="stat"><b>{st.verified_numeric}</b>sudah terverifikasi penuh</div>
            <div className="stat"><b>{st.sources}</b>nama sumber</div>
          </div></>}
        {t === 'Variabel' && <><input placeholder="Cari ukuran..." value={q} onChange={e => setQ(e.target.value)} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #ccc', marginBottom: 10, width: 260 }} />
          <table><thead><tr><th>Kode</th><th>Ukuran</th><th>Status</th><th>Angka</th><th>Tahun</th><th>Sumber utama</th></tr></thead><tbody>
            {atlas.vars.filter(v => (v.id + v.name + v.head).toLowerCase().includes(q.toLowerCase())).map(v => <tr key={v.id}><td className="mono">{v.id}</td><td><a href="#" onClick={e => { e.preventDefault(); set({ dataOpen: false, sel: { kind: 'v', id: v.id }, metric: 0 }) }}>{v.name}</a></td><td>{v.statusId}</td><td>{v.numObs}</td><td>{v.years || '-'}</td><td>{v.source}</td></tr>)}</tbody></table></>}
        {t === 'Sumber' && <table><thead><tr><th>Sumber</th><th>Baris</th><th>Angka</th><th>Akses</th></tr></thead><tbody>{atlas.sources.map(s => <tr key={s.id}><td>{s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.name}</a> : s.name}</td><td>{s.rows}</td><td>{s.numeric}</td><td>{s.access}</td></tr>)}</tbody></table>}
        {t === 'Kualitas' && <><p>Terverifikasi berarti angkanya dicek langsung ke halaman sumber. Sebagian berarti ada angka yang dibaca dari ringkasan teks dan belum dicek ulang.</p><table><thead><tr><th>Dimensi</th><th>Baris</th><th>Angka</th><th>Terverifikasi</th><th>Sebagian</th><th>Proyeksi</th></tr></thead><tbody>{atlas.quality.map((r: any, i: number) => <tr key={i}><td>{r.dimension}</td><td>{r.observations}</td><td>{r.numeric}</td><td>{r.verified_numeric}</td><td>{r.partial_numeric}</td><td>{r.forecast_numeric}</td></tr>)}</tbody></table></>}
        {t === 'Yang belum ada' && <><p>Daftar ini jujur soal apa yang belum ada. Kosong bukan berarti nol.</p>
          <table><thead><tr><th>Kode</th><th>Ukuran</th><th>Alasan</th></tr></thead><tbody>{atlas.missing.map((m: any, i: number) => <tr key={i}><td className="mono">{m.variable_id}</td><td>{VARS[m.variable_id]?.head || m.indicator}</td><td>{String(m.reason_or_note).slice(0, 220)}</td></tr>)}</tbody></table>
          <h3 style={{ marginTop: 16 }}>Sumber terkunci</h3>
          <table><thead><tr><th>Kode</th><th>Sumber</th><th>Akses</th></tr></thead><tbody>{atlas.premium.map((m: any, i: number) => <tr key={i}><td className="mono">{m.variable_id}</td><td>{m.source_url ? <a href={m.source_url} target="_blank" rel="noreferrer">{m.source_name}</a> : m.source_name}</td><td>{m.access_status}</td></tr>)}</tbody></table></>}
        {t === 'Cara baca' && <>
          <h3>Kota ini maket</h3><p>Gedung kecil di kota hanya penanda jenis, misalnya studio untuk TikTok atau menara BTS untuk kecepatan internet. Angkanya ada pada bentuk di depan gedung.</p>
          <h3>Tinggi gedung platform</h3><p>Gedung TikTok, YouTube, dan kawan-kawan memakai satu skala: jangkauan iklan dalam juta orang. Satu lantai selalu sama besar.</p>
          <h3>Jangkauan iklan bukan pengguna</h3><p>Angka ini perkiraan dari alat iklan platform. Satu orang bisa terhitung di beberapa platform.</p>
          <h3>Gedung putih polos</h3><p>Angkanya belum ada. Kami tidak mengisinya dengan tebakan. Kosong bukan berarti nol.</p>
          <h3>Proyeksi</h3><p>Proyeksi adalah perkiraan masa depan. Centang "proyeksi" kalau mau melihatnya. Gedungnya tampil transparan.</p>
          <h3>Gerak kecil di kota</h3><p>Cincin sinyal, titik serat, dan kotak barang hanya ilustrasi. Gerakan itu bukan jumlah transaksi atau pengguna.</p>
          <h3>Peta wilayah</h3><p>Peta datar ini hanya memakai data provinsi. Kartu kota di pinggir adalah pintu masuk ke provinsinya, bukan data kota.</p>
          <h3>Google Trends</h3><p>Kalau nanti ada, skalanya relatif 0 sampai 100, bukan jumlah pencarian sebenarnya.</p></>}
        {t === 'Unduh' && <div className="list" style={{ maxWidth: 420 }}>
          <button className="row" onClick={() => downloadCsv('attention_atlas_semua_angka.csv', allRows())}><span>Semua angka (CSV)</span><span>↓</span></button>
          <button className="row" onClick={() => downloadCsv('attention_atlas_sumber.csv', atlas.sources)}><span>Daftar sumber (CSV)</span><span>↓</span></button>
          <button className="row" onClick={() => downloadCsv('attention_atlas_belum_ada.csv', atlas.missing)}><span>Yang belum ada (CSV)</span><span>↓</span></button>
          <button className="row" onClick={() => downloadCsv('attention_atlas_provinsi.csv', atlas.provinces.map(p => ({ kode: p.code, provinsi: p.name, internet_2024: p.d01['2024'], internet_2025: p.d01['2025'] })))}><span>Provinsi: pengguna internet (CSV)</span><span>↓</span></button>
        </div>}
      </div>
    </div>
  </div>
}
