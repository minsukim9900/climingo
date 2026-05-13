import type { LogbookRecord } from "@/entities/logbook";
import { cn } from "@/shared/lib/cn";
import { Tag } from "@/shared/ui";

import {
  getRecordDescription,
  getRecordMetadataLabels,
  getRecordStateDescription,
  getRecordStateLabel,
  getRecordTitleLabel,
} from "../lib/logbook-record-display";
import { getRecordStateDisplay } from "../lib/logbook-record-state";
import { LogbookRecordVideo } from "./logbook-record-video";
import { RecordStateIconBadge } from "./logbook-record-state-icon";

const recordCardClassName =
  "overflow-hidden rounded-3xl bg-white shadow-[0_12px_32px_rgba(0,0,0,0.08)]";
const metadataTagClassName = "min-h-0 px-2.5 py-1 text-xs font-medium";

function LogbookRecordMetadata({ record }: { record: LogbookRecord }) {
  const metadataLabels = getRecordMetadataLabels(record);

  if (metadataLabels.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {metadataLabels.map((metadata) => (
        <Tag
          key={metadata.id}
          className={metadataTagClassName}
          tone={metadata.tone}
        >
          {metadata.label}
        </Tag>
      ))}
    </div>
  );
}

export function LogbookRecordCard({
  index,
  record,
}: {
  index: number;
  record: LogbookRecord;
}) {
  const stateDisplay = getRecordStateDisplay(record);

  return (
    <article
      aria-label={getRecordDescription(record)}
      className={recordCardClassName}
    >
      <LogbookRecordVideo record={record} />
      <div className="space-y-4 p-5">
        <div
          className={cn(
            "flex gap-3 rounded-2xl p-4",
            stateDisplay.panelClassName,
          )}
        >
          <RecordStateIconBadge
            className="size-10 bg-white"
            iconClassName="size-5"
            state={record.state}
          />
          <div className="min-w-0">
            <p className="text-xs leading-4 font-medium text-(--color-semantic-text-neutral-secondary)">
              {index + 1}번째 영상 · {getRecordTitleLabel(record)}
            </p>
            <h2 className="mt-1 text-lg leading-7 font-semibold text-(--color-semantic-text-neutral-primary)">
              {getRecordStateLabel(record)}
            </h2>
            <p className="mt-1 text-sm leading-5 font-medium text-(--color-semantic-text-neutral-secondary)">
              {getRecordStateDescription(record)}
            </p>
          </div>
        </div>
        <LogbookRecordMetadata record={record} />
      </div>
    </article>
  );
}
