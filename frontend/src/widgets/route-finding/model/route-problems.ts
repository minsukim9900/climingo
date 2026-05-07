import type { RouteAnalysis } from "@/entities/route-analysis";

export interface RouteProblem {
  grade: string;
  gymName: string;
  id: number;
  imageClassName: string;
  title: string;
  wallName: string;
}

export interface RouteProblemGroup {
  grade: string;
  problems: RouteProblem[];
}

export interface RouteVideo {
  climberName: string;
  duration: string;
  id: number;
  imageClassName: string;
  note: string;
}

export const routeProblemGroups: RouteProblemGroup[] = [
  {
    grade: "V3",
    problems: [
      {
        grade: "V3",
        gymName: "더클라임 강남점",
        id: 1001,
        imageClassName: "bg-[linear-gradient(135deg,#f2d45c,#fff1b8)]",
        title: "노란 볼륨 TOP",
        wallName: "메인 오버행",
      },
      {
        grade: "V3",
        gymName: "더클라임 강남점",
        id: 1002,
        imageClassName: "bg-[linear-gradient(135deg,#69a8ff,#d8ecff)]",
        title: "파란 크림프 TOP",
        wallName: "메인 오버행",
      },
      {
        grade: "V3",
        gymName: "더클라임 강남점",
        id: 1003,
        imageClassName: "bg-[linear-gradient(135deg,#ef8bb7,#ffe0ef)]",
        title: "분홍 슬랩 TOP",
        wallName: "왼쪽 슬랩",
      },
      {
        grade: "V3",
        gymName: "더클라임 강남점",
        id: 1004,
        imageClassName: "bg-[linear-gradient(135deg,#5ca66b,#c7e8c8)]",
        title: "초록 밸런스 TOP",
        wallName: "왼쪽 슬랩",
      },
      {
        grade: "V3",
        gymName: "더클라임 강남점",
        id: 1005,
        imageClassName: "bg-[linear-gradient(135deg,#f09545,#ffd3a4)]",
        title: "주황 포켓 TOP",
        wallName: "메인 오버행",
      },
    ],
  },
  {
    grade: "V4",
    problems: [
      {
        grade: "V4",
        gymName: "더클라임 연남점",
        id: 2001,
        imageClassName: "bg-[linear-gradient(135deg,#cad26e,#788918)]",
        title: "초록 핀치 TOP",
        wallName: "SAFT WORK",
      },
      {
        grade: "V4",
        gymName: "더클라임 강남점",
        id: 2002,
        imageClassName: "bg-[linear-gradient(135deg,#c0392b,#f8a29b)]",
        title: "빨강 다이노 TOP",
        wallName: "메인 오버행",
      },
      {
        grade: "V4",
        gymName: "볼더프렌즈",
        id: 2003,
        imageClassName: "bg-[linear-gradient(135deg,#7d4cc2,#d9c6ff)]",
        title: "보라 밸런스 TOP",
        wallName: "밸런스 월",
      },
    ],
  },
  {
    grade: "V5",
    problems: [
      {
        grade: "V5",
        gymName: "서울숲 클라이밍",
        id: 3001,
        imageClassName: "bg-[linear-gradient(135deg,#edc38b,#5f6f1c)]",
        title: "주황 포켓 TOP",
        wallName: "메인 월",
      },
      {
        grade: "V5",
        gymName: "더클라임 사당점",
        id: 3002,
        imageClassName: "bg-[linear-gradient(135deg,#2f3437,#a7adb1)]",
        title: "검정 오버행 TOP",
        wallName: "루프 월",
      },
      {
        grade: "V5",
        gymName: "더클라임 신논현점",
        id: 3003,
        imageClassName: "bg-[linear-gradient(135deg,#f8f8f8,#c5ccd3)]",
        title: "흰색 테크니컬 TOP",
        wallName: "테크 월",
      },
    ],
  },
];

export const routeVideosByProblemId: Record<number, RouteVideo[]> = {
  1001: [
    {
      climberName: "민준",
      duration: "0:42",
      id: 100101,
      imageClassName: "bg-[linear-gradient(135deg,#fff1b8,#f2d45c)]",
      note: "왼발 힐훅으로 첫 무브를 안정화해요.",
    },
    {
      climberName: "서아",
      duration: "0:51",
      id: 100102,
      imageClassName: "bg-[linear-gradient(135deg,#f9df77,#8fb66a)]",
      note: "상체를 벽에 붙이고 TOP 직전 흔들림을 줄여요.",
    },
  ],
  2001: [
    {
      climberName: "지훈",
      duration: "1:08",
      id: 200101,
      imageClassName: "bg-[linear-gradient(135deg,#cad26e,#788918)]",
      note: "핀치 전환에서 오른쪽 골반을 먼저 넣어요.",
    },
    {
      climberName: "하린",
      duration: "0:58",
      id: 200102,
      imageClassName: "bg-[linear-gradient(135deg,#9dc36a,#456b3a)]",
      note: "중간 볼륨을 밟고 정적 무브로 이어가요.",
    },
  ],
  3001: [
    {
      climberName: "도윤",
      duration: "1:21",
      id: 300101,
      imageClassName: "bg-[linear-gradient(135deg,#edc38b,#5f6f1c)]",
      note: "포켓 진입 전에 왼손을 깊게 잡는 게 핵심이에요.",
    },
    {
      climberName: "윤서",
      duration: "1:12",
      id: 300102,
      imageClassName: "bg-[linear-gradient(135deg,#ffb05c,#72533b)]",
      note: "TOP 직전 오른발 토훅으로 몸을 고정해요.",
    },
  ],
};

export function getAllRouteProblems() {
  return routeProblemGroups.flatMap((group) => group.problems);
}

export function getRouteProblemById(problemId: number) {
  return getAllRouteProblems().find((problem) => problem.id === problemId);
}

export function getRouteVideos(problemId: number) {
  return routeVideosByProblemId[problemId] ?? routeVideosByProblemId[1001];
}

export function createRouteAnalysis(problem: RouteProblem): RouteAnalysis {
  return {
    date: "방금 선택",
    href: `/route-finding/videos/${problem.id}`,
    imageClassName: problem.imageClassName,
    title: problem.gymName,
    vGrade: problem.grade,
    wallName: problem.wallName,
  };
}
