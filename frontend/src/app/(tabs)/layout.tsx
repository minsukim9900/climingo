import { BottomNavLayout } from "@/shared/ui";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <BottomNavLayout>{children}</BottomNavLayout>;
}
