"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function DangerZoneCard() {
  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle className="text-destructive">Danger zone</CardTitle>
        <CardDescription>
          Permanently delete your account and all associated data.
        </CardDescription>
      </CardHeader>
      <CardFooter className="justify-end border-t bg-destructive/5">
        <Button variant="destructive" className="h-10" type="button">
          Delete account
        </Button>
      </CardFooter>
    </Card>
  );
}