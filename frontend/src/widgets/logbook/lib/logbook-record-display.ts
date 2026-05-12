import type { LogbookRecord } from "@/entities/logbook";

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

export function getRecordTitle(record: LogbookRecord, index: number) {
  return `${index + 1}. ${getRecordTypeLabel(record)}`;
}

export function getRecordDescription(record: LogbookRecord) {
  const additionalTypeNames = record.types
    .slice(1)
    .map((type) => formatProblemTypeName(type.name));

  if (record.level === null && additionalTypeNames.length === 0) {
    return "영상 카드. 문제 하나에 대한 기록 카드";
  }

  const levelText =
    record.level === null ? "난이도 미분류" : `V${record.level}`;

  return [levelText, ...additionalTypeNames].join(" · ");
}
