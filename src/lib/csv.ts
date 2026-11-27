// Unduh CSV hanya di browser
"use client";

// Pemisah ";" dan titik koma desimal: Excel setelan Indonesia tidak membaca format "1.500"
const CELAH = ";";
const DESIMAL = ",";

const lolos = (v: string | number | null | undefined) => {
    if (v === null || v === undefined) return "";
    const s = String(v);
    // Tanda kutip ganda digandakan agar tidak merusak sel
    return /[";\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};

export function barisCsv(cek: (string | number | null | undefined)[]) {
    return cek.map(lolos).join(CELAH);
}

// 150000 -> "150000,00" supaya Excel menafsirnya sebagai angka, bukan teks
export function angkaCsv(n: number) {
    return `${n.toFixed(2).replace(".", DESIMAL)}`;
}

export function unduhCsv(namaFile: string, baris: string[]) {
    // BOM agar Excel mengenali UTF-8 (huruf dan spasi pada keterangan tidak rusak)
    const isi = `${baris.join("\r\n")}\r\n`;
    const url = URL.createObjectURL(new Blob([isi], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = namaFile;
    a.click();
    URL.revokeObjectURL(url);
}
