// Bentuk data dari backend
export type Desimal = string | number; // Prisma mengirim Decimal sebagai string

// ============ Login dan user ============

export type LoginApi = {
    logged: boolean;
    token?: string; // hanya terlihat oleh proxy, dibuang sebelum sampai ke browser
    username: string;
    role: string;
};

export type UserApi = {
    id: number;
    username: string;
    role: "admin" | "anggota";
    anggotaId: number | null;
    anggota?: { id: number; namaAnggota: string; nrp: string } | null;
};

// ============ Anggota ============

export type AnggotaApi = {
    id: number;
    namaAnggota: string;
    telp?: string | null;
    nrp: string;
    // Bentuk dari GET /anggota (sudah dihitung backend)
    totalTagihan?: Desimal;
    totalBayar?: Desimal;
    sisa?: Desimal;
    status?: string;
    // Bentuk dari POST /anggota (tagihan bersarang)
    tagihan?: { id: number; jumlahTagihan: Desimal; status: string }[];
};

// Balasan POST /anggota/:id/bayar
export type BayarApi = {
    pembayaran: { id: number; jumlahBayar: Desimal; metode: string };
    status: string;
    sisa: Desimal;
};

// Satu baris GET /anggota/:id/pembayaran. Bentuknya longgar: field boleh kurang
export type PembayaranApi = {
    id?: number;
    jumlahBayar?: Desimal;
    jumlah?: Desimal;
    metode?: string | null;
    tanggal?: string | null;
    createdAt?: string | null;
    keterangan?: string | null;
};

// Satu baris GET /anggota/:id/tagihan. Bentuknya longgar: field boleh kurang
export type TagihanApi = {
    periode?: string | null;
    tanggal?: string | null;
    jumlahTagihan?: Desimal;
    jumlahBayar?: Desimal;
    status?: string | null;
};

// ============ Transaksi, kategori, akun kas ============

export type TransaksiApi = {
    id: number;
    noTransaksi: string;
    tanggal: string;
    akunKasId: number;
    kategoriId: number;
    userId: number | null;
    jenis: "masuk" | "keluar";
    jumlah: Desimal;
    keterangan: string | null;
    bukti: string | null;
    // Ada di GET, tidak ada di balasan POST
    kategori?: { namaKategori: string };
    akunKas?: { namaAkun: string };
};

export type KategoriApi = {
    id: number;
    namaKategori: string;
    jenis: "masuk" | "keluar";
    keterangan: string | null;
};

export type AkunKasApi = {
    id: number;
    namaAkun: string;
    tipe: "tunai" | "bank" | "qris";
    saldoAwal: Desimal;
    keterangan: string | null;
};

// ============ Ringkasan dan laporan (cadangan, belum dipakai) ============

export type SummaryApi = {
    saldo: Desimal;
    pemasukanBulanIni: Desimal;
    pengeluaranBulanIni: Desimal;
    targetIuran: Desimal;
    terkumpul: Desimal;
    sudahBayar: number;
    belumBayar: number;
    periode?: string;
};

export type LaporanApi = {
    targetBulanan: Desimal;
    data: { bulan: string; pemasukan: Desimal; pengeluaran: Desimal }[]; // bulan: "2025-05"
};