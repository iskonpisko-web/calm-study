"use client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { loadDemoStudent } from "@/lib/storage/demo-student";

export function DemoButton({ label = "Try the demo student", variant = "primary" }: { label?: string; variant?: "primary" | "outline" }) {
  const router = useRouter();
  return (
    <Button
      size="lg"
      variant={variant}
      onClick={() => {
        loadDemoStudent();
        router.push("/dashboard");
      }}
    >
      {label}
    </Button>
  );
}
