"use client";

import { useState } from "react";
import { Check, Copy, Download, MessageCircle, ZoomIn } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { INFO_PEMBAYARAN } from "@/lib/config";
import { rupiah } from "@/lib/format";
import type { Siswa } from "@/types";

export default function CaraBayar({ siswa }: { siswa: Siswa }) {
    const { bendahara, whatsapp, rekening, qris, atasNamaQris, catatan } = INFO_PEMBAYARAN;

    const [nominal, setNominal] = useState(String(siswa.sisa));
    const [besar, setBesar] = useState(false);
    const [tersalin, setTersalin] = useState(false);

    const jumlah = Number(nominal);
    const valid = Number.isFinite(jumlah) && jumlah > 0 && jumlah <= siswa.sisa;
    const dibayar = valid ? jumlah : siswa.sisa;

    // Nomor WhatsApp: hanya angka, awalan 0 diganti 62
    const digit = whatsapp.replace(/\D/g, "");
    const nomor = digit.startsWith("0") ? `62${digit.slice(1)}` : digit;

    const pesan =
        `Halo${bendahara ? ` ${bendahara}` : ""}, saya ${siswa.nama} (NRP ${siswa.nrp}). ` +
        `Saya sudah membayar iuran kas via QRIS sebesar ${rupiah(dibayar)}. ` +
        `Mohon diverifikasi. Bukti pembayaran saya kirim di chat ini.`;
    const tautanWa = nomor ? `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}` : null;

    async function salinNominal() {
        try {
            await navigator.clipboard.writeText(String(dibayar));
            setTersalin(true);
            setTimeout(() => setTersalin(false), 2000);
        } catch {
            // Salin hanya jalan di https atau localhost, kalau gagal biarkan saja
        }
    }

    const ekstensi = qris.split(".").pop() || "png";

    return (
        <section className="rounded-3xl border border-black/5 bg-white p-5 sm:p-8">
            <h2 className="text-xl font-medium">Cara membayar</h2>
            {catatan && <p className="mt-2 text-gray-600">{catatan}</p>}

            <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,18rem)_1fr]">
                {/* Foto QRIS */}
                {qris && (
                    <div>
                        <button
                            type="button"
                            onClick={() => setBesar(true)}
                            aria-label="Perbesar kode QRIS"
                            className="relative block w-full overflow-hidden rounded-2xl border border-black/10 bg-white p-3 transition hover:border-brand-500"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={qris} alt="Kode QRIS pembayaran kas kelas" className="h-auto w-full" />
                            <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white">
                                <ZoomIn size={16} />
                            </span>
                        </button>
                        {atasNamaQris && <p className="mt-2 text-sm text-gray-500">a.n. {atasNamaQris}</p>}
                        <a
                            href={qris}
                            download={`qris-kas-kelas.${ekstensi}`}
                            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-600"
                        >
                            <Download size={16} /> Simpan gambar QRIS
                        </a>
                    </div>
                )}

                <div className="space-y-5">
                    {/* Nominal */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">Nominal yang dibayar (Rp)</label>
                        <div className="flex gap-2">
                            <input
                                type="number"
                                min={1}
                                max={siswa.sisa}
                                value={nominal}
                                onChange={(e) => setNominal(e.target.value)}
                                className="w-full rounded-xl border border-black/10 bg-white p-3 outline-none focus:border-brand-500"
                            />
                            <button
                                type="button"
                                onClick={salinNominal}
                                className="flex shrink-0 items-center gap-2 rounded-xl bg-brand-50 px-4 font-semibold text-brand-700 hover:bg-brand-100"
                            >
                                {tersalin ? <Check size={16} /> : <Copy size={16} />}
                                {tersalin ? "Tersalin" : "Salin"}
                            </button>
                        </div>
                        <p className={`mt-2 text-xs ${valid ? "text-gray-500" : "text-red-600"}`}>
                            {valid
                                ? `Sisa tagihanmu ${rupiah(siswa.sisa)}. Boleh dicicil.`
                                : `Isi nominal antara Rp1 dan ${rupiah(siswa.sisa)}.`}
                        </p>
                    </div>

                    {rekening && (
                        <div className="rounded-2xl bg-brand-50 p-4">
                            <p className="text-sm text-gray-500">Atau transfer ke rekening</p>
                            <p className="mt-1 font-semibold">{rekening}</p>
                        </div>
                    )}

                    {/* Langkah-langkah */}
                    <ol className="list-decimal space-y-1.5 pl-5 text-sm text-gray-600">
                        <li>Buka aplikasi e-wallet atau m-banking, lalu pindai QRIS.</li>
                        <li>Masukkan nominal sesuai kolom di atas, lalu bayar.</li>
                        <li>Ambil screenshot bukti pembayaran.</li>
                        <li>Tekan tombol di bawah, lalu lampirkan screenshot di chat WhatsApp bendahara.</li>
                    </ol>
                    {tautanWa ? (
                        <a
                            href={tautanWa}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white transition hover:bg-brand-700 sm:w-auto sm:inline-flex"
                        >
                            <MessageCircle size={18} />
                            Konfirmasi ke bendahara
                        </a>
                    ) : (
                        <p className="text-sm text-gray-500">
                            Nomor WhatsApp bendahara belum diatur. Hubungi bendahara secara langsung.
                        </p>
                    )}
                </div>
            </div>

            {/* QRIS ukuran besar supaya mudah dipindai */}
            <Modal open={besar} title="Pindai QRIS" onClose={() => setBesar(false)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qris} alt="Kode QRIS pembayaran kas kelas" className="mx-auto h-auto w-full" />
                {atasNamaQris && (
                    <p className="mt-3 text-center text-sm text-gray-500">a.n. {atasNamaQris}</p>
                )}
            </Modal>
        </section>
    );
}