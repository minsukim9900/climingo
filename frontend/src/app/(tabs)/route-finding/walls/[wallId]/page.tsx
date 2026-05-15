import { WallRouteSelectionPage } from "@/widgets/route-finding";

interface PageProps {
  params: Promise<{
    wallId: string;
  }>;
}

export default async function Page({ params }: PageProps) {
  const { wallId } = await params;

  return <WallRouteSelectionPage wallId={wallId} />;
}
