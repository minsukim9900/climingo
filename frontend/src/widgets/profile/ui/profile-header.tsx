import { Pencil } from "lucide-react";

import { Avatar } from "@/shared/ui";

interface StatCardProps {
  label: string;
  value: string | null;
  unit: string;
}

function StatCard({ label, value, unit }: StatCardProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#e5e7eb] bg-white px-4 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
      <span className="text-sm leading-5 font-medium text-[#564338]">
        {label}
      </span>
      <div className="flex items-center gap-1">
        <span className="text-lg leading-7 font-bold text-[#ff833e]">
          {value ?? "-"}
          <span className="text-xs font-normal text-[#564338]">{unit}</span>
        </span>
        <Pencil className="size-2.5 text-[#9ca3af]" />
      </div>
    </div>
  );
}

interface ProfileHeaderProps {
  email?: string;
  nickname?: string;
  profileImageUrl?: string;
  height?: number | null;
  weight?: number | null;
  reach?: number | null;
}

export function ProfileHeader({
  email,
  nickname,
  profileImageUrl,
  height,
  weight,
  reach,
}: ProfileHeaderProps) {
  return (
    <section className="flex flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-2">
        <Avatar
          alt={nickname}
          className="size-32 ring-4 ring-white"
          size="lg"
          src={profileImageUrl}
        />
        {email && (
          <p className="text-[9.6px] leading-[17px] font-medium text-[#191c1d]">
            {email}
          </p>
        )}
        <div className="flex items-center gap-1.5">
          <h1 className="text-[30px] leading-9 font-bold tracking-[-0.75px] text-[#191c1d]">
            {nickname ?? "-"}
          </h1>
          <Pencil className="size-2.5 text-[#9ca3af]" />
        </div>
      </div>

      <div className="mt-4 grid w-full grid-cols-3 gap-2">
        <StatCard
          label="키"
          unit="cm"
          value={height != null ? String(height) : null}
        />
        <StatCard
          label="몸무게"
          unit="kg"
          value={weight != null ? String(weight) : null}
        />
        <StatCard
          label="리치"
          unit="cm"
          value={reach != null ? String(reach) : null}
        />
      </div>
    </section>
  );
}
