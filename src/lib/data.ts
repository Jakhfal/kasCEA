import { DATA_PAKAI_API, TRANSAKSI_PAKAI_API } from "@/lib/config";
import { tanggalIndo } from "@/lib/format";
import { angka, mapSiswa, mapTransaksi } from "@/lib/mappers";
import { pathAnggota } from "@/lib/periode";
import {
    bulanSekarang,
    hitungSaldo,
    ringkasBulan,
    urutkanTerbaru,
} from "@/lib/ringkasan";
import { apiServer } from "@/lib/server-api";
import type { Siswa, Transaksi, User } from "@/types";
import type { AkunKasApi, AnggotaApi, TransaksiApi } from "@/types/api";

// ============ DATA DUMMY (dipakai selama saklar masih false) ============

const buatSiswa = (id: number, nama: string, bayar: number): Siswa => {
    const tagihan = 15000;
    return {
        id,
        nama,
        nrp: `32266000${String(id).padStart(2, "0")}`,
        jumlahTagihan: tagihan,
        jumlahBayar: bayar,
        sisa: tagihan - bayar,
        status: bayar >= tagihan ? "lunas" : bayar > 0 ? "sebagian" : "belum",
    };
};

export const siswaDummy: Siswa[] = [
    buatSiswa(1, "Adi Pratama", 15000),
    buatSiswa(2, "Bella Safira", 15000),
    buatSiswa(3, "Cahya Putri", 0),
    buatSiswa(4, "Dimas Saputra", 5000),
    buatSiswa(5, "Eka Ramadhani", 0),
    buatSiswa(6, "Farhan Hidayat", 15000),
    buatSiswa(7, "Gita Lestari", 10000),
    buatSiswa(8, "Hana Maharani", 0),
];

export const transaksiDummy: Transaksi[] = [
    { id: 1, judul: "Iuran kas wajib", keterangan: "12 siswa", jenis: "pemasukan", jumlah: 120000, tanggal: "2025-05-14", ym: "2025-05" },
    { id: 2, judul: "Perlengkapan kelas", keterangan: "Sapu dan pel", jenis: "pengeluaran", jumlah: 85000, tanggal: "2025-05-12", ym: "2025-05" },
    { id: 3, judul: "Iuran kas wajib", keterangan: "8 siswa", jenis: "pemasukan", jumlah: 80000, tanggal: "2025-05-10", ym: "2025-05" },
    { id: 4, judul: "Kegiatan kelas", keterangan: "Dekorasi lomba", jenis: "pengeluaran", jumlah: 150000, tanggal: "2025-05-08", ym: "2025-05" },
];

// ============ Fungsi bantu ============

// Untuk daftar di dashboard: ambil 4 terbaru, gabungkan keterangan dengan tanggal
const terbaru = (list: Transaksi[]): Transaksi[] =>
    urutkanTerbaru(list)
        .slice(0, 4)
        .map((t) => ({
            ...t,
            keterangan: [t.keterangan, tanggalIndo(t.tanggal)].filter(Boolean).join(" • "),
        }));

async function ambilAnggota(): Promise<Siswa[]> {
    const data = await apiServer<AnggotaApi[]>(pathAnggota());
    return data.map(mapSiswa);
}

// Target iuran: jumlah semua tagihan, terkumpul: jumlah semua pembayaran
export function hitungTarget(daftar: Siswa[]) {
    return {
        periode: "Tagihan berjalan",
        terkumpul: daftar.reduce((n, s) => n + s.jumlahBayar, 0),
        target: daftar.reduce((n, s) => n + s.jumlahTagihan, 0),
        sudahBayar: daftar.filter((s) => s.status === "lunas").length,
        belumBayar: daftar.filter((s) => s.status !== "lunas").length,
    };
}

// ============ Siswa ============

// Admin: semua anggota
export async function getSiswaList(): Promise<Siswa[]> {
    if (!DATA_PAKAI_API) return siswaDummy;
    return ambilAnggota();
}

// Anggota biasa: hanya data miliknya sendiri
export async function getSiswaSaya(user: User): Promise<Siswa | null> {
    if (!DATA_PAKAI_API) {
        return siswaDummy.find((s) => s.id === user.siswaId) ?? null;
    }

    // Belum ada endpoint "milik saya": ambil daftar, lalu cari yang NRP-nya sama.
    // Hanya satu baris yang diteruskan ke halaman, jadi data anggota lain tidak sampai ke browser.
    const semua = await ambilAnggota();
    return semua.find((s) => s.nrp === user.nrp) ?? null;
}

// ============ Dashboard ============

type DashboardData = {
    summary: { saldo: number; pemasukan: number; pengeluaran: number };
    // null = data anggota belum tersambung, kartu target iuran disembunyikan
    target: ReturnType<typeof hitungTarget> | null;
    transaksi: Transaksi[];
};

export async function getDashboard(): Promise<DashboardData> {
    if (!TRANSAKSI_PAKAI_API) {
        return {
            summary: { saldo: 2450000, pemasukan: 1280000, pengeluaran: 630000 },
            target: hitungTarget(siswaDummy),
            transaksi: terbaru(transaksiDummy),
        };
    }

    const [t, a, anggota] = await Promise.all([
        apiServer<TransaksiApi[]>("/transaksi"),
        apiServer<AkunKasApi[]>("/akunkas"),
        DATA_PAKAI_API ? ambilAnggota() : Promise.resolve(null),
    ]);

    const transaksi = t.map((x) => mapTransaksi(x));
    const saldoAwal = a.reduce((n, akun) => n + angka(akun.saldoAwal), 0);
    const bulanIni = ringkasBulan(transaksi, bulanSekarang());

    return {
        summary: {
            saldo: hitungSaldo(saldoAwal, transaksi),
            pemasukan: bulanIni.pemasukan,
            pengeluaran: bulanIni.pengeluaran,
        },
        target: anggota ? hitungTarget(anggota) : null,
        transaksi: terbaru(transaksi),
    };
}

// ============ Laporan (dihitung dari transaksi) ============

// Transaksi utuh dikirim ke halaman laporan supaya periode bisa dipilih di sana
export async function getLaporan(): Promise<{
    transaksi: Transaksi[];
    targetBulanan: number | null;
}> {
    if (!TRANSAKSI_PAKAI_API) return { transaksi: transaksiDummy, targetBulanan: 3600000 };

    const t = await apiServer<TransaksiApi[]>("/transaksi");

    return { transaksi: t.map((x) => mapTransaksi(x)), targetBulanan: null };
}