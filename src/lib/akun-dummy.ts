import { NAMA_KELAS } from "@/lib/config";
import type { User } from "@/types";

export const AKUN_DUMMY: {
    username: string;
    password: string;
    token: string;
    user: User;
}[] = [
        {
            username: "admin",
            password: "admin123",
            token: "mock-admin",
            user: { id: 1, nama: "Nadia", role: "admin", kelas: NAMA_KELAS },
        },
        {
            username: "adi",
            password: "user123",
            token: "mock-user",
            user: { id: 2, nama: "Adi Pratama", role: "user", kelas: NAMA_KELAS, siswaId: 1 },
        },
    ];