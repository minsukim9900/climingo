import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";

import { BottomNav } from "./bottom-nav";

function InteractiveBottomNav() {
  const [activeKey, setActiveKey] = useState("home");

  return (
    <BottomNav
      activeKey={activeKey}
      className="w-90"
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
  },
  render: () => <InteractiveBottomNav />,
} satisfies Meta<typeof BottomNav>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
