import { notFound } from "next/navigation";

import { getRouteProblemById, RouteVideoListPage } from "@/widgets/route-finding";

interface PageProps {
  params: Promise<{
    problemId: string;
  }>;
}

export default async function Page({ params }: PageProps) {
  const { problemId } = await params;
  const numericProblemId = Number(problemId);
  const problem = Number.isInteger(numericProblemId)
    ? getRouteProblemById(numericProblemId)
    : undefined;

  if (!problem) {
    notFound();
  }

  return <RouteVideoListPage problem={problem} />;
}
