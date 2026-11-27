"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { logout } from "@/lib/auth";
import { menuUntuk } from "@/components/layout/menu";
import type { Role } from "@/types";

export default function BottomNav({ role }: { role: Role }) {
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

    const item = "flex flex-1 flex-col items-center gap-1 rounded-xl py-2 text-xs font-medium";

    return (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-black/5 bg-white md:hidden">
            <div className="flex items-stretch justify-around gap-1 px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
                {menuUntuk(role).map(({ href, icon: Icon, label }) => {
                    const aktif = pathname === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={`${item} ${aktif ? "bg-brand-100 text-brand-600" : "text-gray-500"}`}
                        >
                            <Icon size={22} />
                            {label}
                        </Link>
                    );
                })}

                <button onClick={handleLogout} className={`${item} text-gray-500`}>
                    <LogOut size={22} />
                    Keluar
                </button>
            </div>
        </nav>
    );
}