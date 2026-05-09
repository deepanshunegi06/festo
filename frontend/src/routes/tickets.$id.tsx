import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { QRCodeCanvas } from "qrcode.react";
import { motion } from "framer-motion";
import { Calendar, MapPin, Download, Share2, ArrowLeft } from "lucide-react";
import { myTickets, getEvent, formatDate } from "@/data/mock";

export const Route = createFileRoute("/tickets/$id")({
  loader: ({ params }) => {
    const ticket = myTickets.find(t => t.id === params.id) ?? myTickets[0];
    if (!ticket) throw notFound();
    const event = getEvent(ticket.eventSlug)!;
    return { ticket, event };
  },
  head: () => ({ meta: [{ title: "Your ticket — Passport" }] }),
  component: TicketView,
});

function TicketView() {
  const { ticket, event } = Route.useLoaderData();

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-aurora opacity-50" />
      <div className="relative mx-auto max-w-2xl px-5 py-10">
        <Link to="/tickets" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="h-4 w-4" /> My tickets
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="text-xs uppercase tracking-[0.18em] text-success">✓ Confirmed</p>
          <h1 className="mt-2 font-display text-3xl md:text-4xl font-semibold">You're in.</h1>
          <p className="mt-1 text-sm text-muted-foreground">Show this QR at entry. Screenshots work too.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 relative rounded-3xl overflow-hidden shadow-elevated">
          <div className="relative h-44">
            <img src={event.image} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-card via-card/60 to-transparent" />
            <div className="absolute bottom-3 left-5 right-5">
              <div className="text-xs text-muted-foreground">{event.category}</div>
              <h2 className="font-display text-2xl font-semibold leading-tight line-clamp-1">{event.title}</h2>
            </div>
          </div>

          <div className="bg-card p-5 grid grid-cols-2 gap-4 border-y border-dashed border-border">
            <Info icon={Calendar} label="When" val={formatDate(event.date)} />
            <Info icon={MapPin} label="Where" val={`${event.venue}, ${event.city}`} />
            <Info label="Tier" val={ticket.tier} />
            <Info label="Quantity" val={`${ticket.qty} ticket${ticket.qty > 1 ? "s" : ""}`} />
          </div>

          {/* Notch */}
          <div className="relative bg-card">
            <div className="absolute -top-3 -left-3 h-6 w-6 rounded-full bg-background" />
            <div className="absolute -top-3 -right-3 h-6 w-6 rounded-full bg-background" />

            <div className="p-6 flex flex-col items-center">
              <div className="rounded-2xl bg-white p-4">
                <QRCodeCanvas value={`PASSPORT|${ticket.code}|${event.slug}`} size={180} bgColor="#ffffff" fgColor="#0a0610" level="H" />
              </div>
              <p className="mt-3 font-mono text-xs text-muted-foreground tracking-widest">{ticket.code}</p>
            </div>
          </div>
        </motion.div>

        <div className="mt-6 flex gap-3">
          <button className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-primary text-primary-foreground py-3 text-sm font-medium">
            <Download className="h-4 w-4" /> Download PDF
          </button>
          <button className="inline-flex items-center justify-center gap-2 rounded-xl glass-strong px-5 text-sm">
            <Share2 className="h-4 w-4" /> Share
          </button>
        </div>
      </div>
    </div>
  );
}

function Info({ icon: Icon, label, val }: { icon?: any; label: string; val: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground inline-flex items-center gap-1">{Icon && <Icon className="h-3 w-3" />}{label}</div>
      <div className="text-sm font-medium mt-1 line-clamp-2">{val}</div>
    </div>
  );
}
