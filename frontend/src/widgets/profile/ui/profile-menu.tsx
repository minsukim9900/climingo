import { ShieldCheck } from "lucide-react";

import { ListItem } from "@/shared/ui";

interface ProfileMenuProps {
  onAdminClick: () => void;
}

export function ProfileMenu({ onAdminClick }: ProfileMenuProps) {
  return (
    <section className="mt-8 space-y-3">
      <AdminPageListItem onClick={onAdminClick} />
    </section>
  );
}

function AdminPageListItem({ onClick }: { onClick: () => void }) {
  return (
    <ListItem
      description="암장, 벽 사진, 루트 TOP 이미지를 등록합니다"
      leading={<ShieldCheck className="size-5" />}
      onClick={onClick}
      title="관리자 페이지"
    />
  );
}
