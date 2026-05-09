import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Search, X } from "lucide-react";
import { events } from "@/data/mock";
import { EventCard } from "@/components/site/EventCard";

export const Route = createFileRoute("/search")({
  head: () => ({ meta: [{ title: "Search — Passport" }] }),
  component: SearchPage,
});

const trends = ["Mood Indigo", "Hackathon", "Comedy night", "Bengaluru", "Holi", "VIP"];

function SearchPage() {
  const [q, setQ] = useState("");
  const results = useMemo(() => !q ? [] :
    events.filter(e =>
      e.title.toLowerCase().includes(q.toLowerCase()) ||
      e.city.toLowerCase().includes(q.toLowerCase()) ||
      e.tags.some(t => t.toLowerCase().includes(q.toLowerCase()))
    ), [q]);

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="glass-strong rounded-2xl p-2 flex items-center gap-2">
        <Search className="h-5 w-5 ml-3 text-muted-foreground" />
        <input autoFocus value={q} onChange={e => setQ(e.target.value)}
          placeholder="Search events, artists, organizers, cities…"
          className="flex-1 bg-transparent outline-none text-base py-3" />
        {q && <button onClick={() => setQ("")} className="h-8 w-8 grid place-items-center rounded-full hover:bg-secondary"><X className="h-4 w-4" /></button>}
      </div>

      {!q && (
        <div className="mt-8">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Trending searches</p>
          <div className="flex flex-wrap gap-2">
            {trends.map(t => (
              <button key={t} onClick={() => setQ(t)} className="glass rounded-full px-4 py-1.5 text-sm hover:border-primary/40">{t}</button>
            ))}
          </div>
        </div>
      )}

      {q && (
        <div className="mt-8">
          <p className="text-sm text-muted-foreground mb-4">{results.length} results for "{q}"</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {results.map((e, i) => <EventCard key={e.id} event={e} index={i} />)}
          </div>
        </div>
      )}
    </div>
  );
}
