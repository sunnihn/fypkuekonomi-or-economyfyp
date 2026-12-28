"""Turn ATTENTION ATLAS processed CSVs into one compact JSON the website reads. Numbers are copied, never made up."""
import json, re
from pathlib import Path
import pandas as pd
from shapely.geometry import shape, mapping
from shapely.validation import make_valid

SRC = Path("/home/claude/work/atlas/ATTENTION_ATLAS")
OUT = Path(__file__).resolve().parents[1] / "src" / "data" / "atlas.json"

HEAD = {  # headline humanized, taken from the project brief
 "A01":"Offline Masih Jadi Pilihan?","A02":"Satu Orang, Bisa Punya Berapa Akun?","A03":"Kayaknya Semua Orang Ada di Sosmed.","A04":"Seminggu, Berapa Jam Hilang Buat Scroll?",
 "A05":"Niatnya Lima Menit, Kok Betah Banget?","A06":"Tutup Satu Aplikasi, Buka yang Lain.","A07":"Mampir atau Malah Menetap?","A08":"Aplikasi Mana yang Paling Sering Dibuka?","A09":"Jam Tidur atau Jam Scroll?",
 "B01":"Awalnya Cuma Mau Lihat FYP.","B02":"Story Orang Lain, Peluang Iklan Mereka.","B03":"Satu Video Lagi, Katanya.","B04":"Katanya Udah Nggak Zaman?","B05":"Scroll Sambil Kelihatan Produktif.",
 "B06":"Siapa yang Sebenarnya Ada di Balik Layar?","B07":"Platform Mana yang Paling Sering Bikin Orang Klik Link?","B08":"Semua Berawal dari Layar Sekecil Ini.","B09":"Yang Lagi Naik, Siapa?",
 "C01":"Sebegitu Besarnya Duit Buat Cari Perhatian?","C02":"Pengiklan Lebih Suka Bayar yang Mana?","C03":"Ternyata Perhatian Punya Harga.","C04":"Kita Makin Sering Lihat Iklan, Pasarnya Gimana?",
 "C05":"Sekali Posting, Ada Bisnis di Baliknya.","C06":"Live Jualan, Ternyata Ada Pasar Iklannya.","C07":"Bahkan Marketplace Punya Bisnis Iklan.","C08":"Chat Masuk, Peluang Bisnis Ikut Masuk.",
 "C09":"Industri Mana yang Paling Sering Muncul?","C10":"Bukan Cuma Konten, Ini Ekosistem Ekonomi.",
 "D01":"Udah Merata atau Masih Ada yang Tertinggal?","D02":"Daerah Mana yang Paling Penasaran Sama TikTok?","D03":"Instagram Menarik Perhatian di Mana Aja?","D04":"YouTube Dicari Paling Intens di Mana?",
 "D05":"Facebook Masih Dicari di Daerah Mana?","D06":"Beda Daerah, Beda Minat Digital?","D07":"Internet Cepat Itu Belum Tentu Merata.","D08":"Download Lancar, Upload Gimana?","D09":"Pantes Ngelag? Cek Dulu Latency-nya.",
 "D10":"Pengiklan Masih Fokus ke Kota Besar?",
 "E01":"Cari Review Dulu, Baru Percaya.","E02":"Katanya Racun TikTok. Datanya Gimana?","E03":"Nonton Live karena Diskon atau Host-nya?","E04":"Belanja Sekarang Nggak Harus Buka Marketplace Dulu.",
 "E05":"Skincare Pun Punya Panggung Sendiri.","E06":"Sabun, Sampo, Skincare. Semua Ada Pasarnya.","E07":"Mau Serba Praktis, Tapi Data Pribadi Tetap Dijaga.",
 "F01":"Satu Orang, Bisa Punya Lebih dari Satu Nomor.","F02":"Di Balik Sinyal, Ada Industri Besar.","F03":"Internet di HP, Bisnis di Belakangnya.","F04":"Berapa Banyak yang Terhubung Lewat Telkomsel?",
 "F05":"Dari Sinyal HP ke Wi-Fi Rumah.","F06":"Koneksi Mobile Sudah Sejauh Mana?"}
