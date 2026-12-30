"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type Prefs = {
  productUpdates: boolean;
  orderAlerts: boolean;
  lowStock: boolean;
  weeklyReport: boolean;
  marketing: boolean;
  security: boolean;
};

const DEFAULT_PREFS: Prefs = {
  productUpdates: true,
  orderAlerts: true,
  lowStock: true,
  weeklyReport: false,
  marketing: false,
  security: true,
};

const ITEMS: Array<{
  key: keyof Prefs;
  label: string;
  description: string;
}> = [
  {
    key: "orderAlerts",
    label: "Order alerts",
    description: "Get notified when a new order is placed or updated.",
  },
  {
    key: "lowStock",
    label: "Low stock warnings",
    description: "Alert me when product inventory drops below threshold.",
  },
  {
    key: "security",
    label: "Security alerts",
    description: "Important notifications about sign-ins and account changes.",
  },
  {
    key: "productUpdates",
    label: "Product updates",
    description: "New features, improvements, and release notes.",
  },
  {
    key: "weeklyReport",
    label: "Weekly summary",
    description: "Receive a weekly digest of your store performance.",
  },
  {
    key: "marketing",
    label: "Marketing & tips",
    description: "Occasional tips, promotions, and product recommendations.",
  },
];

export function NotificationsForm() {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // await updateNotificationPreferences(prefs);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Email notifications</CardTitle>
          <CardDescription>
            Choose what you want to be notified about by email.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          {ITEMS.map((item, i) => (
            <div key={item.key}>
              <div className="flex items-center justify-between gap-4 py-4">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <Switch
                  checked={prefs[item.key]}
                  onCheckedChange={(checked) =>
                    setPrefs((p) => ({ ...p, [item.key]: checked }))
                  }
                  disabled={saving}
                />
              </div>
              {i < ITEMS.length - 1 && <Separator />}
            </div>
          ))}
        </CardContent>
        <CardFooter className="justify-end border-t bg-muted/30">
          <Button
            type="submit"
            className="h-10 bg-blue-600 hover:bg-blue-700"
            disabled={saving}
          >
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save preferences
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
