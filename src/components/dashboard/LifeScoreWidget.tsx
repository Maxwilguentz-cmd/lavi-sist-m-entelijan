import { Activity } from "lucide-react";
import { Widget } from "./Widget";
import { useT } from "@/i18n";
import { useLifeScore } from "@/core/lifescore/hooks";

export function LifeScoreWidget() {
  const t = useT();
  const { overall } = useLifeScore();
  return (
    <Widget title={t.lifeCenter.lifeScore} icon={<Activity />}>
      <div className="flex items-end justify-between">
        <div>
          <div className="font-display text-5xl font-semibold tracking-tight text-gradient-primary">
            {overall}
          </div>
          <div className="text-xs text-muted-foreground mt-1">/ 100</div>
        </div>
        <div className="text-right text-xs text-muted-foreground max-w-[140px]">
          {t.lifeCenter.emptyPlaceholder}
        </div>
      </div>
      <div className="mt-4 h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full bg-[image:var(--gradient-primary)]"
          style={{ width: `${overall}%` }}
        />
      </div>
    </Widget>
  );
}
