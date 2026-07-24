import { createFileRoute } from "@tanstack/react-router";
import { Calendar } from "lucide-react";
import { ModulePlaceholder } from "@/components/ModulePlaceholder";
import { useT } from "@/i18n";

export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      { title: "Kalandriye — OSLIFE" },
      { name: "description", content: "Planifye jou ou nan OSLIFE." },
    ],
  }),
  component: CalendarPage,
});

function CalendarPage() {
  const t = useT();
  return <ModulePlaceholder title={t.nav.calendar} icon={<Calendar />} />;
}
