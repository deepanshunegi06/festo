import { createFileRoute } from "@tanstack/react-router";
import { organizers } from "@/data/mock";
import { StatusBadge } from "@/components/site/sections";
import { Check, X } from "lucide-react";

export const Route = createFileRoute("/admin/organizers")({ component: Page });

function Page() {
  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl md:text-3xl font-semibold">Organizers</h1>
      <div className="glass rounded-2xl divide-y divide-border overflow-hidden">
        {organizers.map(o => (
          <div key={o.id} className="p-3.5 flex items-center gap-3">
            <img src={o.avatar} className="h-10 w-10 rounded-lg" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{o.name}</div>
              <div className="text-[11px] text-muted-foreground truncate">{o.email} · applied {o.appliedAt}</div>
            </div>
            <StatusBadge kind={o.status === "approved" ? "success" : o.status === "pending" ? "warning" : "destructive"} label={o.status} />
            {o.status === "pending" && (
              <div className="hidden sm:flex gap-1.5 ml-2">
                <button className="h-8 w-8 grid place-items-center rounded-full bg-success/20 text-success"><Check className="h-4 w-4" /></button>
                <button className="h-8 w-8 grid place-items-center rounded-full bg-destructive/20 text-destructive"><X className="h-4 w-4" /></button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
