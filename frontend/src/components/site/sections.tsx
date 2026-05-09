import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

export function SectionHeader({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-5 md:mb-6">
      <div>
        {eyebrow && <p className="text-[10px] md:text-xs uppercase tracking-[0.18em] text-muted-foreground mb-1.5 md:mb-2">{eyebrow}</p>}
        <motion.h2
          initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
          className="font-display text-xl md:text-3xl font-semibold tracking-tight"
        >
          {title}
        </motion.h2>
      </div>
      {action}
    </div>
  );
}

export function Aurora() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -top-32 -left-32 h-[480px] w-[480px] rounded-full bg-primary/25 blur-[120px] animate-aurora" />
      <div className="absolute top-20 -right-32 h-[420px] w-[420px] rounded-full bg-accent/20 blur-[120px] animate-aurora" style={{ animationDelay: "-4s" }} />
      <div className="absolute bottom-0 left-1/3 h-[380px] w-[380px] rounded-full bg-chart-4/25 blur-[120px] animate-aurora" style={{ animationDelay: "-8s" }} />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, body, action }: { icon: any; title: string; body: string; action?: { label: string; to: string } }) {
  return (
    <div className="py-16 md:py-24 text-center">
      <div className="mx-auto h-14 w-14 rounded-2xl glass grid place-items-center mb-4">
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>
      <h3 className="font-display text-lg md:text-xl">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1.5 max-w-sm mx-auto px-4">{body}</p>
      {action && (
        <Link to={action.to} className="inline-flex mt-5 rounded-full bg-gradient-primary text-primary-foreground px-5 py-2.5 text-sm font-medium shadow-glow">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function StatusBadge({ kind, label }: { kind: "success" | "warning" | "destructive" | "muted" | "primary"; label: string }) {
  const map = {
    success: "bg-success/15 text-success border-success/20",
    warning: "bg-warning/15 text-warning border-warning/20",
    destructive: "bg-destructive/15 text-destructive border-destructive/20",
    muted: "bg-muted text-muted-foreground border-border",
    primary: "bg-primary/15 text-primary border-primary/30",
  };
  return <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-medium ${map[kind]}`}>{label}</span>;
}
