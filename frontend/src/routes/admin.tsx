import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Sparkles, Shield, Calendar, Users, Flag, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Passport" }] }),
  component: AdminLayout,
});

const nav = [
  { to: "/admin", label: "Overview", icon: Shield, exact: true },
  { to: "/admin/organizers", label: "Organizers", icon: Users },
  { to: "/admin/events", label: "Events", icon: Calendar },
  { to: "/admin/reports", label: "Reports", icon: Flag },
];

function AdminLayout() {
  const path = useRouterState({ select: s => s.location.pathname });
  return (
    <div className="min-h-screen flex bg-background">
      <aside className="hidden lg:flex w-56 shrink-0 border-r border-border flex-col bg-sidebar">
        <Link to="/" className="flex items-center gap-2 px-5 py-5 border-b border-border">
          <div className="h-8 w-8 rounded-lg bg-gradient-primary grid place-items-center"><Sparkles className="h-4 w-4 text-primary-foreground" /></div>
          <span className="font-display text-lg font-semibold">passport<span className="text-gradient">.</span></span>
        </Link>
        <div className="px-3 py-3 border-b border-border"><div className="rounded-xl glass p-2.5 text-xs"><div className="font-medium">Super admin</div><div className="text-muted-foreground text-[10px] mt-0.5">Platform controls</div></div></div>
        <nav className="p-3 space-y-0.5">
          {nav.map(n => {
            const active = n.exact ? path === n.to : path.startsWith(n.to);
            return <Link key={n.to} to={n.to} className={cn("flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm", active ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50")}><n.icon className="h-4 w-4" />{n.label}</Link>;
          })}
        </nav>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-border px-4 md:px-5 flex items-center gap-3 sticky top-0 bg-background/70 backdrop-blur-xl z-30">
          <Link to="/" className="lg:hidden h-8 w-8 grid place-items-center rounded-full hover:bg-secondary"><ArrowLeft className="h-4 w-4" /></Link>
          <div className="text-sm font-medium">Admin panel</div>
        </header>
        <div className="lg:hidden border-b border-border bg-background/80 backdrop-blur-xl sticky top-14 z-20">
          <div className="flex gap-1 px-3 py-2 overflow-x-auto scrollbar-hide">
            {nav.map(n => {
              const active = n.exact ? path === n.to : path.startsWith(n.to);
              return <Link key={n.to} to={n.to} className={cn("shrink-0 px-3 py-1.5 rounded-full text-xs", active ? "bg-foreground text-background" : "text-muted-foreground")}>{n.label}</Link>;
            })}
          </div>
        </div>
        <div className="flex-1 p-4 md:p-8"><Outlet /></div>
      </div>
    </div>
  );
}
