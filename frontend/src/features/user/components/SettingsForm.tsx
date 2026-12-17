"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Bell,
  Lock,
  Trash2,
  Loader2,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "profile" | "preferences" | "security";

const TABS: { id: Tab; label: string; icon: typeof User }[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "preferences", label: "Preferences", icon: Bell },
  { id: "security", label: "Security", icon: Lock },
];

export function SettingsForm() {
  const [tab, setTab] = useState<Tab>("profile");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    // TODO: call your server action / API
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Settings sections"
        className="flex gap-1 overflow-x-auto rounded-lg border bg-card p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={cn(
                "relative flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId="settings-tab"
                  className="absolute inset-0 -z-10 rounded-md bg-primary/10"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon className="size-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {tab === "profile" && <ProfileSection />}
        {tab === "preferences" && <PreferencesSection />}
        {tab === "security" && <SecuritySection />}

        {/* Save bar */}
        {tab !== "security" && (
          <div className="flex items-center justify-end gap-3 border-t pt-4">
            {saved && (
              <span className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
                <Check className="size-4" /> Saved
              </span>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {saving && <Loader2 className="size-4 animate-spin" />}
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

/* ---------- Sections ---------- */

function ProfileSection() {
  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="mb-1 text-sm font-semibold">Profile information</h2>
      <p className="mb-5 text-xs text-muted-foreground">
        Update your name, email, and contact details.
      </p>

      <div className="mb-6 flex items-center gap-4">
        <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
          JD
        </div>
        <div className="space-y-1">
          <button
            type="button"
            className="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-accent"
          >
            Change photo
          </button>
          <p className="text-[11px] text-muted-foreground">JPG, PNG · max 2MB</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" icon={User} defaultValue="John Doe" />
        <Field
          label="Email"
          icon={Mail}
          type="email"
          defaultValue="john@example.com"
        />
        <Field
          label="Phone"
          icon={Phone}
          type="tel"
          defaultValue="+1 (555) 000-0000"
        />
        <Field label="Location" icon={User} defaultValue="New York, US" />
      </div>
    </section>
  );
}

function PreferencesSection() {
  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="mb-1 text-sm font-semibold">Preferences</h2>
      <p className="mb-5 text-xs text-muted-foreground">
        Choose how you want to be notified and how the app behaves.
      </p>

      <div className="space-y-1">
        <Toggle
          label="Order updates"
          description="Get notified when your order status changes."
          defaultChecked
        />
        <Toggle
          label="Promotions"
          description="Receive deals, discounts, and new arrivals."
          defaultChecked
        />
        <Toggle
          label="Newsletter"
          description="Weekly digest of trending products."
        />
        <Toggle
          label="Product back in stock"
          description="Alert me when wishlist items are available."
          defaultChecked
        />
      </div>
    </section>
  );
}

function SecuritySection() {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border bg-card p-5">
        <h2 className="mb-1 text-sm font-semibold">Change password</h2>
        <p className="mb-5 text-xs text-muted-foreground">
          Use a strong password you don't reuse elsewhere.
        </p>

        <div className="grid gap-4 sm:max-w-md">
          <Field label="Current password" type="password" placeholder="••••••••" />
          <Field label="New password" type="password" placeholder="••••••••" />
          <Field
            label="Confirm new password"
            type="password"
            placeholder="••••••••"
          />
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
          >
            Update password
          </button>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-5">
        <h2 className="mb-1 text-sm font-semibold">Two-factor authentication</h2>
        <p className="mb-4 text-xs text-muted-foreground">
          Add an extra layer of security to your account.
        </p>
        <div className="flex items-center justify-between rounded-lg border bg-background p-3">
          <div>
            <p className="text-sm font-medium">Authenticator app</p>
            <p className="text-xs text-muted-foreground">Not configured</p>
          </div>
          <button
            type="button"
            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Enable
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-destructive/30 bg-destructive/5 p-5">
        <h2 className="mb-1 text-sm font-semibold text-destructive">
          Danger zone
        </h2>
        <p className="mb-4 text-xs text-muted-foreground">
          Permanently delete your account and all associated data. This cannot be
          undone.
        </p>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
        >
          <Trash2 className="size-3.5" />
          Delete account
        </button>
      </section>
    </div>
  );
}

/* ---------- Primitives ---------- */

function Field({
  label,
  icon: Icon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: typeof User;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
        {label}
      </span>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        )}
        <input
          {...props}
          className={cn(
            "w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20",
            Icon && "pl-9",
          )}
        />
      </div>
    </label>
  );
}

function Toggle({
  label,
  description,
  defaultChecked,
}: {
  label: string;
  description: string;
  defaultChecked?: boolean;
}) {
  const [on, setOn] = useState(!!defaultChecked);
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg px-2 py-3 transition-colors hover:bg-accent/50">
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => setOn((v) => !v)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors",
          on ? "bg-primary" : "bg-muted",
        )}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className={cn(
            "absolute top-0.5 size-5 rounded-full bg-background shadow-sm",
            on ? "left-[22px]" : "left-0.5",
          )}
        />
      </button>
    </div>
  );
}