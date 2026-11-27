"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import type { Siswa, SiswaInput } from "@/types";

type Props = {
    open: boolean;
    awal: Siswa | null; // null = tambah, berisi data = ubah nama
    onClose: () => void;
    onSimpan: (data: SiswaInput) => Promise<void>;
};

export default function SiswaFormModal({ open, awal, onClose, onSimpan }: Props) {
    return (
        <Modal open={open} title={awal ? "Ubah nama anggota" : "Tambah anggota"} onClose={onClose}>
            <Form awal={awal} onClose={onClose} onSimpan={onSimpan} />
        </Modal>
    );
}

function Form({ awal, onClose, onSimpan }: Omit<Props, "open">) {
    const [nama, setNama] = useState(awal?.nama ?? "");
    const [nrp, setNrp] = useState(awal?.nrp ?? "");
    const [tagihan, setTagihan] = useState(awal ? String(awal.jumlahTagihan) : "");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        const jumlah = Number(tagihan);
        if (!nama.trim()) return setError("Nama anggota wajib diisi");
        if (!awal) {
            if (!nrp.trim()) return setError("NRP wajib diisi");
            if (Number.isNaN(jumlah) || jumlah <= 0) return setError("Jumlah tagihan harus lebih dari 0");
        }

        setLoading(true);
        try {
            await onSimpan({ nama: nama.trim(), nrp: nrp.trim(), jumlahTagihan: jumlah });
            onClose();
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    }

    const input =
        "w-full rounded-xl border border-black/10 bg-white p-3 outline-none focus:border-brand-500 disabled:bg-gray-50 disabled:text-gray-500";

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label className="mb-2 block text-sm font-medium">Nama anggota</label>
                <input
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Adi Pratama"
                    className={input}
                />
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium">NRP</label>
                <input
                    value={nrp}
                    onChange={(e) => setNrp(e.target.value)}
                    inputMode="numeric"
                    placeholder="Contoh: 3226600001"
                    disabled={awal !== null}
                    className={input}
                />
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium">Jumlah tagihan (Rp)</label>
                <input
                    type="number"
                    min={0}
                    value={tagihan}
                    onChange={(e) => setTagihan(e.target.value)}
                    placeholder="15000"
                    disabled={awal !== null}
                    className={input}
                />
                {awal && (
                    <p className="mt-2 text-xs text-gray-500">
                        NRP dan tagihan tidak bisa diubah dari sini. Hanya nama.
                    </p>
                )}
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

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
                    {loading ? "Menyimpan..." : "Simpan"}
                </button>
            </div>
        </form>
    );
}