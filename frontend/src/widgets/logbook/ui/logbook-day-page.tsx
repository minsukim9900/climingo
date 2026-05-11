"use client";

import Link from "next/link";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { ChevronDown } from "lucide-react";

import { logbookQueries, type LogbookRecord } from "@/entities/logbook";
import { Button, Tag } from "@/shared/ui";

import {
  formatDateParam,
  formatLogbookDateTitle,
  getDateQuery,
  parseDateParamOrNull,
} from "../lib/log-date";
import {
  getRecordDescription,
  getRecordTitle,
  getRecordTypeLabel,
} from "../lib/logbook-record-display";

function AddRecordLink({ dateParam }: { dateParam: string }) {
  return (
    <Button asChild raised shape="pill" size="lg" width="full">
      <Link href={`/logbook/new?date=${dateParam}`}>추가 기록하기</Link>
    </Button>
  );
}

function LogbookRecordVideo({ record }: { record: LogbookRecord }) {
  if (!record.videoUrl) {
    return (
      <div className="mx-[-1rem] flex aspect-[390/277] items-center justify-center bg-(--color-primitive-gray-200) text-base font-medium text-(--color-semantic-text-neutral-secondary)">
        영상을 준비 중입니다.
      </div>
    );
  }

  return (
    <div className="mx-[-1rem] aspect-[390/277] overflow-hidden bg-(--color-primitive-gray-200)">
      <video
        className="h-full w-full object-cover"
        controls
        playsInline
        preload="metadata"
        src={record.videoUrl}
      />
    </div>
  );
}

interface RecordToggleButtonProps {
  index: number;
  isOpen: boolean;
  onSelect: () => void;
  record: LogbookRecord;
}

function RecordToggleButton({
  index,
  isOpen,
  onSelect,
  record,
}: RecordToggleButtonProps) {
  const recordTitle = getRecordTitle(record, index);

  if (isOpen) {
    return (
      <button
        aria-expanded="true"
        className="flex min-h-8 w-full items-center justify-between rounded-full bg-white px-6 py-1.5 text-left text-base leading-6 font-medium text-(--color-semantic-text-neutral-primary) shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
        onClick={onSelect}
        type="button"
      >
        <span>{recordTitle}</span>
        <span
          aria-hidden="true"
          className="size-4 rounded-full bg-(--color-semantic-status-error-base)"
        />
      </button>
    );
  }

  return (
    <button
      aria-expanded="false"
      className="flex min-h-22 w-full flex-col rounded-3xl bg-white px-5 py-4 text-left shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
      onClick={onSelect}
      type="button"
    >
      <span className="text-xs leading-4 font-medium text-(--color-semantic-text-neutral-secondary)">
        섹터
      </span>
      <span className="mt-2 flex items-center gap-3 text-base leading-6 font-medium text-(--color-semantic-text-neutral-primary)">
        <span className="min-w-0 flex-1 truncate">
          {recordTitle} · {getRecordDescription(record)}
        </span>
        <ChevronDown className="size-4 shrink-0 text-(--color-semantic-text-neutral-secondary)" />
      </span>
    </button>
  );
}

function LogbookRecordAccordion({
  dateParam,
  records,
}: {
  dateParam: string;
  records: LogbookRecord[];
}) {
  const [selectedRecordId, setSelectedRecordId] = useState(records[0]?.id);
  const selectedRecord = records.find(
    (record) => record.id === selectedRecordId,
  );
  const openRecordId = selectedRecord?.id ?? records[0]?.id;

  return (
    <section className="space-y-5">
      {records.map((record, index) => {
        const isOpen = record.id === openRecordId;

        return (
          <article key={record.id} className="space-y-5">
            {isOpen ? (
              <Tag className="min-h-0 px-2 py-0.5 text-[10px]" tone="success">
                {getRecordTypeLabel(record)}
              </Tag>
            ) : null}
            {isOpen ? <LogbookRecordVideo record={record} /> : null}
            <RecordToggleButton
              index={index}
              isOpen={isOpen}
              onSelect={() => setSelectedRecordId(record.id)}
              record={record}
            />
            {isOpen ? <AddRecordLink dateParam={dateParam} /> : null}
          </article>
        );
      })}
    </section>
  );
}

function LogbookDayStatus({
  children,
  dateParam,
}: {
  children: React.ReactNode;
  dateParam?: string;
}) {
  return (
    <section className="space-y-5 rounded-3xl bg-white p-5 text-center shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
      <p className="text-base leading-6 font-medium text-(--color-semantic-text-neutral-secondary)">
        {children}
      </p>
      {dateParam ? <AddRecordLink dateParam={dateParam} /> : null}
    </section>
  );
}

function LogbookDayLayout({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <div className="space-y-7 pb-8">
      <header>
        <h1 className="text-4xl leading-10 font-normal tracking-[-0.04em] text-(--color-semantic-text-neutral-primary)">
          {title}
        </h1>
      </header>
      {children}
    </div>
  );
}

function LogbookDayContent({
  dateParam,
  isError,
  isPending,
  records,
}: {
  dateParam: string;
  isError: boolean;
  isPending: boolean;
  records: LogbookRecord[];
}) {
  if (isPending) {
    return (
      <LogbookDayStatus dateParam={dateParam}>
        일지 기록을 불러오는 중입니다.
      </LogbookDayStatus>
    );
  }

  if (isError) {
    return (
      <LogbookDayStatus dateParam={dateParam}>
        일지 기록을 불러오지 못했어요.
      </LogbookDayStatus>
    );
  }

  if (records.length === 0) {
    return (
      <LogbookDayStatus dateParam={dateParam}>
        이 날짜의 기록이 아직 없습니다.
      </LogbookDayStatus>
    );
  }

  return <LogbookRecordAccordion dateParam={dateParam} records={records} />;
}

export interface LogbookDayPageProps {
  selectedDateParam?: string;
}

function ValidLogbookDayPage({ selectedLogDate }: { selectedLogDate: Date }) {
  const dateParam = formatDateParam(selectedLogDate);
  const dateQuery = getDateQuery(selectedLogDate);
  const { data, isError, isPending } = useQuery(
    logbookQueries.daily(dateQuery),
  );
  const records = data?.records ?? [];

  return (
    <LogbookDayLayout title={formatLogbookDateTitle(selectedLogDate)}>
      <LogbookDayContent
        dateParam={dateParam}
        isError={isError}
        isPending={isPending}
        records={records}
      />
    </LogbookDayLayout>
  );
}

export function LogbookDayPage({ selectedDateParam }: LogbookDayPageProps) {
  const selectedLogDate = parseDateParamOrNull(selectedDateParam);

  if (!selectedLogDate) {
    return (
      <LogbookDayLayout title="일지 조회">
        <LogbookDayStatus>올바르지 않은 날짜입니다.</LogbookDayStatus>
      </LogbookDayLayout>
    );
  }

  return <ValidLogbookDayPage selectedLogDate={selectedLogDate} />;
}
