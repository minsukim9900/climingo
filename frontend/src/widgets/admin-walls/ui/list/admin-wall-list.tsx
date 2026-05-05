import Link from "next/link";

import { AdminWallCard } from "@/entities/admin-wall";

import { adminWalls } from "../../model/admin-wall-data";

export function AdminWallList() {
  return (
    <div className="mt-8 grid gap-5">
      {adminWalls.map((wall) => (
        <Link key={wall.id} href={`/admin/walls/${wall.id}`}>
          <AdminWallCard wall={wall} />
        </Link>
      ))}
    </div>
  );
}
