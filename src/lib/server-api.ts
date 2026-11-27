import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { bukaAmplop } from "@/lib/amplop";
import { COOKIE_TOKEN } from "@/lib/config";

// Buang spasi yang tidak sengaja terketik di .env.local, dan garis miring di akhir
const BACKEND_URL = (process.env.BACKEND_URL ?? "").replace(/\s+/g, "").replace(/\/+$/, "");
const APP_KEY = (process.env.BACKEND_APP_KEY ?? "").trim();
const APP_KEY_HEADER = (process.env.BACKEND_APP_KEY_HEADER ?? "x-app-key").trim();

async function kirim(path: string): Promise<Response> {
    const token = (await cookies()).get(COOKIE_TOKEN)?.value;

    return fetch(`${BACKEND_URL}${path}`, {
        headers: {
            [APP_KEY_HEADER]: APP_KEY,
            ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        cache: "no-store",
    });
}

export async function apiServer<T>(path: string): Promise<T> {
    const res = await kirim(path);

    // Token ditolak atau sesi habis: kembali ke halaman login
    if (res.status === 401) redirect("/login");

    if (!res.ok) {
        throw new Error(`Backend membalas ${res.status} untuk ${path}`);
    }
    return bukaAmplop<T>(await res.json());
}

// Untuk bagian yang boleh kosong: hasilnya null kalau ditolak atau gagal, tanpa melempar error
export async function apiServerBolehGagal<T>(path: string): Promise<T | null> {
    try {
        const res = await kirim(path);
        if (!res.ok) return null;
        return bukaAmplop<T>(await res.json());
    } catch {
        return null;
    }
}