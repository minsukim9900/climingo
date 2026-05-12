import { LogbookDayPage } from "@/widgets/logbook";

interface PageProps {
  params: Promise<{
    date: string;
  }>;
}

export default async function Page({ params }: PageProps) {
  const { date } = await params;

  return <LogbookDayPage selectedDateParam={date} />;
}
