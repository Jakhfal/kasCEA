"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Wallet, LogOut } from "lucide-react";
import { logout } from "@/lib/auth";
import { menuUntuk } from "@/components/layout/menu";
import type { Role } from "@/types";

export default function Sidebar({ role }: { role: Role }) {
    const pathname = usePathname();
    const router = useRouter();

    async function handleLogout() {
        try {
            await logout();
        } finally {
            router.push("/login");
            router.refresh();
        }
    }

    return (
        <aside className="hidden w-[104px] shrink-0 flex-col items-center border-r border-black/5 bg-white py-6 md:flex">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-600 text-white">
                <Wallet size={26} />
            </div>

            <nav className="mt-12 flex flex-col gap-4">
                {menuUntuk(role).map(({ href, icon: Icon, label }) => {
                    const aktif = pathname === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                            title={label}
                            className={`grid h-14 w-14 place-items-center rounded-2xl transition ${aktif
                                    ? "bg-brand-100 text-brand-600"
                                    : "text-gray-500 hover:bg-brand-50"
                                }`}
                        >
                            <Icon size={24} />
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto">
                <button
                    onClick={handleLogout}
                    title="Keluar"
                    className="grid h-14 w-14 place-items-center rounded-2xl text-gray-500 transition hover:bg-red-50 hover:text-red-500"
                >
                    <LogOut size={24} />
                </button>
            </div>
        </aside>
    );
}