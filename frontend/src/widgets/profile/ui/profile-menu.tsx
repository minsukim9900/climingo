import { Bell, Headphones, LogOut, ShieldCheck } from "lucide-react";

import { ListItem } from "@/shared/ui";

interface ProfileMenuProps {
  onLogout?: () => void;
  onNotificationClick?: () => void;
  onContactClick?: () => void;
  onAdminClick?: () => void;
}

export function ProfileMenu({
  onLogout,
  onNotificationClick,
  onContactClick,
  onAdminClick,
}: ProfileMenuProps) {
  return (
    <section className="space-y-3">
      <h2 className="px-2 text-xl leading-7 font-medium text-(--color-semantic-text-neutral-primary)">
        계정 설정
      </h2>
      <div className="space-y-4">
        <ListItem
          leading={<Bell className="size-[18px]" />}
          title="알림 설정"
          description="영상 분석 완료 알림을 받을 수 있어요"
          onClick={onNotificationClick}
        />
        <ListItem
          leading={
            <LogOut className="size-[18px] text-(--color-semantic-status-error-base)" />
          }
          title="로그아웃"
          className="text-(--color-semantic-status-error-base)"
          withChevron={false}
          onClick={onLogout}
        />
        <ListItem
          leading={<Headphones className="size-[18px]" />}
          title="문의하기"
          withChevron={false}
          onClick={onContactClick}
        />
        {onAdminClick && (
          <ListItem
            leading={<ShieldCheck className="size-[18px]" />}
            title="관리자 페이지"
            description="암장, 벽 사진, 루트 TOP 이미지를 등록합니다"
            onClick={onAdminClick}
          />
        )}
      </div>
    </section>
  );
}
