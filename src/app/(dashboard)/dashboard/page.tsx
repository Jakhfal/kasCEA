import SaldoCard from "@/components/dashboard/SaldoCard";
import TargetIuranCard from "@/components/dashboard/TargetIuranCard";
import TransaksiList from "@/components/dashboard/TransaksiList";
import { getDashboard } from "@/lib/data";
import { requireAdmin } from "@/lib/session";

export default async function DashboardPage() {
    await requireAdmin();
    const { summary, target, transaksi } = await getDashboard();

    return (
        <div className="space-y-6">
            <SaldoCard {...summary} />

            {target ? (
                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <TargetIuranCard {...target} />
                    </div>
                </div>
            ) : (
                <section className="rounded-3xl border border-dashed border-black/10 bg-white p-6 text-center text-sm text-gray-500">
                    Target iuran akan tampil setelah data tagihan anggota tersedia.
                </section>
            )}

            <TransaksiList data={transaksi} />
        </div>
    );
}