import { AdminWallDetailPage } from "@/widgets/admin-walls";

interface PageProps {
  params: Promise<{
    wallId: string;
  }>;
}

export default async function Page({ params }: PageProps) {
  const { wallId } = await params;

  return <AdminWallDetailPage wallId={wallId} />;
}
