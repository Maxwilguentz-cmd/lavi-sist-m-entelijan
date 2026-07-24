import { createFileRoute } from "@tanstack/react-router";
import { CheckSquare } from "lucide-react";
import { ModulePlaceholder } from "@/components/ModulePlaceholder";
import { useT } from "@/i18n";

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
  return <ModulePlaceholder title={t.nav.tasks} icon={<CheckSquare />} />;
}
