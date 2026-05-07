import { ActivityHeatmapCard } from "./activity-heatmap-card";

function LogbookIntro() {
  return (
    <p className="text-base leading-6 font-medium text-(--color-semantic-text-neutral-secondary)">
      날짜를 눌러 기록을 확인하거나 새 기록을 추가하세요.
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
