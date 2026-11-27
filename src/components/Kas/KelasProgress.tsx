import { persen, rupiah } from "@/lib/format";

type Props = {
  terkumpul: number;
  target: number;
  sudahBayar: number;
  belumBayar: number;
};

export default function KelasProgres({ terkumpul, target, sudahBayar, belumBayar }: Props) {
  const pct = Math.min(persen(terkumpul, target), 100);
  const total = sudahBayar + belumBayar;

  return (
    <section className="rounded-3xl border border-black/5 bg-white p-5 sm:p-8">
      <h2 className="text-xl font-medium">Iuran kelas</h2>
          <p className="mt-1 text-sm text-gray-500">Ringkasan seluruh kelas, tanpa menampilkan nama.</p>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-2">
        <p className="text-4xl font-semibold text-brand-600">{pct}%</p>
        <p className="text-sm text-gray-500">
          {rupiah(terkumpul)} dari {rupiah(target)}
        </p>
      </div>

      <div className="mt-3 h-3 overflow-hidden rounded-full bg-brand-100">
        <div className="h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} />
      </div>

      <p className="mt-4 text-sm text-gray-600">
        <b>{sudahBayar}</b> dari {total} anggota sudah lunas.
      </p>
    </section>
  );
}