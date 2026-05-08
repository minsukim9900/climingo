import { ProblemTypeRadarChart } from "./problem-type-radar-chart";
import { ProblemTypeStatList } from "./problem-type-stat-list";
import { TrainingInsightCard } from "./training-insight-card";

export function ProblemTypeDistributionSection() {
  return (
    <section className="space-y-4">
      <h2 className="text-lg leading-7 font-medium tracking-[-0.025em] text-[#191c1d]">
        문제 유형 분포
      </h2>

      <ProblemTypeRadarChart />
      <ProblemTypeStatList />
      <TrainingInsightCard />
    </section>
  );
}
