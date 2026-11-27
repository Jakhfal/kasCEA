"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { angkaCsv, barisCsv, unduhCsv } from "@/lib/csv";
import { persen, rupiah, tanggalIndo } from "@/lib/format";
import { laporanBulanan } from "@/lib/ringkasan";
import type { LaporanBulanan, Transaksi } from "@/types";

type Props = {
    transaksi: Transaksi[]; 
    targetBulanan: number | null; // null = target belum tersedia
};

// Singkat angka untuk label sumbu: 1500000 -> "1,5 jt"
const ringkas = (n: number) =>
    n >= 1_000_000
        ? `${(n / 1_000_000).toFixed(1).replace(".0", "").replace(".", ",")} jt`
        : `${Math.round(n / 1000)} rb`;

const GARIS = [1, 0.75, 0.5, 0.25, 0];

const PILIHAN_PERIODE: { nilai: number | null; label: string }[] = [
    { nilai: 3, label: "3 bulan" },
    { nilai: 6, label: "6 bulan" },
    { nilai: 12, label: "12 bulan" },
    { nilai: null, label: "Semua" },
];

export default function LaporanView({ transaksi, targetBulanan }: Props) {
    const [periode, setPeriode] = useState<number | null>(6);
    const [bukaRincian, setBukaRincian] = useState(false);

    const data = useMemo(() => laporanBulanan(transaksi, periode), [transaksi, periode]);

    const totalMasuk = data.reduce((n, d) => n + d.pemasukan, 0);
    const totalKeluar = data.reduce((n, d) => n + d.pengeluaran, 0);
    const selisih = totalMasuk - totalKeluar;
    const rataMasuk = data.length ? Math.round(totalMasuk / data.length) : 0;

    // Batas atas grafik, dibulatkan ke kelipatan 500 ribu
    const maks = Math.max(0, ...data.flatMap((d) => [d.pemasukan, d.pengeluaran]));
    const batas = Math.max(Math.ceil(maks / 500_000) * 500_000, 500_000);

    function unduhLaporan() {
        unduhCsv("laporan-kas.csv", [
            barisCsv(["Bulan", "Pemasukan", "Pengeluaran", "Selisih"]),
            ...data.map((d) =>
                barisCsv([d.bulan, angkaCsv(d.pemasukan), angkaCsv(d.pengeluaran), angkaCsv(d.pemasukan - d.pengeluaran)])
            ),
            barisCsv(["Total", angkaCsv(totalMasuk), angkaCsv(totalKeluar), angkaCsv(selisih)]),
        ]);
    }

    return (
        <div className="space-y-6">
            {/* Ringkasan */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-3xl border border-black/5 bg-white p-6">
                    <p className="text-sm text-gray-500">Total pemasukan</p>
                    <p className="mt-2 text-2xl font-semibold text-brand-600">{rupiah(totalMasuk)}</p>
                </div>
                <div className="rounded-3xl border border-black/5 bg-white p-6">
                    <p className="text-sm text-gray-500">Total pengeluaran</p>
                    <p className="mt-2 text-2xl font-semibold text-red-500">{rupiah(totalKeluar)}</p>
                </div>
                <div className="rounded-3xl bg-brand-600 p-6 text-white">
                    <p className="text-sm opacity-80">Selisih (pemasukan - pengeluaran)</p>
                    <p className="mt-2 text-2xl font-semibold">{rupiah(selisih)}</p>
                </div>
                <div className="rounded-3xl border border-black/5 bg-white p-6">
                    <p className="text-sm text-gray-500">Rata-rata pemasukan / bulan</p>
                    <p className="mt-2 text-2xl font-semibold">{rupiah(rataMasuk)}</p>
                </div>
            </div>

            {/* Grafik */}
            <section className="rounded-3xl border border-black/5 bg-white p-5 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-medium">Pemasukan dan pengeluaran</h2>
                        <p className="mt-1 text-sm text-gray-500">
                            {periode === null ? "Semua bulan yang punya transaksi" : `${periode} bulan terakhir`}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex flex-wrap gap-2">
                            {PILIHAN_PERIODE.map((p) => (
                                <button
                                    key={String(p.nilai)}
                                    onClick={() => setPeriode(p.nilai)}
                                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${periode === p.nilai
                                            ? "bg-brand-600 text-white"
                                            : "bg-brand-50 text-brand-700 hover:bg-brand-100"
                                        }`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={unduhLaporan}
                            disabled={data.length === 0}
                            className="flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-50"
                        >
                            <Download size={16} /> Unduh CSV
                        </button>
                    </div>
                </div>

                <div className="mt-8 flex gap-4">
                    {/* Label sumbu kiri */}
                    <div className="flex h-64 flex-col justify-between text-xs leading-none text-gray-400">
                        {GARIS.map((g) => (
                            <span key={g}>{ringkas(batas * g)}</span>
                        ))}
                    </div>

                    <div className="flex-1">
                        <div className="relative h-64">
                            {/* Garis bantu */}
                            <div className="absolute inset-0 flex flex-col justify-between">
                                {GARIS.map((g) => (
                                    <div key={g} className="border-t border-black/5" />
                                ))}
                            </div>

                            {/* Batang */}
                            <div className="relative flex h-full items-end justify-around">
                                {data.map((d) => (
                                    <div
                                        key={d.bulan}
                                        className="flex h-full w-full max-w-[80px] items-end justify-center gap-1.5"
                                    >
                                        <div
                                            title={`${d.bulan}: pemasukan ${rupiah(d.pemasukan)}`}
                                            className="w-3 rounded-t-md bg-brand-600 transition-all sm:w-5"
                                            style={{ height: `${(d.pemasukan / batas) * 100}%` }}
                                        />
                                        <div
                                            title={`${d.bulan}: pengeluaran ${rupiah(d.pengeluaran)}`}
                                            className="w-3 rounded-t-md bg-red-400 transition-all sm:w-5"
                                            style={{ height: `${(d.pengeluaran / batas) * 100}%` }}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Label bulan */}
                        <div className="mt-3 flex justify-around text-sm text-gray-500">
                            {data.map((d) => (
                                <span key={d.bulan} className="w-full max-w-[80px] text-center">
                                    {d.bulan}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex items-center gap-5 border-t border-black/5 pt-4 text-sm text-gray-600">
                    <span className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-sm bg-brand-600" /> Pemasukan
                    </span>
                    <span className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-sm bg-red-400" /> Pengeluaran
                    </span>
                </div>
            </section>

            {/* Tabel rincian */}
            <section className="rounded-3xl border border-black/5 bg-white p-5 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-medium">Rincian per bulan</h2>
                        <p className="mt-1 text-sm text-gray-500">
                            {targetBulanan !== null
                                ? `Pencapaian dihitung dari pemasukan terhadap target iuran ${rupiah(targetBulanan)} per bulan`
                                : "Pemasukan dan pengeluaran per bulan"}
                        </p>
                    </div>
                    <button
                        onClick={() => setBukaRincian((b) => !b)}
                        className="rounded-xl bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100"
                    >
                        {bukaRincian ? "Sembunyikan transaksi" : "Lihat transaksi per bulan"}
                    </button>
                </div>

                <div className="mt-6 overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-black/5 text-sm text-gray-500">
                                <th className="py-3 font-normal">Bulan</th>
                                <th className="py-3 text-right font-normal">Pemasukan</th>
                                <th className="py-3 text-right font-normal">Pengeluaran</th>
                                <th className="py-3 text-right font-normal">Selisih</th>
                                {targetBulanan !== null && (
                                    <th className="py-3 pl-8 font-normal">Pencapaian target</th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                            {data.map((d) => {
                                const sel = d.pemasukan - d.pengeluaran;
                                return (
                                    <BarisBulan
                                        key={d.bulan}
                                        d={d}
                                        sel={sel}
                                        targetBulanan={targetBulanan}
                                        buka={bukaRincian}
                                        transaksi={transaksi}
                                    />
                                );
                            })}
                        </tbody>
                    </table>

                    {data.length === 0 && (
                        <p className="py-12 text-center text-gray-500">Belum ada data laporan.</p>
                    )}
                </div>
            </section>
        </div>
    );
}

function BarisBulan({
    d,
    sel,
    targetBulanan,
    buka,
    transaksi,
}: {
    d: LaporanBulanan;
    sel: number;
    targetBulanan: number | null;
    buka: boolean;
    transaksi: Transaksi[];
}) {
    const isi = buka && d.ym ? transaksi.filter((t) => t.ym === d.ym) : [];

    return (
        <>
            <tr>
                <td className="py-4 font-semibold">{d.bulan}</td>
                <td className="py-4 text-right text-brand-600">{rupiah(d.pemasukan)}</td>
                <td className="py-4 text-right text-red-500">{rupiah(d.pengeluaran)}</td>
                <td
                    className={`py-4 text-right font-semibold ${sel >= 0 ? "text-gray-900" : "text-red-500"}`}
                >
                    {rupiah(sel)}
                </td>
                {targetBulanan !== null && (
                    <td className="py-4 pl-8">
                        <div className="flex items-center gap-3">
                            <div className="h-2 w-32 overflow-hidden rounded-full bg-brand-100">
                                <div
                                    className="h-full rounded-full bg-brand-600"
                                    style={{
                                        width: `${Math.min(persen(d.pemasukan, targetBulanan), 100)}%`,
                                    }}
                                />
                            </div>
                            <span className="text-sm font-semibold">
                                {persen(d.pemasukan, targetBulanan)}%
                            </span>
                        </div>
                    </td>
                )}
            </tr>
            {buka &&
                (isi.length ? (
                    isi.map((t) => (
                        <tr key={t.id} className="bg-brand-50/40 text-sm">
                            <td className="py-2.5 pl-8 text-gray-600">{tanggalIndo(t.tanggal)}</td>
                            <td className="py-2.5 text-right text-gray-600">
                                {t.jenis === "pemasukan" ? rupiah(t.jumlah) : ""}
                            </td>
                            <td className="py-2.5 text-right text-gray-600">
                                {t.jenis === "pengeluaran" ? rupiah(t.jumlah) : ""}
                            </td>
                            <td className="py-2.5 text-right text-gray-500">{t.judul}</td>
                        </tr>
                    ))
                ) : (
                    <tr className="bg-brand-50/40 text-sm">
                        <td colSpan={targetBulanan !== null ? 5 : 4} className="py-2.5 pl-8 text-gray-500">
                            Tidak ada transaksi pada bulan ini.
                        </td>
                    </tr>
                ))}
        </>
    );
}
