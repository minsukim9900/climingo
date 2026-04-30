import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Avatar } from "./avatar";

const meta = {
  title: "Shared UI/Avatar",
  component: Avatar,
  tags: ["autodocs"],
  args: {
    initials: "OC",
    size: "sm",
  },
} satisfies Meta<typeof Avatar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Small: Story = {};

export const Large: Story = {
  args: {
    size: "lg",
    initials: "UI",
  },
};

export const WithRing: Story = {
  args: {
    ring: true,
    initials: "DS",
  },
};

export const WithImage: Story = {
  args: {
    src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80",
    alt: "프로필 이미지",
  },
};
