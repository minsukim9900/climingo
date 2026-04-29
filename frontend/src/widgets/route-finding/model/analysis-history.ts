import type { RouteAnalysis } from "@/entities/route-analysis";

export const recentRouteAnalyses: RouteAnalysis[] = [
  {
    imageClassName: "bg-[linear-gradient(110deg,#d9dfa2,#efe8a0_45%,#9fc0d2)]",
    progress: 65,
    status: "uploading",
    title: "깨고싶은벽.jpg",
  },
  {
    queue: 3,
    status: "queued",
    title: "대기중 이미지.jpg",
  },
  {
    date: "2023.10.24",
    imageClassName: "bg-[linear-gradient(135deg,#cad26e,#788918)]",
    status: "done",
    title: "더클라임 연남",
    vGrade: "V4",
    wallName: "SAFT WORK",
  },
  {
    date: "2023.10.20",
    imageClassName: "bg-[linear-gradient(135deg,#edc38b,#5f6f1c)]",
    status: "done",
    title: "서울숲 클라이밍",
    vGrade: "V5",
  },
];
