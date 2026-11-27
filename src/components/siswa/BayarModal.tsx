"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { rupiah } from "@/lib/format";
import type { BayarInput, MetodeBayar, Siswa } from "@/types";

type Props = {
    siswa: Siswa | null; // null = modal tertutup
    onClose: () => void;
    onSimpan: (data: BayarInput) => Promise<void>;
};

const METODE: { nilai: MetodeBayar; label: string }[] = [
    { nilai: "tunai", label: "Tunai" },
    { nilai: "transfer", label: "Transfer" },
    { nilai: "qris", label: "QRIS" },
];

// Balasan "tagihan tidak ditemukan" berarti angka agregat dan status tagihan di
// server tidak cocok. Frontend tidak bisa memperbaikinya, jadi arahkan ke backend.
function petunjuk(error: string) {
    return error.toLowerCase().includes("tagihan")
        ? "Status tagihan siswa ini di server tidak cocok dengan total yang tercatat. Perbaikinya harus lewat backend, bukan dari halaman ini."
        : "";
}

export default function BayarModal({ siswa, onClose, onSimpan }: Props) {
    return (
        <Modal open={siswa !== null} title="Catat pembayaran" onClose={onClose}>
            {siswa && <Form key={siswa.id} siswa={siswa} onClose={onClose} onSimpan={onSimpan} />}
        </Modal>
    );
}

function Form({
    siswa,
    onClose,
    onSimpan,
}: {
    siswa: Siswa;
    onClose: () => void;
    onSimpan: (data: BayarInput) => Promise<void>;
}) {
    const [jumlah, setJumlah] = useState(String(siswa.sisa));
    const [metode, setMetode] = useState<MetodeBayar>("tunai");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        const angka = Number(jumlah);
        if (Number.isNaN(angka) || angka <= 0) return setError("Jumlah harus lebih dari 0");
        if (angka > siswa.sisa) return setError(`Melebihi sisa tagihan (${rupiah(siswa.sisa)})`);

        setLoading(true);
        try {
            await onSimpan({ jumlahBayar: angka, metode });
            onClose();
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="rounded-2xl bg-brand-50 p-4">
                <p className="font-semibold">{siswa.nama}</p>
                <p className="mt-1 text-sm text-gray-600">
                    Sudah dibayar {rupiah(siswa.jumlahBayar)} dari {rupiah(siswa.jumlahTagihan)}. Sisa{" "}
                    <b>{rupiah(siswa.sisa)}</b>.
                </p>
            </div>

            <div>
                <div className="mb-2 flex items-center justify-between">
                    <label className="text-sm font-medium">Jumlah dibayar (Rp)</label>
                    <button
                        type="button"
                        onClick={() => setJumlah(String(siswa.sisa))}
                        className="text-sm font-semibold text-brand-600"
                    >
                        Lunasi sisa
                    </button>
                </div>
                <input
                    type="number"
                    min={0}
                    value={jumlah}
                    onChange={(e) => setJumlah(e.target.value)}
                    className="w-full rounded-xl border border-black/10 bg-white p-3 outline-none focus:border-brand-500"
                />
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium">Metode pembayaran</label>
                <div className="grid grid-cols-3 gap-2">
                    {METODE.map((m) => (
                        <button
                            type="button"
                            key={m.nilai}
                            onClick={() => setMetode(m.nilai)}
                            className={`rounded-xl p-3 text-sm font-semibold transition ${metode === m.nilai
                                    ? "bg-brand-600 text-white"
                                    : "bg-brand-50 text-brand-700 hover:bg-brand-100"
                                }`}
                        >
                            {m.label}
                        </button>
                    ))}
                </div>
            </div>

            {error && (
                <div className="rounded-xl bg-red-50 px-4 py-3">
                    <p className="text-sm text-red-600">{error}</p>
                    {petunjuk(error) && (
                        <p className="mt-1 text-xs text-red-500">{petunjuk(error)}</p>
                    )}
                </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl bg-brand-50 px-5 py-3 font-semibold text-brand-700 hover:bg-brand-100"
                >
                    Batal
                </button>
                <button
                    disabled={loading}
                    className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                    {loading ? "Menyimpan..." : "Catat pembayaran"}
                </button>
            </div>
        </form>
    );
}