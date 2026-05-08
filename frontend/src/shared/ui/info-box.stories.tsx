import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CircleAlert } from "lucide-react";

import { InfoBox } from "./info-box";

const meta = {
  title: "Shared UI/InfoBox",
  component: InfoBox,
  tags: ["autodocs"],
  render: (args) => (
    <div className="w-[360px]">
      <InfoBox {...args} />
    </div>
  ),
} satisfies Meta<typeof InfoBox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "안내",
    children: "프로필을 저장하면 즉시 공개 포트폴리오에 반영됩니다.",
  },
};

export const CustomIcon: Story = {
  args: {
    icon: <CircleAlert className="size-5" />,
    title: "주의",
    children: "필수 입력값이 누락되면 제출할 수 없습니다.",
  },
};
