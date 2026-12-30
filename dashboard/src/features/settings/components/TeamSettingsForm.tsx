"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Clock,
  Copy,
  Crown,
  Loader2,
  Mail,
  Plus,
  Search,
  Shield,
  Trash2,
  UserCog,
  Users,
  X,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "@/components/ui/toast";

type RoleKey = "manager" | "cashier" | "staff" | "admin";

type Member = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
  role: RoleKey;
  status: "active" | "inactive";
  lastActive: string;
  current?: boolean;
};

type Invitation = {
  id: string;
  email: string;
  role: RoleKey;
  sentAt: string;
  expiresIn: string;
};

const ROLE_OPTIONS: Array<{ value: RoleKey; label: string }> = [
  { value: "admin", label: "Admin" },
  { value: "manager", label: "Manager" },
  { value: "cashier", label: "Cashier" },
  { value: "staff", label: "Staff" },
];

const ROLE_DESCRIPTIONS: Record<
  RoleKey,
  { label: string; description: string; icon: React.ReactNode }
> = {
  admin: {
    label: "Admin",
    description: "Full access including settings, billing, and users.",
    icon: <Crown className="h-4 w-4" />,
  },
  manager: {
    label: "Manager",
    description: "Manage products, inventory, orders, and reports.",
    icon: <Shield className="h-4 w-4" />,
  },
  cashier: {
    label: "Cashier",
    description: "Sell products via POS and view orders.",
    icon: <UserCog className="h-4 w-4" />,
  },
  staff: {
    label: "Staff",
    description: "Basic read access for products and inventory.",
    icon: <Users className="h-4 w-4" />,
  },
};

const INITIAL_MEMBERS: Member[] = [
  {
    id: "m1",
    firstName: "Super",
    lastName: "Administrator",
    email: "yuth.code@gmail.com",
    role: "admin",
    status: "active",
    lastActive: "Active now",
    current: true,
  },
  {
    id: "m2",
    firstName: "Nheung",
    lastName: "Phearakyuth",
    email: "lymorng200@gmail.com",
    role: "manager",
    status: "active",
    lastActive: "2 hours ago",
  },
  {
    id: "m3",
    firstName: "Sokha",
    lastName: "Chan",
    email: "sokha@vendo.com",
    role: "cashier",
    status: "active",
    lastActive: "Yesterday",
  },
  {
    id: "m4",
    firstName: "Dara",
    lastName: "Kim",
    email: "dara@vendo.com",
    role: "staff",
    status: "inactive",
    lastActive: "5 days ago",
  },
];

const INITIAL_INVITATIONS: Invitation[] = [
  {
    id: "i1",
    email: "new.hire@vendo.com",
    role: "cashier",
    sentAt: "Dec 29, 2026",
    expiresIn: "3 days",
  },
  {
    id: "i2",
    email: "accountant@vendo.com",
    role: "admin",
    sentAt: "Dec 28, 2026",
    expiresIn: "2 days",
  },
];

