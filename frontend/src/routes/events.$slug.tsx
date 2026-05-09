import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Calendar, MapPin, Users, Star, Heart, Share2, Shield, Clock, Lock, GraduationCap, AlertTriangle, ChevronRight, Sparkles } from "lucide-react";
import { events, getEvent, getOrganizer, formatDate, formatINR } from "@/data/mock";
import { EventCard } from "@/components/site/EventCard";
import { StatusBadge } from "@/components/site/sections";
import { useState } from "react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/events/$slug")({
  loader: ({ params }) => {
    const event = getEvent(params.slug);
    if (!event) throw notFound();
    return { event };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [
      { title: `${loaderData.event.title} — Passport` },
      { name: "description", content: loaderData.event.tagline },
      { property: "og:image", content: loaderData.event.image },
    ] : [],
  }),
  component: EventDetail,
  notFoundComponent: () => (
    <div className="min-h-screen grid place-items-center px-5 text-center">
      <div>
        <h1 className="font-display text-2xl">Event not found</h1>
        <Link to="/discover" className="mt-4 inline-flex rounded-full bg-gradient-primary text-primary-foreground px-5 py-2 text-sm">Browse events</Link>
      </div>
    </div>
  ),
});

function EventDetail() {
  const { event } = Route.useLoaderData();
  const organizer = getOrganizer(event.organizerId);
  const related = events.filter(e => e.id !== event.id && e.category === event.category && e.status === "published").slice(0, 3);
  const [tier, setTier] = useState(event.tiers[0].id);

  const isFree = event.priceFrom === 0;
  const soldOut = event.status === "sold_out";
  const cancelled = event.status === "cancelled";
  const ctaLabel = cancelled ? "Event cancelled"
    : soldOut ? "Sold out"
    : event.inviteOnly ? "Request invite"
    : event.approvalRequired ? "Apply to register"
    : isFree ? "Register free" : "Get tickets";

  const ctaDisabled = cancelled || soldOut;

  return (
    <div className="pb-32 md:pb-8">
      {/* HERO */}
      <section className="relative">
        <div className="relative aspect-[4/5] md:aspect-[16/7] overflow-hidden">
          <img src={event.image} alt={event.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/10" />
          <div className="absolute top-3 right-3 flex gap-1.5">
            <button className="h-9 w-9 grid place-items-center rounded-full glass-strong"><Heart className="h-4 w-4" /></button>
            <button className="h-9 w-9 grid place-items-center rounded-full glass-strong"><Share2 className="h-4 w-4" /></button>
          </div>
        </div>

        <div className="px-5 -mt-32 md:-mt-48 relative">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex flex-wrap items-center gap-1.5 mb-3">
              <span className="px-2.5 py-1 rounded-full text-[11px] glass-strong">{event.category}</span>
              {event.trending && <StatusBadge kind="primary" label="Trending" />}
              {event.inviteOnly && <StatusBadge kind="muted" label="Invite only" />}
              {event.collegeOnly && <StatusBadge kind="muted" label="College only" />}
              {event.approvalRequired && <StatusBadge kind="warning" label="Approval needed" />}
              {soldOut && <StatusBadge kind="destructive" label="Sold out" />}
              {cancelled && <StatusBadge kind="destructive" label="Cancelled" />}
            </div>
            <h1 className="font-display text-3xl md:text-6xl font-semibold tracking-tight max-w-4xl">{event.title}</h1>
            <p className="mt-2 text-sm md:text-lg text-muted-foreground max-w-2xl">{event.tagline}</p>
          </motion.div>
        </div>
      </section>

      <section className="px-5 mt-6 md:mt-10 mx-auto max-w-7xl grid lg:grid-cols-3 gap-6 lg:gap-10">
        <div className="lg:col-span-2 space-y-7 md:space-y-10">
          {cancelled && (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 flex gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <div className="font-medium text-sm">This event has been cancelled</div>
                <div className="text-xs text-muted-foreground mt-0.5">All ticket holders have been refunded automatically.</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3">
            {[
              { icon: Calendar, label: "Date", val: formatDate(event.date) },
              { icon: MapPin, label: "Venue", val: `${event.venue}, ${event.city}` },
              { icon: Users, label: "Attendees", val: event.attendees.toLocaleString() },
              { icon: Star, label: "Rating", val: event.rating ? `${event.rating} / 5` : "—" },
            ].map(({ icon: Icon, label, val }) => (
              <div key={label} className="glass rounded-xl p-3 md:p-4">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1.5">{label}</div>
                <div className="text-xs md:text-sm font-medium mt-0.5 line-clamp-1">{val}</div>
              </div>
            ))}
          </div>

          <div>
            <h2 className="font-display text-xl md:text-2xl font-semibold mb-2 md:mb-3">About</h2>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">{event.description}</p>
          </div>

          {event.collegeOnly && (
            <div className="rounded-2xl glass p-4 flex items-start gap-3">
              <GraduationCap className="h-5 w-5 text-accent mt-0.5" />
              <div>
                <div className="text-sm font-medium">College-only event</div>
                <div className="text-xs text-muted-foreground mt-0.5">A verified college email is required to register.</div>
              </div>
            </div>
          )}

          {organizer && (
            <Link to="/organizers/$slug" params={{ slug: organizer.slug }} className="block">
              <div className="glass rounded-2xl p-4 flex items-center gap-3 hover:bg-secondary/40 transition">
                <img src={organizer.avatar} alt={organizer.name} className="h-12 w-12 rounded-xl" />
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Hosted by</div>
                  <div className="text-sm font-medium flex items-center gap-1.5 truncate">
                    {organizer.name}{organizer.verified && <Shield className="h-3.5 w-3.5 text-accent shrink-0" />}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">{organizer.followers.toLocaleString()} followers</div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </Link>
          )}

          {/* Tier list — visible on mobile inline (desktop also has aside) */}
          <div className="lg:hidden">
            <h2 className="font-display text-xl font-semibold mb-3">Tickets</h2>
            <TierPicker event={event} tier={tier} setTier={setTier} disabled={ctaDisabled} />
          </div>
        </div>

        {/* Desktop sticky purchase */}
        <aside className="hidden lg:block lg:sticky lg:top-24 self-start">
          <div className="glass-strong rounded-2xl p-5 shadow-elevated">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground">Starting from</div>
                <div className="font-display text-3xl font-semibold">{formatINR(event.priceFrom)}</div>
              </div>
            </div>
            <div className="mt-5">
              <TierPicker event={event} tier={tier} setTier={setTier} disabled={ctaDisabled} />
            </div>
            <Link to="/checkout/$slug" params={{ slug: event.slug }} disabled={ctaDisabled as any}
              className={cn("mt-5 block w-full text-center rounded-xl py-3 text-sm font-medium transition",
                ctaDisabled ? "bg-muted text-muted-foreground pointer-events-none" : "bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-95")}>
              {ctaLabel}
            </Link>
            <p className="mt-3 text-[11px] text-center text-muted-foreground">Secure checkout · Instant e-ticket</p>
          </div>
        </aside>
      </section>

      {related.length > 0 && (
        <section className="px-5 mx-auto max-w-7xl py-10 md:py-20">
          <h2 className="font-display text-xl md:text-2xl font-semibold mb-5">More like this</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
            {related.map((e, i) => <EventCard key={e.id} event={e} index={i} />)}
          </div>
        </section>
      )}

      {/* Sticky mobile CTA */}
      <div className="lg:hidden fixed bottom-[64px] inset-x-0 z-30 px-3 pb-3 pointer-events-none">
        <div className="pointer-events-auto rounded-2xl glass-strong shadow-elevated p-2.5 flex items-center gap-2.5">
          <div className="px-2">
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">From</div>
            <div className="font-display text-lg font-semibold leading-none">{formatINR(event.priceFrom)}</div>
          </div>
          <Link to="/checkout/$slug" params={{ slug: event.slug }}
            className={cn("flex-1 text-center rounded-xl py-3 text-sm font-medium",
              ctaDisabled ? "bg-muted text-muted-foreground pointer-events-none" : "bg-gradient-primary text-primary-foreground shadow-glow")}>
            {ctaLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}

function TierPicker({ event, tier, setTier, disabled }: { event: any; tier: string; setTier: (v: string) => void; disabled: boolean }) {
  return (
    <div className="space-y-2">
      {event.tiers.map((t: any) => {
        const selected = tier === t.id;
        const lowStock = t.remaining < 30;
        return (
          <button key={t.id} onClick={() => setTier(t.id)} disabled={disabled}
            className={cn("w-full text-left rounded-xl p-3.5 border transition disabled:opacity-50",
              selected ? "border-primary bg-primary/10 shadow-glow" : "border-border hover:border-border-strong")}>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-medium flex items-center gap-1.5">{t.name}{t.name.includes("VIP") && <Sparkles className="h-3.5 w-3.5 text-primary" />}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{t.perks.join(" · ")}</div>
              </div>
              <div className="text-sm font-semibold shrink-0">{formatINR(t.price)}</div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex-1 h-1 rounded-full bg-secondary overflow-hidden">
                <div className="h-full bg-gradient-primary" style={{ width: `${100 - (t.remaining / t.total) * 100}%` }} />
              </div>
              <span className={cn("text-[10px]", lowStock ? "text-warning" : "text-muted-foreground")}>
                {lowStock && <Clock className="inline h-3 w-3 mr-0.5" />}{t.remaining} left
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
