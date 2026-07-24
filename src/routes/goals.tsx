import { createFileRoute } from "@tanstack/react-router";
import { Target } from "lucide-react";
import { ModulePlaceholder } from "@/components/ModulePlaceholder";
import { useT } from "@/i18n";

export const Route = createFileRoute("/goals")({
  head: () => ({
    meta: [
      { title: "Objektif — OSLIFE" },
      { name: "description", content: "Jere objektif lavi ou nan OSLIFE." },
    ],
  }),
  component: GoalsPage,
});

function GoalsPage() {
  const t = useT();
  return <ModulePlaceholder title={t.nav.goals} icon={<Target />} />;
}
