"use client";

import { useMemo, useState } from "react";
import { Plus, Laptop } from "lucide-react";

import { mockLaptopSpecifications } from "@/features/laptop-specifications/data/mockLaptopSpecifications";
import type { LaptopSpecification } from "@/features/laptop-specifications/types/laptopSpecification.types";

import { LaptopSpecificationStats } from "@/features/laptop-specifications/components/LaptopSpecificationStats";
import { LaptopSpecificationFilters } from "@/features/laptop-specifications/components/LaptopSpecificationFilters";
import { LaptopSpecificationTable } from "@/features/laptop-specifications/components/LaptopSpecificationTable";
import { LaptopSpecificationDetails } from "@/features/laptop-specifications/components/LaptopSpecificationDetails";

import { Button } from "@/components/ui/button";

export default function LaptopSpecificationsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [selectedItem, setSelectedItem] =
    useState<LaptopSpecification | null>(null);

  const [detailsOpen, setDetailsOpen] = useState(false);

  const filteredData = useMemo(() => {
    return mockLaptopSpecifications.filter((item) => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        item.productName,
        item.brand,
        item.processor,
        item.gpu,
      ].some((value) => value.toLowerCase().includes(searchText));

      const matchesStatus =
        status === "all" || item.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  const total = mockLaptopSpecifications.length;
  const complete = mockLaptopSpecifications.filter(
    (item) => item.status === "Complete",
  ).length;
  const incomplete = total - complete;

  const handleView = (item: LaptopSpecification) => {
    setSelectedItem(item);
    setDetailsOpen(true);
  };

  const handleEdit = (item: LaptopSpecification) => {
    // UI placeholder: edit dialog will be connected here.
    console.log("Edit specification:", item);
  };

  const handleDelete = (item: LaptopSpecification) => {
    // UI placeholder: delete confirmation will be connected here.
    console.log("Delete specification:", item);
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-lg border bg-muted p-2">
            <Laptop className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Laptop Specifications
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage and organize technical specifications for laptop products.
            </p>
          </div>
        </div>

        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Specification
        </Button>
      </div>

      {/* Statistics */}
      <LaptopSpecificationStats
        total={total}
        complete={complete}
        incomplete={incomplete}
      />

      {/* Filters */}
      <LaptopSpecificationFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
      />

      {/* Table */}
      <LaptopSpecificationTable
        data={filteredData}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Details */}
      <LaptopSpecificationDetails
        item={selectedItem}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
    </div>
  );
}