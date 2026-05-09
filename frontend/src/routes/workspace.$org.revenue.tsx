import { createFileRoute } from "@tanstack/react-router";
import { eventsByOrganizer, getOrganizerBySlug, revenueForOrganizer } from "@/data/mock";

export const Route = createFileRoute("/workspace/$org/revenue")({ component: Page });

function Page() {
  const { org } = Route.useParams();
  const o = getOrganizerBySlug(org)!;
  const list = eventsByOrganizer(o.id).filter(e => e.status !== "draft");
  const total = revenueForOrganizer(o.id);
  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl md:text-3xl font-semibold">Revenue</h1>
      <div className="glass rounded-2xl p-5">
        <div className="text-xs text-muted-foreground uppercase tracking-wider">Lifetime gross</div>
        <div className="font-display text-3xl md:text-5xl font-semibold mt-1">₹{(total / 100000).toFixed(1)}L</div>
      </div>
      <div className="space-y-2">
        {list.map(e => (
          <div key={e.id} className="glass rounded-xl p-3.5 flex items-center gap-3">
            <img src={e.image} className="h-10 w-10 rounded-lg object-cover" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{e.title}</div>
              <div className="text-[11px] text-muted-foreground">{e.attendees.toLocaleString()} tickets · {e.priceFrom === 0 ? "Free" : `₹${e.priceFrom}+`}</div>
            </div>
            <div className="font-medium text-sm">₹{((e.priceFrom * Math.max(50, e.attendees / 10)) / 100000).toFixed(1)}L</div>
          </div>
        ))}
      </div>
    </div>
  );
}
