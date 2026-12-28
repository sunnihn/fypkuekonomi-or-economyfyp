// Indonesian names for the indicator labels that come from the dataset in English. Unknown labels are shown as they are, never guessed.
import type { Series } from './data'
const IND: Record<string, string> = {
  'Internet users': 'Pengguna internet', 'Internet users (APJII survey)': 'Pengguna internet (survei APJII)',
  'Social media user identities': 'Identitas akun media sosial', 'Social media penetration': 'Porsi penduduk di media sosial',
  'Weekly social media usage': 'Waktu media sosial per minggu', 'Daily app usage duration': 'Durasi pakai aplikasi per hari',
  'Monthly platforms used': 'Jumlah platform dipakai per bulan', 'Average session duration': 'Lama satu sesi',
  'TikTok advertising reach': 'Jangkauan iklan TikTok', 'TikTok advertising audience Statista Jan 2024': 'Audiens iklan TikTok (Statista, Jan 2024)',
  'Instagram advertising reach': 'Jangkauan iklan Instagram', 'YouTube advertising reach': 'Jangkauan iklan YouTube', 'Facebook advertising reach': 'Jangkauan iklan Facebook',
  'LinkedIn advertising reach (registered members)': 'Jangkauan iklan LinkedIn (anggota terdaftar)',
  'Audience gender distribution - female share': 'Porsi perempuan di audiens', 'Audience gender distribution - male share': 'Porsi laki-laki di audiens',
  'Social media referral traffic share (all platforms)': 'Porsi trafik dari media sosial', 'Mobile social media referral traffic share': 'Porsi trafik media sosial dari HP',
  'Mobile social media share Statista 2023 Facebook': 'Porsi HP Facebook (Statista 2023)', 'Mobile social media share Statista 2023 YouTube': 'Porsi HP YouTube (Statista 2023)',
  'Advertising audience growth YoY (published by source)': 'Pertumbuhan jangkauan iklan per tahun',
  'Tracked digital ad spend (ASEAN comparator)': 'Belanja iklan digital terlacak (pembanding ASEAN)', 'Tracked digital ad spend (social/video platforms)': 'Belanja iklan digital terlacak (sosial dan video)',
  'Advertising and consumer revenue CAGR (PwC 2025-29, ambiguous)': 'Pertumbuhan tahunan pendapatan iklan dan konsumen (PwC, definisi kurang jelas)',
  'Total advertising expenditure': 'Total belanja iklan', 'Estimated social media digital ad spend': 'Perkiraan belanja iklan media sosial',
  'Broadcast TV advertising revenue': 'Pendapatan iklan TV siaran', 'Terrestrial TV advertising revenue': 'Pendapatan iklan TV terestrial',
  'Connected TV share of broadcast TV advertising': 'Porsi TV terhubung di iklan TV', 'OOH incl. DOOH advertising growth': 'Pertumbuhan iklan luar ruang',
  'Internet advertising revenue': 'Pendapatan iklan internet', 'Total advertising revenue': 'Total pendapatan iklan', 'Internet advertising share of total advertising revenue': 'Porsi iklan internet dari total iklan',
  'Total advertising expenditure growth YoY': 'Pertumbuhan belanja iklan per tahun', 'Internet advertising revenue CAGR': 'Pertumbuhan tahunan iklan internet',
  'Total advertising revenue CAGR': 'Pertumbuhan tahunan total iklan', 'Classified internet advertising revenue CAGR': 'Pertumbuhan tahunan iklan baris online',
  'Connected TV in-stream internet advertising revenue CAGR': 'Pertumbuhan tahunan iklan TV terhubung', 'Social and mobile out-stream video advertising revenue CAGR': 'Pertumbuhan tahunan iklan video sosial dan HP',
  'Broadcast TV advertising revenue CAGR': 'Pertumbuhan tahunan iklan TV siaran', 'Terrestrial TV advertising revenue CAGR': 'Pertumbuhan tahunan iklan TV terestrial',
  'Tracked digital ad spend change vs 2025 quarterly average': 'Perubahan belanja iklan digital terhadap rata-rata kuartal 2025', 'Estimated social media digital ad spend growth YoY': 'Pertumbuhan perkiraan belanja iklan media sosial',
  'Digital ad impressions (tracked platforms)': 'Tayangan iklan digital terlacak', 'Share of digital ad impressions by industry': 'Porsi tayangan iklan per industri',
  'Social media ad impressions (end 2025)': 'Tayangan iklan media sosial (akhir 2025)', 'Online media GMV': 'Nilai transaksi media online',
  'Internet penetration rate': 'Penggunaan internet', 'Ookla Speedtest median mobile download': 'Kecepatan unduh HP (median, Ookla)', 'Ookla Speedtest mobile download': 'Kecepatan unduh HP (Ookla)', 'Ookla Speedtest fixed broadband download': 'Kecepatan unduh Wi-Fi rumah (Ookla)',
  'Reason to watch live commerce: promotional prices': 'Alasan nonton live: harga promo', 'Reason to watch live commerce: product reviews': 'Alasan nonton live: ulasan produk',
  'Online FMCG sales (e-commerce marketplaces)': 'Penjualan FMCG online',
  'Concerned AI raises risk of hacking, scams or cyber threats': 'Khawatir AI menambah risiko peretasan dan penipuan', 'Concerned AI development may infringe personal and data privacy': 'Khawatir AI melanggar data pribadi',
  'Concerned about inaccurate information and lack of AI regulation/governance': 'Khawatir info keliru dan aturan AI belum ada', 'Comfortable using AI for personalised workout plan': 'Nyaman pakai AI untuk rencana olahraga',
  'Comfortable using AI for custom diet and nutrition plan': 'Nyaman pakai AI untuk rencana diet', 'Comfortable using AI for meal planning and suggestions': 'Nyaman pakai AI untuk saran menu',
  'More concerned about economic instability and cost of living': 'Lebih khawatir soal ekonomi dan biaya hidup', 'Prefer eco-friendly packaging': 'Pilih kemasan ramah lingkungan',
  'Willing to pay more for environmental causes': 'Rela bayar lebih demi lingkungan', 'Concerned about additives and preservatives': 'Khawatir bahan tambahan dan pengawet',
  'Cellular mobile connections': 'Koneksi seluler', 'Mobile services revenue share of industry revenue': 'Porsi layanan mobile dari pendapatan industri',
  'Telkomsel mobile (cellular) subscribers': 'Pelanggan seluler Telkomsel', 'Total subscribers': 'Total pelanggan', 'Fixed broadband subscriptions per 100 people': 'Langganan internet rumah per 100 penduduk',
  'IndiHome B2C fixed broadband customers': 'Pelanggan IndiHome rumahan', 'Mobile broadband connection share (3G/4G/5G as % of cellular connections)': 'Porsi koneksi 3G, 4G, 5G dari semua koneksi seluler',
}
const CAT: Record<string, string> = { 'Total incl. online video': 'termasuk video online', 'Beauty & Personal Care': 'Kecantikan dan perawatan', 'F&B': 'Makanan dan minuman', Healthcare: 'Kesehatan', 'Mom & Baby': 'Ibu dan bayi', 'Home Care': 'Perawatan rumah', 'Total FMCG': 'Total FMCG',
  Shopping: 'Belanja', 'Consumer packaged goods': 'Barang konsumsi', 'Media & entertainment': 'Media dan hiburan', Software: 'Perangkat lunak', Gaming: 'Gim', 'Financial services': 'Jasa keuangan', 'Jobs & education': 'Kerja dan pendidikan', 'Travel & tourism': 'Perjalanan dan wisata', 'Business & industrials': 'Bisnis dan industri', 'Health & wellness': 'Kesehatan dan kebugaran', 'Non-profit': 'Nirlaba', Others: 'Lainnya', 'All industries': 'Semua industri', 'Beauty & Personal Care: Perfume & fragrance sub-category': 'Parfum dan wewangian' }
const SKIP = new Set(['NA', 'All', 'Tracked platforms', 'Mobile network', 'Fixed broadband'])
export function labelId(s: Series, list?: Series[]): string {
  const base = IND[s.ind] || s.ind
  const dup = list ? list.filter(x => x.ind === s.ind).length > 1 : false
  const bits: string[] = []
  if (!SKIP.has(s.platform) && s.platform.length < 22) bits.push(s.platform)
  else if (dup && CAT[s.category]) bits.push(CAT[s.category])
  else if (dup && s.category && !['Total', 'Per platform'].includes(s.category) && !SKIP.has(s.category)) bits.push(CAT[s.category] || s.category)
  if (dup && s.category === 'Total incl. online video') bits.push('termasuk video online')
  if (dup && s.unit !== list![0].unit) bits.push(s.unitId)
  if (s.ind === 'Share of digital ad impressions by industry' || s.ind === 'Online FMCG sales (e-commerce marketplaces)') { const c = CAT[s.category]; return c ? `${base}: ${c}` : `${base}: ${s.category}` }
  return bits.length ? `${base} · ${bits.join(' · ')}` : base
}
