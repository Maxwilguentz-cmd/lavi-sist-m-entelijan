# Phase 1 — OSLIFE Core Engine

Purpose: build the invisible functional layer that every future module (Tasks, Finance, Habits, etc.) plugs into. No visual redesign. Widget layouts and empty states stay identical; new hooks return empty data today so rendering is unchanged. All persistence goes through the existing repository interface so a Firebase / API adapter can replace `localAdapter` later without touching module code.

## Architecture overview

```text
src/
├── core/                        (NEW — the engine)
│   ├── models/                  shared TypeScript types
│   ├── events/                  typed pub/sub bus
│   ├── store/                   central React store (context + reducer)
│   ├── modules/                 module registry + descriptor
│   ├── activity/                unified activity timeline
│   ├── lifescore/               category scoring engine
│   └── notifications/           reminders + alerts + AI suggestions
├── modules/
│   ├── profile/                 (existing — untouched)
│   └── {tasks,calendar,habits,finance,learning,goals,
│         projects,notes,journal,health,internet}/
│         └── {types,repository,module}.ts  (stubs only — no UI)
└── data/                        (existing repository abstraction — reused)
```

## 1. Central state (`src/core/store/`)

- `OSLifeProvider` mounted in `__root.tsx` inside `ProfileProvider`.
- `useReducer` + typed event bus. Actions: `activity/logged`, `notification/created`, `notification/read`, `score/contribute`, `score/recompute`.
- Hooks: `useOSLife`, `useActivityFeed`, `useLifeScore`, `useNotifications`, `useModuleRegistry`.
- Hydrates from repositories on mount; all writes go through the repo layer — no direct `localStorage` calls anywhere in `core/` or `modules/`.

## 2. Shared data models (`src/core/models/`)

- `ids.ts` — `createId()`, branded `EntityId`.
- `common.ts` — `Timestamped`, `Tagged`, `Priority`, `Status`, `RecurrenceRule`, `MoneyAmount { amount, currency }`.
- `module.ts` — `ModuleId` union covering all 11 future modules.
- `activity.ts`, `notification.ts`, `lifescore.ts` — described below.

## 3. Module registry (`src/core/modules/`)

- `ModuleDescriptor { id, labelKey, icon, route, contributesTo: LifeScoreCategory[] }`.
- `registry.ts` collects descriptors from each stub module. Prepared for sidebar consumption; nav files are NOT refactored in this phase.

## 4. Life Score foundation (`src/core/lifescore/`)

- Categories: `productivity, learning, finance, health, discipline, goals` (0–100 each).
- `LifeScoreContribution { moduleId, category, value, weight, at }` — any module pushes contributions.
- `computeLifeScore(contributions, config)` — weighted average per category → weighted overall. Config centralized so weights are tunable.
- `LifeScoreWidget` reads `useLifeScore()`. Empty contributions ⇒ score 0 (same as today). Layout unchanged.

## 5. Activity tracking (`src/core/activity/`)

- `ActivityEvent { id, moduleId, type, title, description?, at, meta? }`.
- `activityRepository` (collection repo, capped to last ~500, newest-first).
- `logActivity(event)` helper dispatches to the store and persists.
- `RecentActivityWidget` reads `useActivityFeed()`; empty feed ⇒ existing empty placeholder renders exactly as today.

## 6. Notifications (`src/core/notifications/`)

- `Notification { id, kind: "reminder" | "alert" | "suggestion", moduleId?, title, body?, at, readAt?, dueAt?, actionHref? }`.
- `notificationRepository` (collection) + `useNotifications()` with `markRead`, `dismiss`, `schedule`.
- `"suggestion"` kind reserved for future AI Coach.
- Topbar bell shows unread count badge only when count > 0; today count is 0, so the bell renders exactly as before.

## 7. Event bus (`src/core/events/bus.ts`)

- Small typed emitter (`on/off/emit`). Modules stay decoupled: e.g. `task.completed` → Life Score + Activity listen and react.

## Backend-agnostic persistence

- Every `core/*/repository.ts` and `modules/*/repository.ts` depends only on `CollectionRepository<T>` / `KeyValueRepository` from `src/data/repository.ts`.
- No `localStorage`, `window`, or JSON I/O in module code. Swapping to Firebase / a REST API = writing one new adapter in `src/data/` and pointing a factory at it. No module edits.
- A tiny `src/data/index.ts` factory (`getCollection<T>(namespace)`) is added so modules import from `@/data` rather than `@/data/local/localAdapter` directly — this is the single swap point later.

## Files to create

- `src/core/models/{ids,common,module,activity,notification,lifescore,index}.ts`
- `src/core/events/bus.ts`
- `src/core/store/{context,reducer,hooks,persistence}.tsx`
- `src/core/modules/{descriptor,registry}.ts`
- `src/core/activity/{repository,hooks,log}.ts`
- `src/core/lifescore/{config,compute,hooks}.ts`
- `src/core/notifications/{repository,hooks}.ts`
- `src/data/index.ts` (factory over the existing local adapter)
- `src/modules/<module>/{types,repository,module}.ts` for each of the 11 stub modules

## Files to modify

- `src/routes/__root.tsx` — mount `<OSLifeProvider>` inside `ProfileProvider`. Provider chain: `QueryClient → Profile → OSLife → I18n → AppShell`.
- `src/components/dashboard/LifeScoreWidget.tsx` — read from `useLifeScore()`. Visuals and empty-state (score 0, 0% bar) preserved exactly.
- `src/components/dashboard/PlaceholderWidgets.tsx` — `RecentActivityWidget` reads `useActivityFeed()`; empty feed keeps the existing `WidgetPlaceholder` rendering. Other widgets untouched.
- `src/components/layout/Topbar.tsx` — bell shows unread badge only if `unread > 0`; current appearance preserved when count is 0.

Nothing else in Phase 0 is touched: `AppShell`, sidebar, mobile nav, routes, profile, i18n, design tokens, `styles.css`.

## How it connects to Phase 0

- Reuses `data/repository.ts` + `localAdapter.ts` — no parallel storage layer.
- Sits inside the existing provider chain — `ProfileProvider` still owns identity + theme.
- Empty stores today ⇒ every widget renders bit-for-bit like Phase 0.
- Future modules only need to (a) register a `ModuleDescriptor`, (b) call `logActivity` / `contributeScore` / `notify`, (c) use `getCollection<T>()` for storage. No coupling between modules.

## Non-goals for Phase 1

- No module UI (Tasks list, Finance ledger, etc.).
- No AI Coach logic (slot reserved via `"suggestion"` notifications).
- No sidebar refactor to registry (prepared, not swapped).
- No Firebase/Cloud adapter yet — designed for it, not built.

Once approved I will implement in one pass and stop.
