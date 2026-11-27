// Beberapa endpoint backend membungkus hasilnya: { status: "success", data: ... }
// Fungsi ini mengambil isi "data". Balasan tanpa pembungkus dikembalikan apa adanya.
export function bukaAmplop<T>(json: unknown): T {
    if (json && typeof json === "object" && "status" in json && "data" in json) {
        return (json as { data: T }).data;
    }
    return json as T;
}