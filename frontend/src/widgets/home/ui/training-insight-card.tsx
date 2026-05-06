import { Tag } from "@/shared/ui";

export function TrainingInsightCard() {
  return (
    <article className="rounded-3xl border border-white/30 bg-white/70 p-6 shadow-[0_4px_10px_rgba(0,0,0,0.05)] backdrop-blur-md">
      <Tag>ANALYSIS</Tag>
      <p className="mt-4 text-sm leading-[22px] font-medium text-[#57534e]">
        핀치 그립과 오버행에 압도적인 강점이 있습니다. 다음 레벨 도약을 위해 포켓 그립 집중 훈련이 필요합니다. 오늘은 손가락 힘을 길러보아요.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-[rgba(255,138,61,0.1)] bg-[#fff1e6] p-3">
          <Tag tone="routeOrange">STRENGTH</Tag>
          <p className="mt-2 text-sm leading-5 font-medium text-[#191c1d]">
            핀치, 저그
          </p>
        </div>

        <div className="rounded-xl border border-[#f5f5f4] bg-[#fafaf9] p-3">
          <Tag>FOCUS</Tag>
          <p className="mt-2 text-sm leading-5 font-medium text-[#191c1d]">
            포켓
          </p>
        </div>
      </div>
    </article>
  );
}
