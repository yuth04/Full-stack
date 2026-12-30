"use client";

import { useEffect, useRef, useState } from "react";
import { Building2, Camera, Loader2, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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

const CURRENCIES = [
  { value: "USD", label: "USD — US Dollar ($)" },
  { value: "KHR", label: "KHR — Cambodian Riel (៛)" },
];

const TIMEZONES = [
  { value: "Asia/Phnom_Penh", label: "(GMT+7) Phnom Penh" },
  { value: "Asia/Bangkok", label: "(GMT+7) Bangkok" },
  { value: "Asia/Singapore", label: "(GMT+8) Singapore" },
  { value: "UTC", label: "(GMT+0) UTC" },
];

const DEFAULT_STORE = {
  name: "VENDO POS",
  legalName: "Vendo Co., Ltd.",
  email: "contact@vendo.com",
  phone: "+855 86 721 976",
  address: "Phnom Penh, Cambodia",
  city: "Phnom Penh",
  country: "Cambodia",
  currency: "USD",
  timezone: "Asia/Phnom_Penh",
  taxRate: 10,
  taxIncluded: true,
  receiptHeader: "Thank you for shopping with us!",
  receiptFooter: "Goods sold are non-refundable.",
  invoicePrefix: "INV-",
};

export function StoreSettingsForm() {
  const fileRef = useRef<HTMLInputElement>(null);

  const [store, setStore] = useState(DEFAULT_STORE);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const update = <K extends keyof typeof store>(
    key: K,
    value: (typeof store)[K],
  ) => setStore((s) => ({ ...s, [key]: value }));

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setLogoPreview(url);
  };

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    // Simulate save; replace with API call later.
    await new Promise((r) => setTimeout(r, 600));
    setSaving(false);
    toast.add({
      type: "success",
      description: "Store settings saved.",
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Store identity */}
      <Card>
        <CardHeader>
          <CardTitle>Store information</CardTitle>
          <CardDescription>
            Basic details shown on receipts and invoices.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Logo */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl border bg-muted">
                {logoPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoPreview}
                    alt="Store logo"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Building2 className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm hover:text-foreground"
                aria-label="Upload store logo"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoChange}
              />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium">Store logo</p>
              <p className="text-xs text-muted-foreground">
                Square image recommended. PNG or JPG, max 2MB.
              </p>
            </div>
          </div>

          <Separator />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="storeName">Store name</Label>
              <Input
                id="storeName"
                value={store.name}
                onChange={(e) => update("name", e.target.value)}
                disabled={saving}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="legalName">Legal name</Label>
              <Input
                id="legalName"
                value={store.legalName}
                onChange={(e) => update("legalName", e.target.value)}
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="storeEmail">Email</Label>
              <Input
                id="storeEmail"
                type="email"
                value={store.email}
                onChange={(e) => update("email", e.target.value)}
                disabled={saving}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="storePhone">Phone</Label>
              <Input
                id="storePhone"
                value={store.phone}
                onChange={(e) => update("phone", e.target.value)}
                disabled={saving}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="storeAddress">Address</Label>
              <Input
                id="storeAddress"
                value={store.address}
                onChange={(e) => update("address", e.target.value)}
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="storeCity">City</Label>
              <Input
                id="storeCity"
                value={store.city}
                onChange={(e) => update("city", e.target.value)}
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="storeCountry">Country</Label>
              <Input
                id="storeCountry"
                value={store.country}
                onChange={(e) => update("country", e.target.value)}
                disabled={saving}
              />
            </div>
          </div>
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
                Save changes
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {/* Regional & tax */}
      <Card>
        <CardHeader>
          <CardTitle>Regional &amp; tax</CardTitle>
          <CardDescription>
            Currency, timezone, and tax calculation used across the POS.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select
                value={store.currency}
                onValueChange={(v) => update("currency", v ?? "USD")}
                disabled={saving}
              >
                <SelectTrigger id="currency">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Select
                value={store.timezone}
                onValueChange={(v) =>
                  update("timezone", v ?? "Asia/Phnom_Penh")
                }
                disabled={saving}
              >
                <SelectTrigger id="timezone">
                  <SelectValue placeholder="Select timezone" />
                </SelectTrigger>
                <SelectContent>
                  {TIMEZONES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="taxRate">Tax rate (%)</Label>
              <Input
                id="taxRate"
                type="number"
                min={0}
                max={100}
                step="0.01"
                value={store.taxRate}
                onChange={(e) => update("taxRate", Number(e.target.value))}
                disabled={saving}
              />
            </div>

            <div className="flex items-end">
              <div className="flex w-full items-center justify-between rounded-lg border px-4 py-2.5">
                <div>
                  <p className="text-sm font-medium">Tax included in price</p>
                  <p className="text-xs text-muted-foreground">
                    Show prices with tax already applied.
                  </p>
                </div>
                <Switch
                  checked={store.taxIncluded}
                  onCheckedChange={(v) => update("taxIncluded", v)}
                  disabled={saving}
                />
              </div>
            </div>
          </div>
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
                Save changes
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {/* Receipt */}
      <Card>
        <CardHeader>
          <CardTitle>Receipt &amp; invoice</CardTitle>
          <CardDescription>
            Customize the text shown on printed receipts.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="invoicePrefix">Invoice prefix</Label>
            <Input
              id="invoicePrefix"
              value={store.invoicePrefix}
              onChange={(e) => update("invoicePrefix", e.target.value)}
              disabled={saving}
              placeholder="INV-"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="receiptHeader">Receipt header</Label>
            <Textarea
              id="receiptHeader"
              rows={2}
              value={store.receiptHeader}
              onChange={(e) => update("receiptHeader", e.target.value)}
              disabled={saving}
              placeholder="e.g. Welcome to our store!"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="receiptFooter">Receipt footer</Label>
            <Textarea
              id="receiptFooter"
              rows={2}
              value={store.receiptFooter}
              onChange={(e) => update("receiptFooter", e.target.value)}
              disabled={saving}
              placeholder="e.g. Thank you for your purchase!"
            />
          </div>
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
                Save changes
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
