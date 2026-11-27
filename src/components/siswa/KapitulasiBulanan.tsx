"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { angkaCsv, barisCsv, unduhCsv } from "@/lib/csv";
import { rupiah } from "@/lib/format";
import { labelPeriode } from "@/lib/periode";
import { kapitulasiPeriode } from "@/lib/siswa";
import type { Siswa, StatusBayar } from "@/types";

type Props = {
    // Bulan yang bisa dipilih, terbaru lebih dulu. Item pertama = bulan berjalan
    pilihan: string[];
};

type Hasil = {
    ym: string; // bulan yang hasilnya sekarang tersimpan di sini
    daftar: Siswa[] | null; // null = mode dummy atau gagal
    pesan: string;
    dimuat: boolean;
};

const urutNama = (list: Siswa[]) => [...list].sort((a, b) => a.nama.localeCompare(b.nama, "id"));

function Chips({ list, warna }: { list: Siswa[]; warna: string }) {
    return (
        <div className="mt-3 flex flex-wrap gap-2">
            {list.map((s) => (
                <span
                    key={s.id}
                    className={`rounded-full px-3 py-1.5 text-sm font-medium ${warna}`}
                >
                    {s.nama}
                    {s.status === "sebagian" && (
                        <b className="ml-1.5 font-semibold">{rupiah(s.jumlahBayar)}</b>
                    )}
                </span>
            ))}
        </div>
    );
}

