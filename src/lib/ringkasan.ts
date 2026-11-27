import type { LaporanBulanan, Transaksi } from "@/types";

const WIB = "Asia/Jakarta";

// Tahun dan bulan sekarang menurut WIB, misalnya [2026, 10]
function tahunBulanSekarang(): [number, number] {
    const [y, m] = new Date()
        .toLocaleDateString("sv-SE", { timeZone: WIB }) // "2026-10-09"
        .split("-")
        .map(Number);
    return [y, m];
}

// "2026-10"
export function bulanSekarang() {
    const [y, m] = tahunBulanSekarang();
    return `${y}-${String(m).padStart(2, "0")}`;
}

export const urutkanTerbaru = (list: Transaksi[]) =>
    [...list].sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id - a.id);

export function jumlahPerJenis(list: Transaksi[]) {
    let pemasukan = 0;
    let pengeluaran = 0;
    for (const t of list) {
        if (t.jenis === "pemasukan") pemasukan += t.jumlah;
        else pengeluaran += t.jumlah;
    }
    return { pemasukan, pengeluaran };
}

export function hitungSaldo(saldoAwal: number, list: Transaksi[]) {
    const { pemasukan, pengeluaran } = jumlahPerJenis(list);
    return saldoAwal + pemasukan - pengeluaran;
}

// ym berbentuk "2026-10". Tanggal transaksi berbentuk "2026-10-09"
export function ringkasBulan(list: Transaksi[], ym: string) {
    return jumlahPerJenis(list.filter((t) => t.tanggal.startsWith(ym)));
}

// Laporan beberapa bulan terakhir, bulan tanpa transaksi tetap muncul dengan nilai 0.
// jumlah = null: semua bulan yang punya transaksi (diorutkan dari tertua)
export function laporanBulanan(list: Transaksi[], jumlah: number | null = 6): LaporanBulanan[] {
    const [y, m] = tahunBulanSekarang();
    const hasil: LaporanBulanan[] = [];

    if (jumlah === null) {
        const ymPunya = [...new Set(list.map((t) => t.tanggal.slice(0, 7)))].sort();
        for (const ym of ymPunya) {
            const d = new Date(`${ym}-01T00:00:00Z`);
            const { pemasukan, pengeluaran } = ringkasBulan(list, ym);
            hasil.push({
                ym,
                bulan: new Intl.DateTimeFormat("id-ID", {
                    month: "short",
                    year: "numeric",
                    timeZone: "UTC",
                }).format(d),
                pemasukan,
                pengeluaran,
            });
        }
        return hasil;
    }

    for (let i = jumlah - 1; i >= 0; i--) {
        const d = new Date(Date.UTC(y, m - 1 - i, 1));
        const ym = d.toISOString().slice(0, 7);
        const { pemasukan, pengeluaran } = ringkasBulan(list, ym);
        hasil.push({
            ym,
            bulan: new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "UTC" }).format(d),
            pemasukan,
            pengeluaran,
        });
    }
    return hasil;
}