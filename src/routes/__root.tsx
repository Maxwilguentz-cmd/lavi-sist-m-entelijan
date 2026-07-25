import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { I18nProvider } from "../i18n";
import { ProfileProvider, useProfile } from "../modules/profile/context";
import { AppShell } from "../components/layout/AppShell";
import { OSLifeProvider } from "../core/store/context";
import { GoalsProvider } from "../modules/goals/context";
import { HabitsProvider } from "../modules/habits/context";
import { CalendarProvider } from "../modules/calendar/context";
import { TasksProvider } from "../modules/tasks/context";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Paj la pa jwenn
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Paj ou ap chèche a pa egziste oswa yo deplase l.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retounen nan Sant Lavi
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Yon bagay pa mache
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Eseye ankò oswa retounen nan Sant Lavi.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Eseye ankò
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Sant Lavi
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "OSLIFE" },
      {
        name: "description",
        content:
          "Sant Lavi ou: yon gade rapid sou travay, abitid, finans, objektif ak plis toujou.",
      },
      { name: "author", content: "OSLIFE" },
      { property: "og:title", content: "OSLIFE" },
      {
        property: "og:description",
        content:
          "Sant Lavi ou: yon gade rapid sou travay, abitid, finans, objektif ak plis toujou.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "OSLIFE" },
      { name: "twitter:description", content: "Sant Lavi ou: yon gade rapid sou travay, abitid, finans, objektif ak plis toujou." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/3ec123a3-cb94-4bbb-ac39-9aa92387dbaa/id-preview-e65907f5--969d800b-5320-4aee-bf58-2ce954c97ce6.lovable.app-1784945106891.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/3ec123a3-cb94-4bbb-ac39-9aa92387dbaa/id-preview-e65907f5--969d800b-5320-4aee-bf58-2ce954c97ce6.lovable.app-1784945106891.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Sora:wght@500;600;700&display=swap",
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ht" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <ProfileProvider>
        <OSLifeProvider>
          <GoalsProvider>
            <HabitsProvider>
              <CalendarProvider>
                <TasksProvider>
                  <LocalizedShell />
                </TasksProvider>
              </CalendarProvider>
            </HabitsProvider>
          </GoalsProvider>
        </OSLifeProvider>
      </ProfileProvider>
    </QueryClientProvider>
  );
}

function LocalizedShell() {
  const { profile } = useProfile();
  return (
    <I18nProvider lang={profile.language}>
      <AppShell>
        <Outlet />
      </AppShell>
    </I18nProvider>
  );
}
