import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Logo } from "./logo";

const meta = {
  title: "Shared UI/Logo",
  component: Logo,
  tags: ["autodocs"],
  args: {
    width: 90,
    height: 57,
  },
} satisfies Meta<typeof Logo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Large: Story = {
  args: {
    width: 180,
    height: 115,
    priority: true,
  },
};
