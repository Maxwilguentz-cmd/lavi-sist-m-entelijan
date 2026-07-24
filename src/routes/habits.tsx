import { createFileRoute } from "@tanstack/react-router";
import { Repeat } from "lucide-react";
import { ModulePlaceholder } from "@/components/ModulePlaceholder";
import { useT } from "@/i18n";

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
  return <ModulePlaceholder title={t.nav.habits} icon={<Repeat />} />;
}
