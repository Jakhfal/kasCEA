import LaporanView from "@/components/laporan/LaporanView";
import { getLaporan } from "@/lib/data";
import { requireAdmin } from "@/lib/session";

export default async function LaporanPage() {
    await requireAdmin();
    const { transaksi, targetBulanan } = await getLaporan();

    return <LaporanView transaksi={transaksi} targetBulanan={targetBulanan} />;
}