import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "./button";
import { EmptyState } from "./empty-state";

const meta = {
  title: "Shared UI/EmptyState",
  component: EmptyState,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof EmptyState>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    title: "아직 기록이 없어요",
    description: "첫 등반 영상을 올리면 여기에 기록이 쌓입니다.",
  },
};

export const WithAction: Story = {
  args: {
    title: "정보를 불러오지 못했어요",
    description: "네트워크 상태를 확인한 뒤 다시 시도해 주세요.",
    action: <Button variant="secondary">다시 시도</Button>,
  },
};
