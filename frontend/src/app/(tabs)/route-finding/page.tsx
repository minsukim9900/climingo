import type { Metadata } from "next";

import { RouteFindingPage } from "@/widgets/route-finding";

export const metadata: Metadata = {
  title: "완등 영상 찾기 | Climingo",
  description: "벽 사진으로 해당 문제를 완등한 클라이머들의 영상을 찾습니다.",
};

export default function Page() {
  return <RouteFindingPage />;
}
