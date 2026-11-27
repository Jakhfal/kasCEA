import { api } from "@/lib/api";
import { TRANSAKSI_PAKAI_API } from "@/lib/config";
import { mapTransaksi } from "@/lib/mappers";
import type { KategoriOpsi, Opsi, Transaksi, TransaksiInput } from "@/types";
import type { TransaksiApi } from "@/types/api";

export type Pilihan = { kategori: KategoriOpsi[]; akun: Opsi[] };

const hariIni = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD

// Bentuk body sesuai yang diterima backend
const keBackend = (d: TransaksiInput) => ({
    akunKasId: d.akunKasId,
    kategoriId: d.kategoriId,
    jenis: d.jenis === "pemasukan" ? "masuk" : "keluar",
    jumlah: d.jumlah,
    keterangan: d.keterangan,
});

// Balasan POST/PUT hanya memuat id kategori, jadi namanya dicari dari daftar pilihan
function dariBackend(t: TransaksiApi, p: Pilihan): Transaksi {
    const dasar = mapTransaksi(t);
    return {
        ...dasar,
        judul:
            t.kategori?.namaKategori ??
            p.kategori.find((k) => k.id === t.kategoriId)?.nama ??
            dasar.judul,
    };
}

// Dipakai selama mode dummy
function dariDummy(id: number, d: TransaksiInput, p: Pilihan, tanggal: string): Transaksi {
    return {
        id,
        judul: p.kategori.find((k) => k.id === d.kategoriId)?.nama ?? "Tanpa kategori",
        keterangan: d.keterangan,
        jenis: d.jenis,
        jumlah: d.jumlah,
        tanggal,
        ym: tanggal.slice(0, 7),
        kategoriId: d.kategoriId,
        akunKasId: d.akunKasId,
    };
}

export async function tambahTransaksi(data: TransaksiInput, p: Pilihan): Promise<Transaksi> {
    if (!TRANSAKSI_PAKAI_API) return dariDummy(Date.now(), data, p, hariIni());

    const hasil = await api<TransaksiApi>("/transaksi", {
        method: "POST",
        body: JSON.stringify(keBackend(data)),
    });
    return dariBackend(hasil, p);
}

export async function ubahTransaksi(
    id: number,
    data: TransaksiInput,
    p: Pilihan,
    tanggalLama: string
): Promise<Transaksi> {
    if (!TRANSAKSI_PAKAI_API) return dariDummy(id, data, p, tanggalLama);

    const hasil = await api<TransaksiApi>(`/transaksi/${id}`, {
        method: "PUT",
        body: JSON.stringify(keBackend(data)),
    });
    return dariBackend(hasil, p);
}

export async function hapusTransaksi(id: number): Promise<void> {
    if (!TRANSAKSI_PAKAI_API) return;
    await api<void>(`/transaksi/${id}`, { method: "DELETE" });
}