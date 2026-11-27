import { sapaan } from "@/lib/format";
import type { User } from "@/types";

export default function Header({ user }: { user: User }) {
    const admin = user.role === "admin";

    return (
        <header className="flex items-center justify-between gap-4 border-b border-black/5 bg-white px-4 py-4 sm:px-6 md:px-10 md:py-6">
            <div className="min-w-0">
                {user.kelas && (
                    <p className="truncate text-sm font-medium text-brand-600">{user.kelas}</p>
                )}
                <h1 className="truncate text-xl font-medium sm:text-2xl md:text-3xl">
                    {sapaan()}, {user.nama}
                </h1>
            </div>

            <span
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold ${admin ? "bg-brand-100 text-brand-700" : "bg-gray-100 text-gray-600"
                    }`}
            >
                {admin ? "Admin" : "Anggota"}
            </span>
        </header>
    );
}