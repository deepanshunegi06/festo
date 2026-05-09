import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, TrendingUp, Ticket, IndianRupee, Eye, CalendarPlus, Calendar } from "lucide-react";
import { ResponsiveContainer, Area, AreaChart, XAxis, Tooltip } from "recharts";
import { eventsByOrganizer, salesTrendForOrganizer, revenueForOrganizer, getOrganizerBySlug } from "@/data/mock";
import { motion } from "framer-motion";
import { EmptyState } from "@/components/site/sections";

export const Route = createFileRoute("/workspace/$org/")({
  component: Dashboard,
});

function Dashboard() {
  const { org } = Route.useParams();
  const o = getOrganizerBySlug(org);
  if (!o) return null;
  const list = eventsByOrganizer(o.id);
  const trend = salesTrendForOrganizer(o.id);
  const revenue = revenueForOrganizer(o.id);
  const base = `/workspace/${o.slug}`;
  const published = list.filter(e => e.status === "published" || e.status === "sold_out");

  if (published.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-[10px] md:text-xs uppercase tracking-[0.18em] text-muted-foreground">Welcome, {o.name}</p>
          <h1 className="font-display text-2xl md:text-4xl font-semibold mt-1">Let's launch your first event</h1>
        </div>
        <EmptyState icon={Calendar} title="No events yet" body="Create your first event to start selling tickets and managing attendees." action={{ label: "Create event", to: `${base}/events/new` }} />
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <p className="text-[10px] md:text-xs uppercase tracking-[0.18em] text-muted-foreground">Welcome, {o.name}</p>
          <h1 className="font-display text-2xl md:text-4xl font-semibold mt-1">Today's pulse</h1>
        </div>
        <Link to={`${base}/events/new`} className="inline-flex items-center gap-2 rounded-full bg-gradient-primary text-primary-foreground px-4 py-2 text-sm font-medium shadow-glow">
          <CalendarPlus className="h-4 w-4" /> New event
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {[
          { l: "Revenue (30d)", v: `₹${(revenue / 100000).toFixed(1)}L`, d: "+18.4%", icon: IndianRupee },
          { l: "Tickets sold", v: list.reduce((s, e) => s + e.attendees, 0).toLocaleString(), d: "+9.1%", icon: Ticket },
          { l: "Page views", v: "284k", d: "+42%", icon: Eye },
          { l: "Conversion", v: "6.8%", d: "+1.2pp", icon: TrendingUp },
        ].map((s, i) => (
          <motion.div key={s.l} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass rounded-2xl p-4 md:p-5">
            <div className="flex items-center justify-between">
              <s.icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-[10px] text-success inline-flex items-center gap-0.5">{s.d}<ArrowUpRight className="h-3 w-3" /></span>
            </div>
            <div className="mt-3 font-display text-xl md:text-2xl font-semibold">{s.v}</div>
            <div className="text-[11px] md:text-xs text-muted-foreground">{s.l}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass rounded-2xl p-4 md:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-sm md:text-base">Sales — last 14 days</h3>
            <span className="text-[11px] text-muted-foreground">Live</span>
          </div>
          <div className="h-52 md:h-64">
            <ResponsiveContainer>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="grd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.72 0.22 320)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="oklch(0.72 0.22 320)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="d" hide />
                <Tooltip contentStyle={{ background: "oklch(0.16 0.02 280)", border: "1px solid oklch(1 0 0 / 0.08)", borderRadius: 12 }} />
                <Area type="monotone" dataKey="sales" stroke="oklch(0.72 0.22 320)" fill="url(#grd)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-4 md:p-5">
          <h3 className="font-medium mb-3 text-sm md:text-base">Top events</h3>
          <div className="space-y-3">
            {published.slice(0, 4).map((e, i) => (
              <Link to="/events/$slug" params={{ slug: e.slug }} key={e.id} className="flex items-center gap-3 hover:bg-secondary/40 rounded-lg p-1.5 -m-1.5 transition">
                <div className="text-xs text-muted-foreground w-4">#{i + 1}</div>
                <img src={e.image} className="h-10 w-10 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{e.title}</div>
                  <div className="h-1 mt-1.5 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full bg-gradient-primary" style={{ width: `${90 - i * 18}%` }} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
