import { Skeleton } from "@/features/shared/components";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-12">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-40 rounded-lg" />
          <div className="flex gap-3">
            <Skeleton className="h-10 w-20 rounded-lg" />
            <Skeleton className="h-10 w-16 rounded-lg" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="space-y-3 rounded-xl bg-white p-6 shadow-sm">
          <Skeleton className="h-6 w-32" />
          <div className="grid gap-3 sm:grid-cols-2">
            {[1, 2, 3, 4, 5, 6].map((key) => (
              <Skeleton key={`form-skeleton-${key}`} className="h-12 rounded-lg bg-zinc-100" />
            ))}
          </div>
          <Skeleton className="h-10 w-28 rounded-lg" />
        </div>
        <div className="space-y-2 rounded-xl bg-white p-6 shadow-sm">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 rounded-lg bg-zinc-100" />
          ))}
        </div>
      </div>
    </div>
  );
}
