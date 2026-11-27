"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

type Props = {
    open: boolean;
    title: string;
    onClose: () => void;
    children: React.ReactNode;
};

export default function Modal({ open, title, onClose, children }: Props) {
    // Tutup dengan tombol Esc
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-medium">{title}</h3>
                    <button
                        onClick={onClose}
                        aria-label="Tutup"
                        className="grid h-9 w-9 place-items-center rounded-lg text-gray-500 hover:bg-brand-50"
                    >
                        <X size={20} />
                    </button>
                </div>
                <div className="mt-6">{children}</div>
            </div>
        </div>
    );
}