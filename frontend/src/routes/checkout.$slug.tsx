import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { ArrowLeft, CheckCircle2, CreditCard, Smartphone, Wallet, Lock } from "lucide-react";
import { getEvent, formatINR, formatDate } from "@/data/mock";
import { cn } from "@/lib/utils";

const search = z.object({ tier: fallback(z.string(), "t1").default("t1") });

export const Route = createFileRoute("/checkout/$slug")({
  validateSearch: zodValidator(search),
  loader: ({ params }) => {
    const event = getEvent(params.slug);
    if (!event) throw notFound();
    return { event };
  },
  head: ({ loaderData }) => ({ meta: [{ title: loaderData ? `Checkout — ${loaderData.event.title}` : "Checkout" }] }),
  component: Checkout,
});

function Checkout() {
  const { event } = Route.useLoaderData();
  const { tier: tierId } = Route.useSearch();
  const tier = event.tiers.find((t: any) => t.id === tierId) ?? event.tiers[0];
  const [qty, setQty] = useState(1);
  const [pay, setPay] = useState<"upi" | "card" | "wallet">("upi");

  const subtotal = tier.price * qty;
  const fee = Math.round(subtotal * 0.04);
  const total = subtotal + fee;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link to="/events/$slug" params={{ slug: event.slug }} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="h-4 w-4" /> Back to event
      </Link>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Checkout</p>
            <h1 className="mt-2 font-display text-3xl md:text-4xl font-semibold">Almost there.</h1>
          </div>

          {/* Tier + qty */}
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground">Selected tier</div>
                <div className="text-base font-medium">{tier.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{tier.perks.join(" · ")}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold">{formatINR(tier.price)}</div>
                <div className="text-xs text-muted-foreground">per ticket</div>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm">Quantity</span>
              <div className="flex items-center gap-2">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="h-8 w-8 rounded-full glass hover:bg-secondary">−</button>
                <span className="w-8 text-center font-medium">{qty}</span>
                <button onClick={() => setQty(Math.min(8, qty + 1))} className="h-8 w-8 rounded-full glass hover:bg-secondary">+</button>
              </div>
            </div>
          </div>

          {/* Attendee */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-medium mb-4">Attendee details</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Full name" placeholder="Aarav Sharma" />
              <Field label="Email" placeholder="aarav@college.edu" type="email" />
              <Field label="Mobile" placeholder="+91 98XXXXXXXX" />
              <Field label="College ID (optional)" placeholder="IITB-2026-CS-088" />
            </div>
          </div>

          {/* Payment */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-medium mb-4">Payment method</h3>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: "upi", label: "UPI", icon: Smartphone },
                { id: "card", label: "Card", icon: CreditCard },
                { id: "wallet", label: "Wallet", icon: Wallet },
              ] as const).map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setPay(id)}
                  className={cn("rounded-xl p-3 border text-sm flex flex-col items-center gap-1.5 transition",
                    pay === id ? "border-primary bg-primary/10" : "border-border hover:border-border-strong")}>
                  <Icon className="h-4 w-4" />{label}
                </button>
              ))}
            </div>
            {pay === "upi" && <Field className="mt-4" label="UPI ID" placeholder="aarav@upi" />}
            {pay === "card" && (
              <div className="mt-4 grid sm:grid-cols-2 gap-3">
                <Field label="Card number" placeholder="4242 4242 4242 4242" />
                <Field label="Name on card" placeholder="Aarav Sharma" />
                <Field label="Expiry" placeholder="MM / YY" />
                <Field label="CVC" placeholder="123" />
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 self-start">
          <div className="glass-strong rounded-2xl p-5 shadow-elevated">
            <div className="flex gap-3">
              <img src={event.image} className="h-16 w-16 rounded-xl object-cover" />
              <div>
                <div className="text-sm font-medium line-clamp-1">{event.title}</div>
                <div className="text-xs text-muted-foreground line-clamp-1">{formatDate(event.date)}</div>
                <div className="text-xs text-muted-foreground line-clamp-1">{event.venue}, {event.city}</div>
              </div>
            </div>

            <div className="mt-5 space-y-2 text-sm">
              <Row label={`${tier.name} × ${qty}`} value={formatINR(subtotal)} />
              <Row label="Platform fee" value={formatINR(fee)} muted />
              <div className="h-px bg-border my-2" />
              <Row label="Total" value={formatINR(total)} bold />
            </div>

            <Link to="/tickets/$id" params={{ id: "tk_001" }}
              className="mt-5 block w-full text-center rounded-xl bg-gradient-primary text-primary-foreground py-3 text-sm font-medium shadow-glow">
              Pay {formatINR(total)}
            </Link>
            <p className="mt-3 text-[11px] text-center text-muted-foreground inline-flex items-center gap-1 justify-center w-full">
              <Lock className="h-3 w-3" /> Encrypted · Refundable up to 24h before
            </p>
            <ul className="mt-4 space-y-1.5">
              {["Instant e-ticket", "QR check-in", "Free reschedule"].map(p => (
                <li key={p} className="text-xs text-muted-foreground inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-success" />{p}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, className, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="text-xs text-muted-foreground">{label}</span>
      <input {...rest} className="mt-1.5 w-full rounded-xl bg-background/40 border border-border px-3.5 py-2.5 text-sm outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition" />
    </label>
  );
}
function Row({ label, value, muted, bold }: { label: string; value: string; muted?: boolean; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={cn(muted && "text-muted-foreground", bold && "font-semibold")}>{label}</span>
      <span className={cn(bold && "font-semibold")}>{value}</span>
    </div>
  );
}
