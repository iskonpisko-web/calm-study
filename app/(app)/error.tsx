"use client";
import { Button, Card } from "@/components/ui";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <Card>
      <h1 className="text-xl font-semibold">This page hit a problem</h1>
      <p className="my-3 text-slate">Your saved work is still on this device. Reload this section to continue.</p>
      <Button onClick={reset}>Try again</Button>
    </Card>
  );
}
