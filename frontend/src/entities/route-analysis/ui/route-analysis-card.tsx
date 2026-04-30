import { ImageIcon, LoaderCircle } from "lucide-react";

import { cn } from "@/shared/lib/cn";

import type { RouteAnalysis } from "../model/types";

interface RouteAnalysisCardProps {
  analysis: RouteAnalysis;
}

export function RouteAnalysisCard({ analysis }: RouteAnalysisCardProps) {
  const {
    date,
    imageClassName,
    progress,
    queue,
    status,
    title,
    vGrade,
    wallName,
  } = analysis;
  const isQueued = status === "queued";
  const isUploading = status === "uploading";

  return (
    <article className="w-40 shrink-0">
      <div
        className={cn(
          "relative flex h-40 overflow-hidden rounded-2xl bg-[#e9ecef]",
          isQueued ? "items-center justify-center" : "items-stretch",
          imageClassName,
        )}
      >
        {isQueued ? (
          <div className="flex flex-col items-center text-[#495057]">
            <ImageIcon className="size-8 stroke-[2.2]" />
            <span className="mt-2 text-sm leading-5 font-medium">대기 중</span>
          </div>
        ) : null}

        {isUploading ? (
          <>
            <div className="absolute inset-0 bg-white/35 backdrop-blur-[1px]" />
            <div className="absolute inset-x-0 bottom-0 h-1.5 bg-black/20">
              <div
                className="h-full bg-[var(--color-semantic-brand-primary)]"
                style={{ width: `${progress ?? 0}%` }}
              />
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white drop-shadow-md">
              <div className="flex size-[38px] items-center justify-center rounded-full bg-white/90 text-[var(--color-semantic-brand-primary)]">
                <LoaderCircle className="size-5 animate-spin" />
              </div>
              <span className="mt-2 text-base leading-6 font-bold">
                {progress}%
              </span>
            </div>
          </>
        ) : null}

        {status === "done" ? (
          <>
            <span className="absolute top-2 right-2 rounded bg-white px-2 py-0.5 text-sm leading-5 font-bold text-[#d9534f]">
              {vGrade}
            </span>
            {wallName ? (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2 pt-12">
                <span className="text-sm leading-5 font-bold text-white drop-shadow-sm">
                  {wallName}
                </span>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
      <h3 className="mt-2 truncate text-base leading-6 font-bold text-[#212529]">
        {title}
      </h3>
      <p className="text-sm leading-5 tracking-[0.04em] text-[#495057]">
        {isUploading ? "업로드 중..." : isQueued ? `순서: ${queue}` : date}
      </p>
    </article>
  );
}
