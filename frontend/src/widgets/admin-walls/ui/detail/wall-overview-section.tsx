import type { AdminWall } from "@/entities/admin-wall";
import { AdminWallCard } from "@/entities/admin-wall";

interface WallOverviewSectionProps {
  routeCount: number;
  wall: AdminWall;
}

export function WallOverviewSection({
  routeCount,
  wall,
}: WallOverviewSectionProps) {
  return (
    <section className="space-y-4">
      <SectionHeading eyebrow="등록된 벽" title={wall.gymName} />
      <AdminWallCard wall={{ ...wall, routeCount }} />
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <div>
      <p className="text-semantic-brand-primary text-body-sm leading-body-sm font-body-sm-strong">
        {eyebrow}
      </p>
      <h2 className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title-strong mt-1">
        {title}
      </h2>
    </div>
  );
}
