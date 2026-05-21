# EcoPoint React + Vite MVP

EcoPoint adalah MVP sistem bank sampah digital berbasis React, npm, dan Vite.

## Cara Menjalankan

```bash
cd ecopoint-vite
npm install
npm run dev
```

Buka alamat yang muncul di terminal, biasanya:

```bash
http://localhost:5173
```

## Fitur Aktif

- Dashboard dinamis
- Input setoran sampah
- Hitung poin otomatis per jenis sampah
- Riwayat setoran dengan pencarian dan filter
- Edit dan hapus setoran
- Tambah dan hapus pengguna
- Leaderboard pengguna
- Tukar poin dengan benefit nyata
- Kategori benefit: kebutuhan primer dan kebutuhan sekunder
- Validasi poin sebelum klaim benefit
- Validasi stok benefit
- Stok benefit berkurang setelah berhasil diklaim
- Riwayat penukaran benefit
- Pengaturan poin per kg
- Export backup JSON
- Reset data demo
- Kosongkan semua data
- Penyimpanan data lokal menggunakan localStorage

## Catatan

Project ini masih MVP frontend. Data disimpan di browser lewat localStorage. Untuk versi besar, langkah berikutnya adalah menambahkan backend atau database seperti Firebase, Supabase, atau Express + PostgreSQL/MySQL.
