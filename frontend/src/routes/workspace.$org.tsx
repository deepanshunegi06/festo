import { createFileRoute, Link, Outlet, notFound, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, CalendarPlus, Calendar, BarChart3, Users, ScanLine, Wallet, Settings, Sparkles, Bell, ArrowLeft, Shield } from "lucide-react";
import { getOrganizerBySlug } from "@/data/mock";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/workspace/$org")({
  loader: ({ params }) => {
    const o = getOrganizerBySlug(params.org);
    if (!o) throw notFound();
    return { organizer: o };
  },
  head: ({ loaderData }) => ({ meta: [{ title: loaderData ? `${loaderData.organizer.name} — Workspace` : "Workspace" }] }),
  component: WorkspaceLayout,
  notFoundComponent: () => (
    <div className="min-h-screen grid place-items-center px-5 text-center">
      <div>
        <h1 className="font-display text-2xl">Workspace not found</h1>
        <Link to="/host" className="mt-4 inline-flex rounded-full bg-gradient-primary text-primary-foreground px-5 py-2 text-sm">Back to host</Link>
      </div>
    </div>
  ),
});

function WorkspaceLayout() {
  const { organizer } = Route.useLoaderData();
  const path = useRouterState({ select: s => s.location.pathname });
  const base = `/workspace/${organizer.slug}`;
  const nav = [
    { to: base, label: "Dashboard", icon: LayoutDashboard, exact: true },
    { to: `${base}/events/new`, label: "Create event", icon: CalendarPlus },
    { to: `${base}/events`, label: "Events", icon: Calendar },
    { to: `${base}/analytics`, label: "Analytics", icon: BarChart3 },
    { to: `${base}/attendees`, label: "Attendees", icon: Users },
    { to: `${base}/scan`, label: "Scan tickets", icon: ScanLine },
    { to: `${base}/revenue`, label: "Revenue", icon: Wallet },
    { to: `${base}/settings`, label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="hidden lg:flex w-60 shrink-0 border-r border-border flex-col bg-sidebar">
        <Link to="/" className="flex items-center gap-2 px-5 py-5 border-b border-border">
          <div className="h-8 w-8 rounded-lg bg-gradient-primary grid place-items-center"><Sparkles className="h-4 w-4 text-primary-foreground" /></div>
          <span className="font-display text-lg font-semibold">passport<span className="text-gradient">.</span></span>
        </Link>

        <div className="px-3 pt-3 pb-2 border-b border-border">
          <Link to="/host" className="text-[11px] text-muted-foreground inline-flex items-center gap-1 mb-2 hover:text-foreground"><ArrowLeft className="h-3 w-3" /> Switch workspace</Link>
          <div className="flex items-center gap-2.5 p-2 rounded-xl glass">
            <img src={organizer.avatar} alt="" className="h-9 w-9 rounded-lg" />
            <div className="min-w-0">
              <div className="text-sm font-medium truncate flex items-center gap-1">{organizer.name}{organizer.verified && <Shield className="h-3 w-3 text-accent" />}</div>
              <div className="text-[10px] text-muted-foreground">Organizer workspace</div>
            </div>
          </div>
        </div>

        <nav className="p-3 flex-1 space-y-0.5 overflow-y-auto">
          {nav.map(n => {
            const active = n.exact ? path === n.to : path.startsWith(n.to);
            return (
              <Link key={n.to} to={n.to}
                className={cn("flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition",
                  active ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50")}>
                <n.icon className="h-4 w-4" />{n.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-border px-4 md:px-5 flex items-center gap-3 bg-background/70 backdrop-blur-xl sticky top-0 z-30">
          <Link to="/host" className="lg:hidden h-8 w-8 grid place-items-center rounded-full hover:bg-secondary"><ArrowLeft className="h-4 w-4" /></Link>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Workspace</div>
            <div className="text-sm font-medium truncate">{organizer.name}</div>
          </div>
          <button className="h-9 w-9 grid place-items-center rounded-full hover:bg-secondary"><Bell className="h-4 w-4" /></button>
          <img src={organizer.avatar} alt="" className="h-8 w-8 rounded-full" />
        </header>

        {/* Mobile workspace tabs (scroll) */}
        <div className="lg:hidden border-b border-border bg-background/80 backdrop-blur-xl sticky top-14 z-20">
          <div className="flex gap-1 px-3 py-2 overflow-x-auto scrollbar-hide">
            {nav.map(n => {
              const active = n.exact ? path === n.to : path.startsWith(n.to);
              return (
                <Link key={n.to} to={n.to} className={cn("shrink-0 px-3 py-1.5 rounded-full text-xs",
                  active ? "bg-foreground text-background" : "text-muted-foreground")}>
                  {n.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex-1 p-4 md:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
