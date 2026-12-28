// Where everything stands on the board. One place, so the scene, camera and cards agree.
import { PLATFORMS } from './data'
export type V3 = [number, number, number]
export const HALF = 15.6 // half width of the playable board
export const DISTRICTS = {
  audiens: { c: [-8.4, -8.4] as [number, number], color: '#4877C9', name: 'Audiens Digital', story: 'Aplikasi mana yang paling bikin betah?', short: 'Audiens', ask: 'Lho, udah tiga jam aja?' },
  iklan: { c: [8.4, -8.4] as [number, number], color: '#DC7964', name: 'Ekonomi Iklan', story: 'Di balik skip ad, ada duit.', short: 'Iklan', ask: 'Di balik skip ad, ada duit.' },
  konsumen: { c: [-8.4, 8.4] as [number, number], color: '#E4B653', name: 'Konsumen Digital', story: 'Katanya cuma lihat-lihat, kok checkout?', short: 'Konsumen', ask: 'Katanya cuma lihat-lihat, kok checkout?' },
  koneksi: { c: [8.4, 8.4] as [number, number], color: '#4F957B', name: 'Konektivitas', story: 'Semua ini jalan karena ada sinyal.', short: 'Koneksi', ask: 'Semua ini jalan karena ada sinyal.' },
} as const
export type DistrictKey = keyof typeof DISTRICTS

/** Platform buildings (height = ad reach). Big ones at the back so they never hide the small ones. */
export const PLAT_POS: Record<string, V3> = {}
;[[-13.4, -13.5], [-10.7, -13.5], [-8.0, -13.5], [-5.3, -13.5], [-12.0, -10.3], [-9.3, -10.3], [-6.6, -10.3]].forEach(([x, z], i) => { PLAT_POS[PLATFORMS[i].name] = [x, 0, z] })

export const STAND_POS: Record<string, V3> = {}
const put = (ids: string[], x0: number, z: number, dx: number) => ids.forEach((id, i) => { STAND_POS[id] = [x0 + i * dx, 0, z] })
put(['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07'], -14.2, -7.0, 1.75)
put(['A08', 'A09', 'B06', 'B07', 'B08', 'B09'], -14.2, -4.9, 1.75)
put(['C01', 'C02', 'C03', 'C04', 'C05'], 3.8, -12.8, 2.5)
put(['C06', 'C07', 'C08', 'C09', 'C10'], 3.8, -8.8, 2.5)
put(['E01', 'E02', 'E03', 'E04'], -13.6, 6.0, 2.6)
put(['E05', 'E06', 'E07'], -13.6, 9.6, 2.6)
put(['F01', 'F02', 'F03', 'F04'], 4.0, 6.0, 2.7)
put(['F05', 'F06', 'D07', 'D08'], 4.0, 9.6, 2.7)
put(['D09'], 4.0, 13.2, 2.7)
export const STAND_QUAD: Record<string, DistrictKey> = {}
Object.keys(STAND_POS).forEach(id => { const [x, , z] = STAND_POS[id]; STAND_QUAD[id] = (x < 0 ? (z < 0 ? 'audiens' : 'konsumen') : (z < 0 ? 'iklan' : 'koneksi')) })
export const HUB: V3 = [0, 0, 0]
export const PLAZA_R = 4.1

/** Footprint of everything solid, used to keep the filler buildings out of the way. */
export const SOLIDS: { x: number; z: number; hw: number; hd: number }[] = [
  ...Object.values(PLAT_POS).map(([x, , z]) => ({ x, z, hw: 1.25, hd: 1.25 })),
  ...Object.values(STAND_POS).map(([x, , z]) => ({ x, z, hw: 1.0, hd: 1.0 })),
]

export type Landmark = { id: string; city: string; place: string; prov: string; code: string; kind: string; tint: string }
const T = { sum: '#7fa6d8', jawa: '#e19a86', nusa: '#ebc873', kal: '#79b79d', sul: '#a9c9aa' }
const L = (id: string, city: string, place: string, prov: string, code: string, kind: string, tint: string): Landmark => ({ id, city, place, prov, code, kind, tint })
export const LANDMARKS: Landmark[] = [
  L('aceh', 'Banda Aceh', 'Masjid Raya Baiturrahman', 'Aceh', '11', 'baiturrahman', T.sum),
  L('medan', 'Medan', 'Istana Maimun', 'Sumatera Utara', '12', 'maimun', T.sum),
  L('padang', 'Padang', 'Rumah Gadang', 'Sumatera Barat', '13', 'gadang', T.sum),
  L('palembang', 'Palembang', 'Jembatan Ampera', 'Sumatera Selatan', '16', 'ampera', T.sum),
  L('pontianak', 'Pontianak', 'Tugu Khatulistiwa', 'Kalimantan Barat', '61', 'khatulistiwa', T.kal),
  L('jakarta', 'Jakarta', 'Monas', 'DKI Jakarta', '31', 'monas', T.jawa),
  L('bandung', 'Bandung', 'Gedung Sate', 'Jawa Barat', '32', 'sate', T.jawa),
  L('semarang', 'Semarang', 'Lawang Sewu', 'Jawa Tengah', '33', 'lawangsewu', T.jawa),
  L('yogya', 'Yogyakarta', 'Tugu Jogja', 'DI Yogyakarta', '34', 'tugujogja', T.jawa),
  L('surabaya', 'Surabaya', 'Tugu Pahlawan', 'Jawa Timur', '35', 'tugupahlawan', T.jawa),
  L('denpasar', 'Denpasar', 'Bajra Sandhi', 'Bali', '51', 'bajra', T.nusa),
  L('mataram', 'Mataram', 'Pura Mayura', 'Nusa Tenggara Barat', '52', 'mayura', T.nusa),
  L('banjarmasin', 'Banjarmasin', 'Pasar Terapung', 'Kalimantan Selatan', '63', 'terapung', T.kal),
  L('nusantara', 'Nusantara', 'Istana Garuda', 'Kalimantan Timur', '64', 'garuda', T.kal),
  L('makassar', 'Makassar', 'Fort Rotterdam', 'Sulawesi Selatan', '73', 'fort', T.sul),
  L('manado', 'Manado', 'Jembatan Soekarno', 'Sulawesi Utara', '71', 'cable', T.sul),
  L('ambon', 'Ambon', 'Gong Perdamaian', 'Maluku', '81', 'gong', T.sul),
  L('jayapura', 'Jayapura', 'Jembatan Youtefa', 'Papua', '91', 'youtefa', T.sul),
]
export const standPos = (id: string): V3 => PLAT_POS[id] || STAND_POS[id] || HUB
