import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bell, X } from "lucide-react";

import { IconButton } from "./icon-button";

const meta = {
  title: "Shared UI/IconButton",
  component: IconButton,
  tags: ["autodocs"],
  args: {
    "aria-label": "알림 확인",
    icon: <Bell />,
  },
} satisfies Meta<typeof IconButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Dismiss: Story = {
  args: {
    "aria-label": "닫기",
    icon: <X />,
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};
