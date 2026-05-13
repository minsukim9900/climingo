import type { LogbookRecord } from "@/entities/logbook";

import {
  getRecordStateDescription,
  getRecordStateLabel,
  type RecordStateTone,
} from "./logbook-record-state";

export type RecordMetadataTone =
  | Extract<RecordStateTone, "routeOrange">
  | "default";

export interface RecordMetadataLabel {
  id: string;
  label: string;
  tone: RecordMetadataTone;
}

const problemTypeLabels: Record<string, string> = {
  BALANCE: "밸런스",
  CRIMP: "크림프",
  DYNAMIC: "다이나믹",
  PINCH: "핀치",
  POCKET: "포켓",
  SLOPER: "슬로퍼",
};

function formatProblemTypeName(name?: string) {
  if (!name) {
    return "미분류";
  }

  return problemTypeLabels[name.toUpperCase()] ?? name;
}

export function getRecordTypeLabel(record: LogbookRecord) {
  return formatProblemTypeName(record.types[0]?.name);
}

export function getRecordTypeLabels(record: LogbookRecord) {
  return record.types.map((type) => formatProblemTypeName(type.name));
}

export function getRecordMetadataLabels(
  record: LogbookRecord,
): RecordMetadataLabel[] {
  const levelMetadata: RecordMetadataLabel[] =
    record.level === null
      ? []
      : [{ id: "level", label: `V${record.level}`, tone: "routeOrange" }];
  const typeMetadata: RecordMetadataLabel[] = record.types.map((type) => ({
    id: `type-${type.id}`,
    label: formatProblemTypeName(type.name),
    tone: "default",
  }));

  return [...levelMetadata, ...typeMetadata];
}

export function getRecordTitleLabel(record: LogbookRecord) {
  const titleSuffix = record.types[0]
    ? getRecordTypeLabel(record)
    : getRecordStateLabel(record);

  return titleSuffix;
}

export function getRecordDescription(record: LogbookRecord) {
  const metadataLabels = getRecordMetadataLabels(record);

  if (metadataLabels.length === 0) {
    return getRecordStateDescription(record);
  }

  const metadataText = metadataLabels
    .map((metadata) => metadata.label)
    .join(" · ");

  return `${getRecordStateDescription(record)} ${metadataText}`;
}

export { getRecordStateDescription, getRecordStateLabel };
