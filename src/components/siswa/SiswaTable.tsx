"use client";

import { useMemo, useState } from "react";
import { Search, Plus, Pencil, Trash2, Banknote, History } from "lucide-react";
import Modal from "@/components/ui/Modal";
import SiswaFormModal from "@/components/siswa/SiswaFormModal";
import BayarModal from "@/components/siswa/BayarModal";
import RiwayatModal from "@/components/siswa/RiwayatModal";
import { persen, rupiah } from "@/lib/format";
import { tambahSiswa, ubahNamaSiswa, bayarSiswa, hapusSiswa } from "@/lib/siswa";
import type { BayarInput, Siswa, SiswaInput, StatusBayar } from "@/types";

type Filter = "semua" | StatusBayar;

const LABEL: Record<StatusBayar, string> = {
    belum: "Belum bayar",
    sebagian: "Sebagian",
    lunas: "Sudah bayar",
};

const WARNA: Record<StatusBayar, string> = {
    belum: "bg-red-50 text-red-500",
    sebagian: "bg-amber-50 text-amber-600",
    lunas: "bg-brand-100 text-brand-700",
};

function Badge({ status }: { status: StatusBayar }) {
    return (
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${WARNA[status]}`}>
            {LABEL[status]}
        </span>
    );
}

function Progres({ s }: { s: Siswa }) {
    const pct = Math.min(persen(s.jumlahBayar, s.jumlahTagihan), 100);
    return (
        <div className="min-w-[10rem]">
            <p className="text-sm">
                <span className="font-semibold">{rupiah(s.jumlahBayar)}</span>
                <span className="text-gray-500"> dari {rupiah(s.jumlahTagihan)}</span>
            </p>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-brand-100">
                <div className="h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
}

function Avatar({ s }: { s: Siswa }) {
    return (
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
            {s.nama.charAt(0)}
        </div>
    );
}

export default function SiswaTable({
    data,
    periode,
}: {
    data: Siswa[];
    periode: string | null; // null = status masih total sepanjang masa
}) {
    const [daftar, setDaftar] = useState<Siswa[]>(data);
    const [filter, setFilter] = useState<Filter>("semua");
    const [cari, setCari] = useState("");

    const [formBuka, setFormBuka] = useState(false);
    const [diedit, setDiedit] = useState<Siswa | null>(null);
    const [dibayar, setDibayar] = useState<Siswa | null>(null);
    const [dilihat, setDilihat] = useState<Siswa | null>(null);
    const [dihapus, setDihapus] = useState<Siswa | null>(null);
    const [hapusLoading, setHapusLoading] = useState(false);
    const [hapusError, setHapusError] = useState("");

    const hitung = (st: StatusBayar) => daftar.filter((s) => s.status === st).length;
    const totalTagihan = daftar.reduce((n, s) => n + s.jumlahTagihan, 0);
    const totalBayar = daftar.reduce((n, s) => n + s.jumlahBayar, 0);

    const tabs: { key: Filter; label: string; jumlah: number }[] = [
        { key: "semua", label: "Semua", jumlah: daftar.length },
        { key: "lunas", label: "Sudah bayar", jumlah: hitung("lunas") },
        { key: "sebagian", label: "Sebagian", jumlah: hitung("sebagian") },
        { key: "belum", label: "Belum bayar", jumlah: hitung("belum") },
    ];

    const tampil = useMemo(() => {
        const kata = cari.toLowerCase();
        return daftar.filter(
            (s) =>
                (filter === "semua" || s.status === filter) &&
                (s.nama.toLowerCase().includes(kata) || s.nrp.includes(kata))
        );
    }, [daftar, filter, cari]);

    function bukaTambah() {
        setDiedit(null);
        setFormBuka(true);
    }

    function bukaUbah(s: Siswa) {
        setDiedit(s);
        setFormBuka(true);
    }

    function bukaHapus(s: Siswa) {
        setHapusError("");
        setDihapus(s);
    }

    async function simpan(input: SiswaInput) {
        if (diedit) {
            const id = diedit.id;
            const nama = await ubahNamaSiswa(id, input.nama);
            setDaftar((prev) => prev.map((s) => (s.id === id ? { ...s, nama } : s)));
        } else {
            const baru = await tambahSiswa(input);
            setDaftar((prev) => [baru, ...prev]);
        }
    }

    async function catatBayar(input: BayarInput) {
        if (!dibayar) return;
        const hasil = await bayarSiswa(dibayar, input);
        setDaftar((prev) => prev.map((s) => (s.id === hasil.id ? hasil : s)));
    }

    async function konfirmasiHapus() {
        if (!dihapus) return;
        setHapusLoading(true);
        setHapusError("");
        try {
            await hapusSiswa(dihapus.id);
            setDaftar((prev) => prev.filter((s) => s.id !== dihapus.id));
            setDihapus(null);
        } catch (err) {
            setHapusError((err as Error).message);
        } finally {
            setHapusLoading(false);
        }
    }

    const aksi = (s: Siswa) => (
        <div className="flex items-center justify-end gap-1">
            {s.status !== "lunas" && (
                <button
                    onClick={() => setDibayar(s)}
                    className="flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100"
                >
                    <Banknote size={16} /> Bayar
                </button>
            )}
            <button
                onClick={() => setDilihat(s)}
                aria-label="Riwayat pembayaran"
                className="grid h-9 w-9 place-items-center rounded-lg text-gray-500 hover:bg-brand-50"
            >
                <History size={18} />
            </button>
            <button
                onClick={() => bukaUbah(s)}
                aria-label="Ubah nama"
                className="grid h-9 w-9 place-items-center rounded-lg text-gray-500 hover:bg-brand-50"
            >
                <Pencil size={18} />
            </button>
            <button
                onClick={() => bukaHapus(s)}
                aria-label="Hapus"
                className="grid h-9 w-9 place-items-center rounded-lg text-red-400 hover:bg-red-50"
            >
                <Trash2 size={18} />
            </button>
        </div>
    );

    return (
        <section className="rounded-3xl border border-black/5 bg-white p-5 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-xl font-medium">Data pembayaran siswa</h2>
                    <p className="mt-1 text-sm text-gray-500">
                        {periode && (
                            <>
                                Periode <b className="text-brand-700">{periode}</b> •{" "}
                            </>
                        )}
                        {hitung("lunas")} dari {daftar.length} anggota sudah lunas. Terkumpul{" "}
                        {rupiah(totalBayar)} dari {rupiah(totalTagihan)}.
                    </p>
                </div>

                <button
                    onClick={bukaTambah}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white transition hover:bg-brand-700 sm:w-auto"
                >
                    <Plus size={18} /> Tambah anggota
                </button>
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
                            {t.label} ({t.jumlah})
                        </button>
                    ))}
                </div>

                <div className="flex w-full items-center gap-3 rounded-xl bg-brand-50 px-4 py-2.5 text-gray-500 sm:w-72">
                    <Search size={18} />
                    <input
                        value={cari}
                        onChange={(e) => setCari(e.target.value)}
                        placeholder="Cari nama atau NRP..."
                        className="w-full bg-transparent outline-none placeholder:text-gray-400"
                    />
                </div>
            </div>

            {/* Tampilan HP: daftar kartu */}
            <ul className="mt-6 space-y-3 md:hidden">
                {tampil.map((s) => (
                    <li key={s.id} className="rounded-2xl border border-black/5 p-4">
                        <div className="flex items-center gap-3">
                            <Avatar s={s} />
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold">{s.nama}</p>
                                <p className="text-xs text-gray-500">{s.nrp}</p>
                            </div>
                            <Badge status={s.status} />
                        </div>
                        <div className="mt-3">
                            <Progres s={s} />
                        </div>
                        <div className="mt-3 border-t border-black/5 pt-3">{aksi(s)}</div>
                    </li>
                ))}
            </ul>

            {/* Tampilan laptop: tabel */}
            <div className="mt-6 hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-black/5 text-sm text-gray-500">
                            <th className="py-3 font-normal">Anggota</th>
                            <th className="py-3 font-normal">Status</th>
                            <th className="py-3 font-normal">Pembayaran</th>
                            <th className="py-3 text-right font-normal">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                        {tampil.map((s) => (
                            <tr key={s.id}>
                                <td className="py-4">
                                    <div className="flex items-center gap-4">
                                        <Avatar s={s} />
                                        <div>
                                            <p className="font-semibold">{s.nama}</p>
                                            <p className="text-xs text-gray-500">{s.nrp}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-4">
                                    <Badge status={s.status} />
                                </td>
                                <td className="py-4">
                                    <Progres s={s} />
                                </td>
                                <td className="py-4">{aksi(s)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {tampil.length === 0 && (
                <p className="py-12 text-center text-gray-500">Tidak ada anggota yang cocok.</p>
            )}

            <SiswaFormModal
                open={formBuka}
                awal={diedit}
                onClose={() => setFormBuka(false)}
                onSimpan={simpan}
            />

            <BayarModal siswa={dibayar} onClose={() => setDibayar(null)} onSimpan={catatBayar} />

            <RiwayatModal siswa={dilihat} onClose={() => setDilihat(null)} />

            <Modal
                open={dihapus !== null}
                title="Hapus anggota?"
                onClose={() => setDihapus(null)}
            >
                <p className="text-gray-600">
                    Data <b>{dihapus?.nama}</b> akan dihapus. Tindakan ini tidak bisa dibatalkan.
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
        </section>
    );
}