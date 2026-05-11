"use client";

import Link from "next/link";

import { ArrowLeft } from "lucide-react";

import { AppBar, Button } from "@/shared/ui";

import { formatKoreanDate, parseDateParamOrToday } from "../lib/log-date";
import { useLogbookCreateForm } from "../model/use-logbook-create-form";
import { ClimbingCenterSelectInput } from "./create/climbing-center-select-input";
import { SelectedVideoFile } from "./create/selected-video-file";
import { VideoUploadField } from "./create/video-upload-field";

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

function LogbookCreateForm({ selectedLogDate }: { selectedLogDate: Date }) {
  const { climbingCenterField, formError, submit, videoField } =
    useLogbookCreateForm({ selectedLogDate });

  return (
    <form className="mt-8 flex flex-col gap-5" onSubmit={submit.onSubmit}>
      <ClimbingCenterSelectInput {...climbingCenterField} />
      <VideoUploadField
        disabled={videoField.disabled}
        onVideoSelect={videoField.onSelect}
      />
      {videoField.file ? (
        <SelectedVideoFile
          disabled={videoField.disabled}
          file={videoField.file}
          onRemove={videoField.onRemove}
        />
      ) : null}
      {formError ? (
        <p
          className="text-sm leading-5 font-medium text-(--color-semantic-status-error-fg)"
          role="alert"
        >
          {formError}
        </p>
      ) : null}
      <Button
        disabled={!submit.canSubmit}
        raised
        shape="pill"
        size="lg"
        type="submit"
        width="full"
      >
        {submit.isSubmitting ? "저장 중" : "저장하기"}
      </Button>
    </form>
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
          <LogbookCreateForm selectedLogDate={selectedLogDate} />
        </div>
      </div>
    </main>
  );
}
