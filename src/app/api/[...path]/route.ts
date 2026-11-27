import { NextRequest, NextResponse } from "next/server";
import { COOKIE_TOKEN } from "@/lib/config";

const BACKEND_URL = process.env.BACKEND_URL ?? "";
const APP_KEY = process.env.BACKEND_APP_KEY ?? "";
const APP_KEY_HEADER = process.env.BACKEND_APP_KEY_HEADER ?? "x-app-key";

// Samakan dengan masa berlaku token di backend (detik). 1 hari = 86400
const UMUR_COOKIE = 60 * 60 * 24;

async function proxy(
    req: NextRequest,
    ctx: { params: Promise<{ path: string[] }> }
) {
    const { path } = await ctx.params;
    const alamat = path.join("/");

    // Logout: cukup hapus cookie di sisi kita
    if (alamat === "logout" && req.method === "POST") {
        const out = new NextResponse(null, { status: 204 });
        out.cookies.delete(COOKIE_TOKEN);
        return out;
    }

    const headers = new Headers(req.headers);
    headers.delete("host");
    headers.delete("content-length");
    headers.delete("cookie"); // cookie kita tidak perlu dikirim ke backend
    headers.set(APP_KEY_HEADER, APP_KEY);

    const token = req.cookies.get(COOKIE_TOKEN)?.value;
    if (token) {
        headers.set("authorization", `Bearer ${token}`); // ubah di sini jika backend memakai cara lain
    }

    const adaBody = req.method !== "GET" && req.method !== "HEAD";

    let res: Response;
    try {
        res = await fetch(`${BACKEND_URL}/${alamat}${req.nextUrl.search}`, {
            method: req.method,
            headers,
            body: adaBody ? await req.arrayBuffer() : undefined,
            redirect: "manual",
            cache: "no-store",
        });
    } catch {
        return NextResponse.json(
            { message: "Tidak bisa terhubung ke server backend." },
            { status: 502 }
        );
    }

    // Login: ambil token dari JSON, simpan sebagai cookie httpOnly, buang dari respons
    if (alamat === "login" && req.method === "POST" && res.ok) {
        const data = await res.json().catch(() => null);
        if (!data) {
            return NextResponse.json({ message: "Balasan login tidak valid." }, { status: 502 });
        }
        const { token: tokenBaru, ...tanpaToken } = data;
        const out = NextResponse.json(tanpaToken);
        if (tokenBaru) {
            out.cookies.set(COOKIE_TOKEN, tokenBaru, {
                httpOnly: true,
                sameSite: "lax",
                secure: process.env.NODE_ENV === "production",
                path: "/",
                maxAge: UMUR_COOKIE,
            });
        }
        return out;
    }

    const resHeaders = new Headers(res.headers);
    resHeaders.delete("content-encoding");
    resHeaders.delete("content-length");
    resHeaders.delete("transfer-encoding");

    return new NextResponse(res.body, { status: res.status, headers: resHeaders });
}

export {
    proxy as GET,
    proxy as POST,
    proxy as PUT,
    proxy as PATCH,
    proxy as DELETE,
};