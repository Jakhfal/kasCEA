import { bukaAmplop } from "@/lib/amplop";

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
    let res: Response;

    try {
        res = await fetch(`/api${path}`, {
            ...options,
            credentials: "include", // kirim cookie login
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
        });
    } catch {
        throw new Error("Tidak bisa terhubung ke server. Periksa koneksi internet kamu.");
    }

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (err.message) throw new Error(err.message);
        if (res.status === 401) throw new Error("Sesi berakhir. Silakan masuk lagi.");
        if (res.status === 403) throw new Error("Kamu tidak punya izin untuk tindakan ini.");
        if (res.status >= 500) throw new Error("Server sedang bermasalah. Coba lagi beberapa saat.");
        throw new Error("Terjadi kesalahan");
    }

    if (res.status === 204) return undefined as T;
    const teks = await res.text();
    return (teks ? bukaAmplop<T>(JSON.parse(teks)) : undefined) as T;
}