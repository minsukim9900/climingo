import { ClimbingSummarySection } from "./climbing-summary-section";
import { HomeGreeting } from "./home-greeting";
import { ProblemTypeDistributionSection } from "./problem-type-distribution-section";

export function HomePage() {
  return (
    <div className="flex flex-col gap-10 pb-4">
      <HomeGreeting />
      <ClimbingSummarySection />
      <ProblemTypeDistributionSection />
    </div>
  );
}
