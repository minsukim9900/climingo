import type { AdminRoute } from "@/entities/admin-wall";
import { AdminRouteCard } from "@/entities/admin-wall";

interface RouteListSectionProps {
  onDeleteRoute: (routeId: string) => void;
  routes: AdminRoute[];
}

export function RouteListSection({
  onDeleteRoute,
  routes,
}: RouteListSectionProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <SectionHeading
          description="TOP hold 사진 기준으로 등록된 루트입니다."
          title="등록된 루트"
        />
        <RouteCountBadge count={routes.length} />
      </div>
      <RouteList onDeleteRoute={onDeleteRoute} routes={routes} />
    </section>
  );
}

function SectionHeading({
  description,
  title,
}: {
  description: string;
  title: string;
}) {
  return (
    <div>
      <h2 className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title-strong mt-1">
        {title}
      </h2>
      <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-1">
        {description}
      </p>
    </div>
  );
}

function RouteCountBadge({ count }: { count: number }) {
  return (
    <span className="bg-semantic-surface-container-default text-semantic-brand-primary text-body-sm leading-body-sm font-body-sm-strong rounded-full px-3 py-1">
      {count}개
    </span>
  );
}

function RouteList({
  onDeleteRoute,
  routes,
}: {
  onDeleteRoute: (routeId: string) => void;
  routes: AdminRoute[];
}) {
  if (routes.length === 0) {
    return <EmptyRouteList />;
  }

  return (
    <div className="grid gap-3">
      {routes.map((route) => (
        <AdminRouteCard
          key={route.id}
          onDelete={() => onDeleteRoute(route.id)}
          route={route}
        />
      ))}
    </div>
  );
}

function EmptyRouteList() {
  return (
    <div className="bg-semantic-surface-container-default text-semantic-text-neutral-secondary rounded-semantic-surface-3xl text-body-sm leading-body-sm px-5 py-8 text-center">
      아직 등록된 루트가 없어요. 아래에서 첫 루트를 등록하세요.
    </div>
  );
}
