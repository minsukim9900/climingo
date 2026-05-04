import { LogbookCreatePage } from "@/widgets/logbook";

interface PageProps {
  searchParams?: Promise<{
    date?: string | string[];
  }>;
}

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams;
  const date = Array.isArray(params?.date) ? params.date[0] : params?.date;

  return <LogbookCreatePage selectedDateParam={date} />;
}
