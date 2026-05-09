import { createFileRoute, Link } from "@tanstack/react-router";
import { organizers, events } from "@/data/mock";

export const Route = createFileRoute("/admin/")({ component: Page });

function Page() {
  const stats = [
    { l: "Organizers", v: organizers.length },
    { l: "Pending approval", v: organizers.filter(o => o.status === "pending").length },
    { l: "Live events", v: events.filter(e => e.status === "published").length },
    { l: "Cancelled / sold out", v: events.filter(e => e.status === "cancelled" || e.status === "sold_out").length },
  ];
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl md:text-3xl font-semibold">Platform overview</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map(s => (
          <div key={s.l} className="glass rounded-2xl p-4">
            <div className="font-display text-2xl md:text-3xl font-semibold">{s.v}</div>
            <div className="text-xs text-muted-foreground mt-1">{s.l}</div>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <Link to="/admin/organizers" className="glass rounded-2xl p-5 hover:bg-secondary/40 transition">
          <div className="text-sm font-medium">Review pending organizers</div>
          <div className="text-xs text-muted-foreground mt-1">{organizers.filter(o => o.status === "pending").length} awaiting decision</div>
        </Link>
        <Link to="/admin/events" className="glass rounded-2xl p-5 hover:bg-secondary/40 transition">
          <div className="text-sm font-medium">Moderate events</div>
          <div className="text-xs text-muted-foreground mt-1">Hide, cancel, or feature events platform-wide.</div>
        </Link>
      </div>
    </div>
  );
}
