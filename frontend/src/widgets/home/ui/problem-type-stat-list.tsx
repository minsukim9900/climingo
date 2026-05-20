interface ProblemTypeStatRowProps {
  name: string;
  count: number;
}

function ProblemTypeStatRow({ name, count }: ProblemTypeStatRowProps) {
  return (
    <div className="border-semantic-border-neutral-warm-subtle flex items-center justify-between border-b px-4 py-4 last:border-b-0">
      <span className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm font-body-sm">
        {name}
      </span>
      <span className="text-semantic-text-neutral-primary flex items-end gap-0.5">
        <strong className="text-body leading-body font-body-bold">
          {count}
        </strong>
        <span className="text-semantic-text-neutral-tertiary text-micro-label leading-micro-label">
          회
        </span>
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
    <div className="border-semantic-border-neutral-warm-subtle bg-semantic-surface-container-warm-subtle-alpha overflow-hidden rounded-2xl border">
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
