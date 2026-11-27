import Skeleton from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <div className="space-y-6" role="status" aria-live="polite">
            <span className="sr-only">Memuat data...</span>

            {/* Kartu besar di atas */}
            <Skeleton className="h-52 w-full rounded-3xl" />

            {/* Kartu daftar */}
            <div className="rounded-3xl border border-black/5 bg-white p-5 sm:p-8">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="mt-2 h-4 w-64 max-w-full" />

                <div className="mt-6 space-y-5 border-t border-black/5 pt-6">
                    {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center gap-4">
                            <Skeleton className="h-12 w-12 shrink-0" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-1/2" />
                                <Skeleton className="h-3 w-1/3" />
                            </div>
                            <Skeleton className="h-5 w-24" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}