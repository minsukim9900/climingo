import { CircleCheck, CircleX, Clock3, LoaderCircle } from "lucide-react";

import type { LogbookRecordState } from "@/entities/logbook";
import { cn } from "@/shared/lib/cn";

import { recordStateDisplay } from "../lib/logbook-record-state";

interface RecordStateIconProps {
  className?: string;
  state: LogbookRecordState;
}

export function RecordStateIcon({ className, state }: RecordStateIconProps) {
  switch (state) {
    case "SUCCESS":
      return <CircleCheck className={className} />;
    case "FAIL":
      return <CircleX className={className} />;
    case "PENDING_UPLOAD":
      return <Clock3 className={className} />;
    case "IN_PROGRESS":
      return <LoaderCircle className={cn(className, "animate-spin")} />;
  }
}

interface RecordStateIconBadgeProps {
  className?: string;
  iconClassName: string;
  state: LogbookRecordState;
}

export function RecordStateIconBadge({
  className,
  iconClassName,
  state,
}: RecordStateIconBadgeProps) {
  const stateDisplay = recordStateDisplay[state];

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full",
        stateDisplay.iconClassName,
        className,
      )}
    >
      <RecordStateIcon className={iconClassName} state={state} />
    </span>
  );
}
