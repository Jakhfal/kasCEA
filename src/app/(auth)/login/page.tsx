"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Wallet } from "lucide-react";
import { login } from "@/lib/auth";
import { AUTH_PAKAI_API, LOGIN_PAKAI_PASSWORD } from "@/lib/config";

export default function LoginPage() {
    const router = useRouter();
    const [nrp, setNrp] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (!nrp.trim()) return setError("NRP wajib diisi");

        setLoading(true);
        try {
            const user = await login(nrp.trim(), password);
            router.push(user.role === "admin" ? "/dashboard" : "/siswa");
            router.refresh();
        } catch (err) {
            setError((err as Error).message);
            setLoading(false);
        }
    }

    const input =
        "w-full rounded-xl border border-black/10 bg-white p-3 outline-none focus:border-brand-500";

    return (
        <main className="relative grid min-h-screen place-items-center overflow-hidden bg-brand-700 p-4">
            {/* Foto latar */}
            <Image
                src="/images/login-bg.jpg"
                alt=""
                fill
                priority
                sizes="100000vw"
                className="object-cover object-center"
                quality={100}
                
            />

            {/* Lapisan gelap kehijauan supaya form terbaca */}
            <div className="absolute inset-0 bg-brand-700/60" />

            {/* Form login */}
            <form
                onSubmit={handleSubmit}
                className="relative z-10 w-full max-w-sm space-y-5 rounded-3xl bg-white/95 p-8 shadow-2xl backdrop-blur"
            >
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-600 text-white cursor-pointer">
                    <Wallet size={26}/>
                </div>
                <div>
                    <h1 className="text-2xl font-medium">Masuk kas CE A</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        {LOGIN_PAKAI_PASSWORD
                            ? "Masuk dengan NRP dan password."
                            : "Masukkan NRP untuk melihat kas dan status iuran kelas."}
                    </p>
                </div>

                <input
                    className={input}
                    placeholder="NRP"
                    inputMode="numeric"
                    autoComplete="username"
                    value={nrp}
                    onChange={(e) => setNrp(e.target.value)}
                />

                {LOGIN_PAKAI_PASSWORD && (
                    <input
                        type="password"
                        className={input}
                        placeholder="Password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                )}

                {error && <p className="text-sm text-red-600">{error}</p>}

                <button
                    disabled={loading}
                    className="w-full rounded-xl bg-brand-600 p-3 cursor-pointer font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                >
                    {loading ? "Memproses..." : "Masuk"}
                </button>
                {!AUTH_PAKAI_API && (
                    <p className="rounded-xl bg-brand-50 p-3 text-xs text-gray-600">
                        Mode dummy. Admin: NRP admin. Anggota: NRP adi.
                        {LOGIN_PAKAI_PASSWORD && " Password: admin123 / user123."}
                    </p>
                )}
            </form>
        </main>
    );
}