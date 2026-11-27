import Link from "next/link";
import { ChevronDown, ChevronRight, ChevronUp } from "lucide-react";
import { rupiah } from "@/lib/format";
import type { Transaksi } from "@/types";

type Props = { data: Transaksi[]; tautanSemua?: boolean };

export default function TransaksiList({ data, tautanSemua = true }: Props) {
    return (
        <section className="rounded-3xl border border-black/5 bg-white p-5 sm:p-8">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-xl font-medium">Transaksi terbaru</h2>
                    <p className="mt-1 text-sm text-gray-500">Aktivitas kas kelas terkini</p>
                </div>
                {tautanSemua && (
                    <Link
                        href="/transaksi"
                        className="flex items-center gap-1 text-sm font-semibold text-brand-600"
                    >
                        Lihat semua <ChevronRight size={16} />
                    </Link>
                )}
            </div>

            <ul className="mt-6 divide-y divide-black/5 border-t border-black/5">
                {data.map((t) => {
                    const masuk = t.jenis === "pemasukan";
                    return (
                        <li key={t.id} className="flex items-center gap-3 py-5 sm:gap-5">
                            <div
                                className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${masuk ? "bg-brand-100 text-brand-600" : "bg-red-50 text-red-400"
                                    }`}
                            >
                                {masuk ? <ChevronDown /> : <ChevronUp />}
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold">{t.judul}</p>
                                <p className="truncate text-sm text-gray-500">{t.keterangan}</p>
                            </div>

                            <p className={`font-semibold ${masuk ? "text-brand-600" : "text-gray-900"}`}>
                                {masuk ? "+" : "-"}
                                {rupiah(t.jumlah)}
                            </p>
                        </li>
                    );
                })}
            </ul>

            {data.length === 0 && (
                <p className="py-8 text-center text-gray-500">Belum ada transaksi.</p>
            )}
        </section>
    );
}