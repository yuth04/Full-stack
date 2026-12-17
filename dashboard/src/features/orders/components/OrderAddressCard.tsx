import { MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { OrderAddress } from "../types/order";

export function OrderAddressCard({ address }: { address: OrderAddress }) {
  const cityLine = [address.city, address.state, address.postalCode]
    .filter(Boolean)
    .join(", ");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <MapPin className="size-4" />
          {address.addressType === "billing" ? "Billing address" : "Shipping address"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 text-sm">
        <p className="font-medium">{address.recipientName}</p>
        {address.phone && <p>{address.phone}</p>}
        <p>{address.address}</p>
        {cityLine && <p>{cityLine}</p>}
        {address.country && <p>{address.country}</p>}
        {address.deliveryNotes && (
          <p className="pt-2 text-muted-foreground">
            Notes: {address.deliveryNotes}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