NAME_ID = {  # formal names in Indonesian
 "A01":"Jumlah pengguna internet","A02":"Identitas pengguna media sosial","A03":"Penetrasi media sosial","A04":"Durasi penggunaan mingguan","A05":"Durasi penggunaan aplikasi harian","A06":"Jumlah platform digunakan per bulan",
 "A07":"Durasi kunjungan website","A08":"Platform paling sering diakses","A09":"Waktu aktif media sosial","B01":"Jangkauan iklan TikTok","B02":"Jangkauan iklan Instagram","B03":"Jangkauan iklan YouTube","B04":"Jangkauan iklan Facebook",
 "B05":"Jangkauan iklan LinkedIn","B06":"Komposisi gender audiens","B07":"Pangsa referral traffic media sosial","B08":"Pangsa referral traffic media sosial (mobile)","B09":"Pertumbuhan jangkauan audiens iklan",
 "C01":"Total belanja iklan","C02":"Belanja iklan berdasarkan format","C03":"Pendapatan iklan internet","C04":"Pertumbuhan pendapatan iklan","C05":"Belanja iklan influencer","C06":"Belanja iklan live streaming",
 "C07":"Belanja iklan retail media","C08":"Belanja iklan direct messaging","C09":"Pangsa impresi iklan berdasarkan industri","C10":"GMV media online","D01":"Penetrasi internet per provinsi","D02":"Minat pencarian TikTok (Google Trends)",
 "D03":"Minat pencarian Instagram (Google Trends)","D04":"Minat pencarian YouTube (Google Trends)","D05":"Minat pencarian Facebook (Google Trends)","D06":"Perbandingan minat pencarian platform","D07":"Kecepatan unduh internet (Ookla)",
 "D08":"Kecepatan unggah internet (Ookla)","D09":"Latensi internet (Ookla)","D10":"Pangsa impresi iklan per wilayah","E01":"Riset brand lewat media sosial","E02":"Pembelian karena influencer","E03":"Motivasi menonton live commerce",
 "E04":"Nilai pasar social commerce","E05":"Nilai pasar live commerce beauty","E06":"Penjualan FMCG online","E07":"Preferensi konsumen, privasi, dan adopsi teknologi","F01":"Koneksi seluler","F02":"Pendapatan industri telekomunikasi",
 "F03":"Pendapatan layanan seluler","F04":"Pelanggan seluler Telkomsel","F05":"Pelanggan fixed broadband","F06":"Pangsa koneksi mobile broadband"}
VIS = {"A01":"figures","A02":"figures","A03":"ring","A04":"clock","A05":"clock","A06":"orbit","A07":"clock","A08":"blocks","A09":"clock24",
 "B01":"building","B02":"building","B03":"building","B04":"building","B05":"building","B06":"blocks","B07":"blocks","B08":"blocks","B09":"blocks",
 "C01":"tower","C02":"blocks","C03":"tower","C04":"tower","C05":"wait","C06":"wait","C07":"wait","C08":"wait","C09":"blocks","C10":"tower",
 "D01":"map","D02":"map","D03":"map","D04":"map","D05":"map","D06":"map","D07":"speed","D08":"speed","D09":"speed","D10":"blocks",
 "E01":"wait","E02":"wait","E03":"blocks","E04":"wait","E05":"wait","E06":"blocks","E07":"blocks",
 "F01":"figures","F02":"tower","F03":"tower","F04":"figures","F05":"figures","F06":"ring"}
