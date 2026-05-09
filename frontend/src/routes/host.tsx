import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Shield, Clock, X, ArrowRight, Plus } from "lucide-react";
import { currentUser, organizers } from "@/data/mock";
import { StatusBadge } from "@/components/site/sections";

export const Route = createFileRoute("/host")({
  head: () => ({ meta: [{ title: "Host an event — Passport" }] }),
  component: HostHome,
});

function HostHome() {
  const myOrg = organizers.find(o => o.id === currentUser.organizerId);
  const otherPending = organizers.filter(o => o.status !== "approved").slice(0, 0);
  const [applied, setApplied] = useState(false);

  return (
    <div className="px-5 py-8 md:py-14 max-w-3xl mx-auto space-y-6">
      <div>
        <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Hosting</p>
        <h1 className="font-display text-3xl md:text-5xl font-semibold mt-1">Run events like a studio.</h1>
        <p className="mt-2 text-sm md:text-base text-muted-foreground">Apply once, get verified, launch unlimited events.</p>
      </div>

      {myOrg ? (
        <div className="glass-strong rounded-2xl p-5 flex items-center gap-4">
          <img src={myOrg.avatar} className="h-14 w-14 rounded-xl" />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium flex items-center gap-1.5">{myOrg.name}{myOrg.verified && <Shield className="h-3.5 w-3.5 text-accent" />}</div>
            <div className="text-[11px] text-muted-foreground">Your workspace</div>
          </div>
          <Link to="/workspace/$org" params={{ org: myOrg.slug }} className="rounded-full bg-gradient-primary text-primary-foreground px-4 py-2 text-sm font-medium shadow-glow inline-flex items-center gap-1.5">
            Open <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : applied ? (
        <ApplicationStatus status="pending" />
      ) : (
        <ApplyForm onSubmit={() => setApplied(true)} />
      )}

      <div>
        <h2 className="font-display text-lg font-semibold mb-3">Application states</h2>
        <div className="grid sm:grid-cols-3 gap-2.5">
          <StateCard kind="warning" icon={Clock} title="Pending review" body="We'll respond in 1–2 business days." />
          <StateCard kind="success" icon={Sparkles} title="Approved" body="You can create events instantly." />
          <StateCard kind="destructive" icon={X} title="Rejected" body="Reapply with stronger documentation." />
        </div>
      </div>
    </div>
  );
}

function ApplyForm({ onSubmit }: { onSubmit: () => void }) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="glass-strong rounded-2xl p-5 space-y-4">
      <div className="text-sm font-medium">Apply to become an organizer</div>
      <Field label="Organization name"><input className="input" placeholder="Mood Indigo, IIT Bombay" required /></Field>
      <Field label="Official email"><input type="email" className="input" placeholder="hello@yourorg.in" required /></Field>
      <Field label="What kind of events do you host?"><textarea rows={3} className="input" placeholder="College fests, hackathons…" /></Field>
      <Field label="Verification document">
        <label className="block rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground cursor-pointer hover:bg-secondary/40">
          <Plus className="h-4 w-4 inline mr-2" /> Upload college / org letterhead
          <input type="file" className="hidden" />
        </label>
      </Field>
      <button className="w-full rounded-full bg-gradient-primary text-primary-foreground py-3 text-sm font-medium shadow-glow">Submit application</button>
      <style>{`.input { width:100%; background: transparent; border:1px solid var(--color-border); border-radius: 12px; padding: 10px 12px; font-size: 14px; outline: none; } .input:focus { border-color: var(--color-primary); }`}</style>
    </form>
  );
}

function ApplicationStatus({ status }: { status: "pending" | "approved" | "rejected" }) {
  const map = {
    pending: { kind: "warning", title: "Application under review", body: "We'll email you within 1–2 business days." },
    approved: { kind: "success", title: "You're approved!", body: "Open your workspace to create your first event." },
    rejected: { kind: "destructive", title: "Application not approved", body: "Reapply with verifiable documentation." },
  } as const;
  const s = map[status];
  return (
    <div className="glass-strong rounded-2xl p-6 text-center">
      <StatusBadge kind={s.kind as any} label={status} />
      <h3 className="font-display text-xl mt-3">{s.title}</h3>
      <p className="text-sm text-muted-foreground mt-1.5">{s.body}</p>
    </div>
  );
}

function Field({ label, children }: any) {
  return <label className="block"><div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">{label}</div>{children}</label>;
}
function StateCard({ kind, icon: Icon, title, body }: any) {
  return (
    <div className="glass rounded-xl p-4">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <div className="text-sm font-medium mt-2">{title}</div>
      <div className="text-[11px] text-muted-foreground mt-0.5">{body}</div>
    </div>
  );
}
