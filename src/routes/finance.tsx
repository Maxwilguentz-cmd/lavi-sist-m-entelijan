import { createFileRoute } from "@tanstack/react-router";
import { Wallet } from "lucide-react";
import { ModulePlaceholder } from "@/components/ModulePlaceholder";
import { useT } from "@/i18n";

export const Route = createFileRoute("/finance")({
  head: () => ({
    meta: [
      { title: "Finans — OSLIFE" },
      { name: "description", content: "Jere finans pèsonèl ou nan OSLIFE." },
    ],
  }),
  component: FinancePage,
});

function FinancePage() {
  const t = useT();
  return <ModulePlaceholder title={t.nav.finance} icon={<Wallet />} />;
}
