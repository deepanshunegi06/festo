import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { events, categories, cities, type Category } from "@/data/mock";
import { EventCard } from "@/components/site/EventCard";
import { EmptyState } from "@/components/site/sections";
import { cn } from "@/lib/utils";
import { z } from "zod";

const searchSchema = z.object({
  cat: z.string().optional(),
  city: z.string().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/discover")({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "Discover events — Passport" }] }),
  component: Discover,
});

function Discover() {
  const sp = Route.useSearch();
  const [q, setQ] = useState(sp.q ?? "");
  const [cat, setCat] = useState<string | null>(sp.cat ?? null);
  const [city, setCity] = useState<string | null>(sp.city ?? null);

  const filtered = useMemo(() => events.filter(e =>
    e.status === "published" || e.status === "sold_out"
  ).filter(e =>
    (!q || e.title.toLowerCase().includes(q.toLowerCase()) || e.tags.some(t => t.toLowerCase().includes(q.toLowerCase()))) &&
    (!cat || e.category === cat as Category) &&
    (!city || e.city === city)
  ), [q, cat, city]);

  return (
    <div className="relative">
      <section className="relative px-5 pt-6 pb-3 md:pt-12 md:pb-6">
        <h1 className="font-display text-2xl md:text-5xl font-semibold tracking-tight">Discover</h1>
        <p className="text-xs md:text-base text-muted-foreground mt-1">Every event, one search away.</p>

        <div className="mt-4 glass-strong rounded-2xl flex items-center gap-2 px-3 py-2.5">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search events, tags…"
            className="flex-1 bg-transparent outline-none text-sm" />
          {(q || cat || city) && (
            <button onClick={() => { setQ(""); setCat(null); setCity(null); }} className="text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {/* Sticky filters */}
      <div className="sticky top-[57px] md:top-[60px] z-20 bg-background/85 backdrop-blur-xl border-b border-border">
        <div className="px-5 py-2.5 flex gap-2 overflow-x-auto scrollbar-hide">
          <button onClick={() => setCat(null)} className={cn("shrink-0 px-3 py-1.5 rounded-full text-xs border transition", !cat ? "bg-foreground text-background border-foreground" : "border-border text-muted-foreground")}>All</button>
          {categories.map(c => (
            <button key={c.name} onClick={() => setCat(cat === c.name ? null : c.name)}
              className={cn("shrink-0 px-3 py-1.5 rounded-full text-xs border transition inline-flex items-center gap-1", cat === c.name ? "bg-foreground text-background border-foreground" : "border-border text-muted-foreground")}>
              <span>{c.emoji}</span>{c.name}
            </button>
          ))}
        </div>
        <div className="px-5 pb-2.5 flex gap-2 overflow-x-auto scrollbar-hide">
          {cities.map(c => (
            <button key={c} onClick={() => setCity(city === c ? null : c)}
              className={cn("shrink-0 px-2.5 py-1 rounded-full text-[11px] transition", city === c ? "bg-primary/20 text-primary border border-primary/40" : "text-muted-foreground")}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <section className="px-5 py-5">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs md:text-sm text-muted-foreground">{filtered.length} events</p>
          <button className="inline-flex items-center gap-1.5 text-[11px] glass rounded-full px-2.5 py-1.5">
            <SlidersHorizontal className="h-3 w-3" /> Trending
          </button>
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={Search} title="No events match" body="Try a different filter or city." action={{ label: "Clear filters", to: "/discover" }} />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-5">
            {filtered.map((e, i) => <EventCard key={e.id} event={e} index={i} />)}
          </div>
        )}
      </section>
    </div>
  );
}
