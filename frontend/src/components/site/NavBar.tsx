import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Search, Sparkles, Menu, X, Compass, Ticket, User, LayoutDashboard, LogOut } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/store";
import { useAuth } from "@/hooks/useAuth";

const links = [
  { to: "/discover", label: "Discover" },
  { to: "/tickets", label: "My Tickets" },
  { to: "/saved", label: "Saved" },
  { to: "/host", label: "Host" },
];

export function NavBar() {
  const path = useRouterState({ select: s => s.location.pathname });
  const [open, setOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  const { logout } = useAuth();
  const isAuthenticated = !!user;

  return (
    <header className="sticky top-0 z-50">
      <div className="absolute inset-0 bg-background/70 backdrop-blur-xl border-b border-border" />
      <div className="relative mx-auto flex max-w-7xl items-center justify-between px-4 md:px-5 py-3">
        <Link to="/" className="flex items-center gap-2">
          <div className="relative h-8 w-8 rounded-lg bg-gradient-primary shadow-glow grid place-items-center">
            <Sparkles className="h-4 w-4 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <span className="font-display text-lg font-semibold tracking-tight">passport<span className="text-gradient">.</span></span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 glass rounded-full px-1.5 py-1.5">
          {links.map(l => {
            const active = path.startsWith(l.to);
            return (
              <Link key={l.to} to={l.to} className={cn(
                "relative px-4 py-1.5 text-sm rounded-full transition-colors",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}>
                {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-secondary" transition={{ type: "spring", duration: 0.5 }} />}
                <span className="relative">{l.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Link to="/search" className="h-9 w-9 grid place-items-center rounded-full hover:bg-secondary transition-colors"><Search className="h-4 w-4" /></Link>
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="h-9 w-9 grid place-items-center rounded-full hover:bg-secondary transition-colors" title={user?.name}>
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="h-9 w-9 rounded-full object-cover" />
                ) : (
                  <div className="h-9 w-9 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-semibold text-primary-foreground">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                )}
              </Link>
              <button
                onClick={() => logout()}
                className="h-9 w-9 grid place-items-center rounded-full hover:bg-secondary transition-colors"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link to="/login" className="ml-1 inline-flex items-center rounded-full bg-gradient-primary text-primary-foreground px-4 py-2 text-sm font-medium shadow-glow">Sign in</Link>
          )}
        </div>

        <div className="md:hidden flex items-center gap-1.5">
          <Link to="/search" className="h-9 w-9 grid place-items-center rounded-full glass"><Search className="h-4 w-4" /></Link>
          <button onClick={() => setOpen(o => !o)} className="h-9 w-9 grid place-items-center rounded-full glass">
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden relative border-b border-border bg-background/95 backdrop-blur-xl">
          <div className="flex flex-col p-3 gap-0.5">
            {links.map(l => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="px-3 py-3 rounded-xl hover:bg-secondary text-sm">{l.label}</Link>
            ))}
            <Link to="/admin" onClick={() => setOpen(false)} className="px-3 py-3 rounded-xl hover:bg-secondary text-sm text-muted-foreground">Admin panel</Link>
            {isAuthenticated ? (
              <>
                <Link to="/profile" onClick={() => setOpen(false)} className="px-3 py-3 rounded-xl hover:bg-secondary text-sm">{user?.name}</Link>
                <button
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                  className="w-full text-left px-3 py-3 rounded-xl hover:bg-secondary text-sm text-muted-foreground"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setOpen(false)} className="mt-2 inline-flex items-center justify-center rounded-full bg-gradient-primary text-primary-foreground px-4 py-3 text-sm font-medium">Sign in</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

const tabs = [
  { to: "/", label: "Home", icon: Sparkles, exact: true },
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "/tickets", label: "Tickets", icon: Ticket },
  { to: "/host", label: "Host", icon: LayoutDashboard },
  { to: "/profile", label: "Me", icon: User },
];

export function MobileTabBar() {
  const path = useRouterState({ select: s => s.location.pathname });
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 pb-[env(safe-area-inset-bottom)]">
      <div className="absolute inset-0 bg-background/85 backdrop-blur-xl border-t border-border" />
      <div className="relative grid grid-cols-5">
        {tabs.map(t => {
          const active = t.exact ? path === t.to : path === t.to || path.startsWith(t.to + "/");
          return (
            <Link key={t.to} to={t.to} className="flex flex-col items-center gap-0.5 py-2.5 text-[10px]">
              <t.icon className={cn("h-5 w-5 transition", active ? "text-primary" : "text-muted-foreground")} strokeWidth={active ? 2.4 : 1.8} />
              <span className={cn(active ? "text-foreground font-medium" : "text-muted-foreground")}>{t.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
