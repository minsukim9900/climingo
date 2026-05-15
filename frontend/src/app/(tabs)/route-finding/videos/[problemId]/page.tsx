import { notFound } from "next/navigation";

import { RouteVideoListPage } from "@/widgets/route-finding";

interface PageProps {
  params: Promise<{
    problemId: string;
  }>;
}

export default async function Page({ params }: PageProps) {
  const { problemId } = await params;
  const parsedProblemId = Number(problemId);
  const isValidProblemId = Number.isInteger(parsedProblemId);

  if (!isValidProblemId) {
    notFound();
  }

  return <RouteVideoListPage problemId={parsedProblemId} />;
}
