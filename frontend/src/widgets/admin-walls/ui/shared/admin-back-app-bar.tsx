import Link from "next/link";

import { ArrowLeft } from "lucide-react";

import { AppBar } from "@/shared/ui";

interface AdminBackAppBarProps {
  href: string;
  title: string;
}

export function AdminBackAppBar({ href, title }: AdminBackAppBarProps) {
  return (
    <AppBar
      leading={
        <Link aria-label="벽 목록으로 돌아가기" href={href}>
          <ArrowLeft className="size-5" />
        </Link>
      }
      title={title}
    />
  );
}
