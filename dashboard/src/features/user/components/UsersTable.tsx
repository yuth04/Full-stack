
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { User } from "../types/user.type";

interface UsersTableProps {
  users: User[];
  canAssignRole: boolean;
  currentUserId?: number;
  isLoadingRoles: boolean;
  isRolesError: boolean;
  onAssignRole: (user: User) => void;
}

export function UsersTable({
  users,
  canAssignRole,
  currentUserId,
  isLoadingRoles,
  isRolesError,
  onAssignRole,
}: UsersTableProps) {
  return (
    <div className="overflow-hidden rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            {canAssignRole && (
              <TableHead className="text-right">Actions</TableHead>
            )}
          </TableRow>
        </TableHeader>

        <TableBody>
          {users.length > 0 ? (
            users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">
                  {[user.firstName, user.lastName]
                    .filter(Boolean)
                    .join(" ") || "—"}
                </TableCell>

                <TableCell>{user.email}</TableCell>

                <TableCell>
                  {user.role?.name ?? "Unassigned"}
                </TableCell>

                <TableCell>
                  <Badge
                    variant={user.isActive ? "default" : "secondary"}
                  >
                    {user.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>

                {canAssignRole && (
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onAssignRole(user)}
                      disabled={
                        user.id === currentUserId ||
                        isLoadingRoles ||
                        isRolesError
                      }
                      title={
                        user.id === currentUserId
                          ? "You cannot change your own role."
                          : undefined
                      }
                    >
                      {user.id === currentUserId
                        ? "Your account"
                        : "Assign role"}
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={canAssignRole ? 5 : 4}
                className="h-24 text-center text-muted-foreground"
              >
                No users found on this page.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
