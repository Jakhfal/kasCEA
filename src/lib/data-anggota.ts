import { cache } from "react";
import { DATA_PAKAI_API, TRANSAKSI_PAKAI_API } from "@/lib/config";
import { hitungTarget, siswaDummy, transaksiDummy } from "@/lib/data";
import { tanggalIndo } from "@/lib/format";
import { angka, mapSiswa, mapTransaksi } from "@/lib/mappers";
import { pathAnggota } from "@/lib/periode";
import { bulanSekarang, ringkasBulan, hitungSaldo, urutkanTerbaru } from "@/lib/ringkasan";
import { apiServerBolehGagal } from "@/lib/server-api";
import type { Siswa, Transaksi, User } from "@/types";
import type { AkunKasApi, AnggotaApi, TransaksiApi } from "@/types/api";

// Satu kali ambil per permintaan, dipakai bersama oleh layout dan halaman
const anggotaMentah = cache(() => apiServerBolehGagal<AnggotaApi[]>(pathAnggota()));

// Data tagihan milik anggota yang sedang login (dicocokkan lewat NRP)
export async function getSiswaSaya(user: User): Promise<Siswa | null> {
    if (!DATA_PAKAI_API) {
        return siswaDummy.find((s) => s.id === user.siswaId) ?? null;
    }

    // Hanya satu baris yang diteruskan ke halaman, jadi data anggota lain tidak sampai ke browser
    const data = await anggotaMentah();
    const saya = data?.find((a) => a.nrp === user.nrp);
    return saya ? mapSiswa(saya) : null;
}

// ============ Kas kelas (transparansi, hanya baca) ============

export type KasKelasData = {
    summary: { saldo: number; pemasukan: number; pengeluaran: number };
    progres: {
        terkumpul: number;
        target: number;
        sudahBayar: number;
        belumBayar: number;
    } | null;
    transaksi: Transaksi[];
};

const untukDaftar = (list: Transaksi[]): Transaksi[] =>
    urutkanTerbaru(list)
        .slice(0, 8)
        .map((t) => ({
            ...t,
            keterangan: [t.keterangan, tanggalIndo(t.tanggal)].filter(Boolean).join(" • "),
        }));

// null = backend belum mengizinkan anggota membaca data kas
export async function getKasKelas(): Promise<KasKelasData | null> {
    if (!TRANSAKSI_PAKAI_API) {
        const { terkumpul, target, sudahBayar, belumBayar } = hitungTarget(siswaDummy);
        return {
            summary: { saldo: 2450000, pemasukan: 1280000, pengeluaran: 630000 },
            progres: { terkumpul, target, sudahBayar, belumBayar },
            transaksi: untukDaftar(transaksiDummy),
        };
    }

    const [t, a, anggota] = await Promise.all([
        apiServerBolehGagal<TransaksiApi[]>("/transaksi"),
        apiServerBolehGagal<AkunKasApi[]>("/akunkas"),
        anggotaMentah(),
    ]);
    if (!t || !a) return null;

    const transaksi = t.map((x) => mapTransaksi(x));
    const saldoAwal = a.reduce((n, akun) => n + angka(akun.saldoAwal), 0);
    const bulanIni = ringkasBulan(transaksi, bulanSekarang());

    let progres: KasKelasData["progres"] = null;
    if (anggota) {
        const { terkumpul, target, sudahBayar, belumBayar } = hitungTarget(anggota.map(mapSiswa));
        progres = { terkumpul, target, sudahBayar, belumBayar };
    }

    return {
        summary: {
            saldo: hitungSaldo(saldoAwal, transaksi),
            pemasukan: bulanIni.pemasukan,
            pengeluaran: bulanIni.pengeluaran,
        },
        progres,
        transaksi: untukDaftar(transaksi),
    };
}