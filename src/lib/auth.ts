import { api } from "@/lib/api";
import { AKUN_DUMMY } from "@/lib/akun-dummy";
import { AUTH_PAKAI_API, COOKIE_TOKEN, LOGIN_PAKAI_PASSWORD } from "@/lib/config";
import { mapLogin } from "@/lib/mappers";
import type { User } from "@/types";
import type { LoginApi } from "@/types/api";

export async function login(username: string, password = ""): Promise<User> {
    if (!AUTH_PAKAI_API) {
        const akun = AKUN_DUMMY.find(
            (a) => a.username === username && (!LOGIN_PAKAI_PASSWORD || a.password === password)
        );
        if (!akun) throw new Error("NRP atau password salah");
        document.cookie = `${COOKIE_TOKEN}=${akun.token}; path=/; max-age=86400`;
        return akun.user;
    }

    // Password hanya dikirim kalau backend memintanya
    const body = LOGIN_PAKAI_PASSWORD ? { username, password } : { username };

    // Proxy menyimpan token sebagai cookie httpOnly, jadi di sini hanya menerima data user
    const hasil = await api<LoginApi>("/login", {
        method: "POST",
        body: JSON.stringify(body),
    });
    if (!hasil.logged) throw new Error("NRP tidak terdaftar");
    return mapLogin(hasil);
}

export async function logout(): Promise<void> {
    if (!AUTH_PAKAI_API) {
        document.cookie = `${COOKIE_TOKEN}=; path=/; max-age=0`;
        return;
    }
    await api<void>("/logout", { method: "POST" });
}