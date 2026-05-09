import { createFileRoute } from "@tanstack/react-router";
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, CartesianGrid } from "recharts";
import { eventsByOrganizer, getOrganizerBySlug, salesTrendForOrganizer } from "@/data/mock";

export const Route = createFileRoute("/workspace/$org/analytics")({ component: Page });

function Page() {
  const { org } = Route.useParams();
  const o = getOrganizerBySlug(org)!;
  const trend = salesTrendForOrganizer(o.id);
  const events = eventsByOrganizer(o.id).filter(e => e.status !== "draft");
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl md:text-3xl font-semibold">Analytics</h1>
      <div className="glass rounded-2xl p-4 md:p-5">
        <h3 className="text-sm font-medium mb-3">Daily ticket sales</h3>
        <div className="h-64">
          <ResponsiveContainer>
            <BarChart data={trend}>
              <CartesianGrid stroke="oklch(1 0 0 / 0.05)" vertical={false} />
              <XAxis dataKey="d" stroke="oklch(0.7 0.02 280)" fontSize={11} />
              <Tooltip contentStyle={{ background: "oklch(0.16 0.02 280)", border: "1px solid oklch(1 0 0 / 0.08)", borderRadius: 12 }} />
              <Bar dataKey="sales" fill="oklch(0.72 0.22 320)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {events.map(e => (
          <div key={e.id} className="glass rounded-xl p-4">
            <div className="text-sm font-medium truncate">{e.title}</div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
              <div><div className="text-muted-foreground">Sold</div><div className="font-medium">{e.attendees.toLocaleString()}</div></div>
              <div><div className="text-muted-foreground">Rating</div><div className="font-medium">{e.rating || "—"}</div></div>
              <div><div className="text-muted-foreground">Status</div><div className="font-medium capitalize">{e.status.replace("_", " ")}</div></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
