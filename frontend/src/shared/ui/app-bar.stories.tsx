import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bell, ChevronLeft, Search } from "lucide-react";

import { AppBar } from "./app-bar";
import { IconButton } from "./icon-button";

const meta = {
  title: "Shared UI/AppBar",
  component: AppBar,
  tags: ["autodocs"],
  args: {
    title: "디자인 시스템",
  },
  render: (args) => (
    <div className="w-90">
      <AppBar {...args} />
    </div>
  ),
} satisfies Meta<typeof AppBar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithActions: Story = {
  args: {
    leading: <ChevronLeft className="size-5" />,
    trailing: (
      <>
        <IconButton aria-label="검색" icon={<Search />} />
        <IconButton aria-label="알림" icon={<Bell />} />
      </>
    ),
  },
};
