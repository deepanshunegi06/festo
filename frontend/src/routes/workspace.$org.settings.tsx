import { createFileRoute } from "@tanstack/react-router";
import { getOrganizerBySlug } from "@/data/mock";

export const Route = createFileRoute("/workspace/$org/settings")({ component: Page });

function Page() {
  const { org } = Route.useParams();
  const o = getOrganizerBySlug(org)!;
  return (
    <div className="space-y-5 max-w-2xl">
      <h1 className="font-display text-2xl md:text-3xl font-semibold">Workspace settings</h1>
      <div className="glass rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-4">
          <img src={o.avatar} className="h-16 w-16 rounded-2xl" />
          <div>
            <div className="font-medium">{o.name}</div>
            <div className="text-xs text-muted-foreground">{o.email}</div>
          </div>
        </div>
        <Field label="Display name"><input defaultValue={o.name} className="input" /></Field>
        <Field label="Bio"><textarea defaultValue={o.bio} rows={3} className="input" /></Field>
        <button className="rounded-full bg-gradient-primary text-primary-foreground px-4 py-2 text-sm font-medium shadow-glow">Save changes</button>
      </div>
      <style>{`.input { width:100%; background: transparent; border:1px solid var(--color-border); border-radius: 12px; padding: 10px 12px; font-size: 14px; outline: none; }`}</style>
    </div>
  );
}
function Field({ label, children }: any) {
  return <label className="block"><div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">{label}</div>{children}</label>;
}
