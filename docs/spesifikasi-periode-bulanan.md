# Spesifikasi: iuran per periode bulanan

Status: **backend sudah lengkap untuk kapitulasi per bulan**. Yang tersisa hanya rincian per
satu anggota (riwayat pembayaran dan tagihan per periode).

## Kondisi backend yang terverifikasi (2026-11-02, lewat proxy `/api/*` aplikasi ini)

- Backend merotasi periode sendiri. Saat pertama kali dibaca di bulan baru, setiap anggota
  mendapat baris tagihan baru dan status kembali `"belum"`:
  - sebelum rotasi: Adinda `15000/15000 lunas`, Reyhan `15000/10000 sebagian`, ringkasan 29/1
  - sesudah rotasi: semua `tagihan 15000, bayar 0, belum`, ringkasan 0 sudah / 30 belum
- Pembayaran bulan lama **tidak** dihitung lagi untuk periode baru, dan `GET /transaksi`
  tetap utuh (kas Oktober Rp 450.000 masih ada). Jadi "reset tiap tanggal 1 tanpa menghapus
  pemasukan" sudah tercapai oleh backend.
- Sesaat setelah rotasi, `GET /anggota` tanpa param sempat menampilkan `totalTagihan 30000`
  (baris lama dan baru dijumlahkan bersama), lalu settle ke `15000`. Angka 30.000 yang sempat
  dilaporkan sebagai "polusi data" adalah keadaan sementara itu, bukan tambahan baris rusak.
- `?periode=YYYY-MM` pada `GET /anggota` **dihormati** dan membalas tagihan bulan itu saja:

  | periode | ringkasan | contoh baris |
  | --- | --- | --- |
  | `2026-09` | 0 sudah / 30 belum | Adinda `15000/0 belum` |
  | `2026-10` | 29 sudah / 1 belum | Adinda `15000/15000 lunas` |
  | `2026-11` | 0 sudah / 30 belum | Adinda `15000/0 belum` |
  | `2026-12` | 0 sudah / 30 belum | Adinda `15000/0 belum` |

  Tanpa param, yang balik adalah periode berjalan — sama dengan `?periode=` bulan ini.
  Amplopnya `{status, ringkasan, data}`; aplikasi hanya memakai `data`.
- Endpoint rincian belum ada: `GET /anggota/:id`, `/anggota/:id/pembayaran`,
  `/anggota/:id/tagihan`, `/tagihan`, `/pembayaran` semuanya 404.
- `GET /anggota?status=belum` berfungsi.

## Yang masih diminta ke backend

1. `GET /anggota/:id/tagihan` — daftar tagihan seorang anggota untuk semua periode,
   dipakai blok "Tagihan per bulan" di modal riwayat:

   ```json
   [
     { "periode": "2026-11", "jumlahTagihan": 15000, "jumlahBayar": 0, "status": "belum" },
     { "periode": "2026-10", "jumlahTagihan": 15000, "jumlahBayar": 10000, "status": "sebagian" }
   ]
   ```

   Amplop `{status, data}` yang sekarang tetap berlaku. Kalau kolom `periode` tidak ada,
   `tanggal` juga diterima (diambil 7 karakter pertamanya).

2. `GET /anggota/:id/pembayaran` — riwayat pembayaran per siswa
   (`jumlahBayar`/`jumlah`, `metode`, `tanggal`/`createdAt`, `keterangan`). Selama endpoint ini
   belum ada, modal menampilkan satu baris rekap dan menulis bahwa rincian belum tersedia.

3. Perbaiki penolakan bayar untuk status `"sebagian"`: `POST /anggota/3/bayar` pernah membalas
   `"Tidak ada tagihan yang belum lunas untuk siswa ini"` padahal agregat masih kurang.
   Sepertinya pencarian tagihan yang bisa dibayar hanya cocok status `"belum"`.

## Yang sudah ada di frontend

- `src/lib/periode.ts` — periode aktif = bulan berjalan WIB (`bulanSekarang()`), label bulan,
  `daftarPeriode(n)` untuk pilihan bulan, dan path `/anggota?periode=...`.
- `src/lib/config.ts` — bendera `PERIODE_BULANAN_AKTIF = true`. Semua baca anggota memakai
  periode berjalan, jadi label "Periode November 2026" di tabel dan kartu iuran jujur.
- `src/components/siswa/KapitulasiBulanan.tsx` + `kapitulasiPeriode()` di `src/lib/siswa.ts` —
  panel "Kapitulasi iuran per bulan" di `/siswa` (admin): tombol enam bulan terakhir, cacah
  sudah/sebagian/belum, daftar nama yang belum bayar lengkap dengan kurangnya, dan unduhan CSV.
  Bulan lain diambil saat diklik lewat `GET /anggota?periode=...`.
- `src/components/siswa/RiwayatModal.tsx` — blok "Tagihan per bulan" siap membaca poin 1, dan
  untuk sekarang menulis apa adanya bahwa rincian per periode belum tersedia dari server.

## Yang tidak boleh berubah

- Data `Transaksi` (pemasukan/pengeluaran) tidak dihapus saat ganti periode.
- Halaman Laporan tetap menghitung dari `Transaksi`, jadi riwayat keuangan aman.
