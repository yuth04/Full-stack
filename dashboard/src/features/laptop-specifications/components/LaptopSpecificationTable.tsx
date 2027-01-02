"use client";

import { MoreHorizontal, Eye, Pencil, Trash2 } from "lucide-react";

import type { LaptopSpecification } from "../types/laptopSpecification.types";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
  data: LaptopSpecification[];
  onView: (item: LaptopSpecification) => void;
  onEdit: (item: LaptopSpecification) => void;
  onDelete: (item: LaptopSpecification) => void;
}

export function LaptopSpecificationTable({
  data,
  onView,
  onEdit,
  onDelete,
}: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          Laptop Specifications
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Manage technical specifications for your laptop products.
        </p>
      </CardHeader>

      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Laptop</TableHead>
                <TableHead>Processor</TableHead>
                <TableHead>RAM</TableHead>
                <TableHead>Storage</TableHead>
                <TableHead>GPU</TableHead>
                <TableHead>Display</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="h-32 text-center text-muted-foreground"
                  >
                    No laptop specifications found.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="font-medium">{item.productName}</div>
                      <div className="text-xs text-muted-foreground">
                        {item.brand}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="font-medium">{item.processor}</div>
                      <div className="text-xs text-muted-foreground">
                        {item.generation}
                      </div>
                    </TableCell>

                    <TableCell>{item.ram}</TableCell>
                    <TableCell>{item.storage}</TableCell>
                    <TableCell>{item.gpu}</TableCell>
                    <TableCell>
                      <div>{item.displaySize}</div>
                      <div className="text-xs text-muted-foreground">
                        {item.refreshRate}
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={
                          item.status === "Complete"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {item.status}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger >
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onView(item)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View details
                          </DropdownMenuItem>

                          <DropdownMenuItem onClick={() => onEdit(item)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => onDelete(item)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}