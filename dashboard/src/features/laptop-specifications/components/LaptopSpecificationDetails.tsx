"use client";

import type { LaptopSpecification } from "../types/laptopSpecification.types";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface Props {
  item: LaptopSpecification | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LaptopSpecificationDetails({
  item,
  open,
  onOpenChange,
}: Props) {
  if (!item) return null;

  const specifications = [
    ["Processor", item.processor],
    ["Generation", item.generation],
    ["RAM", item.ram],
    ["Storage", item.storage],
    ["Graphics", item.gpu],
    ["Display size", item.displaySize],
    ["Resolution", item.resolution],
    ["Refresh rate", item.refreshRate],
    ["Battery", item.battery],
    ["Operating system", item.operatingSystem],
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{item.productName}</DialogTitle>
          <DialogDescription>
            {item.brand} laptop technical specifications
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <p className="font-medium">{item.productName}</p>
            <p className="text-sm text-muted-foreground">{item.brand}</p>
          </div>

          <Badge
            variant={item.status === "Complete" ? "default" : "secondary"}
          >
            {item.status}
          </Badge>
        </div>

        <Separator />

        <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
          {specifications.map(([label, value]) => (
            <div key={label}>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-1 text-sm font-medium">
                {value || "Not specified"}
              </p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}