DISTRICT = {"A":"audiens","B":"audiens","C":"iklan","D":"wilayah","E":"konsumen","F":"koneksi"}
INSIGHT = {
 "A01":"Angka ini naik turun antar edisi DataReportal karena cara hitungnya berubah, jadi lonjakan satu tahun belum tentu berarti ada jutaan orang baru atau hilang. Untuk pembanding, survei APJII menaruh 2025 di 229,43 juta orang.",
 "A02":"Satu orang bisa punya beberapa akun, jadi angka ini menghitung identitas akun, bukan manusia unik. Itu sebabnya angkanya bisa lebih kecil atau lebih besar dari jumlah pengguna internet.",
 "A03":"Persentase ini dihitung dari identitas akun dibagi jumlah penduduk. Ia bukan persentase orang yang punya akun, dan penurunan 2024 ikut terpengaruh perubahan metode.",
 "A04":"Dua sumber memberi hitungan berbeda karena definisinya tidak sama (satu memasukkan video online). Jangan dibandingkan langsung.",
 "A05":"Durasi di sini rata-rata pengguna aplikasi tertentu per hari. Ini bukan waktu total di layar dan bukan semua pengguna.",
 "A06":"Rata-rata jumlah platform yang dipakai orang per bulan, hasil survei GWI.","A07":"Ini lama satu sesi di aplikasi, bukan di website. Datanya baru ada untuk dua aplikasi.",
 "B01":"Jangkauan iklan adalah perkiraan audiens yang bisa dibidik lewat alat iklan platform. Ia bukan jumlah pengguna aktif bulanan, dan metode hitungnya berubah beberapa kali, jadi lompatan antar tahun perlu dibaca hati-hati.",
 "B02":"Angka jangkauan iklan, bukan pengguna aktif. Meta mengubah cara menghitung jangkauan sekitar akhir 2021 dan lagi sekitar 2024/2025.","B03":"Angka jangkauan iklan, bukan pengguna aktif. Dibanding platform lain, YouTube memakai definisi 'bisa dijangkau iklan'.",
 "B04":"Pertanyaan editorial, bukan klaim bahwa Facebook kehilangan pengguna. Jangkauan iklan Facebook justru tercatat naik dibanding tahun sebelumnya di edisi terakhir.","B05":"LinkedIn mencatat anggota terdaftar, bukan pengguna aktif.",
 "B06":"Pembagian gender audiens iklan per platform. Angka TikTok berayun jauh antar edisi (66,1% di 2023, 46,5% di 2024), jadi jangan menarik kesimpulan dari satu tahun.",
 "B07":"Pangsa kunjungan yang datang dari tiap media sosial ke situs web (Statcounter). Ini bukan pangsa pengguna. Hanya snapshot November 2026 yang terbaca.","B08":"Sama seperti referral traffic biasa, tapi khusus perangkat mobile.",
 "B09":"Pertumbuhan jangkauan iklan sebagaimana dipublikasikan sumber, bukan dihitung ulang. Karena metode hitung berubah, angka besar sering mencerminkan perubahan metode.",
 "C01":"Belanja iklan (Dentsu) dan pendapatan iklan (PwC) adalah ukuran berbeda. Selisih antar keduanya sekitar tiga kali lipat dan tidak dijelaskan sumbernya, jadi keduanya tidak boleh dijumlah.",
 "C02":"Format iklan yang datanya terbuka baru TV (PwC). Nilai search, display, dan mobile ada di balik paywall.","C03":"Pendapatan iklan menurut PwC. Tahun 2025 adalah tahun dasar prakiraan, dan PwC tidak melabelinya sebagai data aktual.",
 "C04":"Angka CAGR berupa prakiraan PwC. Rangkaian pertumbuhan aktual 2020 sampai 2024 belum ditemukan di sumber terbuka.","C09":"Pangsa impresi iklan di platform sosial dan video yang dilacak Sensor Tower, bukan seluruh pasar. Hanya satu periode (Q1 2026).",
 "C10":"GMV media online dari laporan e-Conomy SEA. Edisi 2024, 2025, dan 2026 menyajikan angka berbeda untuk tahun yang sama karena direvisi, jadi jangan disambung.",
 "D01":"Data tingkat provinsi (bukan kabupaten atau kota). Sumbernya Databoks yang mengutip survei APJII, jadi ini sumber sekunder.","D07":"Hanya angka nasional dari laporan sekunder yang mengutip Ookla. Nilai per provinsi tidak berhasil diambil.",
 "D10":"Impresi iklan per kelompok pulau (Sensor Tower, Q1 2026), bukan per provinsi. Jakarta termasuk di dalam Jawa, jadi keduanya tidak boleh dijumlah.",
 "E03":"Survei Cube Asia (Jun sampai Agu 2024, 400 responden). Alasan menonton live commerce, bukan penjualan.","E06":"Penjualan FMCG online dari laporan Compas yang dikutip media. Cakupan marketplace antar laporan tidak persis sama.",
 "E07":"Hasil survei PwC Voice of the Consumer 2025 untuk Indonesia. Ukuran sampel Indonesia tidak dinyatakan.","F01":"Koneksi seluler bukan orang. Satu orang bisa punya lebih dari satu nomor. Angka antar edisi DataReportal tidak boleh disambung begitu saja.",
 "F04":"Pelanggan seluler Telkomsel akhir tahun, dari laporan tahunan Telkom. Penurunan 2022 sesuai yang dilaporkan.","F05":"Dua ukuran berbeda: pelanggan IndiHome (ribu) dan jumlah langganan per 100 penduduk (ITU, sumber sekunder).",
 "F06":"Pangsa koneksi 3G/4G/5G dari seluruh koneksi seluler (DataReportal)."}
