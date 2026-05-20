import { cn } from "@/shared/lib/cn";

const summaryCardClassName =
  "rounded-3xl border border-semantic-border-neutral-subtle bg-semantic-surface-container-default p-4 shadow-semantic-card-default";

function LogbookDaySummaryMetric({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: number;
  valueClassName?: string;
}) {
  return (
    <div className={summaryCardClassName}>
      <p className="text-semantic-text-neutral-secondary text-caption leading-caption font-caption">
        {label}
      </p>
      <p
        className={cn(
          "text-semantic-text-neutral-primary text-screen-title leading-screen-title font-screen-title-strong mt-1",
          valueClassName,
        )}
      >
        {value}개
      </p>
    </div>
  );
}

export function LogbookDaySummary({
  dailyCount,
  monthlyTotalCount,
}: {
  dailyCount: number;
  monthlyTotalCount: number;
}) {
  return (
    <section aria-label="일지 요약" className="grid grid-cols-2 gap-3">
      <LogbookDaySummaryMetric label="선택한 날" value={dailyCount} />
      <LogbookDaySummaryMetric
        label="이번 달 영상"
        value={monthlyTotalCount}
        valueClassName="text-semantic-brand-primary"
      />
    </section>
  );
}
