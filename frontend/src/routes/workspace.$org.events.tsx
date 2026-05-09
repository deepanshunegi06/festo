import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Calendar } from "lucide-react";
import { eventsByOrganizer, getOrganizerBySlug, formatDateShort } from "@/data/mock";
import { StatusBadge, EmptyState } from "@/components/site/sections";

export const Route = createFileRoute("/workspace/$org/events")({ component: Page });

function Page() {
  const { org } = Route.useParams();
  const o = getOrganizerBySlug(org)!;
  const list = eventsByOrganizer(o.id);
  const base = `/workspace/${o.slug}`;
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl md:text-3xl font-semibold">Events</h1>
        <Link to={`${base}/events/new`} className="inline-flex items-center gap-2 rounded-full bg-gradient-primary text-primary-foreground px-4 py-2 text-sm font-medium shadow-glow"><Plus className="h-4 w-4" /> New</Link>
      </div>
      {list.length === 0 ? (
        <EmptyState icon={Calendar} title="No events yet" body="Drafts and published events will appear here." action={{ label: "Create event", to: `${base}/events/new` }} />
      ) : (
        <div className="space-y-2">
          {list.map(e => {
            const d = formatDateShort(e.date);
            const kind = e.status === "published" ? "success" : e.status === "sold_out" ? "primary" : e.status === "cancelled" ? "destructive" : e.status === "draft" ? "muted" : "warning";
            return (
              <Link to="/events/$slug" params={{ slug: e.slug }} key={e.id} className="flex items-center gap-3 glass rounded-xl p-3 hover:bg-secondary/40 transition">
                <div className="rounded-lg glass-strong w-12 h-12 grid place-content-center text-center shrink-0">
                  <div className="font-display text-base font-semibold leading-none">{d.day}</div>
                  <div className="text-[9px] text-muted-foreground tracking-widest">{d.mon}</div>
                </div>
                <img src={e.image} className="h-12 w-12 rounded-lg object-cover hidden sm:block" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{e.title}</div>
                  <div className="text-[11px] text-muted-foreground truncate">{e.venue}</div>
                </div>
                <StatusBadge kind={kind as any} label={e.status.replace("_", " ")} />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
