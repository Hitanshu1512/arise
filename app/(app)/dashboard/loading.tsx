import { Skeleton } from "@/components/shared/Skeleton";

// Geometry-matched skeletons per design doc §17 — mirrors the real
// dashboard's layout so nothing jumps when data arrives.
export default function DashboardLoading() {
  return (
    <div className="flex flex-col gap-8">
      <Skeleton className="h-72 w-full rounded-[20px]" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
      <Skeleton className="h-32 w-full" />
    </div>
  );
}
