"use client";

import Link from "next/link";

import { useQuery } from "@tanstack/react-query";

import { logbookQueries, type LogbookRecord } from "@/entities/logbook";
import { Button } from "@/shared/ui";

import {
  formatDateParam,
  formatLogbookDateTitle,
  getDateQuery,
  parseDateParamOrNull,
} from "../lib/log-date";
import { LogbookDaySummary } from "./logbook-day-summary";
import { LogbookRecordCard } from "./logbook-record-card";

function AddRecordLink({ dateParam }: { dateParam: string }) {
  return (
    <Button asChild raised shape="pill" size="lg" width="full">
      <Link href={`/logbook/new?date=${dateParam}`}>추가 기록하기</Link>
    </Button>
  );
}

function LogbookRecordList({
  dateParam,
  monthlyTotalCount,
  records,
}: {
  dateParam: string;
  monthlyTotalCount: number;
  records: LogbookRecord[];
}) {
  return (
    <section className="space-y-5">
      <LogbookDaySummary
        dailyCount={records.length}
        monthlyTotalCount={monthlyTotalCount}
      />
      <div className="space-y-4">
        {records.map((record, index) => (
          <LogbookRecordCard
            key={record.id}
            dateParam={dateParam}
            index={index}
            record={record}
          />
        ))}
      </div>
      <AddRecordLink dateParam={dateParam} />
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
    <section className="bg-semantic-surface-container-default shadow-semantic-card-default space-y-5 rounded-3xl p-5 text-center">
      <p className="text-semantic-text-neutral-secondary text-body leading-body font-body">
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
        <h1 className="text-semantic-text-neutral-primary text-display leading-display font-display tracking-display-tight">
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
  monthlyTotalCount,
  records,
}: {
  dateParam: string;
  isError: boolean;
  isPending: boolean;
  monthlyTotalCount: number;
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

  return (
    <LogbookRecordList
      dateParam={dateParam}
      monthlyTotalCount={monthlyTotalCount}
      records={records}
    />
  );
}

export interface LogbookDayPageProps {
  selectedDateParam?: string;
}

function ValidLogbookDayPage({ selectedLogDate }: { selectedLogDate: Date }) {
  const dateParam = formatDateParam(selectedLogDate);
  const dateQuery = getDateQuery(selectedLogDate);
  const { data, isError, isPending } = useQuery({
    ...logbookQueries.daily(dateQuery),
    refetchInterval: (query) => {
      const records = query.state.data?.records ?? [];
      const isProcessing = records.some(
        (r) => r.state === "PENDING_UPLOAD" || r.state === "IN_PROGRESS",
      );
      return isProcessing ? 10000 : false;
    },
  });
  const records = data?.records ?? [];
  const monthlyTotalCount = data?.monthlyTotalCount ?? 0;

  return (
    <LogbookDayLayout title={formatLogbookDateTitle(selectedLogDate)}>
      <LogbookDayContent
        dateParam={dateParam}
        isError={isError}
        isPending={isPending}
        monthlyTotalCount={monthlyTotalCount}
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
