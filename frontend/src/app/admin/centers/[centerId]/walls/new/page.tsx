import { AdminWallCreatePage } from "@/widgets/admin-walls";

interface PageProps {
  params: Promise<{
    centerId: string;
  }>;
}

export default async function Page({ params }: PageProps) {
  const { centerId } = await params;

  return <AdminWallCreatePage centerId={centerId} />;
}
