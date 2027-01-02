"use client";

import { useTransition } from "react";
import {
  ArrowLeft,
  Calendar,
  KeyRound,
  Loader2,
  LogIn,
  Mail,
  Pencil,
  Phone,
  Shield,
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
import { Separator } from "@/components/ui/separator";
import type { CustomerDetail as CustomerDetailType } from "../types/customer.types";

interface CustomerDetailProps {
  customer: CustomerDetailType;
  onBack?: () => void;
  onEdit?: (customer: CustomerDetailType) => void;
  onToggleStatus?: (customer: CustomerDetailType) => void;
}

const getInitials = (first?: string | null, last?: string | null) =>
  `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || "U";

const fullName = (c: CustomerDetailType) =>
  [c.firstName, c.lastName].filter(Boolean).join(" ") || "Unnamed";

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
};

const formatCurrency = (value?: number) =>
  value == null
    ? "—"
    : new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: "USD",
      }).format(value);

export function CustomerDetail({
  customer,
  onBack,
  onEdit,
  onToggleStatus,
}: CustomerDetailProps) {
  const [isPending, startTransition] = useTransition();

  const name = fullName(customer);

  const handleToggleStatus = () => {
    startTransition(() => {
      onToggleStatus?.({
        ...customer,
        isActive: !customer.isActive,
      });
    });
  };

  return (
    <div className="space-y-6 px-4 py-2">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            aria-label="Back to customers"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{name}</h1>
            <p className="text-sm text-muted-foreground">#{customer.id}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => onEdit?.(customer)}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button
            variant={customer.isActive ? "destructive" : "default"}
            onClick={handleToggleStatus}
            disabled={isPending}
          >
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : customer.isActive ? (
              <UserX className="mr-2 h-4 w-4" />
            ) : (
              <UserCheck className="mr-2 h-4 w-4" />
            )}
            {customer.isActive ? "Deactivate" : "Activate"}
          </Button>
        </div>
      </div>

      {/* Profile + Contact */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardContent className="flex flex-col items-center gap-3 pt-6 text-center">
            <Avatar className="h-20 w-20">
              {customer.avatar ? (
                <AvatarImage
                  key={customer.avatar}
                  src={customer.avatar}
                  alt={name}
                />
              ) : null}
              <AvatarFallback className="text-xl font-medium">
                {getInitials(customer.firstName, customer.lastName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-semibold">{name}</div>
              <div className="text-sm text-muted-foreground">
                {customer.role?.name ?? "No role"}
              </div>
            </div>
            <Badge
              variant="outline"
              className={
                customer.isActive
                  ? "bg-emerald-500/15 text-emerald-700 border-emerald-500/20 dark:text-emerald-400"
                  : "bg-muted text-muted-foreground"
              }
            >
              {customer.isActive ? "Active" : "Inactive"}
            </Badge>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>How to reach this customer</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <InfoRow icon={Mail} label="Email" value={customer.email} />
            <Separator />
            <InfoRow icon={Phone} label="Phone" value={customer.phone} />
            <Separator />
            <InfoRow
              icon={Shield}
              label="Role"
              value={customer.role?.name ?? "—"}
            />
            <Separator />
            <InfoRow
              icon={KeyRound}
              label="Role ID"
              value={String(customer.roleId)}
            />
          </CardContent>
        </Card>
      </div>

      {/* Account + Stats */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <MetaRow label="Customer ID" value={`#${customer.id}`} />
            <MetaRow
              label="Role"
              value={
                <span className="inline-flex items-center gap-1">
                  <Shield className="h-3.5 w-3.5 text-muted-foreground" />
                  {customer.role?.name ?? "—"}
                </span>
              }
            />
            <MetaRow label="Joined" value={formatDate(customer.createdAt)} />
            <MetaRow
              label="Last Updated"
              value={formatDate(customer.updatedAt)}
            />
            <MetaRow
              label="Last Login"
              value={
                <span className="inline-flex items-center gap-1">
                  <LogIn className="h-3.5 w-3.5 text-muted-foreground" />
                  {formatDateTime(customer.lastLoginAt)}
                </span>
              }
            />
            <MetaRow
              label="Google ID"
              value={
                customer.googleId ? (
                  <span className="font-mono text-xs">{customer.googleId}</span>
                ) : (
                  <span className="text-muted-foreground">Not linked</span>
                )
              }
            />
          </CardContent>
        </Card>

        {customer.stats && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Activity</CardTitle>
              <CardDescription>Customer engagement summary</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Stat
                label="Total Orders"
                value={customer.stats.totalOrders ?? "—"}
              />
              <Stat
                label="Total Spent"
                value={formatCurrency(customer.stats.totalSpent)}
              />
              <Stat
                label="Last Order"
                value={
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    {formatDate(customer.stats.lastOrderAt)}
                  </span>
                }
              />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 text-muted-foreground" />
      <div className="min-w-0">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="truncate text-sm">{value || "—"}</div>
      </div>
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-lg border p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  );
}