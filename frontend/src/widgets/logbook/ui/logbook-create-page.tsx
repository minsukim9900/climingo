"use client";

import Link from "next/link";

import { useState } from "react";

import { ArrowLeft } from "lucide-react";

import {
  AppBar,
  Button,
  Select,
  SelectContent,
  SelectField,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui";

import { formatKoreanDate, parseDateParamOrToday } from "../lib/log-date";
import { SelectedVideoFile } from "./create/selected-video-file";
import { VideoUploadField } from "./create/video-upload-field";

const gymOptions = [
  { value: "theclimb-gangnam", label: "더클라임 강남점" },
  { value: "theclimb-sinnonhyeon", label: "더클라임 신논현점" },
  { value: "boulder-friends", label: "볼더프렌즈" },
];

function BackToLogbookLink() {
  return (
    <Link aria-label="등반 일지로 돌아가기" href="/logbook">
      <ArrowLeft className="size-5" />
    </Link>
  );
}

function LogbookCreateIntro({ selectedLogDate }: { selectedLogDate: Date }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-(--color-semantic-brand-primary)">
        기록 저장
      </p>
      <h1 className="text-(length:--text-2xl) leading-(--leading-2xl) font-medium text-(--color-semantic-text-neutral-primary)">
        {formatKoreanDate(selectedLogDate)} 등반
      </h1>
      <p className="text-base leading-6 font-medium text-(--color-semantic-text-neutral-secondary)">
        암장과 영상을 선택하세요.
      </p>
    </div>
  );
}

function ClimbingGymSelectField() {
  return (
    <SelectField label="암장">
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
  );
}

function LogbookCreateForm() {
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);

  return (
    <section className="mt-8 flex flex-col gap-5">
      <ClimbingGymSelectField />
      <VideoUploadField onVideoSelect={setSelectedVideo} />
      {selectedVideo ? (
        <SelectedVideoFile
          file={selectedVideo}
          onRemove={() => setSelectedVideo(null)}
        />
      ) : null}
      <Button raised shape="pill" size="lg" type="button" width="full">
        저장하기
      </Button>
    </section>
  );
}

export interface LogbookCreatePageProps {
  selectedDateParam?: string;
}

export function LogbookCreatePage({
  selectedDateParam,
}: LogbookCreatePageProps = {}) {
  const selectedLogDate = parseDateParamOrToday(selectedDateParam);

  return (
    <main className="flex h-dvh justify-center overflow-hidden bg-(--color-semantic-surface-container-muted)">
      <div className="flex h-full w-full max-w-172.5 flex-col overflow-hidden bg-(--color-semantic-surface-container-subtle)">
        <div className="mx-auto w-full max-w-120 shrink-0">
          <AppBar
            leading={<BackToLogbookLink />}
            title="기록 저장"
            titleAlign="center"
          />
        </div>
        <div className="mx-auto min-h-0 w-full max-w-120 flex-1 overflow-y-auto px-4 pt-8 pb-10">
          <LogbookCreateIntro selectedLogDate={selectedLogDate} />
          <LogbookCreateForm />
        </div>
      </div>
    </main>
  );
}
