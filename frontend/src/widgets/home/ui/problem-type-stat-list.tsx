interface ProblemTypeStat {
  count: number;
  name: string;
}

const problemTypeStats: ProblemTypeStat[] = [
  { name: "핀치", count: 15 },
  { name: "포켓", count: 12 },
  { name: "크림프", count: 12 },
  { name: "오버행", count: 8 },
  { name: "슬랩", count: 5 },
  { name: "밸런스", count: 3 },
];

function ProblemTypeStatRow({ stat }: { stat: ProblemTypeStat }) {
  return (
    <div className="flex items-center justify-between border-b border-[#f5f5f4] px-4 py-4 last:border-b-0">
      <span className="text-sm leading-5 font-medium text-[#57534e]">
        {stat.name}
      </span>
      <span className="flex items-end gap-0.5 text-[#191c1d]">
        <strong className="text-base leading-6 font-bold">{stat.count}</strong>
        <span className="text-[10px] leading-4 text-[#a8a29e]">회</span>
      </span>
    </div>
  );
}

export function ProblemTypeStatList() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#f5f5f4] bg-[#fafaf9]/30">
      {problemTypeStats.map((stat) => (
        <ProblemTypeStatRow key={stat.name} stat={stat} />
      ))}
    </div>
  );
}
