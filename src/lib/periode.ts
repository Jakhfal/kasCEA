import { PERIODE_BULANAN_AKTIF } from "@/lib/config";
import { bulanSekarang } from "@/lib/ringkasan";

// Periode aktif = bulan berjalan menurut WIB, jadi status berganti sendiri setiap tanggal 1
export const periodeAktif = () => bulanSekarang();

export function labelPeriode(ym: string) {
    const [y, m] = ym.split("-").map(Number);
    return new Intl.DateTimeFormat("id-ID", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(Date.UTC(y, m - 1, 1)));
}

// null kalau PERIODE_BULANAN_AKTIF dimatikan, supaya label bulan tidak bohong
export function labelPeriodeAktif() {
    return PERIODE_BULANAN_AKTIF ? labelPeriode(periodeAktif()) : null;
}

export const pathAnggota = () =>
    PERIODE_BULANAN_AKTIF ? `/anggota?periode=${periodeAktif()}` : "/anggota";

// daftarPeriode(4) dari November 2026 = ["2026-11", "2026-10", "2026-09", "2026-08"]
export function daftarPeriode(jumlah: number, dari = periodeAktif()): string[] {
    const [y, m] = dari.split("-").map(Number);
    return Array.from({ length: jumlah }, (_, i) => {
        const d = new Date(Date.UTC(y, m - 1 - i, 1));
        return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    });
}