UNIT = {"million persons":"juta orang","percent":"%","percent YoY":"% YoY","USD billion":"miliar USD","USD million":"juta USD","IDR trillion":"triliun Rp","million subscribers":"juta pelanggan","million connections":"juta koneksi",
 "million user identities":"juta identitas akun","minutes per week":"menit per minggu","minutes per day":"menit per hari","minutes per session":"menit per sesi","Mbps":"Mbps","per 100 people":"per 100 penduduk","units":"unit",
 "thousand IDR per subscriber per month":"ribu Rp per pelanggan per bulan","thousand IDR per customer per month":"ribu Rp per pelanggan per bulan","TB":"TB","PB":"PB","platforms per month":"platform per bulan"}
STAT = {"COMPLETE":"Lengkap","PARTIAL":"Sebagian","RESTRICTED":"Terkunci (berbayar)","NOT FOUND":"Belum ditemukan"}

d = pd.read_csv(SRC / "02_PROCESSED_DATA/master_dataset.csv", dtype=str, keep_default_na=False)
mv = pd.read_csv(SRC / "02_PROCESSED_DATA/master_variables.csv", dtype=str, keep_default_na=False).set_index("variable_id")
sr = pd.read_csv(SRC / "02_PROCESSED_DATA/source_registry.csv", dtype=str, keep_default_na=False)
lib = pd.read_csv(SRC / "05_RESEARCH_LIBRARY/G_library_reports.csv", dtype=str, keep_default_na=False)
dq = pd.read_csv(SRC / "02_PROCESSED_DATA/data_quality.csv")
stats = json.load(open(SRC / "02_PROCESSED_DATA/coverage_stats.json"))
prem = pd.read_csv(SRC / "02_PROCESSED_DATA/premium_access.csv", dtype=str, keep_default_na=False)
miss = pd.read_csv(SRC / "02_PROCESSED_DATA/missing_data.csv", dtype=str, keep_default_na=False)
d["v"] = pd.to_numeric(d.value_standardized, errors="coerce")
d = d.reset_index(drop=True); d["order"] = d.index
srcidx = {s: i for i, s in enumerate(sr.source_id)}

