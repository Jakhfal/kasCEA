import { NAMA_KELAS } from "@/lib/config";
import type {
    KategoriOpsi,
    LaporanBulanan,
    Opsi,
    Pembayaran,
    Siswa,
    TagihanPeriode,
    Transaksi,
    User,
} from "@/types";
import type {
    AkunKasApi,
    AnggotaApi,
    BayarApi,
    KategoriApi,
    LaporanApi,
    LoginApi,
    PembayaranApi,
    TagihanApi,
    TransaksiApi,
    UserApi,
} from "@/types/api";

// ============ Fungsi bantu ============

export const angka = (v: string | number | null | undefined) => Number(v ?? 0);

// Backend bisa mengirim array langsung, {data: [...]}, atau tidak ada apa-apa
function daftar(mentah: unknown): unknown[] {
    if (Array.isArray(mentah)) return mentah;
    if (mentah && typeof mentah === "object" && Array.isArray((mentah as { data?: unknown[] }).data))
        return (mentah as { data: unknown[] }).data;
    return [];
}

const hanyaTanggal = (iso: string) => iso.slice(0, 10);

const namaBulan = (ym: string) => {
    const [y, m] = ym.split("-").map(Number);
    return new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "UTC" }).format(
        new Date(Date.UTC(y, m - 1, 1))
    );
};

// ============ User ============

export function mapUser(u: UserApi): User {
    return {
        id: u.id,
        nama: u.anggota?.namaAnggota ?? u.username,
        role: u.role === "admin" ? "admin" : "user",
        kelas: NAMA_KELAS,
        siswaId: u.anggotaId ?? undefined,
        nrp: u.anggota?.nrp,
    };
}

export function mapLogin(l: Pick<LoginApi, "username" | "role">): User {
    return {
        id: 0,
        nama: l.username, // sementara memakai NRP, sampai ada endpoint profil
        role: l.role === "admin" ? "admin" : "user",
        kelas: NAMA_KELAS,
        nrp: l.username,
    };
}

// ============ Siswa (anggota) ============

// Menyamakan istilah status dari backend ("sudah", "lunas", dan seterusnya)
function normalStatus(mentah: string | undefined, tagihan: number, bayar: number): Siswa["status"] {
    const s = mentah?.toLowerCase();
    if (s === "lunas" || s === "sudah") return "lunas";
    if (s === "sebagian") return "sebagian";
    if (s === "belum") return "belum";
    // Status tidak ada atau tidak dikenal: hitung dari angka
    if (tagihan > 0 && bayar >= tagihan) return "lunas";
    return bayar > 0 ? "sebagian" : "belum";
}

// Membaca dua bentuk: GET /anggota (datar) dan POST /anggota (tagihan bersarang)
export function mapSiswa(a: AnggotaApi): Siswa {
    const bersarang = a.tagihan ?? [];

    const jumlahTagihan =
        a.totalTagihan != null
            ? angka(a.totalTagihan)
            : bersarang.reduce((n, t) => n + angka(t.jumlahTagihan), 0);
    const jumlahBayar = angka(a.totalBayar);
    const sisa = a.sisa != null ? angka(a.sisa) : Math.max(jumlahTagihan - jumlahBayar, 0);
    const status = normalStatus(a.status ?? bersarang[0]?.status, jumlahTagihan, jumlahBayar);

    return { id: a.id, nama: a.namaAnggota, nrp: a.nrp, jumlahTagihan, jumlahBayar, sisa, status };
}

// Memperbarui satu baris setelah pembayaran dicatat
// (balasan bayar hanya memuat pembayaran, status, dan sisa)
export function terapkanBayar(s: Siswa, b: BayarApi): Siswa {
    const jumlahBayar = s.jumlahBayar + angka(b.pembayaran.jumlahBayar);
    const sisa = b.sisa != null ? angka(b.sisa) : Math.max(s.jumlahTagihan - jumlahBayar, 0);
    return { ...s, jumlahBayar, sisa, status: normalStatus(b.status, s.jumlahTagihan, jumlahBayar) };
}

// Membaca daftar pembayaran apa pun bentuknya: array langsung, {data: [...]}, bersarang
export function petaPembayaran(mentah: unknown): Pembayaran[] {
    return daftar(mentah).map((item, i) => {
        const p = (item ?? {}) as PembayaranApi;
        const jumlah = p.jumlahBayar ?? p.jumlah;
        const iso = p.tanggal ?? p.createdAt ?? undefined;
        return {
            id: p.id ?? i + 1,
            tanggal: iso ? iso.slice(0, 10) : undefined,
            jumlahBayar: jumlah == null ? null : angka(jumlah),
            metode: (p.metode ?? "tunai").toLowerCase(),
            keterangan: p.keterangan ?? undefined,
        };
    });
}

// Tagihan per periode untuk satu anggota. Periode bisa memakai kolom
// "periode" atau tanggal baris tagihan
export function petaTagihan(mentah: unknown): TagihanPeriode[] {
    return daftar(mentah)
        .map((item) => {
            const t = (item ?? {}) as TagihanApi;
            const jumlahTagihan = angka(t.jumlahTagihan);
            const jumlahBayar = angka(t.jumlahBayar);
            return {
                ym: (t.periode ?? t.tanggal ?? "").slice(0, 7),
                jumlahTagihan,
                jumlahBayar,
                status: normalStatus(t.status ?? undefined, jumlahTagihan, jumlahBayar),
            };
        })
        .filter((t) => t.ym)
        .sort((a, b) => b.ym.localeCompare(a.ym));
}

// ============ Transaksi, kategori, akun kas ============

export function mapTransaksi(t: TransaksiApi): Transaksi {
    return {
        id: t.id,
        judul: t.kategori?.namaKategori ?? "Tanpa kategori",
        keterangan: t.keterangan ?? "",
        jenis: t.jenis === "masuk" ? "pemasukan" : "pengeluaran",
        jumlah: angka(t.jumlah),
        tanggal: hanyaTanggal(t.tanggal),
        ym: hanyaTanggal(t.tanggal).slice(0, 7),
        kategoriId: t.kategoriId,
        akunKasId: t.akunKasId,
    };
}

export function mapKategori(k: KategoriApi): KategoriOpsi {
    return {
        id: k.id,
        nama: k.namaKategori,
        jenis: k.jenis === "masuk" ? "pemasukan" : "pengeluaran",
    };
}

export function mapAkun(a: AkunKasApi): Opsi {
    return { id: a.id, nama: a.namaAkun };
}

// ============ Laporan (cadangan, dipakai bila backend menyediakan endpoint laporan) ============

export function mapLaporan(l: LaporanApi): { data: LaporanBulanan[]; targetBulanan: number } {
    return {
        targetBulanan: angka(l.targetBulanan),
        data: l.data.map((d) => ({
            bulan: namaBulan(d.bulan),
            pemasukan: angka(d.pemasukan),
            pengeluaran: angka(d.pengeluaran),
        })),
    };
}