import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetDismiss,
  BottomSheetHeader,
  BottomSheetTitle,
  BottomSheetTrigger,
} from "./bottom-sheet";
import { Button } from "./button";

const meta = {
  title: "Shared UI/BottomSheet",
  component: BottomSheet,
  tags: ["autodocs"],
  render: () => (
    <BottomSheet>
      <BottomSheetTrigger asChild>
        <Button>바텀시트 열기</Button>
      </BottomSheetTrigger>
      <BottomSheetContent>
        <BottomSheetDismiss />
        <BottomSheetHeader>
          <BottomSheetTitle>프로필 공개 설정</BottomSheetTitle>
          <BottomSheetDescription>
            공개 여부를 변경하면 포트폴리오 페이지에 즉시 반영됩니다.
          </BottomSheetDescription>
        </BottomSheetHeader>
        <div className="space-y-3">
          <Button className="w-full">공개로 변경</Button>
          <Button className="w-full" variant="secondary">
            비공개 유지
          </Button>
        </div>
      </BottomSheetContent>
    </BottomSheet>
  ),
} satisfies Meta<typeof BottomSheet>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
