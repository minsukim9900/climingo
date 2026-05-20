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
      className="border-semantic-border-neutral-default bg-semantic-surface-container-default shadow-semantic-control-subtle flex w-full flex-col items-center justify-center gap-1 rounded-xl border px-4 py-4"
      onClick={onClick}
    >
      <span className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm font-body-sm">
        {label}
      </span>
      <div className="flex items-center gap-1">
        <span className="text-semantic-brand-primary text-section-title leading-section-title font-section-title-bold">
          {value ?? "-"}
          <span className="text-semantic-text-neutral-secondary text-caption font-caption-regular">
            {unit}
          </span>
        </span>
        <Pencil className="text-semantic-icon-neutral-tertiary size-2.5" />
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
          className="ring-semantic-surface-container-default size-32 ring-4"
          size="lg"
          src={profileImageUrl}
        />
        {email && (
          <p className="text-semantic-text-neutral-primary text-micro-label leading-micro-label font-micro-label">
            {email}
          </p>
        )}
        <button
          type="button"
          className="flex items-center gap-1.5"
          onClick={onNicknameEdit}
        >
          <h1 className="text-semantic-text-neutral-primary text-display-sm leading-screen-title font-display-strong tracking-title-tight">
            {nickname ?? "-"}
          </h1>
          <Pencil className="text-semantic-icon-neutral-tertiary size-2.5" />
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
