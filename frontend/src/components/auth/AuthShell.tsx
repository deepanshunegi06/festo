import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="relative min-h-screen flex">
      {/* Left side */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden border-r border-border">
        <div className="absolute inset-0 bg-aurora" />
        <div className="absolute inset-0 noise" />
        <div className="relative z-10 p-12 flex flex-col justify-between w-full">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-primary grid place-items-center"><Sparkles className="h-4 w-4 text-primary-foreground" /></div>
            <span className="font-display text-lg font-semibold">passport<span className="text-gradient">.</span></span>
          </Link>
          <div>
            <h2 className="font-display text-5xl font-semibold tracking-tighter max-w-md leading-tight">
              The new way to <span className="text-gradient">book India's</span> best events.
            </h2>
            <p className="mt-4 text-muted-foreground max-w-md">
              Verified college access. Premium events. One pass.
            </p>
          </div>
          <p className="text-xs text-muted-foreground">© 2026 Passport — Mumbai · Bengaluru · Delhi</p>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex flex-col">
        <div className="lg:hidden p-5 border-b border-border">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-primary grid place-items-center"><Sparkles className="h-4 w-4 text-primary-foreground" /></div>
            <span className="font-display text-lg font-semibold">passport<span className="text-gradient">.</span></span>
          </Link>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-sm">
            <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-6 text-sm text-center text-muted-foreground">{footer}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
