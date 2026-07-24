import { createFileRoute } from "@tanstack/react-router";
import { StickyNote } from "lucide-react";
import { ModulePlaceholder } from "@/components/ModulePlaceholder";
import { useT } from "@/i18n";

export const Route = createFileRoute("/notes")({
  head: () => ({
    meta: [
      { title: "Nòt — OSLIFE" },
      { name: "description", content: "Kenbe nòt ou nan OSLIFE." },
    ],
  }),
  component: NotesPage,
});

function NotesPage() {
  const t = useT();
  return <ModulePlaceholder title={t.nav.notes} icon={<StickyNote />} />;
}
