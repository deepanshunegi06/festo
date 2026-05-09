import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Image as ImageIcon, Sparkles } from "lucide-react";
import { categories, getOrganizerBySlug } from "@/data/mock";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/workspace/$org/events/new")({ component: NewEvent });

const steps = ["Basics", "Banner", "Tickets", "Rules", "Review"] as const;

function NewEvent() {
  const { org } = Route.useParams();
  const o = getOrganizerBySlug(org)!;
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    title: "", tagline: "", description: "", category: "Music",
    city: "Mumbai", venue: "", date: "",
    isPaid: false, basePrice: 0,
    collegeOnly: false, approvalRequired: false, deadline: "", capacity: 200,
  });
  const set = (k: string, v: any) => setData(d => ({ ...d, [k]: v }));
  const base = `/workspace/${o.slug}`;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to={`${base}/events`} className="text-sm text-muted-foreground inline-flex items-center gap-1"><ArrowLeft className="h-4 w-4" /> Cancel</Link>
        <button className="text-xs text-muted-foreground hover:text-foreground">Save draft</button>
      </div>

      <div>
        <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Step {step + 1} of {steps.length}</p>
        <h1 className="font-display text-2xl md:text-3xl font-semibold mt-1">{steps[step]}</h1>
        <div className="mt-3 h-1 bg-secondary rounded-full overflow-hidden"><div className="h-full bg-gradient-primary transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
          className="glass rounded-2xl p-5 space-y-4">
          {step === 0 && (
            <>
              <Field label="Event title"><input value={data.title} onChange={e => set("title", e.target.value)} className="input" placeholder="Mood Indigo 2026" /></Field>
              <Field label="Tagline"><input value={data.tagline} onChange={e => set("tagline", e.target.value)} className="input" placeholder="Asia's largest college fest." /></Field>
              <Field label="Description"><textarea value={data.description} onChange={e => set("description", e.target.value)} rows={4} className="input" placeholder="Tell attendees what to expect…" /></Field>
              <Field label="Category">
                <div className="flex gap-1.5 flex-wrap">
                  {categories.map(c => (
                    <button key={c.name} type="button" onClick={() => set("category", c.name)}
                      className={cn("px-3 py-1.5 rounded-full text-xs border", data.category === c.name ? "bg-foreground text-background border-foreground" : "border-border text-muted-foreground")}>
                      {c.emoji} {c.name}
                    </button>
                  ))}
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="City"><input value={data.city} onChange={e => set("city", e.target.value)} className="input" /></Field>
                <Field label="Venue"><input value={data.venue} onChange={e => set("venue", e.target.value)} className="input" /></Field>
              </div>
              <Field label="Date & time"><input type="datetime-local" value={data.date} onChange={e => set("date", e.target.value)} className="input" /></Field>
            </>
          )}
          {step === 1 && (
            <Field label="Event banner">
              <label className="aspect-[16/9] rounded-2xl border border-dashed border-border bg-secondary/40 grid place-items-center cursor-pointer hover:bg-secondary transition">
                <div className="text-center">
                  <ImageIcon className="h-6 w-6 mx-auto text-muted-foreground" />
                  <p className="mt-2 text-sm">Tap to upload banner</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">JPG or PNG · 16:9 recommended</p>
                </div>
                <input type="file" accept="image/*" className="hidden" />
              </label>
            </Field>
          )}
          {step === 2 && (
            <>
              <Field label="Ticket type">
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => set("isPaid", false)} className={cn("rounded-xl p-4 border text-left", !data.isPaid ? "border-primary bg-primary/10" : "border-border")}>
                    <div className="text-sm font-medium">Free</div>
                    <div className="text-[11px] text-muted-foreground">Open registration</div>
                  </button>
                  <button type="button" onClick={() => set("isPaid", true)} className={cn("rounded-xl p-4 border text-left", data.isPaid ? "border-primary bg-primary/10" : "border-border")}>
                    <div className="text-sm font-medium">Paid</div>
                    <div className="text-[11px] text-muted-foreground">Sell tickets in INR</div>
                  </button>
                </div>
              </Field>
              {data.isPaid && (
                <Field label="Base price (₹)"><input type="number" value={data.basePrice} onChange={e => set("basePrice", +e.target.value)} className="input" /></Field>
              )}
              <Field label="Total capacity"><input type="number" value={data.capacity} onChange={e => set("capacity", +e.target.value)} className="input" /></Field>
              <p className="text-[11px] text-muted-foreground">Add more tiers (Early Bird, VIP) after creating the event.</p>
            </>
          )}
          {step === 3 && (
            <>
              <Toggle label="College-only event" hint="Verified college email required" value={data.collegeOnly} onChange={(v: boolean) => set("collegeOnly", v)} />
              <Toggle label="Approval required" hint="Manually approve each registration" value={data.approvalRequired} onChange={(v: boolean) => set("approvalRequired", v)} />
              <Field label="Registration deadline"><input type="datetime-local" value={data.deadline} onChange={e => set("deadline", e.target.value)} className="input" /></Field>
            </>
          )}
          {step === 4 && (
            <div className="space-y-3 text-sm">
              <div className="rounded-2xl glass-strong p-4">
                <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /><div className="font-display text-lg font-semibold">{data.title || "Untitled event"}</div></div>
                <p className="text-muted-foreground text-xs mt-1">{data.tagline || "—"}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <Info l="Category" v={data.category} />
                  <Info l="When" v={data.date || "—"} />
                  <Info l="Where" v={`${data.venue || "—"}, ${data.city}`} />
                  <Info l="Capacity" v={String(data.capacity)} />
                  <Info l="Price" v={data.isPaid ? `₹${data.basePrice}+` : "Free"} />
                  <Info l="Approval" v={data.approvalRequired ? "Required" : "Open"} />
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">Once published, your event becomes discoverable. You can still edit anytime.</p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between gap-3">
        <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
          className="rounded-full glass px-5 py-2.5 text-sm disabled:opacity-40 inline-flex items-center gap-1.5"><ArrowLeft className="h-4 w-4" /> Back</button>
        {step < steps.length - 1 ? (
          <button onClick={() => setStep(s => s + 1)} className="rounded-full bg-gradient-primary text-primary-foreground px-5 py-2.5 text-sm font-medium shadow-glow inline-flex items-center gap-1.5">
            Next <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button onClick={() => nav({ to: `${base}/events` as any })} className="rounded-full bg-gradient-primary text-primary-foreground px-5 py-2.5 text-sm font-medium shadow-glow inline-flex items-center gap-1.5">
            Publish <Check className="h-4 w-4" />
          </button>
        )}
      </div>

      <style>{`.input { width:100%; background: transparent; border:1px solid var(--color-border); border-radius: 12px; padding: 10px 12px; font-size: 14px; outline: none; } .input:focus { border-color: var(--color-primary); }`}</style>
    </div>
  );
}

function Field({ label, children }: any) {
  return <label className="block"><div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">{label}</div>{children}</label>;
}
function Info({ l, v }: { l: string; v: string }) {
  return <div><div className="text-[10px] uppercase tracking-wider text-muted-foreground">{l}</div><div className="text-sm font-medium truncate">{v}</div></div>;
}
function Toggle({ label, hint, value, onChange }: any) {
  return (
    <button type="button" onClick={() => onChange(!value)} className="w-full flex items-center justify-between gap-3 rounded-xl p-3 border border-border">
      <div className="text-left"><div className="text-sm font-medium">{label}</div><div className="text-[11px] text-muted-foreground">{hint}</div></div>
      <div className={cn("h-6 w-10 rounded-full p-0.5 transition", value ? "bg-primary" : "bg-secondary")}>
        <div className={cn("h-5 w-5 rounded-full bg-white transition", value && "translate-x-4")} />
      </div>
    </button>
  );
}
