// The outer frame: 18 flat postcards. Each one is a door to the data of its province. Hand-drawn style, no photos.
import { useStore, useAppState } from '../store'
import { LANDMARKS, Landmark } from '../lib/layout'
import { atlas, fmt } from '../lib/data'

const K = { cream: '#f6eed8', ink: '#2c3a34', red: '#c9674c', gold: '#d9a642', teal: '#2f6f5e', blue: '#4a74b5', brown: '#7a5a3c', stone: '#cfc6ad', white: '#fbf7ea', green: '#6f9a58' }
const Art: Record<string, React.ReactElement> = {
  baiturrahman: <g><rect x="20" y="28" width="40" height="14" fill={K.white} /><path d="M24 28a6 6 0 0 1 12 0zM34 28a8 8 0 0 1 16 0zM48 28a6 6 0 0 1 12 0z" fill={K.ink} /><rect x="14" y="14" width="5" height="28" fill={K.white} /><rect x="61" y="14" width="5" height="28" fill={K.white} /><path d="M13 14l3.5-8 3.5 8zM60 14l3.5-8 3.5 8z" fill={K.ink} /><rect x="38" y="34" width="4" height="8" fill={K.ink} /></g>,
  maimun: <g><rect x="16" y="26" width="48" height="16" fill={K.gold} /><path d="M28 26l12-14 12 14z" fill={K.gold} stroke={K.brown} strokeWidth="1.5" /><rect x="39" y="6" width="2" height="8" fill={K.brown} /><g fill={K.brown}>{[22, 31, 49, 58].map(x => <rect key={x} x={x - 2} y="32" width="4" height="10" rx="2" />)}</g><rect x="37" y="30" width="6" height="12" rx="3" fill={K.red} /></g>,
  gadang: <g><path d="M14 30h52l-4 12H18z" fill={K.brown} /><path d="M10 30l8-16 6 8 6-12 6 12 6-12 6 12 6-8 8 16z" fill={K.red} /><rect x="20" y="30" width="40" height="3" fill={K.gold} />{[26, 34, 42, 50].map(x => <rect key={x} x={x} y="34" width="3" height="8" fill={K.cream} />)}</g>,
  ampera: <g><rect x="4" y="38" width="72" height="6" fill={K.blue} opacity=".55" /><rect x="14" y="10" width="6" height="30" fill={K.red} /><rect x="60" y="10" width="6" height="30" fill={K.red} /><rect x="14" y="8" width="52" height="4" fill={K.red} /><rect x="6" y="30" width="68" height="3" fill={K.ink} /><path d="M17 12L6 30M17 12L30 30M63 12L50 30M63 12L74 30" stroke={K.ink} strokeWidth="1.2" /></g>,
  khatulistiwa: <g><rect x="18" y="40" width="44" height="4" fill={K.stone} /><g fill={K.cream} stroke={K.ink} strokeWidth="1">{[22, 32, 42, 52].map(x => <rect key={x} x={x} y="20" width="5" height="20" />)}</g><path d="M16 20h48l-24-10z" fill={K.red} /><circle cx="40" cy="8" r="3.5" fill={K.gold} /><rect x="10" y="30" width="60" height="1.6" fill={K.teal} /></g>,
  monas: <g><rect x="22" y="38" width="36" height="6" fill={K.stone} /><rect x="30" y="32" width="20" height="6" fill={K.cream} stroke={K.ink} strokeWidth="1" /><path d="M36 32L38.5 8h3L44 32z" fill={K.cream} stroke={K.ink} strokeWidth="1" /><path d="M40 1c3 3 3 6 0 8-3-2-3-5 0-8z" fill={K.gold} /></g>,
  sate: <g><rect x="10" y="26" width="60" height="16" fill={K.cream} stroke={K.ink} strokeWidth="1" /><rect x="30" y="18" width="20" height="8" fill={K.cream} stroke={K.ink} strokeWidth="1" /><path d="M32 18l8-8 8 8z" fill={K.red} /><rect x="39.4" y="2" width="1.2" height="10" fill={K.ink} /><circle cx="40" cy="4" r="2" fill={K.gold} /><circle cx="40" cy="8" r="1.6" fill={K.gold} />{[16, 24, 56, 64].map(x => <rect key={x} x={x - 1.5} y="31" width="3" height="8" fill={K.brown} />)}</g>,
  lawangsewu: <g><rect x="14" y="24" width="52" height="18" fill={K.cream} stroke={K.ink} strokeWidth="1" /><rect x="10" y="12" width="14" height="30" fill={K.cream} stroke={K.ink} strokeWidth="1" /><rect x="56" y="12" width="14" height="30" fill={K.cream} stroke={K.ink} strokeWidth="1" /><path d="M10 12a7 7 0 0 1 14 0zM56 12a7 7 0 0 1 14 0z" fill={K.red} /><g fill={K.brown}>{[30, 37, 44, 51, 16, 60].map(x => <rect key={x} x={x} y="30" width="3.4" height="10" rx="1.7" />)}</g></g>,
  tugujogja: <g><rect x="28" y="40" width="24" height="4" fill={K.stone} /><rect x="32" y="34" width="16" height="6" fill={K.cream} stroke={K.ink} strokeWidth="1" /><path d="M35 34l2-20h6l2 20z" fill={K.white} stroke={K.ink} strokeWidth="1" /><circle cx="40" cy="12" r="5.5" fill={K.gold} stroke={K.ink} strokeWidth="1" /><path d="M40 2l2 4h-4z" fill={K.red} /></g>,
  tugupahlawan: <g><rect x="24" y="38" width="32" height="6" fill={K.stone} /><rect x="30" y="32" width="20" height="6" fill={K.cream} stroke={K.ink} strokeWidth="1" /><path d="M36 32l1.5-26h5L44 32z" fill={K.white} stroke={K.ink} strokeWidth="1" />{[10, 16, 22, 28].map(y => <rect key={y} x="37" y={y} width="6" height="1.4" fill={K.stone} />)}</g>,
  bajra: <g><rect x="16" y="38" width="48" height="6" fill={K.stone} /><rect x="22" y="30" width="36" height="8" fill={K.cream} stroke={K.ink} strokeWidth="1" /><path d="M16 30l24-12 24 12z" fill={K.brown} /><path d="M24 22l16-10 16 10z" fill={K.red} /><path d="M32 14l8-10 8 10z" fill={K.brown} /><g fill={K.gold}><rect x="26" y="33" width="4" height="5" /><rect x="50" y="33" width="4" height="5" /></g></g>,
  mayura: <g><rect x="2" y="34" width="76" height="14" fill={K.blue} opacity=".5" /><rect x="22" y="30" width="36" height="6" fill={K.stone} /><rect x="28" y="22" width="24" height="8" fill={K.cream} stroke={K.ink} strokeWidth="1" /><path d="M24 22l16-12 16 12z" fill={K.brown} /><path d="M32 12l8-8 8 8z" fill={K.red} /><g fill={K.green}><circle cx="12" cy="30" r="5" /><circle cx="68" cy="30" r="5" /></g></g>,
  terapung: <g><rect x="0" y="30" width="80" height="22" fill={K.blue} opacity=".5" /><path d="M8 34h28l-4 7H12z" fill={K.brown} /><path d="M42 36h30l-4 7H46z" fill={K.red} /><path d="M14 34l8-9 8 9zM52 36l8-9 8 9z" fill={K.gold} /><circle cx="66" cy="10" r="5" fill={K.gold} /><g fill={K.green}><circle cx="24" cy="30" r="3" /><circle cx="60" cy="32" r="3" /></g></g>,
  garuda: <g><path d="M40 8l5 8 18-6-8 14 12-2-14 14-13 4-13-4L9 22l12 2-8-14 18 6z" fill={K.gold} stroke={K.brown} strokeWidth="1.2" /><circle cx="40" cy="16" r="3.2" fill={K.red} /><rect x="30" y="38" width="20" height="5" fill={K.stone} /></g>,
  fort: <g><rect x="12" y="26" width="56" height="16" fill={K.red} /><g fill={K.red}>{[12, 22, 32, 42, 52, 62].map(x => <rect key={x} x={x} y="22" width="5" height="5" />)}</g><rect x="8" y="16" width="14" height="26" fill={K.brown} /><rect x="58" y="16" width="14" height="26" fill={K.brown} /><path d="M8 16l7-7 7 7zM58 16l7-7 7 7z" fill={K.stone} /><rect x="35" y="30" width="10" height="12" rx="5" fill={K.ink} /></g>,
  cable: <g><rect x="4" y="34" width="72" height="4" fill={K.ink} /><path d="M32 6l8 28h-16z" fill={K.red} /><path d="M40 12L6 34M40 12L74 34M32 12L12 34M48 12L68 34" stroke={K.white} strokeWidth="1" fill="none" /><rect x="0" y="40" width="80" height="10" fill={K.blue} opacity=".5" /></g>,
  gong: <g><rect x="12" y="40" width="56" height="4" fill={K.stone} /><path d="M18 40L22 10h36l4 30" fill="none" stroke={K.brown} strokeWidth="3" /><rect x="16" y="8" width="48" height="4" fill={K.brown} /><circle cx="40" cy="26" r="13" fill={K.gold} stroke={K.brown} strokeWidth="1.5" /><circle cx="40" cy="26" r="4.5" fill={K.red} /></g>,
  youtefa: <g><rect x="0" y="36" width="80" height="14" fill={K.blue} opacity=".5" /><path d="M4 36Q22 6 40 36Q58 6 76 36" fill="none" stroke={K.red} strokeWidth="3.2" /><rect x="2" y="34" width="76" height="3" fill={K.ink} /><path d="M22 34v-8M40 34v-6M58 34v-8M13 34v-4M31 34v-10M49 34v-10M67 34v-4" stroke={K.red} strokeWidth="1" /><circle cx="64" cy="10" r="4" fill={K.gold} /></g>,
}
export function Postcard({ lm, n, side }: { lm: Landmark; n: number; side?: boolean }) {
  const { regionCode, pickProvince } = useAppState()
  const prov = atlas.provinces.find(p => p.code === lm.code); const v = prov?.d01?.['2025'] ?? prov?.d01?.['2024'] ?? null
  const on = regionCode === lm.code
  return <button className={'pc ' + (side ? 'side ' : '') + (on ? 'on' : '')} onClick={() => pickProvince(lm.code)} aria-label={`${lm.city}, ${lm.prov}. Buka data provinsi.`}
    onPointerOver={() => useStore.getState().set({ hover: { text: lm.prov, sub: v != null ? `Pengguna internet ${fmt(v)}%` : 'Data provinsi belum ada' } })} onPointerOut={() => useStore.getState().set({ hover: null })}>
    <span className="pc-no">{n}</span>
    <span className="pc-art" style={{ ['--t' as any]: lm.tint }}><svg viewBox="0 0 80 52" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><circle cx="64" cy="11" r="6" fill="#f6e3a8" opacity=".9" /><rect x="0" y="44" width="80" height="8" fill="#000" opacity=".08" />{Art[lm.kind]}</svg></span>
    <span className="pc-txt"><b>{lm.city}</b><em>{lm.place}</em><i>{v != null ? `${fmt(v)}% online` : 'belum ada data'}</i></span>
  </button>
}
const ORDER = LANDMARKS.map((lm, i) => ({ lm, n: i + 1 }))
export function Rails() {
  const top = ORDER.slice(0, 5), right = ORDER.slice(5, 9), bottom = ORDER.slice(9, 14).reverse(), left = ORDER.slice(14, 18).reverse()
  return <>
    <div className="rail top">{top.map(o => <Postcard key={o.n} {...o} />)}</div>
    <div className="rail left">{left.map(o => <Postcard key={o.n} {...o} side />)}</div>
    <div className="rail right">{right.map(o => <Postcard key={o.n} {...o} side />)}</div>
    <div className="rail bottom">{bottom.map(o => <Postcard key={o.n} {...o} />)}</div>
    <div className="rail strip" aria-label="Kartu provinsi">{ORDER.map(o => <Postcard key={o.n} {...o} />)}</div>
  </>
}
