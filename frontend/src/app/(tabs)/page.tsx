import { HomePage } from "@/widgets/home";

interface PageProps {
  searchParams: Promise<{
    notification?: string;
  }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { notification } = await searchParams;

  return <HomePage showNotificationPrompt={notification === "prompt"} />;
}
