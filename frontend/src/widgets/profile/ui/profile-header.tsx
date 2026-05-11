import { Pencil } from "lucide-react";

import { Avatar } from "@/shared/ui";

interface StatCardProps {
  label: string;
  value: string | null;
  unit: string;
  onClick?: () => void;
}

function StatCard({ label, value, unit, onClick }: StatCardProps) {
  return (
    <button
      type="button"
      className="flex w-full flex-col items-center justify-center gap-1 rounded-xl border border-(--color-semantic-border-neutral-default) bg-white px-4 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
      onClick={onClick}
    >
      <span className="text-sm leading-5 font-medium text-(--color-semantic-text-neutral-secondary)">
        {label}
      </span>
      <div className="flex items-center gap-1">
        <span className="text-lg leading-7 font-bold text-(--color-semantic-brand-primary)">
          {value ?? "-"}
          <span className="text-xs font-normal text-(--color-semantic-text-neutral-secondary)">
            {unit}
          </span>
        </span>
        <Pencil className="size-2.5 text-(--color-semantic-icon-neutral-tertiary)" />
      </div>
    </button>
  );
}

interface ProfileHeaderProps {
  email?: string;
  nickname?: string;
  profileImageUrl?: string;
  height?: number | null;
  weight?: number | null;
  reach?: number | null;
  onNicknameEdit?: () => void;
  onHeightEdit?: () => void;
  onWeightEdit?: () => void;
  onReachEdit?: () => void;
}

export function ProfileHeader({
  email,
  nickname,
  profileImageUrl,
  height,
  weight,
  reach,
  onNicknameEdit,
  onHeightEdit,
  onWeightEdit,
  onReachEdit,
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
          <p className="text-[9.6px] leading-[17px] font-medium text-(--color-semantic-text-neutral-primary)">
            {email}
          </p>
        )}
        <button
          type="button"
          className="flex items-center gap-1.5"
          onClick={onNicknameEdit}
        >
          <h1 className="text-[30px] leading-9 font-bold tracking-[-0.75px] text-(--color-semantic-text-neutral-primary)">
            {nickname ?? "-"}
          </h1>
          <Pencil className="size-2.5 text-(--color-semantic-icon-neutral-tertiary)" />
        </button>
      </div>

      <div className="mt-4 grid w-full grid-cols-3 gap-2">
        <StatCard
          label="키"
          unit="cm"
          value={height != null ? String(height) : null}
          onClick={onHeightEdit}
        />
        <StatCard
          label="몸무게"
          unit="kg"
          value={weight != null ? String(weight) : null}
          onClick={onWeightEdit}
        />
        <StatCard
          label="리치"
          unit="cm"
          value={reach != null ? String(reach) : null}
          onClick={onReachEdit}
        />
      </div>
    </section>
  );
}
