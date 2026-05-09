import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { events, savedEvents } from "@/data/mock";
import { EventCard } from "@/components/site/EventCard";

export const Route = createFileRoute("/saved")({
  head: () => ({ meta: [{ title: "Saved events — Passport" }] }),
  component: Saved,
});

function Saved() {
  const list = events.filter(e => savedEvents.includes(e.slug));
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Bookmarks</p>
      <h1 className="mt-2 font-display text-3xl md:text-4xl font-semibold">Saved for later</h1>

      {list.length === 0 ? (
        <div className="mt-12 text-center py-20 glass rounded-3xl">
          <Heart className="mx-auto h-6 w-6 mb-3 text-muted-foreground" />
          <p>Tap the heart on any event to save it.</p>
          <Link to="/discover" className="inline-flex mt-5 rounded-full bg-gradient-primary text-primary-foreground px-5 py-2 text-sm">Browse</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((e, i) => <EventCard key={e.id} event={e} index={i} />)}
        </div>
      )}
    </div>
  );
}
