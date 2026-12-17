import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProductEmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center rounded-xl border bg-background py-20 text-center">
      <PackageSearch className="mb-4 h-10 w-10 text-muted-foreground" />
      <h2 className="text-xl font-semibold">No products found</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Try adjusting your search or filters.
      </p>
      <Button
        variant="outline"
        className="mt-5 rounded-full"
        onClick={onClear}
      >
        Clear Search
      </Button>
    </div>
  );
}