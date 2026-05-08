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
      <p className="text-sm leading-5 font-semibold text-(--color-semantic-brand-primary)">
        {eyebrow}
      </p>
      <h2 className="mt-1 text-xl leading-7 font-semibold text-(--color-semantic-text-neutral-primary)">
        {title}
      </h2>
    </div>
  );
}
