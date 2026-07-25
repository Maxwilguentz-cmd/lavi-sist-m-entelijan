import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Search, Trash2, Check, Undo2, Archive } from "lucide-react";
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
import { useTasks } from "@/modules/tasks/context";
import { useTasksFiltered, useTaskStats } from "@/modules/tasks/hooks";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskStatus,
} from "@/modules/tasks/types";
import type { Priority } from "@/core/models/common";
import { PriorityBadge } from "@/components/modules/PriorityBadge";
import { StatusBadge } from "@/components/modules/StatusBadge";
import { EmptyState } from "@/components/modules/EmptyState";
import { createId } from "@/core/models/ids";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "Travay — OSLIFE" },
      { name: "description", content: "Jere travay ou nan OSLIFE." },
    ],
  }),
  component: TasksPage,
});

type Draft = Partial<Task> & { title: string };

function emptyDraft(): Draft {
  return {
    title: "",
    status: "inbox",
    priority: "medium",
    checklist: [],
  };
}

function TasksPage() {
  const t = useT();
  const { create, update, remove, complete, uncomplete, toggleChecklist } =
    useTasks();
  const stats = useTaskStats();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");
  const [sort, setSort] = useState<"created" | "due" | "priority" | "title">(
    "created",
  );
  const filtered = useTasksFiltered({
    search,
    status: statusFilter,
    priority: priorityFilter,
    sort,
  });

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft());

  function openNew() {
    setEditing(null);
    setDraft(emptyDraft());
    setOpen(true);
  }
  function openEdit(task: Task) {
    setEditing(task);
    setDraft({ ...task });
    setOpen(true);
  }

  async function submit() {
    if (!draft.title.trim()) return;
    if (editing) {
      await update(editing.id, draft);
    } else {
      await create(draft);
    }
    setOpen(false);
  }

  function addChecklistItem() {
    setDraft((d) => ({
      ...d,
      checklist: [
        ...(d.checklist ?? []),
        { id: createId("cl"), text: "", done: false },
      ],
    }));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 md:px-6 py-6 md:py-8 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">
            {t.tasks.title}
          </h1>
          <p className="text-sm text-muted-foreground">{t.tasks.subtitle}</p>
        </div>
        <Button onClick={openNew}>
          <Plus /> {t.tasks.newTask}
        </Button>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Stat label={t.tasks.stats.total} value={stats.total} />
        <Stat label={t.tasks.stats.done} value={stats.done} />
        <Stat label={t.tasks.stats.dueToday} value={stats.dueToday} />
        <Stat label={t.tasks.stats.overdue} value={stats.overdue} />
        <Stat label={t.tasks.stats.completionRate} value={`${stats.rate}%`} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-8"
            placeholder={t.common.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as TaskStatus | "all")}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder={t.tasks.fields.status} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.common.all}</SelectItem>
            {TASK_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {t.tasks.status[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={priorityFilter}
          onValueChange={(v) => setPriorityFilter(v as Priority | "all")}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder={t.tasks.fields.priority} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.common.all}</SelectItem>
            {TASK_PRIORITIES.map((p) => (
              <SelectItem key={p} value={p}>
                {t.tasks.priority[p]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder={t.common.sort} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="created">Created</SelectItem>
            <SelectItem value="due">Due</SelectItem>
            <SelectItem value="priority">Priority</SelectItem>
            <SelectItem value="title">Title</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={t.tasks.empty}
          action={
            <Button onClick={openNew}>
              <Plus /> {t.tasks.newTask}
            </Button>
          }
        />
      ) : (
        <ul className="space-y-2">
          {filtered.map((task) => (
            <li key={task.id} className="surface-card p-4">
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={task.status === "done"}
                  onCheckedChange={() =>
                    task.status === "done"
                      ? uncomplete(task.id)
                      : complete(task.id)
                  }
                  className="mt-1"
                />
                <button
                  onClick={() => openEdit(task)}
                  className="flex-1 min-w-0 text-left"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={
                        task.status === "done"
                          ? "line-through text-muted-foreground"
                          : "font-medium"
                      }
                    >
                      {task.title}
                    </span>
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                    {task.dueDate ? (
                      <span className="text-xs text-muted-foreground">
                        {task.dueDate}
                      </span>
                    ) : null}
                  </div>
                  {task.description ? (
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {task.description}
                    </p>
                  ) : null}
                  {task.checklist && task.checklist.length > 0 ? (
                    <ul className="mt-2 space-y-1">
                      {task.checklist.map((c) => (
                        <li
                          key={c.id}
                          className="flex items-center gap-2 text-xs"
                        >
                          <Checkbox
                            checked={c.done}
                            onCheckedChange={() =>
                              toggleChecklist(task.id, c.id)
                            }
                          />
                          <span
                            className={
                              c.done
                                ? "line-through text-muted-foreground"
                                : ""
                            }
                          >
                            {c.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </button>
                <div className="flex items-center gap-1">
                  {task.status !== "archived" ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        update(task.id, { status: "archived" })
                      }
                      title={t.tasks.actions.archive}
                    >
                      <Archive />
                    </Button>
                  ) : null}
                  {task.status === "done" ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => uncomplete(task.id)}
                      title={t.tasks.actions.uncomplete}
                    >
                      <Undo2 />
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => complete(task.id)}
                      title={t.tasks.actions.complete}
                    >
                      <Check />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(task.id)}
                    title={t.common.delete}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {editing ? t.tasks.editTask : t.tasks.newTask}
            </SheetTitle>
          </SheetHeader>
          <div className="mt-4 space-y-3">
            <Field label={t.tasks.fields.title}>
              <Input
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </Field>
            <Field label={t.tasks.fields.description}>
              <Textarea
                value={draft.description ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, description: e.target.value })
                }
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.tasks.fields.status}>
                <Select
                  value={draft.status ?? "inbox"}
                  onValueChange={(v) =>
                    setDraft({ ...draft, status: v as TaskStatus })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TASK_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {t.tasks.status[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label={t.tasks.fields.priority}>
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
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.tasks.fields.category}>
                <Input
                  value={draft.category ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, category: e.target.value })
                  }
                />
              </Field>
              <Field label={t.tasks.fields.dueDate}>
                <Input
                  type="date"
                  value={draft.dueDate ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, dueDate: e.target.value || null })
                  }
                />
              </Field>
            </div>
            <Field label={t.tasks.fields.tags}>
              <Input
                value={draft.tags?.join(", ") ?? ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    tags: e.target.value
                      .split(",")
                      .map((x) => x.trim())
                      .filter(Boolean),
                  })
                }
              />
            </Field>
            <Field label={t.tasks.fields.reminderAt}>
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
            </Field>
            <Field label={t.tasks.fields.notes}>
              <Textarea
                value={draft.notes ?? ""}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              />
            </Field>

            <div>
              <div className="flex items-center justify-between">
                <Label>{t.tasks.fields.checklist}</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={addChecklistItem}
                >
                  <Plus /> {t.common.add}
                </Button>
              </div>
              <ul className="mt-2 space-y-2">
                {(draft.checklist ?? []).map((item, idx) => (
                  <li key={item.id} className="flex items-center gap-2">
                    <Checkbox
                      checked={item.done}
                      onCheckedChange={(c) => {
                        const list = [...(draft.checklist ?? [])];
                        list[idx] = { ...item, done: Boolean(c) };
                        setDraft({ ...draft, checklist: list });
                      }}
                    />
                    <Input
                      value={item.text}
                      onChange={(e) => {
                        const list = [...(draft.checklist ?? [])];
                        list[idx] = { ...item, text: e.target.value };
                        setDraft({ ...draft, checklist: list });
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        const list = (draft.checklist ?? []).filter(
                          (x) => x.id !== item.id,
                        );
                        setDraft({ ...draft, checklist: list });
                      }}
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

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="surface-card p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-xl font-semibold">{value}</div>
    </div>
  );
}

function Field({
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
