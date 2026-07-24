import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckSquare, Plus, LayoutTemplate } from "lucide-react";
import { useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTasks } from "@/modules/tasks/hooks";
import { TaskCard } from "@/modules/tasks/components/TaskCard";
import { TaskFilters } from "@/modules/tasks/components/TaskFilters";
import { TaskStats } from "@/modules/tasks/components/TaskStats";
import { TaskForm, type TaskDraft } from "@/modules/tasks/components/TaskForm";
import type { Task } from "@/modules/tasks/types";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "Travay — OSLIFE" },
      { name: "description", content: "Jere travay ou nan OSLIFE." },
    ],
  }),
  component: TasksPage,
});

function TasksPage() {
  const t = useT();
  const {
    tasks,
    loading,
    categories,
    filters,
    setFilters,
    sortKey,
    setSortKey,
    stats,
    templates,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    reopenTask,
    archiveTask,
    saveAsTemplate,
    createFromTemplate,
  } = useTasks();

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  function openCreate() {
    setEditingTask(null);
    setFormOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setFormOpen(true);
  }

  function handleSubmit(draft: TaskDraft) {
    const tags = draft.tagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: draft.title.trim(),
      description: draft.description.trim() || undefined,
      notes: draft.notes.trim() || undefined,
      status: draft.status,
      priority: draft.priority === "none" ? undefined : draft.priority,
      category: draft.category.trim() || undefined,
      tags,
      dueDate: draft.dueDate || null,
      reminderAt: draft.reminderAt
        ? new Date(draft.reminderAt).toISOString()
        : null,
      subtasks: draft.subtasks,
      checklist: draft.checklist,
      recurrence: draft.recurrenceEnabled
        ? { frequency: draft.recurrenceFrequency }
        : null,
    };

    if (editingTask) {
      updateTask(editingTask.id, payload);
    } else {
      createTask(payload);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 md:px-6 py-8 md:py-10 space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary [&_svg]:h-5 [&_svg]:w-5">
            <CheckSquare />
          </div>
          <div>
            <h1 className="font-display text-xl md:text-2xl font-semibold tracking-tight">
              {t.nav.tasks}
            </h1>
            <p className="text-xs text-muted-foreground">{t.tasks.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {templates.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <LayoutTemplate className="h-4 w-4" />
                  {t.tasks.templates}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {templates.map((tpl) => (
                  <DropdownMenuItem
                    key={tpl.id}
                    onClick={() => createFromTemplate(tpl.id)}
                  >
                    {tpl.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <Button onClick={openCreate} size="sm">
            <Plus className="h-4 w-4" />
            {t.tasks.newTask}
          </Button>
        </div>
      </div>

      <TaskStats stats={stats} />

      <TaskFilters
        filters={filters}
        onFiltersChange={setFilters}
        sortKey={sortKey}
        onSortKeyChange={setSortKey}
        categories={categories}
      />

      {!loading && tasks.length === 0 && (
        <div className="surface-card p-10 text-center text-sm text-muted-foreground">
          {t.tasks.empty}
        </div>
      )}

      <div className="space-y-2">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggleComplete={() =>
              task.status === "completed"
                ? reopenTask(task.id)
                : completeTask(task.id)
            }
            onEdit={() => openEdit(task)}
            onDelete={() => deleteTask(task.id)}
            onArchive={() => archiveTask(task.id)}
            onSaveAsTemplate={() => saveAsTemplate(task, task.title)}
          />
        ))}
      </div>

      <TaskForm
        open={formOpen}
        onOpenChange={setFormOpen}
        task={editingTask}
        categories={categories}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
