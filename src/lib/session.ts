import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AKUN_DUMMY } from "@/lib/akun-dummy";
import { AUTH_PAKAI_API, COOKIE_TOKEN } from "@/lib/config";
import { mapLogin } from "@/lib/mappers";
import type { User } from "@/types";

type IsiToken = { username?: string; role?: string; exp?: number };

function bacaToken(token: string): IsiToken | null {
    try {
        const isi = token.split(".")[1];
        return JSON.parse(Buffer.from(isi, "base64url").toString("utf8"));
    } catch {
        return null;
    }
}

export const getCurrentUser = cache(async (): Promise<User | null> => {
    const store = await cookies();
    const token = store.get(COOKIE_TOKEN)?.value;
    if (!token) return null;

    if (!AUTH_PAKAI_API) {
        return AKUN_DUMMY.find((a) => a.token === token)?.user ?? null;
    }

    const isi = bacaToken(token);
    if (!isi?.username || !isi.role) return null;
    if (isi.exp && isi.exp * 1000 < Date.now()) return null; // token kedaluwarsa

    return mapLogin({ username: isi.username, role: isi.role });
});

// Untuk halaman yang butuh login
export async function requireUser(): Promise<User> {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
    return user;
}

// Untuk halaman khusus admin. User biasa dialihkan ke /siswa
export async function requireAdmin(): Promise<User> {
    const user = await requireUser();
    if (user.role !== "admin") redirect("/siswa");
    return user;
}