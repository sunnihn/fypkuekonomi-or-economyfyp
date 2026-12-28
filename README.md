# ATTENTION ATLAS: Kita Scroll, Mereka Cuan.

Maket kota 3D kecil yang menjelaskan ekonomi perhatian digital Indonesia. Monas di tengah, empat distrik di sekelilingnya, bingkai kartu pos 18 provinsi di pinggir. Setiap gedung mewakili satu angka dari data nyata, lengkap dengan sumber dan status.

## Cara menjalankan

```
npm install
npm run dev
npm run build
```

Hasil build ada di `dist`. Untuk Vercel: import repo ini, framework Vite, output `dist` (sudah diatur di `vercel.json`).

## Yang bisa dilakukan

- Klik gedung: kamera bergerak halus, dock di bawah Monas menjelaskan angkanya.
- Klik Monas atau tombol Kota: kembali ke ringkasan.
- Klik kartu pos atau tombol Wilayah: buka peta provinsi (datar, 2D). Warna menunjukkan persen penduduk yang memakai internet.
- Tombol Pagi, Siang, Malam: ganti cahaya kota. Malam menyalakan jendela dan lampu jalan.
- Tombol Data: seluruh angka, sumber, kualitas, dan unduhan CSV.
- Tombol Daftar: tampilan tanpa 3D dengan isi yang sama. Dipakai otomatis kalau WebGL tidak tersedia.
- Peta bisa dipakai dengan keyboard: Tab ke provinsi, lalu Enter atau Spasi.

## Aturan data

- Angka kosong tampil sebagai gedung putih polos. Tidak diisi tebakan, tidak diisi nol.
- Proyeksi tampil transparan dan hanya muncul kalau kotak "proyeksi" dicentang.
- Gedung platform memakai satu skala: jangkauan iklan dalam juta orang. Jangkauan iklan bukan jumlah pengguna.
- Peta hanya data provinsi. Kartu kota adalah pintu ke provinsinya.
- Gerak kecil (cincin sinyal, titik serat, kotak barang) hanya ilustrasi, bukan jumlah transaksi atau pengguna.
- Gedung kecil di kota hanya penanda jenis. Angkanya ada pada bentuk di depannya.

## Batas

- Kecepatan frame belum diukur di GPU asli.
- Tautan sumber ada di `src/data/links.json` dan di tab Data.
