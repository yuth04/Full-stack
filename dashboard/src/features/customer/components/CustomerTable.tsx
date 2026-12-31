"use client";

import { useRouter } from "next/navigation";
import {
  Search,
  MoreHorizontal,
  Mail,
  Phone,
  Eye,
  UserCheck,
  UserX,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Customer, CustomerStatus } from "../types/customer.types";

interface CustomerTableProps {
  customers: Customer[];
  totalCount: number;
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: "All" | CustomerStatus;
  onStatusChange: (value: "All" | CustomerStatus) => void;
  onToggleStatus: (customer: Customer) => void;
  updating?: boolean;
}

const getInitials = (first?: string | null, last?: string | null) =>
  `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || "U";

const fullName = (c: Customer) =>
  [c.firstName, c.lastName].filter(Boolean).join(" ") || "Unnamed";

const statusVariant = (active: boolean) =>
  active
    ? "bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 border-emerald-500/20 dark:text-emerald-400"
    : "bg-muted text-muted-foreground hover:bg-muted/80";

export function CustomerTable({
  customers,
  totalCount,
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  onToggleStatus,
  updating,
}: CustomerTableProps) {
  const router = useRouter();

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Customer Directory</CardTitle>
            <CardDescription>
              Showing {customers.length} of {totalCount} customers
            </CardDescription>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search name or email..."
                className="pl-8"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>

            <Tabs
              value={statusFilter}
              onValueChange={(value) =>
                onStatusChange(value as "All" | CustomerStatus)
              }
            >
              <TabsList>
                <TabsTrigger value="All">All</TabsTrigger>
                <TabsTrigger value="Active">Active</TabsTrigger>
                <TabsTrigger value="Inactive">Inactive</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead className="hidden md:table-cell">Contact</TableHead>
                <TableHead className="hidden lg:table-cell">Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden lg:table-cell">Joined</TableHead>
                <TableHead className="w-[50px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No customers found. Try adjusting your search or filter.
                  </TableCell>
                </TableRow>
              ) : (
                customers.map((customer) => {
                  const name = fullName(customer);
                  return (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            {customer.avatar ? (
                              <AvatarImage
                                key={customer.avatar}
                                src={customer.avatar}
                                alt={name}
                              />
                            ) : null}
                            <AvatarFallback className="text-xs font-medium">
                              {getInitials(
                                customer.firstName,
                                customer.lastName,
                              )}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{name}</div>
                            <div className="text-xs text-muted-foreground">
                              #{customer.id}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="hidden md:table-cell">
                        <div className="flex flex-col gap-0.5 text-sm">
                          <span className="flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                            {customer.email}
                          </span>
                          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            {customer.phone || "—"}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="hidden capitalize lg:table-cell">
                        {customer.role?.name ?? "—"}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={statusVariant(customer.isActive)}
                        >
                          {customer.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>

                      <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                        {customer.createdAt}
                      </TableCell>

                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                className="h-8 w-8 p-0"
                              />
                            }
                          >
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={() =>
                                router.push(`/customers/${customer.id}`)
                              }
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              disabled={updating}
                              onClick={() => onToggleStatus(customer)}
                            >
                              {customer.isActive ? (
                                <>
                                  <UserX className="mr-2 h-4 w-4" />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <UserCheck className="mr-2 h-4 w-4" />
                                  Activate
                                </>
                              )}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}