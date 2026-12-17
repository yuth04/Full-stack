"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { PosWarehouse } from "../types/pos";

interface WarehouseLocationPickerProps {
  warehouses: PosWarehouse[];
  warehouseId: number | null;
  locationId: string;
  disabled?: boolean;
  onWarehouseChange: (id: number) => void;
  onLocationChange: (id: string) => void;
}

export function WarehouseLocationPicker({
  warehouses,
  warehouseId,
  locationId,
  disabled = false,
  onWarehouseChange,
  onLocationChange,
}: WarehouseLocationPickerProps) {
  const warehouse = warehouses.find((item) => item.id === warehouseId);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="pos-warehouse">Warehouse</Label>
        <Select
          value={warehouseId ? String(warehouseId) : ""}
          onValueChange={(value) => {
            if (value) onWarehouseChange(Number(value));
          }}
          disabled={disabled}
        >
          <SelectTrigger id="pos-warehouse" className="w-full">
            <SelectValue placeholder="Select warehouse" />
          </SelectTrigger>
          <SelectContent>
            {warehouses.map((item) => (
              <SelectItem key={item.id} value={String(item.id)}>
                {item.name} {item.isDefault ? "(Default)" : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="pos-location">Stock location</Label>
        <Select
          value={locationId}
          onValueChange={(value) => onLocationChange(value ?? "none")}
          disabled={disabled || !warehouse}
        >
          <SelectTrigger id="pos-location" className="w-full">
            <SelectValue placeholder="Select location" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Warehouse-level stock</SelectItem>
            {warehouse?.locations.map((location) => (
              <SelectItem key={location.id} value={String(location.id)}>
                {location.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
