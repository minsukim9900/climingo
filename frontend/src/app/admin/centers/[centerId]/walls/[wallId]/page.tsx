import { AdminWallDetailPage } from "@/widgets/admin-walls";

interface PageProps {
  params: Promise<{
    centerId: string;
    wallId: string;
  }>;
}

export default async function Page({ params }: PageProps) {
  const { centerId, wallId } = await params;

  return <AdminWallDetailPage centerId={centerId} wallId={wallId} />;
}
