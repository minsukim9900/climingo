import Link from "next/link";
import { BookOpen, Compass } from "lucide-react";

import { Button } from "@/shared/ui";

import { ClimbingSummarySection } from "./climbing-summary-section";
import { HomeGreeting } from "./home-greeting";
import { HomeRoleGuard } from "./home-role-guard";
import { HomeNotificationPermissionCard } from "./home-notification-permission-card";
import { ProblemTypeDistributionSection } from "./problem-type-distribution-section";

function HomePrimaryActions() {
  return (
    <section className="grid gap-3 min-[420px]:grid-cols-2">
      <Button asChild shape="pill" size="lg" width="full">
        <Link href="/route-finding">
          <Compass className="size-5" />
          루트 찾아보기
        </Link>
      </Button>
      <Button asChild shape="pill" size="lg" variant="secondary" width="full">
        <Link href="/logbook/new">
          <BookOpen className="size-5" />
          오늘 기록하기
        </Link>
      </Button>
    </section>
  );
}

export function HomePage({
  showNotificationPrompt = false,
}: {
  showNotificationPrompt?: boolean;
}) {
  return (
    <HomeRoleGuard>
      <div className="flex flex-col gap-8 pb-4">
        {showNotificationPrompt ? <HomeNotificationPermissionCard /> : null}
        <HomeGreeting />
        <HomePrimaryActions />
        <ClimbingSummarySection />
        <ProblemTypeDistributionSection />
      </div>
    </HomeRoleGuard>
  );
}
