import { cn } from "@/shared/lib/cn";

const summaryCardClassName =
  "rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)]";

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
      <p className="text-xs leading-4 font-medium text-(--color-semantic-text-neutral-secondary)">
        {label}
      </p>
      <p
        className={cn(
          "mt-1 text-2xl leading-9 font-semibold text-(--color-semantic-text-neutral-primary)",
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
        valueClassName="text-(--color-semantic-brand-primary)"
      />
    </section>
  );
}