export default function KapitulasiBulanan({ pilihan }: Props) {
    const [ym, setYm] = useState(pilihan[0]);
    const [hasil, setHasil] = useState<Hasil>({
        ym: pilihan[0],
        daftar: null,
        pesan: "",
        dimuat: false,
    });

    useEffect(() => {
        let jalan = true;
        kapitulasiPeriode(ym)
            .then((daftar) => jalan && setHasil({ ym, daftar, pesan: "", dimuat: true }))
            .catch(
                (err) =>
                    jalan &&
                    setHasil({
                        ym,
                        daftar: null,
                        pesan: `Data bulan ini belum bisa dimuat: ${(err as Error).message}`,
                        dimuat: true,
                    })
            );
        return () => {
            jalan = false;
        };
    }, [ym]);

    const sedangMuat = !hasil.dimuat || hasil.ym !== ym;
    const daftar = sedangMuat ? null : hasil.daftar;
    const pesan = sedangMuat ? "" : hasil.pesan;

    // Mode dummy: tidak ada data per periode, jadi panelnya tidak ditampilkan
    if (hasil.dimuat && hasil.daftar === null && !hasil.pesan) return null;

    const bagi = (st: StatusBayar) => (daftar ? urutNama(daftar.filter((s) => s.status === st)) : []);
    const lunas = bagi("lunas");
    const sebagian = bagi("sebagian");
    const belum = bagi("belum");
    const terkumpul = daftar?.reduce((n, s) => n + s.jumlahBayar, 0) ?? 0;
    const target = daftar?.reduce((n, s) => n + s.jumlahTagihan, 0) ?? 0;

    function unduh() {
        if (!daftar?.length) return;
        unduhCsv(`kapitulasi-${ym}.csv`, [
            barisCsv(["Periode", "Nama", "NRP", "Status", "Tagihan", "Dibayar", "Sisa"]),
            ...urutNama(daftar).map((s) =>
                barisCsv([
                    labelPeriode(ym),
                    s.nama,
                    s.nrp,
                    s.status,
                    angkaCsv(s.jumlahTagihan),
                    angkaCsv(s.jumlahBayar),
                    angkaCsv(s.sisa),
                ])
            ),
        ]);
    }

    return (
        <section className="rounded-3xl border border-black/5 bg-white p-5 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-xl font-medium">Kapitulasi iuran per bulan</h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Siapa yang sudah dan belum bayar pada bulan terpilih.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={unduh}
                        disabled={!daftar?.length}
                        className="flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-50"
                    >
                        <Download size={16} /> Unduh CSV
                    </button>
                </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
                {pilihan.map((bulan) => (
                    <button
                        key={bulan}
                        onClick={() => setYm(bulan)}
                        className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${ym === bulan
                                ? "bg-brand-600 text-white"
                                : "bg-brand-50 text-brand-700 hover:bg-brand-100"
                            }`}
                    >
                        {labelPeriode(bulan)}
                        {bulan === pilihan[0] && (
                            <span className="ml-2 text-xs font-normal opacity-80">berjalan</span>
                        )}
                    </button>
                ))}
            </div>

            {pesan && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{pesan}</p>}

            {sedangMuat && (
                <p className="mt-5 py-8 text-center text-sm text-gray-500">Memuat data...</p>
            )}

            {daftar && (
                <>
                    <div className="mt-6 grid gap-3 sm:grid-cols-4">
                        <div className="rounded-2xl bg-brand-50 p-4">
                            <p className="text-xs text-gray-500">Sudah bayar</p>
                            <p className="mt-1 text-2xl font-semibold text-brand-700">
                                {lunas.length}
                                <span className="ml-1 text-sm font-normal text-gray-500">
                                    / {daftar.length}
                                </span>
                            </p>
                        </div>
                        <div className="rounded-2xl bg-amber-50 p-4">
                            <p className="text-xs text-gray-500">Sebagian</p>
                            <p className="mt-1 text-2xl font-semibold text-amber-600">
                                {sebagian.length}
                            </p>
                        </div>
                        <div className="rounded-2xl bg-red-50 p-4">
                            <p className="text-xs text-gray-500">Belum bayar</p>
                            <p className="mt-1 text-2xl font-semibold text-red-500">
                                {belum.length}
                            </p>
                        </div>
                        <div className="rounded-2xl bg-brand-50 p-4">
                            <p className="text-xs text-gray-500">Terkumpul</p>
                            <p className="mt-1 text-lg font-semibold">
                                {rupiah(terkumpul)}
                                <span className="ml-1 text-sm font-normal text-gray-500">
                                    dari {rupiah(target)}
                                </span>
                            </p>
                        </div>
                    </div>

                    {daftar.length === 0 ? (
                        <p className="mt-6 rounded-xl bg-brand-50 px-4 py-3 text-sm text-gray-600">
                            Tidak ada tagihan untuk periode ini.
                        </p>
                    ) : (
                        <div className="mt-7 space-y-6 border-t border-black/5 pt-6">
                            <div>
                                <p className="text-sm font-semibold text-red-500">
                                    Belum bayar ({belum.length})
                                </p>
                                {belum.length === 0 ? (
                                    <p className="mt-2 text-sm text-gray-500">
                                        Semua anggota sudah lunas bulan ini.
                                    </p>
                                ) : (
                                    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                                        {belum.map((s) => (
                                            <li
                                                key={s.id}
                                                className="flex items-center justify-between gap-3 rounded-2xl border border-black/5 px-4 py-3"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold">
                                                        {s.nama}
                                                    </p>
                                                    <p className="text-xs text-gray-500">{s.nrp}</p>
                                                </div>
                                                <p className="shrink-0 text-sm text-gray-600">
                                                    kurang {rupiah(s.sisa)}
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            {sebagian.length > 0 && (
                                <div>
                                    <p className="text-sm font-semibold text-amber-600">
                                        Baru sebagian ({sebagian.length})
                                    </p>
                                    <Chips list={sebagian} warna="bg-amber-50 text-amber-700" />
                                </div>
                            )}

                            <div>
                                <p className="text-sm font-semibold text-brand-700">
                                    Sudah lunas ({lunas.length})
                                </p>
                                {lunas.length === 0 ? (
                                    <p className="mt-2 text-sm text-gray-500">
                                        Belum ada yang lunas bulan ini.
                                    </p>
                                ) : (
                                    <Chips list={lunas} warna="bg-brand-50 text-brand-700" />
                                )}
                            </div>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}
