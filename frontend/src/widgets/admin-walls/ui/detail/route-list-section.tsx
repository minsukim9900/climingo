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
      <h2 className="mt-1 text-xl leading-7 font-semibold text-(--color-semantic-text-neutral-primary)">
        {title}
      </h2>
      <p className="mt-1 text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
        {description}
      </p>
    </div>
  );
}

function RouteCountBadge({ count }: { count: number }) {
  return (
    <span className="rounded-full bg-white px-3 py-1 text-sm leading-5 font-semibold text-(--color-semantic-brand-primary)">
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
    <div className="rounded-[28px] bg-white px-5 py-8 text-center text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
      아직 등록된 루트가 없어요. 아래에서 첫 루트를 등록하세요.
    </div>
  );
}
