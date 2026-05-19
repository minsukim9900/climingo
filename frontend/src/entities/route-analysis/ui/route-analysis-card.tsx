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
            "bg-component-route-analysis-thumbnail-background relative flex h-40 overflow-hidden rounded-2xl",
            imageClassName,
          )}
        >
          <span className="bg-semantic-surface-container-default text-semantic-status-error-base text-body-sm leading-body-sm font-body-sm-bold absolute top-2 right-2 rounded px-2 py-0.5">
            {vGrade}
          </span>
          {wallName ? (
            <div className="absolute inset-x-0 bottom-0 [background-image:var(--background-image-component-route-analysis-overlay)] p-2 pt-12">
              <span className="text-semantic-text-neutral-inverse text-body-sm leading-body-sm font-body-sm-bold drop-shadow-sm">
                {wallName}
              </span>
            </div>
          ) : null}
        </div>
        <h3 className="text-semantic-text-neutral-primary text-body leading-body font-body-bold mt-2 truncate">
          {title}
        </h3>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm tracking-metadata">
          {date}
        </p>
      </article>
    </Link>
  );
}
