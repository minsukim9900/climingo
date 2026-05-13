import type { LogbookRecord } from "@/entities/logbook";
import { cn } from "@/shared/lib/cn";
import { Tag } from "@/shared/ui";

import { getRecordStateDisplay } from "../lib/logbook-record-state";
import { RecordStateIconBadge } from "./logbook-record-state-icon";

const videoFrameClassName =
  "relative aspect-[16/10] overflow-hidden bg-(--color-primitive-gray-200)";
const floatingBadgeClassName =
  "min-h-0 px-2.5 py-1 text-xs font-medium shadow-[0_6px_16px_rgba(0,0,0,0.12)]";

function LogbookRecordVideoBadges({ record }: { record: LogbookRecord }) {
  const stateDisplay = getRecordStateDisplay(record);

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
      <Tag className={floatingBadgeClassName} tone={stateDisplay.tone}>
        {stateDisplay.label}
      </Tag>
      {record.level !== null ? (
        <Tag className={floatingBadgeClassName} tone="routeOrange">
          V{record.level}
        </Tag>
      ) : null}
    </div>
  );
}

function LogbookRecordVideoPlaceholder({ record }: { record: LogbookRecord }) {
  const stateDisplay = getRecordStateDisplay(record);

  return (
    <div
      className={cn(
        "flex aspect-16/10 items-center justify-center px-6 text-center",
        stateDisplay.panelClassName,
      )}
    >
      <div>
        <RecordStateIconBadge
          className="mx-auto size-12 bg-white"
          iconClassName="size-6"
          state={record.state}
        />
        <p className="mt-4 text-base leading-6 font-semibold text-(--color-semantic-text-neutral-primary)">
          영상을 준비 중입니다.
        </p>
        <p className="mt-1 text-sm leading-5 font-medium text-(--color-semantic-text-neutral-secondary)">
          {stateDisplay.description}
        </p>
      </div>
    </div>
  );
}

export function LogbookRecordVideo({ record }: { record: LogbookRecord }) {
  if (!record.videoUrl) {
    return <LogbookRecordVideoPlaceholder record={record} />;
  }

  return (
    <div className={videoFrameClassName}>
      <video
        className="h-full w-full object-cover"
        controls
        playsInline
        preload="metadata"
        src={record.videoUrl}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent" />
      <LogbookRecordVideoBadges record={record} />
    </div>
  );
}
