import { createFileRoute } from "@tanstack/react-router";
import { attendeesByOrganizer, getOrganizerBySlug, getEvent, eventsByOrganizer } from "@/data/mock";
import { useState } from "react";
import { Search, Check } from "lucide-react";
import { EmptyState } from "@/components/site/sections";
import { Users } from "lucide-react";

export const Route = createFileRoute("/workspace/$org/attendees")({ component: Page });

function Page() {
  const { org } = Route.useParams();
  const o = getOrganizerBySlug(org)!;
  const data = attendeesByOrganizer(o.id);
  const [q, setQ] = useState("");
  const filtered = data.filter(a => !q || a.name.toLowerCase().includes(q.toLowerCase()) || a.email.includes(q.toLowerCase()));
  if (data.length === 0) return <EmptyState icon={Users} title="No attendees yet" body="Once people register, they'll appear here." />;
  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl md:text-3xl font-semibold">Attendees</h1>
      <div className="glass rounded-xl flex items-center gap-2 px-3 py-2.5">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name or email" className="flex-1 bg-transparent outline-none text-sm" />
      </div>
      <div className="glass rounded-2xl divide-y divide-border overflow-hidden">
        {filtered.map(a => {
          const ev = eventsByOrganizer(o.id).find(e => e.id === a.eventId);
          return (
            <div key={a.id} className="p-3.5 flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-gradient-primary grid place-items-center text-xs font-medium">{a.name.split(" ").map(n => n[0]).join("")}</div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{a.name}</div>
                <div className="text-[11px] text-muted-foreground truncate">{a.email} · {ev?.title} · {a.tier}</div>
              </div>
              {a.checkedIn && <span className="text-[10px] text-success inline-flex items-center gap-1"><Check className="h-3 w-3" />In</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
