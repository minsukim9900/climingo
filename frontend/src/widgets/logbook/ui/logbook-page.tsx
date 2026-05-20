import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/shared/ui";

import { ActivityHeatmapCard } from "./activity-heatmap-card";

function LogbookIntro() {
  return (
    <section className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-[2rem] border p-5">
      <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
        SEND LOG
      </p>
      <h1 className="text-semantic-text-neutral-primary text-screen-title leading-screen-title-tight font-screen-title-strong tracking-title-tight mt-1">
        오른 순간을
        <br />
        바로 남겨요
      </h1>
      <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-3">
        영상 하나만 올려도 완등 여부와 문제 유형이 기록됩니다. 날짜를 누르면
        그날의 기록을 빠르게 추가할 수 있어요.
      </p>
      <Button asChild className="mt-5 pr-7" shape="pill" size="lg" width="full">
        <Link href="/logbook/new">
          <Plus className="size-5" />
          오늘 기록하기
        </Link>
      </Button>
    </section>
  );
}

export function LogbookPage() {
  return (
    <div className="flex flex-col gap-6 pb-4">
      <LogbookIntro />
      <ActivityHeatmapCard />
    </div>
  );
}
