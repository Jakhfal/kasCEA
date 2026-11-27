import { api } from "@/lib/api";
import { DATA_PAKAI_API } from "@/lib/config";
import { angka, mapSiswa, petaPembayaran, petaTagihan, terapkanBayar } from "@/lib/mappers";
import type { BayarInput, Pembayaran, Siswa, SiswaInput, TagihanPeriode } from "@/types";
import type { AnggotaApi, BayarApi } from "@/types/api";

export async function tambahSiswa(data: SiswaInput): Promise<Siswa> {
    if (!DATA_PAKAI_API) {
        return {
            id: Date.now(),
            nama: data.nama,
            nrp: data.nrp,
            jumlahTagihan: data.jumlahTagihan,
            jumlahBayar: 0,
            sisa: data.jumlahTagihan,
            status: "belum",
        };
    }

    const hasil = await api<AnggotaApi>("/anggota", {
        method: "POST",
        body: JSON.stringify({
            namaAnggota: data.nama,
            nrp: data.nrp,
            jumlahTagihan: data.jumlahTagihan,
        }),
    });
    return mapSiswa(hasil);
}

// PUT hanya mengubah nama. Mengembalikan nama baru
export async function ubahNamaSiswa(id: number, nama: string): Promise<string> {
    if (!DATA_PAKAI_API) return nama;

    const hasil = await api<AnggotaApi>(`/anggota/${id}`, {
        method: "PUT",
        body: JSON.stringify({ namaAnggota: nama }),
    });
    return hasil.namaAnggota;
}

export async function bayarSiswa(siswa: Siswa, data: BayarInput): Promise<Siswa> {
    if (!DATA_PAKAI_API) {
        const jumlahBayar = siswa.jumlahBayar + data.jumlahBayar;
        const sisa = Math.max(siswa.jumlahTagihan - jumlahBayar, 0);
        return { ...siswa, jumlahBayar, sisa, status: sisa === 0 ? "lunas" : "sebagian" };
    }

    const hasil = await api<BayarApi>(`/anggota/${siswa.id}/bayar`, {
        method: "POST",
        body: JSON.stringify(data),
    });
    return terapkanBayar(siswa, hasil);
}

export async function hapusSiswa(id: number): Promise<void> {
    if (!DATA_PAKAI_API) return;
    await api<void>(`/anggota/${id}`, { method: "DELETE" });
}

// Riwayat pembayaran per anggota. Backend belum tentu punya endpoint ini,
// jadi kalau gagal hasilnya satu baris perkiraan dari total (bukan riwayat asli).
export async function riwayatSiswa(siswa: Siswa): Promise<Pembayaran[]> {
    if (!DATA_PAKAI_API) {
        return [
            {
                id: 1,
                jumlahBayar: siswa.jumlahBayar,
                metode: "tunai",
                perkiraan: true,
            },
        ];
    }

    try {
        const mentah = await api<unknown>(`/anggota/${siswa.id}/pembayaran`);
        const list = petaPembayaran(mentah).sort(
            (a, b) => (b.tanggal ?? "").localeCompare(a.tanggal ?? "") || b.id - a.id
        );
        if (list.length) return list;
    } catch {
        // endpoint belum tersedia: pakai perkiraan di bawah
    }

    return [
        {
            id: 1,
            tanggal: undefined,
            jumlahBayar: angka(siswa.jumlahBayar),
            metode: "tunai",
            perkiraan: true,
        },
    ];
}

// Tagihan bulan-bulan sebelumnya untuk satu anggota.
// null = server belum membuka endpoint ini, jadi UI menulis apa adanya
export async function riwayatTagihanSiswa(id: number): Promise<TagihanPeriode[] | null> {
    if (!DATA_PAKAI_API) return null;

    try {
        const mentah = await api<unknown>(`/anggota/${id}/tagihan`);
        const list = petaTagihan(mentah);
        return list.length ? list : null;
    } catch {
        return null;
    }
}

// Kapitulasi satu bulan: tagihan dan pembayaran semua anggota pada periode itu saja.
// ym berbentuk "2026-10". null = mode dummy, data per periode tidak ada
export async function kapitulasiPeriode(ym: string): Promise<Siswa[] | null> {
    if (!DATA_PAKAI_API) return null;

    const data = await api<AnggotaApi[]>(`/anggota?periode=${encodeURIComponent(ym)}`);
    return data.map(mapSiswa);
}