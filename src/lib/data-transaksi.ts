import { TRANSAKSI_PAKAI_API } from "@/lib/config";
import { mapAkun, mapKategori, mapTransaksi } from "@/lib/mappers";
import { apiServer } from "@/lib/server-api";
import type { KategoriOpsi, Opsi, Transaksi } from "@/types";
import type { AkunKasApi, KategoriApi, TransaksiApi } from "@/types/api";

// ============ DATA DUMMY (dipakai selama TRANSAKSI_PAKAI_API = false) ============

const transaksiDummy: Transaksi[] = [
    { id: 1, judul: "Iuran kas wajib", keterangan: "12 siswa", jenis: "pemasukan", jumlah: 120000, tanggal: "2025-05-14", ym: "2025-05", kategoriId: 1, akunKasId: 1 },
    { id: 2, judul: "Perlengkapan kelas", keterangan: "Sapu dan pel", jenis: "pengeluaran", jumlah: 85000, tanggal: "2025-05-12", ym: "2025-05", kategoriId: 3, akunKasId: 1 },
    { id: 3, judul: "Iuran kas wajib", keterangan: "8 siswa", jenis: "pemasukan", jumlah: 80000, tanggal: "2025-05-10", ym: "2025-05", kategoriId: 1, akunKasId: 1 },
    { id: 4, judul: "Kegiatan kelas", keterangan: "Dekorasi lomba", jenis: "pengeluaran", jumlah: 150000, tanggal: "2025-05-08", ym: "2025-05", kategoriId: 4, akunKasId: 2 },
];

const kategoriDummy: KategoriOpsi[] = [
    { id: 1, nama: "Iuran kas wajib", jenis: "pemasukan" },
    { id: 2, nama: "Donasi", jenis: "pemasukan" },
    { id: 3, nama: "Perlengkapan kelas", jenis: "pengeluaran" },
    { id: 4, nama: "Kegiatan kelas", jenis: "pengeluaran" },
];

const akunDummy: Opsi[] = [
    { id: 1, nama: "Kas tunai" },
    { id: 2, nama: "Rekening bank" },
];

export type DataTransaksi = {
    transaksi: Transaksi[];
    kategori: KategoriOpsi[];
    akun: Opsi[];
};

export async function getDataTransaksi(): Promise<DataTransaksi> {
    if (!TRANSAKSI_PAKAI_API) {
        return { transaksi: transaksiDummy, kategori: kategoriDummy, akun: akunDummy };
    }

    const [t, k, a] = await Promise.all([
        apiServer<TransaksiApi[]>("/transaksi"),
        apiServer<KategoriApi[]>("/kategori"),
        apiServer<AkunKasApi[]>("/akunkas"),
    ]);

    return {
        transaksi: t.map((x) => mapTransaksi(x)),
        kategori: k.map(mapKategori),
        akun: a.map(mapAkun),
    };
}