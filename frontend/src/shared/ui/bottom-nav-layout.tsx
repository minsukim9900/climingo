"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { ArrowLeft } from "lucide-react";
import { Suspense } from "react";

import { AppBar } from "./app-bar";
import { BottomNav } from "./bottom-nav";
import { Logo } from "./logo";

const bottomNavStates = [
  { path: "/logbook", activeKey: "logbook", appBarTitle: "등반 일지" },
  {
    path: "/route-finding/walls",
    activeKey: "discover",
    appBarTitle: "루트 선택",
  },
  {
    path: "/route-finding/videos",
    activeKey: "discover",
    appBarTitle: "완등 영상",
  },
  {
    path: "/route-finding",
    activeKey: "discover",
    appBarTitle: "완등 영상 찾기",
  },
  { path: "/profile", activeKey: "profile", appBarTitle: "내 정보" },
];

function isLogbookDatePath(pathname: string) {
  return /^\/logbook\/\d{4}-\d{2}-\d{2}$/.test(pathname);
}

function getBottomNavState(pathname: string) {
  if (pathname === "/") {
    return {
      activeKey: "home",
      appBarTitle: <Logo height={57} preload width={90} />,
      titleAlign: "center" as const,
    };
  }

  if (isLogbookDatePath(pathname)) {
    return {
      activeKey: "logbook",
      appBarTitle: <Logo height={57} preload width={90} />,
      titleAlign: "center" as const,
    };
  }

  const matchedState = bottomNavStates.find(({ path }) =>
    pathname.startsWith(path),
  );

  return {
    activeKey: matchedState?.activeKey ?? "home",
    appBarTitle: matchedState?.appBarTitle ?? "Climingo",
    titleAlign: "start" as const,
  };
}

function getAppBarLeading(pathname: string, wallId: string | null) {
  if (isLogbookDatePath(pathname)) {
    return (
      <Link aria-label="등반 일지로 돌아가기" href="/logbook">
        <ArrowLeft className="size-5" />
      </Link>
    );
  }

  if (pathname.startsWith("/route-finding/videos")) {
    const href = wallId ? `/route-finding/walls/${wallId}` : "/route-finding";

    return (
      <Link aria-label="루트 선택으로 돌아가기" href={href}>
        <ArrowLeft className="size-5" />
      </Link>
    );
  }

  if (pathname.startsWith("/route-finding/walls")) {
    return (
      <Link aria-label="탐색으로 돌아가기" href="/route-finding">
        <ArrowLeft className="size-5" />
      </Link>
    );
  }

  return undefined;
}

function RouteFindingVideoAppBarLeading({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();

  return getAppBarLeading(pathname, searchParams.get("wallId"));
}

export function BottomNavLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const navigationState = getBottomNavState(pathname);
  const appBarLeading = pathname.startsWith("/route-finding/videos") ? (
    <Suspense fallback={getAppBarLeading(pathname, null)}>
      <RouteFindingVideoAppBarLeading pathname={pathname} />
    </Suspense>
  ) : (
    getAppBarLeading(pathname, null)
  );

  return (
    <main className="bg-semantic-surface-container-muted fixed inset-0 flex justify-center overflow-hidden">
      <div className="bg-semantic-surface-canvas flex h-full w-full max-w-(--width-layout-app-shell-max) flex-col overflow-hidden">
        <div className="mx-auto w-full max-w-120 shrink-0">
          <AppBar
            leading={appBarLeading}
            title={navigationState.appBarTitle}
            titleAlign={navigationState.titleAlign}
          />
        </div>
        <div className="mx-auto min-h-0 w-full max-w-120 flex-1 overflow-y-auto overscroll-contain px-4 py-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {children}
        </div>
        <footer className="bg-component-bottom-nav-background mx-auto w-full max-w-120 shrink-0">
          <BottomNav activeKey={navigationState.activeKey} />
        </footer>
      </div>
    </main>
  );
}
