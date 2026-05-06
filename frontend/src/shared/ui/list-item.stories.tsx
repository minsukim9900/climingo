import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bell, CalendarDays, ShieldCheck } from "lucide-react";

import { ListItem } from "./list-item";
import { Tag } from "./tag";

const meta = {
  title: "Shared UI/ListItem",
  component: ListItem,
  tags: ["autodocs"],
  args: {
    title: "알림 설정",
  },
  render: (args) => <ListItem {...args} className="w-[360px]" />,
} satisfies Meta<typeof ListItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    leading: <Bell className="size-5" />,
  },
};

export const WithDescription: Story = {
  args: {
    leading: <CalendarDays className="size-5" />,
    title: "이용 기간",
    description: "2026.04.01 ~ 2026.12.31",
  },
};

export const WithTrailing: Story = {
  args: {
    leading: <ShieldCheck className="size-5" />,
    title: "보안 상태",
    trailing: <Tag tone="success">정상</Tag>,
  },
};
