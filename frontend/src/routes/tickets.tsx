import { createFileRoute, Link } from "@tanstack/react-router";
import { Calendar, MapPin, ChevronRight, Ticket as TicketIcon } from "lucide-react";
import { myTickets, getEvent, formatDate } from "@/data/mock";

export const Route = createFileRoute("/tickets")({
  head: () => ({ meta: [{ title: "My tickets — Passport" }] }),
  component: MyTickets,
});

function MyTickets() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-6 md:py-12">
      <p className="text-[10px] md:text-xs uppercase tracking-[0.18em] text-muted-foreground">Wallet</p>
      <h1 className="mt-1 font-display text-2xl md:text-4xl font-semibold">My tickets</h1>

      {myTickets.length === 0 ? (
        <Empty />
      ) : (
        <div className="mt-8 grid gap-4">
          {myTickets.map(t => {
            const e = getEvent(t.eventSlug)!;
            return (
              <Link key={t.id} to="/tickets/$id" params={{ id: t.id }}
                className="group glass rounded-2xl p-3 flex items-center gap-4 hover:bg-secondary/30 transition">
                <img src={e.image} className="h-20 w-20 rounded-xl object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground">{t.tier} · {t.qty} ticket{t.qty > 1 ? "s" : ""}</div>
                  <div className="font-medium truncate">{e.title}</div>
                  <div className="mt-1 text-xs text-muted-foreground flex items-center gap-3">
                    <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(e.date)}</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{e.city}</span>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-0.5 transition" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Empty() {
  return (
    <div className="mt-12 text-center py-20 glass rounded-3xl">
      <div className="mx-auto h-14 w-14 rounded-full bg-gradient-primary grid place-items-center mb-4">
        <TicketIcon className="h-6 w-6 text-primary-foreground" />
      </div>
      <h3 className="font-display text-xl">No tickets yet</h3>
      <p className="text-sm text-muted-foreground mt-1">Your booked events will live here.</p>
      <Link to="/discover" className="inline-flex mt-6 rounded-full bg-gradient-primary text-primary-foreground px-5 py-2.5 text-sm font-medium">Discover events</Link>
    </div>
  );
}
