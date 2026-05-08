import { routeProblemGroups } from "../model/route-problems";
import { RouteProblemGrid } from "./route-problem-grid";

interface WallRouteSelectionPageProps {
  wallId: string;
}

const gymNameByWallId: Record<string, string> = {
  "101": "더클라임 강남점",
  "102": "더클라임 신논현점",
  "103": "더클라임 연남점",
  "104": "더클라임 사당점",
  "201": "서울숲 클라이밍",
  "301": "볼더프렌즈",
};

export function WallRouteSelectionPage({ wallId }: WallRouteSelectionPageProps) {
  const gymName = gymNameByWallId[wallId] ?? "선택한 암장";

  return (
    <div className="space-y-5 pb-8">
      <header className="space-y-1">
        <p className="text-sm font-medium text-(--color-semantic-brand-primary)">
          {gymName}
        </p>
        <h1 className="text-(length:--text-2xl) leading-(--leading-2xl) font-medium text-(--color-semantic-text-neutral-primary)">
          TOP 홀드 선택
        </h1>
      </header>

      <RouteProblemGrid groups={routeProblemGroups} />
    </div>
  );
}
