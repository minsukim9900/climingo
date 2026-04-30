import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Mars, Venus } from "lucide-react";
import { useState } from "react";

import { Toggle } from "./toggle";

function GenderToggleExample() {
  const [gender, setGender] = useState<"male" | "female">("male");

  return (
    <div className="flex gap-4">
      <Toggle
        icon={<Mars />}
        onPressedChange={() => setGender("male")}
        pressed={gender === "male"}
      >
        남성
      </Toggle>
      <Toggle
        icon={<Venus />}
        onPressedChange={() => setGender("female")}
        pressed={gender === "female"}
      >
        여성
      </Toggle>
    </div>
  );
}

const meta = {
  title: "Shared UI/Toggle",
  component: Toggle,
  tags: ["autodocs"],
  args: {
    children: "남성",
    icon: <Mars />,
  },
} satisfies Meta<typeof Toggle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Pressed: Story = {
  args: {
    pressed: true,
    children: "남성",
    icon: <Mars />,
  },
};

export const WithIcon: Story = {
  args: {
    icon: <Mars />,
    children: "남성",
  },
};

export const Interactive: Story = {
  render: () => <GenderToggleExample />,
};
