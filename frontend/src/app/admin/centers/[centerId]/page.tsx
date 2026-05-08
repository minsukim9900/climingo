import { AdminCenterDetailPage } from "@/widgets/admin-centers";

interface PageProps {
  params: Promise<{
    centerId: string;
  }>;
}

export default async function Page({ params }: PageProps) {
  const { centerId } = await params;

  return <AdminCenterDetailPage centerId={centerId} />;
}
