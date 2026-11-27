"use client";

import { useMemo, useState } from "react";
import { Search, Plus, Pencil, Trash2, ChevronDown, ChevronUp, Download } from "lucide-react";
import Modal from "@/components/ui/Modal";
import TransaksiFormModal from "@/components/transaksi/TransaksiFormModal";
import { TRANSAKSI_UBAH_HAPUS_AKTIF } from "@/lib/config";
import { angkaCsv, barisCsv, unduhCsv } from "@/lib/csv";
import { rupiah, tanggalIndo } from "@/lib/format";
import { tambahTransaksi, ubahTransaksi, hapusTransaksi } from "@/lib/transaksi";
import type { KategoriOpsi, Opsi, Role, Transaksi, TransaksiInput } from "@/types";

type Filter = "semua" | "pemasukan" | "pengeluaran";

type Props = {
    data: Transaksi[];
    role: Role;
    kategori: KategoriOpsi[];
    akun: Opsi[];
};

const urutkan = (list: Transaksi[]) =>
    [...list].sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id - a.id);

export default function TransaksiTable({ data, role, kategori, akun }: Props) {
    const [daftar, setDaftar] = useState<Transaksi[]>(() => urutkan(data));
    const [filter, setFilter] = useState<Filter>("semua");
    const [cari, setCari] = useState("");

    const [formBuka, setFormBuka] = useState(false);
    const [diedit, setDiedit] = useState<Transaksi | null>(null);
    const [dihapus, setDihapus] = useState<Transaksi | null>(null);
    const [hapusLoading, setHapusLoading] = useState(false);
    const [hapusError, setHapusError] = useState("");

    const pilihan = { kategori, akun };

    const totalMasuk = daftar
        .filter((t) => t.jenis === "pemasukan")
        .reduce((n, t) => n + t.jumlah, 0);
    const totalKeluar = daftar
        .filter((t) => t.jenis === "pengeluaran")
        .reduce((n, t) => n + t.jumlah, 0);

    const tabs: { key: Filter; label: string }[] = [
        { key: "semua", label: "Semua" },
        { key: "pemasukan", label: "Pemasukan" },
        { key: "pengeluaran", label: "Pengeluaran" },
    ];

    const tampil = useMemo(
        () =>
            daftar.filter((t) => {
                const cocokFilter = filter === "semua" || t.jenis === filter;
                const kata = cari.toLowerCase();
                const cocokCari =
                    t.judul.toLowerCase().includes(kata) ||
                    t.keterangan.toLowerCase().includes(kata);
                return cocokFilter && cocokCari;
            }),
        [daftar, filter, cari]
    );

    // Halaman ini khusus admin
    if (role !== "admin") {
        return (
            <section className="rounded-3xl border border-black/5 bg-white p-12 text-center">
                <p className="text-gray-500">Halaman ini hanya bisa diakses oleh admin.</p>
            </section>
        );
    }

    function bukaTambah() {
        setDiedit(null);
        setFormBuka(true);
    }

    function bukaUbah(t: Transaksi) {
        setDiedit(t);
        setFormBuka(true);
    }

    function bukaHapus(t: Transaksi) {
        setHapusError("");
        setDihapus(t);
    }

    async function simpan(input: TransaksiInput) {
        if (diedit) {
            const hasil = await ubahTransaksi(diedit.id, input, pilihan, diedit.tanggal);
            setDaftar((prev) => urutkan(prev.map((t) => (t.id === hasil.id ? hasil : t))));
        } else {
            const hasil = await tambahTransaksi(input, pilihan);
            setDaftar((prev) => urutkan([hasil, ...prev]));
        }
    }

    async function konfirmasiHapus() {
        if (!dihapus) return;
        setHapusLoading(true);
        setHapusError("");
        try {
            await hapusTransaksi(dihapus.id);
            setDaftar((prev) => prev.filter((t) => t.id !== dihapus.id));
            setDihapus(null);
        } catch (err) {
            setHapusError((err as Error).message);
        } finally {
            setHapusLoading(false);
        }
    }

    // yang diunduh = baris yang sedang tampil (filter + pencarian ikut terpakai)
    function unduhCsvTampil() {
        unduhCsv("transaksi-kas.csv", [
            barisCsv(["Tanggal", "Kategori", "Keterangan", "Jenis", "Jumlah"]),
            ...tampil.map((t) =>
                barisCsv([
                    t.tanggal,
                    t.judul,
                    t.keterangan,
                    t.jenis,
                    angkaCsv(t.jenis === "pengeluaran" ? -t.jumlah : t.jumlah),
                ])
            ),
        ]);
    }

    return (
        <div className="space-y-6">
            {/* Ringkasan */}
            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-3xl border border-black/5 bg-white p-6">
                    <p className="text-sm text-gray-500">Total pemasukan</p>
                    <p className="mt-2 text-2xl font-semibold text-brand-600">{rupiah(totalMasuk)}</p>
                </div>
                <div className="rounded-3xl border border-black/5 bg-white p-6">
                    <p className="text-sm text-gray-500">Total pengeluaran</p>
                    <p className="mt-2 text-2xl font-semibold text-red-500">{rupiah(totalKeluar)}</p>
                </div>
                <div className="rounded-3xl bg-brand-600 p-6 text-white">
                    <p className="text-sm opacity-80">Selisih (masuk - keluar)</p>
                    <p className="mt-2 text-2xl font-semibold">{rupiah(totalMasuk - totalKeluar)}</p>
                </div>
            </div>

            <section className="rounded-3xl border border-black/5 bg-white p-5 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-medium">Riwayat transaksi</h2>
                        <p className="mt-1 text-sm text-gray-500">{daftar.length} transaksi tercatat</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={unduhCsvTampil}
                            disabled={tampil.length === 0}
                            className="flex items-center gap-2 rounded-xl bg-brand-50 px-5 py-3 font-semibold text-brand-700 transition hover:bg-brand-100 disabled:opacity-50"
                        >
                            <Download size={18} /> Unduh CSV
                        </button>
                        <button
                            onClick={bukaTambah}
                            className="flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white transition hover:bg-brand-700"
                        >
                            <Plus size={18} /> Catat transaksi
                        </button>
                    </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                        {tabs.map((t) => (
                            <button
                                key={t.key}
                                onClick={() => setFilter(t.key)}
                                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${filter === t.key
                                        ? "bg-brand-600 text-white"
                                        : "bg-brand-50 text-brand-700 hover:bg-brand-100"
                                    }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex w-full items-center gap-3 rounded-xl bg-brand-50 px-4 py-2.5 text-gray-500 sm:w-72">
                        <Search size={18} />
                        <input
                            value={cari}
                            onChange={(e) => setCari(e.target.value)}
                            placeholder="Cari transaksi..."
                            className="w-full bg-transparent outline-none placeholder:text-gray-400"
                        />
                    </div>
                </div>

                <ul className="mt-6 divide-y divide-black/5 border-t border-black/5">
                    {tampil.map((t) => {
                        const masuk = t.jenis === "pemasukan";
                        return (
                            <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-5">
                                <div
                                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${masuk ? "bg-brand-100 text-brand-600" : "bg-red-50 text-red-400"
                                        }`}
                                >
                                    {masuk ? <ChevronDown /> : <ChevronUp />}
                                </div>

                                <div className="min-w-0 flex-1 basis-40">
                                    <p className="truncate font-semibold">{t.judul}</p>
                                    <p className="truncate text-sm text-gray-500">
                                        {t.keterangan ? `${t.keterangan} • ` : ""}
                                        {tanggalIndo(t.tanggal)}
                                    </p>
                                </div>

                                <p
                                    className={`ml-auto font-semibold ${masuk ? "text-brand-600" : "text-gray-900"
                                        }`}
                                >
                                    {masuk ? "+" : "-"}
                                    {rupiah(t.jumlah)}
                                </p>

                                {TRANSAKSI_UBAH_HAPUS_AKTIF && (
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => bukaUbah(t)}
                                            aria-label="Ubah"
                                            className="grid h-9 w-9 place-items-center rounded-lg text-gray-500 hover:bg-brand-50"
                                        >
                                            <Pencil size={18} />
                                        </button>
                                        <button
                                            onClick={() => bukaHapus(t)}
                                            aria-label="Hapus"
                                            className="grid h-9 w-9 place-items-center rounded-lg text-red-400 hover:bg-red-50"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>

                {tampil.length === 0 && (
                    <p className="py-12 text-center text-gray-500">Tidak ada transaksi yang cocok.</p>
                )}
            </section>

            <TransaksiFormModal
                open={formBuka}
                awal={diedit}
                kategori={kategori}
                akun={akun}
                onClose={() => setFormBuka(false)}
                onSimpan={simpan}
            />

            <Modal
                open={dihapus !== null}
                title="Hapus transaksi?"
                onClose={() => setDihapus(null)}
            >
                <p className="text-gray-600">
                    Transaksi <b>{dihapus?.judul}</b> ({dihapus ? rupiah(dihapus.jumlah) : ""}) akan
                    dihapus. Tindakan ini tidak bisa dibatalkan.
                </p>
                {hapusError && <p className="mt-3 text-sm text-red-600">{hapusError}</p>}
                <div className="mt-6 flex justify-end gap-3">
                    <button
                        onClick={() => setDihapus(null)}
                        className="rounded-xl bg-brand-50 px-5 py-3 font-semibold text-brand-700 hover:bg-brand-100"
                    >
                        Batal
                    </button>
                    <button
                        onClick={konfirmasiHapus}
                        disabled={hapusLoading}
                        className="rounded-xl bg-red-500 px-5 py-3 font-semibold text-white hover:bg-red-600 disabled:opacity-60"
                    >
                        {hapusLoading ? "Menghapus..." : "Ya, hapus"}
                    </button>
                </div>
            </Modal>
        </div>
    );
}