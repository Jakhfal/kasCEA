import TransaksiTable from "@/components/transaksi/TransaksiTable";
import { getDataTransaksi } from "@/lib/data-transaksi";
import { requireAdmin } from "@/lib/session";

export default async function TransaksiPage() {
    const user = await requireAdmin();
    const { transaksi, kategori, akun } = await getDataTransaksi();

    return (
        <TransaksiTable
            data={transaksi}
            role={user.role}
            kategori={kategori}
            akun={akun}
        />
    );
}