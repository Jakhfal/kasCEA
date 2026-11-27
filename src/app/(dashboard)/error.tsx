"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { TriangleAlert } from "lucide-react";

type Props = {
    error: Error & { digest?: string }; 
    reset: () => void;
};

export default function ErrorHalaman({ error, reset }: Props) {
    const router = useRouter();
    const [mencoba, startTransition] = useTransition();

    useEffect(() => {
        console.error(error);
    }, [error]);

    // refresh() mengambil ulang data dari server, reset() menggambar ulang halaman
    function cobaLagi() {
        startTransition(() => {
            router.refresh();
            reset();
        });
    }

    return (
        <section
            role="alert"
            className="mx-auto max-w-lg rounded-3xl border border-black/5 bg-white p-8 text-center sm:p-12"
        >
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-red-50 text-red-500">
                <TriangleAlert size={32} />
            </div>

            <h2 className="mt-6 text-xl font-medium">Data belum bisa dimuat</h2>
            <p className="mt-2 text-gray-500">
                Server mungkin sedang bermasalah atau belum terhubung. Coba lagi beberapa saat.
            </p>

            {/* Detail teknis hanya tampil saat mengembangkan */}
            {process.env.NODE_ENV === "development" && (
                <pre className="mt-6 overflow-x-auto rounded-xl bg-brand-50 p-4 text-left text-xs text-gray-600">
                    {error.message}
                </pre>
            )}

            {/* Di produksi, kode ini membantu temanmu mencari log di server */}
            {error.digest && (
                <p className="mt-4 text-xs text-gray-400">Kode kesalahan: {error.digest}</p>
            )}

            <button
                onClick={cobaLagi}
                disabled={mencoba}
                className="mt-8 rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
                {mencoba ? "Memuat ulang..." : "Coba lagi"}
            </button>
        </section>
    );
}