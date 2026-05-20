import { Pencil } from "lucide-react";

import { Avatar } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

interface StatCardProps {
  label: string;
  value: string | null;
  unit: string;
  isLoading?: boolean;
  onClick?: () => void;
}

function StatCard({
  isLoading = false,
  label,
  value,
  unit,
  onClick,
}: StatCardProps) {
  const hasValue = value !== null;

  return (
    <button
      type="button"
      className="border-semantic-border-neutral-subtle bg-semantic-surface-container-subtle shadow-semantic-control-subtle focus-visible:outline-semantic-border-focus flex w-full flex-col items-center justify-center gap-1 rounded-2xl border px-3 py-4 outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed"
      disabled={isLoading || !onClick}
      onClick={onClick}
    >
      <span className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm font-body-sm">
        {label}
      </span>
      <div className="flex items-center gap-1">
        <span
          className={cn(
            "text-semantic-brand-primary text-section-title leading-section-title font-section-title-bold",
            !hasValue &&
              "text-semantic-text-neutral-tertiary text-body-sm leading-body-sm font-body-sm",
          )}
        >
          {isLoading ? "확인 중" : (value ?? "입력 필요")}
          {hasValue ? (
            <span className="text-semantic-text-neutral-secondary text-caption font-caption-regular">
              {unit}
            </span>
          ) : null}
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
  isLoading?: boolean;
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
  isLoading = false,
  weight,
  reach,
  onNicknameEdit,
  onHeightEdit,
  onWeightEdit,
  onReachEdit,
}: ProfileHeaderProps) {
  return (
    <section className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-[2rem] border p-5">
      <div className="flex flex-col items-center gap-2">
        <Avatar
          alt={nickname ?? "프로필 이미지"}
          className="ring-semantic-surface-brand-muted size-32 ring-4"
          size="lg"
          src={profileImageUrl}
        />
        {email && (
          <p className="text-semantic-text-neutral-secondary text-micro-label leading-micro-label font-micro-label">
            {email}
          </p>
        )}
        <button
          type="button"
          className="focus-visible:outline-semantic-border-focus flex items-center gap-1.5 rounded-lg outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed"
          disabled={isLoading || !onNicknameEdit}
          onClick={onNicknameEdit}
        >
          <h1 className="text-semantic-text-neutral-primary text-display-sm leading-screen-title font-display-strong tracking-title-tight text-center">
            {isLoading ? "불러오는 중" : (nickname ?? "닉네임 설정")}
          </h1>
          <Pencil className="text-semantic-icon-neutral-tertiary size-2.5" />
        </button>
      </div>

      <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-subtle mt-5 rounded-3xl border p-4">
        <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
          RECOMMENDATION PROFILE
        </p>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-1">
          신체 정보는 루트 거리감과 추천 정확도를 맞추는 데 사용됩니다.
        </p>
      </div>

      <div className="mt-3 grid w-full grid-cols-3 gap-2">
        <StatCard
          label="키"
          isLoading={isLoading}
          unit="cm"
          value={height != null ? String(height) : null}
          onClick={onHeightEdit}
        />
        <StatCard
          label="몸무게"
          isLoading={isLoading}
          unit="kg"
          value={weight != null ? String(weight) : null}
          onClick={onWeightEdit}
        />
        <StatCard
          label="리치"
          isLoading={isLoading}
          unit="cm"
          value={reach != null ? String(reach) : null}
          onClick={onReachEdit}
        />
      </div>
    </section>
  );
}