function getInitials(first?: string, last?: string) {
  return `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || "U";
}

export function TeamSettingsForm() {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [invitations, setInvitations] =
    useState<Invitation[]>(INITIAL_INVITATIONS);

  const [query, setQuery] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<RoleKey>("staff");
  const [inviting, setInviting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) => {
      const name = `${m.firstName} ${m.lastName}`.toLowerCase();
      return name.includes(q) || m.email.toLowerCase().includes(q);
    });
  }, [members, query]);

  const handleRoleChange = async (id: string, role: RoleKey) => {
    setBusyId(id);
    await new Promise((r) => setTimeout(r, 400));
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, role } : m)),
    );
    setBusyId(null);
    toast.add({
      type: "success",
      description: "Member role updated.",
    });
  };

  const handleRemove = async (id: string) => {
    setBusyId(id);
    await new Promise((r) => setTimeout(r, 400));
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setBusyId(null);
    toast.add({
      type: "success",
      description: "Member removed from the team.",
    });
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();

    const email = inviteEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.add({
        type: "error",
        description: "Please enter a valid email address.",
      });
      return;
    }

    if (members.some((m) => m.email.toLowerCase() === email)) {
      toast.add({
        type: "error",
        description: "This person is already a team member.",
      });
      return;
    }

    if (invitations.some((i) => i.email.toLowerCase() === email)) {
      toast.add({
        type: "error",
        description: "An invitation was already sent to this email.",
      });
      return;
    }

    setInviting(true);
    await new Promise((r) => setTimeout(r, 600));

    const newInvite: Invitation = {
      id: `i${Date.now()}`,
      email,
      role: inviteRole,
      sentAt: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      expiresIn: "7 days",
    };

    setInvitations((prev) => [newInvite, ...prev]);
    setInviteEmail("");
    setInviteRole("staff");
    setInviting(false);

    toast.add({
      type: "success",
      description: `Invitation sent to ${email}.`,
    });
  };

  const handleResend = async (id: string) => {
    setBusyId(id);
    await new Promise((r) => setTimeout(r, 400));
    setBusyId(null);
    toast.add({
      type: "success",
      description: "Invitation resent.",
    });
  };

  const handleCancelInvite = async (id: string) => {
    setBusyId(id);
    await new Promise((r) => setTimeout(r, 400));
    setInvitations((prev) => prev.filter((i) => i.id !== id));
    setBusyId(null);
    toast.add({
      type: "success",
      description: "Invitation cancelled.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Invite member */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-muted-foreground" />
            Invite a team member
          </CardTitle>
          <CardDescription>
            Send an invitation to join your VENDO POS workspace.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleInvite} className="grid gap-3 sm:grid-cols-[1fr_180px_auto]">
            <div className="space-y-2">
              <Label htmlFor="inviteEmail">Email address</Label>
              <Input
                id="inviteEmail"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="name@company.com"
                disabled={inviting}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="inviteRole">Role</Label>
              <Select
                value={inviteRole}
                onValueChange={(v) => setInviteRole(v as RoleKey)}
                disabled={inviting}
              >
                <SelectTrigger id="inviteRole">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                type="submit"
                className="h-10 w-full bg-blue-600 hover:bg-blue-700 sm:w-auto"
                disabled={inviting}
              >
                {inviting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Send invite
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Team members */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              Team members
            </CardTitle>
            <CardDescription>
              {members.length} member{members.length === 1 ? "" : "s"} in your
              workspace.
            </CardDescription>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search members..."
              className="pl-9"
            />
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {filteredMembers.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No members match your search.
            </p>
          ) : (
            filteredMembers.map((member) => {
              const busy = busyId === member.id;
              const displayName = `${member.firstName} ${member.lastName}`;
              const initials = getInitials(member.firstName, member.lastName);

              return (
                <div
                  key={member.id}
                  className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      {member.avatar ? (
                        <AvatarImage src={member.avatar} alt={displayName} />
                      ) : null}
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>

                    <div className="space-y-0.5">
                      <p className="text-sm font-medium">
                        {displayName}
                        {member.current && (
                          <Badge variant="secondary" className="ml-2">
                            You
                          </Badge>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {member.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        member.status === "active" ? "secondary" : "outline"
                      }
                    >
                      {member.status === "active" ? "Active" : "Inactive"}
                    </Badge>

                    <Select
                      value={member.role}
                      onValueChange={(v) =>
                        handleRoleChange(member.id, v as RoleKey)
                      }
                      disabled={busy || member.current}
                    >
                      <SelectTrigger className="h-9 w-[130px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLE_OPTIONS.map((r) => (
                          <SelectItem key={r.value} value={r.value}>
                            {r.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {!member.current && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground hover:text-destructive"
                        disabled={busy}
                        onClick={() => handleRemove(member.id)}
                      >
                        {busy ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Pending invitations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            Pending invitations
          </CardTitle>
          <CardDescription>
            Invitations waiting to be accepted.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-2">
          {invitations.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No pending invitations.
            </p>
          ) : (
            invitations.map((inv, i) => {
              const busy = busyId === inv.id;
              return (
                <div key={inv.id}>
                  <div className="flex flex-col gap-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium">{inv.email}</p>
                      <p className="text-xs text-muted-foreground">
                        {ROLE_DESCRIPTIONS[inv.role].label} · Sent {inv.sentAt} ·
                        Expires in {inv.expiresIn}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => handleResend(inv.id)}
                      >
                        {busy ? (
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Copy className="mr-1.5 h-3.5 w-3.5" />
                        )}
                        Resend
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground hover:text-destructive"
                        disabled={busy}
                        onClick={() => handleCancelInvite(inv.id)}
                      >
                        <X className="mr-1.5 h-3.5 w-3.5" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                  {i < invitations.length - 1 && <Separator />}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Role overview */}
      <Card>
        <CardHeader>
          <CardTitle>Roles</CardTitle>
          <CardDescription>
            What each role can access in VENDO POS.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(ROLE_DESCRIPTIONS) as RoleKey[]).map((key) => {
            const r = ROLE_DESCRIPTIONS[key];
            return (
              <div key={key} className="rounded-lg border p-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {r.icon}
                  </div>
                  <p className="text-sm font-semibold">{r.label}</p>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {r.description}
                </p>
              </div>
            );
          })}
        </CardContent>

        <CardFooter className="justify-between border-t bg-muted/30 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-green-600" />
            Roles are managed centrally in Roles &amp; Permissions
          </span>
        </CardFooter>
      </Card>
    </div>
  );
}