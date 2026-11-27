import { redirect } from "next/navigation";
import KelasProgres from "@/components/Kas/KelasProgress";
import SaldoCard from "@/components/dashboard/SaldoCard";
import TransaksiList from "@/components/dashboard/TransaksiList";
import { getKasKelas } from "@/lib/data-anggota";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Kas kelas" };

export default async function KasKelasPage() {
    const user = await requireUser();
    if (user.role === "admin") redirect("/dashboard"); // admin memakai dashboard

    const data = await getKasKelas();

    if (!data) {
        return (
            <section className="rounded-3xl border border-black/5 bg-white p-12 text-center">
                <h2 className="text-xl font-medium">Data kas kelas belum dibuka</h2>
                <p className="mt-2 text-gray-500">
                    Bendahara belum mengaktifkan tampilan kas kelas untuk anggota. Coba lagi nanti.
                </p>
            </section>
        );
    }

    return (
        <div className="space-y-6">
            <SaldoCard {...data.summary} tampilkanTombol={false} />
            {data.progres && <KelasProgres {...data.progres} />}
            <TransaksiList data={data.transaksi} tautanSemua={false} />
        </div>
    );
}