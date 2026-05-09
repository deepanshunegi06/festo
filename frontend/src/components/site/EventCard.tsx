import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { MapPin, Users, Lock } from "lucide-react";
import type { Event } from "@/data/mock";
import { formatDateShort, formatINR } from "@/data/mock";
import { cn } from "@/lib/utils";

export function EventCard({ event, index = 0 }: { event: Event; index?: number }) {
  const d = formatDateShort(event.date);
  const soldOut = event.status === "sold_out";
  const cancelled = event.status === "cancelled";
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.3), ease: [0.22, 1, 0.36, 1] }}
    >
      <Link to="/events/$slug" params={{ slug: event.slug }} className="group block active:scale-[0.99] transition-transform">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
          <div className="relative aspect-[4/5] overflow-hidden">
            <img src={event.image} alt={event.title} loading="lazy"
              className={cn("h-full w-full object-cover transition-transform duration-700 group-hover:scale-110",
                (soldOut || cancelled) && "grayscale-[0.4]")} />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />

            <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 max-w-[70%]">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium glass-strong">{event.category}</span>
              {event.trending && !soldOut && !cancelled && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gradient-primary text-primary-foreground">Trending</span>
              )}
              {event.inviteOnly && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium glass-strong inline-flex items-center gap-1"><Lock className="h-2.5 w-2.5" />Invite</span>
              )}
            </div>

            <div className="absolute top-2.5 right-2.5 glass-strong rounded-xl px-2 py-1.5 text-center min-w-11">
              <div className="text-base font-display font-semibold leading-none">{d.day}</div>
              <div className="text-[9px] text-muted-foreground tracking-widest mt-0.5">{d.mon}</div>
            </div>

            {(soldOut || cancelled) && (
              <div className="absolute inset-0 grid place-items-center">
                <div className={cn("px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase",
                  soldOut ? "bg-foreground text-background" : "bg-destructive text-destructive-foreground")}>
                  {soldOut ? "Sold out" : "Cancelled"}
                </div>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 p-3.5">
              <h3 className="font-display text-base md:text-lg font-semibold leading-tight line-clamp-2">{event.title}</h3>
              <p className="mt-0.5 text-[11px] text-muted-foreground line-clamp-1">{event.tagline}</p>
            </div>
          </div>

          <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{event.city}</span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Users className="h-3 w-3" />{event.attendees > 999 ? `${(event.attendees / 1000).toFixed(1)}k` : event.attendees}
            </div>
            <div className="font-medium text-foreground">{formatINR(event.priceFrom)}{event.priceFrom > 0 && <span className="text-muted-foreground font-normal">+</span>}</div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
