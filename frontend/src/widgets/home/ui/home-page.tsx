import { ClimbingSummarySection } from "./climbing-summary-section";
import { HomeGreeting } from "./home-greeting";
import { HomeNotificationPermissionCard } from "./home-notification-permission-card";
import { ProblemTypeDistributionSection } from "./problem-type-distribution-section";

export function HomePage({
  showNotificationPrompt = false,
}: {
  showNotificationPrompt?: boolean;
}) {
  return (
    <div className="flex flex-col gap-10 pb-4">
      {showNotificationPrompt ? <HomeNotificationPermissionCard /> : null}
      <HomeGreeting />
      <ClimbingSummarySection />
      <ProblemTypeDistributionSection />
    </div>
  );
}
