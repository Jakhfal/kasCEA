import { Home, Wallet, UserPlus, ChartColumn, PiggyBank } from "lucide-react";
import type { Role } from "@/types";

const MENU = [
    { href: "/dashboard", icon: Home, label: "Beranda", adminOnly: true, userOnly: false },
    { href: "/transaksi", icon: Wallet, label: "Transaksi", adminOnly: true, userOnly: false },
    {
        href: "/siswa",
        icon: UserPlus,
        label: "Siswa",
        labelUser: "Kas saya",
        adminOnly: false,
        userOnly: false,
    },
    { href: "/kas-kelas", icon: PiggyBank, label: "Kas kelas", adminOnly: false, userOnly: true },
    { href: "/laporan", icon: ChartColumn, label: "Laporan", adminOnly: true, userOnly: false },
];

export function menuUntuk(role: Role) {
    return MENU.filter((m) => (role === "admin" ? !m.userOnly : !m.adminOnly)).map((m) => ({
        href: m.href,
        icon: m.icon,
        label: role === "admin" ? m.label : (m.labelUser ?? m.label),
    }));
}