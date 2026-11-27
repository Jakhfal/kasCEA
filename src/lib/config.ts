// Login lewat backend
export const AUTH_PAKAI_API = true;

// Halaman siswa (anggota, pembayaran) dan kartu target iuran di dashboard
export const DATA_PAKAI_API = true;

// Halaman transaksi, saldo, dan laporan
export const TRANSAKSI_PAKAI_API = true;

// Tombol ubah dan hapus transaksi. Aktifkan setelah PUT dan DELETE /transaksi/:id terbukti ada
export const TRANSAKSI_UBAH_HAPUS_AKTIF = false;

// Status iuran per bulan (tagihan dirotasi sendiri oleh backend tiap tanggal 1).
// GET /anggota?periode=YYYY-MM sudah terbukti membalas tagihan dan pembayaran bulan itu saja.
export const PERIODE_BULANAN_AKTIF = true;

// Backend saat ini login hanya dengan NRP. Ubah jadi true jika nanti memakai password
export const LOGIN_PAKAI_PASSWORD = false;

// Nama cookie token. Samakan dengan yang dipakai backend
export const COOKIE_TOKEN = "token";

// Schema backend tidak punya data kelas, jadi ditulis di sini
export const NAMA_KELAS = "Kelas CE A";

// Info yang tampil di kartu "Cara membayar" untuk anggota yang belum lunas
// Info yang tampil di kartu "Cara membayar" untuk anggota yang belum lunas.
// Bagian yang dikosongkan akan disembunyikan otomatis.
export const INFO_PEMBAYARAN = {
    bendahara: "Rafie", // contoh: "Nadia"
    whatsapp: "082317717717", // nomor WhatsApp bendahara, contoh: "081234567890" atau "6281234567890"
    rekening: "", // opsional, contoh: "BCA 1234567890 a.n. Nadia"
    qris: "/images/qris.png", // lokasi foto di folder public. Kosongkan "" jika tidak dipakai
    atasNamaQris: "Rabek", // nama yang tampil di bawah QRIS, contoh: "Kas Kelas CE A"      
    catatan: "Bayar lewat QRIS, lalu kirim bukti pembayaran ke bendahara untuk diverifikasi.",
};