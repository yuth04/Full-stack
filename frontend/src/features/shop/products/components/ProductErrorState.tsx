import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function ProductErrorState({
  message,
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  return (
    <Alert variant="destructive" className="py-10">
      <AlertCircle className="h-5 w-5" />
      <AlertTitle>Unable to load products</AlertTitle>
      <AlertDescription className="mt-2 flex flex-col items-start gap-4">
        <span>{message || "Something went wrong."}</span>
        <Button variant="outline" onClick={onRetry}>
          Try Again
        </Button>
      </AlertDescription>
    </Alert>
  );
}