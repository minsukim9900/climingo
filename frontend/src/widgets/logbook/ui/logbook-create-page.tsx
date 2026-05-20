"use client";

import Link from "next/link";

import { ArrowLeft } from "lucide-react";

import { ClimbingCenterSelectInput } from "@/entities/climbing-center";
import { AppBar, Button } from "@/shared/ui";

import { formatKoreanDate, parseDateParamOrToday } from "../lib/log-date";
import { useLogbookCreateForm } from "../model/use-logbook-create-form";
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
    <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-[2rem] border p-5">
      <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
        QUICK LOG
      </p>
      <h1 className="leading-screen-title text-semantic-text-neutral-primary text-screen-title font-screen-title-strong tracking-title-tight mt-1">
        {formatKoreanDate(selectedLogDate)} 등반
      </h1>
      <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-3">
        오늘 오른 영상을 올리면 완등 여부와 문제 유형을 분석해 기록에 남깁니다.
      </p>
    </div>
  );
}

function LogbookCreateForm({ selectedLogDate }: { selectedLogDate: Date }) {
  const { climbingCenterField, formError, submit, videoField } =
    useLogbookCreateForm({ selectedLogDate });

  return (
    <form className="mt-6 flex flex-col gap-4" onSubmit={submit.onSubmit}>
      <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default rounded-3xl border p-4">
        <p className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm-strong mb-3">
          1. 오늘 오른 암장
        </p>
        <ClimbingCenterSelectInput {...climbingCenterField} />
      </div>
      <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default rounded-3xl border p-4">
        <p className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm-strong">
          2. 등반 영상
        </p>
        <VideoUploadField
          disabled={videoField.disabled}
          onVideoSelect={videoField.onSelect}
        />
      </div>
      {videoField.file ? (
        <SelectedVideoFile
          disabled={videoField.disabled}
          file={videoField.file}
          onRemove={videoField.onRemove}
        />
      ) : null}
      {formError ? (
        <p
          className="text-semantic-status-error-fg text-body-sm leading-body-sm font-body-sm"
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
    <main className="bg-semantic-surface-container-muted flex h-dvh justify-center overflow-hidden">
      <div className="bg-semantic-surface-canvas flex h-full w-full max-w-(--width-layout-app-shell-max) flex-col overflow-hidden">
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
