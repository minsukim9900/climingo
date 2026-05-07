import { CalendarDays, Trophy, type LucideIcon } from "lucide-react";

interface ClimbingSummary {
  icon: LucideIcon;
  label: string;
  unit: string;
  value: number;
}

const climbingSummaries: ClimbingSummary[] = [
  { icon: CalendarDays, label: "이번 달 운동일", unit: "일", value: 6 },
  { icon: Trophy, label: "총 완등", unit: "회", value: 45 },
];

function ClimbingSummaryCard({ summary }: { summary: ClimbingSummary }) {
  const SummaryIcon = summary.icon;

  return (
    <article className="flex min-h-36 flex-col items-center justify-center rounded-3xl border border-[#f0f0f0] bg-white p-5 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
      <span className="flex size-10 items-center justify-center rounded-full bg-[#fff1e6] text-[#ff8a3d]">
        <SummaryIcon className="size-5" />
      </span>
      <p className="mt-3 text-[10px] leading-[15px] font-bold tracking-[0.1em] text-[#a8a29e]">
        {summary.label}
      </p>
      <p className="mt-1 flex items-end gap-0.5 text-[#191c1d]">
        <strong className="text-2xl leading-none font-bold">
          {summary.value}
        </strong>
        <span className="text-xs leading-4 text-[#a8a29e]">
          {summary.unit}
        </span>
      </p>
    </article>
  );
}

export function ClimbingSummarySection() {
  return (
    <section className="grid grid-cols-2 gap-4">
      {climbingSummaries.map((summary) => (
        <ClimbingSummaryCard key={summary.label} summary={summary} />
      ))}
    </section>
  );
}
