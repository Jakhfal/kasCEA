import Link from "next/link";
import { rupiah } from "@/lib/format";

type Props = {
    saldo: number;
    pemasukan: number;
    pengeluaran: number;
    tampilkanTombol?: boolean;
};

export default function SaldoCard({
    saldo,
    pemasukan,
    pengeluaran,
    tampilkanTombol = true,
}: Props) {
    return (
        <section className="rounded-3xl bg-brand-600 p-6 text-white shadow-lg sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-sm opacity-80">Saldo kas saat ini</p>
                    <p className="mt-2 text-3xl font-medium sm:text-5xl">{rupiah(saldo)}</p>
                </div>
                {tampilkanTombol && (
                    <Link
                        href="/transaksi"
                        className="w-full rounded-xl bg-white px-6 py-3 text-center font-semibold text-brand-700 transition hover:bg-brand-50 sm:w-auto"
                    >
                        + Catat transaksi
                    </Link>
                )}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/20 pt-6 sm:mt-8 sm:gap-8">
                <div>
                    <p className="text-sm opacity-80">Pemasukan bulan ini</p>
                    <p className="text-lg font-semibold sm:text-2xl">{rupiah(pemasukan)}</p>
                </div>
                <div>
                    <p className="text-sm opacity-80">Pengeluaran bulan ini</p>
                    <p className="text-lg font-semibold sm:text-2xl">{rupiah(pengeluaran)}</p>
                </div>
            </div>
        </section>
    );
}