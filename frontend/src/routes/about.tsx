import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About — Passport" }] }),
  component: About,
});

function About() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-20">
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Our story</p>
      <h1 className="mt-2 font-display text-4xl md:text-6xl font-semibold tracking-tight">
        Built for the<br/><span className="text-gradient">India that goes out.</span>
      </h1>
      <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-2xl">
        Passport is a premium ticketing and event-management platform crafted for India's vibrant
        Gen-Z culture — starting with college fests and scaling to concerts, hackathons, and invite-only
        gatherings.
      </p>

      <div className="mt-16 grid sm:grid-cols-3 gap-5">
        {[
          ["1M+", "Students reached"],
          ["180+", "Colleges"],
          ["₹120Cr", "GMV processed"],
        ].map(([n, l]) => (
          <div key={l} className="glass rounded-2xl p-6">
            <div className="font-display text-3xl font-semibold">{n}</div>
            <div className="text-sm text-muted-foreground mt-1">{l}</div>
          </div>
        ))}
      </div>

      <div className="mt-16 glass-strong rounded-3xl p-10 noise">
        <h2 className="font-display text-2xl font-semibold">Want to host on Passport?</h2>
        <p className="mt-2 text-muted-foreground">Open your dashboard and launch in minutes.</p>
        <Link to="/host" className="inline-flex mt-5 rounded-full bg-gradient-primary text-primary-foreground px-5 py-2.5 text-sm font-medium">
          Open dashboard
        </Link>
      </div>
    </div>
  );
}
