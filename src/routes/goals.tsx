import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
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
import { useT } from "@/i18n";
import { useGoals } from "@/modules/goals/context";
import type { Goal, GoalHorizon, GoalMilestone } from "@/modules/goals/types";
import type { Priority } from "@/core/models/common";
import { TASK_PRIORITIES } from "@/modules/tasks/types";
import { ProgressBar } from "@/components/modules/ProgressBar";
import { PriorityBadge } from "@/components/modules/PriorityBadge";
import { EmptyState } from "@/components/modules/EmptyState";
import { createId } from "@/core/models/ids";

export const Route = createFileRoute("/goals")({
  head: () => ({
    meta: [
      { title: "Objektif — OSLIFE" },
      { name: "description", content: "Jere objektif lavi ou nan OSLIFE." },
    ],
  }),
  component: GoalsPage,
});

const HORIZONS: GoalHorizon[] = ["short", "medium", "long"];

function GoalsPage() {
  const t = useT();
  const { goals, create, update, remove, updateProgress, toggleMilestone } =
    useGoals();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [draft, setDraft] = useState<Partial<Goal> & { title: string }>({
    title: "",
    horizon: "medium",
    priority: "medium",
    progress: 0,
    milestones: [],
  });

  function openNew() {
    setEditing(null);
    setDraft({
      title: "",
      horizon: "medium",
      priority: "medium",
      progress: 0,
      milestones: [],
    });
    setOpen(true);
  }
  function openEdit(g: Goal) {
    setEditing(g);
    setDraft({ ...g });
    setOpen(true);
  }
  async function submit() {
    if (!draft.title.trim()) return;
    if (editing) await update(editing.id, draft);
    else await create(draft);
    setOpen(false);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 md:px-6 py-6 md:py-8 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">
            {t.goals.title}
          </h1>
          <p className="text-sm text-muted-foreground">{t.goals.subtitle}</p>
        </div>
        <Button onClick={openNew}>
          <Plus /> {t.goals.newGoal}
        </Button>
      </header>

      {goals.length === 0 ? (
        <EmptyState
          title={t.goals.empty}
          action={
            <Button onClick={openNew}>
              <Plus /> {t.goals.newGoal}
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((g) => (
            <div key={g.id} className="surface-card p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <button
                  onClick={() => openEdit(g)}
                  className="min-w-0 text-left"
                >
                  <h3 className="font-medium">{g.title}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-primary">
                      {t.goals.horizon[g.horizon]}
                    </span>
                    <PriorityBadge priority={g.priority} />
                    {g.targetDate ? (
                      <span className="text-[10px] text-muted-foreground">
                        {g.targetDate}
                      </span>
                    ) : null}
                  </div>
                  {g.description ? (
                    <p className="mt-2 text-xs text-muted-foreground line-clamp-2">
                      {g.description}
                    </p>
                  ) : null}
                </button>
                <Button variant="ghost" size="icon" onClick={() => remove(g.id)}>
                  <Trash2 />
                </Button>
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{t.goals.fields.progress}</span>
                  <span>{g.progress}%</span>
                </div>
                <ProgressBar value={g.progress} />
                <div className="mt-2 flex items-center gap-1">
                  {[0, 25, 50, 75, 100].map((v) => (
                    <Button
                      key={v}
                      variant="outline"
                      size="sm"
                      onClick={() => updateProgress(g.id, v)}
                    >
                      {v}%
                    </Button>
                  ))}
                </div>
              </div>
              {g.milestones && g.milestones.length > 0 ? (
                <ul className="space-y-1.5">
                  {g.milestones.map((m) => (
                    <li key={m.id} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={m.done}
                        onCheckedChange={() => toggleMilestone(g.id, m.id)}
                      />
                      <span className={m.done ? "line-through text-muted-foreground" : ""}>
                        {m.title}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </div>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {editing ? t.goals.editGoal : t.goals.newGoal}
            </SheetTitle>
          </SheetHeader>
          <div className="mt-4 space-y-3">
            <F label={t.goals.fields.title}>
              <Input
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </F>
            <F label={t.goals.fields.description}>
              <Textarea
                value={draft.description ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, description: e.target.value })
                }
              />
            </F>
            <div className="grid grid-cols-2 gap-3">
              <F label={t.goals.fields.horizon}>
                <Select
                  value={draft.horizon ?? "medium"}
                  onValueChange={(v) =>
                    setDraft({ ...draft, horizon: v as GoalHorizon })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {HORIZONS.map((h) => (
                      <SelectItem key={h} value={h}>
                        {t.goals.horizon[h]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </F>
              <F label={t.goals.fields.priority}>
                <Select
                  value={draft.priority ?? "medium"}
                  onValueChange={(v) =>
                    setDraft({ ...draft, priority: v as Priority })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TASK_PRIORITIES.map((p) => (
                      <SelectItem key={p} value={p}>
                        {t.tasks.priority[p]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </F>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <F label={t.goals.fields.targetDate}>
                <Input
                  type="date"
                  value={draft.targetDate ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, targetDate: e.target.value || null })
                  }
                />
              </F>
              <F label={t.goals.fields.progress}>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={draft.progress ?? 0}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      progress: Math.max(
                        0,
                        Math.min(100, Number(e.target.value) || 0),
                      ),
                    })
                  }
                />
              </F>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>{t.goals.fields.milestones}</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      milestones: [
                        ...(d.milestones ?? []),
                        {
                          id: createId("mst"),
                          title: "",
                          done: false,
                        } as GoalMilestone,
                      ],
                    }))
                  }
                >
                  <Plus /> {t.goals.addMilestone}
                </Button>
              </div>
              <ul className="mt-2 space-y-2">
                {(draft.milestones ?? []).map((m, idx) => (
                  <li key={m.id} className="flex items-center gap-2">
                    <Checkbox
                      checked={m.done}
                      onCheckedChange={(c) => {
                        const list = [...(draft.milestones ?? [])];
                        list[idx] = { ...m, done: Boolean(c) };
                        setDraft({ ...draft, milestones: list });
                      }}
                    />
                    <Input
                      value={m.title}
                      onChange={(e) => {
                        const list = [...(draft.milestones ?? [])];
                        list[idx] = { ...m, title: e.target.value };
                        setDraft({ ...draft, milestones: list });
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          milestones: (draft.milestones ?? []).filter(
                            (x) => x.id !== m.id,
                          ),
                        })
                      }
                    >
                      <Trash2 />
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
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
