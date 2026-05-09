import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border mt-16 hidden md:block">
      <div className="mx-auto max-w-7xl px-5 py-12 grid md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-gradient-primary grid place-items-center"><Sparkles className="h-3.5 w-3.5 text-primary-foreground" /></div>
            <span className="font-display text-base font-semibold">passport<span className="text-gradient">.</span></span>
          </div>
          <p className="mt-3 text-xs text-muted-foreground max-w-xs">Premium event ticketing. From college fests to invite-only nights.</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Discover</p>
          <ul className="space-y-2 text-sm">
            <li><Link to="/discover">Browse events</Link></li>
            <li><Link to="/tickets">My tickets</Link></li>
            <li><Link to="/saved">Saved</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Host</p>
          <ul className="space-y-2 text-sm">
            <li><Link to="/host">Become organizer</Link></li>
            <li><Link to="/admin">Admin panel</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Company</p>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about">About</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-[11px] text-muted-foreground">© 2026 Passport. Built for India's events.</div>
    </footer>
  );
}
