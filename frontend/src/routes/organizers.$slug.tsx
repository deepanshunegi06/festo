import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { Shield, Users, Calendar } from "lucide-react";
import { organizers, eventsByOrganizer } from "@/data/mock";
import { EventCard } from "@/components/site/EventCard";

export const Route = createFileRoute("/organizers/$slug")({
  loader: ({ params }) => {
    const o = organizers.find(x => x.slug === params.slug);
    if (!o) throw notFound();
    return { organizer: o };
  },
  head: ({ loaderData }) => ({ meta: [{ title: loaderData ? `${loaderData.organizer.name} — Passport` : "Organizer" }] }),
  component: OrgPage,
});

function OrgPage() {
  const { organizer } = Route.useLoaderData();
  const list = eventsByOrganizer(organizer.id).filter(e => e.status !== "draft");
  return (
    <div>
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-aurora opacity-40" />
        <div className="relative mx-auto max-w-7xl px-5 py-10 md:py-16 flex flex-col md:flex-row gap-5 md:gap-8 items-start">
          <img src={organizer.avatar} alt="" className="h-20 w-20 md:h-28 md:w-28 rounded-2xl border border-border" />
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-2xl md:text-5xl font-semibold">{organizer.name}</h1>
              {organizer.verified && <Shield className="h-4 w-4 md:h-5 md:w-5 text-accent" />}
            </div>
            <p className="mt-2 text-sm md:text-base text-muted-foreground max-w-2xl">{organizer.bio}</p>
            <div className="mt-3 flex gap-4 text-xs md:text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />{organizer.followers.toLocaleString()}</span>
              <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />{list.length} events</span>
            </div>
          </div>
          <button className="rounded-full bg-gradient-primary text-primary-foreground px-4 py-2 text-sm font-medium shadow-glow self-stretch md:self-start">Follow</button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-8 md:py-12">
        <h2 className="font-display text-xl md:text-2xl font-semibold mb-5">Upcoming events</h2>
        {list.length === 0 ? (
          <p className="text-sm text-muted-foreground">No events yet.</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
            {list.map((e, i) => <EventCard key={e.id} event={e} index={i} />)}
          </div>
        )}
      </section>
    </div>
  );
}
