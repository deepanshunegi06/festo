import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/site/sections";
import { Flag } from "lucide-react";

export const Route = createFileRoute("/admin/reports")({ component: Page });

function Page() {
  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl md:text-3xl font-semibold">Reports</h1>
      <EmptyState icon={Flag} title="No open reports" body="User-submitted reports will appear here for review." />
    </div>
  );
}
