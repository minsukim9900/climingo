import Link from "next/link";

import { AdminWallCard, type AdminWall } from "@/entities/admin-wall";

interface CenterWallListProps {
  walls: AdminWall[];
}

export function CenterWallList({ walls }: CenterWallListProps) {
  if (walls.length === 0) {
    return <EmptyCenterWallList />;
  }

  return (
    <div className="mt-6 grid gap-5">
      {walls.map((wall) => (
        <Link
          key={wall.id}
          href={`/admin/centers/${wall.centerId}/walls/${wall.id}`}
        >
          <AdminWallCard wall={wall} />
        </Link>
      ))}
    </div>
  );
}

function EmptyCenterWallList() {
  return (
    <div className="mt-6 rounded-[28px] bg-white px-5 py-8 text-center text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
      아직 등록된 벽이 없어요. 이 암장의 첫 벽 사진을 등록하세요.
    </div>
  );
}
