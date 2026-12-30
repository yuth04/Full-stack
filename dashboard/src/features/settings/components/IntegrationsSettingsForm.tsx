"use client";

import { useMemo, useState } from "react";
import {
  Blocks,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Loader2,
  MessageCircle,
  Search,
  Send,
  Sheet,
  SlidersHorizontal,
  Webhook,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toast";

type IntegrationCategory = "messaging" | "payments" | "productivity" | "automation";

type Integration = {
  id: string;
  name: string;
  description: string;
  category: IntegrationCategory;
  icon: React.ReactNode;
  connected: boolean;
  comingSoon?: boolean;
};

const INITIAL_INTEGRATIONS: Integration[] = [
  {
    id: "telegram",
    name: "Telegram",
    description: "Send order and low-stock alerts to your Telegram chats.",
    category: "messaging",
    icon: <Send className="h-5 w-5" />,
    connected: false,
  },
  {
    id: "whatsapp",
    name: "WhatsApp Business",
    description: "Notify customers and staff via WhatsApp templates.",
    category: "messaging",
    icon: <MessageCircle className="h-5 w-5" />,
    connected: false,
  },
  {
    id: "khqr",
    name: "KHQR / ABA PayWay",
    description: "Accept KHQR payments and sync settlement reports.",
    category: "payments",
    icon: <CreditCard className="h-5 w-5" />,
    connected: true,
  },
  {
    id: "google-sheets",
    name: "Google Sheets",
    description: "Auto-export daily sales and inventory rows to a sheet.",
    category: "productivity",
    icon: <Sheet className="h-5 w-5" />,
    connected: false,
  },
  {
    id: "webhooks",
    name: "Custom Webhooks",
    description: "POST order and inventory events to your own endpoints.",
    category: "automation",
    icon: <Webhook className="h-5 w-5" />,
    connected: false,
  },
  {
    id: "slack",
    name: "Slack",
    description: "Post store activity to a Slack channel.",
    category: "messaging",
    icon: <Blocks className="h-5 w-5" />,
    connected: false,
    comingSoon: true,
  },
];

const CATEGORY_LABELS: Record<IntegrationCategory | "all", string> = {
  all: "All",
  messaging: "Messaging",
  payments: "Payments",
  productivity: "Productivity",
  automation: "Automation",
};

export function IntegrationsSettingsForm() {
  const [integrations, setIntegrations] = useState<Integration[]>(
    INITIAL_INTEGRATIONS,
  );
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<IntegrationCategory | "all">("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return integrations.filter((item) => {
      const matchesCategory =
        category === "all" || item.category === category;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [category, integrations, query]);

  const connectedCount = integrations.filter((i) => i.connected).length;

  const handleToggle = async (integration: Integration) => {
    if (integration.comingSoon) return;

    const nextConnected = !integration.connected;
    setBusyId(integration.id);

    // Simulate API round-trip — replace with API call later
    await new Promise((r) => setTimeout(r, 500));

    setIntegrations((prev) =>
      prev.map((i) =>
        i.id === integration.id ? { ...i, connected: nextConnected } : i,
      ),
    );
    setBusyId(null);

    toast.add({
      type: "success",
      description: nextConnected
        ? `${integration.name} connected.`
        : `${integration.name} disconnected.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              <Blocks className="h-4 w-4 text-muted-foreground" />
              Connected apps
            </CardTitle>
            <CardDescription>
              Connect VENDO POS to the tools your business uses.
            </CardDescription>
          </div>
          <Badge variant="secondary">
            {connectedCount} connected
          </Badge>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Search + filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search integrations..."
                className="pl-10"
              />
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as IntegrationCategory | "all")
                }
                className="h-10 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {(Object.keys(CATEGORY_LABELS) as Array<
                  IntegrationCategory | "all"
                >).map((key) => (
                  <option key={key} value={key}>
                    {CATEGORY_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Separator />

          {/* Grid */}
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No integrations match your search.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map((integration) => {
                const busy = busyId === integration.id;
                const disabled = busy || integration.comingSoon;

                return (
                  <div
                    key={integration.id}
                    className={cn(
                      "flex flex-col rounded-xl border p-4 transition-colors",
                      integration.connected && "border-primary/40 bg-primary/5",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-lg",
                            integration.connected
                              ? "bg-primary/10 text-primary"
                              : "bg-muted text-muted-foreground",
                          )}
                        >
                          {integration.icon}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">
                            {integration.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {CATEGORY_LABELS[integration.category]}
                          </p>
                        </div>
                      </div>

                      {integration.comingSoon ? (
                        <Badge variant="outline">Coming soon</Badge>
                      ) : integration.connected ? (
                        <Badge variant="secondary">
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                          Connected
                        </Badge>
                      ) : (
                        <Badge variant="outline">Not connected</Badge>
                      )}
                    </div>

                    <p className="mt-3 flex-1 text-sm text-muted-foreground">
                      {integration.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={integration.connected ? "outline" : "default"}
                        className={
                          integration.connected
                            ? ""
                            : "bg-blue-600 hover:bg-blue-700"
                        }
                        disabled={disabled}
                        onClick={() => handleToggle(integration)}
                      >
                        {busy ? (
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                        ) : null}
                        {integration.comingSoon
                          ? "Coming soon"
                          : integration.connected
                            ? "Disconnect"
                            : "Connect"}
                      </Button>

                      {!integration.comingSoon && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="text-muted-foreground"
                        >
                          <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                          Docs
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Automation preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Automation preferences</CardTitle>
          <CardDescription>
            Control how connected integrations notify your team.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">Notify on new orders</p>
              <p className="text-xs text-muted-foreground">
                Send a message to connected messaging apps for each new order.
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">Notify on low stock</p>
              <p className="text-xs text-muted-foreground">
                Alert when product inventory drops below the threshold.
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">Daily summary</p>
              <p className="text-xs text-muted-foreground">
                Send a daily sales summary to connected apps.
              </p>
            </div>
            <Switch />
          </div>
        </CardContent>

        <CardFooter className="justify-end border-t bg-muted/30">
          <Button
            type="button"
            className="h-10 bg-blue-600 hover:bg-blue-700"
            onClick={() =>
              toast.add({
                type: "success",
                description: "Automation preferences saved.",
              })
            }
          >
            Save preferences
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}