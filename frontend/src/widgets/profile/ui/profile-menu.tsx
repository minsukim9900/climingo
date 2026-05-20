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
      <h2 className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title-strong px-2">
        계정 설정
      </h2>
      <div className="space-y-3">
        <ListItem
          leading={<Bell className="size-component-profile-menu-icon" />}
          title="알림 설정"
          description="영상 분석 완료 알림을 받을 수 있어요"
          onClick={onNotificationClick}
        />
        <ListItem
          leading={
            <LogOut className="text-semantic-status-error-base size-component-profile-menu-icon" />
          }
          title="로그아웃"
          className="text-semantic-status-error-base"
          withChevron={false}
          onClick={onLogout}
        />
        <ListItem
          leading={<Headphones className="size-component-profile-menu-icon" />}
          title="문의하기"
          withChevron={false}
          onClick={onContactClick}
        />
        {onAdminClick && (
          <ListItem
            leading={
              <ShieldCheck className="size-component-profile-menu-icon" />
            }
            title="관리자 페이지"
            description="암장, 벽 사진, 루트 TOP 이미지를 등록합니다"
            onClick={onAdminClick}
          />
        )}
      </div>
    </section>
  );
}
