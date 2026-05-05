import Link from "next/link";

import { ArrowLeft, ChevronLeft, CloudUpload } from "lucide-react";

import {
  Button,
  Logo,
  Select,
  SelectContent,
  SelectField,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui";

import { getMonthKey } from "../lib/calendar";
import {
  emptyMonthlyActivity,
  monthlyActivities,
} from "../model/activity-history";

const fallbackLogDate = new Date(2026, 9, 12);

const gymOptions = [
  { value: "theclimb-gangnam", label: "더클라임 강남점" },
  { value: "theclimb-sinnonhyeon", label: "더클라임 신논현점" },
  { value: "boulder-friends", label: "볼더프렌즈" },
];

function formatKoreanDate(date: Date) {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
}

function parseDateParam(dateParam?: string) {
  if (!dateParam) {
    return fallbackLogDate;
  }

  const [year, month, day] = dateParam.split("-").map(Number);

  if (!year || !month || !day) {
    return fallbackLogDate;
  }

  return new Date(year, month - 1, day);
}

export interface LogbookCreatePageProps {
  selectedDateParam?: string;
}

export function LogbookCreatePage({
  selectedDateParam,
}: LogbookCreatePageProps = {}) {
  const selectedLogDate = parseDateParam(selectedDateParam);

  return (
    <main className="flex h-dvh justify-center overflow-hidden bg-(--color-semantic-surface-container-muted)">
      <div className="flex h-full w-full max-w-172.5 flex-col overflow-hidden bg-(--color-semantic-surface-container-subtle)">
        <header className="shrink-0 bg-white">
          <div className="relative mx-auto flex h-15 w-full max-w-120 items-center justify-center px-4">
            <Link
              aria-label="등반 일지로 돌아가기"
              className="absolute left-4 flex size-10 items-center justify-start text-(--color-semantic-brand-primary)"
              href="/logbook"
            >
              <ArrowLeft className="size-6" />
            </Link>
            <Logo height={57} preload width={90} />
          </div>
        </header>

        <div className="mx-auto flex min-h-0 w-full max-w-120 flex-1 flex-col overflow-y-auto px-4 pt-3 pb-10">
          <section className="mt-10 flex flex-col gap-4">
            <h2 className="text-2xl leading-8 font-medium break-keep text-(--color-semantic-text-neutral-primary)">
              {formatKoreanDate(selectedLogDate)}자 기록 저장
            </h2>

            <SelectField label="암장 선택">
              <Select defaultValue={gymOptions[0].value}>
                <SelectTrigger aria-label="암장 선택">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {gymOptions.map((gym) => (
                    <SelectItem key={gym.value} value={gym.value}>
                      {gym.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </SelectField>

            <label className="flex h-48 cursor-pointer flex-col items-center justify-center rounded-[48px] border-2 border-dashed border-(--color-semantic-border-neutral-default) bg-(--color-semantic-surface-container-muted) px-6 text-center transition-colors active:bg-(--color-primitive-gray-200)">
              <input className="sr-only" type="file" accept="video/*" />
              <span className="flex size-14 items-center justify-center rounded-full bg-white text-(--color-semantic-brand-primary) shadow-[0_1px_1px_rgba(0,0,0,0.05)]">
                <CloudUpload className="size-6 stroke-[2.4] text-(--color-semantic-brand-primary)" />
              </span>
              <span className="mt-4 text-base leading-6 font-medium text-(--color-semantic-text-neutral-primary)">
                등반 영상 업로드
              </span>
              <span className="mt-1 text-xs leading-4 font-medium text-(--color-semantic-text-neutral-secondary)">
                AI 자동 분석을 위해 영상을 선택하세요
              </span>
            </label>

            <Button raised shape="pill" size="lg" type="button" width="full">
              기록 저장하기
            </Button>
          </section>
        </div>
      </div>
    </main>
  );
}
