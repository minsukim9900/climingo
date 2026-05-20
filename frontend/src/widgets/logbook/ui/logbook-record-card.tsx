"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useState } from "react";

import {
  createInquiry,
  deleteLogbookRecord,
  logbookQueryKeys,
  type LogbookRecord,
} from "@/entities/logbook";
import { cn } from "@/shared/lib/cn";
import {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
  BottomSheetTrigger,
  Button,
  Tag,
} from "@/shared/ui";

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
  "relative overflow-hidden rounded-3xl bg-semantic-surface-container-default shadow-semantic-card-raised";
const metadataTagClassName = "min-h-0 px-2.5 py-1 text-caption font-caption";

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

function DeleteConfirmSheet({
  isPending,
  onConfirm,
}: {
  isPending: boolean;
  onConfirm: () => void;
}) {
  return (
    <BottomSheetContent>
      <BottomSheetHeader>
        <BottomSheetTitle>기록 삭제</BottomSheetTitle>
        <BottomSheetDescription>
          이 기록을 삭제하시겠어요? 삭제된 기록은 복구할 수 없어요.
        </BottomSheetDescription>
      </BottomSheetHeader>
      <div className="mt-2 flex flex-col gap-3">
        <Button disabled={isPending} width="full" onClick={onConfirm}>
          삭제
        </Button>
        <BottomSheetClose asChild>
          <Button variant="secondary" width="full">
            취소
          </Button>
        </BottomSheetClose>
      </div>
    </BottomSheetContent>
  );
}

export function LogbookRecordCard({
  dateParam,
  index,
  record,
}: {
  dateParam: string;
  index: number;
  record: LogbookRecord;
}) {
  const queryClient = useQueryClient();
  const stateDisplay = getRecordStateDisplay(record);
  const [sheetOpen, setSheetOpen] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: () => deleteLogbookRecord(record.id),
    onSuccess: () => {
      setSheetOpen(false);
      queryClient.invalidateQueries({ queryKey: logbookQueryKeys.all });
    },
  });

  const inquiryMutation = useMutation({
    mutationFn: () => createInquiry(record.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: logbookQueryKeys.all });
    },
  });

  return (
    <article
      aria-label={getRecordDescription(record)}
      className={recordCardClassName}
    >
      <BottomSheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <BottomSheetTrigger asChild>
          <button
            aria-label="기록 삭제"
            className="bg-semantic-surface-scrim-muted text-semantic-text-neutral-inverse disabled:opacity-component-logbook-record-action-disabled absolute top-3 right-3 z-10 flex size-8 items-center justify-center rounded-full"
            disabled={deleteMutation.isPending}
          >
            <X className="size-4" />
          </button>
        </BottomSheetTrigger>
        <DeleteConfirmSheet
          isPending={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate()}
        />
      </BottomSheet>
      <LogbookRecordVideo record={record} />
      <div className="space-y-4 p-5">
        <div
          className={cn(
            "flex gap-3 rounded-2xl p-4",
            stateDisplay.panelClassName,
          )}
        >
          <RecordStateIconBadge
            className="bg-semantic-surface-container-default size-10"
            iconClassName="size-5"
            state={record.state}
          />
          <div className="min-w-0">
            <p className="text-semantic-text-neutral-secondary text-caption leading-caption font-caption">
              {index + 1}번째 영상 · {getRecordTitleLabel(record)}
            </p>
            <h2 className="text-semantic-text-neutral-primary text-section-title leading-section-title font-section-title-strong mt-1">
              {getRecordStateLabel(record)}
            </h2>
            <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm font-body-sm mt-1">
              {getRecordStateDescription(record)}
            </p>
          </div>
        </div>
        <LogbookRecordMetadata record={record} />
        {record.state === "FAIL" &&
          record.reviewStatus !== "APPROVE" &&
          record.reviewStatus !== "REJECT" && (
            <div className="space-y-3">
              <p className="text-semantic-text-neutral-secondary text-caption font-caption">
                결과가 잘못됐나요? 문의해 주세요.
              </p>
              <Button
                disabled={
                  inquiryMutation.isPending ||
                  inquiryMutation.isSuccess ||
                  record.reviewStatus === "PENDING"
                }
                shape="pill"
                size="md"
                variant="secondary"
                width="full"
                onClick={() => inquiryMutation.mutate()}
              >
                {inquiryMutation.isSuccess || record.reviewStatus === "PENDING"
                  ? "문의 접수 완료"
                  : "문의하기"}
              </Button>
            </div>
          )}
      </div>
    </article>
  );
}
