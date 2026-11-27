import Sidebar from "@/components/layout/Sidebar";
import BottomNav from "@/components/layout/BottomNav";
import Header from "@/components/layout/Header";
import { getSiswaSaya } from "@/lib/data-anggota";
import { requireUser } from "@/lib/session";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await requireUser();

    // Anggota biasa: cari namanya supaya sapaan tidak memakai NRP
    const saya = user.role === "admin" ? null : await getSiswaSaya(user);
    const untukHeader = saya ? { ...user, nama: saya.nama } : user;

    return (
        <div className="flex min-h-screen">
            <Sidebar role={user.role} />
            <div className="flex min-w-0 flex-1 flex-col">
                <Header user={untukHeader} />
                {/* pb-28 menyisakan ruang agar konten tidak tertutup bar bawah di HP */}
                <main className="flex-1 p-4 pb-28 sm:p-6 md:p-10 md:pb-10">{children}</main>
            </div>
            <BottomNav role={user.role} />
        </div>
    );
}