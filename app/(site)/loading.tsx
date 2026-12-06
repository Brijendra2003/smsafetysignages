import { SignLoader } from "@/components/ui/spinner";
import { ProductGridSkeleton, Skeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div className="container-page py-10">
      <div className="flex justify-center py-8">
        <SignLoader label="Loading page… hang tight on slow connections" />
      </div>
      <Skeleton className="mx-auto mb-8 h-8 w-64" />
      <ProductGridSkeleton count={4} />
    </div>
  );
}
