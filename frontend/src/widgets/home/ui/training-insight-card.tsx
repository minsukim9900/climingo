import type { ProblemTypeItem } from "@/entities/user";

import { getProblemTypeLabel } from "@/entities/problem";
import { Tag } from "@/shared/ui";

import { AiChatStream } from "./ai-chat-stream";

interface TrainingInsightCardProps {
  strength: ProblemTypeItem[];
  focus: ProblemTypeItem[];
  aiChat: string;
  shouldConnectSse: boolean;
}

export function TrainingInsightCard({
  strength,
  focus,
  aiChat,
  shouldConnectSse,
}: TrainingInsightCardProps) {
  return (
    <article className="rounded-3xl border border-white/30 bg-white/70 p-6 shadow-[0_4px_10px_rgba(0,0,0,0.05)] backdrop-blur-md">
      <Tag>ANALYSIS</Tag>
      <AiChatStream initialText={aiChat} shouldStream={shouldConnectSse} />
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-[rgba(255,138,61,0.1)] bg-[#fff1e6] p-3">
          <Tag tone="routeOrange">STRENGTH</Tag>
          <p className="mt-2 text-sm leading-5 font-medium text-[#191c1d]">
            {strength.map((item) => getProblemTypeLabel(item.name)).join(", ")}
          </p>
        </div>

        <div className="rounded-xl border border-[#f5f5f4] bg-[#fafaf9] p-3">
          <Tag>FOCUS</Tag>
          <p className="mt-2 text-sm leading-5 font-medium text-[#191c1d]">
            {focus.map((item) => getProblemTypeLabel(item.name)).join(", ")}
          </p>
        </div>
      </div>
    </article>
  );
}
