import { createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { ModulePlaceholder } from "@/components/ModulePlaceholder";
import { useT } from "@/i18n";

export const Route = createFileRoute("/coach")({
  head: () => ({
    meta: [
      { title: "AI Kòch — OSLIFE" },
      {
        name: "description",
        content: "Kòch pèsonèl AI ou nan OSLIFE.",
      },
    ],
  }),
  component: CoachPage,
});

function CoachPage() {
  const t = useT();
  return <ModulePlaceholder title={t.nav.coach} icon={<Sparkles />} />;
}
