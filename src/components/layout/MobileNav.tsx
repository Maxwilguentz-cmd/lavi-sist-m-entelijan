import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Sparkles,
  Wallet,
  Menu,
  Settings as SettingsIcon,
} from "lucide-react";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const t = useT();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const items = [
    { to: "/", icon: LayoutDashboard, label: t.nav.lifeCenter },
    { to: "/coach", icon: Sparkles, label: t.nav.coach },
    { to: "/finance", icon: Wallet, label: t.nav.finance },
    { to: "/settings", icon: SettingsIcon, label: t.nav.settings },
    { to: "/tasks", icon: Menu, label: t.nav.tasks },
  ] as const;

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border bg-sidebar/95 backdrop-blur">
      <ul className="grid grid-cols-5">
        {items.map((it) => {
          const active =
            it.to === "/" ? pathname === "/" : pathname.startsWith(it.to);
          const Icon = it.icon;
          return (
            <li key={it.to}>
              <Link
                to={it.to}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2 text-[10px]",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate max-w-[64px]">{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
