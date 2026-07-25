import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/i18n";
import { useCalendar } from "@/modules/calendar/context";
import {
  CALENDAR_CATEGORIES,
  type CalendarCategory,
  type CalendarEvent,
} from "@/modules/calendar/types";
import { EmptyState } from "@/components/modules/EmptyState";

export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      { title: "Kalandriye — OSLIFE" },
      { name: "description", content: "Planifye jou ou nan OSLIFE." },
    ],
  }),
  component: CalendarPage,
});

type View = "day" | "week" | "month" | "agenda";

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function CalendarPage() {
  const t = useT();
  const { events, create, update, remove } = useCalendar();
  const [view, setView] = useState<View>("agenda");
  const [anchor, setAnchor] = useState<Date>(startOfDay(new Date()));
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [draft, setDraft] = useState<Partial<CalendarEvent> & { title: string; startsAt: string }>({
    title: "",
    startsAt: new Date().toISOString().slice(0, 16),
    category: "event",
  });

  const range = useMemo(() => {
    const from = new Date(anchor);
    const to = new Date(anchor);
    if (view === "day") {
      to.setHours(23, 59, 59, 999);
    } else if (view === "week") {
      from.setDate(anchor.getDate() - anchor.getDay());
      to.setDate(from.getDate() + 6);
      to.setHours(23, 59, 59, 999);
    } else if (view === "month") {
      from.setDate(1);
      to.setMonth(anchor.getMonth() + 1, 0);
      to.setHours(23, 59, 59, 999);
    } else {
      to.setDate(anchor.getDate() + 60);
    }
    return { from, to };
  }, [view, anchor]);

  const visible = useMemo(() => {
    const f = range.from.getTime();
    const t2 = range.to.getTime();
    return events
      .filter((e) => {
        const s = new Date(e.startsAt).getTime();
        return s >= f && s <= t2;
      })
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  }, [events, range]);

  const grouped = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of visible) {
      const key = e.startsAt.slice(0, 10);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(e);
    }
    return Array.from(map.entries());
  }, [visible]);

  function openNew() {
    setEditing(null);
    setDraft({
      title: "",
      startsAt: new Date().toISOString().slice(0, 16),
      category: "event",
    });
    setOpen(true);
  }
  function openEdit(e: CalendarEvent) {
    if (e.sourceModuleId === "tasks") return; // read-only mirror
    setEditing(e);
    setDraft({ ...e, startsAt: e.startsAt.slice(0, 16) });
    setOpen(true);
  }

  async function submit() {
    if (!draft.title.trim() || !draft.startsAt) return;
    const startsAt = new Date(draft.startsAt).toISOString();
    const payload = { ...draft, startsAt };
    if (editing) {
      await update(editing.id, payload);
    } else {
      await create(payload as never);
    }
    setOpen(false);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 md:px-6 py-6 md:py-8 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">
            {t.calendar.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t.calendar.subtitle}
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus /> {t.calendar.newEvent}
        </Button>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={view} onValueChange={(v) => setView(v as View)}>
          <TabsList>
            <TabsTrigger value="day">{t.calendar.views.day}</TabsTrigger>
            <TabsTrigger value="week">{t.calendar.views.week}</TabsTrigger>
            <TabsTrigger value="month">{t.calendar.views.month}</TabsTrigger>
            <TabsTrigger value="agenda">{t.calendar.views.agenda}</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const d = new Date(anchor);
              if (view === "day") d.setDate(d.getDate() - 1);
              else if (view === "week") d.setDate(d.getDate() - 7);
              else if (view === "month") d.setMonth(d.getMonth() - 1);
              else d.setDate(d.getDate() - 30);
              setAnchor(startOfDay(d));
            }}
          >
            ‹
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAnchor(startOfDay(new Date()))}
          >
            {t.common.today}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const d = new Date(anchor);
              if (view === "day") d.setDate(d.getDate() + 1);
              else if (view === "week") d.setDate(d.getDate() + 7);
              else if (view === "month") d.setMonth(d.getMonth() + 1);
              else d.setDate(d.getDate() + 30);
              setAnchor(startOfDay(d));
            }}
          >
            ›
          </Button>
        </div>
      </div>

      {grouped.length === 0 ? (
        <EmptyState title={t.calendar.empty} />
      ) : (
        <div className="space-y-4">
          {grouped.map(([day, list]) => (
            <div key={day} className="surface-card p-4">
              <h3 className="mb-3 text-sm font-medium text-foreground/80">
                {new Date(day + "T00:00:00").toLocaleDateString(undefined, {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
              </h3>
              <ul className="space-y-2">
                {list.map((e) => (
                  <li
                    key={e.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-border/50 bg-surface/40 p-3"
                  >
                    <button
                      onClick={() => openEdit(e)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{e.title}</span>
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-primary">
                          {t.calendar.category[e.category]}
                        </span>
                        {e.sourceModuleId === "tasks" ? (
                          <span className="text-[10px] text-muted-foreground">
                            {t.calendar.fromTasks}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {e.allDay
                          ? t.calendar.fields.allDay
                          : new Date(e.startsAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                        {e.location ? ` · ${e.location}` : ""}
                      </div>
                    </button>
                    {!e.sourceModuleId ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(e.id)}
                      >
                        <Trash2 />
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {editing ? t.calendar.editEvent : t.calendar.newEvent}
            </SheetTitle>
          </SheetHeader>
          <div className="mt-4 space-y-3">
            <F label={t.calendar.fields.title}>
              <Input
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </F>
            <F label={t.calendar.fields.description}>
              <Textarea
                value={draft.description ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, description: e.target.value })
                }
              />
            </F>
            <div className="grid grid-cols-2 gap-3">
              <F label={t.calendar.fields.startsAt}>
                <Input
                  type="datetime-local"
                  value={draft.startsAt}
                  onChange={(e) =>
                    setDraft({ ...draft, startsAt: e.target.value })
                  }
                />
              </F>
              <F label={t.calendar.fields.endsAt}>
                <Input
                  type="datetime-local"
                  value={draft.endsAt ? draft.endsAt.slice(0, 16) : ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      endsAt: e.target.value
                        ? new Date(e.target.value).toISOString()
                        : null,
                    })
                  }
                />
              </F>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                checked={Boolean(draft.allDay)}
                onCheckedChange={(c) =>
                  setDraft({ ...draft, allDay: Boolean(c) })
                }
                id="allDay"
              />
              <Label htmlFor="allDay">{t.calendar.fields.allDay}</Label>
            </div>
            <F label={t.calendar.fields.category}>
              <Select
                value={draft.category ?? "event"}
                onValueChange={(v) =>
                  setDraft({ ...draft, category: v as CalendarCategory })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CALENDAR_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {t.calendar.category[c]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </F>
            <F label={t.calendar.fields.location}>
              <Input
                value={draft.location ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, location: e.target.value })
                }
              />
            </F>
            <F label={t.calendar.fields.reminderAt}>
              <Input
                type="datetime-local"
                value={draft.reminderAt ? draft.reminderAt.slice(0, 16) : ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    reminderAt: e.target.value
                      ? new Date(e.target.value).toISOString()
                      : null,
                  })
                }
              />
            </F>
          </div>
          <SheetFooter className="mt-6">
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button onClick={submit}>{t.common.save}</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function F({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
