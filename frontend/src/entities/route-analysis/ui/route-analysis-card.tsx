import Link from "next/link";

import { cn } from "@/shared/lib/cn";

import type { RouteAnalysis } from "../model/types";

interface RouteAnalysisCardProps {
  analysis: RouteAnalysis;
}

export function RouteAnalysisCard({ analysis }: RouteAnalysisCardProps) {
  const { date, href, imageClassName, title, vGrade, wallName } = analysis;

  return (
    <Link className="block w-40 shrink-0" href={href}>
      <article>
        <div
          className={cn(
            "relative flex h-40 overflow-hidden rounded-2xl bg-[#e9ecef]",
            imageClassName,
          )}
        >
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
        </div>
        <h3 className="mt-2 truncate text-base leading-6 font-bold text-[#212529]">
          {title}
        </h3>
        <p className="text-sm leading-5 tracking-[0.04em] text-[#495057]">
          {date}
        </p>
      </article>
    </Link>
  );
}
