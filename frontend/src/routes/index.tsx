import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Search, MapPin, Sparkles, ShieldCheck, Zap } from "lucide-react";
import heroImg from "@/assets/hero-festival.jpg";
import { events, categories } from "@/data/mock";
import { EventCard } from "@/components/site/EventCard";
import { SectionHeader, Aurora } from "@/components/site/sections";
import { ProfileCompletionBanner } from "@/components/profile/ProfileCompletionBanner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Passport — Premium event ticketing for India" },
      { name: "description", content: "Discover and book India's most cinematic college fests, concerts, hackathons, and invite-only events." },
    ],
  }),
  component: Index,
});

function Index() {
   const trending = events.filter(e => e.trending && e.status === "published").slice(0, 4);
   const upcoming = events.filter(e => e.status === "published").slice(0, 6);

   return (
     <div className="relative">
       <ProfileCompletionBanner />
       
       {/* HERO — mobile-first */}
       <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImg} alt="" className="h-full w-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />
        </div>
        <Aurora />

        <div className="relative mx-auto max-w-7xl px-5 pt-10 pb-12 md:pt-28 md:pb-32">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 glass rounded-full px-3 py-1.5 text-[11px]">
            <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
            Mood Indigo 2026 tickets are live
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-4 font-display text-[40px] leading-[1.05] md:text-7xl lg:text-8xl font-semibold tracking-tighter max-w-4xl">
            The night you'll<br /><span className="text-gradient">never forget</span> starts here.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-4 max-w-xl text-sm md:text-lg text-muted-foreground">
            India's most cinematic college fests, concerts, hackathons, and invite-only nights — in one passport.
          </motion.p>

          {/* Mobile-first search */}
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-6 md:mt-8 max-w-3xl">
            <Link to="/search" className="flex items-center gap-3 rounded-2xl glass-strong px-4 py-3.5 text-sm">
              <Search className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground flex-1">Search events, artists, organizers…</span>
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-muted-foreground"><MapPin className="h-3 w-3" /> India</span>
            </Link>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-4 flex gap-2.5">
            <Link to="/discover" className="inline-flex items-center gap-1.5 rounded-full bg-gradient-primary text-primary-foreground px-5 py-2.5 text-sm font-medium shadow-glow">
              Explore <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/host" className="inline-flex items-center rounded-full glass-strong px-5 py-2.5 text-sm font-medium">Host an event</Link>
          </motion.div>

          {/* Stats — mobile compact */}
          <div className="mt-10 md:mt-16 grid grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
            {[["2.4M+", "Tickets"], ["180+", "Colleges"], ["320+", "Cities"], ["98%", "Avg. rating"]].slice(0, 4).map(([n, l], i) => (
              <div key={l} className={i === 3 ? "hidden md:block" : ""}>
                <div className="font-display text-xl md:text-3xl font-semibold">{n}</div>
                <div className="text-[10px] md:text-xs text-muted-foreground mt-0.5">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES — horizontal scroll on mobile */}
      <section className="mx-auto max-w-7xl px-5 py-10 md:py-16">
        <SectionHeader eyebrow="Browse" title="Pick your vibe" action={
          <Link to="/discover" className="text-xs md:text-sm text-muted-foreground inline-flex items-center gap-1">All <ArrowRight className="h-3.5 w-3.5" /></Link>
        } />
        <div className="-mx-5 px-5 flex gap-2.5 overflow-x-auto scrollbar-hide md:grid md:grid-cols-4 lg:grid-cols-8 md:gap-3 md:overflow-visible md:px-0 md:mx-0">
          {categories.map((c) => (
            <Link key={c.name} to="/discover" search={{ cat: c.name }}
              className="shrink-0 w-[100px] md:w-auto md:aspect-square aspect-[4/5] rounded-2xl glass hover:border-primary/40 transition p-3 flex flex-col justify-between">
              <div className="text-2xl">{c.emoji}</div>
              <div className="text-xs md:text-sm font-medium">{c.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* TRENDING */}
      <section className="mx-auto max-w-7xl px-5 py-8 md:py-16">
        <SectionHeader eyebrow="What's hot" title="Trending this week" />
        <div className="-mx-5 px-5 flex gap-3.5 overflow-x-auto scrollbar-hide snap-x snap-mandatory md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-5 md:overflow-visible md:px-0 md:mx-0">
          {trending.map((e, i) => (
            <div key={e.id} className="snap-start shrink-0 w-[72%] sm:w-[55%] md:w-auto">
              <EventCard event={e} index={i} />
            </div>
          ))}
        </div>
      </section>

      {/* UPCOMING grid */}
      <section className="mx-auto max-w-7xl px-5 py-8 md:py-16">
        <SectionHeader eyebrow="On the horizon" title="Upcoming events" />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
          {upcoming.map((e, i) => <EventCard key={e.id} event={e} index={i} />)}
        </div>
      </section>

      {/* WHY */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:py-20">
        <div className="grid md:grid-cols-3 gap-3 md:gap-5">
          {[
            { icon: Zap, title: "0.4s checkout", body: "UPI, cards, one-tap pay." },
            { icon: ShieldCheck, title: "Verified hosts", body: "Every approved organizer is verified." },
            { icon: Sparkles, title: "Cinematic by default", body: "Every event page built to make your launch look premium." },
          ].map(({ icon: Icon, title, body }, i) => (
            <motion.div key={title} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: i * 0.06 }}
              className="rounded-2xl glass p-4 md:p-6">
              <div className="h-9 w-9 md:h-10 md:w-10 rounded-xl bg-gradient-primary grid place-items-center mb-3"><Icon className="h-4 w-4 md:h-5 md:w-5 text-primary-foreground" /></div>
              <h3 className="font-display text-base md:text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-xs md:text-sm text-muted-foreground">{body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:py-24">
        <div className="relative overflow-hidden rounded-3xl border border-border p-6 md:p-16">
          <div className="absolute inset-0 bg-aurora" />
          <div className="relative max-w-2xl">
            <p className="text-[10px] md:text-xs uppercase tracking-[0.18em] text-muted-foreground">For organizers</p>
            <h2 className="mt-2 font-display text-2xl md:text-5xl font-semibold tracking-tight">
              Launch your next event in <span className="text-gradient">minutes</span>.
            </h2>
            <p className="mt-3 text-sm md:text-base text-muted-foreground">Build a stunning event page, sell tickets, and manage check-ins from one beautiful dashboard.</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link to="/host" className="inline-flex items-center gap-2 rounded-full bg-gradient-primary text-primary-foreground px-5 py-2.5 text-sm font-medium shadow-glow">
                Become an organizer <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
