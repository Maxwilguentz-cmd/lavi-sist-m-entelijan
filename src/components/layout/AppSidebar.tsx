import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  CheckSquare,
  Target,
  Repeat,
  GraduationCap,
  Wallet,
  Calendar,
  Wifi,
  StickyNote,
  Sparkles,
  Settings as SettingsIcon,
} from "lucide-react";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const t = useT();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const groups = [
    {
      label: null,
      items: [
        { to: "/", icon: LayoutDashboard, label: t.nav.lifeCenter },
      ],
    },
    {
      label: "Modil",
      items: [
        { to: "/tasks", icon: CheckSquare, label: t.nav.tasks },
        { to: "/goals", icon: Target, label: t.nav.goals },
        { to: "/habits", icon: Repeat, label: t.nav.habits },
        { to: "/learning", icon: GraduationCap, label: t.nav.learning },
        { to: "/finance", icon: Wallet, label: t.nav.finance },
        { to: "/calendar", icon: Calendar, label: t.nav.calendar },
        { to: "/internet", icon: Wifi, label: t.nav.internet },
        { to: "/notes", icon: StickyNote, label: t.nav.notes },
      ],
    },
    {
      label: "Sistèm",
      items: [
        { to: "/coach", icon: Sparkles, label: t.nav.coach },
        { to: "/settings", icon: SettingsIcon, label: t.nav.settings },
      ],
    },
  ] as const;

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-2 px-5 h-16 border-b border-sidebar-border">
        <div className="h-8 w-8 rounded-lg bg-[image:var(--gradient-primary)] shadow-[var(--shadow-glow)]" />
        <div className="leading-tight">
          <div className="font-display text-lg font-semibold tracking-tight">
            OSLIFE
          </div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Personal OS
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {groups.map((group, i) => (
          <div key={i}>
            {group.label && (
              <div className="px-2 pb-2 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                {group.label}
              </div>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active =
                  item.to === "/"
                    ? pathname === "/"
                    : pathname === item.to || pathname.startsWith(item.to + "/");
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className={cn(
                        "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0 transition-colors",
                          active
                            ? "text-primary"
                            : "text-sidebar-foreground/60 group-hover:text-sidebar-foreground",
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-sidebar-border">
        <div className="text-xs text-muted-foreground leading-relaxed">
          <span className="text-gradient-primary font-medium">OSLIFE</span>{" "}
          — v0.1 · Phase 0
        </div>
      </div>
    </aside>
  );
}
