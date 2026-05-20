import { ActivityHeatmapCard } from "./activity-heatmap-card";

function LogbookIntro() {
  return (
    <p className="text-semantic-text-neutral-secondary text-body leading-body font-body">
      날짜를 눌러 새 등반 기록을 추가하세요.
    </p>
  );
}

export function LogbookPage() {
  return (
    <div className="flex flex-col gap-6">
      <LogbookIntro />
      <ActivityHeatmapCard />
    </div>
  );
}
