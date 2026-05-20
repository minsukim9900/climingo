import type { LogbookRecord } from "@/entities/logbook";
import { cn } from "@/shared/lib/cn";
import { MutedVideoPlayer, Tag } from "@/shared/ui";

import { getRecordStateDisplay } from "../lib/logbook-record-state";
import { RecordStateIconBadge } from "./logbook-record-state-icon";

const videoFrameClassName =
  "relative overflow-hidden bg-component-media-placeholder";
const floatingBadgeClassName =
  "min-h-0 px-2.5 py-1 text-caption font-caption shadow-component-floating-badge";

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
          className="bg-semantic-surface-container-default mx-auto size-12"
          iconClassName="size-6"
          state={record.state}
        />
        <p className="text-semantic-text-neutral-primary text-body leading-body font-body-strong mt-4">
          영상을 준비 중입니다.
        </p>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm font-body-sm mt-1">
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
    <MutedVideoPlayer
      aria-label="등반 기록 영상"
      className={videoFrameClassName}
      controlsLabel="등반 기록 영상 재생 제어"
      src={record.videoUrl}
      overlay={
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 [background-image:var(--background-image-component-logbook-record-video-overlay)]" />
          <LogbookRecordVideoBadges record={record} />
        </>
      }
    />
  );
}
