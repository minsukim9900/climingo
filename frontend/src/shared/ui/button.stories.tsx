import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bell } from "lucide-react";

import { Button } from "./button";

const meta = {
  title: "Shared UI/Button",
  component: Button,
  tags: ["autodocs"],
  args: {
    children: "버튼",
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Secondary: Story = {
  args: {
    variant: "secondary",
    children: "보조 버튼",
  },
};

export const Danger: Story = {
  args: {
    variant: "danger",
    children: "삭제하기",
  },
};

export const Pill: Story = {
  args: {
    shape: "pill",
    children: "필 버튼",
  },
};

export const Raised: Story = {
  args: {
    raised: true,
    children: "Raised 버튼",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    children: "비활성 버튼",
  },
};

export const IconButton: Story = {
  args: {
    size: "icon",
    "aria-label": "알림",
    children: <Bell className="size-5" />,
  },
};
