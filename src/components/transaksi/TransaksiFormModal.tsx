"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import type {
    JenisTransaksi,
    KategoriOpsi,
    Opsi,
    Transaksi,
    TransaksiInput,
} from "@/types";

type Props = {
    open: boolean;
    awal: Transaksi | null; // null = tambah, berisi data = ubah
    kategori: KategoriOpsi[];
    akun: Opsi[];
    onClose: () => void;
    onSimpan: (data: TransaksiInput) => Promise<void>;
};

export default function TransaksiFormModal({
    open,
    awal,
    kategori,
    akun,
    onClose,
    onSimpan,
}: Props) {
    return (
        <Modal
            open={open}
            title={awal ? "Ubah transaksi" : "Catat transaksi"}
            onClose={onClose}
        >
            <Form awal={awal} kategori={kategori} akun={akun} onClose={onClose} onSimpan={onSimpan} />
        </Modal>
    );
}

function Form({ awal, kategori, akun, onClose, onSimpan }: Omit<Props, "open">) {
    const [jenis, setJenis] = useState<JenisTransaksi>(awal?.jenis ?? "pemasukan");
    const [kategoriId, setKategoriId] = useState(awal?.kategoriId ? String(awal.kategoriId) : "");
    const [akunKasId, setAkunKasId] = useState(
        awal?.akunKasId ? String(awal.akunKasId) : akun[0] ? String(akun[0].id) : ""
    );
    const [jumlah, setJumlah] = useState(awal ? String(awal.jumlah) : "");
    const [keterangan, setKeterangan] = useState(awal?.keterangan ?? "");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Hanya kategori yang sesuai dengan jenis transaksi
    const kategoriTampil = kategori.filter((k) => k.jenis === jenis);

    function gantiJenis(j: JenisTransaksi) {
        setJenis(j);
        setKategoriId(""); // kategori sebelumnya belum tentu cocok dengan jenis baru
    }

    async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        const angka = Number(jumlah);
        if (!kategoriId) return setError("Pilih kategori");
        if (!akunKasId) return setError("Pilih akun kas");
        if (Number.isNaN(angka) || angka <= 0) return setError("Jumlah harus lebih dari 0");

        setLoading(true);
        try {
            await onSimpan({
                jenis,
                kategoriId: Number(kategoriId),
                akunKasId: Number(akunKasId),
                jumlah: angka,
                keterangan: keterangan.trim(),
            });
            onClose();
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    }

    const input =
        "w-full rounded-xl border border-black/10 bg-white p-3 outline-none focus:border-brand-500";

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label className="mb-2 block text-sm font-medium">Jenis transaksi</label>
                <div className="grid grid-cols-2 gap-2">
                    {(["pemasukan", "pengeluaran"] as const).map((j) => (
                        <button
                            type="button"
                            key={j}
                            onClick={() => gantiJenis(j)}
                            className={`rounded-xl p-3 text-sm font-semibold capitalize transition ${jenis === j
                                    ? j === "pemasukan"
                                        ? "bg-brand-600 text-white"
                                        : "bg-red-500 text-white"
                                    : "bg-brand-50 text-brand-700 hover:bg-brand-100"
                                }`}
                        >
                            {j}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium">Kategori</label>
                <select
                    value={kategoriId}
                    onChange={(e) => setKategoriId(e.target.value)}
                    className={input}
                >
                    <option value="">Pilih kategori</option>
                    {kategoriTampil.map((k) => (
                        <option key={k.id} value={k.id}>
                            {k.nama}
                        </option>
                    ))}
                </select>
                {kategoriTampil.length === 0 && (
                    <p className="mt-2 text-xs text-gray-500">
                        Belum ada kategori untuk jenis ini. Kategori ditambahkan lewat backend.
                    </p>
                )}
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium">Akun kas</label>
                <select
                    value={akunKasId}
                    onChange={(e) => setAkunKasId(e.target.value)}
                    className={input}
                >
                    <option value="">Pilih akun kas</option>
                    {akun.map((a) => (
                        <option key={a.id} value={a.id}>
                            {a.nama}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium">Jumlah (Rp)</label>
                <input
                    type="number"
                    min={0}
                    value={jumlah}
                    onChange={(e) => setJumlah(e.target.value)}
                    placeholder="0"
                    className={input}
                />
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium">Keterangan (opsional)</label>
                <input
                    value={keterangan}
                    onChange={(e) => setKeterangan(e.target.value)}
                    placeholder="Contoh: Iuran minggu ke-2 (12 siswa)"
                    className={input}
                />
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