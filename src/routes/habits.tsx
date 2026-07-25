import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Flame, Trash2, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
import { useT } from "@/i18n";
import { useHabits } from "@/modules/habits/context";
import { useHabitCompletionRate } from "@/modules/habits/hooks";
import type { Habit } from "@/modules/habits/types";
import type { RecurrenceFrequency } from "@/core/models/common";
import { EmptyState } from "@/components/modules/EmptyState";

export const Route = createFileRoute("/habits")({
  head: () => ({
    meta: [
      { title: "Abitid — OSLIFE" },
      { name: "description", content: "Konstwi abitid pozitif nan OSLIFE." },
    ],
  }),
  component: HabitsPage,
});

function HabitsPage() {
  const t = useT();
  const { habits, stats, isCompletedOn, toggleCompletion, create, update, remove } =
    useHabits();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Habit | null>(null);
  const [draft, setDraft] = useState<Partial<Habit> & { name: string }>({
    name: "",
    cadence: { frequency: "daily" },
    xpPerCompletion: 10,
  });

  const today = new Date().toISOString().slice(0, 10);

  function openNew() {
    setEditing(null);
    setDraft({
      name: "",
      cadence: { frequency: "daily" },
      xpPerCompletion: 10,
    });
    setOpen(true);
  }
  function openEdit(h: Habit) {
    setEditing(h);
    setDraft({ ...h });
    setOpen(true);
  }
  async function submit() {
    if (!draft.name.trim()) return;
    if (editing) await update(editing.id, draft);
    else await create(draft);
    setOpen(false);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 md:px-6 py-6 md:py-8 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">
            {t.habits.title}
          </h1>
          <p className="text-sm text-muted-foreground">{t.habits.subtitle}</p>
        </div>
        <Button onClick={openNew}>
          <Plus /> {t.habits.newHabit}
        </Button>
      </header>

      {habits.length === 0 ? (
        <EmptyState
          title={t.habits.empty}
          action={
            <Button onClick={openNew}>
              <Plus /> {t.habits.newHabit}
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {habits.map((h) => (
            <HabitCard
              key={h.id}
              habit={h}
              doneToday={isCompletedOn(h.id, today)}
              onToggle={() => toggleCompletion(h.id)}
              onEdit={() => openEdit(h)}
              onDelete={() => remove(h.id)}
              streak={stats[h.id]?.currentStreak ?? 0}
              longest={stats[h.id]?.longestStreak ?? 0}
              xp={stats[h.id]?.xp ?? 0}
              badges={stats[h.id]?.badges.length ?? 0}
            />
          ))}
        </div>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {editing ? t.habits.editHabit : t.habits.newHabit}
            </SheetTitle>
          </SheetHeader>
          <div className="mt-4 space-y-3">
            <F label={t.habits.fields.name}>
              <Input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </F>
            <F label={t.habits.fields.description}>
              <Textarea
                value={draft.description ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, description: e.target.value })
                }
              />
            </F>
            <div className="grid grid-cols-2 gap-3">
              <F label={t.habits.fields.frequency}>
                <Select
                  value={draft.cadence?.frequency ?? "daily"}
                  onValueChange={(v) =>
                    setDraft({
                      ...draft,
                      cadence: { frequency: v as RecurrenceFrequency },
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">
                      {t.habits.frequency.daily}
                    </SelectItem>
                    <SelectItem value="weekly">
                      {t.habits.frequency.weekly}
                    </SelectItem>
                    <SelectItem value="monthly">
                      {t.habits.frequency.monthly}
                    </SelectItem>
                    <SelectItem value="yearly">
                      {t.habits.frequency.yearly}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </F>
              <F label={t.habits.fields.category}>
                <Input
                  value={draft.category ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, category: e.target.value })
                  }
                />
              </F>
            </div>
            <F label={t.habits.fields.xp}>
              <Input
                type="number"
                min={1}
                value={draft.xpPerCompletion ?? 10}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    xpPerCompletion: Number(e.target.value) || 10,
                  })
                }
              />
            </F>
            <F label={t.habits.fields.reminderAt}>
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

function HabitCard({
  habit,
  doneToday,
  onToggle,
  onEdit,
  onDelete,
  streak,
  longest,
  xp,
  badges,
}: {
  habit: Habit;
  doneToday: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  streak: number;
  longest: number;
  xp: number;
  badges: number;
}) {
  const t = useT();
  const weekRate = useHabitCompletionRate(habit.id, 7);
  return (
    <div className="surface-card p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <button onClick={onEdit} className="text-left min-w-0">
          <h3 className="font-medium truncate">{habit.name}</h3>
          {habit.description ? (
            <p className="text-xs text-muted-foreground line-clamp-2">
              {habit.description}
            </p>
          ) : null}
          <p className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">
            {t.habits.frequency[habit.cadence.frequency]}
            {habit.category ? ` · ${habit.category}` : ""}
          </p>
        </button>
        <Button variant="ghost" size="icon" onClick={onDelete}>
          <Trash2 />
        </Button>
      </div>
      <div className="grid grid-cols-4 gap-2 text-center">
        <MiniStat
          icon={<Flame />}
          label={t.habits.stats.streak}
          value={streak}
        />
        <MiniStat label={t.habits.stats.longest} value={longest} />
        <MiniStat label={t.habits.stats.xp} value={xp} />
        <MiniStat
          icon={<Award />}
          label={t.habits.stats.badges}
          value={badges}
        />
      </div>
      <div className="text-xs text-muted-foreground">
        {t.habits.stats.week}: {weekRate}%
      </div>
      <Button
        variant={doneToday ? "outline" : "default"}
        onClick={onToggle}
        className="w-full"
      >
        {doneToday ? t.habits.doneToday : t.habits.markDone}
      </Button>
    </div>
  );
}

function MiniStat({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-lg border border-border/50 bg-surface/40 p-2">
      <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wide text-muted-foreground [&_svg]:h-3 [&_svg]:w-3">
        {icon}
        <span>{label}</span>
      </div>
      <div className="font-display font-semibold">{value}</div>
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
