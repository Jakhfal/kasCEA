import SiswaTable from "@/components/siswa/SiswaTable";
import KasSaya from "@/components/siswa/KasSaya";
import KapitulasiBulanan from "@/components/siswa/KapitulasiBulanan";
import { getSiswaList } from "@/lib/data";
import { getSiswaSaya } from "@/lib/data-anggota";
import { daftarPeriode, labelPeriodeAktif } from "@/lib/periode";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Siswa" };

export default async function SiswaPage() {
    const user = await requireUser();
    const periode = labelPeriodeAktif();

    // Admin: tabel lengkap semua anggota + kapitulasi bulan-bulan sebelumnya
    if (user.role === "admin") {
        const siswa = await getSiswaList();
        return (
            <div className="space-y-6">
                <SiswaTable data={siswa} periode={periode} />
                {periode && <KapitulasiBulanan pilihan={daftarPeriode(6)} />}
            </div>
        );
    }

    // Anggota biasa: hanya data miliknya sendiri.
    // Daftar lengkap tidak pernah diteruskan ke browser.
    const saya = await getSiswaSaya(user);
    return <KasSaya siswa={saya} periode={periode} />;
}
