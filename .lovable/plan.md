## Phase 1B — Productivity Core

Build four full modules (Tasks, Calendar, Habits, Goals) on top of the existing Core Engine without touching design tokens, shell, or Life Score/activity/notification foundations. Each module gets: extended types → repository (already exists) → domain hooks → UI screen replacing its current `ModulePlaceholder`. Cross-module wiring goes through the Core hooks (`useLogActivity`, `useContributeScore`, `useOSLife`'s `notify`) and `oslifeBus`, so modules stay decoupled.

### Architecture recap (what we reuse, unchanged)

- `src/data/index.ts` factory → all repositories (`tasksRepository`, `habitsRepository`, `habitCompletionsRepository`, `calendarRepository`, `goalsRepository`) already provisioned. Backend-agnostic.
- `OSLifeProvider` (`src/core/store/context.tsx`) → `logActivity`, `notify`, `contributeScore`. No changes.
- `oslifeBus` → typed pub/sub for cross-module reactions.
- Existing UI primitives (`surface-card`, buttons, inputs from shadcn), `ModulePlaceholder` pattern, i18n via `useT`, activity feed widget, Life Score widget.

Each module owns a small React context + hook that wraps its repository (mirroring `profile/context.tsx`), exposes CRUD, and calls the Core hooks on domain events. Modules never import each other's internals — cross-module reactions listen on `oslifeBus`.

### Files to create

Tasks module (`src/modules/tasks/`)
- `types.ts` — extend: add `category`, `reminderAt`, `checklist: {id,text,done}[]`, `subtaskIds`, `recurrence?: RecurrenceRule`, `templateId?`, replace `Status` with `TaskStatus = "inbox"|"planned"|"in_progress"|"done"|"archived"`.
- `templates/repository.ts` — `getCollection<TaskTemplate>("module:task-templates")`.
- `context.tsx` — `TasksProvider` + `useTasks()` hook: state, `create`, `update`, `remove`, `complete`, `uncomplete`, `duplicateFromTemplate`, `spawnNextRecurrence`. On complete → `logActivity({type:"task.completed"})`, `contributeScore({category:"productivity", value: priority→score})`, `oslifeBus.emit("task.completed", task)`.
- `hooks.ts` — derived selectors: `useTasksFiltered({status, priority, category, tag, search, sort})`, `useTaskStats()` (counts by status, completion rate 7d/30d, streaks).
- `recurrence.ts` — small helper to compute next occurrence from `RecurrenceRule`.

Calendar module (`src/modules/calendar/`)
- `types.ts` — extend `CalendarEvent` with `category: "event"|"deadline"|"birthday"|"study"|"appointment"`, `reminderAt`, `sourceModuleId?`, `sourceId?` (for task-deadline mirroring).
- `context.tsx` — provider + CRUD; on create → activity event.
- `hooks.ts` — `useEventsInRange(from,to)`, `useEventsForDay(date)`, `useAgenda(limit)`.
- `bridges/tasksBridge.ts` — subscribes to `oslifeBus` "task.*" events; mirrors task deadlines as read-only calendar entries (`sourceModuleId:"tasks"`). Mounted once from `CalendarProvider`.

Habits module (`src/modules/habits/`)
- `types.ts` — extend `Habit` with `category`, `reminderAt`, `linkedGoalId?`, `xpPerCompletion`. Add `HabitBadge` type and `xp`/`badges` fields tracked per habit (kept in a new `habitStatsRepository = getCollection<HabitStat>("module:habit-stats")` keyed by habitId).
- `context.tsx` — provider + CRUD, `toggleCompletion(habitId,date)`. On completion → activity, `contributeScore({category:"discipline"})`, update streaks + XP, award badge thresholds (7/30/100 completions), `oslifeBus.emit("habit.completed", …)`.
- `hooks.ts` — `useHabitStats(habitId)` (current/longest streak, weekly/monthly rate), `useTodayHabits()`.

Goals module (`src/modules/goals/`)
- `types.ts` — extend `Goal` with `horizon: "short"|"medium"|"long"`, `priority`, `reminderAt`, `milestones: {id,title,done,dueDate?}[]`, `linkedTaskIds?`, `linkedHabitIds?`.
- `context.tsx` — provider + CRUD; `updateProgress(id, pct)` logs activity + `contributeScore("goals")`; on 100 → `goal.completed` activity.
- `hooks.ts` — `useGoalStats()`, `useActiveGoals()`.
- `bridges/tasksBridge.ts` — subscribes to `oslifeBus` "task.completed"; if the task's `projectId`/`goalId` matches a goal, nudges `progress` and/or ticks a milestone.

Routes (replace each placeholder with a real screen; keep shell + head())
- `src/routes/tasks.tsx` — list + filters + sort + search + create/edit sheet, subtasks/checklist inline, stats strip.
- `src/routes/calendar.tsx` — view switcher (day/week/month/agenda), event dialog.
- `src/routes/habits.tsx` — habit grid with today toggles + streak/XP badges + create/edit dialog.
- `src/routes/goals.tsx` — goal cards with progress bar, milestone list, edit dialog.

Small UI leaves used across these routes (built from existing shadcn primitives, no new visual patterns)
- `src/components/modules/PriorityBadge.tsx`, `StatusBadge.tsx`, `ProgressBar.tsx`, `EmptyState.tsx` (thin wrapper reusing `ModulePlaceholder` styling for in-page empties).

Bus event map addition
- `src/core/events/bus.ts` — extend `OSLifeEventMap` with `"task.completed" | "task.created" | "habit.completed" | "goal.progress" | "goal.completed"` payload types. This is the one Core file we touch; it's the extension seam the engine was designed for.

### Files to modify

- `src/core/events/bus.ts` — add new event keys above.
- `src/i18n/{ht,en,fr}.ts` — add `tasks`, `calendar`, `habits`, `goals` sub-dictionaries (labels, statuses, priorities, empty states, buttons). Haitian Creole is primary.
- `src/routes/{tasks,calendar,habits,goals}.tsx` — swap `ModulePlaceholder` for the real screens; keep existing `head()` meta.
- `src/routes/__root.tsx` — mount `TasksProvider`, `CalendarProvider`, `HabitsProvider`, `GoalsProvider` inside `OSLifeProvider` so their bridges subscribe to the bus at app start. (Order: OSLife → Goals → Habits → Calendar → Tasks so bridges are ready before task events fire.)
- `src/components/dashboard/PlaceholderWidgets.tsx` — light rewire only for `TasksTodayWidget`, `HabitsWidget`, `GoalsWidget`, `UpcomingWidget` to read from the new hooks. Same markup, same tokens, just real data with an empty fallback. Other widgets untouched.
- `src/modules/{tasks,habits,goals,calendar}/module.ts` — flip `enabled: true`.

### How each module connects to the Core Engine

```text
UI (route screen)
  │  useTasks() / useHabits() / useGoals() / useCalendar()
  ▼
Module context (per module)
  │  reads/writes ─────────►  moduleRepository (getCollection)
  │  on domain event ───────►  useLogActivity()      → activities feed
  │                        ─►  useContributeScore()  → Life Score
  │                        ─►  useOSLife().notify()  → notification bell
  │                        ─►  oslifeBus.emit(...)   → other modules
  ▼
oslifeBus  ◄── bridges (calendar/tasks, goals/tasks) subscribe here
```

- Tasks ↔ Goals: `goals/bridges/tasksBridge.ts` listens to `task.completed`; if `task.meta.goalId` (or `projectId` mapped to a goal) matches, calls `goalsContext.updateProgress`.
- Habits ↔ Life Score: `habits/context` calls `contributeScore({category:"discipline", value: streakScore, weight})` on every completion; longer streak → higher value.
- Calendar ↔ Tasks: `calendar/bridges/tasksBridge.ts` listens to `task.created`/`task.updated`/`task.deleted` and mirrors any task with a `dueDate` as a read-only `CalendarEvent{category:"deadline", sourceModuleId:"tasks", sourceId:task.id}`.
- All modules → activity feed + notifications: every CRUD action that matters (`complete`, `progress`, `milestone.done`) logs one activity; reminders fire via `notify()`.

### Out of scope (explicitly not doing)

- No design system, no new visual language, no shell/nav changes beyond wiring providers.
- No cloud/backend swap — repositories stay on the local adapter through `@/data`.
- No AI Coach, no Finance/Learning/Notes/Journal/Health/Internet features.
- No changes to Life Score categories or weights — Productivity/Discipline/Goals categories already exist.

### Verification after implementation

- `tsgo` (typecheck) clean.
- Manual smoke via preview: create a task with a due date → appears on `/calendar` as a deadline; complete it → activity feed shows the event and Life Score's Productivity bar moves; toggle a habit two days in a row → streak = 2, Discipline moves; edit a goal's milestone to done → Goals score moves and activity logs.

Awaiting approval to implement.
