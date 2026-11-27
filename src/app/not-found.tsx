import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
    return (
        <main className="grid min-h-screen place-items-center p-4">
            <div className="max-w-md rounded-3xl border border-black/5 bg-white p-8 text-center sm:p-12">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-100 text-brand-600">
                    <SearchX size={32} />
                </div>
                <p className="mt-6 text-5xl font-semibold text-brand-600">404</p>
                <h1 className="mt-2 text-xl font-medium">Halaman tidak ditemukan</h1>
                <p className="mt-2 text-gray-500">
                    Alamat yang kamu buka tidak ada atau sudah dipindahkan.
                </p>
                <Link
                    href="/"
                    className="mt-8 inline-block rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700"
                >
                    Kembali ke beranda
                </Link>
            </div>
        </main>
    );
}