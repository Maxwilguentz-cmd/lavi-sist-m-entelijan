import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";
import { ModulePlaceholder } from "@/components/ModulePlaceholder";
import { useT } from "@/i18n";

export const Route = createFileRoute("/learning")({
  head: () => ({
    meta: [
      { title: "Aprantisaj — OSLIFE" },
      { name: "description", content: "Swiv aprantisaj ou nan OSLIFE." },
    ],
  }),
  component: LearningPage,
});

function LearningPage() {
  const t = useT();
  return <ModulePlaceholder title={t.nav.learning} icon={<GraduationCap />} />;
}
