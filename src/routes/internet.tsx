import { createFileRoute } from "@tanstack/react-router";
import { Wifi } from "lucide-react";
import { ModulePlaceholder } from "@/components/ModulePlaceholder";
import { useT } from "@/i18n";

export const Route = createFileRoute("/internet")({
  head: () => ({
    meta: [
      { title: "Plan Entènèt — OSLIFE" },
      { name: "description", content: "Jere plan entènèt ou nan OSLIFE." },
    ],
  }),
  component: InternetPage,
});

function InternetPage() {
  const t = useT();
  return <ModulePlaceholder title={t.nav.internet} icon={<Wifi />} />;
}
