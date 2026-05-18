import { notFound } from "next/navigation";

import { ThreeDRouteFindingPage } from "@/widgets/route-finding";

interface PageProps {
  searchParams: Promise<{
    url?: string;
  }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { url } = await searchParams;

  if (!url) {
    notFound();
  }

  return (
    <div className="fixed inset-0">
      <ThreeDRouteFindingPage url={url} />
    </div>
  );
}
