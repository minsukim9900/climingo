import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bell, House, UserRound } from "lucide-react";
import { useState } from "react";

import { BottomNav } from "./bottom-nav";

const items = [
  { key: "home", label: "홈", icon: <House className="size-5" /> },
  { key: "alerts", label: "알림", icon: <Bell className="size-5" /> },
  { key: "profile", label: "프로필", icon: <UserRound className="size-5" /> },
];

function InteractiveBottomNav() {
  const [activeKey, setActiveKey] = useState("home");

  return (
    <BottomNav
      activeKey={activeKey}
      className="w-90"
      items={items}
      onValueChange={setActiveKey}
    />
  );
}

const meta = {
  title: "Shared UI/BottomNav",
  component: BottomNav,
  tags: ["autodocs"],
  args: {
    activeKey: "home",
    items,
  },
  render: () => <InteractiveBottomNav />,
} satisfies Meta<typeof BottomNav>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
