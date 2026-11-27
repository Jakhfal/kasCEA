import { CircleCheck, Clock } from "lucide-react";
import CaraBayar from "@/components/siswa/CaraBayar";
import { INFO_PEMBAYARAN } from "@/lib/config";
import { persen, rupiah } from "@/lib/format";
import type { Siswa, StatusBayar } from "@/types";

type Props = {
    siswa: Siswa | null;
    periode: string | null; // null = status masih total sepanjang masa
};

const JUDUL: Record<StatusBayar, string> = {
    lunas: "Sudah bayar",
    sebagian: "Baru sebagian",
    belum: "Belum bayar",
};

const LATAR: Record<StatusBayar, string> = {
    lunas: "bg-brand-600",
    sebagian: "bg-amber-500",
    belum: "bg-red-500",
};

const PESAN: Record<StatusBayar, string> = {
    lunas: "Terima kasih, iuranmu sudah lunas.",
    sebagian: "Iuranmu sudah masuk sebagian. Silakan lunasi sisanya ke bendahara kelas.",
    belum: "Iuranmu belum tercatat. Silakan bayar lewat cara di bawah.",
};

export default function KasSaya({ siswa, periode }: Props) {
    // Belum terhubung ke data anggota, atau data belum bisa dimuat
    if (!siswa) {
        return (
            <section className="rounded-3xl border border-black/5 bg-white p-12 text-center">
                <h2 className="text-xl font-medium">Data kas belum tersedia</h2>
                <p className="mt-2 text-gray-500">
                    Akun kamu belum terhubung dengan data anggota, atau data belum bisa dimuat. Coba lagi
                    nanti atau hubungi admin kelas.
                </p>
            </section>
        );
    }

    const pct = Math.min(persen(siswa.jumlahBayar, siswa.jumlahTagihan), 100);

    // Kartu "Cara membayar" hanya untuk yang belum lunas dan hanya jika ada info yang diisi
    const { qris, whatsapp, rekening, catatan } = INFO_PEMBAYARAN;
    const tampilCara = siswa.status !== "lunas" && Boolean(qris || whatsapp || rekening || catatan);

    return (
        <div className="space-y-6">
            <section className={`rounded-3xl p-6 text-white shadow-lg sm:p-8 ${LATAR[siswa.status]}`}>
                <p className="text-sm opacity-80">
                    Status iuran kas{periode ? ` • ${periode}` : ""}
                </p>

                <div className="mt-3 flex items-center gap-4">
                    {siswa.status === "lunas" ? <CircleCheck size={44} /> : <Clock size={44} />}
                    <p className="text-3xl font-medium sm:text-4xl">{JUDUL[siswa.status]}</p>
                </div>

                <div className="mt-6">
                    <p className="text-sm opacity-90">
                        {rupiah(siswa.jumlahBayar)} dari {rupiah(siswa.jumlahTagihan)}
                    </p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/25">
                        <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
                    </div>
                </div>

                <div className="mt-8 grid gap-6 border-t border-white/20 pt-6 sm:grid-cols-2">
                    <div>
                        <p className="text-sm opacity-80">Nama</p>
                        <p className="text-2xl font-semibold">{siswa.nama}</p>
                        <p className="mt-1 text-sm opacity-80">NRP {siswa.nrp}</p>
                    </div>
                    <div>
                        <p className="text-sm opacity-80">Sisa tagihan</p>
                        <p className="text-2xl font-semibold">{rupiah(siswa.sisa)}</p>
                    </div>
                </div>

                <p className="mt-6 text-sm opacity-90">{PESAN[siswa.status]}</p>
            </section>

            {tampilCara && <CaraBayar siswa={siswa} />}
        </div>
    );
}