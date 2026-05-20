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
    <article className="border-component-glass-card-border bg-component-glass-card-background shadow-semantic-card-subtle rounded-3xl border p-6 backdrop-blur-md">
      <Tag>ANALYSIS</Tag>
      <AiChatStream initialText={aiChat} shouldStream={shouldConnectSse} />
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="border-component-brand-subtle-border bg-semantic-surface-brand-muted rounded-xl border p-3">
          <Tag tone="routeOrange">STRENGTH</Tag>
          <p className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm mt-2">
            {strength.map((item) => getProblemTypeLabel(item.name)).join(", ")}
          </p>
        </div>

        <div className="border-semantic-border-neutral-warm-subtle bg-semantic-surface-container-warm-subtle rounded-xl border p-3">
          <Tag>FOCUS</Tag>
          <p className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm mt-2">
            {focus.map((item) => getProblemTypeLabel(item.name)).join(", ")}
          </p>
        </div>
      </div>
    </article>
  );
}
