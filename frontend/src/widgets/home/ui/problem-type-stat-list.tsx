interface ProblemTypeStatRowProps {
  name: string;
  count: number;
}

function ProblemTypeStatRow({ name, count }: ProblemTypeStatRowProps) {
  return (
    <div className="flex items-center justify-between border-b border-[#f5f5f4] px-4 py-4 last:border-b-0">
      <span className="text-sm leading-5 font-medium text-[#57534e]">
        {name}
      </span>
      <span className="flex items-end gap-0.5 text-[#191c1d]">
        <strong className="text-base leading-6 font-bold">{count}</strong>
        <span className="text-[10px] leading-4 text-[#a8a29e]">회</span>
      </span>
    </div>
  );
}

import { getProblemTypeLabel } from "@/entities/problem";

interface ProblemTypeStatListProps {
  completedProblems: Record<string, number>;
}

export function ProblemTypeStatList({
  completedProblems,
}: ProblemTypeStatListProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#f5f5f4] bg-[#fafaf9]/30">
      {Object.entries(completedProblems).map(([key, count]) => (
        <ProblemTypeStatRow
          key={key}
          name={getProblemTypeLabel(key)}
          count={count}
        />
      ))}
    </div>
  );
}
