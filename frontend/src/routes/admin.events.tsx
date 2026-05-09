import { createFileRoute, Link } from "@tanstack/react-router";
import { events, getOrganizer } from "@/data/mock";
import { StatusBadge } from "@/components/site/sections";

export const Route = createFileRoute("/admin/events")({ component: Page });

function Page() {
  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl md:text-3xl font-semibold">All events</h1>
      <div className="glass rounded-2xl divide-y divide-border overflow-hidden">
        {events.map(e => {
          const o = getOrganizer(e.organizerId);
          const kind = e.status === "published" ? "success" : e.status === "sold_out" ? "primary" : e.status === "cancelled" ? "destructive" : e.status === "draft" ? "muted" : "warning";
          return (
            <Link key={e.id} to="/events/$slug" params={{ slug: e.slug }} className="p-3.5 flex items-center gap-3 hover:bg-secondary/40 transition">
              <img src={e.image} className="h-12 w-12 rounded-lg object-cover" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{e.title}</div>
                <div className="text-[11px] text-muted-foreground truncate">{o?.name} · {e.city}</div>
              </div>
              <StatusBadge kind={kind as any} label={e.status.replace("_", " ")} />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
