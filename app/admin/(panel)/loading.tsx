import { TableSkeleton } from "@/components/admin/ui";
import { Skeleton } from "@/components/ui/skeletons";
import { SignLoader } from "@/components/ui/spinner";

export default function Loading() {
  return (
    <div>
      <Skeleton className="mb-2 h-7 w-48" />
      <Skeleton className="mb-6 h-4 w-72" />
      <div className="mb-6 flex justify-center">
        <SignLoader label="Loading data…" />
      </div>
      <TableSkeleton />
    </div>
  );
}
