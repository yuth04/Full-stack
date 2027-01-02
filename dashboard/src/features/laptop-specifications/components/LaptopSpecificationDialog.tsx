import React from "react";
import { Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const LaptopSpecificationDialog = () => {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Laptop Specification Dialog</h1>
      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Not initialized</AlertTitle>
        <AlertDescription>
          This component has not been initialized yet.
        </AlertDescription>
      </Alert>
    </div>
  );
};

export default LaptopSpecificationDialog;