vars_ = []
series = {}
for vid, name in NAME_ID.items():
    m = mv.loc[vid]
    s = d[(d.variable_id == vid) & d.v.notna() & (d.province == "NA")]
    if vid in ("D01",): s = d[(d.variable_id == vid) & d.v.notna() & (d.province == "NA")]
    groups = []
    for key, g in s.groupby(["indicator", "platform", "category", "unit_standardized"], sort=False):
        ind, plat, cat, unit = key
        label = ind
        if plat != "NA": label += " · " + plat
        if cat not in ("NA", ind, plat): label += " · " + cat
        pts = []
        for r in g.sort_values("order").itertuples():
            ys = r.year
            rng = not re.fullmatch(r"\d{4}", ys) and bool(re.match(r"^\d{4}-\d{4}$", ys))
            yi = int(ys[:4]) if re.match(r"^\d{4}", ys) else None
            if yi is None: continue
            pts.append({"y": yi, "yl": ys, "p": r.period, "v": float(r.v), "st": r.data_status, "val": r.validation_status, "s": srcidx[r.source_id], "u": r.source_url, "o": r.observation_id, "rng": rng, "n": r.notes[:200] if r.notes != "NA" else ""})
        pts.sort(key=lambda p: p["y"])
        if pts: groups.append({"label": label[:90], "ind": ind, "platform": plat, "category": cat, "unit": unit, "unitId": UNIT.get(unit, unit), "pts": pts})
    groups.sort(key=lambda g: -len(g["pts"]))
    series[vid] = groups
    vars_.append({"id": vid, "dim": m.dimension, "name": name, "unitTarget": m.target_unit, "source": m.preferred_source, "status": m.status, "statusId": STAT[m.status], "head": HEAD[vid],
                  "vis": VIS[vid], "district": DISTRICT[vid[0]], "insight": INSIGHT.get(vid, ""), "numObs": int(m.observations_numeric), "years": m.actual_years_2020_2026})
# provinces
gj = json.load(open(SRC / "03_GEOSPATIAL/indonesia_provinces.geojson"))
reg = pd.read_csv(SRC / "02_PROCESSED_DATA/regional_digital_indicators.csv", dtype={"region_code": str})
rg = reg.set_index("region_code")
feats = []
for f in gj["features"]:
    code = f["properties"]["region_code"]; g = shape(f["geometry"])
    if not g.is_valid: g = make_valid(g)
    g = g.simplify(0.025, preserve_topology=True)
    polys = [g] if g.geom_type == "Polygon" else [p for p in getattr(g, "geoms", []) if p.geom_type == "Polygon"]
    rings = [[[round(x, 2), round(y, 2)] for x, y in p.exterior.coords] for p in polys if p.area > 0.002]
    c = shape(f["geometry"]).centroid
    row = rg.loc[code]
    feats.append({"code": code, "name": f["properties"]["PROVINSI"], "c": [round(c.x, 3), round(c.y, 3)], "rings": rings,
                  "d01": {"2025": None if pd.isna(row.get("internet_penetration_pct_2025")) else float(row["internet_penetration_pct_2025"]), "2024": None if pd.isna(row.get("internet_penetration_pct_2024")) else float(row["internet_penetration_pct_2024"])},
                  "pop": None if pd.isna(row.get("pop_mid2025")) else int(row["pop_mid2025"])})
out = {"generated": "2026-12-28", "stats": stats, "vars": vars_, "series": series, "provinces": feats,
       "sources": [{"id": r.source_id, "name": r.source_name, "rows": int(r.rows), "numeric": int(float(r.numeric_rows)), "url": r.first_url, "access": r.access} for r in sr.itertuples()],
       "library": lib.to_dict("records"), "quality": json.loads(dq.to_json(orient="records")),
       "premium": json.loads(prem[["variable_id", "source_name", "source_url", "access_status", "action_needed"]].to_json(orient="records")),
       "missing": json.loads(miss[["variable_id", "indicator", "status", "missing_years_2020_2026", "reason_or_note"]].to_json(orient="records"))}
OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
print("bytes", OUT.stat().st_size, "series", sum(len(v) for v in series.values()), "provinces", len(feats))
