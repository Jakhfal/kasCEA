"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { angkaCsv, barisCsv, unduhCsv } from "@/lib/csv";
import { tanggalIndo, rupiah } from "@/lib/format";
import { labelPeriode } from "@/lib/periode";
import { riwayatSiswa, riwayatTagihanSiswa } from "@/lib/siswa";
import type { Pembayaran, Siswa, StatusBayar, TagihanPeriode } from "@/types";

type Props = {
    siswa: Siswa | null; // null = modal tertutup
    onClose: () => void;
};

const LABEL: Record<StatusBayar, string> = {
    belum: "Belum bayar",
    sebagian: "Sebagian",
    lunas: "Sudah bayar",
};

function LabelMetode({ metode }: { metode: string }) {
    return (
        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold capitalize text-brand-700">
            {metode}
        </span>
    );
}

export default function RiwayatModal({ siswa, onClose }: Props) {
    return (
        <Modal open={siswa !== null} title="Riwayat pembayaran" onClose={onClose}>
            {siswa && <Isi key={siswa.id} siswa={siswa} />}
        </Modal>
    );
}

function Isi({ siswa }: { siswa: Siswa }) {
    const [list, setList] = useState<Pembayaran[] | null>(null);
    const [error, setError] = useState("");
    // undefined = masih dimuat, null = server belum membuka endpoint tagihan
    const [tagihan, setTagihan] = useState<TagihanPeriode[] | null | undefined>(undefined);

    useEffect(() => {
        let jalan = true;
        riwayatSiswa(siswa)
            .then((hasil) => jalan && setList(hasil))
            .catch((err) => jalan && setError((err as Error).message));
        riwayatTagihanSiswa(siswa.id).then((hasil) => jalan && setTagihan(hasil));
        return () => {
            jalan = false;
        };
    }, [siswa]);

    const perkiraan = list?.some((p) => p.perkiraan) ?? false;
    const total = list?.reduce((n, p) => n + (p.jumlahBayar ?? 0), 0) ?? 0;

    function unduh() {
        if (!list?.length) return;
        unduhCsv(`riwayat-${siswa.nrp}.csv`, [
            barisCsv(["Tanggal", "Jumlah dibayar", "Metode", "Keterangan"]),
            ...list.map((p) =>
                barisCsv([
                    p.tanggal ?? "",
                    p.jumlahBayar == null ? "" : angkaCsv(p.jumlahBayar),
                    p.metode,
                    p.perkiraan ? "Perkiraan dari total" : (p.keterangan ?? ""),
                ])
            ),
        ]);
    }

    return (
        <div>
            <div className="rounded-2xl bg-brand-50 p-4">
                <p className="font-semibold">{siswa.nama}</p>
                <p className="mt-1 text-sm text-gray-600">
                    {siswa.nrp} • Terkumpul {rupiah(siswa.jumlahBayar)} dari{" "}
                    {rupiah(siswa.jumlahTagihan)}
                </p>
            </div>

            {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

            {!error && list === null && (
                <p className="mt-4 py-8 text-center text-sm text-gray-500">Memuat riwayat...</p>
            )}

            {!error && list !== null && (
                <>
                    {perkiraan && (
                        <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
                            Rincian per pembayaran belum tersedia dari server, jadi ditampilkan
                            rekap total yang tercatat.
                        </p>
                    )}

                    <ul className="mt-4 divide-y divide-black/5 border-y border-black/5">
                        {list.map((p, i) => (
                            <li key={`${p.id}-${i}`} className="flex items-center gap-3 py-3">
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold">
                                        {p.jumlahBayar == null ? "—" : rupiah(p.jumlahBayar)}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {p.tanggal ? tanggalIndo(p.tanggal) : "Tanggal tidak tercatat"}
                                        {p.keterangan ? ` • ${p.keterangan}` : ""}
                                    </p>
                                </div>
                                <LabelMetode metode={p.metode} />
                            </li>
                        ))}
                    </ul>

                    <div className="mt-5 flex items-center justify-between gap-3">
                        <p className="text-sm text-gray-600">
                            <b>{list.length}</b> pembayaran • Total {rupiah(total)}
                        </p>
                        <button
                            onClick={unduh}
                            className="flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-100"
                        >
                            <Download size={16} /> Unduh CSV
                        </button>
                    </div>
                </>
            )}

            {tagihan === null && (
                <p className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-gray-600">
                    Tagihan bulan-bulan sebelumnya belum bisa ditampilkan: server belum
                    menyediakan rincian per periode untuk siswa ini.
                </p>
            )}

            {tagihan && (
                <div className="mt-6">
                    <p className="text-sm font-semibold">Tagihan per bulan</p>
                    <ul className="mt-2 divide-y divide-black/5 border-y border-black/5">
                        {tagihan.map((t) => (
                            <li
                                key={t.ym}
                                className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2.5 text-sm"
                            >
                                <span className="font-medium">{labelPeriode(t.ym)}</span>
                                <span className="text-gray-600">
                                    {rupiah(t.jumlahBayar)} / {rupiah(t.jumlahTagihan)}
                                </span>
                                <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    {LABEL[t.status]}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
