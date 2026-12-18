import { PackageX } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProductErrorState({
  label = "products",
  message,
  onRetry,
}: {
  label?: string;
  message?: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 text-center"
    >
      <PackageX className="size-8 text-muted-foreground" />
      <p className="mt-3 text-sm text-muted-foreground">
        {message ?? `Couldn't load ${label}.`}
      </p>
      <Button
        type="button"
        size="sm"
        onClick={onRetry}
        className="mt-3 rounded-lg px-4 py-1.5 text-xs font-medium"
      >
        Try again
      </Button>
    </div>
  );
}
