import Link from "next/link";
import { ChevronRight, MoreHorizontal } from "lucide-react";
import { persen, rupiah } from "@/lib/format";

type Props = {
    periode: string;
    terkumpul: number;
    target: number;
    sudahBayar: number;
    belumBayar: number;
};

const R = 70;
const KELILING = 2 * Math.PI * R;

export default function TargetIuranCard({
    periode,
    terkumpul,
    target,
    sudahBayar,
    belumBayar,
}: Props) {
    const persenTerkumpul = Math.min(persen(terkumpul, target), 100);
    const offset = KELILING - (KELILING * persenTerkumpul) / 100;

    return (
        <section className="rounded-3xl border border-black/5 bg-white p-5 sm:p-8">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-xl font-medium">Target iuran</h2>
                    <p className="mt-1 text-sm text-gray-500">{periode}</p>
                </div>
                <button className="text-gray-400" aria-label="Menu">
                    <MoreHorizontal />
                </button>
            </div>

            {/* Donut chart */}
            <div className="relative mx-auto my-8 h-52 w-52">
                <svg viewBox="0 0 180 180" className="-rotate-90">
                    <circle
                        cx="90" cy="90" r={R}
                        fill="none" stroke="#e1efe7" strokeWidth="20"
                    />
                    <circle
                        cx="90" cy="90" r={R}
                        fill="none" stroke="#206b4f" strokeWidth="20"
                        strokeLinecap="round"
                        strokeDasharray={KELILING}
                        strokeDashoffset={offset}
                        className="transition-all duration-700"
                    />
                </svg>
                <div className="absolute inset-0 grid place-items-center text-center">
                    <div>
                        <p className="text-4xl font-semibold">{persenTerkumpul}%</p>
                        <p className="text-xs text-gray-500">terkumpul</p>
                    </div>
                </div>
            </div>

            <p className="text-center text-sm text-gray-500">
                {rupiah(terkumpul)} dari {rupiah(target)}
            </p>

            <div className="mt-6 grid grid-cols-2 border-y border-black/5">
                <div className="border-r border-black/5 py-4 pr-4">
                    <p className="text-xs text-gray-500">Sudah bayar</p>
                    <p className="font-semibold">{sudahBayar} siswa</p>
                </div>
                <div className="py-4 pl-6">
                    <p className="text-xs text-gray-500">Belum bayar</p>
                    <p className="font-semibold">{belumBayar} siswa</p>
                </div>
            </div>

            <Link
                href="/siswa"
                className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-brand-50 py-3 font-semibold text-brand-700 transition hover:bg-brand-100"
            >
                Lihat daftar anggota <ChevronRight size={18} />
            </Link>
        </section>
    );
}