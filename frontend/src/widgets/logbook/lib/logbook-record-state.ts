import type { LogbookRecord, LogbookRecordState } from "@/entities/logbook";

export type RecordStateTone = "error" | "routeOrange" | "success" | "warning";

export interface RecordStateDisplay {
  description: string;
  iconClassName: string;
  label: string;
  panelClassName: string;
  tone: RecordStateTone;
}

export const recordStateDisplay: Record<
  LogbookRecordState,
  RecordStateDisplay
> = {
  FAIL: {
    description: "완등하지 못한 영상이에요.",
    iconClassName: "text-(--color-semantic-icon-status-error)",
    label: "완등 실패",
    panelClassName: "bg-(--color-semantic-status-error-bg)",
    tone: "error",
  },
  IN_PROGRESS: {
    description: "AI가 문제와 등반 결과를 분석하고 있어요.",
    iconClassName: "text-(--color-semantic-brand-primary)",
    label: "AI 분석 중",
    panelClassName: "bg-(--color-primitive-orange-50)",
    tone: "routeOrange",
  },
  PENDING_UPLOAD: {
    description: "영상 업로드가 완료되면 분석이 시작돼요.",
    iconClassName: "text-(--color-semantic-icon-status-warning)",
    label: "업로드 대기",
    panelClassName: "bg-(--color-semantic-status-warning-bg)",
    tone: "warning",
  },
  SUCCESS: {
    description: "완등으로 판정된 영상이에요.",
    iconClassName: "text-(--color-semantic-icon-status-success)",
    label: "완등 성공",
    panelClassName: "bg-(--color-semantic-status-success-bg)",
    tone: "success",
  },
};

export function getRecordStateDisplay(record: LogbookRecord) {
  return recordStateDisplay[record.state];
}

export function getRecordStateDescription(record: LogbookRecord) {
  return getRecordStateDisplay(record).description;
}

export function getRecordStateLabel(record: LogbookRecord) {
  return getRecordStateDisplay(record).label;
}
