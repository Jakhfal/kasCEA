export type Role = "admin" | "user";

export type User = {
    id: number;
    nama: string;
    role: Role;
    kelas?: string;
    siswaId?: number; // menghubungkan akun dengan data siswa
    nrp?: string; // NRP dari login, dipakai mencocokkan dengan data anggota
};

// ============ Siswa (anggota) ============

export type StatusBayar = "belum" | "sebagian" | "lunas";
export type MetodeBayar = "tunai" | "transfer" | "qris";

export type Siswa = {
    id: number;
    nama: string;
    nrp: string;
    jumlahTagihan: number;
    jumlahBayar: number;
    sisa: number;
    status: StatusBayar;
};

// Data untuk anggota baru (sesuai body POST /anggota)
export type SiswaInput = { nama: string; nrp: string; jumlahTagihan: number };

// Data untuk mencatat pembayaran (sesuai body POST /anggota/:id/bayar)
export type BayarInput = { jumlahBayar: number; metode: MetodeBayar };

// Satu riwayat pembayaran anggota. jumlahBayar null = perkiraan dari total, bukan riwayat asli
export type Pembayaran = {
    id: number;
    tanggal?: string; // "2026-10-09"
    jumlahBayar: number | null;
    metode: string;
    keterangan?: string;
    perkiraan?: boolean;
};

// ============ Transaksi ============

export type JenisTransaksi = "pemasukan" | "pengeluaran";

export type Transaksi = {
    id: number;
    judul: string; // diambil dari nama kategori
    keterangan: string;
    jenis: JenisTransaksi;
    jumlah: number;
    tanggal: string;
    ym: string; // "2026-10", kunci periode
    kategoriId?: number;
    akunKasId?: number;
};

// Data yang dikirim saat mencatat transaksi (sesuai body POST /transaksi)
export type TransaksiInput = {
    jenis: JenisTransaksi;
    kategoriId: number;
    akunKasId: number;
    jumlah: number;
    keterangan: string;
};

export type Opsi = { id: number; nama: string };
export type KategoriOpsi = Opsi & { jenis: JenisTransaksi };

// ============ Laporan ============

export type LaporanBulanan = {
    bulan: string;
    ym?: string; // "2026-10", ada saat dihitung dari daftar bulan transaksi
    pemasukan: number;
    pengeluaran: number;
};

// ============ Riwayat tagihan ============

// Satu baris tagihan per periode untuk seorang anggota
export type TagihanPeriode = {
    ym: string;
    jumlahTagihan: number;
    jumlahBayar: number;
    status: StatusBayar;
};